(() => {
const { C, prog: P, clamp } = MA, M = MA.math['j3-expand'], { A, X, XA, GAP } = M, F = { fixed: true };
// 青の長さ（a、x）どうしの積は青、緑の長さ（b）どうしの積は緑、青×緑はオレンジ
const BL = C.main, GR = C.min, OR = C.max, HIT = C.accent, INK = '#22304d', DASH = '#94a3b8', REST = '#eef2f7';
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (p, q, t) => { const a = hex(p), b = hex(q); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * clamp(t, 0, 1)).toString(16).padStart(2, '0')).join(''); }, pale = (c, k) => mix('#ffffff', c, k);
const bOf = s => s.k === 'xab' ? s.q : s.b, N = s => Math.ceil((s.st || 0) - 1e-6);

/* ---------- 大きさ：長さの目盛りは、スライダーを動かしても同じ。段階で図が広がるときだけ、ゆっくり引く ---------- */
/** [今の横, 今の縦, 横の最大, 縦の最大] */
const ext = (k, n, b) => k === 'plus' ? [A + b, A + b, 16, 16] : k === 'xab' ? [X + b + (n > 2 ? XA : 0), X + XA, n > 2 ? 22 : 18, X + XA] : k === 'minus' ? (n ? [A + GAP + b, n > 2 ? A + GAP + b : A, 16 + GAP, 16 + GAP] : [A, A, A, A]) : n > 2 ? [A + b, A, 16, A] : [A, A, A, A];
const layout = (s, w, h, f) => {
  const { k, st } = s, n = N(s), b = bOf(s), u = P(st, n, 0, .3), p = ext(k, Math.max(0, n - 1), b), q = ext(k, n, b), [W, H, WM, HM] = p.map((v, i) => v + (q[i] - v) * u);
  const two = k === 'minus' || k === 'diff', L = (two ? 2.7 : 1.7) * f, R = (k === 'minus' ? 1.5 : k === 'diff' ? 2.5 : .8) * f, T = 1.8 * f, B = (two ? 1.5 : k === 'xab' ? .8 : .3) * f, E = 3 * f;
  // 横長の画面：正方形の図（(a+b)²、(a−b)²）は、式を右に置いて図を大きくする
  const zs = (h - T - B - .5 * f) / 16, need = 16 * f, sq = k === 'plus' || k === 'minus';
  if (sq && w - L - R - 16 * zs >= need) { const Z = (h - T - B - .5 * f) / HM, room = w - L - R - HM * Z, e = Math.min(room, 20 * f), pad = (room - e) / 2; return { z: Z, ox: L + pad + (WM - W) * Z / 2, oy: T + (HM - H) * Z / 2, ex: w - pad - e / 2, ew: e, eq: T + HM * Z / 2 }; }
  const z = Math.min((w - L - R) / WM, (h - T - B - E) / HM), slack = h - T - B - E - HM * z, ox = L + (w - L - R - W * z) / 2, oy = T + slack / 2 + (HM - H) * z / 2;
  return { z, ox, oy, ex: w / 2, ew: .95 * w, eq: T + slack / 2 + HM * z + B + E * .52 };
};
const fsOf = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const view = (s, w, h) => { const { z, ox, oy } = layout(s, w, h, fsOf(w, h)); return { x: [-ox / z, (w - ox) / z], y: [-(h - oy) / z, oy / z], pad: [0, 0, 0, 0] }; };

/* ---------- 文字：色のちがう文字を1列に並べる。k：[文字, 色] ---------- */
const em = t => [...t.replace('^{2}', '²')].reduce((u, c) => u + (c === '²' ? .38 : c === ' ' ? .24 : /[()]/.test(c) ? .35 : /[+\-=]/.test(c) ? .6 : /[0-9a-z]/.test(c) ? .52 : 1), 0);
const words = (g, px, py, k, size = 1.15, op = 1) => { if (op < .06) return; const f = size * g.fs; let x = px - k.reduce((u, [t]) => u + em(t), 0) * f / 2; for (const [t, c] of k) { const w = em(t) * f; g.text(g.ux(x + w / 2), g.uy(py), t.trim(), { ...F, size, dy: /\^/.test(t) ? -.085 * f : 0, bold: true, color: pale(c || INK, op) }); x += w; } };
const a = ['a', BL], x = ['x', BL], b = ['b', GR], ag = ['a', GR], a2 = ['a^{2}', BL], x2 = ['x^{2}', BL], b2 = ['b^{2}', GR], ab = ['ab', OR], abg = ['ab', GR], o = t => [t], pl = [' + '], mi = [' - '], eq = [' = '];
const AMB = [a, ['-'], b], SQ = op => [['('], a, [op], b, [')^{2}']], XL = [['('], x, ['+'], ag, [')('], x, ['+'], b, [')']], XR = [x2, pl, ['bx', OR], pl, ['ax', OR], pl, abg];
const EQ = {
  xab: [XL, XL, [...XL, eq, ...XR], [...XL, eq, ...XR], [...XL, eq, x2, pl, ['(a+b)x', OR], pl, abg]],
  plus: [SQ('+'), [...SQ('+'), eq, a2, pl, b2, pl, ['すきま', OR]], [...SQ('+'), eq, a2, pl, b2, pl, ab, pl, ab], [...SQ('+'), eq, a2, pl, ['2ab', OR], pl, b2], [...SQ('+'), eq, a2, pl, ['2ab', OR], pl, b2]],
  minus: [[a2], [a2, mi, ab], [a2, mi, ab], [a2, mi, ab, pl, b2], [...SQ('-'), eq, a2, mi, ab, pl, b2, mi, ab], [...SQ('-'), eq, a2, mi, ['2ab', OR], pl, b2]],
  diff: [[a2], [a2, mi, b2], [a2, mi, b2], [a2, mi, b2], [['('], a, ['+'], b, [')('], ...AMB, [')'], eq, a2, mi, b2]]
};
const same = (p, q) => p.length === q.length && p.every((t, i) => t[0] === q[i][0] && t[1] === q[i][1]);
const equation = (g, s, { ex, ew, eq: y }) => { const n = N(s), L = EQ[s.k], now = L[n], old = L[Math.max(0, n - 1)], put = (k, op) => words(g, ex, y, k, Math.min(1.5, .9 * ew / g.fs / Math.max(1, k.reduce((u, [t]) => u + em(t), 0))), op); if (s.st === n || same(now, old)) put(now, 1); else { put(old, 1 - P(s.st, n, 0, .2)); put(now, P(s.st, n, .85, 1)); } };

/* ---------- 部品 ---------- */
const box = (g, r, fill, q = {}) => g.poly(Array.isArray(r[0]) ? r : M.pts(r), { fill, fop: 1, color: INK, w: 2.4, ...q });
const frame = (g, r, color, w, q = {}) => g.poly(M.pts(r), { color, w, ...q }), edge = (g, p, q, color, w = 6.5, k = 1) => { if (k > 0) g.seg(p, [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], { color, w }); };
const tag = (g, c, k, op = 1, size = 1.3) => words(g, g.X(c[0]), g.Y(c[1]), k, size, op), ctr = p => [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2];
/** 辺の文字。図形の外側で、辺からの間はいつも同じ */
const top = (g, p, q, k, op, y = 0) => words(g, (g.X(p) + g.X(q)) / 2, g.Y(y) - .95 * g.fs, k, 1.15, op), bottom = (g, p, q, k, op, y) => words(g, (g.X(p) + g.X(q)) / 2, g.Y(y) + .95 * g.fs, k, 1.15, op);
const gapOf = (g, k) => (.45 + k.reduce((u, [t]) => u + em(t), 0) * 1.15 / 2) * g.fs, left = (g, p, q, k, op, x = 0) => words(g, g.X(x) - gapOf(g, k), (g.Y(p) + g.Y(q)) / 2, k, 1.15, op), right = (g, p, q, k, op, x) => words(g, g.X(x) + gapOf(g, k), (g.Y(p) + g.Y(q)) / 2, k, 1.15, op);
/** 2つの部品にまたがる長さ：上に、はしからはしまでの印をかく */
const span = (g, p, q, k, op) => { if (op < .06) return; const y = g.Y(0) - .95 * g.fs, c = pale(DASH, op), m = (g.X(p) + g.X(q)) / 2, e = (k.reduce((u, [t]) => u + em(t), 0) * .575 + .3) * g.fs, S = (x1, y1, x2, y2) => g.seg([g.ux(x1), g.uy(y1)], [g.ux(x2), g.uy(y2)], { color: c, w: 2.2 }), t = .35 * g.fs, l = g.X(p) + 1.5, r = g.X(q) - 1.5; S(l, y, m - e, y); S(m + e, y, r, y); S(l, y - t, l, y + t); S(r, y - t, r, y + t); words(g, m, y, k, 1.15, op); };
/** くっつく辺 */
const touch = (g, p, q, k = 1) => edge(g, p, q, HIT, 6.5, k);

/* ---------- (a+b)² ---------- */
const drawPlus = (g, s) => {
  const r = M.make('plus', s.b), { st } = s, n = N(s), W = r.W, e = P(st, 1, .88, 1), on = [P(st, 2, .05, .3), P(st, 2, .5, .75)];
  box(g, r.all, REST, { color: 'none' });
  [r.p, r.q].forEach((q, i) => { if (e > 0) box(g, q, mix(REST, pale(OR, .1 + .2 * on[i]), e), { color: 'none' }); if (on[i] > 0) frame(g, q, INK, 2.4, { op: on[i] }); });
  const pa = M.shift(r.a2, (1 - P(st, 1, .02, .42)) * (g.x0 - A - .2), 0), pb = M.shift(r.b2, (1 - P(st, 1, .44, .84)) * (g.x1 - A + .2), 0);
  if (n) { box(g, pa, pale(BL, .3)); box(g, pb, pale(GR, .3)); tag(g, M.mid(pa), [a2], P(st, 1, .36, .46)); tag(g, M.mid(pb), [b2], P(st, 1, .78, .88)); }
  const u = n === 3 ? P(st, 3, .08, .92) : n > 3 ? 1 - P(st, 4, 0, .6) : 0; if (u > 0) g.poly(M.spin(r.p, r.q, u), { fill: '#fff', fop: .45, color: 'none' }).poly(M.spin(r.p, r.q, u), { fill: OR, fop: .42, color: OR, w: 4.4 });
  frame(g, r.all, INK, 3.6);
  edge(g, [0, 0], [A, 0], BL); edge(g, [0, 0], [0, -A], BL); edge(g, [A, 0], [W, 0], GR); edge(g, [0, -A], [0, -W], GR);
  top(g, 0, A, [a]); top(g, A, W, [b]); left(g, 0, -A, [a]); left(g, -A, -W, [b]);
  [r.p, r.q].forEach((q, i) => tag(g, M.mid(q), [ab], on[i]));
};

/* ---------- (x+a)(x+b) ---------- */
const drawXab = (g, s) => {
  const r = M.make('xab', s.q), { st } = s, n = N(s), { W, H } = r, q = s.q, on = [0, 1, 2, 3].map(i => P(st, 2, .02 + .24 * i, .2 + .24 * i)), fly = P(st, 3, .32, .95), end = P(st, 4, .2, .7);
  const ps = [[r.x2, BL, x2], [r.bx, OR, ['bx', OR]], [r.ax, OR, ['ax', OR]], [r.ab, GR, abg]];
  if (n < 2) box(g, r.all, REST, { color: 'none' }); if (fly > 0) frame(g, r.ax, DASH, 2, { dash: true });
  ps.forEach(([p, c, t], i) => { if (n < 2 || i === 2 && fly > 0) return; box(g, p, mix(REST, pale(c, .3), on[i])); tag(g, M.mid(p), [t], i === 3 ? Math.min(on[i], Math.max(0, 1 - 8 * fly * (1 - fly))) : on[i]); });
  if (n === 1) { const e = [P(st, 1, .05, .45), P(st, 1, .5, .9)], O = { color: INK, w: 2.4 }; g.seg([X, 0], [X, -H * e[0]], O).seg([0, -X], [W * e[1], -X], O); }
  if (!fly) frame(g, r.all, INK, 3.6);
  edge(g, [0, 0], [X, 0], BL); edge(g, [0, 0], [0, -X], BL); edge(g, [X, 0], [W, 0], GR); edge(g, [0, -X], [0, -H], GR);
  if (n > 2) { const m = M.spin(r.ax, r.to, fly, true), k = P(st, 3, 0, .2), c = n > 3 ? 1 - P(st, 4, 0, .2) : k; if (fly > 0) { box(g, m, pale(OR, .3), { w: fly < 1 ? 3.4 : 2.4 }); edge(g, m[3], m[0], GR); tag(g, ctr(m), [['ax', OR]]); } if (c > .5) { touch(g, m[3], m[2], n > 3 ? 1 : k); touch(g, [W, 0], [W, -X], n > 3 ? 1 : k); } }
  top(g, 0, X, [x]); top(g, X, W, [b], n > 3 ? 1 - P(st, 4, 0, .2) : 1); left(g, 0, -X, [x]); left(g, -X, -H, [ag]);
  if (n > 2) { top(g, W, W + XA, [ag], n > 3 ? 1 - P(st, 4, 0, .2) : P(st, 3, .93, 1)); span(g, X, W + XA, [ag, ['+'], b], end); }
};

/* ---------- (a−b)² ---------- */
const drawMinus = (g, s) => {
  const r = M.make('minus', s.b), { st, b: B } = s, n = N(s), d = r.d, c1 = P(st, 1, .1, .35), m1 = P(st, 1, .42, .95) * (GAP + B), c2 = P(st, 2, .05, .4), c3 = P(st, 2, .55, .9), t3 = P(st, 3, .3, .45), m3 = (1 - P(st, 3, .5, .95)) * -(GAP + B), c4 = P(st, 4, .05, .3), m4 = P(st, 4, .38, .95) * -(GAP + B), LO = pale(BL, .13), HI = pale(BL, .36);
  if (n) frame(g, r.all, DASH, 2, { dash: true });
  const str = M.shift(r.right, m1, 0), und = M.shift(r.under, 0, m4), low = M.shift(r.low, 0, m4), tile = M.shift(r.b2, 0, c4 > 0 ? m4 : m3);
  const f1 = mix(LO, pale(OR, .3), c4), f2 = mix(LO, pale(OR, .3), c1); if (c4 === 1) box(g, und, f1, { color: 'none' }); else box(g, low, f1, { color: f1, w: 1 }); box(g, str, f2, { color: f2, w: 1 });
  if (!n) frame(g, r.all, INK, 3); else { frame(g, str, c1 > .5 ? INK : DASH, 2.4); if (c4 < .5) frame(g, low, INK, 2.4); }
  if (n > 1 && n < 4) { const k = n < 3 ? 1 : 1 - P(st, 3, .3, .5); frame(g, r.under, OR, 4, { dash: true, op: n < 3 ? c2 : 1 }); if (c3 > 0 && k > 0) { frame(g, r.b2, GR, 4, { dash: true, op: c3 * k }); tag(g, M.mid(r.b2), [b2], c3 * k); } }
  if (n > 2 && t3 > 0 && c4 < 1) { box(g, tile, mix(pale(GR, .32 * t3), pale(OR, .3), c4), { color: c4 > .5 ? 'none' : INK, op: t3 }); tag(g, M.mid(tile), [b2], t3 * Math.max(0, 1 - 3 * c4)); }
  if (c4 >= .5) frame(g, und, INK, 2.4);
  box(g, r.keep, HI, { w: 4.4 });
  edge(g, [str[0], 0], [str[0] + B, 0], GR); edge(g, [str[0] + B, 0], [str[0] + B, -A], BL);
  if (n < 4) edge(g, [0, -d], [0, -A], GR); else { edge(g, [0, und[1] + B], [0, und[1]], GR); edge(g, [0, und[1]], [A, und[1]], BL); }
  tag(g, M.mid(r.keep), SQ('-'), 1, Math.min(1.3, d * g.kx / g.fs / 3.2)); tag(g, M.mid(str), [ab], c1); tag(g, M.mid(und), [ab], Math.max(0, 2 * c4 - 1));
  top(g, 0, d, AMB); top(g, str[0], str[0] + B, [b]); left(g, 0, -d, AMB); left(g, und[1] + B, und[1], [b]); right(g, 0, -A, [a], 1, str[0] + B);
  if (n > 1) bottom(g, 0, A, [a], n === 2 ? c2 : n === 3 ? 1 - P(st, 3, .2, .3) + P(st, 3, .95, 1) : 1, und[1]);
};

/* ---------- (a+b)(a−b) ---------- */
const drawDiff = (g, s) => {
  const r = M.make('diff', s.b), { st, b: B } = s, n = N(s), d = r.d, out = P(st, 1, .05, .9), gone = P(st, 1, .45, .88), cut = P(st, 2, .05, .45), hit = P(st, 2, .55, .9), fly = P(st, 3, .32, .95), off = n > 2 ? 1 - P(st, 3, 0, .25) : 1, end = P(st, 4, .2, .7), m = M.spin(r.low, r.to, fly, true), LB = pale(BL, .22), DB = pale(BL, .46);
  if (out > 0) frame(g, r.b2, n > 2 ? DASH : GR, 2.2, { dash: true });
  if (n < 2) box(g, r.L, LB, { w: 3.4 }); else { if (fly > 0) frame(g, r.low, DASH, 2.2, { dash: true }); box(g, r.up, LB, { color: n > 2 || cut === 1 ? INK : 'none', w: 3 }); box(g, m, mix(LB, DB, cut), { color: n > 2 || cut === 1 ? INK : 'none', w: 3 }); if (n === 2 && cut < 1) g.poly(r.L, { color: INK, w: 3.4 }); }
  if (gone < 1) { const t = M.shift(r.b2, out * 3.4, 0); box(g, t, pale(GR, .32), { op: 1 - gone, w: 3 }); tag(g, M.mid(t), [b2], 1 - gone); }
  edge(g, [0, 0], [A, 0], BL);
  if (n < 2) edge(g, [0, 0], [0, -A], BL);
  if (n >= 2) { if (n < 4) edge(g, m[3], m[0], GR); const k = n > 3 ? (P(st, 4, 0, .3) < .5 ? 1 : 0) : 1; if (k) { touch(g, m[3], m[2], cut); touch(g, [A, 0], [A, -d], hit); } }
  const two = P(st, 2, .1, .45), one = n > 1 ? 1 - P(st, 2, 0, .1) : 1, join = n > 3 ? 1 - P(st, 4, 0, .2) : P(st, 3, .93, 1);
  top(g, 0, A, [a], n > 3 ? join : 1); left(g, 0, -A, [a], one); left(g, 0, -d, AMB, two); left(g, -d, -A, [b], two * off);
  right(g, -d, -A, [b], n === 1 ? 1 - P(st, 1, 0, .1) + P(st, 1, .88, 1) : off, A); bottom(g, d, A, [b], off, -A); right(g, 0, -d, AMB, hit * off, A); bottom(g, 0, d, AMB, two * off, -A);
  if (n > 2) { top(g, A, A + B, [b], join); if (n > 3) { const r2 = [0, -d, A + B, d]; frame(g, r2, INK, 3 + 1.4 * end); edge(g, [0, 0], [A, 0], BL); edge(g, [A, 0], [A + B, 0], GR); } span(g, 0, A + B, [a, ['+'], b], end); }
};
const DRAW = { xab: drawXab, plus: drawPlus, minus: drawMinus, diff: drawDiff };

/* ---------- 文章 ---------- */
const PROB = {
  xab: '縦が $x+a$、横が $x+b$ の長方形の面積を使って、$(x+a)(x+b)$ を展開しなさい。',
  plus: '1辺が $a+b$ の正方形の面積を使って、$(a+b)^2$ を展開しなさい。$a^2+b^2$ と等しいといえるか。',
  minus: '1辺が $a$ の正方形から、1辺が $a-b$ の正方形を残すように切り取る。このことを使って、$(a-b)^2$ を展開しなさい。',
  diff: '1辺が $a$ の正方形のかどから、1辺が $b$ の正方形を切り取った。残りの図形を使って、$(a+b)(a-b)=a^2-b^2$ となるわけを説明しなさい。'
};
const STEPS = {
  xab: s => ['縦が $x+a$、横が $x+b$ の長方形。面積は $(x+a)(x+b)$', '縦も横も、$x$ の所で分ける。4つの長方形になる。', '1つずつ、縦×横で面積を求める。全体は、4つの面積の和。',
    '$ax$ の長方形を切り取って $90^\\circ$ 回すと、$bx$ の長方形と、長さ $x$ の辺どうしがぴったり合う。',
    s.q === XA ? '$b=a$ のとき、もとの図形は正方形。<br>$(x+a)^2=x^2+2ax+a^2$' : '合わせた長方形は、縦 $x$、横 $a+b$。<br>$x$ の係数は $a$ と $b$ の和、数の項は $a$ と $b$ の積。'],
  plus: () => ['1辺が $a+b$ の正方形。面積は $(a+b)^2$', '中に、$a^2$ の正方形と $b^2$ の正方形を入れる。これだけでは、すきまが残る。', 'すきまは2つの長方形。どちらも、2辺の長さは $a$ と $b$ だから、面積は $ab$',
    '右上の長方形を写して $90^\\circ$ 回すと、左下の長方形にぴったり重なる。同じ $ab$ が2つで $2ab$', '4つの部分の和が、もとの正方形。$2ab$ をわすれると、オレンジの分だけたりない。'],
  minus: () => ['1辺が $a$ の正方形。左上の、1辺が $a-b$ の正方形の面積が $(a-b)^2$', '右から、縦 $a$、横 $b$ の長方形を切り取る。面積は $ab$ へる。', '下からも $ab$ の長方形をひきたい。でも、かどの $b^2$ はもうないので、$b^2$ だけたりない。',
    'かどに $b^2$ をたす。これで、縦 $b$、横 $a$ の長方形がそろった。', 'そろった $ab$ をひく。残りは、ちょうど $(a-b)^2$ の正方形。', '$ab$ を2回ひくと、かどの $b^2$ を2回ひくことになる。<br>だから、$b^2$ を1回たしてもどす。'],
  diff: () => ['1辺が $a$ の正方形のかどに、1辺が $b$ の正方形をかく。', 'かどの正方形を切り取る。残りの面積は $a^2-b^2$', '横にまっすぐ切って、2つの長方形に分ける。赤い2つの辺は、どちらも長さが $a-b$',
    '下の長方形を $90^\\circ$ 回して、赤い辺どうしを合わせる。', '縦 $a-b$、横 $a+b$ の長方形になった。切って動かしただけだから、面積は $a^2-b^2$ のまま。']
};
const LAST = { xab: 4, plus: 4, minus: 5, diff: 4 }, MS = { xab: [0, 1800, 3000, 3600, 1200], plus: [0, 3000, 1800, 2800, 1800], minus: [0, 2600, 2000, 2600, 2800, 900], diff: [0, 2000, 2200, 3800, 1400] };
const TABLE = {
  xab: (b, [p, q]) => [[['$(x+a)(x+b)$', `$${X + XA}\\times${X + b}$`, p], ['$x^2+(a+b)x+ab$', `$${X}^2+${XA + b}\\times${X}+${XA}\\times${b}$`, q]], `どちらも $${p}$`],
  plus: (b, [p, q]) => [[['$(a+b)^2$', `$${A + b}^2$`, p], ['$a^2+b^2$', `$${A}^2+${b}^2$`, q]], `差は $${p - q}$。ちょうど $2ab=2\\times${A}\\times${b}$`],
  minus: (b, [p, q]) => [[['$(a-b)^2$', `$${A - b}^2$`, p], ['$a^2-2ab$', `$${A}^2-2\\times${A}\\times${b}$`, q]], `$${p - q}$ だけひきすぎ。ちょうど $b^2=${b}^2$`],
  diff: (b, [p, q]) => [[['$(a+b)(a-b)$', `$${A + b}\\times${A - b}$`, p], ['$a^2-b^2$', `$${A}^2-${b}^2$`, q]], `どちらも $${p}$`]
};

MA.define({
  id: 'j3-expand', subject: 'J3', unit: '式の展開と因数分解',
  title: '乗法公式と面積',
  lead: '乗法公式の1つ1つの項が、正方形や長方形のどの部分になるかを、切って動かして確かめる。',
  problem: s => PROB[s.k],
  vary: s => s.k === 'xab' ? `$b$ の長さを $3$ から $8$ まで（$x=${X},\\ a=${XA}$ のまま）` : `$b$ の長さを $2$ から $6$ まで（$a=${A}$ のまま）`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '公式', init: 'plus', options: [['xab', '$(x+a)(x+b)$'], ['plus', '$(a+b)^2$'], ['minus', '$(a-b)^2$'], ['diff', '$(a+b)(a-b)$']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => MS[s.k][n], steps: s => STEPS[s.k](s) },
    { key: 'b', label: '$b$', name: 'bの長さ', min: 2, max: 6, step: 1, init: 4, marks: [2, 3, 4, 5, 6], when: s => s.k !== 'xab' },
    { key: 'q', label: '$b$', name: 'bの長さ', min: 3, max: 8, step: 1, init: 7, marks: [[4, '4＝a'], 6, 8], when: s => s.k === 'xab' }
  ],
  plots: [{ ratio: 1.06, view, draw: (g, s) => { DRAW[s.k](g, s); equation(g, s, layout(s, g.w, g.h, fsOf(g.w, g.h))); } }],
  table: (s, on) => { if (s.st < LAST[s.k]) return null; const [rows, note] = TABLE[s.k](bOf(s), M.value(s.k, bOf(s))); return { rows: rows.map(([t, label, v], i) => [t, { calc: 'pq'[i], label, value: `$${v}$` }]), note: on('p') && on('q') ? note : '' }; },
  points: [
    '$(x+a)(x+b)=x^2+(a+b)x+ab$　<b>$x$ の係数は和、数の項は積</b>',
    '$(a+b)^2=a^2+2ab+b^2$　<b>$2ab$ をわすれない</b>',
    '$(a-b)^2=a^2-2ab+b^2$　<b>$b^2$ の符号は＋</b>',
    '$(a+b)(a-b)=a^2-b^2$　<b>同じ項の2乗から、符号のちがう項の2乗をひく</b>'
  ],
  exercises: [
    { level: '基本', q: '$(x+9)(x-4)$ を展開しなさい。', hint: '$x-4$ は $x+(-4)$ とみる。和と積はいくつか。',
      a: '<p>$9$ と $-4$ の和は $5$、積は $-36$</p><p>答え：$x^2+5x-36$</p>' },
    { level: '基本', q: '「$(x+7)^2=x^2+49$」という計算はまちがっている。正しく展開しなさい。また、1辺が $x+7$ の正方形で、$x^2+49$ にふくまれていないのはどの部分か答えなさい。', hint: '1辺が $x+7$ の正方形の中に、1辺 $x$ の正方形と1辺 $7$ の正方形を入れる。',
      a: '<p>$(x+7)^2=x^2+2\\times7\\times x+7^2=x^2+14x+49$</p><p>ふくまれていないのは、2辺が $x$ と $7$ の長方形2つ。面積は合わせて $14x$。</p>', show: { k: 'plus', st: 4 } },
    { level: '標準', q: '正方形の縦を $6\\,\\mathrm{cm}$ 長くし、横を $6\\,\\mathrm{cm}$ 短くして長方形をつくる。長方形の面積は、もとの正方形より何 $\\mathrm{cm}^2$ 小さいか。もとの正方形の1辺は $6\\,\\mathrm{cm}$ より長いものとする。', hint: '正方形の1辺を $x\\,\\mathrm{cm}$ として、長方形の面積を式で表す。',
      a: '<p>正方形の1辺を $x\\,\\mathrm{cm}$ とすると、長方形の面積は $(x+6)(x-6)=x^2-36\\,(\\mathrm{cm}^2)$</p><p>答え：$36\\,\\mathrm{cm}^2$ 小さい（$x$ がいくつでも同じ）</p>', show: { k: 'diff', st: 4 } },
    { level: '標準', q: '乗法公式を使って、$53\\times47-49^2$ をくふうして計算しなさい。', hint: '$53$、$47$、$49$ を、どれも $50$ を使って表す。',
      a: '<p>$53\\times47=(50+3)(50-3)=2500-9=2491$</p><p>$49^2=(50-1)^2=2500-100+1=2401$</p><p>$2491-2401=90$。答え：$90$</p>' },
    { level: '発展', q: '$x+y=9,\\ xy=14$ のとき、$x^2+y^2$ と $(x-y)^2$ の値を求めなさい。', hint: '1辺が $x+y$ の正方形から、2辺が $x,\\ y$ の長方形を2つ除くと、何が残るか。',
      a: '<p>$(x+y)^2=x^2+2xy+y^2$ だから $x^2+y^2=(x+y)^2-2xy=81-28=53$</p><p>$(x-y)^2=x^2-2xy+y^2=53-28=25$</p><p>答え：$x^2+y^2=53,\\ (x-y)^2=25$</p>' }
  ],
  thumb: { k: 'plus', st: 4 }
});
})();
