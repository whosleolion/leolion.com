/* THERE ARE NO PICTURES OF US: page behaviour (the fog lives in fog.js) */
(() => {
  const root = document.documentElement;

  // 1. the statement lights up word by word as you scroll through it
  const h = document.querySelector('[data-words]');
  if (h) {
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(h);
    const words = [...h.querySelectorAll('.w')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const update = () => {
      const r = h.getBoundingClientRect(), vh = innerHeight;
      // 0 when the heading enters the lower third, 1 when it reaches the upper half
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.6)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', reduced || i < n));
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }
})();
