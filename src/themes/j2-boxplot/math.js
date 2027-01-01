/* 四分位数と箱ひげ図（中2）：計算だけ。表示は view.js */
MA.math['j2-boxplot'] = (() => {
  /** m人並んだ真ん中の席（1番目から数える）。偶数人なら2つ */
  const middle = m => m % 2 ? [(m + 1) / 2] : [m / 2, m / 2 + 1];
  /** 第2四分位数で前半と後半に分け、奇数人なら真ん中の1人はどちらにも入れない */
  const seats = n => { const h = Math.floor(n / 2), lo = middle(h); return { h, q1: lo, q2: middle(n), q3: lo.map(i => i + n - h) }; };
  /** a は小さい順 */
  const summary = a => { const n = a.length, st = seats(n), at = k => st[k].reduce((u, i) => u + a[i - 1], 0) / st[k].length, q1 = at('q1'), q2 = at('q2'), q3 = at('q3'); return { n, seats: st, q1, q2, q3, iqr: q3 - q1, five: [a[0], q1, q2, q3, a[n - 1]] }; };
  const mean = a => a.reduce((u, v) => u + v, 0) / a.length, count = (a, f) => a.filter(f).length;

  /* ---- かき方：自作データ（小さい順、分）。12人から1人ずつ、四分位数の値の人を加えるので、4つとも同じ箱ひげ図になる ---- */
  const PER = 3, BASE = [3, 10, 18, 24, 27, 31, 35, 36, 37, 41, 46, 57], ADD = [[], [33], [21, 39], [21, 33, 39]];
  const SETS = ADD.map(p => [...BASE, ...p].sort((a, b) => a - b));
  /** 小さい順に n 人並べたとき、それぞれの行き先。四分位数の席そのものなら { line: 1〜3 }、ほかは { part: 0〜3 の区切り } */
  const place = n => {
    const st = seats(n), Q = [st.q1, st.q2, st.q3];
    return Array.from({ length: n }, (_, j) => { const i = j + 1, k = Q.findIndex(q => q.length === 1 && q[0] === i); return k >= 0 ? { line: k + 1 } : { part: Q.filter(q => i >= q[q.length - 1]).length }; });
  };

  /* ---- 比べる：3つの道を20日ずつ。例1と例2は、同じ箱ひげ図になる2つのデータ（分、整数、小さい順） ---- */
  const DAYS = 20, FIVE = { A: [18, 22, 24, 27, 40], B: [12, 16, 20, 37, 46], C: [25, 28, 31, 33, 36] };
  const EX = [
    { A: [18, 19, 20, 21, 22, 22, 22, 23, 24, 24, 24, 25, 25, 26, 26, 28, 35, 37, 39, 40],
      B: [12, 13, 13, 15, 15, 17, 18, 18, 19, 20, 20, 21, 21, 23, 37, 37, 38, 38, 39, 46],
      C: [25, 26, 27, 27, 28, 28, 28, 29, 30, 31, 31, 32, 32, 32, 33, 33, 33, 34, 35, 36] },
    { A: [18, 19, 20, 21, 22, 22, 22, 23, 24, 24, 24, 25, 26, 26, 27, 27, 29, 30, 31, 40],
      B: [12, 14, 14, 14, 15, 17, 17, 18, 19, 20, 20, 35, 36, 36, 36, 38, 42, 45, 46, 46] }
  ];
  /** 例1（t=0）から例2（t=1）へ。順番を変えずに動かすので、途中でも箱ひげ図は変わらない */
  const blend = (k, t) => EX[0][k].map((v, i) => v + (EX[1][k][i] - v) * t);
  /** 区切り i（0〜3）の5日が、箱ひげ図だけから「全部 x 分以下」といえるか */
  const sure = (k, x, i) => FIVE[k][i + 1] <= x;
  /** 箱ひげ図だけから、間に合うといえる日数（少なくとも） */
  const atLeast = (k, x) => { const n = [0, 1, 2, 3].filter(i => sure(k, x, i)).length; return n ? n * DAYS / 4 : x >= FIVE[k][0] ? 1 : 0; };
  /** 20日のうち d 日（10 か 15）以上間に合うといえる、いちばん小さい x */
  const need = (k, d) => FIVE[k][d / (DAYS / 4)];
  const ok = (x, d = 15) => Object.keys(FIVE).filter(k => atLeast(k, x) >= d);
  return { PER, BASE, SETS, place, seats, summary, mean, count, DAYS, FIVE, EX, blend, sure, atLeast, need, ok };
})();
