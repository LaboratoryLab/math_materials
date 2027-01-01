/* 三角形が1つに決まる条件：辺 AB を先に置き、残りの条件に合う点 C が何か所あるかを調べる。計算だけ。表示は view.js
   k：'sss' 3辺、'sas' 2辺とその間の角、'asa' 1辺とその両端の角、'ssa' 2辺と間でない角（BC=r）、'aaa' 3つの角（AB=c は条件にない） */
MA.math['j2-congruence'] = (() => {
  const D = Math.PI / 180, unit = a => [Math.cos(a * D), Math.sin(a * D)], add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k], sub = (p, q) => add(p, q, -1), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), lerp = (a, b, u) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : a + (b - a) * u, rot = (p, a) => { const [c, s] = unit(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }, ang = p => Math.atan2(p[1], p[0]) / D;
  const COND = { sss: { c: 6, b: 5, a: 4 }, sas: { c: 6, b: 4, wA: 30 }, asa: { c: 6, wA: 50, wB: 60 }, ssa: { c: 6, wA: 30 }, aaa: { wA: 50, wB: 60, wC: 70 } };
  /** 条件に合う C（AB の上側）を、A に近い順に返す。n：裏返しを同じとみたときの、できる三角形の数。h：B から半直線までの距離 */
  const make = s => {
    const k = s.k, q = { ...COND[k], k }; if (k === 'ssa') q.a = s.r; if (k === 'aaa') q.c = s.c; const c = q.c, A = [0, 0], B = [c, 0]; let Cs;
    if (k === 'sss') { const x = (c * c + q.b * q.b - q.a * q.a) / (2 * c); Cs = [[x, Math.sqrt(q.b * q.b - x * x)]]; }
    if (k === 'sas') Cs = [unit(q.wA).map(v => v * q.b)];
    if (k === 'asa' || k === 'aaa') Cs = [unit(q.wA).map(v => v * c * Math.sin(q.wB * D) / Math.sin((q.wA + q.wB) * D))];
    if (k === 'ssa') { const h = c / 2, m = c * Math.cos(q.wA * D), w = q.a * q.a - h * h; q.h = h; q.H = unit(q.wA).map(v => v * m); // ∠A=30° なので、距離は AB の半分
      const e = Math.sqrt(Math.max(0, w)); Cs = (w < 0 ? [] : w === 0 ? [m] : q.a < c ? [m - e, m + e] : [m + e]).map(t => unit(q.wA).map(v => v * t)); }
    return { ...q, A, B, Cs, n: k === 'aaa' ? Infinity : Cs.length, far: Cs[Cs.length - 1] };
  };
  /** AB を折り目にして、下側の点 (x, -y) を w°（0〜180）起こした位置。[x, y, 紙からの高さ] */
  const fold = (p, w) => [p[0], -p[1] * Math.cos(w * D), p[1] * Math.sin(w * D)];
  /** 三角形 T を、形を変えずに（回転と平行移動だけで）置いた位置。真ん中の点を G へ、向きを a° 回す */
  const mid = T => [0, 1].map(i => (T[0][i] + T[1][i] + T[2][i]) / 3), place = (T, G, a) => { const g = mid(T); return T.map(p => add(G, rot(sub(p, g), a))); };
  /** 置き方（位置 p と向き t）の途中 */
  const pose = (a, b, u) => ({ p: lerp(a.p, b.p, u), t: lerp(a.t, b.t, u) }), tip = (o, L) => add(o.p, unit(o.t), L);
  return { COND, make, fold, mid, place, pose, tip, unit, add, sub, dist, lerp, rot, ang };
})();
