/* ヒストグラムと相対度数：計算だけ。表示は view.js
   問い1：ボール投げの記録40人分（m。1m未満は切り捨て）を、幅 w の階級に分けて積む。問い2：人数のちがう2つの学校を、相対度数で比べる */
MA.math['j1-histogram'] = (() => {
  /* ---------- 問い1 ---------- */
  const G1 = [4, 6, 7, 9, 11, 11, 14, 15, 15, 15, 16, 18, 18, 18, 19, 19, 21, 24, 25, 28], G3 = [17, 22, 25, 25, 25, 26, 27, 28, 28, 28, 29, 29, 29, 30, 33, 33, 33, 34, 36, 39], END = 40;
  /** 小さい順に並べた40人。v：記録、g：学年（1か3） */
  const DATA = [...G1.map(v => ({ v, g: 1 })), ...G3.map(v => ({ v, g: 3 }))].sort((a, b) => a.v - b.v || a.g - b.g);
  /** 幅 w の階級ごとの度数。i 番目の階級は iw 以上 (i+1)w 未満 */
  const freq = w => { const f = Array(END / w).fill(0); DATA.forEach(d => f[Math.floor(d.v / w)]++); return f; };
  /** 幅 w のとき、1人ずつが入る階級 c と、下から何番目に積むか k（0から） */
  const stack = w => { const n = {}; return DATA.map(d => { const c = Math.floor(d.v / w); n[c] = (n[c] ?? -1) + 1; return { c, k: n[c] }; }); };
  /** 山の数：両どなりより高い所（同じ高さが続くときは1つと数える） */
  const peaks = f => { const g = f.filter((v, i) => i === 0 || v !== f[i - 1]); return g.filter((v, i) => v > (g[i - 1] ?? 0) && v > (g[i + 1] ?? 0)).length; };
  const top = w => { const f = freq(w), i = f.indexOf(Math.max(...f)); return { lo: i * w, hi: (i + 1) * w, n: f[i] }; };
  const count = (lo, hi) => DATA.filter(d => d.v >= lo && d.v < hi).length;
  /** はじめの図でのボールの高さ（落ちた所の左右）。ほかのボールからいちばん離れた高さを順に選ぶ。意味のない値なので、ばらけていればよい */
  const LANE = (() => { const p = []; DATA.forEach((d, i) => { let best = [-1, 0]; for (let j = 0; j < 40; j++) { const y = .8 + 14.6 * ((.37 * (i + 1) + j * .6180339887) % 1), m = Math.min(9, ...p.map((q, a) => Math.hypot((DATA[a].v - d.v) * .48, q - y))); if (m > best[0] + 1e-9) best = [m, y]; } p.push(best[1]); }); return p; })();

  /* ---------- 問い2 ---------- */
  const A = [8, 16, 13, 8, 4, 1], B = [16, 34, 44, 56, 36, 14], CW = 10, sum = a => a.reduce((x, y) => x + y, 0), NA = sum(A), NB = sum(B), K = NB / NA;
  const rel = f => f.map(v => v / sum(f));
  /** t 分未満の人数（t は階級の区切り） */
  const under = (f, t) => sum(f.slice(0, Math.round(t / CW)));
  /** 度数折れ線の点。両端の外に度数0の階級があると考える */
  const line = (f, k = 1) => [[-CW / 2, 0], ...f.map((v, i) => [(i + .5) * CW, v * k]), [(f.length + .5) * CW, 0]];
  return { DATA, END, freq, stack, peaks, top, count, LANE, A, B, NA, NB, K, CW, rel, under, line, sum };
})();
