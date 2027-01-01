/* 一次関数の変化の割合とグラフ：計算だけ。表示は view.js */
MA.math['j2-linear-function'] = (() => {
  /** 問い「変化の割合」の式。y=ax+b */
  const F = { u: { a: 2, b: -1 }, v: { a: .5, b: 1 }, w: { a: -2, b: 3 } };
  /** 問い「式を読む」の直線。m: 切片の点から右へ進んで、はじめに方眼の角を通る所 */
  const L = { a: { a: 3 / 2, b: -1, m: 2 }, i: { a: -3 / 4, b: 3, m: 4 }, u: { a: 2 / 3, b: -2, m: 3 } };
  /** 点をとる x の範囲と、段階で使う測り始め・x の増加量 */
  const X0 = -2, X1 = 4, P0 = -2, H0 = 3;
  const y = (o, x) => o.a * x + o.b + 0;
  /** 点 (p, y) から x が h ふえるときの三角形 [始まり, かど, 終わり] */
  const tri = (o, p, h) => [[p, y(o, p)], [p + h, y(o, p)], [p + h, y(o, p + h)]];
  /** 整数か（方眼の角を通るか） */
  const whole = v => Math.abs(v - Math.round(v)) < 1e-9;
  /** 傾き a のグラフをかくときに進む量 [右へ, 上へ]。どちらも整数になるいちばん小さいもの */
  const go = a => { let m = 1; while (!whole(a * m)) m++; return [m, Math.round(a * m) + 0]; };
  /** x が1ふえる三角形を k 個つないだ階段。横の線分を u、縦の線分を v だけ（0〜1）、大きい三角形の辺までよせる */
  const stairs = (o, p, k, u, v) => { const Y = y(o, p), E = p + k, r = []; for (let i = 0; i < k; i++) { const x = p + i, h = Y + (y(o, x) - Y) * (1 - u), c = x + 1 + (E - x - 1) * v; r.push({ h: [[x, h], [x + 1, h]], v: [[c, y(o, x)], [c, y(o, x + 1)]] }); } return r; };
  return { F, L, X0, X1, P0, H0, y, tri, whole, go, stairs };
})();
