(() => {
const { C, prog, clamp } = MA, M = MA.math['j3-inscribed-angle'], { O, unit, add, lerp, mix } = M, RAD = Math.PI / 180;
// 色の意味：赤紫＝円周角、茶＝弧 AB と中心角、青（○）＝A の側の二等辺三角形、緑（●）＝B の側の二等辺三角形。逆の問いでは だいだい＝点 P の角、緑（●）＝ちがいの分
const INS = C.accent, CEN = C.gold, CA = C.main, CB = C.min, PC = C.max, INK = C.ink, RIM = '#64748b', RAY = '#64748b';
const RW = .34; // 角の印の半径（円の半径を1として）
const N = s => Math.ceil(s.st - 1e-6), F = { fixed: true, anchor: 'm', bold: true };

/* ---------- 部品 ---------- */
/** 角の印（塗り） */
const wedge = (g, z, color, o = {}) => { const r = o.r || RW, op = o.op ?? 1; if (z.w < .05 || op < .01) return; const k = Math.max(6, Math.ceil(z.w / 4)), ps = MA.range(0, k, 1).map(i => add(z.v, unit(z.a0 + z.w * i / k, r))); g.poly([z.v, ...ps], { fill: o.fill || color, fop: MA.round((o.fop ?? .3) * op, 3), color: 'none' }); if (o.line !== false) g.poly([z.v, ...ps], { color, w: o.w || 2.2, op: MA.round(op, 3), dash: o.dash }); };
/** 角の大きさを示す外側の弧 */
const ring = (g, z, color, r = RW + .07, op = 1, w = 4.4) => { if (z.w > .05 && op > .01) g.arc(z.v, r, z.a0 * RAD, (z.a0 + z.w) * RAD, { color, w, op: MA.round(op, 3) }); };
/** ○ と ● の印。せまい角では小さくする */
const dot = (g, z, color, solid, r = RW * .74, slim = z.w < 24) => { if (slim) r *= 1.12; const q = Math.min(r * g.kx * Math.sin(z.w * RAD / 2) * (slim ? .78 : .66) / g.u, 5.6); if (q > (solid ? 2.3 : 3)) g.pt(...add(z.v, unit(z.a0 + z.w / 2, r)), { r: q, color, open: !solid }); };
const name = (g, at, t, a, color = INK, d = 1.1) => { const v = unit(a); g.text(...at, t, { ...F, dx: v[0] * d * g.fs, dy: -v[1] * d * g.fs, color, size: 1.1 }); };
/** 等しい長さの印 */
const tick = (g, p, q, op = 1) => { const a = M.dir(p, q) + 90, m = lerp(p, q, .5), k = .42 * g.fs / g.kx; g.seg(add(m, unit(a, k)), add(m, unit(a, -k)), { color: INK, w: 2.6, op }); };
/** 中心の名前の向き。半径や直径の間の、いちばん広い所（pc：直径 PC をかいているとき） */
const nameO = (g, r, pc) => {
  const h = r.c / 2, L = r.d <= 0, x = Math.abs(r.d); let a, half = 90;
  if (r.kind === 'out') { a = (h + x) / 2; half = (180 + x - h) / 2; } else if (pc) { a = 90 + x + (180 - h - x) / 2; half = (180 - h - x) / 2; } else a = 90 + 90 * (x / h) ** 2;
  if (!L) a = 180 - a; name(g, O, 'O', a, INK, Math.max(1.05, .55 / Math.sin(clamp(half, 15, 90) * RAD)));
};

/* ---------- 問い1：円周角が中心角の半分になるわけ ---------- */
function drawWhy(g, s) {
  const { st } = s, n = N(s), r = M.make(s.c, M.place(s.c, s.p, st)), { A, B, P, C: E } = r, p = (i, a, b) => prog(st, i, a, b), sp = M.apart(r, st), cutOut = st > 4 && sp.u > 0, two = st > 2;
  /* どこまで見えているか。fig：二等辺三角形、pc：直径 PC、plain：塗っただけの2つの角 */
  const f1 = p(1, .34, .46) * (1 - p(3, 0, .08)), f2 = p(3, .3, .4) * (1 - p(5, 0, .08)), f3 = p(5, .3, .4), fig = f1 + f2 + f3, apart = sp.u, whole = 1 - Math.min(1, apart * 4);
  const base = f1 * p(1, .6, .8) + f2 * p(3, .64, .72) + f3 * p(5, .68, .75), go = n < 3 ? p(2, .05, .85) : n < 5 ? p(3, .76, 1) : p(5, .78, 1), show = n < 2 ? 0 : 1; // base：底角の印、go：中心に集まる
  const out = r.kind === 'out', bigA = r.a.a >= r.b.a, big = bigA ? r.a : r.b, small = bigA ? r.b : r.a, cut = !out ? 0 : n === 6 ? p(6, .55, .9) : n === 7 ? 1 : 0;
  const H = [{ h: r.a, v: sp.va, col: CA, on: 1, solid: false, t: 'A' }, { h: r.b, v: sp.vb, col: CB, on: two && r.b.a > .01 ? 1 : 0, solid: true, t: 'B' }].filter(x => x.on && x.h.a > .01);
  const mv = (z, v) => ({ ...z, v: add(z.v, v) }), joined = (n >= 4 ? 1 : 0) * whole;

  const rw = M.radius(r), Z = (z, c, o = {}) => wedge(g, z, c, { r: rw, ...o }), dt = (z, c, f, q = rw * .74) => dot(g, z, c, f, q); // 角の印の半径。P が A, B に近いときは小さく
  /* 半分の円と三角形の塗り */
  for (const { h, v, col } of H) if (fig > 0) {
    if (n < 7) g.poly(MA.range(0, 180, 6).map(t => add(unit(r.tC + h.s * t), v)), { fill: col, fop: MA.round(.07 * fig * (n === 6 ? 1 - p(6, 0, .6) : n === 4 ? 1 - .9 * p(4, .4, .8) : 1), 3), color: 'none' });
    g.poly([add(O, v), add(P, v), add(h.Z, v)], { fill: col, fop: MA.round(.17 * fig * (h === small ? 1 - .5 * cut : 1), 3), color: 'none' });
  }
  /* 円と弧 */
  const arcOf = (v, a, b, o) => g.arc(v, 1, Math.min(a, b) * RAD, Math.max(a, b) * RAD, o);
  if (whole > 0) g.circle(O, 1, { color: RIM, w: 2.6, op: MA.round(whole, 3) });
  if (apart > 0) { for (const { h, v } of H) arcOf(v, r.tC, r.tC + h.s * 180, { color: RIM, w: 2.6 }); }
  const gold = { color: CEN, w: 7 }, far = h => r.tC + h.s * h.a * 2; // 弧 AB。切りはなすと、それぞれの図の弧になる
  if (out && n >= 5 && fig > 0 && f3 > 0) { const k = n === 5 ? p(5, .4, .5) : 1 - cut; arcOf(H.length > 1 ? sp[bigA ? 'va' : 'vb'] : O, mix(far(small), r.tC, k), far(big), gold); if (apart > 0 && k > 0) arcOf(bigA ? sp.vb : sp.va, r.tC, far(small), { ...gold, op: MA.round(k, 3) }); }
  else if (apart > 0) for (const { h, v } of H) arcOf(v, r.tC, far(h), gold); else arcOf(O, r.tA, r.tB, gold);

  /* 角の印 */
  const plain = n < 1 ? 1 : 1 - Math.min(1, fig), low = n === 1 || n === 2 ? 1 : plain;
  Z(r.atO, CEN, { op: low * (n === 2 ? 1 - .7 * go : 1), fop: .26 }); Z(r.atP, INS, { op: plain });
  if (base > 0) for (const { h, v, col, solid } of [...H].sort((x, y) => y.h.a - x.h.a)) {
    // ひき算では、引かれる大きい図の塗りと、A, B の底角を消し、引いた ● を破線の穴にして、残りだけを塗る
    const gone = h === small ? cut : 0, left = h === big ? 1 - cut : 1, o = { op: base * left, ...(gone ? { fill: '#fff', fop: mix(.3, .9, gone), dash: gone > .5 } : {}) };
    Z(mv(h.atP, v), col, o); Z(mv(h.atZ, v), col, { op: base * (1 - cut) }); if (base > .6) { if (left > .5) dt(mv(h.atP, v), col, solid); if (cut < .5) dt(mv(h.atZ, v), col, solid); }
    if (go > 0) for (const [z, turn] of [[h.atP, 0], [h.atZ, 180]]) { const q = mv(M.carry(z, O, turn, go), v); Z(q, col, { fop: .42, ...o }); if (left > .5) dt(q, col, solid); }
  }
  if (cut > 0) { const c2 = bigA ? CA : CB, r2 = rw + .11; Z(r.atP, INS, { op: cut, w: 3.6, fop: .34 }); Z(r.atO, CEN, { op: cut, w: 3.6, fop: .36 }); if (cut > .6) for (const z of [big.atP, big.one, big.two]) { ring(g, z, c2, r2, cut, 2.6); dt(z, c2, !bigA, r2); } }
  const rg = n < 3 ? 1 : n === 3 ? 1 - p(3, .2, .36) : n === 5 ? 1 - p(5, .2, .36) : n === 4 ? p(4, .5, .75) : n === 7 && !out ? 1 : 0; if (rg > 0) { ring(g, r.atP, INS, rw + .07, rg); ring(g, r.atO, CEN, rw + .07, rg); }

  /* 線 */
  const pcOn = n === 3 ? p(3, .28, .4) : n === 5 ? p(5, .28, .4) : n >= 4 ? 1 : 0, ends = H.length > 1 || cutOut ? H : [{ h: r.a, v: O }, { h: r.b, v: O }];
  for (const { h, v } of ends) { if (pcOn > 0 && apart > 0 || pcOn === 1) g.seg(add(P, v), add(E, v), { color: RAY, w: 2.6 }); g.seg(add(O, v), add(h.Z, v), { color: RAY, w: 2.8 }); }
  if (pcOn > 0 && pcOn < 1) g.seg(P, lerp(P, E, pcOn), { color: RAY, w: 2.6 });
  for (const { h, v } of ends) g.seg(add(P, v), add(h.Z, v), { color: INK, w: 4.6 });
  if ((n === 1 || n === 2) && fig > .5) { tick(g, O, P); tick(g, O, A); }
  if ((n === 3 || n === 5) && base > 0) for (const { h, v } of H) { tick(g, v, add(P, v)); tick(g, v, add(h.Z, v)); }

  /* 点と名前 */
  const split = apart > .2, nearC = z => Math.abs(M.wrap(r.tC - z)) < 16;
  for (const { h, v, t } of ends) { const at = q => add(q, v); g.pt(...at(h.Z), { r: 5 }).pt(...at(O), { r: 4.6 }).pt(...at(P), { r: n === 0 || n === 7 ? 9 : 6, color: INS });
    if (pcOn > .9) g.pt(...at(E), { r: 4.4, color: RIM });
    if (split || h === ends[0].h) { name(g, at(P), 'P', r.tP, INS); if (pcOn > .6 && !nearC(r.tA) && !nearC(r.tB)) name(g, at(E), 'C', r.tC, RIM); if (split) { if (apart > .62 || cutOut) name(g, at(O), 'O', r.tC - h.s * (cutOut ? 90 : 130), INK, 1); } else nameO(g, r, pcOn > .5); } }
  for (const { h, v } of ends) name(g, add(h.Z, v), h === r.a ? 'A' : 'B', h.tZ);
}

/* ---------- 問い2：弧が同じなら円周角も同じ。弧が半円なら 90° ---------- */
const arcC = s => mix(s.e, 180, prog(s.st, 2, .05, .95));
function drawSame(g, s) {
  const { st } = s, n = N(s), c = arcC(s), r = M.make(c, s.p), { A, B, P } = r, half = M.sec(O, r.tA, c / 2), rest = M.sec(O, r.tA + c / 2, c / 2);
  g.circle(O, 1, { color: RIM, w: 2.6 }); g.arc(O, 1, r.tA * RAD, r.tB * RAD, { color: CEN, w: 7 });
  const u1 = prog(st, 1, .05, .45), u2 = prog(st, 1, .5, .9);
  wedge(g, r.atO, CEN, { op: 1 - .75 * u2, fop: .26, line: n < 1 }); wedge(g, r.atP, INS);
  for (const [u, z] of [[u1, half], [u2, rest]]) if (u > 0) wedge(g, M.carry(r.atP, O, M.wrap(z.a0 - r.atP.a0), u), INS, { fop: .32 });
  if (c > 179.99) for (const z of [r.atP, half, rest]) { const q = .15, a = add(z.v, unit(z.a0, q)), b = add(z.v, unit(z.a0 + 90, q)); g.poly([a, add(a, M.sub(b, z.v)), b], { close: false, color: INS, w: 2.8 }); }
  ring(g, r.atO, CEN);
  g.seg(O, A, { color: RAY, w: 2.8 }).seg(O, B, { color: RAY, w: 2.8 }).seg(P, A, { color: INK, w: 4.6 }).seg(P, B, { color: INK, w: 4.6 });
  g.pt(...A, { r: 5 }).pt(...B, { r: 5 }).pt(0, 0, { r: 4.6 }).pt(...P, { r: 9, color: INS });
  name(g, A, 'A', r.tA); name(g, B, 'B', r.tB); name(g, P, 'P', r.tP, INS, 1.2); nameO(g, r, false);
}

/* ---------- 問い3：逆。P が円の内側・円周上・外側 ---------- */
function drawInv(g, s) {
  const { st } = s, n = N(s), p = (i, a, b) => prog(st, i, a, b), r = M.inverse(M.placeK(s.k, st), s.f), { A, B, P, Q, R, side } = r, far = side === 'out';
  const slide = p(1, .3, .72), ext = n >= 1 ? p(1, .2, .3) : 0, tri = n === 2 ? p(2, 0, .15) : n > 2 ? 1 : 0, go = n === 2 ? p(2, .2, .9) : n === 3 ? p(3, .45, .95) : n > 3 ? 1 : 0, mark = n === 2 ? p(2, .05, .2) : n === 3 ? (st < 2.3 ? 1 - p(3, 0, .08) : p(3, .34, .44)) : n > 3 ? 1 : 0;
  const pale = .28, old = n < 1 || n > 3 && side === 'on' ? 1 : mix(1, pale, p(1, .2, .5));
  if (tri > 0) g.poly([P, B, R], { fill: CB, fop: .14 * tri, color: 'none' });
  g.circle(O, 1, { color: RIM, w: 2.6 }); g.arc(O, 1, r.tA * RAD, r.tB * RAD, { color: CEN, w: 7 });
  /* 点 Q の円周角。写しを R まで円周にそって動かす */
  wedge(g, r.atQ, INS, { op: old }); g.seg(Q, A, { color: INS, w: 2.6, op: MA.round(old, 3) }).seg(Q, B, { color: INS, w: 2.6, op: MA.round(old, 3) });
  const tX = mix(M.Q0, r.tR, slide), X = unit(tX), ghost = n >= 1;
  if (ghost && slide < 1 && slide > 0) { wedge(g, M.corner(X, A, B), INS); g.seg(X, A, { color: INS, w: 2.6 }).seg(X, B, { color: INS, w: 2.6 }); }
  /* 角の印。外角になるほうの頂点に、となり合わない2つの内角を集める */
  const V = far ? R : P, W = far ? r.atP : r.atR, cW = far ? PC : INS, both = side === 'on';
  const atHome = n >= 2 && go > 0;
  if (ghost && slide === 1 && !both) wedge(g, r.atR, INS, atHome && far ? { fop: .3 * (1 - clamp(go * 2, 0, 1)) } : {});
  wedge(g, r.atP, both ? INS : PC, atHome && !far && !both ? { fop: .3 * (1 - clamp(go * 2, 0, 1)) } : {});
  if (mark > 0 && !both) { wedge(g, r.atB, CB, { op: mark, fop: .42, r: .42 }); if (mark > .7) dot(g, r.atB, CB, true, .33); }
  if (go > 0 && !both) { wedge(g, M.carry(W, V, 0, clamp(go * 2, 0, 1)), cW, { fop: .32 }); const z = M.carry(r.atB, V, 180, clamp(go * 2 - 1, 0, 1)); if (go > .5) { wedge(g, z, CB, { fop: .5 }); dot(g, z, CB, true); } }
  if (n >= 2 && !both) ring(g, far ? r.atR : r.atP, far ? INS : PC, undefined, go);
  /* 線 */
  if (ext > 0) { const t = far ? 1 : mix(r.k, 1, ext); g.seg(far ? A : P, lerp(A, R, t), { color: RAY, w: 3 }); if (slide === 1) g.seg(R, B, { color: RAY, w: 3 }); }
  g.seg(P, A, { color: INK, w: 4.6 }).seg(P, B, { color: INK, w: 4.6 });
  /* 点と名前 */
  const near = Math.abs(r.k - 1) < .09, up = clamp((r.k - .9) / .15, 0, 1); // P は線分 AR の上側から、円の外へ出るとのばした先へ
  g.pt(...A, { r: 5 }).pt(...B, { r: 5 }).pt(...Q, { r: 5, color: INS }); if (ext > .9 && !both) g.pt(...R, { r: 5.4, color: INS }); g.pt(...P, { r: 9, color: both ? INS : PC });
  name(g, A, 'A', r.tA); name(g, B, 'B', r.tB); name(g, Q, 'Q', M.Q0, INS);
  if (ext > .9 && !near) name(g, R, 'R', far ? r.ray + 95 : r.tR, INS, 1.15); name(g, P, 'P', mix(r.ray + 95, r.ray, up), both ? INS : PC, 1.3);
}
const draw = (g, s) => (s.w === 'why' ? drawWhy : s.w === 'same' ? drawSame : drawInv)(g, s);
const view = (s, w, h) => { const f = clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), b = { why: [[-1, 1], [-1 - M.GAP / 2, 1 + M.GAP / 2]], same: [[-1, 1], [-1, 1]], inv: [[-1, 1.34], [-1, 1.3]] }[s.w]; return { x: b[0], y: b[1], equal: true, pad: [1.75 * f, 1.8 * f, 1.75 * f, 1.8 * f] }; };

/* ---------- 文 ---------- */
const col = (c, t) => `<span style="color:${c};font-weight:700">${t}</span>`, W = col(CA, '○'), K = col(CB, '●'), an = x => `$\\angle\\mathrm{${x}}$`, eq = x => `$\\angle\\mathrm{${x}}={}$`, R = x => `$\\mathrm{${x}}$`, deg = v => `$${v}^\\circ$`;
const now = s => M.make(s.c, M.place(s.c, s.p, s.st));
const sumP = { on: W, in: `${W}$+$${K}`, out: `${W}$-$${K}` }, sumO = { on: `${W}${W}`, in: `${W}${W}$+$${K}${K}`, out: `${W}${W}$-$${K}${K}` };
/** P が右側にあるときは、○ と ● の役目が入れかわる */
const flip = t => t.replaceAll(W, '@').replaceAll(K, W).replaceAll('@', K), side = (s, t) => now(s).d > 0 && now(s).kind !== 'in' ? flip(t) : t;
const STEP = {
  why: () => [
    `弧 ${R('AB')} に対する円周角 ${an('APB')} と、中心角 ${an('AOB')}。円周角は、中心角の何倍だろうか。`,
    `まず、${R('PB')} が中心 ${R('O')} を通るとき。$\\mathrm{OP=OA}$（半径）だから、2つの底角${W}は等しい。`,
    `${an('AOB')} は $\\triangle\\mathrm{OPA}$ の外角だから、${W}と${W}の和。<br>${eq('AOB')}$2\\angle\\mathrm{APB}$`,
    `${R('O')} が ${an('APB')} の内側にあるとき。直径 ${R('PC')} で切りはなすと、どちらも、はじめの図と同じ。`,
    `もとにもどすと、たし算。<br>${eq('APB')}${sumP.in}　${eq('AOB')}${sumO.in}`,
    `${R('O')} が ${an('APB')} の外側にあるとき。直径 ${R('PC')} をひいて ${R('B')} の側の図を取り出すと、どちらも、はじめの図と同じ。`,
    `重ねて、ひき算。<br>${eq('APB')}${sumP.out}　${eq('AOB')}${sumO.out}`,
    `${R('P')} がどこにあっても、中心角は円周角の2倍。中心 ${R('O')} が角の外側に出ると、たし算がひき算にかわるだけ。`],
  same: () => [
    `弧 ${R('AB')} はそのままで、${R('P')} だけを動かす。${an('APB')} の大きさは変わるだろうか。`,
    `円周角2つ分で、中心角がちょうどうまる。弧 ${R('AB')} が同じなら中心角は同じ。だから円周角も、${R('P')} の位置によらず同じ。`,
    `弧 ${R('AB')} を半円にする。中心角は ${deg(180)} だから、円周角は、その半分の ${deg(90)}`],
  inv: s => { const r = M.inverse(s.k, s.f); return [
    `${R('P')} を ${R('A')} から遠ざけていく。${an('APB')} を、円周角 ${an('AQB')} とくらべる。`,
    `円の内側のとき。${R('AP')} をのばし、円と交わる点を ${R('R')} とする。同じ弧に対する円周角だから ${eq('ARB')}${an('AQB')}`,
    `${an('APB')} は $\\triangle\\mathrm{PBR}$ の外角。円周角より${K}だけ大きい。<br>${eq('APB')}$\\angle\\mathrm{ARB}+$${K}`,
    `円の外側のとき。今度は ${an('ARB')} が外角。${an('APB')} は${K}だけ小さい。<br>${eq('ARB')}$\\angle\\mathrm{APB}+$${K}`,
    r.side === 'on' ? `${R('P')} が円周上にくると、${K}がなくなる。<br>${eq('APB')}$\\angle\\mathrm{AQB}$ となるのは、このときだけ。` : `円の${r.side === 'in' ? '内側' : '外側'}では、${K}の分だけ${r.side === 'in' ? '大きい' : '小さい'}。${K}がなくなって ${eq('APB')}$\\angle\\mathrm{AQB}$ となるのは、円周上だけ。`]; }
};
const MS = { why: [0, 3600, 3000, 7000, 2600, 7600, 4200, 2600], same: [0, 3600, 3000], inv: [0, 4200, 3800, 5200, 2200] };
const PROB = {
  why: '円 $\\mathrm{O}$ の周上に3点 $\\mathrm{A,\\ B,\\ P}$ がある。弧 $\\mathrm{AB}$ に対する円周角 $\\angle\\mathrm{APB}$ が、中心角 $\\angle\\mathrm{AOB}$ の半分になることを証明しなさい。',
  same: '円 $\\mathrm{O}$ の周上で、弧 $\\mathrm{AB}$ 以外の部分を点 $\\mathrm{P}$ が動く。$\\angle\\mathrm{APB}$ はいつも同じ大きさといえるか。弧 $\\mathrm{AB}$ が半円のときは何度か求めなさい。',
  inv: '円周上に3点 $\\mathrm{A,\\ B,\\ Q}$ がある。直線 $\\mathrm{AB}$ について $\\mathrm{Q}$ と同じ側の点 $\\mathrm{P}$ が $\\angle\\mathrm{APB}=\\angle\\mathrm{AQB}$ となるとき、$\\mathrm{P}$ も同じ円周上にあるといえるか。' };
const showP = v => v === 0 ? '0^\\circ' : `\\text{${v < 0 ? '左' : '右'}に}${Math.abs(v)}^\\circ`;
MA.define({
  id: 'j3-inscribed-angle', subject: 'J3', unit: '円',
  title: '円周角の定理とその逆',
  lead: '円周角が中心角の半分になるわけを、半径でできる二等辺三角形と外角だけで説明する。中心が角の内側でも外側でも、同じ形の図のたし算とひき算になる。',
  problem: s => PROB[s.w],
  vary: s => s.w === 'why' ? '中心角 $\\angle\\mathrm{AOB}$ と、円周上の点 $\\mathrm{P}$ の位置（はじめと最後の段階）' : s.w === 'same' ? '円周上の点 $\\mathrm{P}$ の位置と、中心角 $\\angle\\mathrm{AOB}$（弧 $\\mathrm{AB}$ の大きさ）' : '点 $\\mathrm{P}$ の位置（円の内側から外側まで）と、直線 $\\mathrm{AP}$ の向き',
  params: [
    { key: 'w', type: 'choice', pick: true, label: '問い', init: 'why', options: [['why', '中心角の半分'], ['same', '同じ弧・半円'], ['inv', '定理の逆']], onset: v => v === 'inv' ? { k: .6 } : { p: -20 } },
    { key: 'st', type: 'step', init: 0, ms: (k, s) => MS[s.w][k] || 1400, steps: s => STEP[s.w](s), enter: (k, s) => s.w === 'why' && k === 7 ? { p: -25 } : s.w === 'inv' && k === 4 ? { k: 1 } : {} },
    { key: 'p', label: '$\\mathrm{P}$ は真上から', name: 'Pの位置', min: -M.PMAX, max: M.PMAX, step: 5, init: -20, marks: [[-M.PMAX, 'Aの近く'], [0, '真上'], [M.PMAX, 'Bの近く']], show: showP, when: s => s.w === 'same' || s.w === 'why' && (s.st === 0 || s.st > 6) },
    { key: 'c', label: '$\\angle\\mathrm{AOB}$', name: '中心角AOB', min: 70, max: 120, step: 10, init: 100, marks: [70, 100, 120], show: v => `${v}^\\circ`, when: s => s.w === 'why' },
    { key: 'e', label: '$\\angle\\mathrm{AOB}$', name: '中心角AOB', min: 60, max: 180, step: 10, init: 100, marks: [60, 100, [180, '半円']], show: v => `${v}^\\circ`, when: s => s.w === 'same' && s.st <= 1 },
    { key: 'k', label: '$\\mathrm{P}$ の位置', name: 'Pの位置', min: .5, max: 1.3, step: .05, init: .6, marks: [[.5, '内側'], [1, '円周上'], [1.3, '外側']], show: v => v === 1 ? '\\text{円周上}' : v < 1 ? '\\text{円の内側}' : '\\text{円の外側}', when: s => s.w === 'inv' && (s.st === 0 || s.st > 3) },
    { key: 'f', label: '$\\mathrm{AP}$ の向き', name: 'APの向き', min: 0, max: 60, step: 10, init: 30, marks: [[0, '急'], [60, 'ゆるい']], show: v => `${Math.round(M.inverse(1, v).ray)}^\\circ`, when: s => s.w === 'inv' }
  ],
  normalize: s => { if (s.w !== 'same') return {}; const L = Math.floor(M.limit(arcC(s)) / 5 + 1e-9) * 5; return { p: clamp(s.p, -L, L) }; },
  plots: [{ ratio: .96, view, draw, handles: s => {
    if (s.w === 'inv') { if (s.st > 0 && s.st < 4) return []; const r = M.inverse(s.k, s.f); return [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y) => { const f = clamp(Math.round((90 - 2 * (M.dir(r.A, [x, y]) - M.inverse(1, 0).ray) - 90) / 10) * 10, 0, 60); return { f, k: Math.hypot(...M.sub([x, y], r.A)) / Math.hypot(...M.sub(M.inverse(1, f).R, r.A)) }; } }]; }
    if (s.w === 'why' && s.st > 0 && s.st < 7) return []; const r = s.w === 'why' ? now(s) : M.make(arcC(s), s.p); return [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y) => { if (Math.hypot(x, y) < .2) return {}; const d = M.wrap(90 - M.dir(O, [x, y])); return { p: Math.abs(d) > 140 ? s.p : d }; } }]; } }],
  table: s => { const v = s.w === 'inv' ? M.inverse(M.placeK(s.k, s.st), s.f) : null, c = s.w === 'why' ? s.c : Math.round(arcC(s)); return { rows: [[v ? `$\\angle\\mathrm{AQB}=${M.AC / 2}^\\circ$` : `$\\angle\\mathrm{AOB}=${c}^\\circ$`, { calc: 'apb', ask: 'を測る', label: '$\\angle\\mathrm{APB}$', value: v ? `${v.side === 'on' ? '' : '約'}$${MA.num(v.atP.w, 0)}^\\circ$` : `$${MA.num(c / 2, 1)}^\\circ$` }]] }; },
  cases: s => {
    if (s.w === 'same') return { groups: [] };
    if (s.w === 'inv') { const r = M.inverse(M.placeK(s.k, s.st), s.f), n = N(s), t = (w, i, e) => ({ when: w, then: n >= i ? `$\\angle\\mathrm{APB}${e}\\angle\\mathrm{AQB}$` : '', on: false }), L = [t('円の内側', 2, '>'), t('円周上', 4, '='), t('円の外側', 3, '<')]; L[['in', 'on', 'out'].indexOf(r.side)].on = true; return { groups: [{ title: '点 $\\mathrm{P}$ の位置', items: L }] }; }
    const r = now(s), n = N(s), t = (w, k, i) => ({ when: w, then: n >= i ? `${eq('APB')}${side(s, sumP[k])}　${eq('AOB')}${side(s, sumO[k])}` : '', on: r.kind === k });
    return { groups: [{ title: '中心 $\\mathrm{O}$ の位置', items: [t('角の辺の上', 'on', 2), t('角の内側', 'in', 4), t('角の外側', 'out', 6)] }] };
  },
  points: [
    '<b>円周角の定理</b>：円周角は、同じ弧に対する中心角の半分。だから、同じ弧に対する円周角はすべて等しい。',
    '<b>半円の弧</b>に対する円周角は $90^\\circ$',
    '<b>円周角の定理の逆</b>：$\\mathrm{P,\\ Q}$ が直線 $\\mathrm{AB}$ の同じ側にあって $\\angle\\mathrm{APB}=\\angle\\mathrm{AQB}$ なら、4点 $\\mathrm{A,\\ B,\\ P,\\ Q}$ は1つの円周上にある。',
    '証明のかぎは、半径でできる二等辺三角形と、三角形の外角。'
  ],
  exercises: [
    { level: '基本', q: '円 $\\mathrm{O}$ の周上に3点 $\\mathrm{A,\\ B,\\ P}$ があり、$\\angle\\mathrm{OPA}=24^\\circ$、$\\angle\\mathrm{OPB}=31^\\circ$ である。中心 $\\mathrm{O}$ が $\\angle\\mathrm{APB}$ の内側にあるとき、$\\angle\\mathrm{AOB}$ の大きさを求めなさい。', hint: '直径 $\\mathrm{PC}$ をひいて、2つの二等辺三角形の外角を考える。',
      a: '<p>直径 $\\mathrm{PC}$ をひくと $\\angle\\mathrm{AOC}=2\\times24^\\circ=48^\\circ$、$\\angle\\mathrm{BOC}=2\\times31^\\circ=62^\\circ$</p><p>$\\angle\\mathrm{AOB}=48^\\circ+62^\\circ=110^\\circ$</p>', show: { w: 'why', st: 4, c: 110 } },
    { level: '基本', q: '線分 $\\mathrm{AB}$ を直径とする円の周上に点 $\\mathrm{P}$ があり、$\\angle\\mathrm{PAB}=37^\\circ$ である。$\\angle\\mathrm{PBA}$ の大きさを求めなさい。', hint: '半円の弧に対する円周角は何度か。',
      a: '<p>半円の弧に対する円周角だから $\\angle\\mathrm{APB}=90^\\circ$</p><p>$\\angle\\mathrm{PBA}=180^\\circ-90^\\circ-37^\\circ=53^\\circ$</p>', show: { w: 'same', st: 2, p: -15 } },
    { level: '標準', q: '円周上に4点 $\\mathrm{A,\\ B,\\ C,\\ D}$ がこの順に並んでいる。線分 $\\mathrm{AC}$ と $\\mathrm{BD}$ の交点を $\\mathrm{E}$ とすると、$\\angle\\mathrm{BAC}=42^\\circ$、$\\angle\\mathrm{AED}=105^\\circ$ であった。$\\angle\\mathrm{ACD}$ の大きさを求めなさい。', hint: '弧 $\\mathrm{BC}$ に対する円周角がもう1つある。$\\angle\\mathrm{AED}$ はどの三角形の外角か。',
      a: '<p>弧 $\\mathrm{BC}$ に対する円周角だから $\\angle\\mathrm{BDC}=\\angle\\mathrm{BAC}=42^\\circ$</p><p>$\\angle\\mathrm{AED}$ は $\\triangle\\mathrm{ECD}$ の外角だから $\\angle\\mathrm{ACD}=105^\\circ-42^\\circ=63^\\circ$</p>' },
    { level: '標準', q: '四角形 $\\mathrm{ABCD}$ で、$\\angle\\mathrm{BAC}=\\angle\\mathrm{BDC}=52^\\circ$、$\\angle\\mathrm{ACB}=33^\\circ$ である。$\\angle\\mathrm{ADC}$ の大きさを求めなさい。', hint: '$\\mathrm{A}$ と $\\mathrm{D}$ は直線 $\\mathrm{BC}$ の同じ側にある。4点はどんな位置にあるか。',
      a: '<p>$\\mathrm{A,\\ D}$ は直線 $\\mathrm{BC}$ の同じ側にあり $\\angle\\mathrm{BAC}=\\angle\\mathrm{BDC}$ だから、4点 $\\mathrm{A,\\ B,\\ C,\\ D}$ は1つの円周上にある。</p><p>弧 $\\mathrm{AB}$ に対する円周角だから $\\angle\\mathrm{ADB}=\\angle\\mathrm{ACB}=33^\\circ$</p><p>$\\angle\\mathrm{ADC}=33^\\circ+52^\\circ=85^\\circ$</p>', show: { w: 'inv', st: 4, k: 1 } },
    { level: '発展', q: '鋭角三角形 $\\mathrm{ABC}$ の頂点 $\\mathrm{B,\\ C}$ から辺 $\\mathrm{AC,\\ AB}$ に垂線をひき、交わる点をそれぞれ $\\mathrm{D,\\ E}$ とする。<br>(1) 4点 $\\mathrm{B,\\ C,\\ D,\\ E}$ が1つの円周上にあることを証明しなさい。<br>(2) 辺 $\\mathrm{BC}$ の真ん中の点を $\\mathrm{M}$ とする。$\\angle\\mathrm{A}=70^\\circ$ のとき、$\\angle\\mathrm{DME}$ の大きさを求めなさい。', hint: '(2) (1)の円の中心はどこか。弧 $\\mathrm{DE}$ に対する円周角は $\\angle\\mathrm{DBE}$',
      a: '<p>(1) $\\angle\\mathrm{BEC}=\\angle\\mathrm{BDC}=90^\\circ$ で、$\\mathrm{D,\\ E}$ は直線 $\\mathrm{BC}$ の同じ側にある。円周角の定理の逆から、4点 $\\mathrm{B,\\ C,\\ D,\\ E}$ は1つの円周上にある。</p><p>(2) $\\angle\\mathrm{BEC}=90^\\circ$ だから $\\mathrm{BC}$ はこの円の直径で、$\\mathrm{M}$ は中心。</p><p>$\\triangle\\mathrm{ABD}$ で $\\angle\\mathrm{DBE}=180^\\circ-90^\\circ-70^\\circ=20^\\circ$</p><p>$\\angle\\mathrm{DME}$ は弧 $\\mathrm{DE}$ に対する中心角だから $2\\times20^\\circ=40^\\circ$</p>' }
  ],
  thumb: { w: 'why', st: 4 }
});
})();
