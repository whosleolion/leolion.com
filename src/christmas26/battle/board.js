// Draws a map and its pieces. Used by the TV page and the GM phone page.
import { W, H, HEROES, FOES, WALLS, SLEIGH, STATIONS, PATCH, BELT, VENTS, toks, size, name } from './rules.js';
const U = 100, R = (r, c, x = '') => `<rect x="${r[0] * U}" y="${r[1] * U}" width="${r[2] * U}" height="${r[3] * U}" fill="${c}" ${x}/>`;
const grid = c => `<path d="${Array.from({ length: W + 1 }, (_, i) => `M${i * U} 0V${H * U}`).join('')}${Array.from({ length: H + 1 }, (_, i) => `M0 ${i * U}H${W * U}`).join('')}" stroke="${c}" stroke-width="2" fill="none"/>`;
const star = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = Math.PI * i / n - Math.PI / 2; return `${(r * Math.cos(t)).toFixed(1)},${(r * Math.sin(t)).toFixed(1)}`; }).join(' ');
const rock = ([x, y, w, h]) => { const X = x * U, Y = y * U, a = w * U, b = h * U; return `<path d="M${X + 6} ${Y + b * .35}L${X + a * .25} ${Y + 6}H${X + a * .8}L${X + a - 6} ${Y + b * .3}V${Y + b * .8}L${X + a * .85} ${Y + b - 6}H${X + a * .15}L${X + 6} ${Y + b * .8}Z" fill="#8a3f2b"/><path d="M${X + a * .16} ${Y + b * .36}L${X + a * .3} ${Y + b * .14}H${X + a * .75}L${X + a * .86} ${Y + b * .34}L${X + a * .7} ${Y + b * .52}H${X + a * .28}Z" fill="#b5603f"/>`; };
function sleighMap(s) {
  const { x, y, w, h } = SLEIGH, X = x * U, Y = y * U;
  return R([0, 0, W, H], '#e0a868') + `<path d="M0 380C500 520 700 300 1050 560L1050 660C700 420 500 640 0 500Z" fill="#cf9354"/>` + grid('#0000001c')
    + PATCH.map(([a, b, c, d]) => R([a, b, c, d], '#7f8f4a', 'rx="24" opacity=".55"') + Array.from({ length: c * d * 2 }, (_, i) => `<polygon points="${star(7, 20, 9)}" transform="translate(${(a + .3 + (i * .73) % (c - .4)) * U} ${(b + .3 + (i * .41) % (d - .4)) * U})" fill="#4d6128"/>`).join('')).join('')
    + WALLS.sleigh.map(rock).join('')
    + `<g class="sl"><path d="M${X + 10} ${Y + 178}H${X + 330}C${X + 395} ${Y + 178} ${X + 398} ${Y + 100} ${X + 345} ${Y + 100}" fill="none" stroke="#f2c230" stroke-width="14" stroke-linecap="round"/><path d="M${X + 20} ${Y + 25}C${X + 60} ${Y + 80} ${X + 150} ${Y + 84} ${X + 200} ${Y + 78}H${X + 330}C${X + 330} ${Y + 130} ${X + 300} ${Y + 156} ${X + 250} ${Y + 156}H${X + 70}C${X + 20} ${Y + 156} ${X + 6} ${Y + 90} ${X + 20} ${Y + 25}Z" fill="#c4161c"/>`
    + [[95, 28, 54, '#0b6b3a'], [205, 26, 52, '#1f3fbf']].map(([a, b, c, f]) => `<rect x="${X + a}" y="${Y + b}" width="${c}" height="${80 - b}" fill="${f}"/><rect x="${X + a + c / 2 - 5}" y="${Y + b}" width="10" height="${80 - b}" fill="#f2c230"/>`).join('')
    // the tank: Santa Clone grows as the repair goes on
    + `<rect x="${X + 150}" y="${Y - 22}" width="54" height="112" rx="26" fill="#bff5d2" stroke="#fff" stroke-width="7"/><circle cx="${X + 177}" cy="${Y + 60 - (s.repair?.p || 0) * .12}" r="${7 + (s.repair?.p || 0) * .13}" fill="#c4161c"/>` + '</g>';
}
function machineMap(s) {
  const [bx, by, bw, bh] = BELT;
  return R([0, 0, W, H], '#39424e') + R([1, 4, 5, 4], '#46505e') + grid('#ffffff14') + R(BELT, '#262c35')
    + Array.from({ length: bw * bh }, (_, i) => `<path d="M${(bx + i % bw + .65) * U} ${(by + Math.floor(i / bw) + .25) * U}l-32 25l32 25" fill="none" stroke="#f2c230" stroke-width="10" opacity=".7"/>`).join('')
    + VENTS.map(([x, y]) => R([x, y, 1, 1], '#20262e') + [25, 45, 65].map(d => `<rect x="${x * U + 18}" y="${y * U + d}" width="64" height="9" fill="${s.round % 2 ? '#59636f' : '#ff7a4d'}"/>`).join('')).join('')
    + WALLS.machine.map(r => R(r, '#171b21')).join('')
    + `<text x="250" y="380" class="lb" fill="#fff">Hatch</text>`
    + STATIONS.map(q => { const off = s.off?.[q.id]; return R([q.x, q.y, q.w, q.h], off ? '#59636f' : '#c4161c', 'rx="14" stroke="#fff" stroke-width="6"') + `<text x="${(q.x + q.w / 2) * U}" y="${(q.y + (q.y < 6 && q.h === 1 ? q.h : 0)) * U + (q.y < 6 && q.h === 1 ? 46 : -22)}" text-anchor="middle" class="lb" fill="#fff">${q.n}</text><text x="${(q.x + q.w / 2) * U}" y="${(q.y + q.h / 2) * U + 15}" text-anchor="middle" class="lb" fill="#fff">${off ? 'OFF' : 'ON'}</text>`; }).join('');
}
const LOOK = { prickler: ['#4d7a2a', '#dff0b8', 12, 46, 34], imp: ['#8f2f12', '#ffd9b0', 3, 52, 26], fright: ['#1f4f2e', '#ffb3c7', 9, 48, 28], fiend: ['#5b2410', '#ffb066', 6, 96, 80], guard: ['#8d99a8', '#17191d', 4, 50, 38], boss: ['#1a1220', '#d9a6ff', 11, 97, 74] };
function piece(t, s, tv) {
  if (t.k === 'gift') return `<rect x="-26" y="-20" width="52" height="44" fill="#fff"/><rect x="-5" y="-20" width="10" height="44" fill="#c4161c"/><rect x="-32" y="-30" width="64" height="16" fill="#c4161c"/>`;
  if (t.k === 'hero') { const h = HEROES.find(q => q.id === t.id); return `<circle r="42" fill="${t.down ? '#777' : h.c}" stroke="#fff" stroke-width="7"/><circle r="47" fill="none" stroke="#17191d" stroke-width="4"/><text y="14" text-anchor="middle" class="tk" fill="${t.down ? '#fff' : h.on}">${t.down ? 'X' : h.l}</text>`; }
  if (t.k === 'elf') return `<rect x="-38" y="-38" width="76" height="76" rx="16" fill="${t.down ? '#777' : '#f3f4f5'}" stroke="#0b6b3a" stroke-width="9"/><text y="13" text-anchor="middle" class="tk" fill="${t.down ? '#fff' : '#0b6b3a'}">${t.down ? 'X' : 'Elf'}</text>`;
  const [c, on, n, a, b] = LOOK[t.t], big = size(t) > 1, hurt = t.hp <= t.max / 2;
  return (t.t === 'guard' ? `<circle r="250" fill="#ffd84d" opacity=".13"/>` : '') + (t.t === 'boss' && !s.off?.gears ? `<circle r="104" fill="none" stroke="#7fe3ff" stroke-width="9"/>` : '')
    + `<polygon points="${star(n, a, b)}" fill="${c}" stroke="${hurt ? '#ff3b30' : on}" stroke-width="${hurt ? 9 : 5}"/><text y="${big ? 20 : 13}" text-anchor="middle" class="tk ${big ? 'bg' : ''}" fill="${on}">${t.t === 'boss' ? '!' : t.no}</text>`
    + (t.t === 'boss' && s.bossName ? `<text y="142" text-anchor="middle" class="nm">${s.bossName.replace(/[<&]/g, '')}</text>` : '')
    + (tv ? '' : `<rect x="-40" y="${big ? 84 : 40}" width="80" height="12" fill="#17191d"/><rect x="-40" y="${big ? 84 : 40}" width="${80 * Math.max(0, t.hp / t.max)}" height="12" fill="#ff3b30"/>`);
}
export function board(svg, tv) {
  svg.setAttribute('viewBox', `0 0 ${W * U} ${H * U}`);
  svg.innerHTML = '<g class="map"></g><g class="tks"></g>';
  const [mapG, tkG] = svg.children, els = {}; let mapKey = '';
  return (s, m, sel) => {
    const k = JSON.stringify([m, s.off, m === 'sleigh' && Math.floor((s.repair?.p || 0) / 5), m === 'machine' && s.round % 2]);
    if (k !== mapKey) { const jump = !mapKey.startsWith(`["${m}"`); mapG.innerHTML = m === 'machine' ? machineMap(s) : sleighMap(s); mapKey = k; if (jump) for (const id in els) { els[id].remove(); delete els[id]; } }
    const list = toks(s).filter(t => t.m === m && !(tv && t.hid)), live = new Set(list.map(t => t.id));
    for (const t of list) {
      let g = els[t.id];
      if (!g) { g = els[t.id] = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.id = t.id; g.innerHTML = '<g class="in"></g>'; (t.k === 'gift' ? tkG.prepend(g) : tkG.append(g)); }
      const z = size(t) / 2, h = piece(t, s, tv);
      g.style.transform = `translate(${(t.x + z) * U}px,${(t.y + z) * U}px)`; g.style.opacity = t.hid ? .4 : 1;
      if (g._h !== h) { if (g._hp > t.hp) hit(g); g.firstChild.innerHTML = g._h = h; } g._hp = t.hp;
      g.classList.toggle('sel', t.id === sel);
    }
    for (const id in els) if (!live.has(id)) { const g = els[id]; delete els[id]; if (tv) { g.classList.add('die'); setTimeout(() => g.remove(), 700); } else g.remove(); }
  };
}
export function hit(g) { if (!g) return; g.classList.remove('hit'); g.getBoundingClientRect(); g.classList.add('hit'); }
