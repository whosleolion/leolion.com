// Convoy's store, with one fix kept to Ur 2 so the other games stay as they are: news from the server waits
// until none of our own saves are in the air. Without it a quick second change could flicker back and be lost.
import { openStore as open } from '/building/convoy/js/store.js';
export function openStore(game) {
  const s = open(game); if (s.kind !== 'firebase') return s;
  s.settle = () => { s.inflight--; if (s.inflight > 0) return; clearTimeout(s.timer); s.timer = setTimeout(() => { s.timer = null; if (s.inflight > 0) return; for (const ev of s.buf.splice(0)) s.apply(ev); s.emit(); }, 150); };
  return s;
}
