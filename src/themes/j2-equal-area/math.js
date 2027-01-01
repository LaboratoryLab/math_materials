/* 平行線と面積（等積変形）：計算だけ。表示は view.js
   底辺をとめて、頂点を底辺に平行な直線の上で動かす。3つの場面とも、動くのは「底辺 base の三角形」の頂点だけ */
MA.math['j2-equal-area'] = (() => {
  const EPS = 1e-9, W = 4, H = 6, LO = -2, HI = 7;
  const lerp = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], move = (ps, dx) => ps.map(p => [p[0] + dx, p[1]]);
  /** 点 v から直線 pq にひいた垂線の足と、その長さ */
  const foot = (p, q, v) => { const d = [q[0] - p[0], q[1] - p[1]], t = ((v[0] - p[0]) * d[0] + (v[1] - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), f = lerp(p, q, t); return { f, t, h: Math.hypot(v[0] - f[0], v[1] - f[1]) }; };
  /** 直線 pq と rs の交点（平行なら null） */
  const cross = (p, q, r, s) => { const a = [q[0] - p[0], q[1] - p[1]], b = [s[0] - r[0], s[1] - r[1]], k = a[0] * b[1] - a[1] * b[0]; return Math.abs(k) < EPS ? null : lerp(p, q, ((r[0] - p[0]) * b[1] - (r[1] - p[1]) * b[0]) / k); };
  /** 凸の図形を、たての直線 x=c で切る。[左側, 右側]（ないときは空） */
  const cut = (ps, c) => [-1, 1].map(s => { const o = []; ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length], a = s * (p[0] - c), b = s * (q[0] - c); if (a >= -EPS) o.push(p); if (a > EPS && b < -EPS || a < -EPS && b > EPS) o.push(lerp(p, q, a / (a - b))); }); return o.length > 2 && o.some(p => s * (p[0] - c) > 1e-6) ? o : []; });
  /** 三角形の中でいちばん広い所（3辺から同じ長さの点 c と、その長さ r）。文字を置く所 */
  const incircle = ([a, b, c]) => { const D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), x = D(b, c), y = D(c, a), z = D(a, b), t = x + y + z; return { c: [0, 1].map(i => (x * a[i] + y * b[i] + z * c[i]) / t), r: Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / t }; };

  /* ---- 場面1：BC=4、BC と l の距離 6。A は l の上の x=a ---- */
  const tri = a => { const A = [a, H], B = [0, 0], C = [W, 0]; return { A, B, C, f: [a, 0], M: lerp(A, B, .5), N: lerp(A, C, .5) }; };
  /** A が x から右のはし、左のはしを通って x にもどる（u: 0〜1） */
  const sweep = (x, u) => { const g = (a, b, f, t) => { const v = Math.min(1, Math.max(0, (u - f) / (t - f))); return a + (b - a) * v * v * (3 - 2 * v); }; return u < .28 ? g(x, HI, 0, .28) : u < .72 ? g(HI, LO, .28, .72) : g(LO, x, .72, 1); };
  /** 高さの半分で切った2つ。low：下の台形、top：上の三角形を AC の真ん中 N のまわりに 180°×u 回した位置 */
  const turn = (a, u) => { const { A, B, C, M, N } = tri(a), w = (a < 0 ? 1 : -1) * Math.PI * u, r = p => { const x = p[0] - N[0], y = p[1] - N[1]; return [N[0] + x * Math.cos(w) - y * Math.sin(w), N[1] + x * Math.sin(w) + y * Math.cos(w)]; }; return { low: [B, C, N, M], top: [A, M, N].map(r) }; };
  /** できた平行四辺形から、BC の真上をはみ出た部分を切って、BC の長さだけ平行移動する（v: 0〜1） */
  const slide = (a, v) => { const { low, top } = turn(a, 1), right = a > 0, c = right ? W : 0, dx = (right ? -W : W) * v, o = [];
    for (const [k, p] of [['low', low], ['top', top]]) { const [l, r] = cut(p, c), [inn, out] = right ? [l, r] : [r, l]; if (inn.length) o.push({ k, p: inn, out: false }); if (out.length) o.push({ k, p: move(out, dx), out: true }); } return o; };

  /* ---- 場面2：四角形 ABCD。D を AC に平行に動かして、BC の延長上の E へ ---- */
  const quad = x => { const A = [2.5, 6], B = [0, 0], C = [4.5, 0], D = [x, 4.5], E = cross(D, [D[0] + C[0] - A[0], D[1] + C[1] - A[1]], B, C); return { A, B, C, D, E, p: A, q: C, v0: D, v1: E, T: cross(A, E, C, D), flat: false }; };
  /* ---- 場面3：長方形の土地（横10、たて7.5）の境界線 PQR。Q を PR に平行に動かして、下の辺の上の S へ ---- */
  const L = { w: 10, h: 7.5, on: 4 }; // on：Q が線分 PR の上にくる x
  const land = x => { const P = [6, 7.5], R = [3, 0], Q = [x, 2.5], S = cross(Q, [Q[0] + R[0] - P[0], Q[1] + R[1] - P[1]], [0, 0], [L.w, 0]), flat = Math.abs(x - L.on) < EPS; return { P, Q, R, S, p: P, q: R, v0: Q, v1: S, T: flat ? null : cross(P, S, Q, R), flat, side: flat ? 0 : Math.sign(x - L.on) }; };
  return { W, H, LO, HI, L, lerp, move, foot, cross, cut, incircle, tri, sweep, turn, slide, quad, land };
})();
