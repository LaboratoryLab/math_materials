(() => {
const { C, prog } = MA, M = MA.math['j2-parallel-angles'], { add, lerp, unit } = M;
// 色の意味：だいだい＝∠a、青＝∠b、緑＝∠c、紫＝求める角（∠x、外角）、赤紫＝ずれ。塗った角が、移す角
const COL = { a: C.max, b: C.main, c: C.min, x: C.sub, gap: C.accent }, INK = C.ink, R = t => `\\mathrm{${t}}`, AN = t => `\\angle ${t}`, LM = '$\\ell\\,/\\!/\\,m$', BE = `$${R('BA')}\\,/\\!/\\,${R('CE')}$`;
const N = s => Math.ceil(s.st - 1e-6), hump = (v, i) => { const u = prog(v, i, .05, .42), w = prog(v, i, .58, .95); return v > i - 1 && v < i ? u - w : 0; };

/* ---------- 部品 ---------- */
const arc = (S, r) => MA.range(0, 1, 1 / 30).map(t => add(S.O, unit(S.a0 + S.w * t), r));
/** 角の文字。2つの辺にふれない所まで頂点からはなす */
const inner = (g, S, r, t, color) => { const k = MA.clamp(.5 * g.fs / g.kx / Math.sin(S.w / 2 * M.D), r * .56, r * .74), p = add(S.O, unit(S.a0 + S.w / 2), k); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', color, bold: true, size: 1.08 }); };
/** 塗った角（移す角）。edge で2つの辺もかく */
const sec = (g, S, r, key, o = {}) => { const c = COL[key], op = o.op ?? 1; if (op <= 0) return; g.poly([S.O, ...arc(S, r)], { color: 'none', fill: c, fop: (o.fop ?? .26) * op }); g.poly(arc(S, r), { close: false, color: c, w: 3.4, op }); if (o.edge) g.poly([add(S.O, unit(S.a0), r * 1.3), S.O, add(S.O, unit(S.a0 + S.w), r * 1.3)], { close: false, color: c, w: 4, op }); if (op > .6) inner(g, S, r, o.t || key, c); };
/** 塗らない角（くらべる相手、求める角）。弧の外に文字 */
const ring = (g, S, r, key, t = key, at = S.a0 + S.w / 2) => { g.poly(arc(S, r), { close: false, color: COL[key], w: 3.6 }); if (!t) return; const p = add(S.O, unit(at), r + .68 * g.fs / g.kx); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', color: COL[key], bold: true, size: 1.08 }); };
const put = (g, p, t, a, gap = 1, o = {}) => { const v = unit(a); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: v[0] * gap * g.fs, dy: -v[1] * gap * g.fs, ...o }); };
/** 持ち手の輪（半径18px）の外に、点の名前を置く間 */
const HD = g => .5 + 19 / g.fs;
/** 平行の印 */
const chev = (g, p, a, color = C.gray, op = 1) => { const k = .34 * g.fs / g.kx, d = unit(a), e = [-d[1], d[0]], b = add(p, d, -k); g.poly([add(b, e, k), add(p, d, k * .4), add(b, e, -k)], { close: false, color, w: 2.8, op }); };
/** 交わる2直線を、交点のまわりに回すときの形 */
const cross = (g, S, r, key, op) => [S.a0, S.a0 + S.w].forEach(a => g.seg(add(S.O, unit(a), -r), add(S.O, unit(a), r), { color: COL[key], w: 2.6, op, dash: true }));

/* ---------- 問い1：同位角と錯角 ---------- */
const drawPar = (g, s) => {
  const n = N(s), st = s.st, d = M.swing(s.d, hump(st, 4)), q = M.par(d), { P, Q } = q, r = 1.12, X = 3.62, on = Math.abs(d) < 1e-9, mu = unit(d), at = x => [x, Q[1] + (x - Q[0]) * mu[1] / mu[0]], L = y => [[-3.85, y], [X, y]];
  const u = n === 1 ? prog(st, 1, .05, .95) : n === 3 ? prog(st, 3, .08, .45) : 1, v = n === 3 ? prog(st, 3, .55, .95) : 1, t2 = prog(st, 2, .2, .92);
  const moved = n === 1 || n >= 3; // ∠a の写しが出ているか
  if (moved && u === 1 && !on) [[0, d], [180, d]].forEach(([a, w]) => g.poly([Q, ...arc({ O: Q, a0: a, w }, 2.6)], { color: 'none', fill: COL.gap, fop: .3 }));
  const nu = unit(M.A0), e = 2.95 / nu[1]; g.seg([-nu[0] * e, -nu[1] * e], [nu[0] * e, nu[1] * e], { color: INK, w: 3 });
  g.seg(...L(P[1]), { color: INK, w: 3 }).seg(at(-3.85), at(X), { color: INK, w: 3 });
  if (on) { chev(g, [2.75, P[1]], 0); chev(g, at(2.75), 0); }
  if (moved && n && (u < 1 || !on)) g.seg(...[-3.3, 3.1].map(x => [x, P[1] + (Q[1] - P[1]) * u]), { color: COL.a, w: 3, dash: true });
  const k2 = r * 1.2; ring(g, q.b, k2, 'b'); ring(g, q.c, k2, 'c');
  sec(g, q.a, r, 'a');
  if (n === 2) { const S = M.carry(q.b, Q, 1, t2), h = prog(st, 2, 0, .12); sec(g, M.carry(q.a, Q, 1), r, 'a', { op: 1 - h }); if (h === 1) sec(g, q.b, r, 'b', { t: ' ' }); if (t2 > 0 && t2 < 1) cross(g, S, 1.9, 'b', .9); if (h === 1) sec(g, S, r, 'b', { edge: t2 < 1 }); }
  if (moved) { const S = M.carry(q.a, Q, u); if (n !== 3 || u < 1 || v > 0) sec(g, S, r, 'a', { edge: u < 1 });
    if (n > 2 && u === 1) { const T = M.carry(q.a, Q, 1, v); if (v > 0 && v < 1) cross(g, T, 1.9, 'a', .9); sec(g, T, r, 'a', { edge: v < 1 }); } }
  g.pt(...P, { r: 4.6, color: INK }).pt(...Q, { r: 4.6, color: INK });
  put(g, [X, P[1]], 'ℓ', 0, .65); put(g, at(X), 'm', d, .7); put(g, [nu[0] * e * .96, nu[1] * e * .96], 'n', -25, .8);
};

/* ---------- 問い2：三角形の内角 ---------- */
const drawTri = (g, s) => {
  const n = N(s), st = s.st, q = M.tri(s.b, s.c), { A, B, D } = q, O = q.C, r = Math.min(1.12, -.48 * B[0]), CE = 2.35, E = add(O, q.e, CE), g1 = prog(st, 1, 0, .25), g2 = prog(st, 1, .3, .9), lab = (st >= 1 || g2 === 1);
  if (n >= 1) g.seg(O, lerp(O, D, g1), { color: INK, w: 3 });
  if (n === 1 && g2 > 0 && g2 < 1) g.seg(lerp(B, O, g2), add(lerp(B, O, g2), q.e, M.dist(A, B)), { color: C.gray, w: 3.6 });
  if (lab) g.seg(O, E, { color: C.gray, w: 3.4 });
  const u3 = prog(st, 3, .08, .46), v3 = prog(st, 3, .55, .94), u2 = prog(st, 2, .05, .95), go = n === 3 && st < 3, fade = go ? prog(st, 3, 0, .08) - prog(st, 3, .94, 1) : 0;
  if (fade > 0) { g.seg(O, add(O, M.sub(O, A), .5), { color: C.gray, w: 2.2, dash: true, op: fade }); g.seg(O, add(O, q.e, -2), { color: C.gray, w: 2.2, dash: true, op: fade }); }
  sec(g, q.a, r, 'a'); sec(g, q.b, r, 'b'); sec(g, q.c, r, 'c', { op: 1 - .65 * prog(st, 5, 0, .4) });
  if (n === 5) inner(g, q.c, r, 'c', COL.c);
  g.poly([A, B, O], { color: INK, w: 3.4 });
  if (n >= 2) sec(g, M.carry(q.b, O, u2), r, 'b', { edge: u2 < 1 });
  if (n >= 3) sec(g, M.carry(q.a, O, u3, v3), r, 'a', { edge: v3 < 1 });
  if (lab) { chev(g, lerp(B, A, .53), s.b); chev(g, add(O, q.e, 1.75), s.b); }
  const ro = r * 1.24;
  if (n === 4) { const k = prog(st, 4, .1, .9); g.seg([ro * 1.25, 0], [-ro * 1.25, 0], { color: COL.x, w: 5.5, op: k }); g.poly(arc({ O, a0: 0, w: 180 * k }, ro), { close: false, color: COL.x, w: 3.8 }); }
  if (n === 5) { const w = 180 - s.c * prog(st, 5, .1, .9); g.poly(arc({ O, a0: 0, w }, ro), { close: false, color: COL.x, w: 3.8 }); }
  g.pt(...O, { r: 4.6, color: INK });
  put(g, A, 'A', q.a.a0 + q.a.w / 2 + 180, HD(g)); put(g, B, 'B', 225, HD(g)); put(g, O, 'C', 217, 1.35);
  if (g1 === 1 && n >= 1) put(g, D, 'D', 270, .85); if (lab) put(g, E, 'E', s.b, .8);
};

/* ---------- 問い3：折れ線の角 ---------- */
const drawBend = (g, s) => {
  const n = N(s), st = s.st, q = M.bend(s.a, s.e), { A, B, P, G, h, r } = q, X = 2.7, out = 1 - prog(st, 4, 0, .15), k = prog(st, 1, .05, .95), L = y => [[-2.7, y], [X, y]];
  g.seg(...L(h), { color: INK, w: 3 }).seg(...L(-h), { color: INK, w: 3 }); chev(g, [2.36, h], 0); chev(g, [2.36, -h], 0);
  if (n >= 1 && out > 0) { g.seg(...L(h * (1 - k)), { color: C.gray, w: 3.2, op: out }); if (k === 1) chev(g, [2.36, 0], 0, C.gray, out); }
  const ext = prog(st, 4, .12, .32); if (n === 4 && ext > 0) { g.poly([P, G, B], { color: 'none', fill: '#e2e8f0', fop: .5 * prog(st, 4, .85, 1) }); g.seg(P, lerp(P, G, ext), { color: C.gray, w: 3.2 }); }
  ring(g, q.x, r * 1.24, 'x', 'x', 180 - s.a / 2);
  sec(g, q.a, r, 'a'); sec(g, q.b, r, 'b');
  const mv = (key, i) => { const u = prog(st, i, .05, .46), v = prog(st, i, .54, .94); if (n >= i && out > 0) sec(g, M.carry(q[key], P, u, v), r, key, { edge: v < 1, op: out }); };
  g.poly([A, P, B], { close: false, color: INK, w: 3.6 }); mv('a', 2); mv('b', 3);
  if (n === 4) { const u = prog(st, 4, .34, .64), v = prog(st, 4, .7, .95); if (ext === 1) sec(g, M.carry(q.a, G, u, v), r, 'a', { edge: v < 1 }); }
  [A, B, P].forEach(p => g.pt(...p, { r: 4.6, color: INK }));
  put(g, A, 'A', 90, HD(g)); put(g, B, 'B', 270, HD(g)); put(g, P, 'P', 27, 1.35); put(g, [X, h], 'ℓ', 0, .65); put(g, [X, -h], 'm', 0, .7);
};

/* ---------- 枠 ---------- */
const BOX = { par: [[-3.95, 3.95], [-3.02, 3.02]], tri: [[-5.35, 1.95], [-1.15, 4.2]], bend: [[-2.72, 3.08], [-1.95, 1.95]] };
const view = s => ({ x: BOX[s.k][0], y: BOX[s.k][1], equal: true, pad: s.k === 'par' ? [8, 8, 8, 8] : s.k === 'tri' ? [34, 20, 8, 24] : [34, 12, 34, 12] });
const draw = (g, s) => ({ par: drawPar, tri: drawTri, bend: drawBend })[s.k](g, s);

/* ---------- 文 ---------- */
const STEPS = {
  par: s => { const on = s.d === 0; return [
    `直線 $n$ が $\\ell$ と $m$ に交わる。<br>$${AN('a')}$ と同じ位置の $${AN('b')}$ が<b>同位角</b>、$${AN('c')}$ が<b>錯角</b>。`,
    on ? `$${AN('a')}$ を $n$ にそって平行移動する。${LM} だから $\\ell$ は $m$ に重なり、$${AN('a=')}${AN('b')}$` : `$${AN('a')}$ を $n$ にそって平行移動する。$\\ell$ と $m$ は平行でないので、重ならない。$${AN('a')}$ と $${AN('b')}$ は等しくない。`,
    `$${AN('b')}$ を $180^\\circ$ 回す。直線は半回転しても同じ直線に重なるから、いつも $${AN('b=')}${AN('c')}$。向かい合う角を<b>対頂角</b>という。`,
    `$${AN('a')}$ を平行移動して、そのまま $180^\\circ$ 回す。<br>${on ? `錯角 $${AN('c')}$ にぴったり重なる。$${AN('a=')}${AN('c')}$` : `平行でないから、錯角 $${AN('c')}$ ともずれる。`}`,
    `$m$ の傾きを変えると、ずれが出たり消えたりする。同位角も錯角も、$${AN('a')}$ と等しいのは ${LM} のときだけ。`]; },
  tri: () => [
    `$\\triangle${R('ABC')}$ の3つの内角を、1つの点に集めて合わせる。`,
    `$${R('BC')}$ をのばして $${R('CD')}$ とする。$${R('BA')}$ を $${R('C')}$ まで平行移動して、平行な線 $${R('CE')}$ をひく。`,
    `$${AN('b')}$ を $${R('BC')}$ にそって平行移動すると、$${AN(R('ECD'))}$ にぴったり重なる。<br>${BE} の同位角。`,
    `$${AN('a')}$ を $${R('AC')}$ にそって平行移動して $180^\\circ$ 回すと、$${AN(R('ACE'))}$ にぴったり重なる。<br>${BE} の錯角。`,
    `3つの角が $${R('C')}$ に集まって、一直線になった。<br>${`$${AN('a+')}${AN('b+')}${AN('c=180^\\circ')}$`}`,
    `$${R('C')}$ の<b>外角</b> $${AN(R('ACD'))}$ は、移した2つの角を合わせた角。<br>$${AN(R('ACD'))}=${AN('a+')}${AN('b')}$`],
  bend: () => [
    `${LM} の間に、$${R('P')}$ で折れた線がある。<br>$${AN('a')}$ と $${AN('b')}$ を、$${AN('x')}$ の所へ移せないか。`,
    `$\\ell$ を $${R('P')}$ まで平行移動して、折れ目 $${R('P')}$ を通る平行線をひく。この線は $m$ とも平行。`,
    `$${AN('a')}$ を $${R('AP')}$ にそって平行移動して $180^\\circ$ 回すと、平行線の上の角に重なる（錯角）。`,
    `$${AN('b')}$ も同じように移すと、平行線の下の角に重なる。<br>$${AN('x')}$ は2つを合わせた角だから $${AN('x=')}${AN('a+')}${AN('b')}$`,
    `別の考え方：$${R('AP')}$ をのばすと三角形ができる。$${AN('a')}$ を錯角に移すと、$${AN('x')}$ はこの三角形の外角で $${AN('a+')}${AN('b')}$`]
};
const MS = { par: [0, 2600, 3000, 4600, 4400], tri: [0, 3000, 2600, 4400, 1600, 1600], bend: [0, 2200, 4200, 4200, 5600] }, only = k => s => s.k === k;
const deg = (k, name, min, max, init, on, marks) => ({ key: k, label: `$${AN(name)}$`, name: `角${name}`, min, max, step: 5, init, marks, show: v => `${v}^\\circ`, when: only(on) });

MA.define({
  id: 'j2-parallel-angles', subject: 'J2', unit: '平行と合同',
  title: '平行線と角・三角形の内角の和',
  lead: '角を平行移動と半回転で移して重ねる。平行なら同位角と錯角が等しいことから、三角形の内角の和や折れ線の角が分かる。',
  problem: s => ({
    par: `2直線 $\\ell,\\ m$ に直線 $n$ が交わっている。$${AN('a')}$ と $${AN('b')}$、$${AN('a')}$ と $${AN('c')}$ は等しいといえるか。$\\ell$ と $m$ が平行なときと、そうでないときで答えなさい。`,
    tri: `$\\triangle${R('ABC')}$ の3つの内角 $${AN('a')},\\ ${AN('b')},\\ ${AN('c')}$ の和は、どんな三角形でも同じになる。そのわけを、平行線の性質を使って説明しなさい。`,
    bend: `平行な2直線 $\\ell,\\ m$ の間に、$${R('P')}$ で折れた線 $${R('APB')}$ がある。図の $${AN('x')}$ を $${AN('a')}$ と $${AN('b')}$ で表しなさい。`
  })[s.k],
  vary: s => ({ par: '直線 $m$ の傾き（$\\ell$ と平行な向きから、上や下へ $15^\\circ$ まで）', tri: `$${AN('b')}$ と $${AN('c')}$（$${AN('a')}$ は $30^\\circ$ より小さくしない）`, bend: `$${AN('a')}$ と $${AN('b')}$ を $40^\\circ$ から $65^\\circ$ まで` })[s.k],
  params: [
    { key: 'k', type: 'choice', pick: true, label: '問い', init: 'par', options: [['par', '同位角・錯角'], ['tri', '三角形の内角'], ['bend', '折れ線の角']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => MS[s.k][n], steps: s => STEPS[s.k](s) },
    { key: 'd', label: '$m$ の傾き', name: '直線mの傾き', min: -15, max: 15, step: 5, init: 0, marks: [-15, [0, '平行'], 15], show: v => v ? `${v}^\\circ` : '0^\\circ', when: only('par') },
    deg('b', 'b', 50, 100, 60, 'tri', [50, 90, 100]), deg('c', 'c', 40, 100, 50, 'tri', [40, 90, 100]),
    deg('a', 'a', 40, 65, 50, 'bend', [40, 50, 60]), deg('e', 'b', 40, 65, 60, 'bend', [40, 50, 60])
  ],
  normalize: s => s.b + s.c > 180 - M.AMIN ? { c: 180 - M.AMIN - s.b } : {},
  plots: [{ ratio: .8, view, draw, handles: s => { const A = p => M.ang(p);
    if (s.k === 'tri') { const q = M.tri(s.b, s.c); return [{ x: q.B[0], y: 0, name: '点Bを動かす', move: x => ({ b: A([q.A[0] - x, q.A[1]]) }) }, { x: q.A[0], y: q.A[1], name: '点Aを動かす', move: (x, y) => ({ c: 180 - A([x, Math.max(y, .1)]) }) }]; }
    if (s.k === 'bend') { const q = M.bend(s.a, s.e); return [{ x: q.A[0], y: q.h, name: '点Aを動かす', move: x => ({ a: A([-x, q.h]) }) }, { x: q.B[0], y: -q.h, name: '点Bを動かす', move: x => ({ e: A([-x, q.h]) }) }]; }
    return []; } }],
  readout: s => {
    const v = x => `$${MA.num(x, 0)}^\\circ$`;
    if (s.k === 'par') { if (s.st < 1) return []; const w = M.A0 - M.swing(s.d, hump(s.st, 4)); return [[`$${AN('a')}$`, v(M.A0), COL.a], [`$${AN('b')}$（同位角）`, v(w), COL.b], ...(s.st >= 2 ? [[`$${AN('c')}$（錯角）`, v(w), COL.c]] : [])]; }
    if (s.k === 'tri') { const a = 180 - s.b - s.c; return s.st < 4 ? [] : [[`$${AN('a+')}${AN('b+')}${AN('c')}$`, `$${a}+${s.b}+${s.c}=180\\,(^\\circ)$`], ...(s.st >= 5 ? [[`外角 $${AN(R('ACD'))}$`, `$${a}+${s.b}=${a + s.b}\\,(^\\circ)$`, COL.x]] : [])]; }
    return s.st < 3 ? [] : [[`$${AN('x')}$`, `$${s.a}+${s.e}=${s.a + s.e}\\,(^\\circ)$`, COL.x]]; },
  cases: s => { if (s.k !== 'par' || s.st < 4) return { groups: [] }; const on = Math.abs(M.swing(s.d, hump(s.st, 4))) < 1e-9; return { groups: [{ title: '$\\ell$ と $m$ の関係', items: [{ when: '平行', then: '同位角も錯角も等しい', on }, { when: '平行でない', then: '同位角も錯角も等しくない', on: !on }] }] }; },
  points: [
    '<b>対頂角</b>は、いつも等しい。',
    `${LM} ならば、<b>同位角</b>は等しく、<b>錯角</b>も等しい。逆に、同位角か錯角が等しければ ${LM}`,
    '三角形の内角の和は $180^\\circ$。外角は、それととなり合わない2つの内角の和に等しい。',
    '折れ線の角は、折れ目を通る平行線をひいて、錯角に分ける。'
  ],
  exercises: [
    { level: '基本', q: `平行な2直線 $\\ell,\\ m$ に直線 $n$ が交わっている。$\\ell$ と $n$ のつくる角の1つが $72^\\circ$ のとき、その角の同位角、錯角の大きさを求めなさい。また、同位角のとなりにある角の大きさを求めなさい。`, hint: '平行線では、同位角と錯角はそれぞれ等しい。となり合う角は、合わせて一直線になる。',
      a: `<p>${LM} だから、同位角も錯角も $72^\\circ$</p><p>同位角のとなりにある角は $180^\\circ-72^\\circ=108^\\circ$</p>`, show: { k: 'par', st: 3 } },
    { level: '基本', q: `$\\triangle${R('ABC')}$ で、$\{${AN(R('A'))}=48^\\circ}$、$\{${AN(R('B'))}=75^\\circ}$ である。$${AN(R('C'))}$ の大きさと、頂点 $${R('C')}$ の外角の大きさを求めなさい。`, hint: '外角は、となり合わない2つの内角の和。',
      a: `<p>$${AN(R('C'))}=180^\\circ-(48^\\circ+75^\\circ)=57^\\circ$</p><p>頂点 $${R('C')}$ の外角は $48^\\circ+75^\\circ=123^\\circ$</p>`, show: { k: 'tri', st: 5 } },
    { level: '標準', q: `平行な2直線 $\\ell,\\ m$ があり、$\\ell$ 上に点 $${R('A')}$ とその右に点 $${R('C')}$、$m$ 上に点 $${R('B')}$ とその右に点 $${R('D')}$ をとる。$\\ell$ と $m$ の間に点 $${R('P')}$ をとると、$\{${AN(R('CAP'))}=38^\\circ}$、$\{${AN(R('APB'))}=95^\\circ}$ になった。$${AN(R('DBP'))}$ の大きさを求めなさい。`, hint: `図をかいて、$${R('P')}$ を通り $\\ell$ に平行な直線をひく。`,
      a: `<p>$${R('P')}$ を通り $\\ell$ に平行な直線をひくと、$${AN(R('APB'))}$ は2つに分かれる。</p><p>錯角は等しいから、$\\ell$ の側の角は $38^\\circ$、$m$ の側の角は $${AN(R('DBP'))}$ と等しい。</p><p>$${AN(R('DBP'))}=95^\\circ-38^\\circ=57^\\circ$</p>`, show: { k: 'bend', st: 3 } },
    { level: '標準', q: `$${AN(R('A'))}=76^\\circ$ の $\\triangle${R('ABC')}$ で、$${AN(R('B'))}$ の二等分線と $${AN(R('C'))}$ の二等分線の交点を $${R('I')}$ とする。$${AN(R('BIC'))}$ の大きさを求めなさい。`, hint: `$${AN(R('B'))}$ と $${AN(R('C'))}$ は、1つずつは分からなくても、和なら分かる。`,
      a: `<p>$${AN(R('B'))}+${AN(R('C'))}=180^\\circ-76^\\circ=104^\\circ$</p><p>二等分した角の和は $${AN(R('IBC'))}+${AN(R('ICB'))}=\\dfrac{104^\\circ}{2}=52^\\circ$</p><p>$\\triangle${R('IBC')}$ の内角の和は $180^\\circ$ だから、$${AN(R('BIC'))}=180^\\circ-52^\\circ=128^\\circ$</p>` },
    { level: '発展', q: `平行な2直線 $\\ell,\\ m$ があり、$\\ell$ が上にある。$\\ell$ 上の点 $${R('A')}$ から、間の点 $${R('P')},\\ ${R('Q')}$ を通って $m$ 上の点 $${R('B')}$ まで、右下、左下、右下の順に進む折れ線をかく。$\\ell$ 上で $${R('A')}$ の右に点 $${R('C')}$、$m$ 上で $${R('B')}$ の左に点 $${R('D')}$ をとる。$\{${AN(R('CAP'))}=30^\\circ}$、$\{${AN(R('APQ'))}=75^\\circ}$、$\{${AN(R('PQB'))}=80^\\circ}$ のとき、$${AN(R('DBQ'))}$ の大きさを求めなさい。`, hint: `折れ目が2つあるので、$${R('P')}$ と $${R('Q')}$ のそれぞれを通る平行線をひく。`,
      a: `<p>$${R('P')}$ と $${R('Q')}$ を通り $\\ell$ に平行な直線を、それぞれひく。</p><p>$${AN(R('APQ'))}$ の上の部分は、錯角で $30^\\circ$。下の部分は $75^\\circ-30^\\circ=45^\\circ$</p><p>$${AN(R('PQB'))}$ の上の部分は、錯角で $45^\\circ$。下の部分は $80^\\circ-45^\\circ=35^\\circ$</p><p>$${AN(R('DBQ'))}$ は、この下の部分と錯角だから $35^\\circ$</p>` }
  ],
  thumb: { k: 'tri', st: 4 }
});
})();
