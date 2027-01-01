(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j3-folding'], { add, sub, lerp, unit, dist } = M;
// 色の意味：青＝AD と重なる AF、だいだい＝折って重なる等しい長さ（ED と EF、FD と FB）、紫＝求める長さ x、緑＝FC、等しい角、赤紫＝折り目
const COL = { ad: C.main, eq: C.max, x: C.sub, fc: C.min, ang: C.min, fold: C.accent }, FRONT = '#fff4cf', BACK = '#c3d3ea', OLD = '#64748b';
const N = s => Math.ceil(s.st - 1e-6), R = t => `\\mathrm{${t}}`, tc = (c, t) => `\\textcolor{${COL[c]}}{${t}}`, B = { bold: true };
/** 値の文字。0.5 きざみなら小数（eq=分数の書き方）、それ以外は分数 */
const fr = v => MA.frac(v), dec = v => Number.isInteger(MA.round(v * 2, 6)) ? num(v) : MA.frac(v), pw = v => { const t = dec(v); return t.includes('frac') ? `\\left(${t}\\right)^2` : `${t}^2`; };

/* ---------- 部品 ---------- */
const px = (g, v) => v * g.fs / g.kx; // 文字の大きさを1とした長さ
/** 持ち手の輪（半径18px）の外に文字を置くときの、点からの間（文字の大きさを1とする） */
const far = g => 19 / g.fs + .5;
/** 頂点の文字。点から見て a°（画面の向き）の所に置く */
const name = (g, p, a, t, color = C.ink, gap = .95) => { const v = unit(a); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: v[0] * gap * g.fs * (t.length > 1 ? 1.15 : 1), dy: -v[1] * gap * g.fs, color, ...B }); };
const side = (g, p, q, t, from, color, o = {}) => g.side(p, q, t, { from, color, ...B, size: 1.12, gap: 8 * g.u, ...o });
/** 等しい長さの印（n 本） */
const tick = (g, p, q, n, color, k = .5) => { const l = dist(p, q), d = sub(q, p).map(v => v / l), e = [-d[1], d[0]], h = px(g, .36), c = lerp(p, q, k); for (let i = 0; i < n; i++) { const m = add(c, d, px(g, .32) * (i - (n - 1) / 2)); g.seg(add(m, e, h), add(m, e, -h), { color, w: 3 }); } };
const chev = (g, p, q, k, color) => { const l = dist(p, q), d = sub(q, p).map(v => v / l), e = [-d[1], d[0]], m = lerp(p, q, k), a = px(g, .42), o = add(m, d, -a); g.poly([add(o, e, a * .8), m, add(o, e, -a * .8)], { close: false, color, w: 3 }); };
const square = (g, v, p, q, o = {}) => g.angle(v, p, q, { right: true, color: C.ink, w: 2.4, r: 23, ...o });
const wedge = (g, ps, o = 1) => { g.poly(ps, { fill: COL.ang, fop: .26 * o, color: 'none' }); g.poly(ps.slice(1), { close: false, color: COL.ang, w: 3.6, op: o }); };

/* ---------- 折る動き ---------- */
/** k：斜めから見る度合い、w：起こした角（度） */
const folding = st => st <= 0 ? { k: 0, w: 0 } : st >= 1 ? { k: 0, w: 180 } : { k: prog(st, 1, 0, .17) - prog(st, 1, .83, 1), w: 180 * prog(st, 1, .17, .83) };

/** 頂点が動いている途中か */
const going = f => f.k > 0 && f.w < 150;
/** 紙をかく。op：うすくする度合い。edge：折る部分の2辺の色 */
const paper = (g, s, r, f, op) => {
  const { to, eye } = M.cam(r, f.k), P = (p, w = f.w) => to(M.fold(r, p, w)), [a, t, b] = r.flap, O = { op }, F = r.q === 'F', on = F ? prog(s.st, 1, 0, .1) : 0, cr = r.crease.map(to);
  const edges = (p, o = {}) => { if (on < 1) g.poly(p, { close: false, color: o.dash ? OLD : C.ink, w: 3, op, ...o }); if (on) { g.seg(p[0], p[1], { color: COL.ad, w: 4.4, ...o, op: op * on }); g.seg(p[1], p[2], { color: COL.eq, w: 4.4, ...o, op: op * on }); } };
  if (!s.st) { g.poly([r.A, r.B, r.C, r.D], { fill: FRONT, fop: 1, color: C.ink, w: 3.2 }).seg(...cr, { color: COL.fold, w: 3, dash: true }); return; }
  edges([a, t, b].map(to), { dash: true, w: F ? 3 : 2.4 }); // 折る前の位置
  const base = r.base.map(to); g.poly(base, { fill: FRONT, fop: op, color: 'none' });
  g.poly(F ? base : [base[2], base[0], base[1]], { close: false, color: C.ink, w: 3.2, ...O });
  const flap = [a, t, b].map(p => P(p)), fr = M.front(r, f.w, eye), way = MA.range(0, 1, 1 / 40).map(u => P(r.tip, f.w * u)), trail = () => f.k > 0 && g.poly(way, { close: false, color: C.gray, w: 2.2, dash: true, op: f.k });
  if (f.k > 0) g.poly([a, t, b].map(p => to(M.fold(r, p, f.w).slice(0, 2))), { fill: C.ink, fop: .14 * Math.sin(f.w * Math.PI / 180) * f.k, color: 'none' });
  if (fr) trail();
  g.poly(flap, { fill: '#fff', fop: 1, color: 'none' }).poly(flap, { fill: fr ? FRONT : BACK, fop: op, color: 'none' }); edges(flap, { w: F ? 4.4 : 3.2 });
  if (!fr) trail();
  g.seg(...cr, { color: COL.fold, w: 3.4, ...O });
  if (s.st < 1) { const p = P(r.tip); g.pt(p[0], p[1], { r: 6, color: C.ink }); if (going(f)) name(g, p, F ? 62 : 8, F ? 'D' : 'C', C.ink, 1.1); } // 動く頂点の名前は、紙といっしょに運ぶ
};
/** 頂点の名前。斜めから見ているときも、紙の外側の同じ側に置く */
const names = (g, r, f, list) => { const { to } = M.cam(r, f.k), o = to([r.w / 2, r.h / 2]); list.forEach(([p, t, a, c, gap]) => { const q = to(p); name(g, q, a ?? M.ang(sub(to(add(p, sub(p, [r.w / 2, r.h / 2]), .01)), q)), t, c, gap); }); };

/* ---------- 問い1：頂点 D を辺 BC 上の点 F へ ---------- */
const drawF = (g, s) => {
  const r = M.make(s), { A, D, E, F, h, w } = r, st = s.st, n = N(s), f = folding(st), { to } = M.cam(r, f.k), mid = [w / 2, h / 2], out = prog(st, 5, 0, .45) - prog(st, 7, 0, .4), hot = prog(st, 3, 0, .3) * (1 - prog(st, 4, 0, .25)), op = (1 - .8 * out) * (1 - .62 * hot), zoom = n === 5 || n === 6, last = n === 7 && !s.k;
  paper(g, s, r, f, op);
  const q = [A, r.B, r.C, D, E].map(to), back = n === 7 && out > .01; // back：全体の図にもどる途中は、文字を出さない
  if (!zoom && !back) { side(g, q[0], q[1], String(h), to(mid), C.ink); if (!going(f) || f.w > 95) side(g, q[0], q[3], String(w), to(mid), n ? COL.ad : C.ink); }

  /* 2：重なる辺と角。折る前（破線）と折ったあとに、同じ印をつける */
  if (n === 2) { const u = i => prog(st, 2, i * .32, i * .32 + .28) > .5;
    if (u(0)) { tick(g, A, D, 1, COL.ad, .62); tick(g, A, F, 1, COL.ad, .62); side(g, A, F, String(w), r.B, COL.ad); }
    if (u(1)) { tick(g, E, D, 2, COL.eq); tick(g, E, F, 2, COL.eq); }
    if (u(2)) { square(g, D, A, E); square(g, F, A, E); } }

  /* 3：△ABF から BF、残りが FC */
  if (n === 3 || n === 4) { const v = n === 3 ? prog(st, 3, 0, .3) : 1 - prog(st, 4, 0, .25), y = prog(st, 3, .35, .6), z = prog(st, 3, .7, .95);
    if (v) { g.poly([A, r.B, F], { fill: FRONT, fop: v, color: 'none' }).seg(A, r.B, { w: 5, color: C.ink, op: v }).seg(A, F, { w: 5.5, color: COL.ad, op: v }); square(g, r.B, A, F, { op: v }); }
    if (v > .5) side(g, A, F, String(w), r.B, COL.ad);
    if (y) g.seg(r.B, lerp(r.B, F, y), { w: 5, color: C.ink, op: n === 3 ? 1 : v }); if (y === 1 && v > .5) side(g, r.B, F, num(r.bf), mid, C.ink);
    if (z) g.seg(F, lerp(F, r.C, z), { w: 5.5, color: COL.fc }); if (z === 1) side(g, F, r.C, num(r.fc), mid, COL.fc); }

  /* 4：EC=x、残りの ED が 8-x、重なる EF も 8-x */
  const ten = `${h}-x`;
  if (n === 4) { const a = prog(st, 4, .2, .42), b = prog(st, 4, .5, .68), c = prog(st, 4, .76, .95);
    if (a) g.seg(r.C, lerp(r.C, E, a), { w: 5.5, color: COL.x }); if (a === 1) side(g, r.C, E, 'x', mid, COL.x, { size: 1.25 });
    if (b > .5) side(g, E, D, ten, mid, COL.eq); if (c > 0) g.seg(E, lerp(E, F, c), { w: 6.5, color: COL.eq }); if (c === 1) side(g, E, F, ten, r.C, COL.eq); }

  /* 5・6：△FCE を取り出す（ほかをうすくして近づく。形は変えない） */
  if (zoom) { const big = { size: 1.5, gap: 8 * g.u }, done = n === 6 && prog(st, 6) > .5, see = n === 6 || out > .6;
    g.poly([F, r.C, E], { fill: FRONT, fop: out, color: 'none' }); square(g, r.C, F, E, { r: 34, w: 3 });
    g.seg(F, r.C, { w: 6, color: COL.fc }).seg(r.C, E, { w: 6, color: COL.x }).seg(E, F, { w: 6, color: COL.eq });
    if (see) { side(g, F, r.C, num(r.fc), E, COL.fc, big); side(g, r.C, E, done ? fr(r.x) : 'x', F, COL.x, big); side(g, E, F, done ? fr(r.y) : ten, r.C, COL.eq, { ...big, gap: big.gap + (done && r.y % 1 ? .4 * g.fs : 0) }); } }

  /* 7：折り目を変える。D は A を中心とする円の上を動く */
  if (n === 7) { const v = prog(st, 7, .4, .9), a0 = 0, a1 = -Math.atan2(h, Math.sqrt(w * w - h * h)) - .28; // D から、F を少しこえた所まで
    g.arc(A, w, a0, a0 + (a1 - a0) * v, { color: COL.ad, w: 2.4, dash: true, op: .8 });
    g.seg(r.C, E, { w: 5.5, color: COL.x }).seg(F, r.C, { w: 5.5, color: COL.fc });
    if (v === 1) { side(g, r.C, E, 'x', mid, COL.x, { size: 1.25 }); side(g, E, D, ten, mid, COL.eq); side(g, F, r.C, num(r.fc), mid, COL.fc, { at: .6 }); if (!last) g.seg(E, F, { color: C.ink, w: 3, dash: true }); } }

  /* 点と名前 */
  const nm = [[A, 'A'], [r.B, 'B'], [r.C, 'C'], [D, 'D', undefined, n ? OLD : C.ink], [E, 'E', n === 7 ? 32 : 0, undefined, n === 7 ? far(g) : undefined], [F, last ? "F(D')" : 'F', -90, undefined, n === 7 ? 1.6 : undefined]];
  const show = zoom ? [[r.C, 'C', -45], [E, 'E', 60], [F, 'F', 215]] : nm.filter(x => x[1] !== 'D' || !going(f));
  (zoom ? [] : [E]).map(to).forEach(p => g.pt(p[0], p[1], { r: 5 })); if (!zoom && !(n === 7 && !last)) { const p = to(F); g.pt(p[0], p[1], { r: 5 }); }
  if (n === 7 && !last) { g.pt(F[0], F[1], { r: 6.5, open: true, color: C.ink }); g.pt(r.T[0], r.T[1], { r: 6.5, color: COL.eq }); const v = sub(lerp(A, E, dist(A, r.T) / (dist(A, r.T) + dist(E, r.T))), r.T); name(g, r.T, M.ang(v), "D'", COL.eq, 1.45); // 直角の二等分線の向き（紙の内側）
   }
  if (back || n === 5 && out < .3) return; names(g, r, f, show);
};

/* ---------- 問い2：対角線 BD で折る ---------- */
const drawBD = (g, s) => {
  const r = M.make(s), { A, D, F, T, h, w, th } = r, st = s.st, n = N(s), f = folding(st), { to } = M.cam(r, f.k), mid = [w / 2, h / 2], out = prog(st, 6, 0, .5), hot = prog(st, 4, 0, .4) * (1 - prog(st, 5, 0, .25)), op = (1 - .8 * out) * (1 - .62 * hot), zoom = n >= 6, still = st === n;
  paper(g, s, r, f, op);
  const q = [A, r.B, r.C, D].map(to), len = `${w}-x`;
  if (!zoom) { side(g, q[0], q[1], String(h), to(mid), C.ink); side(g, q[1], q[2], String(w), to(mid), n ? OLD : C.ink); }

  /* 2・3：折る前の角を、B のまわりに回して重ねる。次に、BD にそってずらしながら 180° 回し、平行線の錯角に重ねる */
  const Rr = dist(r.B, D) * .25, W = M.sector(r.B, Rr, 0, th), ring = (ps, V) => { const m = ps[13], c = lerp(V, m, .68); g.text(c[0], c[1], '○', { fixed: true, anchor: 'm', color: COL.ang, ...B, size: 1.05 }); };
  const put = (fn, o = 1) => { const ps = W.map(fn); wedge(g, ps, o); ring(ps, ps[0]); }, atB = u => p => M.rot(p, th * u, r.B), atD = u => p => M.carry(r, p, u);
  if (hot) g.poly([F, r.B, D], { fill: BACK, fop: hot, color: 'none' }).seg(r.B, D, { color: COL.fold, w: 3.4, op: hot });
  if (n > 1 && n < 6 || n === 1 && still) g.seg(F, D, { color: C.ink, w: 2.4, dash: true }); // 裏にかくれた辺 AD
  if (n === 2) { put(p => p); const u = prog(st, 2, .2, .9); if (u) put(atB(u)); }
  if (n === 3) { put(p => p); put(atB(1)); const u = prog(st, 3, .25, .92), c = prog(st, 3, 0, .2); if (c > .5) { chev(g, r.B, r.C, .62, C.ink); chev(g, F, D, .34, C.ink); } if (u) put(atD(u)); }
  if (n === 4) { put(atB(1)); put(atD(1)); }

  /* 4：底角が等しいから FB=FD。5：AF=x とおく */
  if (n === 4) { const u = prog(st, 4, .35, .9); if (u) { g.seg(F, lerp(F, r.B, u), { w: 6, color: COL.eq }).seg(F, lerp(F, D, u), { w: 6, color: COL.eq }); if (u === 1) { tick(g, F, r.B, 1, COL.eq); tick(g, F, D, 1, COL.eq); } } }
  if (n === 5) { const a = prog(st, 5, 0, .3), b = prog(st, 5, .42, .6), c = prog(st, 5, .7, .95);
    g.seg(F, D, { w: 6, color: COL.eq }).seg(F, r.B, { w: 6, color: COL.eq }); if (a) g.seg(A, lerp(A, F, a), { w: 6, color: COL.x }); square(g, A, r.B, F);
    if (a === 1) side(g, A, F, 'x', mid, COL.x, { size: 1.25 }); if (b > .5) side(g, F, D, len, r.B, COL.eq); if (c > .5) side(g, F, r.B, len, A, COL.eq); }

  /* 6・7：△ABF を取り出す */
  if (zoom) { const big = { size: 1.5, gap: 8 * g.u }, done = n === 7 && prog(st, 7) > .5, see = n === 7 || out > .6;
    g.poly([A, r.B, F], { fill: FRONT, fop: out, color: 'none' }); square(g, A, r.B, F, { r: 34, w: 3 });
    g.seg(A, r.B, { w: 6, color: C.ink }).seg(A, F, { w: 6, color: COL.x }).seg(F, r.B, { w: 6, color: COL.eq });
    if (see) { side(g, A, r.B, String(h), F, C.ink, big); side(g, A, F, done ? fr(r.x) : 'x', r.B, COL.x, { ...big, gap: big.gap + (done && r.x % 1 ? .85 * g.fs : 0) }); side(g, F, r.B, done ? fr(r.y) : len, A, COL.eq, big); } }

  const nm = [[A, 'A'], [r.B, 'B'], [r.C, 'C', undefined, n ? OLD : C.ink], [D, 'D', n ? 0 : undefined]];
  if (zoom) { if (out > .3) names(g, r, f, [[A, 'A', 135], [r.B, 'B', -110], [F, 'F', 45]]); return; }
  names(g, r, f, nm.filter(x => x[1] !== 'C' || !going(f))); if (n > 1 || n === 1 && still) { g.pt(F[0], F[1], { r: 5 }); names(g, r, f, [[F, 'F', 132], [T, "C'", 78]]); }
};

/* ---------- 枠。余白は左・右・上・下（文字の大きさを1とする） ---------- */
const view = (s, w, h) => {
  const r = M.make(s), Fq = r.q === 'F', f = folding(s.st), { to } = M.cam(r, f.k), fs = clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), st = s.st, all = [r.A, r.B, r.C, r.D], mix = (a, b, u) => a.map((v, i) => Array.isArray(v) ? lerp(v, b[i], u) : v + (b[i] - v) * u);
  let b = M.box([...(Fq ? all : [...all, r.T]).map(to), ...(f.k > 0 ? MA.range(0, 180, 6).map(x => to(M.fold(r, r.tip, x))) : [])]), pad = Fq ? [2, 2.9, 2, 1.9] : [2, 1.7, 1.9, 2.2];
  if (!Fq && !st) b = M.box([...all, r.T]);
  const tri = Fq ? [r.F, r.C, r.E] : [r.A, r.B, r.F], z = Fq ? prog(st, 5, 0, .45) - prog(st, 7, 0, .4) : prog(st, 6, 0, .5), low = Fq ? prog(st, 7, 0, .4) : 0;
  if (low) { const d = Math.min(...[M.K[0], M.K[1]].map(k => M.make({ ...s, st: 7, k }).T[1]), 0); b = mix(b, [b[0], [d, b[1][1]]], low); }
  if (z) { b = mix(b, M.box(tri), z); pad = mix(pad, [2.4, 2.7, !Fq && r.x % 1 ? 3.9 : 2, 2.7], z); }
  const p = pad.map(v => v * fs), P = 6, k = Math.min((w - p[0] - p[1]) / (b[0][1] - b[0][0]), (h - p[2] - p[3]) / (b[1][1] - b[1][0]));
  return { x: [b[0][0] - (p[0] - P) / k, b[0][1] + (p[1] - P) / k], y: [b[1][0] - (p[3] - P) / k, b[1][1] + (p[2] - P) / k], equal: true, pad: [P, P, P, P] };
};

/* ---------- 文 ---------- */
const sq = v => num(v * v), TRI = t => `$\\triangle${R(t)}$`, A$ = t => `$${R(t)}$`;
const STEPS = {
  F: s => { const r = M.make({ ...s, st: 0 }), { h, w, bf, fc } = r, y = tc('eq', `${h}-x`), c = num(fc); return [
    `長方形の紙 ${A$('ABCD')}。赤紫の線分 ${A$('AE')} を折り目にする。`,
    `${A$('AE')} を折り目にして折ると、頂点 ${A$('D')} は辺 ${A$('BC')} 上の点 ${A$('F')} に重なる。`,
    `折っても、紙の辺の長さと角の大きさは変わらない。<br>${`$${tc('ad', R('AF=AD'))}$`}、$${tc('eq', R('EF=ED'))}$、$\\angle${R('AFE')}=90^\\circ$`,
    `直角三角形 ${A$('ABF')} で $${R('BF')}^2=${tc('ad', w)}^2-${h}^2=${num(bf * bf)}$、$${R('BF')}=${num(bf)}$<br>残りは $${tc('fc', R('FC'))}=${w}-${num(bf)}=${tc('fc', c)}$`,
    `$${tc('x', R('EC'))}=${tc('x', 'x')}$ とすると、$${tc('eq', R('ED'))}=${y}$<br>重なる辺は等しいから、$${tc('eq', R('EF'))}=${y}$`,
    `直角三角形 ${A$('FCE')} を取り出す。三平方の定理から<br>$${tc('x', 'x')}^2+${tc('fc', c)}^2=(${y})^2$`,
    `$x^2+${sq(fc)}=${h * h}-${2 * h}x+x^2$ から $${2 * h}x=${num(h * h - fc * fc)}$<br>$${R('EC')}=${tc('x', `x=${fr(r.x)}`)}$、$${R('EF')}=${tc('eq', fr(r.y))}$`,
    `折り目を変えると、${A$('D')} の移る点 $${R("D'")}$ は、$${R("AD'")}=${w}$ の円の上を動く。<br>$${R("ED'")}$ が $${R('EF')}$ と等しいとき、${A$('F')} に重なる。`]; },
  BD: s => { const r = M.make({ ...s, st: 0 }), { h, w } = r, y = tc('eq', `${w}-x`), an = t => `$\\angle${R(t)}$`; return [
    `長方形の紙 ${A$('ABCD')}。赤紫の対角線 ${A$('BD')} を折り目にする。`,
    `${TRI('BCD')} を折り返すと、${A$('C')} は $${R("C'")}$ に移る。${A$('AD')} と $${R("BC'")}$ の交点が ${A$('F')}`,
    `折って重なる角は等しい。<br>$\\angle${R('FBD')}=\\angle${R('CBD')}$`,
    `$${R('AD')}\\,/\\!/\\,${R('BC')}$ で、錯角は等しい。<br>$\\angle${R('FDB')}=\\angle${R('CBD')}$`,
    `$\\angle${R('FBD')}=\\angle${R('FDB')}$ だから、${TRI('FBD')} は二等辺三角形。<br>$${tc('eq', R('FB=FD'))}$`,
    `$${tc('x', R('AF'))}=${tc('x', 'x')}$ とすると、$${tc('eq', R('FD'))}=${y}$<br>等しい辺だから、$${tc('eq', R('FB'))}=${y}$`,
    `直角三角形 ${A$('ABF')} を取り出す。三平方の定理から<br>$${tc('x', 'x')}^2+${h}^2=(${y})^2$`,
    `$x^2+${h * h}=${w * w}-${2 * w}x+x^2$ から $${2 * w}x=${w * w - h * h}$<br>$${R('AF')}=${tc('x', `x=${fr(r.x)}`)}$、$${R('FB=FD')}=${tc('eq', fr(r.y))}$`]; }
};
const size = (key, q, init) => ({ key, type: 'choice', label: '紙の大きさ', init, options: M.SIZE[q].map(([h, w], i) => [i, `縦 $${h}$・横 $${w}$`]), onset: () => ({ k: 0 }), when: s => s.q === q });
/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-folding', subject: 'J3', unit: '三平方の定理',
  title: '折り返した長方形と三平方の定理',
  lead: '長方形の紙を折ると、重なる辺の長さと角の大きさは等しい。等しい辺を使って直角三角形の3辺を $x$ で表し、三平方の定理の方程式で長さを求める。',
  problem: s => { const { h, w } = M.make({ ...s, st: 0 }); return s.q === 'F' ? `$${R('AB')}=${h}$、$${R('AD')}=${w}$（$${R('cm')}$）の長方形の紙 ${A$('ABCD')} を ${A$('AE')}（${A$('E')} は ${A$('CD')} 上）で折ると、${A$('D')} が ${A$('BC')} 上の ${A$('F')} に重なった。${A$('EC')} の長さを求めなさい。`
    : `$${R('AB')}=${h}$、$${R('BC')}=${w}$（$${R('cm')}$）の長方形 ${A$('ABCD')} を ${A$('BD')} で折ると、${A$('C')} は $${R("C'")}$ に移り、${A$('AD')} と $${R("BC'")}$ が ${A$('F')} で交わった。${TRI('FBD')} の形と ${A$('AF')} の長さを答えなさい。`; },
  vary: s => s.q === 'F' ? `紙の大きさ。最後の段階では $x$（$${R('EC')}$ の長さ）も` : '紙の大きさ（縦と横の長さ）',
  params: [
    { key: 'q', type: 'choice', pick: true, label: '折り方', init: 'F', options: [['F', '頂点 $\\mathrm{D}$ を辺 $\\mathrm{BC}$ に重ねる'], ['BD', '対角線 $\\mathrm{BD}$ で折る']], onset: () => ({ k: 0 }) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => (s.q === 'F' ? [0, 6200, 2600, 3200, 3400, 1900, 1100, 2200] : [0, 6200, 2400, 3400, 2000, 2800, 1900, 1100])[n], steps: s => STEPS[s.q](s), enter: n => n === 7 ? { k: 0 } : {} },
    size('a', 'F', 0), size('b', 'BD', 0),
    { key: 'k', label: '$x$', name: 'ECの長さx', min: M.K[0], max: M.K[1], step: 1, init: 0, marks: [[0, 'F に重なる']], show: (v, s) => dec(M.make({ ...s, k: v, st: 7 }).ex), when: s => s.q === 'F' && s.st >= 7 }
  ],
  plots: [{ ratio: .88, view, draw: (g, s) => (s.q === 'F' ? drawF : drawBD)(g, s), handles: s => { if (s.q !== 'F' || s.st < 7) return []; const r = M.make(s); return [{ x: r.E[0], y: r.E[1], name: 'Eを動かす', move: (x, y) => ({ k: (y - r.x) / M.UNIT[r.h] }) }]; } }],
  table: (s, on) => { if (s.q !== 'F' || s.st < 7) return null; const r = M.make(s), e = r.ex, d = r.h - e, c = r.fc, V = v => dec(e).includes('frac') ? fr(v) : num(v); return { title: `紙の辺 $${R("ED'")}$ と、$${R('E')}$ から $${R('F')}$ までの長さ`,
    rows: [[`$${R("ED'")}^2$`, { calc: 'p', label: `$${pw(d)}$`, value: `$${V(d * d)}$` }], [`$${R('EF')}^2$`, { calc: 'q', label: `$${pw(e)}+${num(c)}^2$`, value: `$${V(e * e + c * c)}$` }]],
    note: on('p') && on('q') ? s.k ? `等しくないので、$${R("D'")}$ は ${A$('F')} に重ならない。` : `等しいので、$${R("D'")}$ は ${A$('F')} に重なる。` : '' }; },
  points: [
    '折り返した図形は、もとの図形と<b>合同</b>。重なる辺の長さと角の大きさは等しい。',
    '求める長さを $x$ とし、等しい辺を使って、<b>直角三角形</b>の3辺を $x$ の式と数で表す。',
    '三平方の定理で方程式をつくる。$x^2+4^2=(8-x)^2$ のような式では、$x^2$ が消える。',
    '対角線で折ると、重なった部分は<b>二等辺三角形</b>。折って重なる角と錯角が等しいから。'
  ],
  exercises: [
    { level: '基本', q: '$\\mathrm{AB}=6\\,\\mathrm{cm}$、$\\mathrm{AD}=10\\,\\mathrm{cm}$ の長方形 $\\mathrm{ABCD}$ の紙を、頂点 $\\mathrm{D}$ が辺 $\\mathrm{BC}$ 上の点 $\\mathrm{F}$ に重なるように、$\\mathrm{A}$ を通る直線で折った。線分 $\\mathrm{BF}$、$\\mathrm{FC}$ の長さを求めなさい。', hint: '$\\mathrm{AF}$ と重なる辺はどれか。',
      a: '<p>$\\mathrm{AF=AD}=10\\,\\mathrm{cm}$。直角三角形 $\\mathrm{ABF}$ で $\\mathrm{BF}^2=10^2-6^2=64$</p><p>$\\mathrm{BF}=8\\,\\mathrm{cm}$、$\\mathrm{FC}=10-8=2\\,(\\mathrm{cm})$</p>' },
    { level: '基本', q: '長方形 $\\mathrm{ABCD}$ の紙を対角線 $\\mathrm{BD}$ で折り返し、$\\mathrm{C}$ が移った点を $\\mathrm{C\'}$、$\\mathrm{AD}$ と $\\mathrm{BC\'}$ の交点を $\\mathrm{F}$ とする。$\\angle\\mathrm{DBC}=25^\\circ$ のとき、$\\angle\\mathrm{ABF}$ と $\\angle\\mathrm{BFD}$ の大きさを求めなさい。', hint: '$25^\\circ$ と等しい角を2つ見つける。',
      a: '<p>折って重なる角だから $\\angle\\mathrm{FBD}=25^\\circ$。$\\angle\\mathrm{ABF}=90^\\circ-25^\\circ\\times2=40^\\circ$</p><p>錯角だから $\\angle\\mathrm{FDB}=25^\\circ$。$\\angle\\mathrm{BFD}=180^\\circ-25^\\circ\\times2=130^\\circ$</p>', show: { q: 'BD', st: 4 } },
    { level: '標準', q: '$\\mathrm{AB}=15\\,\\mathrm{cm}$、$\\mathrm{AD}=17\\,\\mathrm{cm}$ の長方形 $\\mathrm{ABCD}$ の紙を、辺 $\\mathrm{CD}$ 上の点 $\\mathrm{E}$ をとって線分 $\\mathrm{AE}$ で折ると、頂点 $\\mathrm{D}$ が辺 $\\mathrm{BC}$ 上の点 $\\mathrm{F}$ に重なった。線分 $\\mathrm{EC}$ の長さを求めなさい。', hint: '先に $\\mathrm{BF}$、$\\mathrm{FC}$ を求め、$\\mathrm{EC}=x$ とおく。',
      a: '<p>$\\mathrm{AF}=17$ だから $\\mathrm{BF}^2=17^2-15^2=64$、$\\mathrm{BF}=8$、$\\mathrm{FC}=9$</p><p>$\\mathrm{EC}=x\\,\\mathrm{cm}$ とすると $\\mathrm{EF=ED}=15-x$</p><p>$x^2+9^2=(15-x)^2$ から $30x=144$、$x=\\dfrac{24}{5}$</p><p>答え：$\\dfrac{24}{5}\\,\\mathrm{cm}$</p>' },
    { level: '標準', q: '$\\mathrm{AB}=6\\,\\mathrm{cm}$、$\\mathrm{BC}=18\\,\\mathrm{cm}$ の長方形 $\\mathrm{ABCD}$ の紙を、対角線 $\\mathrm{BD}$ で折り返した。紙が重なった部分の面積を求めなさい。', hint: '重なった部分は二等辺三角形。等しい辺の一方を底辺とみる。',
      a: '<p>$\\mathrm{C}$ が移った点を $\\mathrm{C\'}$、$\\mathrm{AD}$ と $\\mathrm{BC\'}$ の交点を $\\mathrm{F}$ とすると、重なった部分は $\\triangle\\mathrm{FBD}$ で $\\mathrm{FB=FD}$</p><p>$\\mathrm{AF}=x\\,\\mathrm{cm}$ とすると $x^2+6^2=(18-x)^2$ から $36x=288$、$x=8$</p><p>$\\mathrm{FD}=10\\,\\mathrm{cm}$ を底辺とみると高さは $\\mathrm{AB}=6\\,\\mathrm{cm}$。面積は $\\dfrac12\\times10\\times6=30\\,(\\mathrm{cm}^2)$</p>' },
    { level: '発展', q: '$\\mathrm{AB}=8\\,\\mathrm{cm}$、$\\mathrm{BC}=16\\,\\mathrm{cm}$ の長方形 $\\mathrm{ABCD}$ の紙を、頂点 $\\mathrm{B}$ が頂点 $\\mathrm{D}$ に重なるように折った。折り目と辺 $\\mathrm{AD}$、$\\mathrm{BC}$ の交点をそれぞれ $\\mathrm{P}$、$\\mathrm{Q}$ とする。線分 $\\mathrm{QC}$ と、折り目 $\\mathrm{PQ}$ の長さを求めなさい。', hint: '$\\mathrm{BQ}$ と $\\mathrm{DQ}$ が重なる。$\\mathrm{P}$ から $\\mathrm{BC}$ に垂線をひく。',
      a: '<p>$\\mathrm{QC}=x\\,\\mathrm{cm}$ とすると $\\mathrm{DQ=BQ}=16-x$。$\\triangle\\mathrm{DQC}$ で $x^2+8^2=(16-x)^2$ から $x=6$</p><p>折って重なる角と錯角から $\\angle\\mathrm{DQP}=\\angle\\mathrm{BQP}=\\angle\\mathrm{DPQ}$。よって $\\mathrm{DP=DQ}=10$、$\\mathrm{AP}=6$</p><p>$\\mathrm{P}$ から $\\mathrm{BC}$ に垂線 $\\mathrm{PH}$ をひくと $\\mathrm{PH}=8$、$\\mathrm{HQ}=16-6-6=4$</p><p>$\\mathrm{PQ}=\\sqrt{8^2+4^2}=4\\sqrt5$</p><p>答え：$\\mathrm{QC}=6\\,\\mathrm{cm}$、$\\mathrm{PQ}=4\\sqrt5\\,\\mathrm{cm}$</p>' }
  ].map(e => ({ ...e, q: nz(e.q) })),
  thumb: { st: 3 }
});
})();
