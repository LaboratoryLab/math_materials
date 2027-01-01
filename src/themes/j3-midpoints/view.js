(() => {
const { C, prog } = MA, M = MA.math['j3-midpoints'], { add, sub, lerp, mid, unit, ang } = M, INK = C.ink, D2 = Math.PI / 180;
// 色の意味：だいだい＝底辺（四角形では対角線 AC）と、その半分の線分。紫＝対角線 BD と、その半分の線分。赤紫＝角。青＝中点を結んだ四角形、緑＝三角形の辺 AC
const HALF = C.max, HALF2 = C.sub, ANG = C.accent, IN = C.main, F1 = '#dbe5f4', F2 = '#f7e9c6', FIN = '#c9d9f8', N = s => Math.ceil(s.st - 1e-6);

/* ---------- 部品 ---------- */
/** 持ち手の輪（半径18px）の外に文字を置くときの、点からの間（文字の大きさを1とする） */
const far = g => 19 / g.fs + .6;
const px = (g, v) => v * g.fs / g.kx;
const put = (g, p, t, a, gap = 1, o = {}) => { const v = unit(a); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: v[0] * gap * g.fs, dy: -v[1] * gap * g.fs, ...o }); };
/** p から to の点へのびる線の間で、いちばん広くあいている向き（度）。文字をここに置くと線に重ならない */
const open = (p, to) => { const a = to.map(q => ang(sub(q, p))).sort((x, y) => x - y); let best = [-1, 0]; a.forEach((v, i) => { const w = (i + 1 < a.length ? a[i + 1] : a[0] + 360) - v; if (w > best[0] + 1e-6) best = [w, v + w / 2]; }); return best[1]; };
/** 等しい長さの印（n 本） */
const tick = (g, p, q, n, color = INK, op = 1, k = .5) => { if (op <= 0) return; const d = M.norm(sub(q, p)), e = [-d[1], d[0]], c = lerp(p, q, k); for (let i = 0; i < n; i++) { const m = add(c, d, px(g, .3) * (i - (n - 1) / 2)); g.seg(add(m, e, px(g, .34)), add(m, e, -px(g, .34)), { color, w: 2.8, op }); } };
/** 平行の印 */
const chev = (g, p, q, op = 1, k = .5, n = 1) => { if (op <= 0) return; const z = px(g, .36), d = M.norm(sub(q, p)), e = [-d[1], d[0]]; for (let i = 0; i < n; i++) { const c = add(lerp(p, q, k), d, (i - (n - 1) / 2) * z * 1.3), b = add(c, d, -z); g.poly([add(b, e, z), add(c, d, z * .4), add(b, e, -z)], { close: false, color: INK, w: 2.8, op }); } };
/** 太い1本分。両はしを少しあけるので、2本ならべると2本に見える */
const bar = (g, p, q, color = HALF, o = {}) => { const d = M.norm(sub(q, p)), e = px(g, .34); g.seg(add(p, d, e), add(q, d, -e), { color, w: 7.5, ...o }); };
/** 角 p-O-q の印（おうぎ形）。90° のときは直角の印 */
const wedge = (g, O, p, q, color = ANG, o = {}) => { const a = ang(sub(p, O)), w = ((ang(sub(q, O)) - a + 540) % 360 + 360) % 360 - 180, r = px(g, o.r || 1.35), op = o.op ?? 1; if (op <= 0) return; if (Math.abs(Math.abs(w) - 90) < 1e-6) return g.angle(O, p, q, { right: true, color, w: 2.8, r: 24, op }); const arc = MA.range(0, 1, .05).map(t => add(O, unit(a + w * t), r)); g.poly([O, ...arc], { color: 'none', fill: color, fop: .22 * op }); g.poly(arc, { close: false, color, w: 2.8, op }); if (o.t && op === 1) put(g, O, o.t, a + w / 2, (o.r || 1.35) + .6, { color }); };
/** 小さい三角形 [頂点, m, n] を平行移動して、m が b、n が c にくる所へ置く。線分 mn は底辺 bc の上に2つならぶ。op：三角形の塗りの濃さ。part：'t' は三角形、'b' は太い線 */
const two = (g, part, [a, m, n], b, c, u1, u2, fill, op = 1) => [[u1, sub(b, m)], [u2, sub(c, n)]].forEach(([u, v]) => { if (u <= 0) return; const t = M.move([a, m, n], v, u), go = u < 1; if (part === 'b') bar(g, t[1], t[2]); else if (op > 0) g.poly(t, { fill, fop: op * (go ? .9 : .75), color: INK, w: go ? 2.4 : 1.6, op: go ? 1 : op }); });

/* ---------- 問い1：中点連結定理 ---------- */
const tourA = s => { if (s.k !== 'tri' || s.st <= 3 || s.st >= 4) return [s.tx, s.ty]; const u = prog(s.st, 4, .03, .45) - prog(s.st, 4, .55, .97); return lerp([s.tx, s.ty], s.tx > 5 ? [0, 5] : [10.5, 5], u); };
const drawTri = (g, s) => {
  const st = s.st, n = N(s), { A, B, C: c, M: m, N: q } = M.tri(...tourA(s)), side2 = C.min;
  const f1 = prog(st, 1, 0, .15), a1 = prog(st, 1, .15, .5), b1 = prog(st, 1, .5, .85), off1 = 1 - prog(st, 2, 0, .2), a2 = prog(st, 2, .25, .8), off2 = 1 - prog(st, 3, 0, .12), u1 = prog(st, 3, .12, .5), u2 = prog(st, 3, .55, .95), fade = 1 - prog(st, 4, 0, .04);
  g.poly([A, m, q], { fill: F1, fop: n >= 4 ? fade : f1, color: 'none' });
  if (n >= 3 && fade > 0) two(g, 't', [A, m, q], B, c, u1, u2, F1, fade);
  // 角
  if (n >= 1) wedge(g, A, B, c, C.gold, { op: f1 * off1, r: 2 });
  if (n >= 2) { const o = Math.min(prog(st, 2, .1, .25), off2); wedge(g, m, A, q, ANG, { op: o }); const z = lerp(m, B, a2), e = px(g, 2.3); wedge(g, z, A, add(z, [1, 0]), ANG, { op: o }); if (a2 > 0 && a2 < 1) g.poly([add(z, M.norm(sub(A, B)), e), z, add(z, [e, 0])], { close: false, color: ANG, w: 2.8, op: o }); }
  // 辺
  g.poly([A, B, c], { color: INK, w: 3.2 });
  const col = n >= 1 ? off1 : 0;
  if (col > 0) { [[A, m, B, a1, IN], [A, q, c, b1, side2]].forEach(([p, z, e, u, k]) => { bar(g, p, z, k, { op: f1 * col }); if (u > 0) bar(g, ...M.move([p, z], sub(e, z), u), k, { op: col }); }); }
  g.seg(m, q, { color: HALF, w: 5 });
  if (n >= 3) { bar(g, m, q); two(g, 'b', [A, m, q], B, c, u1, u2); }
  const tk = n === 1 ? 1 - f1 : n === 2 ? 1 - off1 : 1; [[A, m, 1], [m, B, 1], [A, q, 2], [q, c, 2]].forEach(([p, z, k]) => tick(g, p, z, k, INK, tk));
  const ch = n < 2 ? 0 : prog(st, 2, .82, 1); chev(g, m, q, ch, .55); chev(g, B, c, ch, n >= 3 ? .25 : .55);
  [m, q].forEach(p => g.pt(...p, { r: 4.6 }));
  put(g, A, 'A', open(A, [B, c]), far(g)); put(g, B, 'B', 225, .95); put(g, c, 'C', 315, .95); put(g, m, 'M', ang([-A[1], A[0]]), 1.1); put(g, q, 'N', ang([A[1], M.BASE - A[0]]), 1.05);
};

/* ---------- 問い2：四角形の中点 ---------- */
const quadOf = s => [['a', 0], ['b', 1], ['c', 2], ['d', 3]].map(([k]) => [s[k + 'x'], s[k + 'y']]), NAME = ['A', 'B', 'C', 'D'], NM = ['P', 'Q', 'R', 'S'];
const opened = s => s.k === 'quad' ? prog(s.st, 2, .45, 1) - prog(s.st, 5, .05, .75) : 0;
const drawQuad = (g, s) => {
  const st = s.st, n = N(s), base = quadOf(s), V = n === 7 && st < 7 ? M.tour(base, prog(st, 7, .03, .42) - prog(st, 7, .58, .97)) : base, W = M.mids(V), sp = M.split(V), o = opened(s), lo = sp.low.map(t => t * o), hi = sp.up.map(t => t * o);
  const [A, B, c] = M.move(V.slice(0, 3), lo), [A2, c2, D] = M.move([V[0], V[2], V[3]], hi), [P, Q] = M.move(W.slice(0, 2), lo), [R, S] = M.move(W.slice(2), hi), dent = M.dent(V), joined = o === 0;
  const tint = prog(st, 2, .15, .4) * (1 - prog(st, 6, 0, .15)), ink = { color: INK, w: 3.2 };
  // 塗り
  const inFill = n === 1 ? prog(st, 1, .8, 1) : n === 2 ? 1 - prog(st, 2, 0, .2) : n >= 7 ? 1 : 0;
  if (tint > 0) { g.poly([A, B, c], { fill: F1, fop: tint, color: 'none' }); g.poly([A2, c2, D], { fill: F2, fop: tint * (dent >= 0 ? .85 : 1), color: 'none' }); }
  if (inFill > 0) g.poly(W, { fill: FIN, fop: inFill * .8, color: 'none' });
  const w6 = prog(st, 6, .2, .9), v6 = sub(S, P), a6 = add(P, v6, w6), b6 = add(Q, v6, w6); if (n === 6 && w6 > 0) g.poly([P, Q, b6, a6], { fill: FIN, fop: .8, color: 'none' }); // PQ が通ったあと
  // 中点連結定理：小さい三角形を底辺のはしへ移す
  const keep = 1 - prog(st, 5, 0, .15), u = [prog(st, 3, .15, .5), prog(st, 3, .55, .92), prog(st, 4, .15, .5), prog(st, 4, .55, .92)], on3 = n >= 3, on4 = n >= 4, acBar = n === 6 ? 1 - prog(st, 6, 0, .15) : n < 6 ? 1 : 0;
  // 対角線 AC
  if (n >= 2) { const d = prog(st, 2, 0, .3), k = prog(st, 6, 0, .15); if (k < 1) { g.seg(A, lerp(A, c, d), { ...ink, op: 1 - k }); if (!joined) g.seg(A2, c2, ink); } }
  if (on3 && acBar > 0) two(g, 't', [B, P, Q], A, c, u[0], u[1], '#bccfea', keep);
  if (on4 && acBar > 0) two(g, 't', [D, S, R], A2, c2, u[2], u[3], '#eed390', keep);
  // 四角形の辺
  g.poly([A, B, c], { ...ink, close: false }).poly([c2, D, A2], { ...ink, close: false });
  if (n < 6) { if (on3) two(g, 'b', [B, P, Q], A, c, u[0], u[1]); if (on4) two(g, 'b', [D, S, R], A2, c2, u[2], u[3]); }
  if (n === 6 && acBar > 0) { const z = mid(A, c); bar(g, A, z, HALF, { op: acBar }); bar(g, z, c, HALF, { op: acBar }); }
  // 中点を結んだ線
  const E = [[P, Q], [Q, R], [R, S], [S, P]], f = prog(st, 1, .03, .75) * 4, gone = 1 - prog(st, 2, .2, .42), line = { color: IN, w: 4.4 };
  if (n === 1) E.forEach(([p, q], i) => f > i && g.seg(p, lerp(p, q, Math.min(1, f - i)), line));
  if (n === 2) E.forEach(([p, q], i) => (i % 2 ? gone > 0 && g.seg(p, q, { ...line, op: gone }) : g.seg(p, q, line)));
  if (n >= 3 && n < 7) { bar(g, P, Q); if (n === 3) g.seg(S, R, line); else bar(g, S, R); }
  if (n === 6) { if (w6 > 0) { g.seg(P, a6, line).seg(Q, b6, line); bar(g, P, Q); bar(g, S, R); if (w6 < 1) bar(g, a6, b6); } }
  if (n === 7) { g.seg(Q, R, line).seg(S, P, line); bar(g, P, Q); bar(g, S, R); }
  if (n >= 6) g.seg(A, c, { color: HALF, w: 2.6, dash: true, op: prog(st, 6, 0, .15) });
  // 平行の印
  const c3 = prog(st, 3, 0, .12), c4 = prog(st, 4, 0, .12); if (n >= 3) { chev(g, P, Q, c3); if (n >= 4) chev(g, S, R, c4); if (n < 6) { chev(g, A, c, c3, .25); if (n >= 4 && !joined) chev(g, A2, c2, c4, .25); } }
  // 中点の印
  const tk = n < 2 ? 1 : 0; if (tk) [1, 2, 3].forEach(i => { tick(g, V[i - 1], W[i - 1], i, C.gray); tick(g, W[i - 1], V[i], i, C.gray); }); if (tk) [[V[3], W[3]], [W[3], V[0]]].forEach(([p, q]) => g.circle(mid(p, q), px(g, .24), { color: C.gray, w: 2.6, fill: '#fff', fop: 1 }));
  [P, Q, R, S].forEach(p => g.pt(...p, { r: 4.8 }));
  // 文字
  const lab = (p, t, to, d = 1.02) => put(g, p, t, open(p, to), d);
  if (joined) { V.forEach((p, i) => lab(p, NAME[i], [V[(i + 1) % 4], V[(i + 3) % 4]], i === dent ? 1.02 : far(g))); /* へこんだ頂点だけは、PQ などの線に重ならないように近くに置く */ W.forEach((p, i) => lab(p, NM[i], [V[i], V[(i + 1) % 4], ...(n === 5 ? [W[i ^ 1]] : [W[(i + 1) % 4], W[(i + 3) % 4]])])); }
  else { lab(A, 'A', [B, c]); lab(B, 'B', [A, c]); lab(c, 'C', [A, B]); if (M.dist(A, A2) > px(g, 1.7)) { lab(A2, 'A', [c2, D]); lab(c2, 'C', [A2, D]); } lab(D, 'D', [A2, c2]); lab(P, 'P', [A, B, Q]); lab(Q, 'Q', [B, c, P]); lab(R, 'R', [c2, D, S]); lab(S, 'S', [D, A2, R]); }
};

/* ---------- 問い3：対角線と形 ---------- */
const drawCut = (g, s) => {
  const st = s.st, n = N(s), { O, V } = M.cut(s.b, s.x), [A, B, c, D] = V, W = M.mids(V), [P, Q, R, S] = W, eq = s.b === M.AC, pe = s.x === 90, last = prog(st, 3, 0, .2);
  g.poly(W, { fill: FIN, fop: .6, color: 'none' }); g.poly(V, { color: INK, w: 3.2 });
  g.seg(A, c, { color: HALF, w: 3 }).seg(B, D, { color: HALF2, w: 3 });
  const sides = [[P, Q, HALF], [S, R, HALF], [Q, R, HALF2], [P, S, HALF2]], to = [sub(c, Q), sub(A, S), sub(B, Q), sub(D, S)], k = prog(st, 1, 0, .1);
  if (k < 1) g.poly(W, { color: IN, w: 4.4 });
  if (k > 0) sides.forEach(([p, q, col], i) => { const u = prog(st, 1, .1 + .22 * i, .28 + .22 * i); bar(g, p, q, col, { op: k }); if (u > 0 && last < 1) { const [a, b] = M.move([p, q], to[i], u); bar(g, a, b, col, { op: 1 - last }); } });
  // 角
  if (n >= 2) { const u = prog(st, 2, .15, .9), v = sub(Q, O); wedge(g, O, A, D, ANG, { t: pe ? '' : 'x' }); if (u > 0 && !(n === 3 && pe && last === 1)) { const T = M.move([O, A, D], v, u); if (u < 1) g.seg(T[0], add(T[0], M.norm(sub(A, O)), px(g, 2.4)), { color: ANG, w: 2.6 }).seg(T[0], add(T[0], M.norm(sub(D, O)), px(g, 2.4)), { color: ANG, w: 2.6 }); wedge(g, ...T, ANG, { t: pe || u < 1 ? '' : 'x' }); } }
  if (n === 3 && last === 1) { if (pe) W.forEach((p, i) => wedge(g, p, W[(i + 1) % 4], W[(i + 3) % 4])); sides.forEach(([p, q], i) => tick(g, p, q, eq || i < 2 ? 1 : 2, INK)); }
  W.forEach(p => g.pt(...p, { r: 4.8 })); g.pt(...O, { r: 4 });
  V.forEach((p, i) => put(g, p, NAME[i], open(p, [V[(i + 1) % 4], V[(i + 3) % 4]]), i === 3 ? far(g) : 1.02)); W.forEach((p, i) => put(g, p, NM[i], open(p, [V[i], V[(i + 1) % 4], W[(i + 1) % 4], W[(i + 3) % 4]]), 1.02));
  put(g, O, 'O', ang(add(M.norm(c), M.norm(s.x <= 90 ? D : B))), 1.1);
};

/* ---------- 枠。余白は文字の大きさで決める ---------- */
const bounds = ps => [Math.min(...ps.map(p => p[0])), Math.max(...ps.map(p => p[0])), Math.min(...ps.map(p => p[1])), Math.max(...ps.map(p => p[1]))];
const TX = [-1, 11], TY = [4, 8.5], BD = [5, 9], XR = [60, 120], CUT = bounds(BD.flatMap(b => MA.range(...XR, 10).flatMap(x => M.cut(b, x).V)));
const view = (s, w, h) => {
  const f = MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), Z = 6, u = opened(s); let b = { tri: [...TX, 0, TY[1]], quad: [0, M.BOX[0], 0, M.BOX[1]], cut: CUT }[s.k];
  if (u > 0) { const V = quadOf(s), { low, up } = M.split(V); b = bounds([...M.move(V.slice(0, 3), low), ...M.move([V[0], V[2], V[3]], up)]).map((v, i) => b[i] + (v - b[i]) * u); }
  const e = 1.55 * f + (19 - .05 * f) * (1 - u), k = Math.min((w - 2 * e) / (b[1] - b[0]), (h - 2 * e) / (b[3] - b[2])), cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, X = (w / 2 - Z) / k, Y = (h / 2 - Z) / k;
  return { x: [cx - X, cx + X], y: [cy - Y, cy + Y], equal: true, pad: [Z, Z, Z, Z] };
};
const plot = { ratio: .92, view, draw: (g, s) => ({ tri: drawTri, quad: drawQuad, cut: drawCut })[s.k](g, s), handles: s => {
  const still = Math.abs(s.st - Math.round(s.st)) < 1e-9; if (!still) return [];
  if (s.k === 'tri') return [{ x: s.tx, y: s.ty, name: '点Aを動かす', move: (x, y) => ({ tx: x, ty: y }) }];
  if (s.k === 'quad') return opened(s) ? [] : quadOf(s).map((p, i) => ({ x: p[0], y: p[1], name: `点${NAME[i]}を動かす`, move: (x, y) => { const k = 'abcd'[i]; return { who: k, [k + 'x']: x, [k + 'y']: y }; } }));
  const D = M.cut(s.b, s.x).V[3]; return [{ x: D[0], y: D[1], name: '点Dを動かす', move: (x, y) => ({ b: M.len([x, y]) * s.b / M.len(D), x: s.x - ((ang([x, y]) - ang(D) + 540) % 360) + 180 }) }]; } };

/* ---------- 文 ---------- */
const R = t => `\\mathrm{${t}}`, r$ = t => `$${R(t)}$`, tr = t => `$\\triangle${R(t)}$`, par = (a, b) => `{${R(a)}\\,/\\!/\\,${R(b)}}`, half = (a, b) => `{${R(a)}=\\dfrac{1}{2}${R(b)}}`, AN = t => `\\angle${R(t)}`, list = t => `$${[...t].map(R).join(',\\ ')}$`, Q4 = `四角形 ${r$('ABCD')}`, P4 = `四角形 ${r$('PQRS')}`;
const KIND = { para: '平行四辺形', rhomb: 'ひし形', rect: '長方形', square: '正方形' }, kindOf = s => M.kind(M.mids(M.cut(s.b, s.x).V)), EQ = `$${R('AC')}=${R('BD')}$`, PE = `$${R('AC')}\\perp${R('BD')}$`;
const STEPS = {
  tri: () => [
    `${r$('M')} は辺 ${r$('AB')} の中点、${r$('N')} は辺 ${r$('AC')} の中点。`,
    `${r$('AB')} は ${r$('AM')} の2倍、${r$('AC')} は ${r$('AN')} の2倍。$${AN('A')}$ は共通。2組の辺の比とその間の角がそれぞれ等しいから ${tr('AMN')}∽${tr('ABC')}`,
    `相似な図形の対応する角は等しいから $${AN('AMN')}=${AN('ABC')}$<br>同位角が等しいので $${par('MN', 'BC')}$`,
    `相似比は $1:2$。${r$('BC')} は、ちょうど ${r$('MN')} の2つ分。<br>$${half('MN', 'BC')}$`,
    `${r$('A')} をどこに動かしても、${r$('MN')} は ${r$('BC')} に平行で、長さは ${r$('BC')} の半分のまま。`],
  quad: s => { const d = M.dent(quadOf(s)), out = d === 1 || d === 3; return [
    `${list('PQRS')} は、辺 ${list(['AB', 'BC', 'CD', 'DA'])} の中点。`,
    `中点を順に結ぶと、平行四辺形に見える。${r$('ABCD')} がどんな四角形でも、そうなるか。`,
    out ? `へこんだ四角形では、対角線 ${r$('AC')} は外側を通る。${tr('ABC')} と ${tr('DAC')} を取り出す。` : `対角線 ${r$('AC')} をひいて、${tr('ABC')} と ${tr('DAC')} に分ける。`,
    `${tr('ABC')} で中点連結定理。${r$('AC')} は ${r$('PQ')} の2つ分。<br>$${par('PQ', 'AC')},\\ ${half('PQ', 'AC')}$`,
    `${tr('DAC')} でも中点連結定理。${r$('AC')} は ${r$('SR')} の2つ分。<br>$${par('SR', 'AC')},\\ ${half('SR', 'AC')}$`,
    `もとにもどすと、${r$('AC')} は同じ1本の線分。だから<br>$${par('PQ', 'SR')},\\ {${R('PQ')}=${R('SR')}}$`,
    `${r$('PQ')} を平行移動すると ${r$('SR')} に重なる。1組の対辺が平行で長さが等しいから、${P4} は平行四辺形。`,
    `頂点を動かしても、へこんだ四角形にしても、わけは同じ。${P4} は、いつも平行四辺形になる。`]; },
  cut: s => [
    `${P4} は平行四辺形。対角線 ${r$('AC')} と ${r$('BD')} をひく。`,
    `中点連結定理から、${list(['PQ', 'SR'])} は ${r$('AC')} の半分、${list(['QR', 'PS'])} は ${r$('BD')} の半分。`,
    `${r$('QP')} は ${r$('AC')} に、${r$('QR')} は ${r$('BD')} に平行。だから、$x$ を平行移動すると $${AN('PQR')}$ に重なる。`,
    { para: `${r$('AC')} と ${r$('BD')} は長さがちがい、垂直でもない。${P4} は平行四辺形。`, rhomb: `${EQ} だから、その半分の4つの辺は等しい。<br>${P4} は<b>ひし形</b>。`, rect: `${PE} だから、4つの角は $90^\\circ$。<br>${P4} は<b>長方形</b>。`, square: `4つの辺が等しく、4つの角は $90^\\circ$。<br>${P4} は<b>正方形</b>。` }[kindOf(s)]]
};
const MS = { tri: [0, 3600, 3000, 4000, 6000], quad: [0, 2800, 3200, 4200, 4200, 2400, 3200, 7600], cut: [0, 6000, 3000, 1200] }, is = k => s => s.k === k, deg = '^\\circ';
const coord = (k, i) => [['x', '左右', 0], ['y', '上下', 1]].map(([d, t, j]) => ({ key: k + d, label: `$${R(NAME[i])}$ の${t}`, name: `点${NAME[i]}の${t}の位置`, min: 0, max: M.BOX[j], step: M.STEP, init: M.V0[i][j], when: s => s.k === 'quad' && s.who === k }));

/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-midpoints', subject: 'J3', unit: '相似な図形',
  title: '中点連結定理と四角形',
  lead: '四角形の4つの辺の中点を結ぶと、いつも平行四辺形になる。そのわけを、対角線で2つの三角形に分けて、中点連結定理で説明する。',
  problem: s => ({
    tri: `${tr('ABC')} の辺 ${list(['AB', 'AC'])} の中点を ${list('MN')} とする。線分 ${r$('MN')} と辺 ${r$('BC')} には、どんな関係があるか。そのわけも答えなさい。`,
    quad: `${Q4} の辺 ${list(['AB', 'BC', 'CD', 'DA'])} の中点を ${list('PQRS')} とする。${P4} は、いつも平行四辺形か。そのわけも答えなさい。`,
    cut: `$${R('AC')}=8$ cm の${Q4} の各辺の中点を結んだ${P4} が、ひし形、長方形、正方形になるのは、対角線がどんなときか。`
  })[s.k],
  vary: s => ({ tri: `頂点 ${r$('A')} の位置（辺 ${r$('BC')} はそのまま）`, quad: `頂点 ${list('ABCD')} の位置（へこんだ四角形にもできる）`, cut: `対角線 ${r$('BD')} の長さと、$x$（対角線のつくる角 $${AN('AOD')}$）` })[s.k],
  params: [
    { key: 'k', type: 'choice', pick: true, label: '問い', init: 'tri', options: [['tri', '中点連結定理'], ['quad', '四角形の中点'], ['cut', '対角線と形']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => MS[s.k][n], steps: s => STEPS[s.k](s) },
    { key: 'tx', label: `${r$('A')} の左右`, name: '点Aの左右の位置', min: TX[0], max: TX[1], step: .5, init: 3.5, when: is('tri') },
    { key: 'ty', label: `${r$('A')} の上下`, name: '点Aの上下の位置', min: TY[0], max: TY[1], step: .5, init: 8, when: is('tri') },
    { key: 'who', type: 'choice', keep: true, label: '動かす頂点', init: 'd', options: NAME.map(t => [t.toLowerCase(), r$(t)]), when: is('quad') },
    ...coord('a', 0), ...coord('b', 1), ...coord('c', 2), ...coord('d', 3),
    { key: 'b', label: r$('BD'), name: 'BDの長さ', min: BD[0], max: BD[1], step: 1, init: 6, marks: [BD[0], [M.AC, '8＝AC'], BD[1]], show: v => `${v}\\ \\mathrm{cm}`, when: is('cut') },
    { key: 'x', label: '$x$', name: '対角線のつくる角', min: XR[0], max: XR[1], step: 10, init: 70, marks: [XR[0], 90, XR[1]], show: v => v + deg, when: is('cut') }
  ],
  normalize: s => { if (s.k !== 'quad') return {}; const V = quadOf(s); if (M.fits(V)) return {}; return Object.fromEntries(M.snap(V, 'abcd'.indexOf(s.who)).flatMap((p, i) => [['abcd'[i] + 'x', p[0]], ['abcd'[i] + 'y', p[1]]])); },
  plots: [plot],
  cases: s => { if (s.k !== 'cut' || s.st < 3) return { groups: [] }; const k = kindOf(s), it = (when, t) => ({ when, then: KIND[t], on: k === t }); return { groups: [{ title: `対角線と、${P4} の形`, items: [it('どちらでもない', 'para'), it(EQ, 'rhomb'), it(PE, 'rect'), it('両方', 'square')] }] }; },
  points: [
    `<b>中点連結定理</b>：${tr('ABC')} の辺 ${list(['AB', 'AC'])} の中点を ${list('MN')} とすると $${par('MN', 'BC')},\\ ${half('MN', 'BC')}$`,
    '四角形の4つの辺の中点を順に結ぶと、いつも<b>平行四辺形</b>になる。',
    'わけを説明するときは、対角線をひいて三角形をつくり、中点連結定理を使う。',
    `${EQ} なら<b>ひし形</b>、${PE} なら<b>長方形</b>、両方なら<b>正方形</b>になる。`
  ],
  exercises: [
    { level: '基本', q: `${tr('ABC')} の辺 ${list(['AB', 'AC'])} の中点を、それぞれ ${list('MN')} とする。$${R('BC')}=14$ cm、$${AN('ABC')}=65${deg}$ のとき、${r$('MN')} の長さと $${AN('AMN')}$ の大きさを求めなさい。`, hint: `$${par('MN', 'BC')}$ から、等しい角を見つける。`,
      a: `<p>中点連結定理から $${R('MN')}=\\dfrac{1}{2}\\times14=7$（cm）</p><p>$${par('MN', 'BC')}$ で、同位角は等しいから $${AN('AMN')}=65${deg}$</p>`, show: { k: 'tri', st: 3 } },
    { level: '基本', q: `${tr('ABC')} で、$${R('AB')}=10$ cm、$${R('BC')}=12$ cm、$${R('CA')}=8$ cm である。辺 ${list(['BC', 'CA', 'AB'])} の中点を、それぞれ ${list('DEF')} とするとき、${tr('DEF')} の周の長さを求めなさい。`, hint: `${list(['EF', 'FD', 'DE'])} は、それぞれどの辺の半分になるか。`,
      a: `<p>$${half('EF', 'BC')}=6$、$${half('FD', 'CA')}=4$、$${half('DE', 'AB')}=5$</p><p>周の長さは $6+4+5=15$（cm）</p>` },
    { level: '標準', q: `長方形 ${r$('ABCD')} の対角線の長さは $10$ cm である。4つの辺の中点を順に結んでできる四角形はどんな四角形か。また、その周の長さを求めなさい。`, hint: '長方形の2本の対角線の長さは等しい。',
      a: `<p>長方形の対角線は ${EQ}。中点を結んだ四角形の辺は、どれも対角線の半分で $5$ cm になる。4つの辺が等しいので、ひし形。</p><p>周の長さは $5\\times4=20$（cm）</p>`, show: { k: 'cut', st: 3, b: 8, x: 70 } },
    { level: '標準', q: `$${par('AD', 'BC')}$ の台形 ${r$('ABCD')} で、$${R('AD')}=6$ cm、$${R('BC')}=10$ cm である。辺 ${list(['AB', 'DC'])} の中点を、それぞれ ${list('MN')} とするとき、線分 ${r$('MN')} の長さを求めなさい。`, hint: `対角線 ${r$('AC')} をひき、その中点を ${r$('L')} とする。`,
      a: `<p>対角線 ${r$('AC')} の中点を ${r$('L')} とする。${tr('ABC')} で $${par('ML', 'BC')}$、$${half('ML', 'BC')}=5$</p><p>${tr('CDA')} で $${par('LN', 'AD')}$、$${half('LN', 'AD')}=3$</p><p>$${par('AD', 'BC')}$ だから、${list('MLN')} は一直線上にならぶ。$${R('MN')}=5+3=8$（cm）</p>` },
    { level: '発展', q: `$${R('AB')}=${R('CD')}$ の${Q4} で、辺 ${r$('AD')}、辺 ${r$('BC')}、対角線 ${r$('BD')} の中点を、それぞれ ${list('MNL')} とする。$${AN('ABD')}=30${deg}$、$${AN('BDC')}=80${deg}$ のとき、$${AN('LMN')}$ の大きさを求めなさい。`, hint: `${tr('DAB')} と ${tr('BCD')} で中点連結定理を使うと、${tr('LMN')} はどんな三角形か。`,
      a: `<p>$${half('ML', 'AB')}$、$${half('LN', 'CD')}$ で $${R('AB')}=${R('CD')}$ だから、${tr('LMN')} は $${R('LM')}=${R('LN')}$ の二等辺三角形。</p><p>$${par('ML', 'AB')}$ から $${AN('MLD')}=30${deg}$。$${par('LN', 'DC')}$ から $${AN('BLN')}=80${deg}$ なので $${AN('DLN')}=180${deg}-80${deg}=100${deg}$</p><p>$${AN('MLN')}=30${deg}+100${deg}=130${deg}$ だから $${AN('LMN')}=\\dfrac{180${deg}-130${deg}}{2}=25${deg}$</p>` }
  ].map(e => ({ ...e, q: nz(e.q) })),
  thumb: { k: 'quad', st: 7 }
});
})();
