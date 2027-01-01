(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j2-two-lines'], { ONE, K } = M;
const COL = { a: C.main, b: C.max, sol: C.accent, gap: C.min, p: C.ink };   // ①／②／解／yの差／自由に動かす点
const N = s => Math.ceil((s.st || 0) - 1e-6), free = s => s.k === 'ab', two = s => free(s) ? [-s.a + 0, 1, s.b] : K[s.k];
const TEX = { one: '2x-y=1', none: '2x+2y=4', all: '2x+2y=10', ab: 'y=ax+b' }, SOLVED = { one: '2x-1', none: '-x+2', all: '-x+5' };
const col = (c, t) => `$\\textcolor{${c}}{${t}}$`, sg = v => v < 0 ? `(${num(v)})` : num(v);
const E1 = col(COL.a, 'x+y=5'), E2 = k => col(COL.b, TEX[k]);

const STEPS = s => { const k = free(s) ? 'one' : s.k; return [
  '①も②も成り立つ $x,\\ y$ は、どこにあるか。まず①だけを考える。',
  `点 $\\mathrm{P}$ の座標 $(x,\\ y)$ を①に代入する。${E1} になる点はどこにあるか。`,
  '$x$ も $y$ も整数の点を全部調べて、①が成り立つ点だけを残す。$x$ が $1$ つ決まると、$y$ も $1$ つ決まる。',
  `$x$ が小数でも、同じように解がある。①は ${col(COL.a, 'y=-x+5')}（一次関数）だから、解の点は<b>直線</b>になる。`,
  `②の解も調べる。②は ${col(COL.b, `y=${SOLVED[k]}`)} だから、${{ one: 'これも直線になる。', none: 'これも直線になる。', all: '①と<b>同じ直線</b>になる。' }[k]}`,
  { one: '同じ $x$ で、①と②の $y$ をくらべる。$x=2$ のときだけ、差がなくなる。', none: '同じ $x$ で、①の $y$ と②の $y$ をくらべる。<br>差はいつも ${(-x+5)-(-x+2)=3}$', all: '同じ $x$ で、①の $y$ と②の $y$ をくらべる。どの $x$ でも、$y$ は同じ。' }[k],
  { one: `①も②も成り立つのは、交点だけ。<b>交点の座標</b> ${col(COL.sol, '(2,\\ 3)')} が、連立方程式の解。`, none: '②は $x+y=2$ と同じ。$x+y$ が同時に $5$ と $2$ になることはない。<b>解はない。</b>', all: '②の両辺を $2$ で割ると、①と同じ式。直線の上のどの点も解で、<b>解は無数にある。</b>' }[k]
]; };

/* ---------- 部品 ---------- */
const HD = 20;   // 持ち手の輪の外（px）。つかむ点の名前は、ここから外に書く
const X0 = -1, X1 = 6, YB = -1, YT = 6, xs = [-1, 0, 1, 2, 3, 4, 5];   // 調べる点の範囲と、表にのせる x
const put = (g, x, y, t, dx, dy, o = {}) => g.text(x, y, t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
const tick = (g, v, hor, t, o = {}) => { const k = 5 * g.u; hor ? g.seg([v, k / g.ky], [v, -k / g.ky], { color: C.ink, w: 1.5 }) : g.seg([k / g.kx, v], [-k / g.kx, v], { color: C.ink, w: 1.5 }); put(g, hor ? v : 0, hor ? 0 : v, t, hor ? 0 : -.5, hor ? .9 : 0, { size: .88, color: '#475569', anchor: hor ? 'm' : 'r', ...o }); };
/** 直線。to: 左から、ここまでかく */
const line = (g, e, c, w, o = {}, to = 99) => { const a = g.x0 - .3, b = Math.min(to, g.x1 + .3); if (b > a) g.seg([a, M.at(e, a)], [b, M.at(e, b)], { color: c, w, ...o }); };
/** 2本目。1本目と重なるときは破線にして、下の線も見えるようにする */
const second = (g, s, w, to, o = {}) => line(g, two(s), COL.b, w, { ...(M.meet(ONE, two(s)).kind === 'all' ? { dash: `${num(13 * g.u, 1)} ${num(15 * g.u, 1)}` } : {}), ...o }, to);
/** 直線の名前。x 軸の下の、線の左どなり（②が右上がりのときは右どなり） */
const tags = (g, s, a, b) => { const y = -1.62, k = s.k, o = { bold: true };
  if (a) put(g, 5 - y, y, '① x+y=5', -1.15, 0, { ...o, anchor: 'r', color: COL.a });
  if (b) { if (k === 'one') put(g, 0, y, '② 2x-y=1', .5, 0, { ...o, anchor: 'l', color: COL.b }); else if (k === 'none') put(g, 2 - y, y, '② 2x+2y=4', -1.15, 0, { ...o, anchor: 'r', color: COL.b }); else put(g, 5 - y, y, '② 2x+2y=10', -6.5, 0, { ...o, anchor: 'r', color: COL.b }); } };
/** 整数の点を左の列から順に調べる。at: いま調べている x。in: 点が出てくる進み具合 */
const scan = (g, e, c, at, inn) => {
  for (let x = X0; x <= X1; x++) for (let y = YB; y <= YT; y++) { const u = clamp(at - x + .5, 0, 1), hit = M.ok(e, x, y); if (hit && u > 0) g.pt(x, y, { color: c, r: 3.2 + 3.8 * Math.min(1, u * 1.6) + 2.4 * Math.sin(Math.PI * u) }); else if (u < 1 && inn > 0) g.b.push(`<circle cx="${num(g.X(x), 1)}" cy="${num(g.Y(y), 1)}" r="${num(3.4 * g.u * inn * (1 - u), 1)}" fill="#7b8aa0"/>`); }
};
const T5 = { size: .88, color: '#475569' };
const AX = g => g.grid({ step: 1 }).axes({ x: 'x', y: 'y', xticks: false, yticks: false });

const draw = (g, s) => {
  AX(g); if (free(s)) return drawFree(g, s);
  const n = N(s), st = s.st, k = s.k, e = K[k], sol = n === 6 && k === 'one';
  const hide = (x, y) => (n === 1 || n === 6) && Math.abs(s.x - x) < 1.1 && Math.abs(s.y - y) < .6; // P の近くでは、目もりの数字を消す
  if (!hide(4.5, 0)) put(g, 5, 0, '5', -.45, .85, T5); g.seg([5, 5 * g.u / g.ky], [5, -5 * g.u / g.ky], { color: C.ink, w: 1.5 });
  if (!hide(0, 5)) put(g, 0, 5, '5', .45, -.45, { ...T5, anchor: 'l' }); g.seg([5 * g.u / g.kx, 5], [-5 * g.u / g.kx, 5], { color: C.ink, w: 1.5 });
  if (n < 1) return;
  if (n === 1) { // ① に代入して調べる点
    const on = M.ok(ONE, s.x, s.y); g.pt(s.x, s.y, { color: on ? COL.a : COL.p, r: on ? 10 : 8 }); put(g, s.x, s.y, 'P', HD / g.fs, s.y ? -.1 : -.6, { bold: true, anchor: 'l', color: on ? COL.a : COL.p }); return; }
  const sweep = (a, b) => g.x0 - .5 + (g.x1 - g.x0 + 1) * prog(st, n, a, b);
  if (n === 2) { scan(g, ONE, COL.a, scanAt(s), prog(st, 2, 0, .1)); return; }
  if (n === 3) { // 間の点も解。つながって直線になる
    const u = clamp((st - 2) / .45, 0, 1), to = sweep(.52, .95); line(g, ONE, COL.a, 4.5, {}, to);
    M.hits(ONE, 2, X0, X1, YB, YT).forEach(([x, y]) => { if (x <= to) return; const half = x % 1 !== 0, r = half ? 5 * clamp(u * 3 - 2 * (x - X0) / (X1 - X0), 0, 1) : 7; if (r > 0) g.pt(x, y, { color: COL.a, r }); });
    tags(g, s, prog(st, 3, .9, 1) > 0, false); return; }
  if (n === 4) { // ② も同じように
    line(g, ONE, COL.a, 4.5, { op: k === 'all' ? 1 : .55 }); const to = sweep(.68, .95), all = scanAt(s); second(g, s, 4.5, to);
    if (to < g.x1) { if (all < X1 + 1) scan(g, e, COL.b, all, prog(st, 4, 0, .08)); else M.hits(e, 1, X0, X1, YB, YT).forEach(([x, y]) => { if (x > to) g.pt(x, y, { color: COL.b, r: 7 }); }); }
    tags(g, s, true, prog(st, 4, .92, 1) > 0); return; }
  if (n === 5) { // 同じ x で y をくらべる。「差」は、2つの直線がはなれていく側に置く
    const x = s.v, y1 = M.at(ONE, x), y2 = M.at(e, x), d = Math.abs(y1 - y2), lo = Math.min(y1, y2);
    line(g, ONE, COL.a, 4); second(g, s, 4); tags(g, s, true, true); g.seg([x, g.y0 + .75], [x, g.y1], { dash: true, color: C.gray, w: 1.8 });
    if (d > 1e-6) { g.seg([x, y1], [x, y2], { color: COL.gap, w: 7 }); g.pt(x, y1, { color: COL.a, r: 8 }).pt(x, y2, { color: COL.b, r: 8 }); const L = k === 'one' && x < 2; if (d * g.ky > 1.7 * g.fs) put(g, x, lo + d / 2, '差', L ? -.5 : .5, 0, { anchor: L ? 'r' : 'l', color: COL.gap, bold: true }); }
    else if (k === 'one') g.pt(x, y1, { color: COL.sol, r: 10 }); else g.pt(x, y1, { color: COL.a, r: 10 }).pt(x, y1, { color: COL.b, r: 5.5 });
    return; }
  // 段階6：P がのっている直線を太くする
  const on1 = M.ok(ONE, s.x, s.y), on2 = M.ok(e, s.x, s.y), sh = prog(st, 6, .9, 1);
  line(g, ONE, COL.a, on1 ? 7.5 : 3, { op: on1 ? 1 : .7 }); second(g, s, on2 ? 7.5 : 3, 99, { op: on2 ? 1 : .7 }); tags(g, s, true, true);
  if (sol && sh > 0) { g.drop(2, 3, { color: COL.sol, w: 2.2 }); tick(g, 2, true, '2', { color: COL.sol, bold: true, size: 1 }); tick(g, 3, false, '3', { color: COL.sol, bold: true, size: 1 }); g.circle([2, 3], 17 * g.u / g.kx, { color: COL.sol, w: 3.4, op: sh }); }
  const c = on1 && on2 ? COL.sol : on1 ? COL.a : on2 ? COL.b : COL.p; g.pt(s.x, s.y, { color: c, r: 9 }); put(g, s.x, s.y, 'P', (sol && on1 && on2 ? 24 * g.u : HD) / g.fs, s.y ? -.1 : -.6, { bold: true, anchor: 'l', color: c });
};
/** 左の列から調べていって、いまどこまで来たか */
function scanAt(s) { const n = N(s), [a, b] = n === 2 ? [.1, .97] : [.08, .62], L = X0 - 1, R = X1 + 1; return L + (R - L) * clamp((s.st - n + 1 - a) / (b - a), 0, 1); }

/* ---------- a, b を動かす問題 ---------- */
const drawFree = (g, s) => {
  const e = two(s), m = M.meet(ONE, e), xr = (f, lo = -1, hi = 8.4) => { const [a, b] = M.form(f), y = clamp(a * 5.5 + b, lo, hi); return a ? [(y - b) / a, y] : [5.5, b]; };
  line(g, ONE, COL.a, 4.5); second(g, s, 4.5);
  const up = M.at(e, 5.5) >= M.at(ONE, 5.5) - 1e-9, p = xr(ONE, up ? -1 : .8), q = xr(e, up && s.a < 0 ? .8 : -1);
  put(g, p[0], p[1], '①', up ? -.75 : .8, up ? .55 : -.55, { bold: true, color: COL.a, size: 1.15 });
  const t = s.a > 0 ? [.95, .35] : up ? [s.a < 0 ? .75 : 0, -.9] : [-.85, .5]; put(g, q[0], q[1], '②', t[0], t[1], { bold: true, color: COL.b, size: 1.15 });
  // 切片の文字は、交点と反対の側の、線に乗らない高さ
  const same = s.b === 5, L = !m.p || m.p[0] >= 0, o = { bold: true, anchor: L ? 'r' : 'l' }, k = L ? -1 : 1, dx = k * .55, db = k * Math.max(same && m.p ? 1.15 : 0, HD / g.fs), dy = a => (a > 0) === L ? -.4 : .45;
  if (!same) { put(g, 0, 5, '5', dx, dy(-1), { ...o, color: COL.a }); g.pt(0, 5, { color: COL.a, r: 5.5 }); }
  put(g, 0, s.b, same ? 'b=5' : 'b', db, same ? s.a ? .45 : .8 : !L && q[0] < 1.5 ? 1.1 : s.a ? dy(s.a) : -.65, { ...o, color: COL.b }); g.pt(0, s.b, { color: COL.b, r: 7 });
  if (m.p) g.circle(m.p, 14 * g.u / g.kx, { color: COL.sol, w: 3.2 }).pt(...m.p, { color: COL.sol, r: 6.5 });
};

/* ---------- 表と結果 ---------- */
const td = (c, t) => `<span style="color:${c}">${t}</span>`;
const scanTable = s => { const n = N(s), e = n === 2 ? ONE : two(s), c = n === 2 ? COL.a : COL.b, at = scanAt(s); return { title: `${n === 2 ? '①' : '②'}の解（一部）`, head: ['$x$', ...xs.map(x => `$${x}$`)], rows: [['$y$', ...xs.map(x => at >= x ? td(c, `$${num(M.at(e, x))}$`) : '　')]] }; };
const check = s => { const { x, y } = s, f = v => num(v, 1), p = v => v < 0 ? `(${f(v)})` : f(v), R = (c, t, l, e) => { const on = M.ok(e, x, y); return [`${td(c, t)}<br>$${l}=${f(M.lhs(e, x, y))}$`, on ? td(c, '<b>成り立つ</b>') : td('#64748b', '成り立たない')]; };
  const rows = [R(COL.a, '① $x+y=5$', `${f(x)}+${f(y)}`, ONE)]; if (N(s) === 6) rows.push(R(COL.b, `② $${TEX[s.k]}$`, s.k === 'one' ? `2\\times${p(x)}-${f(y)}` : `2\\times${p(x)}+2\\times${f(y)}`, K[s.k]));
  return { title: '点 $\\mathrm{P}$ の座標を左辺に代入する', rows }; };

MA.define({
  id: 'j2-two-lines', subject: 'J2', unit: '一次関数',
  title: '連立方程式の解とグラフの交点',
  lead: '二元一次方程式の解を点に表すと直線になる。2つの直線の交点の座標が連立方程式の解で、平行なら解はなく、重なれば無数にある。',
  problem: s => `連立方程式 $\\begin{cases}\\textcolor{${COL.a}}{x+y=5}&\\text{…①}\\\\\\textcolor{${COL.b}}{${TEX[s.k]}}&\\text{…②}\\end{cases}$ ` + (free(s) ? 'の解がないのは、$a,\\ b$ がどんな値のときか。また、解が無数にあるのはどんなときか。' : 'の解は何組か。グラフで調べなさい。'),
  vary: s => free(s) ? '$a$（直線②の傾き）を $-3$ から $2$ まで、$b$（直線②の切片）を $2$ から $8$ まで' : '点 $\\mathrm{P}$ の座標（$2$・$7$ 段階目）、$y$ をくらべる $x$ の値（$6$ 段階目）',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '②の式', init: 'one', options: Object.keys(TEX).map(k => [k, `$${TEX[k]}$`]) },
    { key: 'st', type: 'step', init: 0, ms: n => [0, 2200, 5200, 3800, 5600, 3600, 3000][n], steps: STEPS, when: s => !free(s) },
    { key: 'x', label: '$\\mathrm{P}$ の $x$ 座標', name: 'Pのx座標', min: -1, max: 6, step: .5, init: 1, marks: [-1, 0, 2, 6], show: v => num(v, 1), when: s => !free(s) && (N(s) === 1 || N(s) === 6) },
    { key: 'y', label: '$\\mathrm{P}$ の $y$ 座標', name: 'Pのy座標', min: 0, max: 6, step: .5, init: 2, marks: [0, 3, 6], show: v => num(v, 1), when: s => !free(s) && (N(s) === 1 || N(s) === 6) },
    { key: 'v', label: '$x$', name: 'x', min: 0, max: 3.5, step: .1, init: 0, marks: [0, 1, 2, 3], show: v => num(v, 1), when: s => !free(s) && N(s) === 5 },
    { key: 'a', label: '$a$', name: 'a', min: -3, max: 2, step: 1, init: 1, marks: [-3, -1, 0, 2], when: free },
    { key: 'b', label: '$b$', name: 'b', min: 2, max: 8, step: 1, init: 2, marks: [2, 5, 8], when: free }
  ],
  /** 段階が動いている間は、P とくらべる所がそれに合わせて進み、止まる所で止まる。止まったあとはスライダーで自由に動かせる。at は直前の [段階, 式, x, y, v]（画面の中だけで使い、アドレスには出ない） */
  normalize: s => { if (free(s)) return { at: undefined }; const n = N(s), at = s.at, go = u => { const q = M.track(s.k, n, u); return { ...q, at: [s.st, s.k, q.x, q.y, q.v] }; }; if (s.st < n) return go(s.st - n + 1);
    const still = at ? at[2] === s.x && at[3] === s.y && at[4] === s.v && (at[0] !== s.st || at[1] !== s.k) : s.x === 1 && s.y === 2 && s.v === 0; return still ? go(1) : { at: [s.st, s.k, s.x, s.y, s.v] }; },
  plots: [{ ratio: 1, view: s => free(s) ? { x: [-4.4, 6.4], y: [-1.5, 9.1], equal: true, pad: [10, 12, 8, 8] } : { x: [-1.75, 6.75], y: [-2.05, 6.55], equal: true, pad: [10, 12, 8, 8] }, draw,
    handles: s => free(s) ? [{ x: 0, y: s.b, name: '切片b', move: (x, y) => ({ b: clamp(Math.round(y), 2, 8) }) }]
      : N(s) === 5 ? [{ x: s.v, y: M.at(ONE, s.v), name: 'くらべる所', move: x => ({ v: x }) }]
      : (N(s) === 1 || N(s) === 6) ? [{ x: s.x, y: s.y, name: '点P', move: (x, y) => ({ x, y }) }] : [] }],
  table: s => free(s) ? null : N(s) === 2 || N(s) === 4 ? scanTable(s) : N(s) === 1 || N(s) === 6 ? check(s) : null,
  readout: s => {
    if (free(s)) { const m = M.meet(ONE, two(s)); return [['交点', m.p ? `$\\left(${MA.frac(m.p[0])},\\ ${MA.frac(m.p[1])}\\right)$` : m.kind === 'none' ? 'ない' : '直線の上の点全部', COL.sol]]; }
    if (N(s) !== 5) return []; const p = M.at(ONE, s.v), q = M.at(two(s), s.v); return [['①の $y$', `$-x+5=${num(p, 1)}$`, COL.a], ['②の $y$', `$${SOLVED[s.k]}=${num(q, 1)}$`, COL.b], ['差', `$${num(Math.abs(p - q), 1)}$`, COL.gap]]; },
  cases: s => { if (!free(s) && s.st < 6) return { groups: [] }; const k = M.meet(ONE, two(s)).kind; return { groups: [{ title: '$2$ つの直線と、連立方程式の解', items: [['one', '傾きがちがう', '$1$ 点で交わる。解は $1$ 組'], ['none', '傾きが同じで、切片がちがう', '平行。解はない'], ['all', '傾きも切片も同じ', '重なる。解は無数にある']].map(([q, when, then]) => ({ when, then, on: q === k })) }] }; },
  points: [
    '二元一次方程式の解は無数にある。点に表すと<b>直線</b>になる。',
    '連立方程式の解は、$2$ つの直線の<b>交点の座標</b>。',
    '$2$ つの直線が<b>平行</b>なら、解はない。<b>重なる</b>なら、解は無数にある。',
    '$y$ について解き、傾きと切片をくらべると、解が何組あるか分かる。'
  ],
  thumb: { k: 'one', st: 6 },
  exercises: [
    { level: '基本', q: '次の点のうち、$2x+y=7$ のグラフの上にあるものをすべて選びなさい。<br>$\\mathrm{A}(1,\\ 5)$、$\\mathrm{B}(2,\\ 2)$、$\\mathrm{C}(4,\\ -1)$、$\\mathrm{D}(-1,\\ 9)$', hint: '$x$ 座標と $y$ 座標を左辺に代入して、$7$ になるかを調べる。',
      a: '$\\mathrm{A}$：$2\\times1+5=7$、$\\mathrm{B}$：$2\\times2+2=6$、$\\mathrm{C}$：$2\\times4-1=7$、$\\mathrm{D}$：$2\\times(-1)+9=7$<br>成り立つのは $\\mathrm{A},\\ \\mathrm{C},\\ \\mathrm{D}$' },
    { level: '基本', q: '連立方程式 $\\begin{cases}x-y=-2\\\\2x+y=5\\end{cases}$ を、グラフをかいて解きなさい。', hint: '$y$ について解いて、傾きと切片からグラフをかく。',
      a: '$y=x+2$ と $y=-2x+5$ のグラフをかくと、点 $(1,\\ 3)$ で交わる。<br>$x=1,\\ y=3$<br>確かめ：$1-3=-2$、$2\\times1+3=5$ で、どちらも成り立つ。' },
    { level: '標準', q: '次の連立方程式の解は何組あるか。「$1$ 組」「ない」「無数にある」で答えなさい。<br>(1) $\\begin{cases}x+2y=4\\\\2x+4y=8\\end{cases}$　(2) $\\begin{cases}3x-y=2\\\\6x-2y=-2\\end{cases}$　(3) $\\begin{cases}x+y=3\\\\x-y=3\\end{cases}$', hint: '$y$ について解いて、傾きと切片をくらべる。',
      a: '(1) どちらも $y=-\\dfrac12x+2$。重なるから、無数にある。<br>(2) $y=3x-2$ と $y=3x+1$。傾きが同じで切片がちがい、平行だから、ない。<br>(3) $y=-x+3$ と $y=x-3$。傾きがちがうから、$1$ 組。（$x=3,\\ y=0$）' },
    { level: '標準', q: '直線 $\\ell$ は $2$ 点 $(0,\\ 4),\\ (2,\\ 0)$ を通り、直線 $m$ は $2$ 点 $(0,\\ -1),\\ (1,\\ 0)$ を通る。$\\ell$ と $m$ の交点の座標を求めなさい。', hint: '交点の座標は、グラフからは正確に読み取れない。$2$ つの直線の式を求めて、連立方程式を解く。',
      a: '$\\ell$ は $y=-2x+4$、$m$ は $y=x-1$。<br>$-2x+4=x-1$ から $x=\\dfrac53$。$y=\\dfrac53-1=\\dfrac23$<br>交点は $\\left(\\dfrac53,\\ \\dfrac23\\right)$' },
    { level: '発展', q: '$3$ つの直線 $2x+y=7$、$x-y=-1$、$y=ax-5$ がある。この $3$ つの直線で三角形ができないような $a$ の値を、すべて求めなさい。', hint: '三角形ができないのは、$3$ つが $1$ 点で交わるときと、どれか $2$ つが平行なとき。',
      a: '<p>$1$ 点で交わるとき：はじめの $2$ つの交点は $(2,\\ 3)$。$y=ax-5$ に代入して $3=2a-5$ から $a=4$</p><p>平行なとき：$y=-2x+7$ と平行なら $a=-2$、$y=x+1$ と平行なら $a=1$</p><p>よって $a=-2,\\ 1,\\ 4$</p>' }
  ]
});
})();
