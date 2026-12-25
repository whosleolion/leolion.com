// Dice that tumble across the TV and land on numbers that were already rolled (the numbers come from core.js, never from here).
import * as T from '/building/intermachinas/js/vendor/three.module.min.js';
export const MOST = 60; // more than this and the rest are only counted
const BLUE = '#1f45b5', EDGE = '#8fa9f2', V = (x, y, z) => new T.Vector3(x, y, z), kinds = {};
function d10() { const p = [], a = 1, c = Math.cos(Math.PI / 5), h = a * (1 - c) / (1 + c), e = i => { const q = i * Math.PI / 5; return [Math.cos(q), i % 2 ? h : -h, Math.sin(q)]; }; for (let i = 0; i < 10; i++) { const up = i % 2 === 0, A = [0, up ? a : -a, 0], l = e(i - 1), m = e(i), r = e(i + 1); p.push(...A, ...l, ...m, ...A, ...m, ...r); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return g; }
const shape = { 4: () => new T.TetrahedronGeometry(1.15), 6: () => new T.BoxGeometry(1.2, 1.2, 1.2).toNonIndexed(), 8: () => new T.OctahedronGeometry(1.05), 10: d10, 12: () => new T.DodecahedronGeometry(1), 20: () => new T.IcosahedronGeometry(1.05) }, FONT = { 4: .2, 6: .5, 8: .32, 10: .28, 12: .42, 20: .29 };
// what each die says, lowest first
const SAYS = { 2: ['6', [1, 1, 1, 2, 2, 2]], 3: ['6', [1, 1, 2, 2, 3, 3]], tens: ['10', [0, 10, 20, 30, 40, 50, 60, 70, 80, 90]], ones: ['10', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]] };
function kind(k) {
  if (kinds[k]) return kinds[k]; const [body, says] = SAYS[k] || [String(k), Array.from({ length: +k }, (_, i) => i + 1)], g = shape[body](), P = g.attributes.position, n = P.count, F = [], pts = [];
  for (let i = 0; i < n; i += 3) { let t = [0, 1, 2].map(j => V().fromBufferAttribute(P, i + j)), N = t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])).normalize(); if (N.dot(t[0]) < 0) { P.setXYZ(i + 1, ...t[2]); P.setXYZ(i + 2, ...t[1]); t = [t[0], t[2], t[1]]; N.negate(); } let f = F.find(q => q.n.dot(N) > .99); if (!f) F.push(f = { n: N, v: [], i: [] }); f.i.push(i); for (const p of t) if (!f.v.some(q => q.distanceTo(p) < .01)) f.v.push(p); }
  for (const f of F) for (const p of f.v) if (!pts.some(q => q.distanceTo(p) < .01)) pts.push(p);
  const cols = Math.ceil(Math.sqrt(F.length)), rows = Math.ceil(F.length / cols), Z = 256, cv = Object.assign(document.createElement('canvas'), { width: cols * Z, height: rows * Z }), x = cv.getContext('2d'), uv = new Float32Array(n * 2); x.fillStyle = BLUE; x.fillRect(0, 0, cv.width, cv.height);
  // opposite faces add up, as on real dice
  let lo = 0; if (body !== '4') for (const f of F) if (f.s == null) { const o = F.find(q => q.n.dot(f.n) < -.99); f.s = lo; o.s = F.length - 1 - lo; lo++; }
  const sayAt = i => k === 'tens' ? String(says[i]).padStart(2, '0') : String(says[i]);
  F.forEach((f, j) => {
    const c = f.v.reduce((a, b) => a.add(b), V()).divideScalar(f.v.length), apex = body === '10' ? f.v.reduce((a, b) => Math.abs(b.y) > Math.abs(a.y) ? b : a) : f.v[0], to = body === '6' ? f.v[0].clone().add(f.v.find(p => Math.abs(p.distanceTo(f.v[0]) - 1.2) < .01)).multiplyScalar(.5) : apex;
    f.up = to.clone().sub(c).normalize(); f.right = f.up.clone().cross(f.n).normalize(); const R = Math.max(...f.v.map(p => p.distanceTo(c))), at = p => { const q = p.clone().sub(c); return [((j % cols) + .5 + q.dot(f.right) / R * .48) * Z, (Math.floor(j / cols) + .5 - q.dot(f.up) / R * .48) * Z]; };
    for (const i of f.i) for (let m = 0; m < 3; m++) { const [a, b] = at(V().fromBufferAttribute(P, i + m)); uv[(i + m) * 2] = a / cv.width; uv[(i + m) * 2 + 1] = 1 - b / cv.height; }
    const ring = f.v.map(at), [X, Y] = at(c); ring.sort((a, b) => Math.atan2(a[1] - Y, a[0] - X) - Math.atan2(b[1] - Y, b[0] - X)); x.beginPath(); ring.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.closePath(); x.strokeStyle = EDGE; x.lineWidth = 9; x.stroke();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${FONT[body] * Z}px Anybody, sans-serif`;
    const put = (s, a, b, turn) => { x.save(); x.translate(a, b); x.rotate(turn); x.fillText(s, 0, FONT[body] * Z * .05); if (/^[69]$/.test(s) && says.length > 8) x.fillRect(-FONT[body] * Z * .28, FONT[body] * Z * .42, FONT[body] * Z * .56, 7); x.restore(); };
    if (body === '4') for (const p of f.v) { const [a, b] = at(p); put(sayAt(pts.findIndex(q => q.distanceTo(p) < .01)), X + (a - X) * .52, Y + (b - Y) * .52, Math.atan2(a - X, Y - b)); } else put(sayAt(f.s), X, Y, 0);
  });
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.deleteAttribute('normal'); g.computeVertexNormals(); const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  return kinds[k] = { g, pts, F, body, says, m: new T.MeshStandardMaterial({ map, roughness: .42, metalness: 0 }) };
}
// the turn that leaves a value on top, right way up
function rest(k, v) {
  const K = kind(k), yaw = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), (Math.random() - .5) * .6), from = new T.Matrix4(), to = new T.Matrix4();
  if (K.body === '4') { const p = K.pts[K.says.indexOf(v)], Y = p.clone().normalize(), f = K.F.find(q => q.v.some(w => w.distanceTo(p) < .01)), Z = f.n.clone().addScaledVector(Y, -f.n.dot(Y)).normalize(); from.makeBasis(Y.clone().cross(Z), Y, Z); }
  else { const ok = K.F.filter(f => K.says[f.s] === v), f = ok[Math.floor(Math.random() * ok.length)]; from.makeBasis(f.right, f.up, f.n); to.makeBasis(V(1, 0, 0), V(0, 0, -1), V(0, 1, 0)); }
  return yaw.multiply(new T.Quaternion().setFromRotationMatrix(to.multiply(from.transpose())));
}
export function dicebox(canvas) {
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }), S = new T.Scene(), C = new T.PerspectiveCamera(30, 1, .1, 100), sun = new T.DirectionalLight('#fff', 2.6), floor = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: .45 })); let on = [], raf = 0;
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sun.position.set(-6, 16, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 9, bottom: -9 }); S.add(floor, sun, new T.HemisphereLight('#fff', '#8792a8', 2.1)); C.position.set(0, 22, 0); C.up.set(0, 0, -1); C.lookAt(0, 0, 0);
  const H = 2 * 22 * Math.tan(Math.PI / 12), fit = () => { R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); }; addEventListener('resize', () => { fit(); if (on.length) R.render(S, C); }); fit();
  const p = V(), q = new T.Quaternion();
  function frame(now) { let busy = false; for (const o of on) { const t = Math.max(0, Math.min(1, (now - o.t0) / o.ms)), left = (1 - t) ** 2.4 * o.far; if (t < 1) busy = true; q.setFromAxisAngle(o.axis, -left / o.z).multiply(o.end); let low = 0; for (const w of o.pts) low = Math.min(low, p.copy(w).applyQuaternion(q).y); const b = t < .75 ? Math.abs(Math.cos(t / .75 * Math.PI * 2.5)) * (1 - t / .75) ** 1.6 * 3 : 0; o.mesh.quaternion.copy(q); o.mesh.position.set(o.x - o.dir.x * left, -low * o.z + b, o.y - o.dir.z * left); } R.render(S, C); raf = busy ? requestAnimationFrame(frame) : 0; }
  const clear = () => { cancelAnimationFrame(raf); raf = 0; for (const o of on) S.remove(o.mesh); on = []; R.render(S, C); };
  // groups: [[sides, [values]], ...]. Gives back how long they roll, and how many were left out.
  return { clear, roll(groups, still) {
    clear(); const l = []; let skip = 0; for (const [n, vs] of groups) for (const v of vs) { const one = n === 100 ? [['tens', Math.floor(v % 100 / 10) * 10], ['ones', v % 10]] : shape[n] || SAYS[n] ? [[n, v]] : null; if (!one || l.length + one.length > MOST) skip++; else l.push(...one); }
    const W = H * C.aspect * .86, h = H * .56, N = l.length; let cols = 1, z = 0; for (let c = 1; c <= N; c++) { const s = Math.min(W / c, h / Math.ceil(N / c)); if (s > z) { z = s; cols = c; } } z = Math.min(z, 3.6); const rows = Math.ceil(N / cols), now = performance.now(); let end = 0;
    l.forEach(([k, v], i) => { const K = kind(k), r = Math.floor(i / cols), inRow = r === rows - 1 ? N - r * cols : cols, a = (Math.random() - .5) * .7, dir = V(Math.cos(a), 0, Math.sin(a)), mesh = new T.Mesh(K.g, K.m), size = z * .4; mesh.castShadow = true; mesh.scale.setScalar(size); S.add(mesh);
      const ms = still ? 1 : 1500 + Math.random() * 500, wait = still ? 0 : Math.random() * 250; end = Math.max(end, ms + wait); on.push({ mesh, pts: K.pts, end: rest(k, v), z: size, x: (i % cols - (inRow - 1) / 2) * z + (Math.random() - .5) * z * .12, y: (r - (rows - 1) / 2) * z - H * .13, dir, axis: V(0, 1, 0).cross(dir).normalize(), far: H * C.aspect + 4, ms, t0: now + wait }); });
    raf = requestAnimationFrame(frame); return { ms: N ? end : 0, skip }; } };
}
