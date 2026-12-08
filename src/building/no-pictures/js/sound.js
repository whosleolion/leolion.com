/* THERE ARE NO PICTURES OF US: the sound.
 * "Life of Riley" plays quietly from the start; as the fog rolls in it gives way
 * to the ambience (Klankbeeld, "horror ambience 13", freesound.org #133809, CC BY).
 * Browsers only allow sound after a tap/click/key, so it starts on the first one
 * if autoplay is refused. The speaker button in the nav mutes it (remembered).
 */
(() => {
  const btn = document.querySelector('.snd');
  const KEY = 'nopics-muted';
  let muted = localStorage.getItem(KEY) === '1';
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const make = (src) => { const a = new Audio(src); a.loop = true; a.preload = 'none'; a.crossOrigin = 'anonymous'; return a; };
  const riley = make('audio/riley.mp3');
  const fog = make('audio/fog.mp3');

  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, gR = null, gF = null, master = null;
  function graph() {
    if (ctx || !AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    gR = ctx.createGain(); gF = ctx.createGain(); gR.gain.value = 0; gF.gain.value = 0;
    ctx.createMediaElementSource(riley).connect(gR).connect(master);
    ctx.createMediaElementSource(fog).connect(gF).connect(master);
  }

  // the mix, from the fog level: Riley alone, then a slow handover as the fog arrives
  function mix(f) {
    // the ambience creeps in over the whole fog and stays low: a quarter of Riley's level at 60%, never past .2
    const a = Math.pow(smooth(0.03, 1, f), 1.8);
    return { r: 0.3 * (1 - smooth(0.02, 0.5, f)), f: 0.2 * a };
  }

  let started = false;
  function start() {
    if (started || muted) return;
    graph();
    const go = () => Promise.all([riley.play(), fog.play()]).then(() => {
      started = true; off();
    });
    (ctx && ctx.state === 'suspended' ? ctx.resume() : Promise.resolve()).then(go).catch(() => {});
  }
  const kick = () => start();
  const evs = ['pointerdown', 'keydown', 'touchend'];
  function off() { evs.forEach((e) => removeEventListener(e, kick, true)); }
  evs.forEach((e) => addEventListener(e, kick, true));
  start();   // autoplay, where the browser allows it

  function tick() {
    const f = window.__fog ? window.__fog.level : 0;
    const m = mix(f);
    if (gR) {
      const now = ctx.currentTime, k = muted ? 0 : 1;
      gR.gain.setTargetAtTime(m.r * k, now, 0.4);
      gF.gain.setTargetAtTime(m.f * k, now, 0.4);
    } else {                                  // no Web Audio: element volume (ignored on iOS)
      riley.volume = muted ? 0 : m.r; fog.volume = muted ? 0 : m.f;
    }
    if (started && m.r < 0.002 && !riley.paused) riley.pause();
    setTimeout(tick, 200);
  }
  tick();
  window.__snd = { riley, fog, get started() { return started; }, get gains() { return gR ? [gR.gain.value, gF.gain.value] : null; } };

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (started && !muted) ctx.resume();
  });

  if (btn) {
    btn.hidden = false;
    const show = () => { btn.setAttribute('aria-pressed', String(!muted)); btn.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on'); };
    show();
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      muted = !muted; localStorage.setItem(KEY, muted ? '1' : '0'); show();
      if (!muted) start();
    });
  }
})();
