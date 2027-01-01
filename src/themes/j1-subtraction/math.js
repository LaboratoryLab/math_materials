/* 負の数をひく計算：どの説明でも使う数だけ。a：ひかれる数、b：ひく数（整数） */
MA.math['j1-subtraction'] = (() => {
  const diff = (a, b) => MA.round(a - b), flip = b => b === 0 ? 0 : -b;
  /** ひく数の符号と答え：0 負の数をひく　1 0をひく　2 正の数をひく */
  const zone = b => b < 0 ? 0 : b === 0 ? 1 : 2;
  /** 数の並び：ひく数の列 subs（b<0 は 1 ずつへらし、b≧0 は 1 ずつふやす）。known：知っているひき算（答えが 0 以上で、ひく数も 0 以上）の行の数。zero：0 をひく行。goal：求めたい行 */
  const rows = (a, b) => {
    const subs = b < 0 ? MA.range(b, Math.min(a, 2)).reverse() : MA.range(0, Math.max(b, 2));
    return { subs, known: subs.filter(v => v >= 0 && v <= a).length, zero: subs.indexOf(0), goal: subs.indexOf(b) };
  };
  /** カード：はじめの +1 の枚数 p と −1 の枚数 q、入れる 0 の組の数 n（取りのぞくカードが足りない分だけ）、取りのぞく枚数 take */
  const cards = (a, b) => { const p = Math.max(a, 0), q = Math.max(-a, 0), take = Math.abs(b), n = Math.max(0, take - (b < 0 ? q : p)); return { p, q, n, take }; };
  /** お金と借り・気球：合わせて a になる、プラスの数 p とマイナスの数 q（b をひくときに取りのぞける分だけ用意する） */
  const stock = (a, b) => { const q = b < 0 ? Math.max(-b, -a) : Math.max(a, b, 0) - a; return { p: a + q, q }; };
  return { diff, flip, zone, rows, cards, stock };
})();
