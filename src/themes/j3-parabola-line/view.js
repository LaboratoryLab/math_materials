(() => {
const { C, num, prog, poly, frac, clamp } = MA, M = MA.math['j3-parabola-line'], R = t => `\\mathrm{${t}}`, T = t => `\\triangle${R(t)}`;
const COL = { tri: C.main, pab: C.max, base: C.min, h: C.accent, par: C.gold, move: C.sub, curve: '#475569' };   // △OAB／△PAB／底辺／高さ／平行な直線／傾きの「右へ・上へ」／放物線
const N = s => Math.ceil((s.st || 0) - 1e-6), B = { bold: true }, xOf = s => s['x' + s.f], col = (c, t) => `\\textcolor{${c}}{${t}}`;
const put = (g, p, t, dx, dy, o = {}) => g.text(p[0], p[1], t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
const pr = p => `(${num(p[0])},\\ ${num(p[1])})`, LN = r => poly([r.m, r.n], 'x', frac), PAR = r => poly([r.m, 0], 'x', frac), FX = r => poly([r.a, 0, 0], 'x', frac);

/* ---------- 部品 ---------- */
/** 持ち手の輪（半径18px）の外に文字を置くときの、点からの間（文字の大きさを1とする） */
const far = g => 19 / g.fs + .6;
/** 平行の印（＞）。d は図の座標での向き */
const mark = (g, p, m, color, k = 1) => { const l = Math.hypot(1, m), d = [1 / l, m / l], a = .42 * k * g.fs / g.kx, e = s => [p[0] - d[0] * a * .6 - s * d[1] * a * .8, p[1] - d[1] * a * .6 + s * d[0] * a * .8]; g.poly([e(1), [p[0] + d[0] * a * .6, p[1] + d[1] * a * .6], e(-1)], { close: false, color, w: 2.6 * k }); };
/** 頂点 v から直線 AB への高さ。足が線分 AB の外なら、底辺を破線でのばす。u：かき進み */
const height = (g, r, v, o = {}) => { const { f, t, h } = M.foot(r, v), u = o.u ?? 1; if (h * g.kx < 3) return; if (t > 1 + 1e-9 || t < -1e-9) g.seg(t > 1 ? r.B : r.A, f, { color: COL.base, w: 2.6, dash: true });
  g.seg(v, M.lerp(v, f, u), { color: o.ghost ? '#e7a3bf' : COL.h, w: o.w || 5 }); if (u === 1 && h * g.kx > 20) g.angle(f, t > .5 ? r.A : r.B, v, { right: true, color: C.ink, w: 1.8, r: 20 }); };
/** x 軸の目もり。放物線と反対の側に数字を書く */
const tickX = (g, r, v, o = {}) => { const k = 5 * g.u / g.ky; g.seg([v, k], [v, -k], { color: C.ink, w: 1.6 }); put(g, [v, 0], num(v), 0, .85 * Math.sign(r.a), { ...B, ...o }); };
const scene = (g, r) => { g.axes({ x: 'x', y: 'y', xticks: false, yticks: false, origin: false }); g.fn(x => r.a * x * x, { color: COL.curve, w: 3 }); };
/** 点の名前。A, B は三角形の外、O は △OAB と平行線のどちらにも乗らない側 */
const AT = [{ A: [-.75, .35], B: [.75, .25] }, { A: [-.8, .2], B: [.7, .5] }, { A: [.7, .8], B: [.75, -.35] }];
const names = (g, s, r, full) => { const q = AT[s.f]; for (const k of ['A', 'B']) { const [dx, dy] = q[k]; g.pt(...r[k], { r: 6.5 }); put(g, r[k], full ? `${k}(${num(r[k][0])}, ${num(r[k][1])})` : k, dx * (full ? .7 : 1), dy, { ...B, anchor: full ? dx < 0 ? 'r' : 'l' : 'm' }); }
  const sd = Math.sign(r.a); put(g, [0, 0], 'O', .6 * sd * Math.sign(r.m), .8 * sd, B); g.pt(0, 0, { r: 5.5 }); };

/* ---------- 問い1：y 軸で2つに分ける ---------- */
const UP = [[1, -1], [1, 1], [-1, -1]]; // 高さの数字を、A の側・B の側で、線の上（1）・下（-1）のどちらに書くか
const drawArea = (g, s) => {
  const r = M.info(s.f), n = N(s), st = s.st, { A, B: P, C: K, O } = r, sd = Math.sign(r.a), up = UP[s.f]; scene(g, r);
  const v = n === 7 ? prog(st, 7, .1, .8) : 0, q = M.drop(r, v), lit = n === 6 ? [prog(st, 6, .05, .4), prog(st, 6, .55, .9)] : [0, 0].fill(n > 6 ? 1 : 0), fo = k => .16 + .2 * k;
  if (n < 4) g.poly([O, A, P], { fill: COL.tri, fop: .16, color: COL.tri, w: 3 });
  else { if (n === 7) g.poly([O, A, P], { color: COL.tri, w: 2, dash: true });
    [[q.A, lit[0]], [q.B, lit[1]]].forEach(([p, k]) => g.poly([O, p, K], { fill: '#fff', fop: n === 7 ? .5 : .01, color: 'none' }).poly([O, p, K], { fill: COL.tri, fop: fo(k), color: COL.tri, w: 3 })); }
  // x 座標から y 座標へ
  const full = n >= 1 && n <= 3 && !(n === 1 && prog(st, 1, .8, .9) < 1);
  if (n === 1) [A, P].forEach((p, i) => { const k = prog(st, 1, .05 + .35 * i, .4 + .4 * i); if (k) g.seg([p[0], 0], [p[0], p[1] * k], { color: C.ink, w: 2.4, dash: true }); });
  // 傾き：右へ・上へ（下へ）。段階3は A から y 軸まで
  if (n === 2 || n === 3) { const E = n === 2 ? P : K, k = [0, E[1] ? .5 : 0].map((a, i) => prog(st, n, .05 + .42 * i, .45 + .45 * i)), W = [E[0], A[1]], o = { color: COL.move, w: 4 };
    g.seg(A, P, { color: C.ink, w: n === 2 ? 3.6 : 3 }); if (k[0] > .03) g.arrow(A, M.lerp(A, W, k[0]), o); if (k[1] > .03) g.arrow(W, M.lerp(W, E, k[1]), o);
    if (k[0] === 1) g.side(A, W, num(E[0] - A[0]), { from: s.f === 0 && n === 3 ? O : E, ...B, color: COL.move, at: n === 2 ? .66 : [.58, .5, .8][s.f] }); if (k[1] === 1) g.side(W, E, num(Math.abs(E[1] - A[1])), { from: A, ...B, color: COL.move }); }
  if (n === 3 && prog(st, 3, .9, 1) || n > 3) { g.pt(...K, { r: 6.5, color: n > 3 ? COL.base : C.ink }); const left = s.f === 0 && n === 3 || s.f === 2; put(g, K, 'C', n === 3 ? (left ? -.75 : .8) : s.f === 1 ? .65 : -.65, -.75 * sd * (n === 3 ? 1 : 1), { ...B, color: n > 3 ? COL.base : C.ink }); }
  // 底辺 OC
  if (n >= 4) { const k = n === 4 ? prog(st, 4, .1, .7) : 1; g.seg(O, M.lerp(O, K, k), { color: COL.base, w: 7 }); if (k === 1) put(g, M.lerp(O, K, .5), num(r.base), n === 7 || s.f !== 1 ? .6 : -.6, 0, { ...B, color: COL.base }); }
  // 高さ：x 軸の上の長さを、A, B の所まで平行に動かす
  if (n >= 5) { const k = n === 5 ? prog(st, 5, .35, .95) : 1 - v, a = n === 5 ? prog(st, 5, 0, .3) : 1; [[A, r.ha, up[0]], [P, r.hb, up[1]]].forEach(([p, h, e]) => { const y = p[1] * k; g.seg([0, y], [p[0] * a, y], { color: COL.h, w: 5 }); if (n < 7 && k === 1) { put(g, [p[0] / 2, y], num(h), 0, -.75 * e, { ...B, color: COL.h }); const c = .34 * g.fs / g.kx, sx = Math.sign(p[0]) * c, sy = (Math.abs(y) < r.base ? sd : -sd) * c; g.poly([[sx, y], [sx, y + sy], [0, y + sy]], { close: false, color: C.ink, w: 1.8 }); } });
    if (n === 7 && v === 1) put(g, [(r.p + r.q) / 2, 0], num(r.ha + r.hb), 0, 1.75 * sd, { ...B, color: COL.h, size: 1.15 }); }
  if (n < 2 || n >= 5) for (const x of [r.p, r.q]) tickX(g, r, x, n >= 5 ? { color: '#475569', bold: false } : {});
  if (n === 7 && v > .3) { const q2 = M.drop(r, v); names(g, s, r, false); g.pt(...q2.A, { r: 5, color: COL.tri }).pt(...q2.B, { r: 5, color: COL.tri }); } else names(g, s, r, full);
};

/* ---------- 問い2：AB に平行な直線 ---------- */
const drawEq = (g, s) => {
  const r = M.info(s.f), n = N(s), st = s.st, x = xOf(s), P = [x, M.y(s.f, x)], { A, B: D, O, Q, m } = r, sd = Math.sign(r.a), go = n === 4 ? prog(st, 4, .15, .9) : n > 4 ? 1 : 0, V = M.lerp(O, Q, go), nv = [m * sd / Math.hypot(1, m), -sd / Math.hypot(1, m)]; // nv：AB から遠ざかる向き
  const old = n === 4 ? 1 - prog(st, 4, 0, .12) : n < 4 || n === 6 ? 1 : 0, hp = n === 2 ? [prog(st, 2, .05, .45), prog(st, 2, .5, .9)] : [1, 1];
  scene(g, r);
  if (n === 6) { const lo = Math.min(0, Q[0]), hi = Math.max(0, Q[0]); g.fn(t => r.a * t * t, { from: lo, to: hi, color: COL.pab, w: 7 }); }
  if (n >= 3) { const k = n === 3 ? prog(st, 3, .05, .9) : 1, L = (g.x1 - g.x0) * k; g.seg([-L, -L * m], [L, L * m], { color: COL.par, w: 3.2 }); }
  // △OAB。段階4で、頂点が平行線の上を O から動く
  if (n < 4 || n === 6) g.poly([O, A, D], { fill: COL.tri, fop: n === 6 ? .07 : .13, color: COL.tri, w: n === 6 ? 2 : 2.6, dash: n === 6 });
  else { g.poly([O, A, D], { color: COL.tri, w: 2, dash: true, op: .8 }).poly([V, A, D], { fill: COL.tri, fop: .22, color: COL.tri, w: 3 }); }
  if (old > 0) g.poly([P, A, D], { fill: COL.pab, fop: .18 * old, color: COL.pab, w: 3.2, op: old });
  if (n >= 4) height(g, r, O, { ghost: true, w: 4 });
  const bu = n === 1 ? prog(st, 1, .1, .8) : 1; if (n >= 1) g.seg(A, M.lerp(A, D, bu), { color: COL.base, w: 7 });
  if (n >= 3 && (n > 3 || prog(st, 3, .9, 1) === 1)) { mark(g, M.lerp(A, D, .36), m, COL.base, 1.45); const z = MARK[s.f]; mark(g, [z, z * m], m, COL.par); }
  if (n >= 2) { if (n < 4 && hp[0] > 0) height(g, r, O, { u: hp[0] }); if (n >= 4 && n < 6 && go > 0) height(g, r, V); if (old === 1 && hp[1] > 0 && n !== 4) height(g, r, P, { u: hp[1] }); }
  if (n >= 3 && prog(st, n, .9, 1) === 1) { const z = LINE[s.f]; put(g, [z[0], z[0] * m], `y=${TXT[s.f]}`, z[1], z[2], { ...B, color: COL.par }); }
  if (n === 5) { const k = prog(st, 5, .1, .8); g.seg(Q, [Q[0], Q[1] * (1 - k)], { color: C.ink, w: 2.2, dash: true }).seg(Q, [Q[0] * (1 - k), Q[1]], { color: C.ink, w: 2.2, dash: true }); if (k === 1) { tickX(g, r, Q[0]); put(g, [0, Q[1]], num(Q[1]), -.6 * Math.sign(Q[0]), s.f === 1 ? -.65 : 0, B); } }
  names(g, s, r, false); if (n === 6) g.pt(...Q, { r: 6.5, color: COL.tri }).pt(...O, { r: 6.5, color: COL.tri });
  if (old === 1 && n !== 4) { g.pt(...P, { r: 8, color: COL.pab }); const [q, x0, y0] = turn(g, r, P, nv, spot(s.f, P, nv)), k = q === P && n !== 5 ? Math.max(1, far(g) / Math.hypot(x0, y0)) : 1, w = q === P ? 0 : Math.sqrt(Math.max(0, far(g) ** 2 - (Math.abs(y0) + Math.abs(P[1]) * g.ky / g.fs) ** 2)), dx = q === P ? x0 * k : Math.sign(x0) * Math.max(Math.abs(x0), w), dy = y0 * k; put(g, q, 'P', dx, dy, { ...B, color: COL.pab}); }
  if (n === 4 && go > 0 || n === 5) { g.pt(...V, { r: 8, color: COL.tri }); if (go === 1) put(g, Q, 'P', nv[0] * 1.05, -nv[1] * 1.05, { ...B, color: COL.tri }); }
};
/** 点 P の名前を置く所 [もとの点, 右へ, 下へ]。放物線の外側で、O の近くでは x 軸の外側。O の文字・平行線・A, B の文字をよける */
const spot = (f, P, nv) => { const x = P[0], out = nv[0] * x > 0, near = Math.abs(x) < 1.2 || f !== 2 && Math.abs(P[1]) < .9;   // out：AB から遠ざかる向きに、x も進んでいる側
  if (f === 2 && x >= 0) return x < .7 ? [[x, 0], .8, -1.65] : x < 1.9 ? [P, 1.1, .1] : [P, .8, -.65];
  if (near) return f === 2 ? [[x, 0], -1.15, -.65] : [[x, 0], out ? 1.15 * Math.sign(nv[0]) : -1.4 * Math.sign(nv[0]), .68];
  return out ? [P, nv[0] * .95, -nv[1] * .95] : [P, -.85 * Math.sign(nv[0]), .7]; };
/** P の名前が平行な直線に重なるとき：直線に近ければ直線をこえた所へ、少しはなれていれば A, B の方へ向きをかえる */
const turn = (g, r, P, nv, [q, x, y]) => {
  const d = (P[0] * nv[0] + P[1] * nv[1]) * -g.kx, h = far(g) * g.fs, e = .5 * g.fs + 5; if (q !== P || d <= 0 || Math.abs(x * nv[0] - y * nv[1]) < .9) return [q, x, y];
  if (d < h - e) return [q, x, y]; if (d < h - e + .6 * g.fs) { const k = (d + e) / g.fs; return [q, nv[0] * k, -nv[1] * k]; }
  const k = clamp((d - h) / (2 * e), 0, 1), l = Math.hypot(1, r.m), c = Math.sign(P[0] * nv[0]) * Math.sign(nv[0]) / l, v = [nv[0] * (.25 + .75 * k) + c * (1 - k), nv[1] * (.25 + .75 * k) + c * r.m * (1 - k)]; return [q, v[0], -v[1]]; };
/** 平行線の印の x、式の文字（x の位置と、ずらす向き）、図の中の式 */
const MARK = [5.3, -3.2, -3.6], LINE = [[6.4, .5, 1], [-4.6, -.75, 1.35], [-5.5, -.1, -1]], TXT = ['x', '-x', '\\frac{1}{2}x'];

/* ---------- 段階の説明 ---------- */
const dir = v => v > 0 ? 'ふえる' : 'へる', BR = '<br>';
const TEXT = {
  area: s => { const r = M.info(s.f), e = r.m * r.ha; return [
    `どの辺もななめ。底辺と高さを、どこにとればよいか。`,
    `$x$ 座標を $y=${FX(r)}$ に代入して、$y$ 座標を求める。${BR}$${R('A')}${pr(r.A)}$、$${R('B')}${pr(r.B)}$`,
    `$${R('A')}$ から $${R('B')}$ へ、右へ $${num(r.dx)}$ 進むと $${num(Math.abs(r.dy))}$ ${dir(r.dy)}。${BR}直線 $${R('AB')}$ の傾きは $${col(COL.move, r.dy < 0 ? `\\frac{-${num(-r.dy)}}{${num(r.dx)}}=${frac(r.m)}` : `\\frac{${num(r.dy)}}{${num(r.dx)}}=${frac(r.m)}`)}$`,
    `$${R('A')}$ から $y$ 軸まで、右へ $${num(r.ha)}$ 進むと $${num(Math.abs(e))}$ ${dir(e)}。切片は $${num(r.A[1])}${e < 0 ? '-' : '+'}${num(Math.abs(e))}=${num(r.n)}$。${BR}直線は $y=${LN(r)}$`,
    `$y$ 軸で2つの三角形に分ける。どちらも $${col(COL.base, R('OC'))}$ を底辺とみることができる。`,
    `高さは、$${R('A, B')}$ から $y$ 軸までの長さ。$x$ 座標の<b>絶対値</b>だから、$${col(COL.h, num(r.ha))}$ と $${col(COL.h, num(r.hb))}$`,
    `2つの三角形の面積をたす。${BR}$${T('OAB')}=${T('OAC')}+${T('OBC')}=${num(r.left)}+${num(r.right)}=${num(r.area)}$`,
    `$${R('A, B')}$ を $y$ 軸に平行に動かす。底辺 $${R('OC')}$ も高さも同じだから、面積は同じ。${BR}$\\frac12\\times${num(r.ha + r.hb)}\\times${num(r.base)}=${num(r.area)}$`]; },
  eq: s => { const r = M.info(s.f), c = M.cmp(s.f, xOf(s)); return [
    `$${R('P')}$ を動かすと、$${T('PAB')}$ の面積は変わる。$${T('OAB')}$ と等しくなるのはどこか。`,
    `$${T('OAB')}$ と $${T('PAB')}$ は、底辺 $${col(COL.base, R('AB'))}$ が共通。`,
    `底辺が同じだから、<b>高さ</b>でくらべる。いまは $${R('P')}$ からの高さが${c < 0 ? '短い' : c > 0 ? '長い' : '同じだ'}から、$${T('PAB')}$ ${c < 0 ? 'の方が小さい' : c > 0 ? 'の方が大きい' : 'の面積も同じ'}。`,
    `$${R('O')}$ を通り、$${R('AB')}$ に<b>平行な直線</b>をひく。傾きは同じ $${frac(r.m)}$ だから、$${col(COL.par, `y=${PAR(r)}`)}$`,
    `頂点を、平行な直線の上で $${R('O')}$ から動かす。高さはずっと同じ。放物線にまた出会う所が、求める $${R('P')}$。`,
    `$y=${FX(r)}$ と $y=${PAR(r)}$ の交点。${BR}$${FX(r)}=${PAR(r)}$ を解くと $x=0,\\ ${num(r.Q[0])}$。$${R('P')}${pr(r.Q)}$`,
    `$${R('P')}$ を動かしてくらべる。放物線の太い部分（オレンジ）に $${R('P')}$ があるとき、$${T('PAB')}$ の方が大きい。`]; }
};
const VIEW = { area: [{ x: [-4.7, 7.9], y: [-1.2, 10.3] }, { x: [-6.5, 4.6], y: [-1.15, 9.2] }, { x: [-7, 6.3], y: [-10.4, 1.3] }], eq: [{ x: [-3.9, 8], y: [-1.6, 10.3] }, { x: [-6.1, 4.1], y: [-1.5, 9.2] }, { x: [-7.2, 5.6], y: [-10.3, 1.5] }] };
const slider = i => { const q = M.SETS[i]; return { key: 'x' + i, label: '$x$', name: 'Pのx座標', min: q.from, max: q.to, step: .2, init: q.init, marks: [[-4, -2, 0], [0, 2, 4]][q.p < -2 ? 0 : 1].filter(v => v >= q.from && v <= q.to), show: v => num(v, 1), when: s => s.k === 'eq' && s.f === i && N(s) !== 4 && N(s) !== 5 }; };

MA.define({
  id: 'j3-parabola-line', subject: 'J3', unit: '関数 y=ax²',
  title: '放物線と直線・三角形の面積',
  lead: '放物線上の2点と原点でできる三角形の面積は、y 軸で2つに分けて求める。面積が等しい点は、底辺に平行な直線で見つける。',
  problem: s => { const r = M.info(s.f); return s.k === 'area' ? `関数 $y=${FX(r)}$ のグラフ上に、$x$ 座標が $${r.p}$ の点 $${R('A')}$ と、$x$ 座標が $${r.q}$ の点 $${R('B')}$ がある。$${T('OAB')}$ の面積を求めなさい。`
    : `関数 $y=${FX(r)}$ のグラフ上に、$${R('A')}${pr(r.A)}$、$${R('B')}${pr(r.B)}$ がある。グラフの $${R('A')}$ と $${R('B')}$ の間で、$${T('PAB')}=${T('OAB')}$ となる点 $${R('P')}$ を、$${R('O')}$ のほかに求めなさい。`; },
  vary: s => s.k === 'area' ? `グラフの式と、点 $${R('A')},\\ ${R('B')}$ の位置（3通り）` : N(s) === 4 || N(s) === 5 ? `グラフの式と、点 $${R('A')},\\ ${R('B')}$ の位置（3通り）` : `点 $${R('P')}$ の $x$ 座標を $${num(M.SETS[s.f].from, 1)}$ から $${num(M.SETS[s.f].to, 1)}$ まで。グラフの式と $${R('A')},\\ ${R('B')}$（3通り）`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '問い', init: 'area', options: [['area', `$${T('OAB')}$ の面積`], ['eq', '面積が等しい点']] },
    { key: 'f', type: 'choice', label: 'グラフ', init: 0, options: M.SETS.map((_, i) => [i, `$y=${FX(M.info(i))}$`]) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => (s.k === 'area' ? [0, 2400, 2200, 2200, 1400, 2200, 2400, 2800] : [0, 1200, 2200, 1800, 4200, 1600, 800])[n], steps: s => TEXT[s.k](s), enter: (n, s) => s.k === 'eq' && n === 6 ? { ['x' + s.f]: M.info(s.f).Q[0] } : {} },
    slider(0), slider(1), slider(2)
  ],
  plots: [{ ratio: 1, view: s => ({ ...VIEW[s.k][s.f], equal: true, pad: [10, 12, 8, 8] }), draw: (g, s) => (s.k === 'area' ? drawArea : drawEq)(g, s),
    handles: s => s.k === 'eq' && N(s) !== 4 && N(s) !== 5 ? [{ x: xOf(s), y: M.y(s.f, xOf(s)), name: '点P', move: x => ({ ['x' + s.f]: x }) }] : [] }],
  readout: s => { const r = M.info(s.f), n = N(s), f = (b, h) => `$\\frac12\\times${num(b)}\\times${num(h)}=${num(b * h / 2)}$`;
    if (s.k === 'area') return n < 6 ? [] : [[`$${T('OAC')}$`, f(r.base, r.ha), COL.tri], [`$${T('OBC')}$`, f(r.base, r.hb), COL.tri], [`$${T('OAB')}$`, `$${num(r.left)}+${num(r.right)}=${num(r.area)}$`, COL.tri]];
    return n < 6 ? [] : [[`$${T('OAB')}$`, `$${num(r.area)}$`, COL.tri], [`$${T('PAB')}$`, `$${num(M.at(s.f, xOf(s)).area)}$`, COL.pab]]; },
  cases: s => { if (s.k === 'area' || N(s) < 6) return { groups: [] }; const r = M.info(s.f), c = M.cmp(s.f, xOf(s)); return { groups: [{ title: `$${R('P')}$ の位置と $${T('PAB')}$`, items: [
    { when: '平行な直線の上', then: `$${T('OAB')}$ と等しい`, on: c === 0 }, { when: '平行な直線より、$\\mathrm{AB}$ から遠い', then: `$${T('OAB')}$ より大きい`, on: c > 0 }, { when: '平行な直線より、$\\mathrm{AB}$ に近い', then: `$${T('OAB')}$ より小さい`, on: c < 0 }] }] }; },
  points: [
    '直線の式は、$2$ 点の座標から<b>傾き</b>を求め、次に<b>切片</b>を求める。',
    `$${T('OAB')}$ は <b>$y$ 軸で分ける</b>。底辺は切片の絶対値、高さは $${R('A')},\\ ${R('B')}$ の $x$ 座標の<b>絶対値</b>。`,
    `底辺 $${R('AB')}$ が共通なら、高さが等しいとき面積も等しい。`,
    `$${T('PAB')}=${T('OAB')}$ となる $${R('P')}$ は、$${R('O')}$ を通り <b>$${R('AB')}$ に平行な直線</b>と放物線の交点。`
  ],
  thumb: { k: 'area', st: 5 },
  exercises: [
    { level: '基本', q: `関数 $y=\\frac12x^2$ のグラフ上に、$x$ 座標が $-2$ の点 $${R('A')}$ と、$x$ 座標が $4$ の点 $${R('B')}$ がある。直線 $${R('AB')}$ の式を求めなさい。`, hint: `まず $${R('A')},\\ ${R('B')}$ の $y$ 座標を求める。`,
      a: `<p>$${R('A')}(-2,\\ 2)$、$${R('B')}(4,\\ 8)$</p><p>傾きは $\\frac{8-2}{4-(-2)}=1$。$y=x+b$ に $x=-2,\\ y=2$ を代入して $b=4$</p><p>答え：$y=x+4$</p>` },
    { level: '基本', q: `直線 $y=\\frac12x+5$ の上に、$x$ 座標が $-4$ の点 $${R('A')}$ と、$x$ 座標が $2$ の点 $${R('B')}$ がある。$${T('OAB')}$ の面積を求めなさい。`, hint: `$y$ 軸で $2$ つの三角形に分ける。底辺は、$${R('O')}$ から切片までの長さ。`,
      a: `<p>$y$ 軸との交点は $(0,\\ 5)$ だから、底辺は $5$。高さは $4$ と $2$。</p><p>$\\frac12\\times5\\times4+\\frac12\\times5\\times2=10+5=15$。答え：$15$</p>` },
    { level: '標準', q: `関数 $y=x^2$ のグラフ上に、$${R('A')}(-1,\\ 1)$、$${R('B')}(3,\\ 9)$ がある。グラフの $${R('A')}$ から $${R('B')}$ までの部分に、$${T('PAB')}=${T('OAB')}$ となる点 $${R('P')}$ を $${R('O')}$ のほかにとる。$${R('P')}$ の座標を求めなさい。`, hint: `$${R('O')}$ を通り、直線 $${R('AB')}$ に平行な直線の式は。`,
      a: `<p>直線 $${R('AB')}$ の傾きは $\\frac{9-1}{3-(-1)}=2$。$${R('O')}$ を通り $${R('AB')}$ に平行な直線は $y=2x$</p><p>$x^2=2x$ から $x(x-2)=0$、$x=0,\\ 2$。$${R('O')}$ のほかだから $x=2$</p><p>答え：$${R('P')}(2,\\ 4)$</p>` },
    { level: '標準', q: `$a>0$ とする。関数 $y=ax^2$ のグラフ上に、$x$ 座標が $-2$ の点 $${R('A')}$ と、$x$ 座標が $3$ の点 $${R('B')}$ がある。$${T('OAB')}$ の面積が $5$ のとき、$a$ の値を求めなさい。`, hint: `直線 $${R('AB')}$ の傾きと切片を、$a$ を使って表す。`,
      a: `<p>$${R('A')}(-2,\\ 4a)$、$${R('B')}(3,\\ 9a)$。傾きは $\\frac{9a-4a}{3-(-2)}=a$、切片は $4a+2a=6a$</p><p>面積は $\\frac12\\times6a\\times(2+3)=15a$。$15a=5$ から $a=\\frac13$</p>` },
    { level: '発展', q: `関数 $y=\\frac12x^2$ のグラフ上に、$${R('A')}(-2,\\ 2)$、$${R('B')}(4,\\ 8)$ がある。このグラフの $x>4$ の部分に点 $${R('P')}$ をとると、$${T('PAB')}$ の面積が $${T('OAB')}$ の $2$ 倍になった。$${R('P')}$ の座標を求めなさい。`, hint: `まず $y$ 軸上に、$${T('DAB')}$ の面積が $${T('OAB')}$ の $2$ 倍になる点 $${R('D')}$ をとる。$${R('D')}$ は直線 $${R('AB')}$ より上。`,
      a: `<p>直線 $${R('AB')}$ は $y=x+4$。$y$ 軸との交点を $${R('C')}(0,\\ 4)$ とする。</p><p>$y$ 軸上で $${R('C')}$ より上に $${R('CD')}=2${R('OC')}=8$ となる点 $${R('D')}(0,\\ 12)$ をとると、$${T('DAB')}=2${T('OAB')}$</p><p>$${R('D')}$ を通り $${R('AB')}$ に平行な直線 $y=x+12$ と放物線の交点は、$\\frac12x^2=x+12$ から $x^2-2x-24=0$、$(x-6)(x+4)=0$</p><p>$x>4$ だから $x=6$。答え：$${R('P')}(6,\\ 18)$</p>` }
  ]
});
})();
