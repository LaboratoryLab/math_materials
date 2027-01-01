(() => {
const { C, prog } = MA, M = MA.math['j1-skew-lines'], { mix, sub, dot } = M;
// 色の意味：青＝もとになる直線 AB。黒＝まだ分からない相手の直線。分かったら、緑＝平行、だいだい＝交わる、紫＝ねじれの位置。黄＝AB をふくむ平面
const KC = { par: C.min, meet: C.max, skew: C.sub }, KN = { par: '平行', meet: '交わる', skew: 'ねじれの位置' }, INK = '#0f172a', LINE = '#8290a8', YEL = '#facc15', T = [-75, 10];
const rm = x => `\\mathrm{${x}}`, N = x => `$${rm(x)}$`;
const key = s => { const E = M.SOL[s.k].edges; return E[MA.clamp(Math.round(s.k === 'tri' ? s.f : s.e), 1, E.length) - 1]; };
const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/** 進み具合 */
const go = st => ({ ext: prog(st, 1), two: prog(st, 1, .6, 1), turn: prog(st, 2), near: prog(st, 3, 0, .5), sheet: prog(st, 3, .4, 1) * (1 - prog(st, 5, 0, .2)), swing: prog(st, 4, 0, .8), judge: prog(st, 4, .8, 1), all: prog(st, 5, 0, .2), par: prog(st, 5, .2, .5), meet: prog(st, 5, .65, .95), skew: prog(st, 6) });
const theta = s => M.SOL[s.k].th0 + s.t * go(s.st).turn;
function view(s, w, h) {
  const e = key(s), md = [0, 1, 1, 2, 2, 3, 3], i = Math.floor(s.st), j = Math.min(6, Math.ceil(s.st)), a = M.frame(s.k, e, md[i], T), b = M.frame(s.k, e, md[j], T), u = i === j ? 0 : j === 5 ? prog(s.st, 5, 0, .3) : prog(s.st, j, 0, .6), v = (p, q) => mix(p, q, u), m = w > 500 ? 40 : 24;
  return { x: v(a.x, b.x), y: v(a.y, b.y), equal: true, pad: [m, m, m, m] };
}
/** 平行の印（同じ向きの山形） */
const chev = (g, p, q, color, op) => {
  const a = [g.X(p[0]), g.Y(p[1])], b = [g.X(q[0]), g.Y(q[1])], L = Math.hypot(b[0] - a[0], b[1] - a[1]), z = 7.5 * g.u; if (L < 3 * z) return; const x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], U = (u, v) => [g.ux(c[0] + x * u - y * v), g.uy(c[1] + y * u + x * v)];
  g.poly([U(-z * .6, -z), U(z * .6, 0), U(-z * .6, z)], { close: false, w: 3.2, color, op });
};
/** 頂点の文字の向き。そこを通る線 ds のすき間のうち、広くて、立体の外（pref）に近い所。cost は、ほかの辺に重なるときの減点 */
const gap = (ds, pref, cost) => { const t = ds.filter(d => Math.hypot(...d) > .02).map(d => Math.atan2(d[1], d[0])).sort((a, b) => a - b); let best = null;
  t.forEach((a, i) => { const w = (i + 1 < t.length ? t[i + 1] : t[0] + 2 * Math.PI) - a, lo = a + Math.min(w / 2, .55), hi = a + w - Math.min(w / 2, .55); for (let j = 0; j <= 12; j++) { const z = lo + (hi - lo) * j / 12, n = [Math.cos(z), Math.sin(z)], c = n[0] * pref[0] + n[1] * pref[1] - (w < .9 ? 2.5 * (.9 - w) / .9 + .6 : 0) - cost(n); if (!best || c > best.c) best = { c, n }; } }); return best.n; };
function draw(g, s) {
  const { k, st } = s, S = M.SOL[k], V = S.V, e = key(s), r = M.rel(k, e), z = M.seem(k, e), K = go(st), c = M.look(theta(s)), o = c.at(M.mid(k)), P = p => { const q = c.at(p); return [q[0] - o[0], q[1] - o[1]]; }, fs = g.fs, [A, B] = M.base(k), [p, q] = M.ends(k, e);
  const own = K.all ? 1 - K.all : 1, col = blend(INK, KC[r.kind], K.judge), pl = K.sheet > 0 ? M.sheet(k, e, K.swing) : null;
  // 立体の見えている面
  for (const f of M.planes(k)) if (dot(f.n, c.eye) > 1e-6) g.poly([...f.f].map(x => P(V[x])), { fill: '#94a3b8', fop: Math.abs(f.n[2]) > .5 ? .07 : .14, color: 'none' });
  // 線をためておき、平面のおくにある部分、平面、手前の部分の順にかく
  const back = [], front = [], line = (a, b, w, color, op = 1) => { if (op > .01) for (const x of M.pieces(k, a, b, c.eye, pl)) (x.back ? back : front).push(() => g.seg(P(x.a), P(x.b), { color, w: x.hid ? w * .8 : w, dash: x.hid, ...(op < 1 ? { op: MA.round(op, 3) } : {}) })); };
  const last = { par: K.par, meet: K.meet, skew: K.skew };
  for (const x of S.edges) { const d = M.rel(k, x).kind, u = last[d], on = x === e && own > 0; if (!on || own < 1) line(...M.ends(k, x), 2.2 + 3.2 * u, blend(LINE, KC[d], u)); }
  // 直線。辺の部分は太く、延ばした部分は細く
  const wide = 1 - K.near, long = (a, b, which, color, op) => { const w = M.span(k, e, which, wide), u = K.ext; if (u && op) { line(a, mix(a, w[0], u), 2.6, color, op); line(b, mix(b, w[1], u), 2.6, color, op); } };
  long(p, q, 'e', col, own); if (own) line(p, q, 5.2, col, own);
  long(A, B, 'A', C.main, own); line(A, B, 5.6, C.main);
  // 延ばすと立体の外で交わる辺（最後のまとめ）
  for (const x of S.edges) { const d = M.rel(k, x); if (d.kind === 'meet' && !d.v && K.meet) { const [a, b] = M.ends(k, x), f = (u, v) => M.len(sub(u, d.at)) < M.len(sub(v, d.at)) ? u : v; line(f(A, B), d.at, 2.2, C.main, K.meet); line(f(a, b), d.at, 2.2, C.max, K.meet); } }
  back.forEach(f => f());
  if (pl) g.poly(pl.box.map(P), { fill: YEL, fop: MA.round(.36 * K.sheet, 3), color: '#b98a04', w: 1.6, op: MA.round(K.sheet, 3) });
  front.forEach(f => f());
  // 重なって見えた2つの点（交わるときは、いつも1つの点）
  const fade = K.two * (1 - K.near);
  if (r.kind === 'skew' && fade > .02) { const a = P(z.P), b = P(z.Q); if (Math.hypot(a[0] - b[0], a[1] - b[1]) * g.kx > 12) g.seg(a, b, { color: '#475569', w: 1.8, dash: '2 5', op: MA.round(fade, 3) }); if (fade > .5) { g.pt(...a, { r: 9.5, color: C.main }); g.pt(...b, { r: 6, color: INK }); } }
  if (r.kind === 'meet' && K.two > .5 && own > .5) g.pt(...P(r.at), { r: 7.5, color: K.judge > .5 ? C.max : INK });
  if (pl && r.kind === 'skew' && K.sheet > .5) g.pt(...P(M.pierce(k, e, pl)), { r: 6.5, color: col });
  if (K.meet > .5) for (const d of S.edges.map(x => M.rel(k, x))) if (d.at) g.pt(...P(d.at), { r: 5.5, color: C.max });
  if (K.par > .02) for (const x of ['AB', ...M.count(k).par]) { const [a, b] = M.ends(k, x), m = dot(sub(b, a), sub(B, A)) > 0 ? [a, b] : [b, a]; chev(g, ...m.map(P), x === 'AB' ? C.main : C.min, MA.round(K.par, 3)); }
  // 頂点の名前。上の点は上へ、下の点は下へ、立体の外に近い側に置く
  const dir = (a, b) => { const u = P(a), v = P(b), l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[0] - u[0]) / l, (v[1] - u[1]) / l]; }, neg = d => [-d[0], -d[1]], lineE = dir(p, q), lineA = dir(A, B);
  const E2 = ['AB', ...S.edges].map(x => { const [a, b] = M.ends(k, x).map(P); return { n: x, a: [g.X(a[0]), g.Y(a[1])], b: [g.X(b[0]), g.Y(b[1])] }; });
  for (const n in V) { const ds = ['AB', ...S.edges].filter(x => x.includes(n)).map(x => dir(V[n], V[x.replace(n, '')])), u = P(V[n]); if (n === 'A' || n === 'B') ds.push(lineA, neg(lineA)); if (e.includes(n) && st < 5) ds.push(lineE, neg(lineE));
    const far = E2.filter(x => !x.n.includes(n)), R = 1.02 * fs, cost = v => far.reduce((t, { a, b }) => { const x = g.X(u[0]) + v[0] * R - a[0], y = g.Y(u[1]) - v[1] * R - a[1], X = b[0] - a[0], Y = b[1] - a[1], k = MA.clamp((x * X + y * Y) / (X * X + Y * Y || 1), 0, 1), h = Math.hypot(x - k * X, y - k * Y) / fs; return t + 2 * Math.max(0, .62 - h); }, 0);
    const inner = k === 'trap' && n === 'G' && u[0] < P(V.F)[0] - .02; // 台形の G が F のおくに入る向きでは、GF と EF の間がせまいので、面の内側（GC と GH の間）に置く
    const d = gap(ds, inner ? [-1, 1] : [u[0] / 3, V[n][2] ? -1 : 1], cost); g.text(u[0], u[1], n, { fixed: true, anchor: 'm', dx: d[0] * 1.02 * fs, dy: -d[1] * 1.02 * fs, color: '#1e293b', bold: true }); }
}
const SHAPE = { box: '直方体 $\\mathrm{ABCD\\text{-}EFGH}$', tri: '三角柱 $\\mathrm{ABC\\text{-}DEF}$', trap: '底面が台形の四角柱 $\\mathrm{ABCD\\text{-}EFGH}$（${\\mathrm{AD}\\,/\\!/\\,\\mathrm{BC}}$）' };
const STEPS = s => {
  const k = s.k, e = key(s), r = M.rel(k, e), z = M.seem(k, e), h = M.hinge(k, e), L = `直線 $${rm('AB')}$ と $${rm(e)}$`, c = M.count(k), at = r.v ? `点 ${N(r.v)}` : '立体の外の点', by = (a, b, d) => ({ par: a, meet: b, skew: d })[r.kind];
  return [
    z && z.on ? `見取図では、辺 ${N('AB')} と辺 ${N(e)} が交わって見える。本当に交わっているか。` : `辺 ${N('AB')} と辺 ${N(e)} は、どんな位置関係にあるか。`,
    '2つの辺を両方の向きに延ばして、直線とみる。見取図の上では、' + by('延ばしても交わらない。', `${at}で交わって見える。`, '●の所で交わって見える。'),
    s.t === 0 ? `はじめの向き。${by('延ばしても交わらない。', `${at}で交わって見える。`, '2つの点が、ぴったり重なって見える。')}見る向きを変えると、どうなるか。`
      : '見る向きを変える。' + by('どこから見ても交わらない。', `どこから見ても、${at}で重なったまま。本当に交わっている。`, '重なって見えた2つの点は、はなれていた。この2直線は交わっていない。'),
    `直線 ${N('AB')} をふくむ平面を考える。` + by(`この向きでは、直線 ${N(e)} は平面の上にない。`, `この向きでは、直線 ${N(e)} は平面の上にない。`, `点 ${N(h.first)} を通るようにすると、点 ${N(h.last)} が平面からはずれる。`),
    by(`平面を回すと、直線 ${N(e)} が全部のった。同じ平面の上にあって交わらないので、<b>平行</b>。`, `平面を回すと、直線 ${N(e)} が全部のった。同じ平面の上にあって、${at}で<b>交わる</b>。`, `点 ${N(h.last)} を通るまで回すと、点 ${N(h.first)} がはずれる。同じ平面の上にないので、<b>ねじれの位置</b>。`),
    `全部の辺を調べる。はじめに、${N('AB')} と<b>平行</b>な辺。次に、${N('AB')} と<b>交わる</b>辺${k === 'trap' ? `（${N('CD')} は、延ばすと交わる）` : ''}。`,
    '平行でもなく、交わりもしない、残りの辺が<b>ねじれの位置</b>にある辺。'
  ]; };
/** 位置関係の分け方。いまの相手にあたる所に色をつける */
const kindTable = s => { const r = M.rel(s.k, key(s)).kind, f = d => d === r ? `<span style="background:${KC[d]};color:#fff;border-radius:.3rem;padding:.05rem .5rem">${KN[d]}</span>` : `<span style="color:#94a3b8">${KN[d]}</span>`; return { head: [`$${rm('AB')}$ と $${rm(key(s))}$`, '交わる', '交わらない'], rows: [['同じ平面の上にある', f('meet'), f('par')], ['同じ平面の上にない', '', f('skew')]] }; };
const listTable = s => { const c = M.count(s.k), n = M.SOL[s.k].edges.length, row = d => [`<span style="color:${KC[d]}">${KN[d]}</span>`, c[d].map(N).join('、')]; return { rows: [[...row('par'), `${c.par.length}本`], [...row('meet'), `${c.meet.length}本`], ...(s.st < 6 ? [] : [[...row('skew'), `${c.skew.length}本`]])], ...(s.st < 6 ? {} : { note: `${N('AB')} のほかの辺は $${n}$ 本。$${n}-${c.par.length}-${c.meet.length}=${c.skew.length}$` }) }; };
const pick = (key, k, init, marks, when) => ({ key, label: '相手の辺', name: '相手の辺', min: 1, max: M.SOL[k].edges.length, step: 1, init, marks, show: v => rm(M.SOL[k].edges[v - 1]), when: s => s.st < 5 && when(s) });
MA.define({
  id: 'j1-skew-lines', subject: 'J1', unit: '空間図形',
  title: '直線の位置関係とねじれの位置',
  lead: '見取図の上で交わって見える2つの直線は、見る向きを変えるとはなれることがある。同じ平面の上にあるかどうかで、平行・交わる・ねじれの位置に分ける。',
  problem: s => `${SHAPE[s.k]}で、辺 ${N('AB')} と平行な辺、交わる辺、ねじれの位置にある辺を、すべて答えなさい。辺は延ばして考える。`,
  vary: s => s.st < 2 ? `相手の辺（${N('AB')} のほかの ${M.SOL[s.k].edges.length} 本）` : s.st < 5 ? `相手の辺（${N('AB')} のほかの ${M.SOL[s.k].edges.length} 本）と、立体を見る向き` : '立体を見る向き',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '立体', init: 'box', options: [['box', '直方体'], ['tri', '三角柱'], ['trap', '底面が台形の四角柱']], onset: () => ({ e: 7, f: 5, t: -60 }) },
    { key: 'st', type: 'step', init: 0, ms: n => [0, 1800, 3200, 1800, 2800, 3200, 1600][n], steps: STEPS },
    pick('e', 'box', 7, [[1, 'BC'], [4, 'AE'], [7, 'DH'], [11, 'EH']], s => s.k !== 'tri'), pick('f', 'tri', 5, [[1, 'BC'], [3, 'AD'], [5, 'CF'], [8, 'DF']], s => s.k === 'tri'),
    { key: 't', label: '見る向き', name: '見る向き', min: T[0], max: T[1], step: 5, init: -60, marks: [[-75, ''], [0, 'はじめ'], [10, '']], show: v => v === 0 ? '\\text{はじめ}' : `\\text{${v < 0 ? '左' : '右'}へ }${Math.abs(v)}^\\circ`, when: s => s.st >= 2 }
  ],
  plots: [{ ratio: .9, view, draw }],
  table: s => s.st < 4 ? null : s.st < 5 ? kindTable(s) : listTable(s),
  points: [
    '同じ平面の上にある2直線は、<b>交わる</b>か<b>平行</b>。',
    '同じ平面の上にない2直線は、<b>ねじれの位置</b>にある。交わらず、平行でもない。',
    'ねじれの位置にある辺は、平行な辺と交わる辺（延ばして交わる辺も）を除いた残り。'
  ],
  exercises: [
    { level: '基本', q: '直方体 $\\mathrm{ABCD\\text{-}EFGH}$ で、辺 $\\mathrm{CG}$ と平行な辺と、辺 $\\mathrm{CG}$ とねじれの位置にある辺を、それぞれすべて答えなさい。', hint: '先に、平行な辺と、点 $\\mathrm{C}$ や点 $\\mathrm{G}$ で交わる辺を除く。',
      a: '<p>平行な辺は $\\mathrm{AE},\\ \\mathrm{BF},\\ \\mathrm{DH}$</p><p>交わる辺は $\\mathrm{BC},\\ \\mathrm{CD},\\ \\mathrm{FG},\\ \\mathrm{GH}$</p><p>残りがねじれの位置にある辺で、$\\mathrm{AB},\\ \\mathrm{AD},\\ \\mathrm{EF},\\ \\mathrm{EH}$</p>' },
    { level: '基本', q: '三角形 $\\mathrm{ABC}$ と $\\mathrm{DEF}$ を底面とする三角柱 $\\mathrm{ABC\\text{-}DEF}$ で、辺 $\\mathrm{AD}$ とねじれの位置にある辺をすべて答えなさい。', hint: '$\\mathrm{AD}$ は、2つの底面をつなぐ辺。',
      a: '<p>平行な辺は $\\mathrm{BE},\\ \\mathrm{CF}$。交わる辺は $\\mathrm{AB},\\ \\mathrm{AC},\\ \\mathrm{DE},\\ \\mathrm{DF}$</p><p>残りの $\\mathrm{BC},\\ \\mathrm{EF}$ がねじれの位置にある。</p>' },
    { level: '標準', q: '底面が正方形 $\\mathrm{ABCD}$ の四角錐 $\\mathrm{O\\text{-}ABCD}$ がある。辺 $\\mathrm{OA}$ と平行な辺、ねじれの位置にある辺は、それぞれ何本あるか。', hint: '$\\mathrm{OA}$ と同じ面にある辺は、どれも $\\mathrm{OA}$ と交わる。',
      a: '<p>$\\mathrm{OA}$ と交わる辺は $\\mathrm{OB},\\ \\mathrm{OC},\\ \\mathrm{OD},\\ \\mathrm{AB},\\ \\mathrm{AD}$ の5本。</p><p>残りの $\\mathrm{BC},\\ \\mathrm{CD}$ は、$\\mathrm{OA}$ と同じ平面の上にない。</p><p>平行な辺は $0$ 本、ねじれの位置にある辺は $2$ 本</p>' },
    { level: '標準', q: '空間にある直線について、次の (1)、(2) は、いつも正しいといえるか。正しくないときは、直方体 $\\mathrm{ABCD\\text{-}EFGH}$ の辺で例をあげなさい。<br>(1) 交わらない2つの直線は、平行である。<br>(2) 1つの直線に垂直な2つの直線は、平行である。', hint: '平面の上では正しくても、空間では正しくないことがある。ねじれの位置を考える。',
      a: '<p>(1) 正しくない。例：$\\mathrm{AB}$ と $\\mathrm{CG}$ は交わらないが、平行でない（ねじれの位置）。</p><p>(2) 正しくない。例：$\\mathrm{AB}$ と $\\mathrm{BC}$ は、どちらも $\\mathrm{BF}$ に垂直だが、点 $\\mathrm{B}$ で交わる。</p>' },
    { level: '発展', q: '正六角形 $\\mathrm{ABCDEF}$ を底面とする正六角柱 $\\mathrm{ABCDEF\\text{-}GHIJKL}$ がある。辺を延ばして直線とみるとき、辺 $\\mathrm{AB}$ とねじれの位置にある辺は何本あるか。', hint: '辺は全部で18本。同じ底面にあって平行でない辺は、延ばすと $\\mathrm{AB}$ と交わる。',
      a: '<p>平行な辺は $\\mathrm{DE},\\ \\mathrm{GH},\\ \\mathrm{JK}$ の3本。</p><p>交わる辺は、底面の $\\mathrm{BC},\\ \\mathrm{CD},\\ \\mathrm{EF},\\ \\mathrm{FA}$ と、側面の $\\mathrm{AG},\\ \\mathrm{BH}$ の6本。</p><p>$\\mathrm{AB}$ のほかの辺は17本だから、$17-3-6=8$（本）</p>' }
  ],
  thumb: { st: 6 }
});
})();
