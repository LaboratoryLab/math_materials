/* y=ax² の変化の割合と平均の速さ：計算だけ。表示は view.js */
MA.math['j3-rate'] = (() => {
  /** 問い「変化の割合」の式 y=ax²。p, q：段階で使う測り始めと測り終わり、R：点をとる x の範囲（-R〜R） */
  const F = { u: { a: 1, p: 1, q: 3, R: 3 }, v: { a: .5, p: 2, q: 4, R: 4 }, w: { a: -1, p: 1, q: 3, R: 3 } };
  /** 問い「平均の速さ」。x 秒間に進む道のりは Bx²（m）、END 秒後まで見る */
  const B = 2, END = 4;
  const y = (a, x) => a * x * x + 0, rate = (a, p, q) => a * (p + q) + 0;
  /** x が p から q までの三角形 [始まり, かど, 終わり] */
  const tri = (a, p, q) => [[p, y(a, p)], [q, y(a, p)], [q, y(a, q)]];
  /** x が1ふえるごとの三角形をつないだ階段。横の線分を u、縦の線分を v だけ（0〜1）、p から q までの三角形の辺へよせる */
  const stairs = (a, p, q, u, v) => MA.range(p, q - 1).map(x => { const h = y(a, x) + (y(a, p) - y(a, x)) * u, c = x + 1 + (q - x - 1) * v; return { h: [[x, h], [x + 1, h]], v: [[c, y(a, x)], [c, y(a, x + 1)]] }; });
  /** 1辺 q の正方形から1辺 p の正方形をのぞいた残りを、たてに切って2つに分ける。stay：動かさない方（横 q-p、縦 q）。
      move(t)：上の部分（横 p、縦 q-p）を持ち上げ、右へ90°回しながら横へ運び、stay の上へおろす途中（t：0〜1）の、中心からの位置 → 座標 */
  const stay = (p, q) => [p, 0, q - p, q];
  const ease = (t, a, b) => { const x = MA.clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const move = (p, q, t) => { const turn = ease(t, .25, .75), z0 = (p + q) / 2, top = q + Math.hypot(p, q - p) / 2 + .1, z1 = q + p / 2, z = z0 + (top - z0) * ease(t, 0, .3) + (z1 - top) * ease(t, .7, 1), th = -Math.PI / 2 * turn, c = Math.cos(th), n = Math.sin(th), x = p / 2 + q / 2 * turn; return (u, v) => [x + u * c - v * n, z + u * n + v * c]; };
  /** 横 q-p、縦 rate の長方形を横1ずつに分けた i 番目の列 [x, 下（始まり）の y, 横, 縦]。t：ずらした割合（1で、直線 PQ が列の対角線になる） */
  const col = (a, p, q, i, t) => { const H = rate(a, p, q); return [p + i, (y(a, p) + i * H) * t, 1, H]; };
  return { F, B, END, y, rate, tri, stairs, stay, move, col };
})();
