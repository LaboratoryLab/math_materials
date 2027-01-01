(() => {
const { C, prog: P, clamp, round } = MA, M = MA.math['j2-consecutive-sum'];
const INK = '#22304d', GREY = '#64748b', F = { fixed: true }, DIF = { 1: C.max, 2: C.sub }, CN = C.main, CO = [C.main, C.min], GOLD = C.gold; // まん中の数 n、差の 1 と 2、奇数の左（m）と右（n）、1組の個数
const nOf = s => s.w === 'o' ? s.r : s.n; // 右の奇数の n は、まん中の数 n と別の値（r）
const pale = (c, op = 1) => '#' + [1, 3, 5].map(i => Math.round(255 + (parseInt(c.slice(i, i + 2), 16) - 255) * clamp(op, 0, 1)).toString(16).padStart(2, '0')).join('');
const NMAX = { 3: 6, 5: 6, o: 5 };

/* 大きさ（px）。ブロックの大きさは、スライダーや段階を変えても同じ */
function layout(s, w, h, f) {
  const o = s.w === 'o', K = o ? 4 : +s.w, base = h - 4.3 * f, c = (base - .35 * f) / M.rows(s.w, NMAX[s.w]);
  if (o) { const cw = Math.min(1.4 * c, (w - 10.4 * f) / 5.1), gap = 1.1 * cw, x0 = (w - 4 * cw - gap) / 2; return { o, K, base, c, cw, L: i => x0 + cw * i + gap * clamp(i - 1, 0, 1), mid: [x0 + cw, x0 + 3 * cw + gap], size: Math.min(1.5, (2 * cw + gap) / (5.2 * f)) }; }
  const pit = Math.min((w - 5.6 * f) / (K - .32), 3.3 * c), cw = Math.min(1.9 * c, .68 * pit), x0 = (w - pit * (K - 1)) / 2 + .35 * f;
  return { o, K, base, c, cw, L: i => x0 + pit * i - cw / 2, mid: Array.from({ length: K }, (_, i) => x0 + pit * i), size: clamp(pit / (3.5 * f), 1, 1.5) };
}

/** 段階から、移した量 u、打ち消した量 v、文字にしたか letter、式の濃さ op を決める */
function phase(s, k) {
  const { st } = s, n = st <= 2 ? 2 : 4, two = k > 1, run = st > 2 && st <= 3 ? null : a => P(st, n, a[0], a[1]), T = two ? [[.02, .34], [.44, .78]] : [[.04, .74]], W = two ? [[.34, .44], [.78, .9]] : [[.78, .9]]; // 1組ずつ、移して打ち消す
  const B = two ? [[.22, .44], [0, .22]] : [[0, .42]]; // もどすときは逆の順
  return { u: T.map((a, j) => st < 1 ? 0 : run ? run(a) : 1 - P(st, 3, ...B[j])), v: W.map(a => st < 1 ? 0 : run ? run(a) : P(st, 3) < .5 ? 1 : 0), letter: P(st, 3) >= .5, split: P(st, 1) >= .5,
    op: st < 1 ? Math.abs(2 * P(st, 1) - 1) : run ? 1 : Math.abs(2 * P(st, 3, .2, 1) - 1) };
}

/** 文字の列。k：[文字, 色, 幅の割合, 濃さ]。返り値は各文字の中心。op が 0 なら位置だけ求める */
function words(g, px, py, k, size, op = 1, at = 'm') {
  const f = size * g.fs, wd = t => [...t].reduce((u, c) => u + (/[0-9n]/.test(c) ? .52 : c === 'm' ? .73 : /[()]/.test(c) ? .36 : c === ' ' ? .26 : c === '×' ? .56 : /[+\-=]/.test(c) ? .6 : 1), 0) * f;
  const all = k.reduce((u, [t, , q = 1]) => u + wd(t) * q, 0); let x = at === 'm' ? px - all / 2 : at === 'r' ? px - all : px; const out = [];
  for (const [t, c, q = 1, a = 1] of k) { const w = wd(t) * q; out.push(x + w / 2); if (t.trim() && a * op > .06) g.text(g.ux(x + w / 2), g.uy(py), t.trim(), { ...F, size, bold: true, color: pale(c || INK, a * op) }); x += w; }
  return out;
}

function draw(g, s) {
  const { m, st } = s, n = nOf(s), f = g.fs, Z = layout(s, g.w, g.h, f), { o, c, cw, base, L, mid } = Z, r = M.make(s.w, n, m), H = phase(s, r.moves.length), sh = P(st, 1), R = v => base - v * c; // R：段 v の下の高さ
  const box = (x, y, w, h, q) => g.rect(g.ux(x), g.uy(y + h), w / g.kx, h / g.ky, q), line = (x, y, X, Y, q) => g.seg([g.ux(x), g.uy(y)], [g.ux(X), g.uy(Y)], q);
  const ln = st <= 2 ? 1 : st < 3 ? 1 - P(st, 3, .5, 1) : 0, colOf = i => o ? CO[i < 2 ? 0 : 1] : CN, pair = P(st, 5, 0, .78), lw = 2;

  // 1つの列。まとまりの色でぬり、段の切れ目をかく。文字にすると切れ目は消える（何個でもよい）
  const stack = (i, y, k, col, cut = 1) => { if (k <= 0) return; const x = L(i), t = R(y + k); box(x, t, cw, k * c, { fill: pale(col, .26), fop: 1, color: 'none' });
    for (let j = 1; j < k; j++) if (cut > .03) line(x, R(y + j), x + cw, R(y + j), { color: pale(col, .26 + .74 * cut), w: 1.5 }); box(x, t, cw, k * c, { color: col, w: lw }); };
  line(L(0) - .5 * f, base, L(Z.K - 1) + cw + .5 * f, base, { color: GREY, w: 2.2 });
  for (let i = 0; i < Z.K; i++) stack(i, 0, r.lone && i === r.lone[0] ? r.lone[1] : r.base[i], colOf(i), ln);

  // たりない所（奇数では、あまりのとなりの空き）と、動かす前の所
  r.moves.forEach((q, j) => { const col = DIF[q.k], u = H.u[j], a = o ? P(st, 2, 0, .1) : sh; if (a > .03 && u < 1) box(L(q.to[0]), R(q.to[1] + q.k), cw, q.k * c, { color: pale(col, a), w: 2.2, dash: true });
    if (u > 0 && st < 4.5) box(L(q.from[0]), R(q.from[1] + q.k), cw, q.k * c, { color: pale('#a8b3c4', 1 - P(st, 5, 0, .2)), w: 1.4, dash: true }); });

  // まん中の数の高さ
  if (!o && sh > 0 && st <= 4) { const a = L(0) - .9 * f, b = L(Z.K - 1) + cw + .9 * f; line(a, R(n), a + (b - a) * sh, R(n), { color: INK, w: 2.2, dash: true }); }

  // 組に分ける：下の段から1段ずつ、まわりを囲む
  const rowsOf = o ? [[0, 1, m + 1], [2, 3, n]] : [[0, Z.K - 1, n]], all = rowsOf.reduce((u, q) => u + q[2], 0); let cnt = 0;
  const bands = []; for (const [a, b, k] of rowsOf) for (let i = 0; i < k; i++, cnt++) if (pair * all > cnt + .5) bands.push([L(a), R(i + 1), L(b) + cw - L(a), a, b]);

  // 差の分・あまりの分
  if (o) { stack(r.lone[0], r.lone[1], 1, st < 1 ? (sh > .5 ? DIF[1] : colOf(0)) : DIF[1]); }
  const fly = r.moves.map((q, j) => ({ q, j, u: H.u[j], p: M.at(r, q, H.u[j]) })).sort((a, b) => (a.u > 0 && a.u < 1) - (b.u > 0 && b.u < 1));
  for (const { q, j, p } of fly) { const col = sh > .5 ? DIF[q.k] : colOf(q.from[0]), i = Math.floor(p[0]), x = L(i) + (L(i + 1) - L(i) || 0) * (p[0] - i); // 列の間は、まっすぐ
    const y = R(p[1] + q.k); box(x, y, cw, q.k * c, { fill: pale(col, .26), fop: 1, color: 'none' }); const cut = sh > .5 && H.v[j] < .5 ? cw / 2 - .9 * f : cw / 2; // 「+2」と書いている間は、段の切れ目を文字の所であける
    for (let i = 1; i < q.k; i++) { line(x, y + i * c, x + cut, y + i * c, { color: col, w: 1.5 }); line(x + cw - cut, y + i * c, x + cw, y + i * c, { color: col, w: 1.5 }); } box(x, y, cw, q.k * c, { color: col, w: lw });
    if (sh > .5 && !o && H.v[j] < .5) g.text(g.ux(x + cw / 2), g.uy(y + q.k * c / 2), `+${q.k}`, { ...F, bold: true, color: col }); }
  if (!o && sh > .5) r.moves.forEach((q, j) => { if (H.u[j] < .8) g.text(g.ux(L(q.to[0]) + cw / 2), g.uy(R(q.to[1] + q.k / 2)), `-${q.k}`, { ...F, bold: true, color: DIF[q.k] }); });
  for (const [x, y, w, a, b] of bands) { const e = 2.2 * g.u; for (let i = a; i < b; i++) if (L(i + 1) - L(i) > cw + 1) box(L(i) + cw, y + e, L(i + 1) - L(i) - cw, c - 2 * e, { fill: '#ffffff', fop: 1, color: 'none' });
    line(x, y, x + w, y, { color: '#ffffff', w: 2.4 * e / g.u }); box(x - 1.5 * g.u, y + e, w + 3 * g.u, c - 2 * e, { color: GOLD, w: 2.8 }); }

  // 高さの印
  const N = H.letter, br = (x, k, t, side, a = 1) => { const d = side * .45 * f; if (k > 0 && a > .05) { g.b.push(`<path d="M${round(x - d, 1)} ${round(R(k) + 1, 1)}H${round(x, 1)}V${round(base - 1, 1)}H${round(x - d, 1)}" fill="none" stroke="${pale(GREY, a)}" stroke-width="${round(1.9 * g.u, 1)}"/>`); words(g, x + side * .4 * f, R(k / 2), t, 1.08, a, side < 0 ? 'r' : 'l'); } };
  const b0 = sh * (st > 2 && st < 3 ? H.op : 1), end = P(st, 5, .8, .9) > .5, t1 = P(st, 4, .9, 1) > .5;
  if (o) { br(L(0) - .55 * f, t1 ? m + 1 : m, t1 ? [['('], ['m', CO[0]], ['+'], ['1', DIF[1]], [')'], ['組']] : [[N ? 'm' : String(m), CO[0]], ['組']], -1, b0); br(L(3) + cw + .55 * f, n, [[N ? 'n' : String(n), CO[1]], ['組']], 1, b0); }
  else { br(L(0) - .95 * f, n, [[N ? 'n' : String(n), CN], [end ? '段' : '個']], -1, b0); if (end) words(g, L(Z.K - 1) + cw + .55 * f, R(.5), [[String(s.w), GOLD], ['個']], 1.08, 1, 'l'); }

  // 式。1つの数の式は、その数の列の真下
  const y1 = base + 1.45 * f, y2 = base + 3.3 * f, sz = Z.size, lane = 1.5 * sz * f, NUM = M.nums(s.w, n, m), T = mid.length, half = (T - 1) / 2;
  const gone = x => [1 - clamp(2 * x - 1, 0, 1), 1 - clamp(2 * x, 0, 1)], stay = [1, 1]; // 消える文字：先にうすくなり、そのあと、あいた所がつまる
  /** i 番目の数の式。u：右へ出した分が式からはなれた量、v：打ち消した量 */
  const term = (i, u, v) => { const par = (q, k) => [['(', INK, ...q], ...k, [')', INK, ...q]];
    if (!H.split) return [[String(NUM[i]), colOf(o ? 2 * i : i)]];
    if (o) { const a = [`2${N ? i ? 'n' : 'm' : `×${i ? n : m}`}`, CO[i]], e = gone(3 * u); return i ? par(e, [a, ['+1', DIF[1], ...e]]) : par(stay, [a, [v >= .5 ? '+2' : '+1', DIF[1], 1, Math.abs(2 * v - 1)]]); }
    const d = i - half, q = Math.abs(d), nn = [N ? 'n' : String(n), CN], e = gone(d > 0 ? 3 * u : v); return d ? par(e, [nn, [`${d < 0 ? '-' : '+'}${q}`, DIF[q], ...e]]) : [nn]; };
  const uOf = i => o ? i ? H.u[0] : 0 : i > half ? H.u[i - half - 1] : 0, vOf = i => o ? H.v[0] : i < half ? H.v[half - i - 1] : 0;
  for (let i = 0; i < T; i++) { words(g, mid[i], y1, term(i, st > 2 && st < 3 ? N ? 0 : 1 : uOf(i), vOf(i)), sz, H.op); if (i) words(g, (mid[i - 1] + mid[i]) / 2, y1, [['+']], sz, H.op); }
  // ブロックといっしょに、式の +1 も動く
  r.moves.forEach((q, j) => { const u = H.u[j], V = H.v[j]; if (u <= 0 || V >= .5 || st > 2 && st < 3) return; const A = o ? 1 : half + q.k, B = o ? 0 : half - q.k, slot = i => words(g, mid[i], y1, term(i, 0, 0), sz, 0)[2], a = slot(A), b = slot(B), e = (x, p, q) => { const t = clamp((x - p) / (q - p), 0, 1); return t * t * (3 - 2 * t); };
    words(g, a + (b - a) * e(u, .2, .8), y1 + lane * e(u, 0, .25), [[`+${q.k}`, DIF[q.k], 1, 1 - 2 * V]], sz); });
  const e2 = st <= 2 ? P(st, 2, .92, 1) : st < 3 ? 1 - P(st, 3, 0, .2) : P(st, 5, .85, 1);
  if (e2 > 0) words(g, g.w / 2, y2, o ? [['= '], ['2', GOLD], ...(N ? [] : [['×', GOLD]]), ['('], [N ? 'm' : String(m), CO[0]], ['+'], [N ? 'n' : String(n), CO[1]], ['+'], ['1', DIF[1]], [')']] : [['= '], [s.w, GOLD], ...(N ? [['n', CN]] : [['×'], [String(n), CN]])], 1.5, e2);
}

const list = (s, j = '+') => M.nums(s.w, nOf(s), s.m).join(j);
const STEPS = s => { const { w, m } = s, n = nOf(s);
  if (w === 'o') { const [a, b] = M.nums(w, n, m); return [`奇数 $${a}$ と $${b}$ を、$2$ 個ずつ積む。和は偶数か。`, 'どちらも、$2$ 個ずつの組のほかに、$1$ 個あまる。', 'あまった $1$ 個どうしを合わせると、$2$ 個の組がもう $1$ つできる。あまりはない。',
    'もとにもどし、組の数を文字 $m$、$n$ で表す。別々に選ぶ数だから、文字もかえる。', 'あまりの $1$ と $1$ を合わせて $2$。<br>$(2m+1)+(2n+1)=(2m+2)+2n$', '$2$ 個の組が ${(m+n+1)}$ 組。${m+n+1}$ は整数だから、${2(m+n+1)}$ は偶数。']; }
  const five = w === '5', d = five ? '$1$ 個、$2$ 個' : '$1$ 個';
  return [`続いた $${w}$ つの整数 $${list(s, ',\\ ')}$ を、ブロックで表す。<br>和は $${w}$ の倍数か。`, `まん中の数 $${n}$ とくらべる。左は ${d}たりない。右は ${d}多い。`, `多い分を、たりない所へ移す。どれも $${n}$ 個になった。`,
    `もとにもどし、まん中の数を文字 $n$ で表す。たりない分と多い分は、$n$ がいくつでも同じ。`, five ? '多い分をまた移す。$-1$ と $+1$、$-2$ と $+2$ が打ち消し合う。' : '多い $1$ 個を、たりない所へ移す。$-1$ と $+1$ が打ち消し合う。', `どの段も $${w}$ 個で、$n$ 段ある。$n$ は整数だから、$${w}n$ は $${w}$ の倍数。`]; };

MA.define({
  id: 'j2-consecutive-sum', subject: 'J2', unit: '式の計算',
  title: '続いた整数の和と文字の説明',
  lead: '多い分のブロックを、たりない所へ移すと高さがそろう。その動きが、文字の式の −1 と +1 の打ち消しになっている。',
  problem: s => s.w === 'o' ? '奇数と奇数の和は、いつでも偶数になるといえるか。文字を使って説明しなさい。' : `続いた $${s.w}$ つの整数の和は、いつでも $${s.w}$ の倍数になるといえるか。文字を使って説明しなさい。`,
  vary: s => s.w === 'o' ? '奇数 $2m+1$ の $m$ と、奇数 $2n+1$ の $n$ を、それぞれ $1$ から $5$ まで' : 'まん中の数 $n$ を $2$ から $6$ まで',
  params: [
    { key: 'w', type: 'choice', label: '和', init: '3', pick: true, options: [['3', '続いた3つの整数'], ['5', '続いた5つの整数'], ['o', '奇数と奇数']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => { const five = s.w === '5'; return [0, 1000, five ? 5200 : 3400, five ? 4200 : 2800, five ? 5600 : 3800, 2800][n]; }, steps: STEPS },
    { key: 'm', label: '$m$', name: '左の奇数の組の数', min: 1, max: 5, step: 1, init: 2, marks: [1, 2, 3, 4, 5], when: s => s.w === 'o' },
    { key: 'r', label: '$n$', name: '右の奇数の組の数', min: 1, max: 5, step: 1, init: 4, marks: [1, 2, 3, 4, 5], when: s => s.w === 'o' },
    { key: 'n', label: '$n$', name: 'まん中の数', min: 2, max: 6, step: 1, init: 5, marks: [2, 3, 4, 5, 6], when: s => s.w !== 'o' }
  ],
  plots: [{ ratio: .98, view: (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] }), draw }],
  table: (s, on) => { if (s.st < 2) return null; const o = s.w === 'o', [a, b] = M.group(s.w, nOf(s), s.m), t = M.sum(s.w, nOf(s), s.m);
    return { rows: [[o ? '$2$ つの奇数の和' : `$${s.w}$ つの整数の和`, { calc: 'a', label: `$${list(s)}$`, value: `$${t}$` }], [o ? '$2$ ×（組の数）' : `まん中の数の $${s.w}$ 倍`, { calc: 'b', label: o ? `$2\\times(${s.m}+${s.r}+1)$` : `$${a}\\times ${b}$`, value: `$${a * b}$` }]],
      note: on('a') && on('b') ? `どちらも $${t}$` : '' }; },
  points: [
    '続いた $3$ つの整数は、まん中を $n$ とすると $n-1,\\ n,\\ n+1$。<br>$(n-1)+n+(n+1)=3n$',
    '「$n$ は整数だから、$3n$ は $3$ の倍数」と、<b>$3\\times$（整数）</b>の形にして結論をいう。',
    '$2$ つの奇数は、ちがう文字で $2m+1,\\ 2n+1$。<br>$(2m+1)+(2n+1)=2(m+n+1)$',
    '文字の式なら、図にできない $0$ や負の数のときもいえる。<br>$(-3)+(-2)+(-1)=3\\times(-2)$'
  ],
  exercises: [
    { level: '基本', q: '続いた $3$ つの整数の和が $54$ になるとき、この $3$ つの整数を求めなさい。', hint: '和は、まん中の数の何倍か。',
      a: 'まん中の数を $n$ とすると、和は $3n$。<br>$3n=54$ だから $n=18$<br>答え：$17,\\ 18,\\ 19$' },
    { level: '基本', q: '続いた $3$ つの整数の和が $3$ の倍数になることを、いちばん小さい数を $n$ として説明しなさい。', hint: '残りの $2$ つは $n+1,\\ n+2$。和を $3\\times$（整数）の形にする。',
      a: '$3$ つの整数は $n,\\ n+1,\\ n+2$ と表される。<br>$n+(n+1)+(n+2)=3n+3=3(n+1)$<br>$n+1$ は整数だから、$3(n+1)$ は $3$ の倍数である。' },
    { level: '標準', q: '偶数と奇数の和は奇数になる。このことを、文字を使って説明しなさい。', hint: '偶数と奇数を、ちがう文字を使って表す。奇数は $2\\times$（整数）$+1$',
      a: '$m,\\ n$ を整数とすると、偶数は $2m$、奇数は $2n+1$ と表される。<br>$2m+(2n+1)=2(m+n)+1$<br>$m+n$ は整数だから、$2(m+n)+1$ は奇数である。' },
    { level: '標準', q: '「続いた $4$ つの整数の和は、いつでも $4$ の倍数になる」といえるか。いちばん小さい数を $n$ として調べ、わけも答えなさい。', hint: '和を $4\\times$（整数）の形にできるか。できないとき、何があまるか。',
      a: '$n+(n+1)+(n+2)+(n+3)=4n+6=4(n+1)+2$<br>$n+1$ は整数だから、$4$ でわると $2$ あまる。<br>答え：いえない。（いつでも $4$ の倍数にならない。）' },
    { level: '発展', q: '$1$ 週間が横 $1$ 列に並んだカレンダーで、ある日の数と、その上下左右の数の、合わせて $5$ つの数を十字の形に囲む。<br>(1) $5$ つの数の和は $5$ の倍数になることを、まん中の数を $n$ として説明しなさい。<br>(2) 和が $85$ になるとき、$5$ つの数のうち、いちばん大きい数を求めなさい。', hint: '真上の数は $7$ 小さく、真下の数は $7$ 大きい。',
      a: '(1) $5$ つの数は $n-7,\\ n-1,\\ n,\\ n+1,\\ n+7$。<br>$(n-7)+(n-1)+n+(n+1)+(n+7)=5n$<br>$n$ は整数だから、$5n$ は $5$ の倍数である。<br>(2) $5n=85$ だから $n=17$。いちばん大きい数は $17+7=24$　答え：$24$' }
  ],
  thumb: { w: '3', st: 1, n: 5 }
});
})();
