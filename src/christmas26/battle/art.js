import { HEROES } from './rules.js';
// Pictures for the maps and pieces come from the art folder. Dropping a file on the TV page swaps one on that device only.
// Takes one art file (JSON: board part name to base64 picture) or loose pictures: a file named after a piece
// (boss.png, prickler.png, red.png, santa.png for the sleigh) replaces it; otherwise the dark one is the machine, the light one the desert.
const HAVE = Object.fromEntries([...['sleigh', 'machine'].map(k => [k, `${k}.jpg`]), ...['boss', 'prickler', 'imp', 'fright', 'fiend', 'guard', 'elf', ...HEROES.map(h => h.id)].map(k => [k, `${k}.png`])].map(([k, f]) => [k, `/christmas26/battle/art/${f}`]));
const PARTS = ['santa', 'boss', 'prickler', 'imp', 'fright', 'fiend', 'guard', 'elf', ...HEROES.map(h => h.id)];
const TOP = { sleigh: .10, machine: .09 };
const db = () => new Promise((y, n) => { const q = indexedDB.open('xmas-maps', 1); q.onupgradeneeded = () => q.result.createObjectStore('m'); q.onsuccess = () => y(q.result); q.onerror = () => n(q.error); });
const ask = async (mode, f) => { const d = await db(); return new Promise((y, n) => { const q = f(d.transaction('m', mode).objectStore('m')); q.onsuccess = () => y(q.result); q.onerror = () => n(q.error); }); };
let made = {};
export async function art() {
  Object.values(made).forEach(u => URL.revokeObjectURL(u)); const o = {};
  try { for (const m of await ask('readonly', s => s.getAllKeys())) { const b = await ask('readonly', s => s.get(m)); o[m] = URL.createObjectURL(new Blob([b], { type: new Uint8Array(b)[0] === 0x89 ? 'image/png' : 'image/jpeg' })); } } catch { /* private window: no saved pictures */ }
  made = o; return { ...HAVE, ...o };
}
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export async function add(files) {
  for (const f of files) {
    if (/\.json$/i.test(f.name)) { for (const [k, v] of Object.entries(JSON.parse(await f.text()))) if (PARTS.includes(k) || k in TOP) { const raw = Uint8Array.from(atob(v), c => c.charCodeAt(0)).buffer; await ask('readwrite', s => s.put(raw, k)); } continue; }
    if (!f.type.startsWith('image/')) continue;
    const part = f.name.toLowerCase().replace(/\.\w+$/, ''); if (PARTS.includes(part)) { const raw = await f.arrayBuffer(); await ask('readwrite', s => s.put(raw, part)); continue; }
    const i = await createImageBitmap(f), tall = i.height > i.width, w = tall ? i.height : i.width, h = tall ? i.width : i.height, k = Math.min(1, 2400 / w), W = Math.round(w * k), H = Math.round(h * k);
    const c = canvas(W, H), x = c.getContext('2d'); if (tall) { x.translate(0, H); x.rotate(-Math.PI / 2); x.drawImage(i, 0, 0, H, W); } else x.drawImage(i, 0, 0, W, H);
    const t = canvas(16, 16), y = t.getContext('2d'); y.drawImage(c, 0, 0, 16, 16); const p = y.getImageData(0, 0, 16, 16).data; let sum = 0; for (let j = 0; j < p.length; j += 4) sum += p[j] + p[j + 1] + p[j + 2];
    const m = sum / 768 < 120 ? 'machine' : 'sleigh', o = canvas(W, W / 2), top = Math.min(TOP[m] * H, Math.max(0, H - W / 2)); o.getContext('2d').drawImage(c, 0, -top);
    const b = await new Promise(r => o.toBlob(r, 'image/jpeg', .92)), buf = await b.arrayBuffer(); await ask('readwrite', s => s.put(buf, m));
  }
  return art();
}
