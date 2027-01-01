/* 直線の位置関係：計算だけ。座標は [右, おく, 上]。もとになる辺はどの立体も AB（A が原点、右向き） */
MA.math['j1-skew-lines'] = (() => {
  const H = 3.8, EPS = 1e-9, RAD = Math.PI / 180;
  const add = (p, q, k = 1) => p.map((v, i) => v + k * q[i]), sub = (p, q) => add(p, q, -1), dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0), len = p => Math.sqrt(dot(p, p)), mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  /** 柱：上の底面の点（AB から左回り）と、下の底面の名前 */
  const prism = (top, low, th0, order) => { const n = top.length, U = 'ABCD'.slice(0, n), V = {}; top.forEach(([x, y], i) => { V[U[i]] = [x, y, 0]; V[low[i]] = [x, y, -H]; });
    return { V, th0, edges: order, faces: [U, [...low].reverse().join(''), ...top.map((_, i) => { const j = (i + 1) % n; return U[i] + low[i] + low[j] + U[j]; })] }; };
  const Q = ['BC', 'CD', 'AD', 'AE', 'BF', 'CG', 'DH', 'EF', 'FG', 'GH', 'EH'];
  /** edges は、AB のほかの辺（スライダーの順）。th0 は、はじめの見る向き（正面から右へ何度か） */
  const SOL = {
    box: prism([[0, 0], [6, 0], [6, 3.2], [0, 3.2]], 'EFGH', 38, Q),
    tri: prism([[0, 0], [6, 0], [.3, 3.8]], 'DEF', 36, ['BC', 'AC', 'AD', 'BE', 'CF', 'DE', 'EF', 'DF']),
    trap: prism([[0, 0], [5, 0], [5, 1.4], [0, 3.8]], 'EFGH', 46, Q)
  };
  const ends = (k, e) => [...e].map(c => SOL[k].V[c]), base = k => ends(k, 'AB');
  /** 直線 AB と直線 e の位置関係。par 平行、meet 交わる（at 交点、v その頂点の名前）、skew ねじれの位置 */
  const rel = (k, e) => {
    const [a, b] = base(k), [p, q] = ends(k, e), u = sub(b, a), w = sub(q, p), n = cross(u, w), nn = dot(n, n); if (nn < EPS) return { kind: 'par' };
    if (Math.abs(dot(n, sub(p, a))) > 1e-7) return { kind: 'skew' };
    const at = add(a, u, dot(cross(sub(p, a), w), n) / nn); return { kind: 'meet', at, v: Object.keys(SOL[k].V).find(c => len(sub(SOL[k].V[c], at)) < 1e-7) || null };
  };
  const count = k => { const c = { par: [], meet: [], skew: [] }; SOL[k].edges.forEach(e => c[rel(k, e).kind].push(e)); return c; };
  /** 立体の真ん中。見る向きを変えるときは、ここを図の真ん中に置いたまま回す */
  const mid = k => { const p = Object.values(SOL[k].V); return p.reduce((t, q) => add(t, q), [0, 0, 0]).map(v => v / p.length); };
  const EL = 25 * RAD;
  /** 見る向き th（度）の見取図。at: 点→図の座標、eye: 見る人のほうへの向き */
  const look = th => { const az = (th - 90) * RAD, c = MA.cam(az, EL); return { at: p => c(p).slice(0, 2), eye: [Math.cos(EL) * Math.cos(az), Math.cos(EL) * Math.sin(az), Math.sin(EL)] }; };
  /** はじめの見取図で、直線 AB と直線 e が重なって見える所。P は AB の上、Q は e の上、s と t は A から・e の始めからの割合。平行なら null */
  const seem = (k, e) => {
    const c = look(SOL[k].th0), [a, b] = base(k), [p, q] = ends(k, e), [A, B, C, D] = [a, b, p, q].map(c.at), u = sub(B, A), w = sub(D, C), d = u[0] * w[1] - u[1] * w[0]; if (rel(k, e).kind === 'par') return null;
    const r = sub(C, A), s = (r[0] * w[1] - r[1] * w[0]) / d, t = (r[0] * u[1] - r[1] * u[0]) / d; return { s, t, P: mix(a, b, s), Q: mix(p, q, t), on: s > 0 && s < 1 && t > 0 && t < 1 };
  };
  /** 直線をかく範囲（両端の点）。which 'A'：AB、'e'：相手。wide 1：重なって見える所まで、0：立体のまわりだけ */
  const OVER = 1, NEAR = .7;
  const span = (k, e, which, wide) => {
    const [p, q] = which === 'A' ? base(k) : ends(k, e), L = len(sub(q, p)), r = rel(k, e), z = seem(k, e), T = [0, 1], W = [0, 1], m = r.at && dot(sub(r.at, p), sub(q, p)) / L / L; if (r.at) T.push(m); if (z) W.push(which === 'A' ? z.s : z.t); if (r.at) W.push(m);
    const f = (v, o) => [Math.min(...v) - o / L, Math.max(...v) + o / L], a = f(T, NEAR), b = f(W, OVER); return [0, 1].map(i => mix(p, q, a[i] + (b[i] - a[i]) * wide));
  };
  /** 立体の面を n・x≦d の形にする（n は外向き） */
  const planes = k => SOL[k].P ||= SOL[k].faces.map(f => { const [a, b, c] = [...f].map(x => SOL[k].V[x]); let n = cross(sub(b, a), sub(c, a)); n = n.map(v => v / len(n)); const g = mid(k); if (dot(n, sub(g, a)) > 0) n = n.map(v => -v); return { f, n, d: dot(n, a) }; });
  /** 点 X が立体のかげになって見えないか（X から見る人のほうへ進むと、立体の中を通るか） */
  const hidden = (k, X, v) => { let lo = 1e-7, hi = 1e9; for (const { n, d } of planes(k)) { const a = d - dot(n, X), b = dot(n, v); if (Math.abs(b) < 1e-9) { if (a < 1e-7) return false; } else if (b > 0) hi = Math.min(hi, a / b); else lo = Math.max(lo, a / b); } return hi - lo > 1e-4; };
  /** 線分 pq を、見える・かくれる、平面 pl の手前・おくで分ける → [{a, b, hid, back}] */
  const pieces = (k, p, q, v, pl, n = 120) => {
    const cut = [0, 1]; if (pl) { const a = dot(pl.n, sub(p, pl.o)), b = dot(pl.n, sub(q, pl.o)); if (a * b < -EPS) cut.push(a / (a - b)); }
    const h = t => hidden(k, mix(p, q, t), v); for (let i = 0; i < n; i++) { let a = (i + .01) / n, b = (i + 1.01) / n; if (b > 1) break; const x = h(a); if (x === h(b)) continue; for (let j = 0; j < 30; j++) { const m = (a + b) / 2; if (h(m) === x) a = m; else b = m; } cut.push(a); }
    cut.sort((a, b) => a - b); const out = [];
    for (let i = 0; i + 1 < cut.length; i++) { if (cut[i + 1] - cut[i] < 1e-6) continue; const m = mix(p, q, (cut[i] + cut[i + 1]) / 2); out.push({ a: mix(p, q, cut[i]), b: mix(p, q, cut[i + 1]), hid: hidden(k, m, v), back: !!pl && dot(pl.n, sub(m, pl.o)) * dot(pl.n, v) < -1e-7 }); }
    return out;
  };
  /** AB をふくむ平面を、AB を軸に回す。角は、水平におくへ向かうときが 0、上へ正（度） */
  const tilt = p => Math.atan2(p[2], p[1]) / RAD, off = p => Math.hypot(p[1], p[2]), onAB = p => off(p) < EPS;
  const hinge = (k, e) => {
    const r = rel(k, e), V = SOL[k].V, L = V.B[0], c = [...e].filter(x => !onAB(V[x])), a = c.map(x => tilt(V[x]));
    if (r.kind === 'skew') { const face = x => Math.abs(tilt(V[x])) < EPS || Math.abs(tilt(V[x]) + 90) < EPS, j = face(c[0]) ? 0 : 1, to = c[j], from = c[1 - j]; return { from: tilt(V[from]), to: tilt(V[to]), first: from, last: to, far: Math.max(off(V[from]), off(V[to])) + .4, x: [-NEAR, L + NEAR] }; }
    const x = r.at ? [Math.min(0, r.at[0]), Math.max(L, r.at[0])] : [0, L], to = a[0]; return { from: Math.abs(to) < EPS ? 34 : Math.abs(to + 90) < EPS ? -50 : 0, to, far: Math.max(...c.map(y => off(V[y]))) + NEAR, x: [x[0] - NEAR, x[1] + NEAR] };
  };
  /** 回し具合 u（0〜1）のときの平面：長方形の4すみ、法線、いまの角 */
  const sheet = (k, e, u) => { const h = hinge(k, e), g = (h.from + (h.to - h.from) * u) * RAD, d = [0, Math.cos(g), Math.sin(g)], P = (x, t) => [x, t * d[1], t * d[2]], near = -.5; return { ...h, deg: g / RAD, d, o: [0, 0, 0], n: [0, -d[2], d[1]], box: [P(h.x[0], near), P(h.x[1], near), P(h.x[1], h.far), P(h.x[0], h.far)] }; };
  /** 直線 e が平面とぶつかる点。のっている・平行なら null */
  const pierce = (k, e, pl) => { const [p, q] = ends(k, e), b = dot(pl.n, sub(q, p)); return Math.abs(b) < 1e-7 ? null : add(p, sub(q, p), -dot(pl.n, p) / b); };
  /** 図の枠。mode 0：はじめの見取図、3：立体と交点（どの向きでも）、1：重なって見える所まで、2：平面も。範囲 T のどの向きでもはみ出さないようにする */
  const memo = {}, BASE = [[[9, -9], [9, -9]], [[-4.5, 4.5], [-3.9, 3.9]], [[-4.7, 4.7], [-4, 4]], [[9, -9], [9, -9]]];
  const frame = (k, e, mode, T) => memo[[k, mode % 3 ? e : '', mode, T]] ||= (() => {
    const ps = [...Object.values(SOL[k].V)], b = BASE[mode].map(v => [...v]); if (mode === 1) ps.push(...span(k, e, 'A', 1), ...span(k, e, 'e', 1)); if (mode === 2) ps.push(...span(k, e, 'A', 0), ...span(k, e, 'e', 0), ...sheet(k, e, 0).box, ...sheet(k, e, 1).box); if (mode === 3) SOL[k].edges.forEach(x => { const q = rel(k, x); if (q.at) ps.push(q.at); });
    for (let t = mode ? T[0] : 0; t <= (mode ? T[1] : 0); t += 5) { const c = look(SOL[k].th0 + t).at, o = c(mid(k)); for (const p of ps) c(p).forEach((v, i) => { b[i][0] = Math.min(b[i][0], v - o[i]); b[i][1] = Math.max(b[i][1], v - o[i]); }); }
    return { x: b[0], y: b[1] };
  })();
  return { mid, frame, H, SOL, ends, base, rel, count, look, seem, span, planes, hidden, pieces, hinge, sheet, pierce, tilt, add, sub, dot, len, cross, mix };
})();
