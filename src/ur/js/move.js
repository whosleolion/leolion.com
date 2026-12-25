// Moving pieces by hand, the same on the GM screen and a player's phone: shows the path, the feet, and who it would ride.
import * as K from './core.js';
export const verdict = (s, t, ft) => { const v = K.speed(s, t); return ft <= v ? [`${ft} of ${v} ft`, 'ok'] : ft <= v * 2 ? [`${ft} ft, needs a dash`, 'far'] : [`${ft} ft, too far`, 'no']; };
export function mover(draw, get, act, { can = () => true, after } = {}) {
  let P = null; const rt = (s, id) => K.root(s, K.tok(s, id)), stop = () => { P = null; draw.over(''); };
  return {
    piece(id) { const s = get(), t = K.tok(s, id); if (!t || !can(id)) return null; const r = K.root(s, t), [w, h] = K.dim(s, r); return { ...r, w, h }; },
    group(id) { const s = get(), r = rt(s, id); return [r.id, ...K.riders(s, r.id).map(t => t.id)]; },
    drag(id, x, y) {
      const s = get(), r = rt(s, id), [w, h] = K.dim(s, r); if (r.k === 'obj') return; if (P?.id !== r.id) P = { id: r.id, at: s.from?.[r.id] || [r.x, r.y], p: K.paths(s, r, s.from?.[r.id]) };
      const ride = K.rideAt(s, r.id, x, y); if (ride) return draw.over(draw.path([[x, y]], w, h, `Ride ${K.name(s, K.tok(s, ride[1]))}`, 'ok'));
      const q = K.route(P.p, x, y), far = 5 * Math.max(Math.abs(x - P.at[0]), Math.abs(y - P.at[1])); draw.over(q ? draw.path(q.p, w, h, ...verdict(s, r, q.ft)) : draw.path([P.at, [x, y]], w, h, `${far} ft, something is in the way`, 'no'));
    },
    move(id, x, y) { stop(); const s = get(), r = rt(s, id), ride = K.rideAt(s, r.id, x, y); after?.(id); act(d => { if (ride) { if (ride[1] === r.id) K.go(d, r.id, x, y); K.mount(d, ...ride); } else K.go(d, r.id, x, y); }); }, cancel: stop
  };
}
