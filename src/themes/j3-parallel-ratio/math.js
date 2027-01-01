/* 三角形と比・平行線と比：計算だけ。図形を動かすのは平行移動と 180° の回転だけ。表示は view.js */
MA.math['j3-parallel-ratio'] = (() => {
  const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], lerp = (p, q, u) => add(p, sub(q, p), u), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), ang = v => Math.atan2(v[1], v[0]);
  const move = (ps, v, u = 1) => ps.map(p => add(p, v, u)), turn = (p, O, w) => { const [x, y] = sub(p, O), c = Math.cos(w), s = Math.sin(w); return [O[0] + x * c - y * s, O[1] + x * s + y * c]; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a, ratio = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };

  /** △ABC は AB=12, AC=15, BC=18。B が原点 */
  const AB = 12, AC = 15, BC = 18, ax = (AB ** 2 + BC ** 2 - AC ** 2) / (2 * BC), A = [ax, Math.sqrt(AB ** 2 - ax ** 2)], B = [0, 0], C = [BC, 0], H = A[1];
  /** D は A から d の所。side=1：辺 AB 上、side=-1：BA を A の方へのばした線の上。E は AC（の延長）上で DE // BC */
  const tri = (d, side = 1) => { const k = d / AB, D = lerp(A, B, k * side), E = lerp(A, C, k * side), F = add(C, sub(D, E)); return { A, B, C, D, E, F, k, AE: AC * k, EC: AC * (1 - k), DE: BC * k, BF: BC * (1 - k) }; };
  /** 取り出した三角形の置き場所：△ABC の下に、底辺の高さをそろえて左右に並べる */
  const LOW = { gap: 3, top: 3.4, k: .75 }, yb = -(LOW.top + LOW.k * H), low = q => { const x = -LOW.gap / 2; return { ade: sub([x, yb], q.D), dbf: sub([x + q.DE + LOW.gap, yb], q.B) }; };
  /** もとの長さ unit の部品を、長さ all の中に端からならべる。x：何こ分ずらし終えたか。各部品の [始まり, 終わり, 途中で切れるか] */
  const tiles = (unit, all, x = Infinity) => { const r = []; for (let j = 0; j * unit < all - 1e-9; j++) { const a = Math.min(j, x) * unit, b = Math.min(a + unit, all); r.push([a / all, b / all, (j + 1) * unit > all + 1e-9]); } return r; };

  /** 3本の平行線 ℓ, m, n（高さ h, h(1-k), 0）。p は A, B, C、q は P, Q, R で交わる。th：q と n のつくる角（度） */
  const h = 15.5, W = 4.6, three = (m, th) => { const k = m / 12, A = [5, h], C = [1.6, 0], P = [A[0] + W, h], R = [P[0] + h / Math.tan(th * Math.PI / 180), 0], go = sub(A, P); return { k, A, C, B: lerp(A, C, k), P, R, Q: lerp(P, R, k), go, Q1: add(lerp(P, R, k), go), R1: add(R, go) }; };
  return { add, sub, lerp, dist, ang, move, turn, ratio, tri, low, tiles, three, A, B, C, H, AB, AC, BC, LOW, yb, h };
})();
