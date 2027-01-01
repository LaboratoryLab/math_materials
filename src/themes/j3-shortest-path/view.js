(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j3-shortest-path'], PI = Math.PI;
// 色の意味：橙＝辺BCを通るひも（円錐のひもも）、紫＝辺BFを通るひも、緑＝展開図で A と G を結ぶ線分、青＝長さを求める直角三角形、金＝底面の円周と同じ長さの弧・中心角、桃＝動かす点 P
const ROPE = { bc: C.max, bf: C.sub, cone: C.max }, GRN = C.min, HALO = '#8fd6cd', BLUE = C.main, PNK = C.accent, LINE = '#33415c';
const TOP = '#dbe7fd', LEFT = '#dff1e4', RIGHT = '#fdf1d6', OUT = '#dbe7fd', IN = '#f1f5fb';
/** 何番の段階で何が起きるか */
const AT = { bc: { open: 1, bar: 2, seg: 3, fit: 4, calc: 5 }, bf: { open: 1, bar: 2, seg: 3, fit: 4, calc: 5, both: 6 }, cone: { open: 1, ang: 2, bar: 3, seg: 4, fit: 5, calc: 6 } };
const KEY = { bc: 'p', bf: 'q', cone: 't' }, INIT = { p: 5, q: 3, t: { 2: 6, 3: 5, 4: 11 } };
const first = s => s.k === 'cone' ? INIT.t[s.r] : INIT[KEY[s.k]], best = s => s.k === 'cone' ? M.mid(s.r) : M.best[s.k], N = s => Math.ceil(s.st - 1e-6);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), same = (x, y) => Math.abs(x - y) < 1e-6;
/** いまの点 P（円錐では Q）の位置。「線分の上に動かす」段階の途中は、その前の位置から動いてくる */
const pos = s => { const n = AT[s.k].fit, v = s.k === 'cone' ? M.snap(s.r, s.t) : s[KEY[s.k]]; if (s.st > n - 1 && s.st < n) return MA.clamp((s.v0 ?? first(s)) + (best(s) - (s.v0 ?? first(s))) * prog(s.st, n, .1, .9), 0, 12); return AT[s.k].both ? v + (best(s) - v) * prog(s.st, AT[s.k].both, 0, .12) : v; };
const hit = s => same(pos(s), best(s));
const GOLD = C.gold;

/* ---------- 部品（座標は px、上向き） ---------- */
const put = (b, u) => p => [b[0] + u * p[0], b[1] + u * p[1]];
const lab = (g, p, t, dx, dy, o = {}) => g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: dx * g.fs, dy: -dy * g.fs, ...o });
const dotAt = (g, p, c = C.ink, r = 6) => g.pt(p[0], p[1], { color: c, r });
const face = (g, q, c) => g.poly(q, { fill: c, fop: 1, color: 'none' });
const away = (p, c) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; return [(p[0] - c[0]) / l, (p[1] - c[1]) / l]; };
/** のばしたひも（上の段）と線分（下の段）、線分の端をしめす点線 */
function bars(g, s, L, net, q, col, names) {
  const k = AT[s.k], st = s.st, u = L.u, a = u * M.dist(q.A, q.P), b = u * M.dist(q.P, q.G), c = u * M.dist(q.A, q.G), x = L.bx, f = g.fs;
  const two = [[net(q.A), net(q.P)], [net(q.P), net(q.G)]], go = [prog(st, k.bar, 0, .5), prog(st, k.bar, .45, .95)], to = [[[x, L.y1], [x + a, L.y1]], [[x + a, L.y1], [x + a + b, L.y1]]], over = k.both ? 1 - prog(st, k.both, 0, .12) : 1;
  const sg = prog(st, k.seg, .5, .95), done = sg === 1 && over > 0;
  if (done) g.seg([x + c, L.y1 + f * .5], [x + c, L.y2 - f * .45], { color: C.gray, w: 2, dash: true, op: over });
  if (sg > 0 && over > 0) { const v = M.carry([net(q.A), net(q.G)], [[x, L.y2], [x + c, L.y2]], sg); g.seg(...v, { color: GRN, w: 5, op: over }); }
  go.forEach((e, i) => { if (e > 0) g.seg(...M.carry(two[i], to[i], e), { color: col, w: 5.5 }); });
  if (go[1] === 1 && names) { dotAt(g, [x, L.y1], C.ink, 5); dotAt(g, [x + a + b, L.y1], C.ink, 5); dotAt(g, [x + a, L.y1], PNK, 6); lab(g, [x, L.y1], names[0], 0, .9, { size: .95 }); lab(g, [x + a, L.y1], names[1], 0, .9, { size: .95, color: PNK, bold: true }); lab(g, [x + a + b, L.y1], names[2], 0, .9, { size: .95 }); }
  return { x, c, over };
}
/** 展開図の上のひも。A と G を結ぶ線分は、ひもが重なっても見えるように太くうすい色で下にしく */
function netRope(g, s, net, q, col, w = 5.5) {
  const k = AT[s.k], grow = prog(s.st, k.seg, 0, .42), over = k.both ? 1 - prog(s.st, k.both, 0, .12) : 1; if (grow > 0 && over > 0) { const a = net(q.A), b = net(q.G); g.seg(a, mix(a, b, grow), { color: hit(s) ? HALO : GRN, w: hit(s) ? 13 : 4, op: over }); }
  g.poly([net(q.A), net(q.P), net(q.G)], { close: false, color: col, w });
}

/* ---------- 直方体 ---------- */
const TOPQ = [[0, 0], [6, 0], [6, 2], [0, 2]], RQ = [[0, 0], [6, 0], [6, -4], [0, -4]], LQ = [[0, 0], [-2, 0], [-2, -4], [0, -4]];
function drawBox(g, s, w, h) {
  const k = s.k, st = s.st, K = AT[k], f = g.fs, L = M.layout(k, 0, w, h, f), V = M.V, col = ROPE[k], z = prog(st, 1, 0, .25), S = mix(L.S0, L.S, z), uS = L.u0 + (L.u - L.u0) * z, P = put(S, uS), q = M.rope(k, pos(s)), v = pos(s);
  const fly = prog(st, 1, .25, .55), op = prog(st, 1, .5, 1), both = K.both ? st - K.both + 1 : 0, qc = M.rope('bc', M.best.bc);
  /* 見取図 */
  const E = (a, b, o = {}) => g.seg(P(V[a]), P(V[b]), { color: LINE, w: 2.6, ...o });
  face(g, ['A', 'B', 'C', 'D'].map(i => P(V[i])), TOP); face(g, ['A', 'B', 'F', 'E'].map(i => P(V[i])), LEFT); face(g, ['B', 'C', 'G', 'F'].map(i => P(V[i])), RIGHT);
  for (const i of 'DEG') E(i, 'H', { dash: true, w: 1.8, color: C.gray });
  for (const e of ['AB', 'BC', 'CD', 'DA', 'AE', 'BF', 'CG', 'EF', 'FG']) E(e[0], e[1]);
  if (both > 0 && prog(st, K.both, 0, .2) > 0) { const e = prog(st, K.both, 0, .2), p = [V.A, M.at(qc.P[0], 0, 0), V.G].map(P); g.poly(p, { close: false, color: ROPE.bc, w: 5, op: e }); }
  const Ps = k === 'bc' ? M.at(v, 0, 0) : M.at(0, 0, -v); g.poly([V.A, Ps, V.G].map(P), { close: false, color: col, w: 5.5 });
  const c0 = P(mix(V.A, V.G, .5)), dir = { A: [-.75, .45], B: [.2, -.85], C: [.8, .3], D: [.1, .8], E: [-.75, -.2], F: [-.1, -.9], G: [.8, -.3], H: [-.1, -.8] };
  if (k === 'bf') { dir.B = both > 0 ? [.6, -.65] : [.1, 1]; dir.H = [.55, .5]; } for (const i in dir) lab(g, P(V[i]), i, ...dir[i]);
  const M2 = (a, b) => P(mix(V[a], V[b], .5)), o2 = { color: '#475569' };
  lab(g, M2('E', 'F'), '2 cm', -1.15, -.65, o2); lab(g, M2('A', 'D'), '6 cm', -.45, .8, o2); lab(g, M2('A', 'E'), '4 cm', -1.45, 0, o2);
  dotAt(g, P(V.A)); dotAt(g, P(V.G)); dotAt(g, P(Ps), PNK, 7); if (k === 'bc') lab(g, P(Ps), 'P', .1 - .6 * clamp(v - 3, 0, 1), .9, { color: PNK, bold: true }); else if (both <= 0) lab(g, P(Ps), 'P', .95, .5, { color: PNK, bold: true });
  if (fly <= 0) return;
  /* 取り出した2つの面 */
  const F = M.fold(k, op), B = mix(L.S, L.N, fly), T = put(B, L.u), net = p => T(F(p[0], p[1])), fl = k === 'bc' ? [[TOPQ, TOP], [RQ, RIGHT]] : [[LQ, LEFT], [RQ, RIGHT]];
  if (both > 0) { const t = prog(st, K.both, .12, .42), e = prog(st, K.both, .18, .48), G = M.lid(e), Q = put(mix(L.S, L.N, t), L.u), m = TOPQ.map(p => Q(G(p[0], p[1]))); if (t > 0) { face(g, m, TOP); g.poly(m, { color: LINE, w: 2.6 }); g.seg(Q(G(...qc.A)), Q(G(...qc.P)), { color: ROPE.bc, w: 5.5 }); if (e === 1) { lab(g, m[3], 'A', -.75, .25); lab(g, m[2], 'D', .75, .25); } } }
  for (const [p, c] of fl) { face(g, p.map(net), c); g.poly(p.map(net), { color: LINE, w: 2.6 }); }
  const calc = prog(st, K.calc, 0, .5) * (both > 0 ? 1 - prog(st, K.both, 0, .12) : 1), R = k === 'bc' ? [0, -4] : [-2, -4];
  if (calc > 0) { g.poly([q.A, R, q.G].map(net), { fill: BLUE, fop: .13 * calc, color: 'none' }); g.poly([q.A, R, q.G].map(net), { close: false, color: BLUE, w: 5.5, op: calc }); g.angle(net(R), net(q.A), net(q.G), { right: true, color: BLUE, r: 22, w: 2.4, op: calc }); }
  netRope(g, s, net, q, col);
  const un = both > 0 ? prog(st, K.both, .48, .55) : 0; if (un > 0) g.seg(net(qc.P), net(qc.G), { color: ROPE.bc, w: 5.5, op: un });
  dotAt(g, net(q.A)); dotAt(g, net(q.G)); dotAt(g, net(q.P), PNK, 7);
  if (un > 0) { dotAt(g, net(qc.P), ROPE.bc, 6); dotAt(g, net(qc.A)); }
  if (op === 1) {
    const bl = { color: BLUE, bold: true }, n = k === 'bc' ? { A: [q.A, -.75, .25], B: [[0, 0], -.75, 0], F: [[0, -4], -.75, -.35], D: [[6, 2], .75, .25], C: [[6, 0], .75, 0], G: [q.G, .8, -.35] } : { A: [q.A, -.75, .35], B: [[0, 0], -.55, .8], C: [[6, 0], .75, .35], E: [[-2, -4], -.75, -.35], F: [[0, -4], 0, -.9], G: [q.G, .8, -.35] };
    for (const i in n) lab(g, net(n[i][0]), i, n[i][1], n[i][2]);
    if (k === 'bc') lab(g, net(q.P), 'P', .55 + .35 * clamp(1 - v, 0, 1) - 1.15 * clamp(v - 5, 0, 1), .8, { color: PNK, bold: true }); else lab(g, net(q.P), 'P', .75, .7, { color: PNK, bold: true });
    if (calc > .5) { if (k === 'bc') { lab(g, net([0, 1]), '2', -.65, 0, bl); lab(g, net([0, -2]), '4', -.65, 0, bl); lab(g, net([3, -4]), '6', 0, -.85, bl); } else { lab(g, net([-2, -2]), '4', -.65, 0, bl); lab(g, net([-1, -4]), '2', 0, -.85, bl); lab(g, net([3, -4]), '6', 0, -.85, bl); } }
  }
  /* 下にならべた長さ */
  const r = st > K.bar - 1 ? bars(g, s, L, net, q, col, both > 0 ? null : ['A', 'P', 'G']) : null;
  if (both > 0) { const c = L.u * M.dist(qc.A, qc.G), e = prog(st, K.both, .58, .95); if (e > 0) g.seg(...M.carry([net(qc.A), net(qc.G)], [[r.x, L.y2], [r.x + c, L.y2]], e), { color: ROPE.bc, w: 5.5 });
    if (e === 1) { g.seg([r.x + c, L.y1 + f * .5], [r.x + c, L.y2 - f * .45], { color: C.gray, w: 2, dash: true }); lab(g, [r.x + r.c, L.y1], '辺BF', .6, .1, { anchor: 'l', color: ROPE.bf, bold: true }); lab(g, [r.x + r.c, L.y2], '辺BC', .6, -.1, { anchor: 'l', color: ROPE.bc, bold: true }); } }
}

/* ---------- 円錐 ---------- */
function drawCone(g, s, w, h) {
  const st = s.st, r = s.r, K = AT.cone, f = g.fs, L = M.layout('cone', r, w, h, f), col = ROPE.cone, z = prog(st, 1, 0, .2), fly = prog(st, 1, .2, .42), op = prog(st, 1, .4, 1), q = M.loop(r, pos(s)), arcOn = prog(st, K.ang, 0, .3) * (1 - prog(st, K.bar, 0, .25));
  const body = (S, T, o) => { // o.base：底面もかく（見取図）。そうでなければ、切り開く側面だけ
    const fc = M.faces(S).sort((a, b) => a.out - b.out), pol = x => [[0, 0, 0], ...M.rim(S, x.from, x.to)], outer = fc.filter(x => x.out).map(pol), px = ps => ps.map(T), under = p => outer.some(x => M.inside(p, x));
    const curve = (fn, a, b, hid, c, wd) => M.split(fn, a, b, hid).forEach(x => g.poly(px(x.p), { close: false, color: c, w: x.hid ? Math.min(wd, 2.6) : wd, ...(x.hid ? { dash: true } : {}) }));
    if (!o.base) fc.forEach(x => face(g, px(pol(x)), x.out ? OUT : IN)); else { face(g, px([[0, 0, 0], ...M.rim(S, -1, 1)]), OUT); outer.forEach(x => face(g, px(x), OUT)); }
    const edge = arcOn > 0 ? GOLD : LINE, ew = 2.6 + 2.6 * arcOn;
    if (o.base) { curve(t => mix(S.Hc, S.disc(1), t), 0, 1, () => true, LINE, 2.2); }
    fc.forEach(x => { if (x.from > -1) g.seg(T([0, 0, 0]), T(S.side(x.from)), { color: LINE, w: 2.6 }); });
    fc.forEach(x => curve(k => S.side(k), x.from, x.to, p => !x.out && under(p), edge, ew));
    if (o.base) curve(t => S.side(0, M.L * t), 0, 1, (p, t) => S.out(0) < 0, C.gray, 2); else curve(t => S.side(0, M.L * t), 0, 1, () => S.out(0) < 0, C.gray, 2);
    for (const e of o.base ? [1] : [1, -1]) curve(t => S.side(e, M.L * t), 0, 1, p => !o.base && under(p), LINE, o.base ? 2.6 : 3);
    if (o.before) o.before();
    for (const [a, b] of [[q.A, q.P], [q.P, q.G]]) { const on = t => S.on(...mix(a, b, clamp(t, 1e-6, 1 - 1e-6))), ky = t => S.key(...mix(a, b, clamp(t, 1e-6, 1 - 1e-6))); M.split(on, 0, 1, (p, t) => S.out(ky(t)) < 0).forEach(x => g.poly(px(x.p), { close: false, color: col, w: x.hid ? 3.2 : 5.5, ...(x.hid ? { dash: true } : {}) })); }
  };
  /* 見取図 */
  const S0 = M.cone(r, 0), T0 = put(mix(L.S0, L.S, z), L.u0 + (L.u - L.u0) * z), A = S0.side(1), B = S0.side(0), Q = S0.side(0, Math.hypot(...q.P));
  body(S0, T0, { base: true }); dotAt(g, T0([0, 0, 0]), LINE, 4); dotAt(g, T0(A)); dotAt(g, T0(Q), PNK, 7);
  const sil = M.faces(S0).find(x => x.out), lft = S0.side(sil.to)[0] < S0.side(sil.from)[0] ? sil.to : sil.from;
  lab(g, T0([0, 0, 0]), 'O', 0, .95); lab(g, T0(A), 'A', -.85, -.2); lab(g, T0(B), 'B', .65, -.8); lab(g, T0(Q), 'Q', .95, .3, { color: PNK, bold: true });
  lab(g, T0(S0.side(lft, M.L * .36)), '12 cm', -.6, .1, { anchor: 'r', color: '#475569' }); lab(g, T0(mix(S0.Hc, A, .5)), 'r', 0, -.75 - (L.u0 + (L.u - L.u0) * z) * r * .225 / f, { color: arcOn > 0 ? GOLD : '#475569', bold: true });
  if (fly <= 0) return;
  /* 切り開く側面 */
  const S = M.cone(r, op), T = put(mix(L.S, L.N, fly), L.u), net = p => T([p[0], p[1]]), flat = op === 1, hf = M.half(r), calc = prog(st, K.calc, 0, .5), O = T([0, 0, 0]);
  body(S, T, { before: () => { if (!flat) return; if (calc > 0) { const q3 = r === 4 ? [[0, 0], [0, q.A[1]], q.G] : [[0, 0], q.A, q.G]; g.poly(q3.map(net), { fill: BLUE, fop: .13 * calc, color: 'none' }); g.poly(r === 4 ? [[0, 0], q.G].map(net) : [q.A, [0, 0], q.G].map(net), { close: false, color: BLUE, w: 5, op: calc }); if (r === 4) g.seg(O, net([0, q.A[1]]), { color: BLUE, w: 5, op: calc }); }
    const grow = prog(st, K.seg, 0, .42); if (grow > 0) { const a = net(q.A), b = net(q.G), on = hit(s); g.seg(a, mix(a, b, grow), { color: on ? HALO : GRN, w: on ? 13 : 4 }); } } });
  const a1 = prog(st, K.ang, .55, 1), rr = f * (r === 2 ? 2.1 : 1.6);
  if (flat && a1 > 0 && calc < .5) { g.arc(O, rr, -PI / 2 - hf, -PI / 2 - hf + 2 * hf * a1, { color: GOLD, w: 3 }); if (a1 === 1) lab(g, O, `${num(M.angle(r))}°`, r === 4 ? -1.35 : r === 2 ? -.92 : -1.15, -(rr / f + (r === 2 ? 1.2 : .7)), { color: GOLD, bold: true }); }
  if (calc >= .5) { const k = { color: BLUE, w: 3, r: r === 3 ? 26 : 24 };
    if (r === 3) g.angle(O, net(q.A), net(q.G), { ...k, right: true }); else if (r === 2) { for (const [v, a, b] of [[[0, 0], q.A, q.G], [q.A, [0, 0], q.G], [q.G, q.A, [0, 0]]]) g.angle(net(v), net(a), net(b), { ...k }); lab(g, O, '60°', -.92, -3.35, { color: BLUE, bold: true }); }
    else { const H = [0, q.A[1]]; g.angle(net(H), O, net(q.G), { ...k, right: true }); g.angle(O, net(H), net(q.G), { ...k, label: '60°' }); lab(g, net(H), 'H', -.6, -.75); dotAt(g, net(H), BLUE, 5); } }
  dotAt(g, O, LINE, 4); dotAt(g, T(S.side(1))); dotAt(g, T(S.side(-1))); dotAt(g, T(S.side(0, Math.hypot(...q.P))), PNK, 7);
  if (flat) { const da = away(q.A, [0, 0]); lab(g, O, 'O', 0, .95); lab(g, net(q.A), 'A', da[0] * .9, da[1] * .9 + (r === 4 ? .3 : 0)); lab(g, net(q.G), "A'", -da[0] * .95, da[1] * .9 + (r === 4 ? .3 : 0)); lab(g, net([0, -M.L]), 'B', 0, -.9);
    const ql = r === 4 && calc >= .5 && hit(s) ? [-.85, .75] : [.8, .75]; lab(g, net(q.P), 'Q', ql[0], hit(s) ? .85 : ql[1], { color: PNK, bold: true });
    g.side(net([0, 0]), net(q.G), '12 cm', { from: net([0, -5]), at: .55, gap: 7, color: calc ? BLUE : '#475569', bold: calc > 0 }); }
  if (st > K.bar - 1) bars(g, s, L, net, q, col, ['A', 'Q', "A'"]);
}
const draw = (g, s) => s.k === 'cone' ? drawCone(g, s, g.w, g.h) : drawBox(g, s, g.w, g.h);

/** 図の点 P（Q）を指で動かす。はじめは見取図の点、開いたあとは展開図の点 */
function handles(s, g) {
  const k = s.k, con = k === 'cone', n = N(s); if (AT[k].both && n >= AT[k].both || Math.abs(s.st - n) > 1e-6) return [];
  const L = M.layout(k, s.r, g.w, g.h, g.fs), S = con ? M.cone(s.r, 0) : null, T = n ? put(L.N, L.u) : put(L.S0, L.u0), on = v => T(n ? (k === 'bc' ? [v, 0] : [0, -v]) : con ? S.side(0, v) : k === 'bc' ? M.at(v, 0, 0) : M.at(0, 0, -v));
  const a = on(0), b = on(1), d = [b[0] - a[0], b[1] - a[1]], p = on(pos(s)); return [{ x: p[0], y: p[1], name: con ? '点Q' : '点P', move: (x, y) => ({ [KEY[k]]: ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2) }) }];
}

/* ---------- 文章 ---------- */
const m = t => `\\mathrm{${t}}`, pt = t => `$${m(t)}$`, tc = (c, t) => `$\\textcolor{${c}}{${t}}$`;
const PROBLEM = s => s.k === 'cone' ? `底面の半径 $r$ cm、母線 $12$ cm の円錐で、底面の周上の点 ${pt('A')} から側面を $1$ 周して ${pt('A')} にもどるひもの、最短の長さを求めなさい。`
  : `$${m('AB')}=2,\\ ${m('BC')}=6,\\ ${m('BF')}=4$（cm）の直方体 $${m('ABCD\\text{-}EFGH')}$ の面に、${pt('A')} から辺 ${pt(s.k.toUpperCase())} を通って ${pt('G')} までひもをかける。最短の長さを求めなさい。`;
const VARY = s => AT[s.k].both && N(s) >= AT[s.k].both ? 'この段階にはない（2通りの最短の長さをくらべる）' : s.k === 'cone' ? `$r$（底面の半径）を $2,\\ 3,\\ 4$ cm、$${m('OQ')}$（母線 ${pt('OB')} を横切る位置）を $4$ cm から $12$ cm まで` : `$${m('BP')}$（ひもが辺 ${pt(s.k.toUpperCase())} を横切る位置）を $0$ cm から $${s.k === 'bc' ? 6 : 4}$ cm まで`;
const STEPS = s => {
  const con = s.k === 'cone', on = s.st > AT[s.k].fit - 1 && s.st < AT[s.k].fit || same(con ? M.snap(s.r, s.t) : s[KEY[s.k]], best(s)), P = pt(con ? 'Q' : 'P'), AG = con ? "$\\mathrm{AA'}$" : pt('AG');
  const bar = `ひもをのばして、下にならべる。${P} を動かすと、長さが変わる。`, seg = con ? "$\\mathrm{A}$ と $\\mathrm{A'}$ を線分で結び、下にならべる。2点を結ぶ線のうち、いちばん短いのは<b>線分</b>。" : `展開図の ${pt('A')} と ${pt('G')} を線分で結び、下にならべる。2点を結ぶ線のうち、いちばん短いのは<b>線分</b>。`;
  const fit = on ? `${P} を線分 ${AG} の上に動かす。展開図で<b>一直線</b>になったとき、ひもは線分と同じ長さで、最短。` : `${P} が線分 ${AG} の上にない。ひもは、点線からはみ出した分だけ線分より長い。`;
  if (con) return [
    `ひもは、母線 ${pt('OB')} を点 ${P} で横切る。${P} がどこにあるとき、ひもは最短か。`,
    `母線 ${pt('OA')} で切って、側面を開く。ひもの長さは変わらない。${pt('A')} は、$\\mathrm{A}$ と $\\mathrm{A'}$ に分かれる。`,
    `おうぎ形の弧は底面の円周と等しい。半径 $12$ cm の円周とくらべて、<br>中心角は $360\\times\\dfrac{2\\pi\\times${s.r}}{2\\pi\\times12}=${M.angle(s.r)}$（度）`,
    bar, seg, fit,
    { 2: "$\\mathrm{OA=OA'}$ で、間の角が $60^\\circ$ だから、$\\triangle\\mathrm{OAA'}$ は<b>正三角形</b>。", 3: "$\\triangle\\mathrm{OAA'}$ は<b>直角二等辺三角形</b>。<br>${\\mathrm{OA}^2+\\mathrm{OA'}^2=\\mathrm{AA'}^2}$", 4: "垂線 $\\mathrm{OH}$ をひくと、$\\triangle\\mathrm{OA'H}$ の角は $30^\\circ,\\ 60^\\circ,\\ 90^\\circ$。<br>${\\mathrm{OA'}:\\mathrm{A'H}=2:\\sqrt3}$" }[s.r]];
  const bc = s.k === 'bc', L = [
    `ひもは、面 ${pt(bc ? 'ABCD' : 'ABFE')} と面 ${pt('BCGF')} の上を通る。${P} がどこにあるとき、ひもは最短か。`,
    `ひもが通る2つの面を取り出し、辺 ${pt(s.k.toUpperCase())} で<b>開いて平らにする</b>。ひもの長さは変わらない。`, bar, seg, fit,
    bc ? `直角三角形 ${pt('AFG')} で、三平方の定理を使う。<br>\${${m('AG')}^2=(2+4)^2+6^2}$` : `直角三角形 ${pt('AEG')} で、三平方の定理を使う。<br>\${${m('AG')}^2=4^2+(2+6)^2}$`];
  if (!bc) L.push(`上の面も取り出して、辺 ${pt('BC')} につなぐ。最短どうしでも、<b>通る面がちがうと長さがちがう。</b>`); return L;
};
const TABLE = (s, on) => { const K = AT[s.k]; if (N(s) < K.calc) return null;
  if (s.k === 'cone') return { rows: [['中心角', `$360\\times\\dfrac{${s.r}}{12}=${M.angle(s.r)}$（度）`], [`<span style="color:${GRN}">最短の長さ</span>`, { calc: 'c', label: { 2: "$\\mathrm{OA}$", 3: '$\\sqrt{12^2+12^2}$', 4: '$2\\times\\left(12\\times\\dfrac{\\sqrt3}{2}\\right)$' }[s.r], value: `$${M.ANS[s.r]}$ cm` }]] };
  const row = k => [`<span style="color:${N(s) < 6 ? GRN : ROPE[k]}">${pt(k.toUpperCase())} を通る</span>`, { calc: k, label: k === 'bc' ? '$\\sqrt{(2+4)^2+6^2}$' : '$\\sqrt{4^2+(2+6)^2}$', value: `$\\sqrt{${M.sq[k]}}=${MA.sqrtTex(M.sq[k])}$` }];
  return N(s) < 6 ? { title: '最短の長さ（cm）', rows: [row(s.k)] } : { title: '最短の長さ（cm）', rows: [row('bf'), row('bc')], note: on('bf') && on('bc') ? '$72<80$ だから、$6\\sqrt2<4\\sqrt5$。辺 $\\mathrm{BC}$ を通る方が短い。' : '' }; };

MA.define({
  id: 'j3-shortest-path', subject: 'J3', unit: '三平方の定理',
  title: '立体の面を通る最短の長さ',
  lead: '直方体や円錐の面を通るひもは、面を平らに開いても長さが変わらない。展開図で一直線になるとき最短になることを確かめ、三平方の定理で長さを求める。',
  problem: PROBLEM, vary: VARY,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '問題', init: 'bc', options: [['bc', '直方体（辺BC）'], ['bf', '直方体（辺BF）'], ['cone', '円錐']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => { const K = AT[s.k]; return n === K.open ? 5600 : n === K.both ? 6500 : n === K.bar ? 2800 : n === K.seg ? 2800 : n === K.fit ? 2600 : n === K.ang ? 2200 : 900; }, steps: STEPS, enter: (n, s) => n === AT[s.k].fit ? { v0: pos(s) } : {} },
    { key: 'r', type: 'choice', label: '$r$（底面の半径）', init: 3, options: [[2, '$2$ cm'], [3, '$3$ cm'], [4, '$4$ cm']], onset: v => ({ t: INIT.t[v] }), when: s => s.k === 'cone' },
    { key: 'p', label: '$\\mathrm{BP}$', name: 'BP', min: 0, max: 6, step: .5, init: INIT.p, marks: [[0, '0＝B'], 2, 4, [6, '6＝C']], when: s => s.k === 'bc' },
    { key: 'q', label: '$\\mathrm{BP}$', name: 'BP', min: 0, max: 4, step: .5, init: INIT.q, marks: [[0, '0＝B'], 1, 2, 3, [4, '4＝F']], when: s => s.k === 'bf' && N(s) < AT.bf.both },
    { key: 't', label: '$\\mathrm{OQ}$', name: 'OQ', min: 4, max: 12, step: .5, init: INIT.t[3], marks: [4, 6, 8, 10, [12, '12＝B']], when: s => s.k === 'cone', show: (v, s) => same(M.snap(s.r, v), M.mid(s.r)) ? M.MID[s.r] : num(v) }
  ],
  // 「線分の上に動かす」段階の途中では、動かす値もいっしょに一直線の位置へ進める（終わったあとは自由に動かせる）
  normalize: s => { const n = AT[s.k].fit; return s.st > n - 1 && s.st < n ? { [KEY[s.k]]: MA.round(Math.round(best(s) * 2) / 2, 3) } : {}; },
  plots: [{ ratio: 1.25, view: (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] }), draw, handles }],
  table: TABLE,
  points: [
    '立体の面を通る最短の長さは、<b>展開図で2点を結ぶ線分</b>の長さ。',
    '展開図の中に直角三角形をつくり、<b>三平方の定理</b>で求める。',
    '通る面がちがうと、展開図も長さもちがう。それぞれ求めてくらべる。',
    '円錐の側面はおうぎ形に開く。中心角は $360\\times\\dfrac{\\text{半径}}{\\text{母線}}$（度）'
  ],
  exercises: [
    { level: '基本', q: '$\\mathrm{AB}=4$ cm、$\\mathrm{BC}=12$ cm、$\\mathrm{BF}=5$ cm の直方体 $\\mathrm{ABCD\\text{-}EFGH}$ がある。頂点 $\\mathrm{A}$ から辺 $\\mathrm{BC}$ を横切って頂点 $\\mathrm{G}$ まで、面の上にひもをかける。ひもの最短の長さを求めなさい。', hint: '面 $\\mathrm{ABCD}$ と面 $\\mathrm{BCGF}$ を、辺 $\\mathrm{BC}$ でつないだ展開図をかく。',
      a: '<p>展開図の直角三角形 $\\mathrm{AFG}$ で、$\\mathrm{AF}=4+5=9$、$\\mathrm{FG}=12$</p><p>$\\mathrm{AG}=\\sqrt{9^2+12^2}=\\sqrt{225}=15$。答えは $15$ cm</p>' },
    { level: '基本', q: '底面の半径が $2$ cm、母線の長さが $8$ cm の円錐がある。底面の周上の点 $\\mathrm{A}$ から側面を1周して $\\mathrm{A}$ にもどるひもの、最短の長さを求めなさい。', hint: '側面のおうぎ形の中心角を求める。',
      a: '<p>中心角は $360\\times\\dfrac{2}{8}=90$（度）</p><p>最短のひもは、直角をはさむ2辺が $8$ cm の直角二等辺三角形の斜辺になる。</p><p>$\\sqrt{8^2+8^2}=8\\sqrt2$。答えは $8\\sqrt2$ cm</p>' },
    { level: '標準', q: '$\\mathrm{AB}=3$ cm、$\\mathrm{BC}=10$ cm、$\\mathrm{BF}=2$ cm の直方体 $\\mathrm{ABCD\\text{-}EFGH}$ で、頂点 $\\mathrm{A}$ から辺 $\\mathrm{BC}$ 上の点 $\\mathrm{P}$ を通って頂点 $\\mathrm{G}$ まで、面の上にひもをかける。ひもが最短になるとき、線分 $\\mathrm{BP}$ の長さとひもの長さを求めなさい。', hint: '展開図で $\\mathrm{A, P, G}$ は一直線。$\\mathrm{BP}$ と $\\mathrm{FG}$ は平行。',
      a: '<p>展開図で $\\mathrm{BP}\\,/\\!/\\,\\mathrm{FG}$ だから $\\mathrm{BP}:\\mathrm{FG}=\\mathrm{AB}:\\mathrm{AF}$</p><p>$\\mathrm{BP}:10=3:5$ より $\\mathrm{BP}=6$（cm）</p><p>ひもの長さは $\\sqrt{5^2+10^2}=\\sqrt{125}=5\\sqrt5$（cm）</p>' },
    { level: '標準', q: '底面の半径が $3$ cm、母線 $\\mathrm{OA}$ の長さが $12$ cm の円錐がある。母線 $\\mathrm{OA}$ の上に、$\\mathrm{OM}=5$ cm となる点 $\\mathrm{M}$ をとる。点 $\\mathrm{A}$ から側面を1周して点 $\\mathrm{M}$ まで、ひもをかける。ひもの最短の長さを求めなさい。', hint: '展開図では、$\\mathrm{M}$ は $\\mathrm{A}$ と反対側の切り口の上にある。',
      a: '<p>側面のおうぎ形の中心角は $360\\times\\dfrac{3}{12}=90$（度）</p><p>$\\mathrm{OA}=12$ cm、$\\mathrm{OM}=5$ cm、$\\angle\\mathrm{AOM}=90^\\circ$ の直角三角形の斜辺だから、</p><p>$\\sqrt{12^2+5^2}=\\sqrt{169}=13$。答えは $13$ cm</p>' },
    { level: '発展', q: '$\\mathrm{AB}=5$ cm、$\\mathrm{BC}=4$ cm、$\\mathrm{BF}=3$ cm の直方体 $\\mathrm{ABCD\\text{-}EFGH}$ がある。頂点 $\\mathrm{A}$ から2つの面の上を通って頂点 $\\mathrm{G}$ まで行く線のうち、最も短いものの長さを求めなさい。', hint: '辺 $\\mathrm{BC}$、辺 $\\mathrm{BF}$、辺 $\\mathrm{CD}$ を横切る場合の長さをくらべる。ほかの通り方は、どれかと同じ長さになる。',
      a: '<p>辺 $\\mathrm{BC}$ を横切るとき $\\sqrt{(5+3)^2+4^2}=\\sqrt{80}$</p><p>辺 $\\mathrm{BF}$ を横切るとき $\\sqrt{(5+4)^2+3^2}=\\sqrt{90}$</p><p>辺 $\\mathrm{CD}$ を横切るとき $\\sqrt{(4+3)^2+5^2}=\\sqrt{74}$</p><p>最も短いのは $\\sqrt{74}$ cm</p>' }
  ],
  thumb: { k: 'bc', st: 4, p: 2 }
});
})();
