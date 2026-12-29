// Convoy's store, with fixes kept to Ur 2 so the other games stay as they are.
// 1. News from the server waits until none of our own saves are in the air. Without it a quick second change could flicker back and be lost.
// 2. A browser allows only 6 connections to the database across ALL its tabs, and every live store holds one open. When they run out, saves wait forever.
//    So: rest: true lets go while the tab is hidden, and glance: true never holds one, it looks when the tab is shown, every 8 seconds, and on refresh().
//    Keep the GM's table, the TV and one lobby at one connection each.
import { openStore as open } from '/building/convoy/js/store.js';
function listen(s) {
  const es = s.es = new EventSource(s.url), on = type => es.addEventListener(type, e => { const ev = { type, ...JSON.parse(e.data) }; s.loaded = true; if (s.inflight || s.timer) s.buf.push(ev); else { s.apply(ev); s.emit(); } });
  es.onopen = () => { s.status = 'live'; s.emit(); }; es.onerror = () => { s.status = 'offline'; s.emit(); }; on('put'); on('patch');
}
export function openStore(game, { rest, glance } = {}) {
  const s = open(game); s.refresh = async () => {}; if (s.kind !== 'firebase') return s;
  s.settle = () => { s.inflight--; if (s.inflight > 0) return; clearTimeout(s.timer); s.timer = setTimeout(() => { s.timer = null; if (s.inflight > 0) return; for (const ev of s.buf.splice(0)) s.apply(ev); s.emit(); }, 150); };
  if (!rest && !glance) return s;
  s.es.close(); const shown = () => document.visibilityState === 'visible';
  if (glance) {
    let n = 0; const save = s.update.bind(s); s.update = u => { n++; return save(u); }; // an answer from before our own save is old news
    s.refresh = async () => { const was = n; try { const r = await fetch(s.url, { signal: AbortSignal.timeout(8000) }), v = await r.json(); if (!r.ok || was !== n || s.inflight) return; const same = s.loaded && JSON.stringify(v || {}) === JSON.stringify(s.state); s.state = v || {}; s.loaded = true; s.status = 'live'; if (!same) s.emit(); } catch { /* the next look may work */ } };
    s.refresh(); setInterval(() => { if (shown()) s.refresh(); }, 8000); document.addEventListener('visibilitychange', () => { if (shown()) s.refresh(); });
  } else { if (shown()) listen(s); else s.es = null; document.addEventListener('visibilitychange', () => { if (!shown()) { s.es?.close(); s.es = null; } else if (!s.es) listen(s); }); }
  return s;
}
