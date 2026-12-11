import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';

export interface OrbitNode { id: string; label: string; to: string; ring: 0 | 1 | 2; phase: number }

const RINGS = [
  { r: 1.55, tilt: 1.12, color: 0xffffff, opacity: 0.5 },
  { r: 1.95, tilt: 1.32, color: 0xe0243b, opacity: 0.95 },
  { r: 2.4, tilt: 0.98, color: 0xffffff, opacity: 0.32 },
];

/** Position of a node on its ring before the group's tilt is applied. */
const onRing = (ring: number, angle: number) => {
  const R = RINGS[ring];
  const v = new THREE.Vector3(Math.cos(angle) * R.r, 0, Math.sin(angle) * R.r);
  v.applyAxisAngle(new THREE.Vector3(1, 0, 0), R.tilt);
  return v;
};

/**
 * The orbit scene over the hero photograph: three thin rings, six subject nodes travelling on them, and drifting points.
 * The nodes are real links (DOM buttons positioned from the projected 3D point) so the scene is keyboard and screen-reader
 * usable; the canvas itself is decoration. WebGL missing or reduced motion: nodes stay at fixed angles, nothing animates.
 */
export default function Hero3D({ nodes, reduced }: { nodes: OrbitNode[]; reduced: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const speeds = nodes.map((n) => 0.16 + n.ring * -0.035 + (n.id.length % 3) * 0.01);
    const angles = nodes.map((n) => n.phase);
    const paused = nodes.map(() => false);

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch { renderer = null; }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0, 9.5);
    const group = new THREE.Group();
    scene.add(group);

    const disposables: { dispose: () => void }[] = [];
    // rings
    RINGS.forEach((R) => {
      const geo = new THREE.TorusGeometry(R.r, 0.012 + (R.color === 0xe0243b ? 0.008 : 0), 8, 160);
      const mat = new THREE.MeshBasicMaterial({ color: R.color, transparent: true, opacity: R.opacity });
      disposables.push(geo, mat);
      const m = new THREE.Mesh(geo, mat);
      // the torus is built in the XY plane; onRing() works in XZ then tilts about X, so rotate by PI/2 + tilt
      m.rotation.set(R.tilt + Math.PI / 2, 0, 0);
      group.add(m);
    });

    // nodes: a white bead with a red core
    const beadGeo = new THREE.SphereGeometry(0.1, 20, 20);
    const beadMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const coreGeo = new THREE.SphereGeometry(0.05, 16, 16);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xe0243b });
    disposables.push(beadGeo, beadMat, coreGeo, coreMat);
    const beads = nodes.map(() => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(beadGeo, beadMat), new THREE.Mesh(coreGeo, coreMat));
      group.add(g);
      return g;
    });

    // drifting points
    const N = 90;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = 1.2 + Math.random() * 2.1, y = (Math.random() - 0.5) * 2.2;
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const ptsMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.7, sizeAttenuation: true });
    disposables.push(ptsGeo, ptsMat);
    const pts = new THREE.Points(ptsGeo, ptsMat);
    group.add(pts);

    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.className = 'orbit-canvas';
      el.prepend(renderer.domElement);
    }

    let w = 1, h = 1;
    const resize = () => {
      w = el.clientWidth; h = el.clientHeight;
      renderer?.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const target = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.y = ((e.clientX - r.left) / r.width - 0.5) * 0.5;
      target.x = ((e.clientY - r.top) / r.height - 0.5) * 0.35;
    };
    if (!reduced) window.addEventListener('pointermove', onPointer, { passive: true });

    const v = new THREE.Vector3();
    const place = () => {
      nodes.forEach((n, i) => {
        const p = onRing(n.ring, angles[i]);
        beads[i].position.copy(p);
        const a = labels.current[i];
        if (!a) return;
        let x: number, y: number, depth: number;
        if (renderer) {
          v.copy(p).applyMatrix4(group.matrixWorld).project(camera);
          x = (v.x * 0.5 + 0.5) * w; y = (-v.y * 0.5 + 0.5) * h; depth = v.z;
        } else { // no WebGL: flat ellipse
          x = w / 2 + p.x * (w / 6.4); y = h / 2 + p.y * (h / 6.4); depth = p.z;
        }
        a.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        a.style.opacity = depth > 0.97 || (!renderer && p.z < 0) ? '0.62' : '1';
        a.style.zIndex = depth > 0.97 ? '1' : '3';
      });
    };

    let raf = 0, last = performance.now(), visible = true;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible) {
        tilt.x += (target.x - tilt.x) * 0.06; tilt.y += (target.y - tilt.y) * 0.06;
        group.rotation.x = tilt.x; group.rotation.y = tilt.y + now * 0.00004;
        pts.rotation.y += dt * 0.03;
        nodes.forEach((_, i) => { if (!paused[i]) angles[i] += speeds[i] * dt; });
        group.updateMatrixWorld(true);
        place();
        renderer?.render(scene, camera);
      }
      raf = requestAnimationFrame(frame);
    };

    group.rotation.set(0.18, -0.12, 0);
    group.updateMatrixWorld(true);
    place();
    renderer?.render(scene, camera);
    if (!reduced) raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(el);

    // hovering or focusing a node holds it still so it is easy to click
    const cleanups: (() => void)[] = [];
    labels.current.forEach((a, i) => {
      if (!a) return;
      const hold = () => { paused[i] = true; };
      const free = () => { paused[i] = false; };
      a.addEventListener('pointerenter', hold); a.addEventListener('pointerleave', free);
      a.addEventListener('focus', hold); a.addEventListener('blur', free);
      cleanups.push(() => { a.removeEventListener('pointerenter', hold); a.removeEventListener('pointerleave', free); a.removeEventListener('focus', hold); a.removeEventListener('blur', free); });
    });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      cleanups.forEach((c) => c());
      disposables.forEach((d) => d.dispose());
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [nodes, reduced]);

  return (
    <div className="orbit-layer" ref={host}>
      {nodes.map((n, i) => (
        <Link key={n.id} to={n.to} className="orbit-node" ref={(a) => { labels.current[i] = a; }} data-ring={n.ring}>
          <i aria-hidden="true" />{n.label}
        </Link>
      ))}
    </div>
  );
}
