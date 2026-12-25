// Where things live: the running game, your own library, the built-in packs, and pictures.
import { openStore } from '/building/convoy/js/store.js';
import { FIREBASE_DB_URL } from '/building/convoy/config.js';
const local = ['localhost', '127.0.0.1'].includes(location.hostname), DB = (local && new URLSearchParams(location.search).get('db')) || FIREBASE_DB_URL;
export const KINDS = ['enc', 'mon', 'map', 'hero'], openLive = () => openStore('ur-live'), openMine = () => openStore('ur-lib');
export const PACKS = ['srd', 'christmas', 'alts'];
export const packs = () => Promise.all(PACKS.map(p => fetch(`/ur/packs/${p}.json`).then(r => r.json())));
// one library: built-in things, with yours on top. Yours are saved as text so odd names can't upset the database.
export function merge(list, mine) {
  const lib = { enc: {}, mon: {}, map: {}, hero: {} }; for (const p of list) for (const k of KINDS) for (const o of p[k] || []) lib[k][o.id] = { ...o, pack: p.n };
  for (const k of KINDS) for (const [id, t] of Object.entries(mine?.[k] || {})) try { lib[k][id] = { ...JSON.parse(t), id, mine: 1, ...(lib[k][id]?.pack ? { over: lib[k][id].pack } : {}) }; } catch { /* skip a broken one */ }
  return lib;
}
export const pack = o => { const { mine, over, pack: _, ...r } = o; return JSON.stringify(r); };
/* pictures: a path on this site, or img:<id> for one you uploaded */
const got = {}, asked = {}, idb = () => new Promise((y, n) => { const q = indexedDB.open('ur-pics', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => y(q.result); q.onerror = () => n(q.error); });
const idbDo = async (m, f) => { const d = await idb(); return new Promise((y, n) => { const q = f(d.transaction('p', m).objectStore('p')); q.onsuccess = () => y(q.result); q.onerror = () => n(q.error); }); };
const url = id => `${DB.replace(/\/+$/, '')}/convoy/ur-img-${id}.json`;
export async function fetchPic(id) { let v; try { v = await idbDo('readonly', s => s.get(id)); } catch { /* private window */ } if (!v) { v = await (await fetch(url(id))).json(); if (v) idbDo('readwrite', s => s.put(v, id)).catch(() => {}); } return v; }
// games saved before a picture was replaced still ask for the old one
const NEW = { '/christmas26/battle/art/boss.png': '/ur/packs/art/boss.png' };
export function pic(ref, again) {
  ref = NEW[ref] || ref;
  if (!ref) return ''; if (!ref.startsWith('img:')) return /^(\/|https:\/\/)/.test(ref) ? ref : ''; if (got[ref]) return got[ref];
  (asked[ref] ||= []).push(again); if (asked[ref].length === 1) fetchPic(ref.slice(4)).then(v => { if (/^data:image\//.test(v || '')) got[ref] = v; for (const f of asked[ref]) f?.(); if (!got[ref]) setTimeout(() => delete asked[ref], 5000); else delete asked[ref]; }).catch(() => { delete asked[ref]; }); return '';
}
export async function upload(file, max, flat) {
  const b = await createImageBitmap(file), k = Math.min(1, max / Math.max(b.width, b.height)), c = Object.assign(document.createElement('canvas'), { width: Math.round(b.width * k), height: Math.round(b.height * k) }); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  let q = .86, v; do { v = flat ? c.toDataURL('image/jpeg', q) : c.toDataURL('image/webp', q); q -= .14; } while (v.length > 4e6 && q > .3); if (v.length > 9e6) throw new Error('That picture is too big. Try a smaller one.');
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), r = await fetch(url(id), { method: 'PUT', body: JSON.stringify(v) }); if (!r.ok) throw new Error('The picture did not save. Check your wifi and try again.');
  got['img:' + id] = v; const n = file.name?.match(/(?:^|\D)(\d{2})\s*x\s*(\d{1,2})(?!\d)/i), sq = n && Math.abs(n[1] / n[2] - b.width / b.height) < .12 ? +n[1] : 0; // many maps say their size in the name, like Cave 30x20
  return { ref: 'img:' + id, w: b.width, h: b.height, across: sq };
}
export const putPic = (id, v) => fetch(url(id), { method: 'PUT', body: JSON.stringify(v) });
