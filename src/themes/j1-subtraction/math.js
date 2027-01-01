/* 負の数をひく計算：矢印の位置だけ。a：ひかれる数、b：ひく数（整数） */
MA.math['j1-subtraction'] = (() => {
  const diff = (a, b) => MA.round(a - b), flip = b => b === 0 ? 0 : -b;
  /** 段階 k の中の区間 from〜to の進み具合 */
  const P = (st, k, from, to) => MA.prog(st, k, from, to);
  /** それぞれの矢印の [根もと, 先]。いつも同じ長さ・同じ向きのまま、横にずれるだけ
      sub：0→b　box：b→a（□の矢印。段階6で根もとが 0 へ）　opp：b→0（段階5で根もとが a へ）　add：0→a */
  const arrows = (a, b, st) => {
    const o = a - b, p = P(st, 5, .1, .85) * o, q = P(st, 6, .1, .85) * -b, r = MA.round;
    return { sub: [0, b], box: [r(b + q), r(a + q)], opp: [r(b + p), r(p)], add: [0, a] };
  };
  /** 段階4：0→b の矢印の写し。下の段へ平行移動（down）してから、真ん中を中心に半回転（turn）すると b→0 になる */
  const copy = st => ({ down: P(st, 4, 0, .4), turn: Math.PI * P(st, 4, .45, .88) });
  /** ひく数の符号と答え：0 負の数をひく　1 0をひく　2 正の数をひく */
  const zone = b => b < 0 ? 0 : b === 0 ? 1 : 2;
  return { diff, flip, arrows, copy, zone };
})();
