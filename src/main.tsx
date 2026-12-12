import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/base.css';
import './styles/pages.css';
import './styles/visual.css';
import './styles/system.css';
import './styles/v6.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Hide the flag loading screen once the first frame of the app has painted.
const boot = document.getElementById('boot');
if (boot) {
  const hide = () => { boot.classList.add('out'); window.setTimeout(() => boot.remove(), 600); };
  requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(hide, 250)));
}
