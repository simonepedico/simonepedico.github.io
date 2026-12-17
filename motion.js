/* Presentation only. Every .slab is a solid object: it tilts up out of the page as it
   arrives, settles flat, and sinks back as it leaves. Values ease toward the scroll
   position on a spring, so the motion trails the hand a little, like something heavy.
   Linked project cards also lean toward the pointer. Transforms only; content is
   fully visible and flat without this script or with reduced motion. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;
  const root = document.documentElement;
  root.classList.add('motion');

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  let slabs = [];
  let frame = 0;

  function collect() {
    slabs = [...document.querySelectorAll('.slab')].filter(s => !s.hidden).map(s => {
      const old = slabs.find(o => o.node === s);
      return old || {node: s, enter: 1, exit: 0, te: 1, tx: 0};
    });
    schedule();
  }

  function targets() {
    const vh = innerHeight;
    for (const s of slabs) {
      const r = s.node.getBoundingClientRect();
      // Arrival: from the bottom edge of the viewport up to 82% of its height.
      s.te = smooth(clamp((r.top - vh * 0.82) / (vh * 0.18 + 1), 0, 1));
      // Departure: once its bottom passes the top fifth of the viewport.
      s.tx = smooth(clamp((vh * 0.22 - r.bottom) / (vh * 0.22 + 1), 0, 1));
    }
  }

  function render() {
    frame = 0;
    targets();
    let moving = false;
    for (const s of slabs) {
      s.enter += (s.te - s.enter) * 0.16;
      s.exit += (s.tx - s.exit) * 0.16;
      if (Math.abs(s.te - s.enter) > 0.001 || Math.abs(s.tx - s.exit) > 0.001) moving = true;
      else { s.enter = s.te; s.exit = s.tx; }
      s.node.style.setProperty('--enter', s.enter.toFixed(4));
      s.node.style.setProperty('--exit', s.exit.toFixed(4));
    }
    if (moving) schedule();
  }

  function schedule() { if (!frame) frame = requestAnimationFrame(render); }

  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule);
  document.addEventListener('slabs:changed', () => requestAnimationFrame(collect));
  reduce.addEventListener?.('change', e => { if (e.matches) { root.classList.remove('motion'); cancelAnimationFrame(frame); frame = 0; } });

  // Pointer lean on the cards that open something.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', e => {
      const card = e.target.closest?.('.project.is-linked');
      if (!card) return;
      const face = card.firstElementChild, r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      face.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      face.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    }, {passive: true});
    document.addEventListener('pointerout', e => {
      const card = e.target.closest?.('.project.is-linked');
      if (!card || card.contains(e.relatedTarget)) return;
      card.firstElementChild.style.setProperty('--ry', '0deg');
      card.firstElementChild.style.setProperty('--rx', '0deg');
    });
  }

  // Start after app.js has built the papers and projects.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', collect); else collect();
})();
