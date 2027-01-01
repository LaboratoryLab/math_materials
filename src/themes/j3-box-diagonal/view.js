(() => {
const { C, num, prog } = MA, M = MA.math['j3-box-diagonal'], { SOL, TH0, mix, dot, len } = M;
// 色の意味：赤＝求める長さ（対角線 AG、四角錐の高さ OH）。青＝2つの三角形をつなぐ長さ（EG、AH）。うす緑＝底面の直角三角形、うす紫＝縦の直角三角形。黒＝はじめから分かっている長さ
const RED = C.max, BLUE = C.main, INK = '#0f172a', LINE = '#8593aa', FILL = { T1: '#8fd3c4', T2: '#c9b6f5' }, F = { fixed: true, anchor: 'm' };
const op = v => MA.round(v, 3), rm = x => `\\mathrm{${x}}`, N = x => `$${rm(x)}$`, tri = x => `$\\triangle${rm(x)}$`, root = (n, k = 1) => MA.sqrtTex(n * k * k);
/** 三角形の辺 [はし, はし, 色, 太さ] */
const SIDES = { box: { T1: [['E', 'F', INK, 3.4], ['F', 'G', INK, 3.4], ['E', 'G', BLUE, 5]], T2: [['A', 'E', INK, 3.4], ['E', 'G', BLUE, 5], ['A', 'G', RED, 5]] },
  pyr: { T1: [['A', 'B', INK, 3.4], ['B', 'C', INK, 3.4], ['H', 'C', BLUE, 2.4], ['A', 'H', BLUE, 5]], T2: [['O', 'A', INK, 3.4], ['A', 'H', BLUE, 5], ['O', 'H', RED, 5]] } };
/** 進み具合 */
const go = (k, st) => k === 'pyr'
  ? { foot: prog(st, 1), in2: prog(st, 2), in1: prog(st, 3, 0, .2), zoom: prog(st, 3, .15, .6), fly1: prog(st, 3, .3, 1), turn: prog(st, 3, 0, .3), fly2: prog(st, 5), back: prog(st, 7), hot2: 1 - .7 * prog(st, 3, 0, .2) + .7 * prog(st, 5, 0, .15) }
  : { foot: 0, in2: prog(st, 1), in1: prog(st, 2), zoom: prog(st, 3, 0, .5), fly1: prog(st, 3, .2, 1), turn: prog(st, 4), fly2: prog(st, 6), back: 0, hot2: 1 - .7 * prog(st, 2) + .7 * prog(st, 6, 0, .15) };
const theta = s => TH0(s.k) + (s.th - TH0(s.k)) * go(s.k, s.st).turn;

/** 図の中の置き場所。3つの図（S 立体、T1、T2）のまわりに文字の場所をとり、並べ方 pick で置く。返すのは、倍率と、立体の真ん中を原点にした置き場所 */
const PAD = { S: [1.5, 1.5, 1.45, 1.45], box: { T1: [1.4, 2.9, 1.4, 1.75], T2: [2.9, 1.4, 1.4, 1.75] }, pyr: { T1: [1.4, 3.1, 1.4, 1.75], T2: [1.4, 3, 1.4, 1.75] } }, P0 = 6;
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
function arrange(k, w, h, pick) {
  const S = SOL[k], f = fsOf(w, h), rm = M.room(k, true), pd = S.pyr ? PAD.pyr : PAD.box, W = w - 2 * P0, H = h - 2 * P0;
  const B = { S: { u: [rm[1] - rm[0], rm[3] - rm[2]], p: PAD.S, c: [(rm[0] + rm[1]) / 2, (rm[2] + rm[3]) / 2] }, T1: { u: M.size(S.T1), p: pd.T1, c: [0, 0] }, T2: { u: M.size(S.T2), p: pd.T2, c: [0, 0] } };
  const leaf = b => ({ b, u: B[b].u, q: [(B[b].p[0] + B[b].p[1]) * f, (B[b].p[2] + B[b].p[3]) * f] });
  const join = (d, ...xs) => ({ d, xs }), G = [join(0, 'S', join(1, 'T2', 'T1')), join(1, 'S', join(0, 'T1', 'T2')), join(1, join(0, 'S', 'T1'), 'T2'), join(1, 'S', 'T1', 'T2'), join(0, 'S', 'T1', 'T2'), join(1, join(0, 'S', 'T2'), 'T1')];
  /** 倍率 k のときの、かたまりの大きさ（px） */
  const ext = (n, k) => { if (!n.xs) { const l = leaf(n); return [l.u[0] * k + l.q[0], l.u[1] * k + l.q[1]]; } const e = n.xs.map(x => ext(x, k)), o = 1 - n.d, r = []; r[n.d] = e.reduce((t, x) => t + x[n.d], 0); r[o] = Math.max(...e.map(x => x[o])); return r; };
  const fit = n => { let a = 0, b = 400; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, e = ext(n, m); if (e[0] <= W && e[1] <= H) a = m; else b = m; } return a; };
  const n = G[pick]; if (!n) return null; const best = { n, k: fit(n) }, at = {};
  const put = (n, x, y, w, h) => { // (x, y, w, h) の枠の中に、あまりを均等に分けて置く
    if (!n.xs) { const { u, p } = B[n], e = ext(n, best.k); at[n] = [x + (w - e[0]) / 2 + p[0] * f + u[0] * best.k / 2, y + (h - e[1]) / 2 + p[2] * f + u[1] * best.k / 2]; return; }
    const e = n.xs.map(t => ext(t, best.k)[n.d]), all = n.d ? h : w, gap = (all - e.reduce((a, b) => a + b, 0)) / n.xs.length; let c = n.d ? y : x;
    n.xs.forEach((t, i) => { const l = e[i] + gap; if (n.d) put(t, x, c, w, l); else put(t, c, y, l, h); c += l; }); };
  put(best.n, P0, P0, W, H); const z = [at.S[0] - B.S.c[0] * best.k, at.S[1] + B.S.c[1] * best.k];
  const un = p => [(p[0] - z[0]) / best.k, (z[1] - p[1]) / best.k], o = { f, k: best.k, z, T1: un(at.T1), T2: un(at.T2) };
  // T2 を取り出す前は、立体と T1 だけが入る枠（2つの位置の関係は変えずに、大きく見せる）
  const q = [['S', B.S.c], ['T1', o.T1]].map(([n, c]) => ({ p: B[n].p.map(v => v * f), x: [c[0] - B[n].u[0] / 2, c[0] + B[n].u[0] / 2], y: [c[1] - B[n].u[1] / 2, c[1] + B[n].u[1] / 2] })), edge = k => [Math.min(...q.map(b => b.x[0] * k - b.p[0])), Math.max(...q.map(b => b.x[1] * k + b.p[1])), Math.min(...q.map(b => b.y[0] * k - b.p[3])), Math.max(...q.map(b => b.y[1] * k + b.p[2]))];
  let a = best.k, b = 3 * a; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, e = edge(m); if (e[1] - e[0] <= W && e[3] - e[2] <= H) a = m; else b = m; } const e = edge(a); o.two = { k: a, z: [w / 2 - (e[0] + e[1]) / 2, h / 2 + (e[2] + e[3]) / 2] }; return o;
}
/** 並べ方は、3つのときと、立体と T1 だけのときの、両方が大きくかけるものを選ぶ（同じくらいなら、三角形どうしがすれちがわない前のほう） */
const memo = {}, layout = (k, w, h) => memo[[k, w, h]] ||= (() => { const l = []; for (let i = 0, o; (o = arrange(k, w, h, i)); i++) { o.v = o.k ** 2 * o.two.k * [1.06, 1.03][i] || o.k ** 2 * o.two.k; l.push(o); } return l.sort((a, b) => b.v - a.v)[0]; })();
/** 立体だけを大きくかく枠。dims：長さの文字の分も空ける */
const alone = (k, w, h, all) => { const f = fsOf(w, h), r = M.room(k, all), side = SOL[k].pyr ? 2 : 3.2, W = w - 2 * P0 - (side + 1.6) * f, H = h - 2 * P0 - 3.3 * f, K = Math.min(W / (r[1] - r[0]), H / (r[3] - r[2])); return { k: K, z: [w / 2 + (side - 1.6) / 2 * f - (r[0] + r[1]) / 2 * K, h / 2 - .1 * f + (r[2] + r[3]) / 2 * K] }; };
const win = (o, w, h) => ({ x: [(P0 - o.z[0]) / o.k, (w - P0 - o.z[0]) / o.k], y: [(o.z[1] - h + P0) / o.k, (o.z[1] - P0) / o.k] });
function view(s, w, h) {
  const K = go(s.k, s.st), pyr = s.k === 'pyr', L = layout(s.k, w, h), all = s.st > (pyr ? 4 : 5), one = win(alone(s.k, w, h, pyr && s.st > 6), w, h), two = win(L.two, w, h), three = win(L, w, h);
  const [a, b, t] = s.st <= 3 ? [one, two, K.zoom] : K.back ? [three, one, K.back] : all ? [two, three, prog(s.st, pyr ? 5 : 6, 0, .5)] : [two, two, 0];
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), equal: true, pad: [P0, P0, P0, P0] };
}

/** 頂点の文字の向き。36の向きのうち、線や、先に置いた文字 put に重ならず、立体の外（pref）に近い所 */
const spot = (q, pref, segs, f, put = []) => { let best = null; const l = Math.hypot(...pref) || 1;
  for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, n = [Math.cos(a), -Math.sin(a)], p = [q[0] + n[0] * f, q[1] + n[1] * f]; let c = (n[0] * pref[0] - n[1] * pref[1]) / l;
    for (const [u, v] of segs) { const X = v[0] - u[0], Y = v[1] - u[1], t = MA.clamp(((p[0] - u[0]) * X + (p[1] - u[1]) * Y) / (X * X + Y * Y || 1), 0, 1), d = Math.hypot(p[0] - u[0] - t * X, p[1] - u[1] - t * Y) / f; c -= 2.6 * Math.max(0, .7 - d); }
    for (const u of put) c -= 4 * Math.max(0, 1.15 - Math.hypot(p[0] - u[0], p[1] - u[1]) / f);
    if (!best || c > best.c) best = { c, n }; } return best.n; };

function draw(g, s) {
  const { k, st } = s, S = SOL[k], K = go(k, st), pyr = !!S.pyr, th = theta(s), L = M.look(k, th), P = x => L.at(typeof x === 'string' ? M.pt(S, x) : x).slice(0, 2), fs = g.fs, still = Number.isInteger(st), SD = pyr ? SIDES.pyr : SIDES.box, vis = M.shown(k, th), key = (a, b) => [a, b].sort().join('');
  const big = a => `${op((a ? 9 : 7) * g.u)} ${op((a ? 9 : 6) * g.u)}`, lay = layout(k, g.w, g.h);
  const seg = (a, b, color, w, hid, o = 1) => o > .01 && g.seg(a, b, { color, w: hid ? w * .84 : w, ...(hid ? { dash: big(w > 4) } : {}), ...(o < 1 ? { op: op(o) } : {}) });
  /** 直角の印。Q：三角形の面の上の座標→図の座標。大きさは px で決める */
  const square = (t, Q, o = 1) => { if (o < .02) return; const r = t.P[t.r], m = Math.min(13.5 * g.u / g.kx, .3 * Math.min(...Object.values(t.P).map(p => len(M.sub(p, r))).filter(v => v > 1e-9))), ds = Object.entries(t.P).filter(([x]) => x !== t.r && x !== (pyr && t === S.T1 ? 'H' : '')).map(([, p]) => { const d = M.sub(p, r), l = len(d); return d.map(v => v / l * m); }), at = (...v) => Q(v.reduce((a, b) => a.map((x, i) => x + b[i]), r)); g.poly([at(ds[0]), at(ds[0], ds[1]), at(ds[1])], { close: false, color: INK, w: 2.2, op: op(o) }); };
  const inside = (t, u) => { const o = M.pt(S, t.o); return P(o.map((v, i) => v + t.e1[i] * u[0] + t.e2[i] * u[1])); };

  // ---- 立体 ----
  M.seen(k, th).forEach((v, i) => { if (v) g.poly([...S.faces[i]].map(P), { fill: '#94a3b8', fop: Math.abs(S.n[i][2]) > .9 ? .07 : .13, color: 'none' }); });
  const hot = {}; // 取り出す三角形の辺にあたる立体の辺は、黒く太くする
  const base = pyr ? K.back : 0; if (base) g.poly([...'ABCD'].map(P), { fill: FILL.T1, fop: op(.55 * base), color: 'none' });
  const ON = { T1: K.in1 * (1 - K.back), T2: K.in2 * K.hot2 * (1 - K.back) }, away = { T1: K.fly1, T2: K.fly2 };
  for (const t of ['T1', 'T2']) if (ON[t]) { g.poly(SD[t].length === 4 ? [...'ABC'].map(P) : Object.keys(S[t].P).map(P), { fill: FILL[t], fop: op((.62 - .22 * away[t]) * ON[t]), color: 'none' }); for (const [a, b] of SD[t]) hot[key(a, b)] = Math.max(hot[key(a, b)] || 0, t === 'T1' ? K.in1 * (1 - K.back) : K.in2 * (pyr ? 1 - K.back : 1)); }
  for (const x of S.edges) if (!vis[x.e]) { const h = hot[x.e] || 0; seg(P(x.e[0]), P(x.e[1]), h > .5 ? INK : LINE, 2.3 + 1.1 * h, true); }
  if (pyr) { const d = (a, b) => { const m = P('H'); for (const x of [a, b]) seg(P(x), mix(P(x), m, K.foot), LINE, 2.3, true); }; if (K.foot) { if (ON.T1 < .5) d(ON.T2 ? 'C' : 'A', 'C'); d('B', 'D'); } }
  const link = pyr ? ['A', 'H'] : ['E', 'G'], goal = pyr ? ['O', 'H'] : ['A', 'G'], ln = K.back < 1 ? Math.max(K.in1, K.in2) : 0;
  if (pyr && ON.T1) seg(P('H'), P('C'), BLUE, 2.6, true, ON.T1);
  if (ln) seg(P(link[0]), mix(P(link[0]), P(link[1]), MA.clamp(ln * 1.6, 0, 1)), BLUE, 5, true, pyr ? 1 - K.back : 1);
  if (!pyr || K.foot) seg(P(goal[0]), mix(P(goal[0]), P(goal[1]), pyr ? K.foot : 1), RED, 5, true);
  for (const x of S.edges) if (vis[x.e]) { const h = hot[x.e] || 0; seg(P(x.e[0]), P(x.e[1]), h > .5 ? INK : LINE, 2.6 + .8 * h, false); }
  for (const t of ['T1', 'T2']) if (ON[t]) square(S[t], u => inside(S[t], u), MA.clamp(ON[t] * 1.6 - .2, 0, 1) * (K.hot2 < .5 && t === 'T2' ? .45 : 1));
  if (pyr && K.foot > .98) g.pt(...P('H'), { r: ON.T2 ? 3.4 : 4.5, color: RED });

  // 頂点の名前
  const PX = x => { const p = P(x); return [g.X(p[0]), g.Y(p[1])]; }, segs = [...S.edges.map(x => [PX(x.e[0]), PX(x.e[1])]), ...(!pyr ? [[PX('A'), PX('G')]] : []), ...(!pyr && K.in2 ? [[PX('E'), PX('G')]] : []), ...(pyr && K.foot ? [[PX('A'), PX('C')], [PX('B'), PX('D')], [PX('O'), PX('H')]] : [])];
  const put = [], tag = (x, pref, r = fs) => { const q = PX(x), n = spot(q, pref, segs, r, put); put.push([q[0] + n[0] * r, q[1] + n[1] * r]); g.text(...P(x), x, { ...F, dx: n[0] * r, dy: n[1] * r, color: '#1e293b', bold: true }); };
  if (pyr && st === 7) { const a = PX('O'), b = PX('H'); put.push(...[1, 2].map(i => [a[0] + 7 + i * .8 * fs, mix(a, b, .66)[1]])); }
  for (const x in S.V) { const p = P(x); tag(x, [p[0], p[1] + (S.V[x][2] > 0 ? 1 : -1) * (pyr ? 3 : 1)]); }
  if (pyr && K.foot === 1) tag('H', [.25, -1], fs * .95);
  // 長さ（立体だけのとき）
  const O = P(S.mid), dim = (a, b, t, o = {}) => g.side(P(a), P(b), `${t} cm`, { from: O, bold: true, gap: 7, color: INK, ...o });
  if (st <= 2) { if (pyr) { dim('O', 'A', S.l); dim('A', 'B', S.a); } else { dim('A', 'E', S.c); dim('E', 'F', S.a); dim('F', 'G', S.b); } }
  if (pyr && st === 7) { dim('O', 'H', Math.round(S.h), { from: P('A'), color: RED, at: .66 }); dim('A', 'B', S.a); }

  // ---- 取り出した三角形（動く T2 は、先に置いた T1 の後ろを通る） ----
  for (const t of ['T2', 'T1']) { const u = away[t], o = 1 - prog(st, 7, 0, .25) * (pyr ? 1 : 0); if (!u || o < .01) continue; const A = S[t], map = M.carry(k, t, th, lay[t], u), Q = p => map(p).slice(0, 2), V = x => Q(A.P[x]), keys = pyr && t === 'T1' ? ['A', 'B', 'C'] : Object.keys(A.P);
    g.poly(keys.map(V), { fill: '#ffffff', fop: op(.85 * o), color: 'none' }); g.poly(keys.map(V), { fill: FILL[t], fop: op(.62 * o), color: 'none' });
    for (const [a, b, c, w] of SD[t]) seg(V(a), V(b), c, w, false, o); square(A, Q, o);
    if (pyr && t === 'T1' && u === 1 && o === 1) { g.pt(...V('H'), { r: 4, color: INK }); for (const [a, b] of [['A', 'H'], ['H', 'C']]) { const m = mix(V(a), V(b), .5), z = 6.5 * g.u / g.kx; g.seg([m[0] - z * .7, m[1] + z * .7], [m[0] + z * .7, m[1] - z * .7], { color: BLUE, w: 2.4 }); } }
    if (u < 1 || o < 1) continue;
    const m = keys.map(V).reduce((a, b) => a.map((v, i) => v + b[i] / 3), [0, 0]), name = (x, dx, dy) => g.text(...V(x), x, { ...F, dx: dx * fs, dy: dy * fs, color: '#1e293b', bold: true }), lab = (a, b, v, c, e = {}) => g.side(V(a), V(b), `${v} cm`, { from: m, bold: true, gap: 6, color: c, ...e });
    if (t === 'T1') { const [a, b, c] = keys; name(a, -.75, .6); name(b, .7, .7); name(c, .7, -.6); lab(a, b, S.a, INK); lab(b, c, pyr ? S.a : S.b, INK); if (pyr) { name('H', -.62, -.62); if (st >= 4) lab('A', 'H', root(S.r2), BLUE, { at: .5 }); } else if (st >= 5) lab('E', 'G', root(S.eg2), BLUE); }
    else if (pyr) { name('A', -.75, .6); name('H', .7, .7); name('O', .2, -.95); lab('A', 'H', root(S.r2), BLUE, { gap: 10 }); lab('O', 'A', S.l, INK); if (st >= 6) lab('O', 'H', Math.round(S.h), RED); }
    else { name('E', -.7, .7); name('G', .75, .6); name('A', -.2, -.95); lab('E', 'G', root(S.eg2), BLUE, { gap: 10 }); lab('A', 'E', S.c, INK); if (st >= 7) lab('A', 'G', Math.sqrt(S.ag2), RED); } }
}
const STEPS = s => { const S = SOL[s.k], ang = x => `$\\angle${rm(x)}=90^\\circ$`;
  if (S.pyr) return [
    `高さは、頂点 ${N('O')} から底面にひいた垂線の長さ。垂線は、底面のどこに下りるか。`,
    `$${rm('OA=OB=OC=OD')}$ だから、垂線は4つの頂点から等しい所、対角線の交点 ${N('H')} に下りる。`,
    `${N('OH')} を1辺とする ${tri('OAH')} を見つける。${ang('OHA')}、$${rm('OA')}=${S.l}$ cm。${N('AH')} の長さが分かればよい。`,
    `${N('AH')} は対角線 ${N('AC')} の半分。${tri('ABC')} を取り出して、正面から見る。${ang('ABC')}`,
    `$${rm('AC')}^2=${S.a}^2+${S.a}^2=${S.ac2}$、$${rm('AC')}=${root(S.ac2)}$（cm）<br>${N('AH')} はその半分で $${rm('AH')}=${root(S.r2)}$（cm）`,
    `${tri('OAH')} も取り出して、正面から見る。これが実際の形で、${N('OA')} が斜辺。`,
    `もう一度、三平方の定理を使う。<br>$${rm('OH')}^2=${S.l}^2-(${root(S.r2)})^2=${S.l ** 2}-${S.r2}=${S.l ** 2 - S.r2}$、$${rm('OH')}=${Math.round(S.h)}$（cm）`,
    `立体にもどる。底面は1辺 $${S.a}$ cm の正方形、高さは ${N('OH')}。<br>体積は $\\dfrac13\\times${S.a}^2\\times${Math.round(S.h)}=${Math.round(S.vol)}$（cm³）`];
  return [
    `対角線 ${N('AG')} は立体の中を通る。どこに直角三角形があるか。`,
    `${N('AG')} を斜辺とする ${tri('AEG')}。${N('AE')} は底面に垂直だから ${ang('AEG')}。${N('EG')} の長さが分かればよい。`,
    `${N('EG')} は底面の長方形の対角線。${tri('EFG')} は ${ang('EFG')} なのに、見取図では直角に見えない。`,
    `${tri('EFG')} を取り出して、正面から見る。これが実際の形。`,
    '立体を見る向きを変える。立体の中の角は変わって見えるが、取り出した実際の形は変わらない。',
    `三平方の定理を使う。<br>$${rm('EG')}^2=${S.a}^2+${S.b}^2=${S.eg2}$、$${rm('EG')}=${root(S.eg2)}$（cm）`,
    `${tri('AEG')} も取り出して、正面から見る。${N('EG')} は、いま求めた長さ。`,
    `もう一度、三平方の定理を使う。<br>$${rm('AG')}^2=(${S.a}^2+${S.b}^2)+${S.c}^2=${S.ag2}$、$${rm('AG')}=${Math.sqrt(S.ag2)}$（cm）`]; };
const boxText = S => `$${rm('AD')}=${S.b}$ cm、$${rm('AB')}=${S.a}$ cm、$${rm('AE')}=${S.c}$ cm の直方体 $\\mathrm{ABCD\\text{-}EFGH}$ がある。対角線 ${N('AG')} の長さを求めなさい。`;
/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-box-diagonal', subject: 'J3', unit: '三平方の定理',
  title: '直方体の対角線と直角三角形',
  lead: '見取図では直角に見えない直角三角形を、立体の中から取り出して実際の形でかく。三平方の定理を2回使って、直方体の対角線や正四角錐の高さを求める。',
  problem: s => nz(SOL[s.k].pyr ? `底面が1辺 $12$ cm の正方形で、側面の辺がどれも $11$ cm の正四角錐 $\\mathrm{O\\text{-}ABCD}$ がある。この正四角錐の高さと体積を求めなさい。` : boxText(SOL[s.k])),
  vary: s => s.st < (s.k === 'pyr' ? 3 : 4) ? '立体の形と、辺の長さ' : s.k === 'pyr' && s.st >= 7 ? '立体を見る向き' : '立体を見る向き（取り出した三角形は、いつも正面から見た形）',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '立体', init: 'b1', options: [['b1', '直方体 2・3・6'], ['b2', '直方体 1・2・2'], ['b3', '直方体 4・4・2'], ['pyr', '正四角錐']], onset: k => ({ th: k === 'pyr' ? TH0(k) : -20 }) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => (s && s.k === 'pyr' ? [0, 1800, 1800, 3600, 900, 3000, 900, 1800] : [0, 1800, 1800, 3400, 3200, 900, 3000, 900])[n], steps: STEPS },
    { key: 'th', label: '見る向き', name: '見る向き', min: M.T[0], max: M.T[1], step: 5, init: -20, marks: [[-30, '左から'], [0, '正面'], [75, '右から']], show: v => v === 0 ? '\\text{正面}' : `\\text{${v < 0 ? '左' : '右'}へ }${Math.abs(v)}^\\circ`, when: s => s.st >= (s.k === 'pyr' ? 3 : 4) }
  ],
  plots: [{ ratio: 1.22, view, draw }],
  table: s => {
    const pyr = s.k === 'pyr', from = pyr ? 3 : 2; if (s.st < from || pyr && s.st > 6) return null; const row = (x, w) => [`$\\angle${rm(x)}$`, `$${Math.round(M.looks(s.k, w, theta(s)))}^\\circ$`, '$90^\\circ$'];
    return { head: ['角', '見取図で見える大きさ', '実際の大きさ'], rows: [row(pyr ? 'ABC' : 'EFG', 'T1'), ...(s.st >= (pyr ? 5 : 6) ? [row(pyr ? 'OHA' : 'AEG', 'T2')] : [])] };
  },
  points: [
    '立体の中の長さは、それを辺にもつ<b>直角三角形</b>を見つけ、取り出して実際の形でかく。',
    '3つの辺が $a,\\ b,\\ c$ の直方体の対角線の長さは $\\sqrt{a^2+b^2+c^2}$',
    '正四角錐の高さは、頂点と、底面の<b>対角線の交点</b>を結ぶ線分の長さ。'
  ],
  exercises: [
    { level: '基本', q: '3つの辺の長さが $3$ cm、$4$ cm、$12$ cm の直方体の、対角線の長さを求めなさい。', hint: '底面を $3$ cm と $4$ cm の長方形とみて、先に底面の対角線を求める。',
      a: '<p>底面の対角線の2乗は $3^2+4^2=25$</p><p>直方体の対角線の2乗は $25+12^2=169$。答えは $13$ cm</p>' },
    { level: '基本', q: '1辺が $5$ cm の立方体の、対角線の長さを求めなさい。', hint: '立方体は、3つの辺がすべて $5$ cm の直方体。',
      a: '<p>対角線の2乗は $5^2+5^2+5^2=75$。答えは $5\\sqrt3$ cm</p>' },
    { level: '標準', q: '底面が縦 $2$ cm、横 $6$ cm の長方形で、対角線の長さが $11$ cm の直方体がある。この直方体の高さを求めなさい。', hint: '直方体の対角線を斜辺とする直角三角形をかく。残りの2辺は、底面の対角線と高さ。',
      a: '<p>底面の対角線の2乗は $2^2+6^2=40$</p><p>高さを $x$ cm とすると $40+x^2=11^2$ から $x^2=81$。$x>0$ だから $x=9$。答えは $9$ cm</p>' },
    { level: '標準', q: 'すべての辺の長さが $6$ cm の正四角錐の、高さと体積を求めなさい。', hint: '側面の辺を斜辺とし、底面の対角線の半分を1辺とする直角三角形をかく。',
      a: '<p>底面の対角線は $6\\sqrt2$ cm、その半分は $3\\sqrt2$ cm</p><p>高さを $x$ cm とすると $x^2=6^2-(3\\sqrt2)^2=18$ から、高さは $3\\sqrt2$ cm</p><p>体積は $\\dfrac13\\times6^2\\times3\\sqrt2=36\\sqrt2$（cm³）</p>' },
    { level: '発展', q: '1辺が $6$ cm の立方体 $\\mathrm{ABCD\\text{-}EFGH}$ を、3点 $\\mathrm{B},\\ \\mathrm{D},\\ \\mathrm{E}$ を通る平面で切る。(1) $\\triangle\\mathrm{BDE}$ の面積を求めなさい。(2) 点 $\\mathrm{A}$ からこの平面にひいた垂線の長さを求めなさい。', hint: '(1) 3つの辺はどれも正方形の対角線。(2) 三角錐 $\\mathrm{A\\text{-}BDE}$ の体積を、底面を変えて2通りに表す。',
      a: '<p>(1) $\\mathrm{BD}=\\mathrm{DE}=\\mathrm{EB}=6\\sqrt2$ cm の正三角形。高さの2乗は $(6\\sqrt2)^2-(3\\sqrt2)^2=54$ で、高さは $3\\sqrt6$ cm</p><p>面積は $\\dfrac12\\times6\\sqrt2\\times3\\sqrt6=18\\sqrt3$（cm²）</p><p>(2) $\\triangle\\mathrm{ABD}$ を底面とみると、三角錐の体積は $\\dfrac13\\times18\\times6=36$（cm³）</p><p>垂線を $x$ cm とすると $\\dfrac13\\times18\\sqrt3\\times x=36$ から $x=\\dfrac{6}{\\sqrt3}=2\\sqrt3$。答えは $2\\sqrt3$ cm</p>' }
  ].map(e => ({ ...e, q: nz(e.q) })),
  thumb: { st: 7 }
});
})();
