/* x²+px+q を、x² のタイル1枚、x のタイル p 本、1 のタイル q 枚で表し、長方形に並べる。計算だけ。表示は view.js
   座標：1 のタイルの1辺が1、x のタイルは X×1。x² のタイルの左上が (0,0)、下へ行くほど y は小さい。
   タイルは { c:中心, w, h, r:回した角 }。動かすのは平行移動と回転だけで、大きさは変えない */
MA.math['j3-factor'] = (() => {
  const X = 2.7, G = 1.14, SIDE = .8, FORM = { a: [6, 8], b: [7, 10], c: [6, 9], d: [4, 5] }; // X：x の長さ（整数でない長さ）、G：はなして置くときの間隔、SIDE：長方形とわきの間
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), lerp = (p, q, u) => p + (q - p) * u;
  /** 和が p になる2数の組（小さい方が先） */
  const pairs = p => each(Math.floor(p / 2), i => [i + 1, p - i - 1]);
  /** 角のあき a×b に 1 のタイル q 枚を置く。put 置ける枚数、left あまり、lack たりない枚数 */
  const judge = (a, b, q) => { const need = a * b; return { need, put: Math.min(need, q), left: Math.max(0, q - need), lack: Math.max(0, need - q), fit: need === q }; };
  /** (x+a)(x+b) になる組。なければ null */
  const answer = (p, q) => pairs(p).find(([a, b]) => judge(a, b, q).fit) || null;
  const sq = { c: [X / 2, -X / 2], w: X, h: X, r: 0 };
  /** はじめに置く所。x のタイルは x² の右に立てて、1 のタイルはその下に5枚ずつ */
  const bar0 = i => ({ c: [X + .55 + i * G + .5, -X / 2], w: 1, h: X, r: 0 }), one0 = i => ({ c: [X + .55 + (i % 5) * G + .5, -(X + 1.1 + Math.floor(i / 5) * G + .5)], w: 1, h: 1, r: 0 });
  /** 並べた所。はじめの a 本は右、残りは下（90° 回す） */
  const bar1 = (i, a) => i < a ? { c: [X + i + .5, -X / 2], w: 1, h: X, r: 0 } : { c: [X / 2, -(X + i - a + .5)], w: 1, h: X, r: Math.PI / 2 };
  /** わき（長方形の右）に2枚ずつ */
  const side = (i, p) => ({ c: [X + p - 1 + SIDE + (i % 2) * G + .5, -(X + .35 + Math.floor(i / 2) * G + .5)], w: 1, h: 1, r: 0 });
  /** 角のます。x² に近い方から、横に a 個ずつ */
  const cell = (j, a) => ({ c: [X + j % a + .5, -(X + Math.floor(j / a) + .5)], w: 1, h: 1, r: 0 });
  const mix = (s, t, u) => ({ c: [lerp(s.c[0], t.c[0], u), lerp(s.c[1], t.c[1], u)], w: s.w, h: s.h, r: lerp(s.r, t.r, u) });
  const corners = t => { const k = Math.cos(t.r), s = Math.sin(t.r); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const x = i * t.w / 2, y = j * t.h / 2; return [t.c[0] + x * k - y * s, t.c[1] + x * s + y * k]; }); };
  /** 全部の分け方を並べるときの左はし。k 番目（0〜）は右に k+1 本 */
  const GAP = 1.5, slot = k => k * (X + GAP) + k * (k + 1) / 2, span = p => { const n = Math.floor(p / 2); return slot(n - 1) + X + n; };
  return { X, G, SIDE, GAP, FORM, pairs, judge, answer, sq, bar0, one0, bar1, side, cell, mix, corners, slot, span };
})();
