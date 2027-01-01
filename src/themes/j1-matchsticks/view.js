(() => {
const { C, prog: P, clamp } = MA, M = MA.math['j1-matchsticks'];
const INK = '#22304d', RAW = '#475569', MARK = '#f59e0b', F = { fixed: true };
// まとまりの色。式の中でも同じ色
const COL = { a: { one: C.max, set: C.main }, b: { sq: C.sub, ex: C.accent }, c: { hor: C.min, ver: C.gold } };
const NAME = { a: '3本ずつ', b: '4本ずつ', c: '横とたて' }, LAST = { a: 4, b: 5, c: 4, d: 3 }; // LAST：文字の式になる段階（d は最後の段階）
const colOf = (w, s) => w === 'a' ? s.g ? COL.a.set : COL.a.one : w === 'b' ? COL.b.sq : s.k === 'V' ? COL.c.ver : COL.c.hor;
const pale = (c, op = 1) => '#' + [1, 3, 5].map(i => Math.round(255 + (parseInt(c.slice(i, i + 2), 16) - 255) * clamp(op, 0, 1)).toString(16).padStart(2, '0')).join('');

/* 1本の棒の長さ（px）を、図の大きさから決める。個数や段階を変えても、棒の長さは変わらない */
const fsOf = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const view = (s, w, h) => { const f = fsOf(w, h), one = s.w !== 'd', U = Math.max(8, Math.min((w - 24) / (M.WIDE + .12), one ? (h - 5.9 * f) / 3.95 : (h - 8.3 * f) / 3.6)), m = (w / U - M.WIDE) / 2;
  return { x: [-m, M.WIDE + m], y: [0, h / U], pad: [0, 0, 0, 0] }; };

/** 棒を1本。両はしを少しあけて、つながっていても1本ずつ数えられるようにする。(x,y)：もとの形の左下が来る所（y は px） */
function stick(g, s, x, y, color, o = {}) { const e = .085, [p, q] = M.seg(s), v = s.k === 'V', b = g.uy(y);
  g.seg([x + p[0] + (v ? 0 : e), b + p[1] + (v ? e : 0)], [x + q[0] - (v ? 0 : e), b + q[1] - (v ? e : 0)], { color, w: clamp(.125 * g.kx / g.u, 3, 8), ...o }); }

/** 色分けした文字の列。k：[[文字, 色, 印], ...]。印があると、正方形の個数で変わる数として下に線をつける。at：'m' 中央、'l' 左、'r' 右 */
function words(g, px, py, k, size = 1, at = 'm') {
  const f = size * g.fs, wd = t => [...t].reduce((u, c) => u + (/[0-9n]/.test(c) ? .52 : /[()]/.test(c) ? .36 : c === ' ' ? .3 : /[+\-×=]/.test(c) ? .64 : 1), 0), all = k.reduce((u, [t]) => u + wd(t), 0) * f;
  let x = at === 'm' ? px - all / 2 : at === 'r' ? px - all : px;
  for (const [t, c, mark] of k) { const w = wd(t) * f; if (mark > .02) g.seg([g.ux(x + .03 * f), g.uy(py + .68 * f)], [g.ux(x + .03 * f + (w - .06 * f) * mark), g.uy(py + .68 * f)], { color: MARK, w: .19 * f / g.u });
    if (t.trim()) g.text(g.ux(x + w / 2), g.uy(py), t.trim(), { ...F, size, bold: true, color: c || INK }); x += w; }
  return x;
}

/** 数え方 w の式。v：個数（数か 'n'）、m：変わる数の印の濃さ、part：イで、ひく部分を出すか */
function expr(w, v, m, part = true) { const t = v === 'n' ? '' : '×', N = c => [String(v), c, m], k = COL[w];
  if (w === 'a') return [['1', k.one], [' + '], ['3' + t, k.set], N(k.set)];
  if (w === 'b') return [['4' + t, k.sq], N(k.sq), ...(part ? [[' - '], ['(', k.ex], N(k.ex), [' - ', k.ex], ['1)', k.ex]] : [])];
  return [['2' + t, k.hor], N(k.hor), [' + '], ['(', k.ver], N(k.ver), [' + ', k.ver], ['1)', k.ver]]; }

function single(g, s) {
  const { w, n, st } = s, f = g.fs, U = g.kx, X = x => g.X(x), L = LAST[w], p = (k, a = 0, b = 1) => P(st, k, a, b);
  const spare = Math.max(0, g.h - (5.9 * f + 3.95 * U)), top = 2.35 * f + spare * .12 + U, low = top + (w === 'b' ? 1.66 : 1.84) * U + spare * (w === 'b' ? .3 : .42), base = g.h - 1.55 * f - spare * .12; // もとの図、はなした図の下の線、式の高さ（px）
  const mark = p(L - 1, 0, .6), isN = p(L, 0, .5) >= .5, v = isN ? 'n' : n; // 変わる数に印 → 文字 n に変わる
  const A = M.sticks(w, n), groups = Math.max(...A.map(q => q.g)) + 1, lag = w === 'c' ? .5 : groups > 1 ? .94 / (groups + .6) : 0, fly = q => p(1, q.g * lag, Math.min(.94, q.g * lag + (w === 'c' ? .44 : 1.6 * lag || .6))); // まとまりを1つずつ取り出す
  const join = p(2, .15, .85), drop = p(3, .05, .7), one = p(2, .05, .4), q3 = w === 'b' ? { join, drop } : { one };

  // 個数の印
  const y0 = top - U - .5 * f, h = .3 * f; g.b.push(`<path d="M${MA.round(X(0), 1)} ${MA.round(y0 + h, 1)}v${-MA.round(h, 1)}H${MA.round(X(n), 1)}v${MA.round(h, 1)}" fill="none" stroke="${C.gray}" stroke-width="${MA.round(1.8 * g.u, 1)}"/>`);
  words(g, X(n / 2), y0 - .85 * f, [[String(v), INK], ['個', INK]], 1.05);

  // もとの図。取り出した棒は、同じ色のうすい跡になる
  const took = {}; for (const q of A) if (fly(q) > 0 || st >= 1) took[q.k + q.i] = colOf(w, q);
  for (const q of M.shape(n)) stick(g, q, 0, top, took[q.k + q.i] ? pale(took[q.k + q.i], .38) : RAW);

  // はなした棒（平行移動だけ）。動いているまとまりを上にかく
  const at = q => { const u = fly(q), [dx, dy] = M.off(w, q, q3); return [dx * u, top + (low - dy * U - top) * u]; };
  const order = w === 'b' && st > 2 ? [...A.filter(q => !q.extra), ...A.filter(q => q.extra)] : A;
  for (const q of order) { if (fly(q) <= 0) continue; const [x, y] = at(q), hot = w === 'b' && (q.extra && p(2, 0, .15) > .5 || q.seam && p(2, 0, .15) > .5 && p(3, .05, .3) < .5); stick(g, q, x, y, hot ? COL.b.ex : colOf(w, q)); }

  // まとまりの本数
  const under = low + 1.05 * f, k = COL[w], put = (x, y, t, at) => words(g, x, y, t, 1, at);
  if (w === 'a' && p(2, 0, .1) > .5) { put(X(0), under, [['1本', k.one]]); for (let i = 0; i < n; i++) if (p(2, .1 + .35 * i / n, .15 + .35 * i / n) > .5) put(X((i + 1) * M.G + i + .5), under, [['3本', k.set]]); }
  if (w === 'b') { if (p(1, .9, 1) > .5 && p(2, 0, .15) < .5) for (let i = 0; i < n; i++) put(X(i * M.G + i + .5), under, [['4本', k.sq]]);
    if (n > 1 && p(3, .7, .8) > .5) put(X(n - 1) + .7 * f, low + (M.DROP - .5) * U, [['(', k.ex], [String(v), k.ex], [' - ', k.ex], ['1)', k.ex], ['本', k.ex]], 'l'); }
  if (w === 'c' && p(2, .4, .5) > .5) { const x = X(n + M.G) + .75 * f; for (const y of [low - (1 + M.H) * U, low + M.H * U]) put(x, y, [[String(v), k.hor], ['本', k.hor]], 'l'); put(x, low - .5 * U, [['(', k.ver], [String(v), k.ver], [' + ', k.ver], ['1)', k.ver], ['本', k.ver]], 'l'); }

  // 式
  const shown = w === 'b' ? p(1, .9, 1) : p(2, .6, .7); if (shown > .5) words(g, g.w / 2, base, expr(w, v, mark, w !== 'b' || p(3, .7, .8) > .5), 1.55);
}

/** 3つの数え方を上から並べる。段階が進むと、どれも「3本の組 n 個と1本」に組みかわる */
function compare(g, s) {
  const { n, st } = s, f = g.fs, U = g.kx, gap = Math.max(0, g.h - 8.3 * f - 3.6 * U) / 3; let y = gap * .5 + .2 * f;
  ['a', 'b', 'c'].forEach((w, r) => { const u = (a, b) => P(st, r + 1, a, b), line = y + .95 * f, hi = w === 'c' ? M.H : 0, low = y + 1.95 * f + (1 + hi) * U; y = low + hi * U + .72 * f + gap;
    const set = w === 'a' ? 0 : u(.35, .9), gone = u(0, .35), e = expr(w, 'n', 0), lift = hi * U * set; // 組にまとまって上の棒が下りる分だけ全体を上げて、式との間を3段とも同じにする
    g.text(0, g.uy(line), NAME[w], { ...F, anchor: 'l', size: .95, bold: true, color: C.gray }); const x = words(g, g.X(0) + 4.6 * f, line, e, 1.25, 'l'); if (u(.85, 1) > .5) words(g, x, line, [[' = '], ['3n', INK], [' + '], ['1', INK]], 1.25, 'l');
    for (const q of M.sticks(w, n)) { const [dx, dy] = M.off(w, q, { one: 1, set: q.extra ? 0 : set }); if (q.extra) { if (gone < .98) stick(g, q, dx, low + gone * .3 * U, pale(COL.b.ex, 1 - gone)); } else stick(g, q, dx, low - dy * U - lift, colOf(w, q)); } });
}
const draw = (g, s) => s.w === 'd' ? compare(g, s) : single(g, s);

const STEPS = s => { const { w, n } = s, first = `正方形が $${n}$ 個のとき、棒は何本あるか。`, mk = '正方形の個数を変えると、式の、線をつけた数だけが変わる。';
  if (w === 'a') return [first + '$3$ 本ずつのまとまりで数える。', '左はしの $1$ 本と、$3$ 本ずつのまとまりに分ける。', `$1$ 本と、$3$ 本のまとまりが $${n}$ つ。<br>式は $1+3\\times ${n}$`, mk + `$1$ と $3$ は、いつも同じ。`, `変わる数を文字 $n$ にする。<br>$1+3\\times n$ だから、$1+3n$`];
  if (w === 'b') return [first + '正方形 $1$ 個を $4$ 本と数える。', `正方形を $1$ 個ずつはなす。$4$ 本ずつが $${n}$ 個分。<br>式は $4\\times ${n}$`, n > 1 ? 'もとのようにくっつけると、さかい目で棒が $2$ 本ずつ重なる。多く数えていた。' : '正方形が $1$ 個だけなら、さかい目はない。重なる棒もない。', n > 1 ? `重なった $1$ 本ずつをのぞく。さかい目の数は、正方形の個数より $1$ 少ない。` : 'さかい目の数は、正方形の個数より $1$ 少ない。$1-1=0$ だから、のぞく棒はない。', mk + '$4$ と $1$ は、いつも同じ。', `変わる数を文字 $n$ にする。<br>$4\\times n-(n-1)$ だから、$4n-(n-1)$`];
  if (w === 'c') return [first + '横の棒と、たての棒に分けて数える。', '横の棒を上と下へはなす。まん中に、たての棒が残る。', `横は上と下に $${n}$ 本ずつ。たては、正方形の右に $1$ 本ずつと、左はしの $1$ 本。`, mk + '$2$ と $1$ は、いつも同じ。', `変わる数を文字 $n$ にする。<br>$2\\times n+(n+1)$ だから、$2n+(n+1)$`];
  return ['同じ形の棒を数えたのに、式は $3$ つともちがう。本数はいつも等しいといえるか。', '$3$ 本の組が $n$ 組と、左はしに $1$ 本。だから ${3n+1}$', '多く数えた棒をのぞいて、左はしの $1$ 本をはなす。これも $3$ 本の組が $n$ 組と、$1$ 本。', '横の棒 $2$ 本と、たての棒 $1$ 本を組にする。これも $3$ 本の組が $n$ 組と、$1$ 本。']; };

const num = w => s => ({ a: `1+3\\times ${s.n}`, b: `4\\times ${s.n}-(${s.n}-1)`, c: `2\\times ${s.n}+(${s.n}+1)` })[w];
MA.define({
  id: 'j1-matchsticks', subject: 'J1', unit: '文字の式',
  title: '正方形をつくる棒の本数と文字式',
  lead: '同じ棒の集まりを、まとまりの作り方を変えて数える。式の形はちがっても、計算すると同じ式になる。',
  problem: s => `同じ長さの棒を並べて、正方形を横に $n$ 個つなげた形をつくる。${s.w === 'd' ? '$3$ つの数え方でつくった式が、どれも同じ本数を表すわけを説明しなさい。' : '棒は全部で何本いるか。$n$ を使った式で表しなさい。'}`,
  vary: '正方形の個数 $n$ を $1$ から $6$ まで',
  params: [
    { key: 'w', type: 'choice', label: '数え方', init: 'a', pick: true, options: [['a', NAME.a], ['b', NAME.b], ['c', NAME.c], ['d', 'くらべる']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => s.w === 'd' ? [0, 900, 2600, 2600][n] : ({ a: [0, 4200, 2200, 900, 1100], b: [0, 4200, 2000, 2400, 900, 1100], c: [0, 2600, 2400, 900, 1100] })[s.w][n] || 1400, steps: STEPS },
    { key: 'n', label: '個数 $n$', name: '正方形の個数', min: 1, max: M.MAX, step: 1, init: 5, marks: [1, 2, 3, 4, 5, 6] }
  ],
  plots: [{ ratio: .8, view, draw }],
  readout: s => s.w !== 'd' && s.st >= (s.w === 'b' ? 3 : 2) ? [[`$n=${s.n}$ のとき`, `$${num(s.w)(s)}=${M.total(s.n)}$ (本)`]] : [],
  table: (s, on) => s.w !== 'd' ? null : { head: ['数え方', '$n$ の式'],
    rows: [[NAME.a, '$1+3n$', 'a'], [NAME.b, '$4n-(n-1)$', 'b'], [NAME.c, '$2n+(n+1)$', 'c']].map(([t, label, calc]) => [t, { calc, label, value: '$3n+1$' }]),
    note: ['a', 'b', 'c'].every(on) ? `どれも $3n+1$。$n=${s.n}$ のときは $${M.total(s.n)}$ 本` : '' },
  points: [
    '個数で<b>変わる数</b>を文字にし、変わらない数はそのまま書く。',
    '数え方がちがうと、式の形もちがう。<br>$1+3n$、$4n-(n-1)$、$2n+(n+1)$',
    '計算すると、どれも $3n+1$。<br>$4n-(n-1)=4n-n+1=3n+1$<br>$2n+(n+1)=3n+1$',
    '$3n+1$ の $3$ は、正方形が $1$ 個ふえるごとにふえる本数。$1$ は、左はしの $1$ 本。'
  ],
  exercises: [
    { level: '基本', q: '棒を並べて、正方形を横に $n$ 個つなげた形をつくる。棒の本数は $3n+1$ である。正方形が次の個数のとき、棒は何本いるか求めなさい。<br>(1) $8$ 個　(2) $30$ 個', hint: '$3n+1$ の $n$ に、正方形の個数を代入する。',
      a: '(1) $3\\times8+1=25$　答え：$25$ 本<br>(2) $3\\times30+1=91$　答え：$91$ 本' },
    { level: '基本', q: '棒 $3$ 本で正三角形を $1$ 個つくる。その右に、上下の向きをかえながら、となりと $1$ 辺を共有する正三角形をつなげて、全部で $n$ 個にする。棒の本数を、$n$ を使った式で表しなさい。', hint: '左はしの $1$ 本を別にすると、正三角形が $1$ 個ふえるごとに棒は何本ふえるか。',
      a: '左はしの $1$ 本と、$2$ 本ずつのまとまりが $n$ 個ある。<br>$1+2\\times n$ だから、$2n+1$ (本)' },
    { level: '標準', q: '正方形を横に $n$ 個つなげた形の棒の本数を、$4+3(n-1)$ という式で表した人がいる。<br>(1) どのように数えたのか説明しなさい。<br>(2) この式を計算すると $3n+1$ になることを確かめなさい。', hint: '$4$ 本の正方形は $1$ 個だけ。残りの正方形は何個か。',
      a: '(1) 左はしの正方形 $1$ 個を $4$ 本と数え、残りの $(n-1)$ 個は、$1$ 個につき $3$ 本ずつふえると数えた。<br>(2) $4+3(n-1)=4+3n-3=3n+1$' },
    { level: '標準', q: '棒を並べて、正六角形を横に $n$ 個つなげた形をつくる。となり合う正六角形は、$1$ 辺を共有する。<br>(1) 正六角形を $6$ 本ずつと数えて、棒の本数を $n$ の式で表し、その式を計算しなさい。<br>(2) 正六角形が $12$ 個のとき、棒は何本いるか求めなさい。', hint: '$6$ 本ずつ数えると、共有する辺の棒を $2$ 回数えてしまう。共有する辺はいくつあるか。',
      a: '(1) $6$ 本ずつで $6n$ 本。共有する $(n-1)$ 本を $2$ 回数えているので、ひく。<br>$6n-(n-1)=6n-n+1=5n+1$ (本)<br>(2) $5\\times12+1=61$　答え：$61$ 本' },
    { level: '発展', q: '棒を並べて、同じ大きさの正方形を、たてに $2$ 個、横に $n$ 個、すきまなく並べた形をつくる。<br>(1) 棒の本数を $n$ の式で表しなさい。<br>(2) $72$ 本の棒をちょうど使い切ったとき、正方形は横に何個並んでいるか求めなさい。', hint: '横の棒は $3$ 段。たての棒は、$2$ 本ずつの列がいくつあるか。',
      a: '(1) 横の棒は $3n$ 本、たての棒は $2(n+1)$ 本。<br>$3n+2(n+1)=3n+2n+2=5n+2$ (本)<br>(2) 左はしの $2$ 本のほかは、横に $1$ 個ふえるごとに $5$ 本ふえる。<br>$72-2=70$、$\\dfrac{70}{5}=14$　答え：$14$ 個' }
  ],
  thumb: { w: 'a', st: 2, n: 4 }
});
})();
