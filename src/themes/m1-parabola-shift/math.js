/* 放物線の平行移動：計算だけ。表示は view.js */
MA.math['m1-parabola-shift'] = (() => {
  const z = v => v === 0 ? 0 : v;                                          // -0 を 0 に
  /** 頂点の形 a(x-p)^2+q を展開した係数 [a,b,c] */
  const expand = (a, p, q) => [a, z(-2 * a * p), z(a * p * p + q)];
  const value = (a, p, q, x) => a * (x - p) ** 2 + q;
  /** もとのグラフ y=ax^2 の点 (u, au^2) を、横に p、縦に q だけ動かす */
  const move = (a, p, q, u) => ({ from: [u, z(a * u * u)], to: [u + p, a * u * u + q] });
  /** 説明に使う点 P の x 座標（もとの曲線の左側。a>0 なら第2象限） */
  const pick = a => ({ 2: -1.5, 1: -2, .5: -2 })[Math.abs(a)];
  /** P を pick(a) から右へ、枠の外（|y|=16）まで動かす。w は 0〜1 */
  const run = (a, w) => pick(a) + (Math.sqrt(16 / Math.abs(a)) - pick(a)) * w;
  /** P を (p,q) だけ動かした Q と、折れ曲がる所。go: 先に横、次に縦 / back: Q から先に横、次に縦へもどる */
  const trip = (a, p, q, u) => { const { from: P, to: Q } = move(a, p, q, u); return { P, Q, go: [Q[0], P[1]], back: [P[0], Q[1]] }; };
  /** 折れ線 A→B→C を u（0〜1）だけ進んだ点。前半が A→B、後半が B→C */
  const along = (A, B, C, u) => { const [S, E, w] = u < .5 ? [A, B, 2 * u] : [B, C, 2 * u - 1]; return [S[0] + (E[0] - S[0]) * w, S[1] + (E[1] - S[1]) * w]; };
  return { pick, run, trip, along, expand, value, move };
})();
