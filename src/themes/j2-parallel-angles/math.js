/* 平行線と角：計算だけ。角は { O:頂点, a0:はじめの向き（度、左回り）, w:大きさ（度） }。動かすのは平行移動と 180° の回転だけ */
MA.math['j2-parallel-angles'] = (() => {
  const D = Math.PI / 180, unit = a => [Math.cos(a * D), Math.sin(a * D)], add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k], lerp = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const ang = p => Math.atan2(p[1], p[0]) / D, sub = (p, q) => [p[0] - q[0], p[1] - q[1]], dist = (p, q) => Math.hypot(...sub(p, q));
  /** 角 S を、頂点が T に来るまで平行移動し（u：0〜1）、そこで 180° 回す（v：0〜1） */
  const carry = (S, T, u, v = 0) => ({ O: lerp(S.O, T, u), a0: S.a0 + 180 * v, w: S.w });

  /** 問い1：ℓ と m に n が交わる。n の傾きは A0°。m は交点 Q を通り、ℓ から d° 傾く。a は P、b（同位角）と c（錯角）は Q にある */
  const A0 = 60, H1 = 1.55, par = d => { const P = [H1 / Math.tan(A0 * D), H1], Q = [-P[0], -H1]; return { P, Q, d, a: { O: P, a0: 180, w: A0 }, b: { O: Q, a0: 180 + d, w: A0 - d }, c: { O: Q, a0: d, w: A0 - d } }; };
  /** 段階4で、m を一度傾けて（平行でないときは平行にして）もどす。k：0〜1〜0 */
  const swing = (d, k) => d + ((d === 0 ? 15 : 0) - d) * k;

  /** 問い2：C が原点、AC の長さは 4。∠B=b°、∠C=c°。D は BC の延長上、CE は BA を C まで平行移動した線 */
  const AC = 4, AMIN = 30, tri = (b, c) => { const a = 180 - b - c, C = [0, 0], A = add(C, unit(180 - c), AC), B = [-AC * Math.sin(a * D) / Math.sin(b * D), 0]; return { A, B, C, D: [1.7, 0], e: unit(b), a: { O: A, a0: ang(sub(B, A)), w: a }, b: { O: B, a0: 0, w: b }, c: { O: C, a0: 180 - c, w: c } }; };

  /** 問い3：ℓ と m の間の折れ線 APB。P が原点。a は A、b は B にある角。G は AP の延長と m の交点 */
  const H3 = 1.75, bend = (a, b) => { const A = [-H3 / Math.tan(a * D), H3], B = [-H3 / Math.tan(b * D), -H3], G = [-A[0], -H3], P = [0, 0]; return { A, B, P, G, h: H3, a: { O: A, a0: -a, w: a }, b: { O: B, a0: 0, w: b }, x: { O: P, a0: 180 - a, w: a + b }, r: Math.min(.92, .47 * (G[0] - B[0])) }; };
  return { D, unit, add, sub, lerp, ang, dist, carry, par, swing, tri, bend, A0, AMIN };
})();
