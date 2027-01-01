/* 続いた整数の和・奇数の和。数をブロックの個数で表す。位置は [列, 段]（段は下から 0, 1, …）。計算だけ。表示は view.js
   w：'3' と '5' は続いた整数の個数（まん中の数が n）、'o' は奇数 2m+1 と 2n+1（2列ずつに積む） */
MA.math['j2-consecutive-sum'] = (() => {
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), ease = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /** もとの数の列 */
  const nums = (w, n, m) => w === 'o' ? [2 * m + 1, 2 * n + 1] : each(+w, i => n + i - (w - 1) / 2);
  /** base：列ごとの、動かさないブロックの個数。moves：移すまとまり { from, to：いちばん下のブロックの位置, k：個数 }。
      続いた整数では、to は「たりない所」で、k は まん中の数との差。奇数では、k=1 のあまりを、もう1つのあまりのとなりへ */
  const make = (w, n, m) => {
    if (w === 'o') return { cols: 4, base: [m + 1, m, n, n], lone: [0, m], moves: [{ from: [2, n], to: [1, m], k: 1 }], clear: Math.max(m, n) + 1 };
    const h = (w - 1) / 2; return { cols: +w, base: each(+w, i => Math.min(n, n + i - h)), lone: null, moves: each(h, i => ({ from: [h + i + 1, n], to: [h - i - 1, n - i - 1], k: i + 1 })), clear: n };
  };
  const LIFT = .35;
  /** 移す途中の位置。上へ出す → 横へ → 下ろす（平行移動だけ。ほかのブロックに重ならない） */
  const at = (r, q, u) => { const top = r.clear + LIFT; return [q.from[0] + (q.to[0] - q.from[0]) * ease(u, .2, .8), u < .5 ? q.from[1] + (top - q.from[1]) * ease(u, 0, .22) : top + (q.to[1] - top) * ease(u, .78, 1)]; };
  /** 図に必要な段の数（スライダーのいちばん大きい値で、持ち上げた所まで） */
  const rows = (w, N) => w === 'o' ? N + 2 + LIFT : N + (w - 1) / 2 + LIFT;
  const sum = (w, n, m) => nums(w, n, m).reduce((a, b) => a + b, 0);
  /** 合計を表す「◯の倍数」の式の2つの部分 [1組の個数, 組の数] */
  const group = (w, n, m) => w === 'o' ? [2, m + n + 1] : [+w, n];
  return { nums, make, at, rows, sum, group, LIFT };
})();
