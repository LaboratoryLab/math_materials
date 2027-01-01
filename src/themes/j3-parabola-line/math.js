/* 放物線 y=ax² と直線 AB、三角形の面積：計算だけ。表示は view.js
   A の x 座標 p＜0＜B の x 座標 q。△OAB は y 軸で2つに分けて、△PAB は底辺 AB と高さで比べる */
MA.math['j3-parabola-line'] = (() => {
  const EPS = 1e-9, lerp = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  /** 3組。座標・傾き・切片・面積・答えの P がどれも整数か2分の1になる。from〜to は P を動かす範囲 */
  const SETS = [{ a: 1 / 4, p: -2, q: 6, from: -1.6, to: 5.6, init: 5 }, { a: 1 / 2, p: -4, q: 2, from: -3.6, to: 1.6, init: -3 }, { a: -1 / 4, p: -6, q: 4, from: -5.6, to: 3.6, init: -4.4 }];
  const y = (i, x) => SETS[i].a * x * x + 0;
  /** 直線 AB の傾き m（2点の増加量から）、切片 n（A から y 軸まで進む）、y 軸との交点 C */
  const info = i => { const { a, p, q } = SETS[i], A = [p, y(i, p)], B = [q, y(i, q)], dx = q - p, dy = B[1] - A[1], m = dy / dx, n = A[1] + m * (0 - p), ha = Math.abs(p), hb = Math.abs(q), base = Math.abs(n);
    return { a, p, q, A, B, O: [0, 0], C: [0, n], dx, dy, m, n, base, ha, hb, left: base * ha / 2, right: base * hb / 2, area: base * (ha + hb) / 2, Q: [m / a, m * m / a] }; }; // Q：ax²=mx の 0 でない解
  /** 点 v から直線 AB にひいた垂線の足 f と、足の位置 t（A で 0、B で 1） */
  const foot = (r, v) => { const d = [r.dx, r.dy], t = ((v[0] - r.p) * d[0] + (v[1] - r.A[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), f = lerp(r.A, r.B, t); return { f, t, h: Math.hypot(v[0] - f[0], v[1] - f[1]) }; };
  /** 放物線の上の P（x 座標 x）と △PAB の面積。底辺 AB と高さから */
  const at = (i, x) => { const r = info(i), P = [x, y(i, x)], { h } = foot(r, P); return { P, h, area: Math.hypot(r.dx, r.dy) * h / 2 }; };
  /** △PAB が △OAB より 小さい -1、等しい 0、大きい 1。高さを比べる */
  const cmp = (i, x) => { const d = at(i, x).h - foot(info(i), [0, 0]).h; return Math.abs(d) < EPS ? 0 : Math.sign(d); };
  /** y 軸に平行に、A, B を x 軸の上まで動かす途中（u: 0〜1） */
  const drop = (r, u) => ({ A: [r.p, r.A[1] * (1 - u)], B: [r.q, r.B[1] * (1 - u)] });
  return { SETS, lerp, y, info, foot, at, cmp, drop };
})();
