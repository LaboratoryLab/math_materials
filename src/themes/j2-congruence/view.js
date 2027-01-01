(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j2-congruence'], { unit, add, sub, lerp, tip, pose } = M;
// 色の意味：青＝AB、緑＝5cm の AC、だいだい＝4cm（r）の辺、紫＝∠A、赤紫＝∠B、黄土＝∠C、黒＝条件から決まった辺
const INK = '#22304d', GREY = '#64748b', CAB = C.main, CO = C.max, CT = C.min, WA = C.sub, WB = C.accent, WC = C.gold;
const PAPER = '#fde68a', BACK = '#cfd9e6', OTHER = '#bfdbfe';
const N = s => Math.ceil(s.st - 1e-6), wide = (w, h) => w > 1.4 * h;
const COLS = { sss: [CAB, CT, CO], sas: [CAB, CO, INK], asa: [CAB, INK, INK], ssa: [CAB, INK, CO], aaa: [CAB, INK, INK] }; // AB、AC、BC
const ARM = 1.9, RAY = { sas: [6.4], asa: [6.15, 5.5], ssa: [11.7] };

/* ---------- 部品の置き場所（はじめ）と枠。たて長の図では下、横長の図では右に並べる ---------- */
const flat = (x, y) => ({ p: [x, y], t: 0 }), back = (x, y, L, t = 180) => ({ p: [x + L, y], t }); // back：右の端が A。文字がどれも棒の下にそろう
const TRAY = {
  sss: w => w ? { AB: flat(8.2, .3), AC: back(8.2, -1.2, 5), BC: flat(8.2, -2.7) } : { AB: flat(0, -1.9), AC: back(0, -3.25, 5), BC: flat(0, -4.6) },
  sas: w => w ? { AB: flat(8.2, 1.5), AC: back(8.2, .2, 4), A: flat(8.2, -1.7) } : { AB: flat(0, -1.5), AC: back(0, -2.7, 4), A: flat(0, -4.5) },
  asa: w => w ? { AB: flat(8.2, 1.9), A: flat(8.2, -1), B: { p: [14.2, -1], t: 120 } } : { AB: flat(0, -1.5), A: flat(0, -4.3), B: { p: [6, -4.3], t: 120 } },
  ssa: w => w ? { AB: flat(8.2, 3.1), BC: flat(8.2, 1.9), A: flat(8.2, .1) } : { AB: flat(0, -1.4), BC: flat(0, -2.6), A: flat(0, -4.4) },
  aaa: w => w ? { A: flat(9.4, 1.3), C: { p: [12.1, 1.3], t: 55 }, B: { p: [14.8, 1.3], t: 120 } } : { A: flat(0, -2.9), C: { p: [3.7, -2.9], t: 55 }, B: { p: [7.4, -2.9], t: 120 } }
};
const BOX = {
  sss: w => w ? [[7.6, 14.8, -3.6, .9], [-.8, 14.7, -4.3, 4.3], [-.8, 14.7, -4.3, 4.3], [-.8, 6.8, -4.3, 4.3], [-.8, 6.8, -4, 4.1], [-.8, 14.7, -4, 4.1]] : [[-.6, 6.6, -5.3, -1.4], [-.8, 6.8, -5.1, 4.1], [-.8, 6.8, -5.1, 4.1], [-.8, 6.8, -5.1, 4.1], [-.8, 6.8, -4.7, 4.1], [-.8, 6.8, -5.9, 4.1]],
  sas: w => w ? [[7.6, 14.8, -2.2, 2.1], [-.8, 14.7, -1.9, 3.4], [-.8, 14.7, -1.9, 3.4], [-.8, 6.8, -1.1, 3.3], [-.8, 6.8, -2.8, 3], [-.8, 14.7, -2.8, 3]] : [[-.6, 6.6, -5, -1.1], [-.8, 6.8, -4.9, 3.2], [-.8, 6.8, -4.9, 3.2], [-.8, 6.8, -4.9, 3.2], [-.8, 6.8, -4.1, 3.2], [-.8, 6.8, -4.5, 3.2]],
  asa: w => w ? [[7.6, 14.8, -1.5, 2.3], [-.8, 14.8, -1.5, 5], [-.8, 14.8, -1.5, 5], [-.8, 6.8, -1.1, 5.1], [-.8, 6.8, -5, 5.1], [-.8, 14.8, -3.6, 5.1]] : [[-.6, 6.6, -4.9, -1.1], [-.8, 6.8, -4.8, 4.9], [-.8, 6.8, -4.8, 4.9], [-.8, 6.8, -4.8, 4.9], [-.8, 6.8, -5, 4.9], [-.8, 6.8, -6.9, 4.9]],
  ssa: w => w ? [[7.6, 15.2, -.5, 3.6], [-.9, 14.9, -.9, 6.7]] : [[-.6, 7.1, -5, -1], [-.9, 10.3, -4.6, 6.7]],
  aaa: w => w ? [[8.9, 15.3, .6, 3.6], [-.8, 15.2, -1, 6.3], [-.8, 8.8, -1, 6.3]] : [[-.5, 7.9, -3.5, -.7], [-.8, 8.8, -3.4, 6.3], [-.8, 8.8, -3.4, 6.3], [-.8, 8.8, -1.3, 6.3]]
};
/** 段階が進む間に枠を寄せる。右に部品が残っている段階では、それが動いてから寄せる */
const view = (s, w, h) => { const L = BOX[s.k](wide(w, h)), n = N(s), at = i => L[clamp(i, 0, L.length - 1)], b = lerp(at(n - 1), at(n), n ? prog(s.st, n, ...(s.k === 'aaa' && n === 2 ? [.72, 1] : n === 3 ? [.25, .6] : [0, .3])) : 1); return { x: [b[0], b[1]], y: [b[2], b[3]], equal: true, pad: [8, 8, 8, 8] }; };

/* ---------- 部品 ---------- */
const lab = (g, p, t, v, o = {}) => { const d = Math.hypot(...v) || 1, e = (o.far || 1.05) * g.fs / d; g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: v[0] * e, dy: -v[1] * e, size: 1.1, color: INK, ...o }); };
/** 長さの決まった棒。side：向きに対して文字を置く側（1：左、-1：右） */
const stick = (g, o, L, color, t, side, q = {}) => { const a = o.p, b = tip(o, L); g.seg(a, b, { color, w: 5.5, ...q }); if (t) g.side(a, b, t, { from: add(lerp(a, b, .5), unit(o.t + 90), -side), color, bold: true, size: 1.1, gap: 7 * g.u, at: q.at }); };
/** 大きさの決まった角。arm：辺の長さ、R：弧の半径 */
const wedge = (g, o, w, color, t, q = {}) => { const R = q.R || .95, f = x => tip({ p: o.p, t: o.t + w * x }, R), pts = MA.range(0, 1, 1 / 30).map(f), op = q.op ?? 1;
  if (q.arm) for (const e of [0, w]) g.seg(o.p, tip({ p: o.p, t: o.t + e }, q.arm), { color, w: 2.8, op });
  g.poly([o.p, ...pts], { fill: color, fop: .22 * op, color: 'none' }); g.poly(pts, { close: false, color, w: 2.8, op });
  if (t && op > .6) lab(g, tip({ p: o.p, t: o.t + w / 2 }, R), t, unit(o.t + w / 2), { color, bold: true, size: 1, far: q.far || 1.15 }); };
const ray = (g, p, a, L, e, color, op = .75) => e > 0 && g.seg(p, add(p, unit(a), L * e), { color, w: 2.6, op });
/** 三角形。cols：AB、AC、BC の色 */
const tri = (g, T, cols, o = {}) => { const op = o.op ?? 1, w = o.w || 4.6; if (op <= .01) return; g.poly(T, { fill: o.fill || PAPER, fop: MA.round((o.fop ?? .5) * op, 3), color: 'none' }); [[0, 1], [0, 2], [1, 2]].forEach(([i, j], n) => g.seg(T[i], T[j], { color: cols[n], w: cols[n] === INK ? w - 1.2 : w, op: MA.round(op, 3), dash: o.dash })); };
const dot = (g, p, t, v, o = {}) => { g.pt(...p, { color: o.dot || INK, r: 5.5 }); if (t) lab(g, p, t, v, o); };
const out = (T, i) => sub(T[i], M.mid(T));
const LA = [-.55, -1], LB = [.55, -1], CM = ' cm', moved = (s, i, a, b, f = 0, t = .6) => pose(a, b, prog(s.st, i, f, t));

/* ---------- 合同条件の3つ：かく → 下側にもできる → 折ると重なる → 別の所にかいたものも重なる ---------- */
const drawOne = (g, s, q) => {
  const k = s.k, st = s.st, n = N(s), E = (i, a, b) => prog(st, i, a, b), w = wide(g.w, g.h), P = TRAY[k](w), cols = COLS[k], { A, B } = q, c = q.Cs[0], low = [c[0], -c[1]], T = [A, B, c];
  const ab = moved(s, 1, P.AB, flat(0, 0), .1, .9), tA = '$', a1 = { p: A, t: 0 }, full = E(3, .86, 1), turn = E(4, .38, .92), two = k === 'sss' ? E(3, .86, 1) : E(4, .02, .24), last = n === 5, gone = E(5, 0, .15);
  const wedges = (o = 1, lb) => { if (q.wA) wedge(g, a1, q.wA, WA, lb ? `${q.wA}°` : "", { op: o }); if (q.wB) wedge(g, { p: B, t: 180 - q.wB }, q.wB, WB, lb ? `${q.wB}°` : "", { op: o }); };

  /* 条件の部品を1つずつ置く */
  if (k === 'sss') {
    const a0 = 52, b0 = 250, b1 = 110, bC = M.ang(sub(c, B)), fade = n > 4 ? 0 : 1 - E(4, 0, .3);
    const aA = n < 2 ? null : -a0 + 2 * a0 * E(2, .4, 1), aB = n < 3 ? null : b0 + (b1 - b0) * E(3, .24, .74), set = E(3, .76, .9);
    if (aA !== null && fade > 0) { if (st > 1.4) g.arc(A, q.b, -a0 * Math.PI / 180, aA * Math.PI / 180, { color: CT, w: 2.6, op: fade }); if (n === 3 && st > 2.24 || n > 3) g.arc(B, q.a, b0 * Math.PI / 180, aB * Math.PI / 180, { color: CO, w: 2.6, op: fade }); }
    if (full < 1) {
      if (n < 2) stick(g, P.AC, q.b, CT, q.b + CM, 1); else stick(g, n === 2 && st < 1.4 ? moved(s, 2, P.AC, { p: A, t: -a0 }, .02, .38) : { p: A, t: lerp(aA, M.ang(c), set) }, q.b, CT, q.b + CM, 1);
      if (n < 3) stick(g, P.BC, q.a, CO, q.a + CM, -1); else stick(g, st < 2.24 ? moved(s, 3, P.BC, { p: B, t: b0 }, .02, .22) : { p: B, t: lerp(aB, bC, set) }, q.a, CO, q.a + CM, -1);
    }
  } else {
    const pa = moved(s, 2, P.A, a1, .05, .5), ra = E(2, .5, .95), rest = k === 'asa' ? 1 - full : 1 - .65 * full - .35 * E(4, 0, .25);
    if (rest > 0) ray(g, A, q.wA, RAY[k][0], ra, WA, .75 * rest);
    if (k === 'sas') {
      if (full < 1) { const o = n < 3 ? P.AC : moved(s, 3, P.AC, { p: A, t: q.wA }, .05, .6), e = E(3, .66, .86); if (e > 0) g.seg(B, lerp(B, c, e), { color: INK, w: 3.4 }); stick(g, o, q.b, CO, q.b + CM, 1); }
    } else { const pb = moved(s, 3, P.B, { p: B, t: 180 - q.wB }, .05, .45), rb = E(3, .45, .82); if (rest > 0) ray(g, B, 180 - q.wB, RAY[k][1], rb, WB, .75 * rest); if (st < 2.999) wedge(g, pb, q.wB, WB, `${q.wB}°`, { arm: ARM * (1 - rb) }); }
    if (full < 1) wedge(g, pa, q.wA, WA, `${q.wA}°`, { arm: n < 2 || ra < .5 ? ARM : 0 });
  }
  if (full < 1) stick(g, ab, q.c, CAB, q.c + CM, -1);

  /* かけた三角形と、下側の三角形 */
  if (full > 0) tri(g, T, cols, { op: full });
  if (two > 0 && !last) { const up = turn > 0, L = [A, B, low]; if (!up) tri(g, L, cols, { op: two, fop: k === 'sss' ? .3 : .5 }); else tri(g, L, cols, { op: .5, fop: 0, w: 2.8, dash: true }); if (k !== 'sss' && !up) { if (q.wA) wedge(g, { p: A, t: -q.wA }, q.wA, WA, `${q.wA}°`, { op: two }); if (q.wB) wedge(g, { p: B, t: 180 }, q.wB, WB, `${q.wB}°`, { op: two }); } }
  if (full === 1) wedges(1, true);
  let apex = null;
  if (n === 4 && turn > 0 || last && gone < 1) { const f = M.fold(c, last ? 180 : 180 * turn), z = f[2]; apex = [f[0] + .2 * z, f[1] + .3 * z]; const back = turn > .5; // 高さは、ななめ上にずらしてかく
    tri(g, [A, B, apex], cols, { fill: back ? BACK : PAPER, fop: .9, op: last ? 1 - gone : 1 }); if (turn === 1 && !last) wedges(); }

  /* 別の所にかいた △DEF */
  const u = E(5, .3, .95), come = E(5, 0, .22);
  if (last) { const G0 = w ? [11.3, .5] : [3, { sss: -3.05, sas: -2.5, asa: -3.5 }[k]], a0 = w ? -160 : -170, F = u === 1 ? T : M.place(T, lerp(G0, M.mid(T), u), a0 * (1 - u)), t = a0 * (1 - u);
    if (u > 0) { const S = M.place(T, G0, a0); tri(g, S, cols, { op: .5, fop: 0, w: 2.8, dash: true }); S.forEach((p, i) => lab(g, p, 'DEF'[i], out(S, i), { color: GREY })); } // もとの場所
    tri(g, F, cols, { fill: OTHER, fop: .8, op: come }); if (come > .6) { if (q.wA) wedge(g, { p: F[0], t }, q.wA, WA, ''); if (q.wB) wedge(g, { p: F[1], t: t + 180 - q.wB }, q.wB, WB, ''); }
    if (u < 1) F.forEach((p, i) => { g.pt(...p, { color: INK, r: 5.5 }); if (come > .6 && u === 0) lab(g, p, 'DEF'[i], out(F, i)); }); }

  /* 点と文字 */
  const done = last && u === 1, e = 1.05; // 重なったときは、両方の名前を書く
  if (n >= 1 && st > .9) { dot(g, A, done ? 'A(D)' : 'A', done ? [-.05, -1] : LA); dot(g, B, done ? 'B(E)' : 'B', done ? [.05, -1] : LB); }
  if (full > .5) { const folded = n === 4 && turn === 1; dot(g, c, done ? 'C(F)' : folded ? "C(C')" : 'C', [0, 1], { far: e }); if (two > .5 && !last && !folded) { const p = apex || low; dot(g, p, "C'", apex && apex[1] > -.2 ? [1, .1] : [0, -1], { far: apex && apex[1] > -.2 ? 1.2 : e }); } }
  if (full === 1 && !(n === 4 && turn > 0 && turn < 1)) [[0, 1, q.c, CAB], [0, 2, q.b, cols[1]], [1, 2, q.a, cols[2]]].forEach(([i, j, v, col]) => v && g.side(T[i], T[j], v + CM, { from: M.mid(T), color: col, bold: true, size: 1.1, gap: 7 * g.u }));
};

/* ---------- 2辺と、間でない角：BC の棒を回すと、半直線に何回ぶつかるか ---------- */
const swing = q => [180.5, Math.min(60, q.far ? M.ang(sub(q.far, q.B)) - 8 : 60)];
const drawSSA = (g, s, q) => {
  const st = s.st, n = N(s), E = (i, a, b) => prog(st, i, a, b), w = wide(g.w, g.h), P = TRAY.ssa(w), { A, B, Cs } = q, cols = COLS.ssa, a1 = { p: A, t: 0 }, two = Cs.length === 2, far = q.far, near = two ? Cs[0] : null, [t0, t1] = swing(q);
  const pa = moved(s, 2, P.A, a1, .05, .5), ra = E(2, .5, .95), t = lerp(t0, t1, E(3, .28, .82)), home = far ? M.ang(sub(far, B)) : 120, set = E(3, .84, .98), hit = E(3, .84, .98), tF = E(4, .5, .8), show = E(4, 0, .2), mv = E(4, .24, .7);
  ray(g, A, q.wA, RAY.ssa[0], ra, WA);
  if (n >= 3 && st > 2.28) g.arc(B, q.a, t0 * Math.PI / 180, t * Math.PI / 180, { color: CO, w: 2.6, op: 1 - .35 * E(4, 0, .2) });
  const H = n >= 5 || (n >= 3 && q.n === 0 && hit > .5); // B から半直線までの距離
  const TF = far && [A, B, far], one = n >= 4 && far ? (two ? tF : show) : 0;
  if (one > 0) tri(g, TF, cols, { op: one });
  const dist3 = () => { if (q.n && q.a === q.h) { if (H) g.angle(q.H, A, B, { right: true, color: GREY, w: 2.4, r: 20 }); return; } if (H) { const e = n === 5 && q.n ? E(5, .1, .6) : 1; g.seg(B, lerp(B, q.H, e), { color: GREY, w: 2.6, dash: true }); if (e === 1) { g.angle(q.H, A, B, { right: true, color: GREY, w: 2.4, r: 20 }); g.side(B, q.H, q.h + CM, { from: [9, 3], color: GREY, size: 1, gap: 4 * g.u, at: q.n ? .5 : .3 }); } } };
  if (!q.n) dist3();
  const pen = () => stick(g, n < 3 ? P.BC : st < 2.28 ? moved(s, 3, P.BC, { p: B, t: t0 }, .02, .24) : { p: B, t: lerp(t, home, set) }, q.a, CO, 'r', -1);
  if (two && n === 3 && hit > 0 || two && n === 4 && show < 1) g.seg(B, near, { color: CO, w: 4, dash: true, op: hit });
  if (one < 1) { stick(g, moved(s, 1, P.AB, flat(0, 0), .1, .9), q.c, CAB, q.c + CM, -1); pen(); }
  wedge(g, pa, q.wA, WA, `${q.wA}°`, { arm: n < 2 || ra < .5 ? ARM : 0 });
  if (one === 1) { const o = { bold: true, size: 1.1, gap: 7 * g.u }; g.side(A, B, q.c + CM, { from: far, color: CAB, ...o }); g.side(B, far, 'r', { from: A, color: CO, ...o }); }
  if (q.n) dist3();

  /* A に近い方の三角形を、形を変えずにずらして取り出す */
  if (two && show > 0) { const d = lerp([0, 0], w ? [8.1, .3] : [0, -3.5], mv), T = [A, B, near].map(p => add(p, d)); tri(g, T, cols, { op: show, fill: OTHER, fop: .75 });
    if (mv > 0) { wedge(g, { p: T[0], t: 0 }, q.wA, WA, near[0] > 1.6 ? `${q.wA}°` : '', { R: Math.min(.95, M.dist(A, near) * .5) }); T.forEach((p, i) => dot(g, p, 'ABC'[i], [LA, LB, [-.3, 1]][i])); if (mv === 1) { const o = { from: M.mid(T), bold: true, size: 1.1, gap: 7 * g.u }; g.side(T[0], T[1], q.c + CM, { color: CAB, ...o }); g.side(T[1], T[2], 'r', { color: CO, ...o }); } } }

  if (n >= 1 && st > .9) { const thru = q.a === q.c && n >= 3 && hit > .5; dot(g, A, 'A', LA); if (thru) g.pt(...A, { color: CO, r: 6.5, open: true }); dot(g, B, 'B', LB); }
  if (n >= 3 && hit > .5) { if (two) { if (mv === 0) dot(g, near, 'C', [-.5, 1], { far: 1.15 }); else { g.pt(...near, { color: CO, r: 5.5, open: true }); lab(g, near, 'C', [-.5, 1], { far: 1.15 }); } } if (far) dot(g, far, two ? "C'" : 'C', [-.5, 1], { far: 1.15 }); }
};

/* ---------- 3つの角：AB の長さが自由 ---------- */
const second = c => c <= 5 ? c + 2 : c - 2;
const drawAAA = (g, s, q) => {
  const st = s.st, n = N(s), E = (i, a, b) => prog(st, i, a, b), P = TRAY.aaa(wide(g.w, g.h)), { A, B, c } = q, T = [A, B, q.Cs[0]], cols = COLS.aaa, big = c >= 4, R = clamp(c * .2, .4, .95), f = i => ({ R: n < 2 ? .95 : lerp(.95, R, E(2, .1, .4)), far: 1.1 });
  const grow = E(1, .1, .9), full = E(2, .58, .7), all = E(4, 0, .7), t = (v, a) => (n < 2 || big ? `${a}°` : '');
  const Cof = v => M.make({ k: 'aaa', c: v }).Cs[0];
  if (all > 0) for (const v of MA.range(2, 8)) if (v !== c) { const p = Cof(v), b = [v, 0]; g.seg(A, p, { color: GREY, w: 1.8, op: all * .6 }); g.seg(b, lerp(b, p, all), { color: GREY, w: 2.2, op: .8 }); g.pt(...b, { color: GREY, r: 3.5 }); }
  if (all > 0) g.seg(A, [8 * all, 0], { color: GREY, w: 1.8, op: .6 });
  /* 長さを変えてもう1つかく：BC と同じ角でひいた直線を、平行にずらす */
  const go = E(3, .15, .85), c2 = second(c); if (n === 3 && go > 0) { const v = lerp(c, c2, go), T2 = [A, [v, 0], Cof(v)]; if (c2 > c) tri(g, T2, [CAB, INK, INK], { fill: OTHER, fop: .8 }); drawNow(); if (c2 < c) { tri(g, T2, [CAB, INK, INK], { fill: OTHER, fop: .8 }); wedge(g, { p: A, t: 0 }, q.wA, WA, '', { R }); } wedge(g, { p: T2[1], t: 120 }, q.wB, WB, v >= 4 && go === 1 ? `${q.wB}°` : '', { R: clamp(v * .2, .4, .95) }); if (go === 1) { wedge(g, { p: T2[2], t: 230 }, q.wC, WC, v >= 4 ? `${q.wC}°` : '', { R: clamp(v * .2, .4, .95) }); dot(g, T2[2], "C'", [-.7, 1]); } dot(g, T2[1], go === 1 ? "B'" : '', LB); } else drawNow();
  function drawNow() {
    if (full > 0) { if (n === 3) g.poly(T, { fill: '#fff', fop: 1, color: 'none' }); tri(g, T, cols, { op: full }); }
    if (n >= 1 && full < 1) { const b = lerp(A, B, grow); if (grow > 0) g.seg(A, b, { color: CAB, w: 5.5 }); }
    const ra = E(2, .22, .42), rb = E(2, .42, .6); if (full < 1) { ray(g, A, q.wA, M.dist(A, T[2]), ra, INK, 1); ray(g, B, 120, M.dist(B, T[2]), rb, INK, 1); }
    wedge(g, moved(s, 2, P.A, { p: A, t: 0 }, .02, .22), q.wA, WA, t(c, q.wA), { ...f(), arm: n < 2 || ra < .3 ? 1.6 : 0 });
    wedge(g, moved(s, 2, P.B, { p: B, t: 120 }, .2, .42), q.wB, WB, n === 3 && go > 0 && c < c2 && c < 4 ? '' : t(c, q.wB), { ...f(), arm: n < 2 || rb < .3 ? 1.6 : 0 });
    wedge(g, moved(s, 2, P.C, { p: T[2], t: 230 }, .68, .96), q.wC, WC, t(c, q.wC), { ...f(), arm: n < 2 || E(2, .68, .96) < 1 ? 1.6 : 0 });
    if (n >= 1 && grow === 1 && n !== 3) g.side(A, B, 'c', { from: T[2], color: CAB, bold: true, size: 1.15, gap: 7 * g.u });
    if (grow > 0) { dot(g, A, 'A', LA); if (grow === 1) dot(g, B, 'B', LB); } if (full > .5) dot(g, T[2], 'C', [-.7, 1]);
  }
};
const draw = (g, s) => ({ ssa: drawSSA, aaa: drawAAA }[s.k] || drawOne)(g, s, M.make(s));

/* ---------- 文 ---------- */
const cm = v => `${v}\\,\\mathrm{cm}`, sd = (n, v) => `\${\\mathrm{${n}}=${cm(v)}}$`, an = (n, v) => `\${\\angle\\mathrm{${n}}=${v}^\\circ}$`;
const FOLD = '<b>折り返すと重なる</b>から、同じ三角形とみる。', PUT = '別の所にかいた △DEF も、DE を AB に';
const STEPS = {
  sss: () => ['3つの辺の長さが決まっている。この3本を組み合わせて、三角形をつくる。', 'まず AB を置く。残りは C の場所。どこにあればよいか。', `AC（$${cm(5)}$）を A につないで回す。C は、この弧の上のどこかにある。`, `BC（$${cm(4)}$）を B につないで回す。2つの弧が交わるのは、C と C$'$ の2か所だけ。`, `下の △ABC$'$ は、AB で${FOLD}`, `${PUT}合わせると、F が C に重なる。<b>1つに決まる。</b>`],
  sas: () => [`2つの辺の長さと、その<b>間の角</b>の大きさが決まっている。`, 'まず AB を置く。残りは C の場所。どこにあればよいか。', '$30^\\circ$ の角を A に置く。C は、この半直線の上のどこかにある。', `C は、半直線の上で A から $${cm(4)}$ の所。1か所しかない。BC も自動的に決まる。`, `角を AB の下側に置いても C$'$ ができる。これは、直線 AB で${FOLD}`, `${PUT}、DF を AC に合わせると、ぴったり重なる。<b>1つに決まる。</b>`],
  asa: () => ['1つの辺の長さと、その<b>両端の角</b>の大きさが決まっている。', 'まず AB を置く。残りは C の場所。どこにあればよいか。', '$50^\\circ$ の角を A に置く。C は、この半直線の上のどこかにある。', '$60^\\circ$ の角を B に置く。2本の半直線が交わるのは1か所だけ。そこが C になる。', `角を AB の下側に置いても C$'$ ができる。これは、直線 AB で${FOLD}`, `${PUT}合わせると、F が C に重なる。<b>1つに決まる。</b>`],
  ssa: s => { const n = M.make(s).n, r = num(s.r), R = `$r=${cm(r)}$`; return [`2つの辺の長さと角の大きさが決まっている。$30^\\circ$ の角 A は、AB と BC の<b>間にない</b>。`, 'まず AB を置く。残りは C の場所。どこにあればよいか。', '$30^\\circ$ の角を A に置く。C は、この半直線の上のどこかにある。',
    `BC（${R}）を B につないで回す。半直線に${n === 2 ? `届くのは、C と C$'$ の<b>2か所</b>。` : n ? (s.r === 3 ? '<b>1か所</b>でふれる。' : `届くのは<b>1か所</b>。${s.r === 6 ? 'A では三角形にならない。' : ''}`) : '<b>届かない</b>。'}`,
    n === 2 ? `△ABC と △ABC$'$ は、どちらも条件に合うのに、形がちがう。<b>1つに決まらない。</b>` : n ? `${R} のときは、三角形は1つだけ。$r$ がほかの長さなら、どうなるか。` : `${R} では短すぎて、三角形はできない。$r$ がほかの長さなら、どうなるか。`,
    `B から半直線までは $${cm(3)}$（1辺 $${cm(6)}$ の正三角形の半分）。$r$ が $3$ より長く $6$ より短いと、2つできる。`]; },
  aaa: s => ['3つの角の大きさだけが決まっている。辺の長さの条件はない。', `AB の長さ $c$ は決まっていない。ここでは $c=${cm(s.c)}$ にする。`, '$50^\\circ$ と $60^\\circ$ の角を A と B に置く。残りの角は ${180^\\circ-50^\\circ-60^\\circ=70^\\circ}$ で、ぴったり合う。', `AB の長さを変えて、もう1つかく。BC と B$'$C$'$ は平行なので、3つの角は変わらない。`, '大きさのちがう三角形が<b>いくつでも</b>できる。AB の長さも決めれば、1つに決まる。']
};
const PB = { sss: () => `${sd('AB', 6)}、${sd('AC', 5)}、${sd('BC', 4)}`, sas: () => `${sd('AB', 6)}、${sd('AC', 4)}、${an('A', 30)}`, asa: () => `${sd('AB', 6)}、${an('A', 50)}、${an('B', 60)}`, ssa: () => `${sd('AB', 6)}、${sd('BC', 'r')}、${an('A', 30)}`, aaa: () => `${an('A', 50)}、${an('B', 60)}、${an('C', 70)}` };
const MS = { sss: [0, 2200, 4200, 5600, 4600, 5200], sas: [0, 2200, 3000, 3600, 5200, 5200], asa: [0, 2200, 3000, 3600, 5200, 5200], ssa: [0, 2200, 3000, 6000, 5200, 2000], aaa: [0, 1800, 6800, 3600, 2200] };
const count = s => { const q = M.make(s), n = N(s); if (n < ({ aaa: 4 }[s.k] || 4)) return '？'; return q.n === Infinity ? 'いくつでもできる' : q.n ? `$${q.n}$つ` : 'できない'; };

MA.define({
  id: 'j2-congruence', subject: 'J2', unit: '平行と合同',
  title: '三角形が1つに決まる条件',
  lead: '辺と角の条件から三角形をかいていくと、1つに決まる場合と、決まらない場合がある。合同条件に「間の角」「両端の角」とある理由がわかる。',
  problem: s => `${PB[s.k]()} の △ABC は、<b>1つに決まる</b>といえるか。裏返して重なる三角形は、同じとみる。`,
  vary: s => ({ ssa: '$r$（辺 BC の長さ）を $2\\,\\mathrm{cm}$ から $6.5\\,\\mathrm{cm}$ まで', aaa: '$c$（辺 AB の長さ）を $2\\,\\mathrm{cm}$ から $8\\,\\mathrm{cm}$ まで' })[s.k] || '三角形をかく条件（5通り）',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '条件', init: 'sss', options: [['sss', '3辺'], ['sas', '2辺と間の角'], ['asa', '1辺と両端の角'], ['ssa', '2辺と、間でない角'], ['aaa', '3つの角']], onset: () => ({ r: 4, c: 5 }) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => MS[s.k][n], steps: s => STEPS[s.k](s) },
    { key: 'r', label: '$r$', name: 'BCの長さr', min: 2, max: 6.5, step: .5, init: 4, marks: [2, 3, 4, 5, 6], show: v => cm(num(v)), when: s => s.k === 'ssa' },
    { key: 'c', label: '$c$', name: 'ABの長さc', min: 2, max: 8, step: 1, init: 5, marks: [2, 4, 6, 8], show: v => cm(num(v)), when: s => s.k === 'aaa' }
  ],
  plots: [{ ratio: 1.06, view, draw }],
  readout: s => [['できる三角形', count(s)]],
  cases: s => { if (s.k !== 'ssa' || N(s) < 5) return { groups: [] }; return { groups: [{ title: '$r$ と、できる三角形の数', items: [{ when: '$r<3$', then: '半直線に届かない。できない', on: s.r < 3 }, { when: '$r=3$', then: '1か所でふれる。1つ（直角三角形）', on: s.r === 3 }, { when: '$3<r<6$', then: '2か所に届く。2つ', on: s.r > 3 && s.r < 6 }, { when: '$r\\geqq 6$', then: '1か所に届く。1つ', on: s.r >= 6 }] }] }; },
  points: [
    '三角形の<b>合同条件</b>：①3組の辺　②2組の辺とその<b>間の角</b>　③1組の辺とその<b>両端の角</b>　が、それぞれ等しい。',
    '「2組の辺と1組の角」だけでは、角が間にないとき、形のちがう三角形が2つできることがある。',
    '「3組の角」だけでは、大きさが決まらない。'
  ],
  exercises: [
    { level: '基本', q: '次の条件の △ABC のうち、1つに決まるものをすべて選びなさい。<br>ア　$\\mathrm{AB}=7\\,\\mathrm{cm},\\ \\mathrm{BC}=5\\,\\mathrm{cm},\\ \\mathrm{CA}=4\\,\\mathrm{cm}$<br>イ　$\\angle\\mathrm{A}=40^\\circ,\\ \\angle\\mathrm{B}=60^\\circ,\\ \\angle\\mathrm{C}=80^\\circ$<br>ウ　$\\mathrm{AB}=5\\,\\mathrm{cm},\\ \\mathrm{AC}=7\\,\\mathrm{cm},\\ \\angle\\mathrm{A}=70^\\circ$<br>エ　$\\mathrm{AB}=8\\,\\mathrm{cm},\\ \\mathrm{BC}=5\\,\\mathrm{cm},\\ \\angle\\mathrm{A}=35^\\circ$', hint: '角は、2つの辺の間にあるか。辺の条件があるか。',
      a: '<p>アは3辺。ウは2辺とその間の角。どちらも1つに決まる。</p><p>イは大きさが決まらない。エは ∠A が AB と BC の間にない（実際にかくと2つできる）。</p><p>答え：ア、ウ</p>' },
    { level: '基本', q: '△ABC と △DEF で、$\\mathrm{AB=DE},\\ \\angle\\mathrm{A}=\\angle\\mathrm{D}$ がわかっている。あと1つ、次のどれが等しいとわかっても、<b>合同とはいえない</b>ものはどれか。<br>ア　$\\mathrm{AC=DF}$　　イ　$\\mathrm{BC=EF}$<br>ウ　$\\angle\\mathrm{B}=\\angle\\mathrm{E}$　　エ　$\\angle\\mathrm{C}=\\angle\\mathrm{F}$', hint: 'それぞれ、AB と ∠A に条件を1つ加えて、三角形をかいてみる。エは、残りの角も求める。',
      a: '<p>アは2組の辺とその間の角。ウは1組の辺とその両端の角。</p><p>エは、$180^\\circ$ からひくと $\\angle\\mathrm{B}=\\angle\\mathrm{E}$ もわかるので、ウと同じ。</p><p>イは、∠A が AB と BC の間にないので、合同とはいえない。答え：イ</p>' },
    { level: '標準', q: '$\\mathrm{AB}=10\\,\\mathrm{cm},\\ \\angle\\mathrm{A}=30^\\circ,\\ \\mathrm{BC}=x\\,\\mathrm{cm}$ の △ABC をかく。形のちがう三角形が2つできるような、$x$ の値の範囲を求めなさい。', hint: 'B から、∠A のもう1つの辺までの距離は、1辺 $10\\,\\mathrm{cm}$ の正三角形の半分。',
      a: '<p>B から半直線までの距離は $\\dfrac{10}{2}=5\\,(\\mathrm{cm})$ だから、$x>5$ なら、B を中心とする弧は2点で交わる。</p><p>$x\\geqq 10$ になると、A の側の交点では三角形ができない。</p><p>答え：$5<x<10$</p>' },
    { level: '標準', q: '$\\mathrm{AB}$ と $\\mathrm{BC}$ の長さと $\\angle\\mathrm{A}$ を決めて △ABC をかくと、C の場所が2つできた。A に近い方を C、遠い方を C$\'$ とする。$\\angle\\mathrm{ACB}=115^\\circ$ のとき、$\\angle\\mathrm{AC\'B}$ の大きさを求めなさい。', hint: 'BC と BC$\'$ は同じ長さ。△BCC$\'$ はどんな三角形か。',
      a: '<p>$\\mathrm{BC=BC\'}$ だから、△BCC$\'$ は二等辺三角形。</p><p>$\\angle\\mathrm{BCC\'}=180^\\circ-115^\\circ=65^\\circ$ で、$\\angle\\mathrm{BC\'C}$ もこれと等しい。</p><p>答え：$65^\\circ$（2つの角の和は、いつも $180^\\circ$ になる）</p>' },
    { level: '発展', q: '3つの角が $50^\\circ,\\ 60^\\circ,\\ 70^\\circ$ で、どれか1つの辺の長さが $5\\,\\mathrm{cm}$ の三角形がある。このような三角形は、全部で何種類できるか。裏返して重なるものは、同じとみる。', hint: '$5\\,\\mathrm{cm}$ の辺の両端の角は、どの2つか。',
      a: '<p>$5\\,\\mathrm{cm}$ の辺の両端の角は、$50^\\circ$ と $60^\\circ$、$60^\\circ$ と $70^\\circ$、$50^\\circ$ と $70^\\circ$ の3通り。</p><p>どの場合も、1辺とその両端の角が決まるので、三角形は1つずつ決まる。</p><p>$5\\,\\mathrm{cm}$ の辺と向かい合う角がちがうので、3つは合同ではない。答え：$3$ 種類</p>' }
  ],
  thumb: { k: 'ssa', st: 4 }
});
})();
