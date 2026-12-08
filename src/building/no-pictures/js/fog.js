/* THERE ARE NO PICTURES OF US: the fog.
 *
 * The page is a normal show site. The longer someone stays (tab visible),
 * the more fog there is: first the pictures soften and drain, then wisps
 * roll in from the bottom, then the whole screen is a wall you can't click.
 * The cursor (or a finger) wipes a clear patch like a hand on a mirror; the
 * patch shrinks and regrows faster the thicker it gets.
 *
 * Test hooks (query string):
 *   ?nofog        no fog at all (for editing)
 *   ?fog=20       run 20x faster
 *   ?fogat=0.6    freeze at a fog level 0..1 (1 = the wall)
 */
(() => {
  const qs = new URLSearchParams(location.search);
  if (qs.has('nofog')) return;

  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPEED = Math.max(0.1, parseFloat(qs.get('fog')) || 1);
  const HOLD = qs.has('fogat') ? Math.min(1, Math.max(0, parseFloat(qs.get('fogat')) || 0)) : null;

  // seconds of attention. fog begins at T_START, the wall closes at T_WALL.
  const T_START = 25;
  const T_WALL = 190;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const level = (t) => (t <= T_START ? 0 : Math.min(1, Math.pow((t - T_START) / (T_WALL - T_START), 1.35)));

  // ---- the canvas ---------------------------------------------------------
  const cv = document.createElement('canvas');
  cv.id = 'fog';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');

  const SCALE = 7;               // css px per canvas px (soft by construction)
  let W = 0, H = 0, img = null, mask = null;

  function size() {
    W = Math.ceil(innerWidth / SCALE) + 1;
    H = Math.ceil(innerHeight / SCALE) + 1;
    cv.width = W; cv.height = H;
    img = ctx.createImageData(W, H);
    mask = new Float32Array(W * H);
  }
  size();
  addEventListener('resize', size);

  // tiling value-noise table
  const N = 256;
  const tab = new Float32Array(N * N);
  let seed = 7;
  for (let i = 0; i < tab.length; i++) { seed = (seed * 16807) % 2147483647; tab[i] = seed / 2147483647; }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let xf = x - xi, yf = y - yi;
    xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf);
    const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) * N, y1 = ((yi + 1) & 255) * N;
    const a = tab[y0 + x0], b = tab[y0 + x1], c = tab[y1 + x0], d = tab[y1 + x1];
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  }
  const fbm = (x, y) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.1 + 17.3, y * 2.1 + 3.7) + 0.15 * vnoise(x * 4.3 + 5.1, y * 4.3 + 11.9);

  // ---- the hand on the glass ---------------------------------------------
  let px = -999, py = -999, ppx = -999, ppy = -999, down = false;
  addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
  addEventListener('pointerleave', () => { px = py = -999; });
  addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) { px = t.clientX; py = t.clientY; } }, { passive: true });

  function brush(f) {
    if (px < 0) { ppx = ppy = -999; return; }
    if (walled && px === ppx && py === ppy) return;
    // before the wall: a wipe clears at once (less the thicker it gets).
    // at the wall: each pass only thins the fog a little; rub long enough and it opens.
    const r = (walled ? 70 : 34 + 120 * Math.pow(1 - f, 1.2)) / SCALE;   // radius in canvas px
    const strength = walled ? 0.07 : 0.9 - 0.8 * f;
    const cx = px / SCALE, cy = py / SCALE;
    // stamp along the segment so quick moves leave a trail, not dots
    const fx = ppx < 0 ? cx : ppx / SCALE, fy = ppy < 0 ? cy : ppy / SCALE;
    const steps = Math.max(1, Math.ceil(Math.hypot(cx - fx, cy - fy) / (r * 0.35)));
    for (let s = 1; s <= steps; s++) {
      const sx = fx + (cx - fx) * (s / steps), sy = fy + (cy - fy) * (s / steps);
      const x0 = Math.max(0, Math.floor(sx - r)), x1 = Math.min(W - 1, Math.ceil(sx + r));
      const y0 = Math.max(0, Math.floor(sy - r)), y1 = Math.min(H - 1, Math.ceil(sy + r));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - sx, y - sy) / r;
        if (d >= 1) continue;
        const v = (1 - d * d) * strength;
        const k = y * W + x;
        if (walled) mask[k] = Math.min(1, mask[k] + v);
        else if (v > mask[k]) mask[k] = v;
      }
    }
    ppx = px; ppy = py;
  }

  // ---- clock --------------------------------------------------------------
  let t = 0, last = performance.now(), f = HOLD ?? 0, frame = 0, walled = false;
  const wall = document.getElementById('wall');

  function engage() {
    walled = true;
    root.classList.add('fog-wall');
    cv.style.pointerEvents = 'auto';
    document.querySelectorAll('.page').forEach((el) => { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); });
    if (wall) wall.removeAttribute('hidden');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function render(time) {
    const dt = Math.min(0.25, (time - last) / 1000); last = time;
    if (!document.hidden) t += dt * SPEED;
    f = HOLD !== null ? HOLD : level(t);

    root.style.setProperty('--fog', f.toFixed(3));
    if (f >= 0.999 && !walled) engage();

    requestAnimationFrame(render);
    if (frame++ & 1) return;          // draw every other frame: ~30fps is plenty for fog
    if (f <= 0.002) return;

    brush(f);
    const drift = reduce ? 0 : time * 0.00006;
    const data = img.data;
    const th = 0.8 - f * 0.66;                                // coverage threshold
    const cap = 0.22 + 0.78 * Math.pow(f, 0.6);               // how opaque the thickest wisps get
    const fill = smooth(0.86, 1, f);                          // everything goes solid at the end
    const heal = (walled ? 0.0035 : 0.0016 + 0.012 * f) * (reduce ? 0.5 : 1);   // how fast wiped glass fogs back over
    for (let j = 0; j < H; j++) {
      const bias = (j / H - 0.35) * 0.55 * (1 - f * 0.6);     // fog pools low first
      for (let i = 0; i < W; i++) {
        const k = j * W + i;
        const u = i * 0.05 + drift * 9, v = j * 0.06 - drift * 3.5;
        const d = fbm(u, v) + bias;
        let a = clamp((d - th) / 0.26, 0, 1) * cap;
        a = a + (1 - a) * fill;
        const m = mask[k];
        if (m > 0) { a *= 1 - m; mask[k] = m > heal ? m - heal : 0; }
        const o = k * 4, shade = 0.93 + 0.07 * d;
        data[o] = 250 * shade; data[o + 1] = 238 * shade; data[o + 2] = 247 * shade; data[o + 3] = a * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  requestAnimationFrame(render);

  // for tests
  window.__fog = { get level() { return f; }, get t() { return t; } };
})();
