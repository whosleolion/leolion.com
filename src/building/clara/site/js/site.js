// Clara Francesca site. Source: tools/clara/site-js/site.js (edit here, then build).
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu (phones and tablets)
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  if (menu) {
    const set = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : ''; };
    menu.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); } });
  }

  // Hero slideshow: crossfades every 5.5 s, pauses on request, rests under reduced motion.
  const box = document.querySelector('[data-slides]');
  if (box) {
    const slides = [...box.children], ticks = document.querySelectorAll('.ticks i');
    const label = document.querySelector('.slide-label'), pause = document.querySelector('.pause');
    let i = 0, timer = null;
    const show = n => {
      slides[i].classList.remove('on'); ticks[i]?.classList.remove('on');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('on'); ticks[i]?.classList.add('on');
      if (label) label.textContent = slides[i].dataset.label;
    };
    const play = () => { stop(); timer = setInterval(() => show(i + 1), 5500); };
    const stop = () => { clearInterval(timer); timer = null; };
    if (calm) { pause?.setAttribute('aria-pressed', 'true'); pause?.setAttribute('aria-label', 'Play slideshow'); }
    else play();
    pause?.addEventListener('click', () => {
      const paused = !!timer;
      paused ? stop() : (show(i + 1), play());
      pause.setAttribute('aria-pressed', paused); pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (pause?.getAttribute('aria-pressed') !== 'true') play(); });
  }

  // Videos load only when asked for.
  document.querySelectorAll('.video').forEach(v => v.querySelector('.play').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = v.dataset.src; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = 'Video player';
    v.classList.add('playing'); v.replaceChildren(f);
  }));
}
