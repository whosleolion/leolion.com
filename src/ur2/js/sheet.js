// The one text format for heroes and monsters. Plain text in, a sheet out. Nothing here knows any rules.
//   # Red                             the first # line is the name
//   HP: 28                            any "Word: value" line before the first power is shown as is
//   Color: #c4161c                    HP, AC, Speed, Color, Picture, Stats and Saves get their own place
//   1st level spells: [3]             a number in brackets is that many uses to tap off
//   ## Smite (When you hit) [1st level spells]     a power, when you use it, and what it spends
//   ## Red Nose (Action) [1]          or its own uses
//   # Antler Charge (Action) [1]      one # makes it a big card
// Text under a power opens when it is tapped. **Bold** works. Files hold several sheets with a line of === between them.
export const key = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
export function parse(text) {
  const s = { n: '', facts: [], pools: {}, pw: [], tx: [], bad: [] }; let cur = null;
  for (const line of String(text || '').split(/\r?\n/)) {
    const h = /^(#{1,3})\s*([^#\s].*)$/.exec(line);
    if (h) {
      if (!s.n && h[1] === '#' && !cur) { s.n = h[2].trim(); continue; }
      let t = h[2], slot = '', when = ''; t = t.replace(/\[([^\]]*)\]/, (q, v) => { slot = v.trim(); return ''; }).replace(/\(([^)]*)\)/, (q, v) => { when = v.trim(); return ''; });
      cur = { n: t.replace(/\s+/g, ' ').trim(), when, slot, big: h[1] === '#', t: [] }; s.pw.push(cur); continue;
    }
    if (cur) { cur.t.push(line); continue; }
    const f = /^([^:]{1,40}):\s*(.*)$/.exec(line.trim()); if (!f) { if (line.trim()) s.tx.push(line.trim()); continue; }
    const p = /^\[\s*(\d+)\s*\]$/.exec(f[2]); if (p) s.pools[key(f[1])] = { n: f[1].trim(), max: Math.min(40, +p[1]), shared: true }; else s.facts.push([f[1].trim(), f[2].trim()]);
  }
  for (const p of s.pw) {
    p.t = p.t.join('\n').trim(); if (!p.slot) continue; const k = key(p.slot);
    if (/^\d+$/.test(p.slot)) { p.pool = key(p.n); s.pools[p.pool] ??= { n: p.n, max: Math.min(40, +p.slot) }; } else if (s.pools[k]) p.pool = k; else s.bad.push(`${p.n} spends "${p.slot}", but there is no line that says ${p.slot}: [3]`);
  }
  if (!s.n) s.bad.push('Start with a line like # Name'); return s;
}
export const fact = (s, n) => s.facts.find(([k]) => k.toLowerCase() === n.toLowerCase())?.[1];
export const num = v => { const m = /-?\d+/.exec(v || ''); return m ? +m[0] : null; };
export const split = file => file.split(/^={3,}\s*$/m).map(t => t.trim()).filter(Boolean);
