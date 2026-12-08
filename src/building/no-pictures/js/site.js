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

  // 2. "Your face here": put your own photo in the frame (stays in the browser).
  const input = document.getElementById('face-in');
  const img = document.getElementById('frame-img');
  const prop = document.getElementById('frame');
  const label = document.querySelector('label[for="face-in"]');
  if (input && img && prop) {
    input.addEventListener('change', () => {
      const f = input.files && input.files[0];
      if (!f || !f.type.startsWith('image/')) return;
      if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
      const url = URL.createObjectURL(f);
      img.dataset.url = url; img.src = url; img.hidden = false;
      prop.classList.add('is-filled'); prop.classList.remove('is-gone');
      img.alt = 'Your photo, in the frame';
    });
    label && label.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });

    // the picture doesn't last: once the fog is up, it goes
    setInterval(() => {
      const fog = parseFloat(getComputedStyle(root).getPropertyValue('--fog')) || 0;
      if (prop.classList.contains('is-filled')) prop.classList.toggle('is-gone', fog > 0.5);
    }, 700);
  }
})();
