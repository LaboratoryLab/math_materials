(() => {
const { C, num, prog } = MA, M = MA.math['j2-equal-area'], R = t => `\\mathrm{${t}}`, T = t => `\\triangle${R(t)}`, PAR = '\\,/\\!/\\,';
const COL = { area: C.main, base: C.min, h: C.accent, par: C.gold, line: C.max, diff: C.sub, rest: '#d5dce6' };   // 動かす三角形／底辺／高さ／底辺に平行な直線／境界線／へった分とふえた分／動かない部分
const N = s => Math.ceil((s.st || 0) - 1e-6), put = (g, p, t, dx, dy, o = {}) => g.text(p[0], p[1], t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
/** 持ち手の輪（半径18px）の外に、点の名前を置く間 */
const HD = g => .38 + 19 / g.fs;
const B = { bold: true }, mid = (p, q, k = .5) => M.lerp(p, q, k), dirOf = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
/** 平行の印（＞）。d は向き */
const mark = (g, p, d, color = C.ink) => { const a = .42 * g.fs / g.kx, n = [-d[1], d[0]], e = s => [p[0] - d[0] * a * .6 + s * n[0] * a * .8, p[1] - d[1] * a * .6 + s * n[1] * a * .8]; g.poly([e(1), [p[0] + d[0] * a * .6, p[1] + d[1] * a * .6], e(-1)], { close: false, color, w: 2.6 }); };
/** 頂点 v から底辺をふくむ直線 pq への高さ。足が線分の外にあれば、底辺を破線でのばす */
const height = (g, p, q, v, o = {}) => { const { f, t, h } = M.foot(p, q, v); if (h * g.kx < 4) return; const e = t > 1 ? q : p, far = t > 1 ? p : q; if (t > 1 || t < 0) g.seg(e, f, { color: COL.base, w: 2.6, dash: true });
  const u = o.u ?? 1; g.seg(v, mid(v, f, u), { color: COL.h, w: o.w || 5, op: o.op, dash: o.dash }); if (u === 1 && !o.ghost && h * g.kx > 20) g.angle(f, o.to || far, v, { right: true, color: C.ink, w: 1.8, r: 21 }); };

/* ---------- 場面1：BC をとめて、A を l の上で動かす ---------- */
const drawTri = (g, s) => {
  const n = N(s), st = s.st, u = st - n + 1, a = n === 2 || n === 5 ? M.sweep(s.a, n === 2 ? u : Math.max(0, (u - .05) / .95)) : s.a, r = M.tri(a), { A, B: P, C: Q } = r, abc = [A, P, Q], F = g.fs / g.kx;
  g.seg([g.x0 - 1, 0], [g.x1 + 1, 0], { color: C.light, w: 2.4 }); mark(g, [7.6, 0], [1, 0], C.gray);
  g.seg([g.x0 - 1, M.H], [g.x1 + 1, M.H], { color: COL.par, w: 3.2 }); mark(g, [7.6, M.H], [1, 0], COL.par);
  // 通ったあと：左右のはしの三角形と、その高さ
  if (n === 2) for (const [x, k] of [[M.HI, prog(st, 2, .2, .3)], [M.LO, prog(st, 2, .64, .74)]]) if (k) { g.poly([[x, M.H], P, Q], { fill: COL.area, fop: .05 * k, color: COL.area, w: 1.8, op: .45 * k }); g.seg([x, M.H], [x, 0], { color: COL.h, w: 3.4, op: .5 * k }); }
  if (n < 3) g.poly(abc, { fill: COL.area, fop: .2, color: COL.area, w: 3 });
  else { g.poly(abc, { color: COL.area, w: 2, dash: true });
    const t = prog(st, 3, .2, .95), v = prog(st, 4, .15, .9), ps = n === 3 ? Object.entries(M.turn(a, t)).map(([k, p]) => ({ k, p })) : M.slide(a, v);
    for (const q of ps) g.poly(q.p, { fill: '#fff', fop: n === 3 ? .5 : 1, color: 'none' }).poly(q.p, { fill: COL.area, fop: q.k === 'top' ? .36 : .2, color: COL.area, w: q.out && v < 1 || n === 3 && q.k === 'top' && t < 1 ? 3.6 : 2.4 });
    if (n >= 4 && v === 1) { for (const x of [1, 2, 3]) g.seg([x, 0], [x, 3], { color: C.ink, w: 1.3, dash: true, op: .55 }); for (const y of [1, 2]) g.seg([0, y], [M.W, y], { color: C.ink, w: 1.3, dash: true, op: .55 }); g.rect(0, 0, M.W, 3, { color: COL.area, w: 3.4 }); } }
  if (n >= 1) g.seg(P, Q, { color: COL.base, w: 6.5, op: n === 1 ? prog(st, 1, 0, .3) : 1 });
  const hu = n === 1 ? prog(st, 1, .3, .85) : 1; if (n >= 1) height(g, P, Q, A, { u: hu, to: [a - 1, 0], dash: n > 2, w: n > 2 ? 2.6 : 5 });
  if (n >= 4 && prog(st, 4, .15, .9) === 1) { g.seg([0, 0], [0, 3], { color: COL.h, w: 5 }); put(g, [0, 1.5], '3', -.6, 0, { ...B, color: COL.h }); }
  if (n === 3) g.pt(...r.N, { r: 6, color: C.ink });
  // 文字。高さの 6 はいつも線の右。辺とぶつかる所だけ、辺の右へ出す
  put(g, [2, 0], '4', 0, .95, n ? { ...B, color: COL.base } : {});
  if (n >= 1 && hu === 1) { const y = n > 2 ? 4.1 : 1.6, gap = a < 0 ? -a * (1 - y / M.H) : (M.W - a) * (1 - y / M.H), push = gap > 0 && gap < 1.05 * F ? gap : 0; put(g, [a + push, y], '6', .6, 0, { ...B, color: COL.h }); }
  put(g, P, 'B', -.55, .95); put(g, Q, 'C', .55, .95); g.pt(...A, { r: 7.5 }); put(g, A, 'A', 0, -HD(g), B);
  g.text(g.x1, M.H, 'ℓ', { fixed: true, anchor: 'r', dx: -.25 * g.fs, dy: .9 * g.fs, color: COL.par, bold: true, size: 1.15 });
};

/* ---------- 場面2・3で同じ動き：底辺 pq をとめて、頂点を v0 から v1 へ ---------- */
/** 段階の番号：base 三角形をとり出す、h 高さ、par 平行線、go 動かす、end 仕上げ、diff へった分とふえた分 */
const K = { base: 1, h: 2, par: 3, go: 4, end: 5, diff: 6 };
const shift = (g, s, r) => {
  const n = N(s), st = s.st, go = prog(st, K.go, .08, .92), V = mid(r.v0, r.v1, go), hu = n === K.h ? prog(st, K.h, .1, .85) : 1, d = dirOf(r.v1, r.v0);
  if (n >= K.base && n < K.diff) { const k = n === 1 ? prog(st, 1, .35, .9) : 1; g.poly([r.p, V, r.q], { fill: '#fff', fop: k, color: 'none' }).poly([r.p, V, r.q], { fill: COL.area, fop: .28 * k, color: 'none' }); }
  if (n >= K.par) { const k = n === K.par ? prog(st, K.par, .05, .9) : 1, a = [r.v0[0] + d[0] * 1.3, r.v0[1] + d[1] * 1.3], b = [r.v1[0] - d[0] * .5, r.v1[1] - d[1] * .5]; g.seg(mid(r.v0, a, k), mid(r.v0, b, k), { color: COL.par, w: 3.2, op: n >= K.end ? .45 : 1 }); if (k === 1 && n < K.end) mark(g, mid(r.v0, r.v1, .62), [-d[0], -d[1]], COL.par); }
  if (n >= K.go) g.poly([r.p, r.v0, r.q], { close: false, color: COL.area, w: 2, dash: true });
  if (n >= K.base && n < K.diff) g.poly([r.p, V, r.q], { close: false, color: COL.area, w: 3 });
  if (n >= K.h && n < K.end) { if (n === K.go && go > .08) height(g, r.p, r.q, r.v0, { ghost: true, op: .35, w: 3.6 }); height(g, r.p, r.q, V, { u: hu }); }
  return { n, V, go };
};
const baseLine = (g, r, n, u) => { g.seg(r.p, mid(r.p, r.q, u), { color: COL.base, w: 6.5 }); if (n >= K.par && n < K.end) mark(g, mid(r.p, r.q, .3), dirOf(r.p, r.q), '#fff'); };
/** 重なりをのぞいた残り：へった分 − とふえた分 ＋。記号は三角形の中。細くて入らないときは、もとの境界線 PQ の外側（edge）に出す。両方とも細いときは、どちらも書かない */
const diff = (g, s, r, minus, plus) => { const k = prog(s.st, K.diff, .1, .6), x = [r.p, r.q, r.T]; g.poly(x, { fill: '#fff', fop: 1, color: 'none' }).poly(x, { fill: COL.area, fop: .28, color: 'none' }); const L = [['−', minus], ['＋', plus]].map(([t, p]) => ({ t, p, ...M.incircle(p), edge: p.edge })), fit = o => o.r * g.kx > (o.edge ? .7 : .42) * g.fs, show = k === 1 && L.every(o => o.edge || fit(o)); for (const { t, p, c, edge, r: q } of L) { g.poly(p, { fill: '#fff', fop: k, color: 'none' }).poly(p, { fill: COL.diff, fop: .38 * k, color: COL.diff, w: 3, op: k }); if (show && !fit({ edge, r: q })) g.side(p[0], p[1], t, { from: p[2], ...B, color: COL.diff, size: 1.35 }); else if (show) put(g, c, t, 0, 0, { ...B, color: COL.diff, size: 1.35 }); } };
const heightText = (g, s, r, V) => { const n = N(s); if (n < K.h || n >= K.end || n === K.h && prog(s.st, 2, .1, .85) < 1) return; const { f, h } = M.foot(r.p, r.q, V); if (h * g.kx < 2.6 * g.fs) return; const go = prog(s.st, K.go, .08, .92), up = go === 1 && r.up1 || r.up; if (go > 0 && go < 1) return; put(g, mid(V, f), '高さ', up[0], up[1], { ...B, color: COL.h }); };

const drawQuad = (g, s) => {
  const r = { ...M.quad(s.d), up: [.1, -.95], up1: [.35, .95] }, { A, B: P, C: Q, D, E } = r, n0 = N(s);
  g.seg(Q, [g.x1 + 1, 0], { color: C.gray, w: 2, dash: true });
  if (n0 < 1) g.poly([A, P, Q, D], { fill: COL.rest, fop: 1, color: 'none' }); else g.poly([A, P, Q], { fill: COL.rest, fop: 1, color: 'none' }).poly([A, Q, D], { fill: COL.rest, fop: n0 === 1 ? 1 : 0, color: 'none' });
  const { n, V } = shift(g, s, r), end = prog(s.st, K.end, .1, .8);
  if (n === K.diff) { diff(g, s, r, [A, D, r.T], [Q, E, r.T]); }
  if (n < 1) g.poly([A, P, Q, D], { color: C.ink, w: 3 }); else g.poly([A, P, Q], { close: false, color: C.ink, w: 3 });
  if (n >= 1) baseLine(g, r, n, n === 1 ? prog(s.st, 1, 0, .35) : 1);
  if (n >= K.end) { g.poly([P, E], { close: false, color: C.ink, w: 3 + 1.6 * end }); g.poly([P, A, E], { close: false, color: C.ink, w: 3 + 1.6 * end }); }
  heightText(g, s, r, V);
  put(g, A, 'A', -.2, -.85, B); put(g, P, 'B', -.55, .9, B); put(g, Q, 'C', -.45, .95, B); g.pt(...D, { r: n && n < K.end ? 7.5 : 5.5 }); put(g, D, 'D', HD(g), -.35, B);
  if (n >= K.go) { g.pt(...V, { r: 7.5 }); if (s.st >= K.go) put(g, E, 'E', .75, 1, B); }
};

const drawLand = (g, s) => {
  const r0 = M.land(s.q), r = { ...r0, up: [0, -.95] }, { P, Q, R: O, S, side } = r, { w, h } = M.L, n0 = N(s), go0 = prog(s.st, K.go, .08, .92), V = mid(Q, S, r.flat ? 0 : go0), done = n0 > K.go || go0 === 1;
  g.rect(0, 0, w, h, { fill: '#fff', fop: 1, color: 'none' }); g.poly(done ? [[0, h], P, S, [0, 0]] : [[0, h], P, V, O, [0, 0]], { fill: COL.rest, fop: 1, color: 'none' });
  if (!r.flat) { const { n } = shift(g, s, r); if (n === K.diff) { const up = Object.assign([P, Q, r.T], { edge: true }), low = [O, S, r.T]; diff(g, s, r, side > 0 ? up : low, side > 0 ? low : up); } }
  g.rect(0, 0, w, h, { color: C.ink, w: 3 });
  if (n0 >= 1 && !r.flat) baseLine(g, r, n0, n0 === 1 ? prog(s.st, 1, 0, .35) : 1);
  if (n0 >= K.go && !r.flat) g.poly([P, Q, O], { close: false, color: COL.line, w: 2.4, dash: true });
  g.poly(done && !r.flat ? [P, S] : [P, V, O], { close: false, color: COL.line, w: 5.5 });
  if (!r.flat) heightText(g, s, r, V);
  put(g, [1.1, h - 1], 'ア', 0, 0, { ...B, size: 1.35 }); put(g, [9, h - 1], 'イ', 0, 0, { ...B, size: 1.35 });
  put(g, P, 'P', 0, -.9, B); put(g, O, 'R', r.flat ? 0 : -side * .35, .95, B); g.pt(...P, { r: 5.5 }); g.pt(...O, { r: 5.5 }); g.pt(...Q, { r: 7.5 }); put(g, Q, 'Q', side < 0 ? -HD(g) : HD(g), side < 0 ? -.35 : .35, B);
  if (n0 >= K.go && !r.flat) { g.pt(...V, { r: 7.5 }); if (go0 === 1) put(g, S, 'S', side * .45, 1.05, B); }
};

const TEXT = {
  tri: s => { const e = MA.round(s.a / 2, 2); return [
    `$\\ell$ は $${R('BC')}$ に平行。$${R('A')}$ が $\\ell$ の上を動くと、$${T('ABC')}$ の面積は変わるか。`,
    `底辺を $${R('BC')}$ とみる。高さは、$${R('A')}$ から直線 $${R('BC')}$ までの長さ。`,
    `$${R('A')}$ を $\\ell$ の上で動かす。平行な直線の間の長さはどこも同じだから、底辺も高さも変わらない。`,
    `切って確かめる。高さの半分で切り、上の三角形を $${R('AC')}$ の真ん中で $180^\\circ$ 回すと、平行四辺形。`,
    e === 0 ? `はみ出た部分はなく、もう長方形になっている。$1$ cm のますが $12$ 個分。` : `$${R('BC')}$ の真上からはみ出た部分を切って、平行移動すると長方形。$1$ cm のますが $12$ 個分。`,
    `$${R('A')}$ を動かすと切り方は変わるが、できる長方形はいつも同じ。面積はいつも $12$ cm²。`]; },
  quad: () => [
    `$${R('BC')}$ を $${R('C')}$ の方へのばした。この直線の上に $${R('E')}$ をとって、四角形を、面積の等しい三角形に直したい。`,
    `対角線 $${R('AC')}$ で2つに分ける。灰色の $${T('ABC')}$ はそのままにして、青の $${T('ACD')}$ だけ形を変える。`,
    `青の三角形の底辺を $${R('AC')}$ とみる。高さは、$${R('D')}$ から $${R('AC')}$ までの長さ。`,
    `$${R('D')}$ を通り、$${R('AC')}$ に平行な直線をひく。頂点がこの直線の上にあれば、高さは変わらない。`,
    `$${R('D')}$ をこの直線にそって、$${R('BC')}$ の延長の上まで動かす。底辺も高さも同じだから、$${T('ACD')}=${T('ACE')}$`,
    `$${R('B, C, E')}$ は一直線の上にあるから、全体は三角形になった。<br>四角形 $${R('ABCD')}=${T('ABE')}$`,
    `もとの図と重なる部分をのぞいて比べる。へった分（−）と、ふえた分（＋）の面積は等しい。`],
  land: s => { const r = M.land(s.q); return r.flat ? [
    `折れた境界線 $${R('PQR')}$ を、$${R('P')}$ を通るまっすぐな境界線に直したい。`, ...Array(6).fill(`いまは $${R('Q')}$ が線分 $${R('PR')}$ の上にあり、境界線ははじめからまっすぐ。$${R('Q')}$ を左右に動かすと折れる。`)] : [
    `折れた境界線 $${R('PQR')}$ を、$${R('P')}$ を通るまっすぐな境界線に直したい。`,
    `$${R('P')}$ と $${R('R')}$ を結ぶ。青の $${T('PQR')}$ は、いま${r.side > 0 ? 'ア' : 'イ'}の土地に入っている。この三角形の形を変える。`,
    `青の三角形の底辺を $${R('PR')}$ とみる。高さは、$${R('Q')}$ から $${R('PR')}$ までの長さ。`,
    `$${R('Q')}$ を通り、$${R('PR')}$ に平行な直線をひく。頂点がこの直線の上にあれば、高さは変わらない。`,
    `$${R('Q')}$ をこの直線にそって、土地の辺の上まで動かす。底辺も高さも同じだから、$${T('PQR')}=${T('PSR')}$`,
    `$${R('SR')}$ は土地の辺の上にあるから、境界線は線分 $${R('PS')}$ だけになった。アもイも、面積はもとのまま。`,
    `アの土地の、へった分（−）とふえた分（＋）。2つの面積は等しい。`]; }
};
const VIEW = { tri: { x: [-2.75, 7.95], y: [-1.05, 7.05] }, quad: { x: [-.75, 9.85], y: [-1.85, 6.75] }, land: { x: [-.2, 10.2], y: [-1.05, 8.3] } };
const PROB = {
  tri: `$${R('BC')}=4$ cm の $${T('ABC')}$ の頂点 $${R('A')}$ が、$${R('BC')}$ に平行で $6$ cm はなれた直線 $\\ell$ の上を動く。面積は変わるか。理由も説明しなさい。`,
  quad: `辺 $${R('BC')}$ を $${R('C')}$ の方へのばした直線上に点 $${R('E')}$ をとり、四角形 $${R('ABCD')}$ と面積の等しい $${T('ABE')}$ をかきなさい。`,
  land: `長方形の土地を、折れ線 $${R('PQR')}$ でアとイに分けた。どちらの面積も変えないで、境界線を、$${R('P')}$ を通る1本の線分に直しなさい。`
};
const RO = {
  tri: (s, n) => n < 1 ? [] : [[`底辺 $${R('BC')}$`, '$4$ cm', COL.base], ['高さ', '$6$ cm', COL.h], ...(n < 2 ? [] : [['面積', '$\\dfrac12\\times4\\times6=12$ cm²', COL.area]])],
  quad: (s, n) => n < K.go ? [] : [[`四角形 $${R('ABCD')}$`, `$${T('ABC')}+${T('ACD')}$`, COL.area], ...(n < K.end ? [] : [[`$${T('ABE')}$`, `$${T('ABC')}+${T('ACE')}$`, COL.area]])],
  land: (s, n) => { const r = M.land(s.q), o = r.side > 0 ? '+' : '-'; return n < K.go || r.flat ? [] : [['もとのア', `（$${R('PR')}$ の左側）$${o}\\,${T('PQR')}$`, COL.area], ...(n < K.end ? [] : [['直したア', `（$${R('PR')}$ の左側）$${o}\\,${T('PSR')}$`, COL.area]])]; }
};

MA.define({
  id: 'j2-equal-area', subject: 'J2', unit: '三角形と四角形',
  title: '平行線と面積（等積変形）',
  lead: '頂点を底辺に平行な直線の上で動かしても、面積は変わらない。四角形を三角形に、折れた境界線をまっすぐに直せる。',
  problem: s => PROB[s.k],
  vary: s => ({ tri: `$x$（$${R('B')}$ の真上から $${R('A')}$ まで、右へ何 cm か）`, quad: `$x$（$${R('B')}$ の真上から $${R('D')}$ まで、右へ何 cm か）`, land: `$x$（左の辺から折れ目 $${R('Q')}$ までの長さ）` })[s.k],
  params: [
    { key: 'k', type: 'choice', pick: true, label: '問い', init: 'tri', options: [['tri', '頂点を動かす'], ['quad', '四角形→三角形'], ['land', '境界線をまっすぐに']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => (s.k === 'tri' ? [0, 1800, 6400, 3000, 2600, 7000] : [0, 1800, 1600, 1600, 3800, 1400, 1800])[n], steps: s => TEXT[s.k](s) },
    { key: 'a', label: '$x$', name: 'Aの位置', min: M.LO, max: M.HI, step: .1, init: 3, marks: [-2, 0, 4, 7], show: v => num(v, 1), when: s => s.k === 'tri' },
    { key: 'd', label: '$x$', name: 'Dの位置', min: 5, max: 7.5, step: .1, init: 6.5, marks: [5, 6, 7], show: v => num(v, 1), when: s => s.k === 'quad' },
    { key: 'q', label: '$x$', name: 'Qの位置', min: 1.5, max: 8.5, step: .5, init: 7.5, marks: [2, [4, '4（まっすぐ）'], 6, 8], show: v => num(v, 1), when: s => s.k === 'land' }
  ],
  plots: [{ ratio: .82, view: s => ({ ...VIEW[s.k], equal: true, pad: [6, 6, 6, 6] }), draw: (g, s) => ({ tri: drawTri, quad: drawQuad, land: drawLand })[s.k](g, s),
    handles: s => s.k === 'tri' ? [{ x: s.a, y: M.H, name: '点A', move: x => ({ a: x }) }] : s.k === 'quad' ? [{ x: s.d, y: 4.5, name: '点D', move: x => ({ d: x }) }] : [{ x: s.q, y: M.land(s.q).Q[1], name: '点Q', move: x => ({ q: x }) }] }],
  readout: s => RO[s.k](s, N(s)),
  points: [
    '頂点を、底辺に<b>平行な直線</b>の上で動かしても、底辺と高さが変わらないから、面積は変わらない。',
    `$${R('AD')}${PAR}${R('BC')}$ のとき $${T('ABC')}=${T('DBC')}$。形やまわりの長さは変わってもよい。`,
    `四角形を三角形に：対角線をひき、残りの頂点を<b>対角線に平行</b>に、辺の延長まで動かす。`,
    '折れた境界線：両はしを結び、折れ目を<b>その線に平行</b>に、土地の辺の上まで動かす。'
  ],
  thumb: { k: 'quad', st: 4 },
  exercises: [
    { level: '基本', q: `$${R('BC')}=7$ cm、高さが $6$ cm の $${T('ABC')}$ がある。$${R('A')}$ を通り $${R('BC')}$ に平行な直線の上に、$${R('AP')}=10$ cm となる点 $${R('P')}$ をとる。$${T('PBC')}$ の面積を求めなさい。`, hint: `$${R('P')}$ から直線 $${R('BC')}$ までの長さは何 cm か。`,
      a: `<p>$${R('AP')}${PAR}${R('BC')}$ だから、$${T('PBC')}$ の高さも $6$ cm。底辺 $${R('BC')}$ は同じ。</p><p>$\\dfrac12\\times7\\times6=21$。答え：$21$ cm²（$${R('AP')}$ の長さは使わない）</p>` },
    { level: '基本', q: `$${R('AD')}${PAR}${R('BC')}$ の台形 $${R('ABCD')}$ で、対角線の交点を $${R('O')}$ とする。$${T('ABC')}=20$ cm²、$${T('OBC')}=12$ cm² のとき、$${T('DOC')}$ の面積を求めなさい。`, hint: `$${T('ABC')}$ と $${T('DBC')}$ は、底辺がどちらも $${R('BC')}$。`,
      a: `<p>$${R('AD')}${PAR}${R('BC')}$ だから $${T('DBC')}=${T('ABC')}=20$ cm²</p><p>重なっている $${T('OBC')}$ をひいて $${T('DOC')}=20-12=8$。答え：$8$ cm²</p>` },
    { level: '標準', q: `4点 $${R('O')}(0,\\ 0),\\ ${R('A')}(2,\\ 6),\\ ${R('B')}(7,\\ 3),\\ ${R('C')}(4,\\ 0)$ がある。$x$ 軸の $4$ より右の部分に点 $${R('E')}$ をとり、$${T('OAE')}$ の面積を四角形 $${R('OABC')}$ の面積と等しくしたい。$${R('E')}$ の座標を求めなさい。`, hint: `対角線 $${R('AC')}$ に平行で、$${R('B')}$ を通る直線の式を求める。`,
      a: `<p>四角形を対角線 $${R('AC')}$ で分け、$${R('B')}$ を $${R('AC')}$ に平行に $x$ 軸まで動かす。</p><p>直線 $${R('AC')}$ の傾きは $\\dfrac{0-6}{4-2}=-3$。$${R('B')}$ を通る直線は $y=-3x+24$。</p><p>$y=0$ のとき $x=8$。答え：$${R('E')}(8,\\ 0)$</p>` },
    { level: '標準', q: `たて $8$ cm、横 $12$ cm の長方形 $${R('ABCD')}$ がある<span style="white-space:nowrap">（$${R('AB')}=8$ cm）</span>。辺 $${R('AD')}$ 上に $${R('AP')}=8$ cm の点 $${R('P')}$、辺 $${R('BC')}$ 上に $${R('BR')}=4$ cm の点 $${R('R')}$ がある。点 $${R('Q')}$ は長方形の内部にあり、辺 $${R('AB')}$ から $9$ cm、辺 $${R('BC')}$ から $4$ cm はなれている。折れ線 $${R('PQR')}$ の左側の面積を変えないで、境界線を線分 $${R('PS')}$ に直す。$${R('S')}$ を辺 $${R('BC')}$ 上にとるとき、$${R('BS')}$ の長さを求めなさい。`, hint: `$${R('Q')}$ を通り、$${R('PR')}$ に平行な直線をひく。$${R('PR')}$ は、下へ $8$ cm 進むと左へ何 cm 進むか。`,
      a: `<p>$${R('Q')}$ を通り $${R('PR')}$ に平行な直線と、辺 $${R('BC')}$ の交点が $${R('S')}$。</p><p>$${R('PR')}$ は、下へ $8$ cm で左へ $4$ cm 進む。$${R('Q')}$ から下へ $4$ cm では、左へ $2$ cm。よって $${R('BS')}=9-2=7$。答え：$7$ cm</p><p>確かめ：もとの左側は $\\dfrac12\\times(8+9)\\times4+\\dfrac12\\times(9+4)\\times4=60$、直した台形は $\\dfrac12\\times(8+7)\\times8=60$</p>` },
    { level: '発展', q: `$${T('ABC')}$ の辺 $${R('BC')}$ の真ん中の点を $${R('M')}$ とし、線分 $${R('MC')}$ 上に点 $${R('P')}$ をとる（$${R('M')},\\ ${R('C')}$ とは重ならない）。$${R('P')}$ を通り、$${T('ABC')}$ の面積を2等分する直線のひき方を説明しなさい。`, hint: `線分 $${R('AM')}$ をひくと、面積は2等分される。折れ目や頂点を動かすとき、どの線に平行に動かせばよいか。`,
      a: `<p>$${R('M')}$ を通り $${R('AP')}$ に平行な直線をひき、辺 $${R('AB')}$ との交点を $${R('Q')}$ とする。直線 $${R('PQ')}$ が求める直線。</p><p>理由：$${R('QM')}${PAR}${R('AP')}$ だから $${T('QMP')}=${T('QMA')}$</p><p>$${T('QBP')}=${T('QBM')}+${T('QMP')}=${T('QBM')}+${T('QMA')}=${T('ABM')}$ で、これは $${T('ABC')}$ の半分。</p>` }
  ]
});
})();
