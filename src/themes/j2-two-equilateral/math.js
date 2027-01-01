/* 2つの正三角形（正方形）とかくれた合同：計算だけ。C を原点、A を左に置く。角は度。
   k：1つの角（60 か 90）、a=CA、b=CB、x：共通の角 DCE。△ACE を C のまわりに右へ k° 回すと △DCB になる */
MA.math['j2-two-equilateral'] = (() => {
  const A0 = 4, D = Math.PI / 180, unit = (t, r = 1) => [Math.cos(t * D) * r, Math.sin(t * D) * r], add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k], sub = (p, q) => add(p, q, -1), lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), ang = p => Math.atan2(p[1], p[0]) / D;
  /** C のまわりに、左回りに t° 回す */
  const rot = (p, t) => { const [c, s] = unit(t); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /** dir：それぞれの点の、C から見た向き */
  const make = s => {
    const k = s.sh === 'sq' ? 90 : 60, x = s.sh === 'sq' ? s.y : s.x, a = A0, b = s.b, w = 180 - 2 * k - x, dir = { A: 180, D: 180 - k, E: w + k, B: w };
    const P = { A: unit(dir.A, a), C: [0, 0], D: unit(dir.D, a), B: unit(dir.B, b), E: unit(dir.E, b) };
    if (k === 90) { P.F = add(P.A, P.D); P.G = add(P.B, P.E); }
    return { k, x, a, b, dir, P, one: ['C', 'A', 'E'], two: ['C', 'D', 'B'], p: k === 90 ? ['A', 'C', 'D', 'F'] : ['A', 'C', 'D'], q: k === 90 ? ['C', 'B', 'G', 'E'] : ['C', 'B', 'E'] };
  };
  const box = ps => [0, 1].map(i => [Math.min(...ps.map(p => p[i])), Math.max(...ps.map(p => p[i]))]);
  /** もとの図がちょうど入る枠。頂点が回って通る所もふくむ */
  const frame = r => box([...Object.values(r.P), ...MA.range(0, 1, .05).flatMap(u => [rot(r.P.A, -r.k * u), rot(r.P.E, -r.k * u)])]);
  /** 2つの三角形を取り出して置く所（向きは変えない）。wide なら横に、そうでなければ縦に並べる。v1,v2：動かす向きと長さ、box：全部が入る枠 */
  const apart = (r, wide, gap) => {
    const [p, q] = [r.one, r.two].map(n => box(n.map(c => r.P[c]))), i = wide ? 0 : 1, j = 1 - i, f = frame(r), c = b => (b[0] + b[1]) / 2, L = b => b[1] - b[0], all = L(p[i]) + L(q[i]) + gap, s = c(f[i]) - all / 2, v1 = [0, 0], v2 = [0, 0];
    if (wide) { v1[0] = s - p[0][0]; v2[0] = s + L(p[0]) + gap - q[0][0]; } else { v2[1] = s - q[1][0]; v1[1] = s + L(q[1]) + gap - p[1][0]; }
    v1[j] = c(f[j]) - c(p[j]); v2[j] = c(f[j]) - c(q[j]);
    return { v1, v2, box: box([...r.one.map(n => add(r.P[n], v1)), ...r.two.map(n => add(r.P[n], v2))]) };
  };
  /** 線分 pq と uv が交わる所の、p からの割合。交わらなければ null */
  const cross = (p, q, u, v) => { const d = sub(q, p), e = sub(v, u), w = sub(u, p), z = d[0] * e[1] - d[1] * e[0]; if (Math.abs(z) < 1e-9) return null; const t = (w[0] * e[1] - w[1] * e[0]) / z, m = (w[0] * d[1] - w[1] * d[0]) / z; return t > 0 && t < 1 && m > 0 && m < 1 ? t : null; };
  /** C から直線 DB までの距離（AE までの距離も同じ） */
  const high = r => { const { D: p, B: q } = r.P; return Math.abs(p[0] * q[1] - p[1] * q[0]) / dist(p, q); };
  /** AE と DB の「等しい」の印を置く割合。交わる点や端からいちばん遠い所 */
  const spot = r => { const { A, B, C, D, E } = r.P, h = [0, 1, cross(A, E, C, D), cross(A, E, D, B), cross(D, B, C, E), cross(D, B, A, E)].filter(v => v !== null), far = t => Math.min(...h.map(v => Math.abs(v - t) * (v === 0 || v === 1 ? .6 : 1))); return MA.range(.1, .9, .02).reduce((m, t) => far(t) > far(m) + 1e-9 ? t : m, .1); };
  /** 辺 pq の「等しい」の印を置く割合。q 寄りで、線分 uv と交わる所からはなす */
  const mark = (p, q, u, v) => { const t = cross(p, q, u, v) ?? 0, far = k => Math.min(Math.abs(k - t), (1 - k) * 1.3); return MA.range(.6, .84, .02).reduce((m, k) => far(k) > far(m) + 1e-9 ? k : m, .6); };
  return { unit, add, sub, lerp, dist, ang, rot, make, box, frame, apart, cross, high, spot, mark };
})();
