/* チェバ・メネラウス：計算だけ。比は整数の組で持つ。チェバは辺を6等分、メネラウスは5等分した点を動かす。B(0,0) と C, A を固定 */
MA.math['mA-ceva-menelaus'] = (() => {
  const B = [0, 0], CE = { N: 6, A: [1.8, 5.6], B, C: [6, 0] }, ME = { N: 5, A: [1.2, 8.2], B, C: [5, 0] };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), red = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  /** チェバ：BP:PC=p:(6-p), CQ:QA=q:(6-q)。O は重み付きの重心、R は CO と AB の交点 */
  const ceva = (p, q) => {
    const { N, A, C } = CE, wB = (N - p) * (N - q), wC = p * (N - q), wA = p * q, S = wA + wB + wC;
    return { P: mix(B, C, p / N), Q: mix(C, A, q / N), R: mix(A, B, wB / (wA + wB)), O: [0, 1].map(i => (wA * A[i] + wB * B[i] + wC * C[i]) / S), ratios: [red(p, N - p), red(q, N - q), red(wB, wA)] };
  };
  /** メネラウス：AR:RB=r:(5-r), CQ:QA=q:(5-q)。d=0 のとき ℓ // BC で P はない。side は P がある側 */
  const mene = (r, q) => {
    const { N, A, C } = ME, n = (N - q) * (N - r), m = q * r, d = n - m, none = d === 0;
    return { Q: mix(C, A, q / N), R: mix(A, B, r / N), none, side: none ? '' : d > 0 ? 'C' : 'B', P: none ? null : mix(B, C, n / d), ratios: [none ? null : red(n, m), red(q, N - q), red(r, N - r)] };
  };
  /** ひとまわりする順。頂点→交点→頂点→…。メネラウスは、延長していない方の頂点（口）から延長の側へ進む */
  const walk = side => side === 'B' ? ['C', 'P', 'B', 'R', 'A', 'Q'] : ['B', 'P', 'C', 'Q', 'A', 'R'];
  /** 順にたどる6本の線分の名前。偶数番目（頂点→交点）は分母、奇数番目（交点→頂点）は分子 */
  const legs = side => walk(side).map((v, i, w) => [v, w[(i + 1) % 6]]);
  /** キツネの形：口 → A（耳）→ 2直線の交点（耳の間）→ P（耳） */
  const fox = side => [walk(side)[0], 'A', walk(side)[3], 'P'];
  return { CE, ME, ceva, mene, red, mix, walk, legs, fox };
})();
