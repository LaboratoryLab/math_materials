/* 二次関数の軸と頂点：計算だけ。表示は view.js */
MA.math['m1-axis-vertex'] = (() => {
  const z = v => v === 0 ? 0 : v;                                          // -0 を 0 に
  /** y=ax^2+bx+c の頂点（平方完成） */
  const vertex = (a, b, c) => ({ p: z(-b / (2 * a)), q: z(c - b * b / (4 * a)) });
  const value = (a, b, c, x) => a * x * x + b * x + c;
  /** y=ax^2+bx+c が y=c となる2つの x */
  const level = (a, b) => [0, z(-b / a)];
  /** y=ax^2 を頂点へ向かって w（0〜1）だけ動かした途中の放物線。w=1 で y=ax^2+bx+c に重なる */
  const slide = (a, b, c, w) => { const v = vertex(a, b, c); return x => a * (x - v.p * w) ** 2 + v.q * w; };
  /** b だけを動かすときに頂点が通る曲線 */
  const path = (a, c) => x => z(-a * x * x + c);
  return { vertex, value, level, slide, path };
})();
