/* The 3DiG section's figure: a height field from @lucasmarkes/hairline (MIT),
   vendored in assets/vendor so the site needs no build step or node_modules. */
import { terrain } from './assets/vendor/hairline.js';

const host = document.getElementById('lab-figure');
if (host) {
  try {
    terrain(host, {
      play: true,
      intensity: 0.6,
      theme: 'light',
      label: 'A field of pillars that rises around the pointer, like a height map',
    });
    host.removeAttribute('role');
    host.removeAttribute('aria-label');
  } catch (error) {
    host.hidden = true;
  }
}
