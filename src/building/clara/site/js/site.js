// Clara Francesca site. Source: tools/clara/site-js/site.js (edit here, then build).
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu (phones)
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  if (menu) {
    const set = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : ''; };
    menu.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); } });
  }

  // The red thread fills as the page is read.
  const root = document.documentElement;
  const read = () => { const max = root.scrollHeight - innerHeight; root.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 1); };
  if (!calm) { addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read(); }

  // The ember follows the pointer across the hero.
  const hero = document.querySelector('[data-ember]');
  if (hero && !calm && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--ex', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--ey', (e.clientY - r.top) + 'px');
      hero.style.setProperty('--eo', '.8');
    });
    hero.addEventListener('pointerleave', () => { hero.style.removeProperty('--ex'); hero.style.removeProperty('--ey'); hero.style.removeProperty('--eo'); });
  }

  // Videos load only when asked for.
  document.querySelectorAll('.video').forEach(v => v.querySelector('.play').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = v.dataset.src; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = 'Video player';
    v.classList.add('playing'); v.replaceChildren(f);
  }));

  // Gate rows show their photo.
  const rows = document.querySelectorAll('.rows a'), shots = document.querySelectorAll('.row-photo img');
  rows.forEach(a => { const show = () => shots.forEach((im, i) => im.classList.toggle('on', i == a.dataset.photo)); a.addEventListener('pointerenter', show); a.addEventListener('focus', show); });
}
