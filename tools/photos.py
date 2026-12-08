"""Crop and resize the Wikimedia Commons photos into responsive WebP files.
Usage: python -I tools/photos.py <folder with the downloaded originals>
Sources, authors and licences: src/data/photos.ts (and case study §13)."""
import os, sys
from PIL import Image
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'assets', 'photos')
# name: (source file, crop box as fractions l,t,r,b, widths)
JOBS = {
  'motijheel': ('motijheel-commercial-area-1.jpg', (0, 0, 1, .9), (720, 1280, 1920)),       # crop drops the video watermark
  'skyline': ('dhaka-31939069165.jpg', (0, .05, 1, .85), (560, 960)),
  'new-market': ('dhaka-new-market.jpg', (.12, .1, .88, .78), (560, 960)),
  'port': ('stacking-intermodal-container-in-port-of-chittagon.jpg', (.2, .38, 1, 1), (560, 960)),
  'port-carrier': ('straddle-carrier-from-port-of-chittagong-05.jpg', (0, .05, 1, .95), (560, 960, 1600)),
  'airport': ('hazrat-shahjalal-international-airport-dhaka-02.jpg', (0, .3, 1, .95), (560, 960)),
  'nbr-bhaban': ('national-board-of-revenue-bhaban.jpg', (.485, 0, .83, .6), (480, 720)),   # building + gate sign, no campaign posters
  # 2026-12-09 additions (3000 px source downloads)
  'nbr-hero': ('hi/national-board-of-revenue-bhaban.jpg', (.47, 0, .84, .42), (720, 1100)),
  'laptop': ('hi/typing-on-a-laptop-unsplash.jpg', (0, .05, 1, 1), (720, 1200)),
  'payments': ('hi/hands-typing-on-a-laptop-during-work-hours-in-a-mo.jpg', (0, .2, 1, .72), (560, 960)),
}
for name, (f, (l, t, r, b), widths) in JOBS.items():
    im = Image.open(os.path.join(SRC, f)).convert('RGB')
    W, H = im.size
    im = im.crop((int(l * W), int(t * H), int(r * W), int(b * H)))
    for w in widths:
        if w > im.width: w = im.width
        h = round(im.height * w / im.width)
        p = os.path.join(OUT, f'{name}-{w}.webp')
        im.resize((w, h), Image.LANCZOS).save(p, 'WEBP', quality=74, method=6)
        print(p.split('photos')[-1], w, h, os.path.getsize(p) // 1024, 'kB')
