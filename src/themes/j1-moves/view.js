(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j1-moves'], { add, sub, lerp, unit } = M;
// 色の意味：青＝もとの図形、だいだい＝移動した図形、緑＝対応する点どうしのつながり（等しい長さ）、紫＝角、赤紫＝回転の中心・対称の軸
const OLD = C.main, NEW = C.max, LINK = C.min, ANG = C.sub, KEY = C.accent, FO = '#c9d9f8', FN = '#fbd9c5', TRAIL = '#94a3b8';
const N = s => Math.ceil(s.st - 1e-6), rest = s => s.st === N(s), R = t => `\\mathrm{${t}}`, NAME = ['A', 'B', 'C'];

/* ---------- 部品 ---------- */
const px = (g, v) => v * g.fs / g.kx; // 文字の大きさを1とした長さ
const tri = (g, T, neu, o = {}) => g.poly(T, { fill: neu ? FN : FO, fop: .75, color: neu ? NEW : OLD, w: 3.4, ...o });
/** 頂点の文字。図形についたまま動く向き a° に置く */
const name = (g, p, a, t, color, gap = .98) => { const v = unit(a); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: v[0] * gap * g.fs * (t.length > 1 ? 1.12 : 1), dy: -v[1] * gap * g.fs, color, bold: true }); };
const names = (g, q, T, u, neu) => T.forEach((p, i) => name(g, p, neu ? M.side(q, i, u) : q.L[i], NAME[i] + (neu ? "'" : ''), neu ? NEW : OLD));
/** 斜めから見ているときも、図形から見て同じ側に文字を置く */
const seen = (to, p, a) => { const o = to(p), v = to(add(p, unit(a), .01)); return M.ang(sub(v, o)); };
/** 直線 ℓ の名前。下の端の、線の右側 */
const ell = (g, L) => { const a = M.ang(sub(L[1], L[0])); name(g, lerp(L[0], L[1], px(g, .5) / M.dist(...L)), a - 90, 'ℓ', KEY, .85); };
/** 等しい長さの印（n 本）。線分 pq の上、k の位置 */
const tick = (g, p, q, n, k = .5, color = LINK) => { const l = M.dist(p, q); if (l * g.kx < (n + 1) * .5 * g.fs) return; const d = sub(q, p).map(v => v / l), e = [-d[1], d[0]], h = px(g, .34), c = lerp(p, q, k); for (let i = 0; i < n; i++) { const m = add(c, d, px(g, .3) * (i - (n - 1) / 2)); g.seg(add(m, e, h), add(m, e, -h), { color, w: 2.8 }); } };
/** 平行の印 */
const chev = (g, p, q, k, color = LINK) => { const l = M.dist(p, q), d = sub(q, p).map(v => v / l), e = [-d[1], d[0]], m = lerp(p, q, k), a = px(g, .38); g.poly([add(add(m, d, -a), e, a * .8), m, add(add(m, d, -a), e, -a * .8)], { close: false, color, w: 2.8 }); };
const link = (g, p, q, o = {}) => g.seg(p, q, { color: LINK, w: 3.6, ...o });
const dots = (g, ps, color) => ps.forEach(p => g.pt(p[0], p[1], { r: 4.6, color }));
/** O を頂点とする角（180°まで）。a0 から w だけ開く */
const wedge = (g, O, r, a0, w, o = {}) => { const f = t => add(O, unit(a0 + w * t), r); if (o.fill !== 0) g.poly([O, ...MA.range(0, 1, 1 / 40).map(f)], { fill: ANG, fop: .2, color: 'none' }); g.poly(MA.range(0, 1, 1 / 40).map(f), { close: false, color: ANG, w: o.w || 3.6 }); };
const square = (g, m, a, b) => g.angle(m, a, b, { right: true, color: ANG, w: 2.6, r: 22 });

/* ---------- 平行移動 ---------- */
const drawShift = (g, s, q) => {
  const n = N(s), st = s.st, T = q.T, u = prog(st, 1), I = T.map(p => M.go(q, p, u)), [p, r] = q.v;
  g.grid({ step: 1 });
  tri(g, T); if (n >= 1) tri(g, I, true);
  const stair = (a, o = {}) => { const b = add(a, [p, 0]), c = add(a, q.v), k = prog(st, 2, 0, .5) * (p + Math.abs(r)); g.seg(a, add(a, [Math.min(p, k), 0]), { color: C.gray, w: 2.8, dash: true, ...o }); if (r && k > p) g.seg(b, lerp(b, c, (k - p) / Math.abs(r)), { color: C.gray, w: 2.8, dash: true, ...o }); };
  if (n >= 2) { // A で調べた「右へ、上へ」と線分を、そのまま B、C へずらす
    const a = prog(st, 3, .05, .42), b = prog(st, 3, .55, .92), at = b > 0 ? lerp(T[1], T[2], b) : lerp(T[0], T[1], a), end = prog(st, 3, .92, 1);
    if (end < 1) stair(at, { op: 1 - end });
    link(g, T[0], lerp(T[0], I[0], prog(st, 2, .5, 1)));
    if (n === 3) { if (b > 0) link(g, T[1], I[1]); link(g, at, add(at, q.v)); }
    if (n === 3 && rest(s)) T.forEach((t, i) => { tick(g, t, I[i], 1, .5); chev(g, t, I[i], .66); });
  }
  dots(g, T, OLD); if (n) dots(g, I, NEW); names(g, q, T, 0); if (n) names(g, q, I, u, true);
};

/* ---------- 回転移動 ---------- */
const drawTurn = (g, s, q) => {
  const n = N(s), st = s.st, { T, O, a } = q, u = prog(st, 1), I = T.map(p => M.go(q, p, u)), at = T.map(p => M.ang(sub(p, O))), R0 = T.map(p => M.dist(p, O)), W = 1.15;
  if (n >= 1) T.forEach((p, i) => g.arc(O, R0[i], at[i] * Math.PI / 180, (at[i] + a * u) * Math.PI / 180, { color: TRAIL, w: 2, dash: true, op: n > 1 ? .6 : 1 }));
  tri(g, T); if (n >= 1) tri(g, I, true);
  if (n >= 2) { // OA を O のまわりに回すと OA'。できた角を B、C へ回して重ねる
    const v = prog(st, 2, .2, 1), grow = prog(st, 2, 0, .2), b = prog(st, 3, 0, .18);
    link(g, O, lerp(O, T[0], grow)); if (v > 0) link(g, O, M.rot(T[0], a * v, O));
    if (n === 3) [1, 2].forEach(i => { link(g, O, lerp(O, T[i], b)); link(g, O, lerp(O, I[i], b)); });
    const x = prog(st, 3, .24, .54), y = prog(st, 3, .64, .94), w0 = at[0] + (at[1] - at[0]) * x + (at[2] - at[1]) * y;
    if (v > 0 && !(n === 3 && rest(s))) wedge(g, O, W, w0, a * v);
    if (n === 3 && rest(s)) [0, 1, 2].forEach(i => wedge(g, O, [1.6, 1.2, .8][i], at[i], a, { fill: 0, w: 3 }));
    if (v === 1) { tick(g, O, T[0], 1, .62); tick(g, O, I[0], 1, .62); if (n === 3 && b === 1) { [1, 2].forEach(i => { tick(g, O, T[i], i + 1, i === 1 ? .78 : .62); tick(g, O, I[i], i + 1, i === 1 ? .78 : .62); }); } }
    if (n === 2 && v === 1) { const d = unit(at[0] + a / 2); g.text(...add(O, d, W), `${num(a)}°`, { fixed: true, anchor: 'm', dx: d[0] * 1.35 * g.fs, dy: -d[1] * 1.1 * g.fs, color: ANG, bold: true }); }
  }
  dots(g, T, OLD); if (n) dots(g, I, NEW); g.pt(O[0], O[1], { r: 6, color: KEY });
  names(g, q, T, 0); if (n) names(g, q, I, u, true); name(g, O, -90, 'O', KEY, 1.05);
};

/* ---------- 対称移動：紙を ℓ で折り返す。斜めから見て、起こした紙を立体としてかく ---------- */
/** 段階の中の動き。k：斜めから見る度合い、w：起こした角（度）、on：うすい紙が見えるか */
const folding = (st, i) => { const a = prog(st, i, 0, .2), b = prog(st, i, .84, 1); return { k: a - b, w: 180 * prog(st, i, .2, .82), on: a > 0 && b < 1 }; };
/** 2段階で使う：三角形の紙を折る段階、線分と角を折る段階 */
const foldAt = (s, q) => q.k !== 'flip' ? { k: 0 } : s.mv === 'flip' ? N(s) === 1 ? folding(s.st, 1) : N(s) === 2 ? folding(s.st, 2) : { k: 0, w: 180 } : N(s) === 3 ? folding(s.st, 3) : { k: 0, w: 180 };
const axisEnds = (g, q, k) => { const { d } = M.axis(q.t), z = M.paper(q), e = d[1], lo = (g.y0 + .1 - q.P[1]) / e, hi = (g.y1 - .1 - q.P[1]) / e; return [lo + (z.s0 - .5 - lo) * k, hi + (z.s1 + .5 - hi) * k].map(x => add(q.P, d, x)); };
/** うすい紙（ℓ の左半分）を w° 起こした所。写した三角形、影、3つの点が通ったあと */
const drawFold = (g, q, f, body, thin = 1) => {
  const c = M.cam(q, f.k), to = c.to, flat = ps => ps.map(to), sh = M.sheet(q, f.w), low = sh.map(p => [p[0], p[1], 0]), fr = M.front(q, f.w, c.eye);
  const trail = () => thin === 1 && q.T.forEach(p => { if (f.w > 0) g.poly(MA.range(0, 1, 1 / 36).map(x => to(M.fold(q, p, f.w * x))), { close: false, color: NEW, w: 2, dash: true, op: .75 * f.k }); });
  g.poly(flat(low), { fill: '#0f172a', fop: .1 * Math.sin(f.w * Math.PI / 180) * f.k, color: 'none' });
  if (fr) trail();
  g.poly(flat(sh), { fill: fr ? '#fff3c4' : '#e3d9b4', fop: .78 * f.k * thin, color: '#8a7a3d', w: 2.2, op: clamp(f.k * 1.4, 0, 1) });
  body(p => to(M.fold(q, p, f.w)), fr);
  if (!fr) trail();
};
const drawFlip = (g, s, q) => {
  const n = N(s), st = s.st, { T } = q, f = foldAt(s, q), { to } = M.cam(q, f.k), I = T.map(p => M.go(q, p)), F = T.map(p => M.foot(q, p)), { d } = M.axis(q.t), L = axisEnds(g, q, f.k).map(to);
  if (f.k > 0) for (const w of [0, 180]) g.poly(M.sheet(q, w).map(to), { fill: '#f1f5f9', fop: f.k ** 2, color: '#94a3b8', w: 1.8, op: f.k ** 2 });
  g.seg(...L, { color: KEY, w: 3.6 });
  tri(g, T.map(to)); if (n >= 2) tri(g, I.map(to), true);
  const ext = T.map((p, i) => F[i].h > .04);
  if (n === 1 && f.on) drawFold(g, q, f, P => { tri(g, T.map(P), true); dots(g, T.map(P), NEW); g.seg(...L, { color: KEY, w: 3.6 }); });
  if (n === 1 && !f.on) tri(g, I, true);
  const Mk = (i, o = {}) => { const m = F[i].m, up = add(m, d, -1); tick(g, T[i], m, i + 1, .5); tick(g, m, I[i], i + 1, .5); if (F[i].h * g.kx > 20 * g.u) { square(g, m, T[i], up); } };
  if (n >= 2) {
    const m = F[0].m, r = Math.min(1.05, F[0].h * .8), fan = (P, a0, a1) => MA.range(0, 1, 1 / 24).map(x => P(add(m, unit(a0 + (a1 - a0) * x), r))), up = -90 - q.t, grow = prog(st, 2, 0, .14);
    if (n < 3) link(g, to(T[0]), to(lerp(T[0], m, grow)));
    const sec = (P, o = 1) => { g.poly([P(m), ...fan(P, up, up - 90)], { fill: ANG, fop: .2 * o, color: 'none' }); g.poly(fan(P, up, up - 90), { close: false, color: ANG, w: 3.4, op: o }); };
    const ring = w => g.text(...add(m, unit(w), r * .6), '○', { fixed: true, anchor: 'm', color: ANG, bold: true, size: 1.1 });
    if (n === 2) { sec(to, grow);
      if (f.on) { const way = MA.range(0, 1, 1 / 40).map(x => to(M.fold(q, T[0], f.w * x))), fr = M.front(q, f.w, M.cam(q, f.k).eye), arc = () => f.w > 0 && g.poly(way, { close: false, color: LINK, w: 2.4, dash: true, op: f.k });
        if (fr) arc(); drawFold(g, q, f, P => { link(g, P(m), P(T[0])); sec(P); const z = P(T[0]); g.pt(z[0], z[1], { r: 4.6, color: LINK }); g.seg(...L, { color: KEY, w: 3.6 }); }, .6); if (!fr) arc(); }
      else if (f.w === 180) { link(g, m, I[0]); sec(x => M.go(q, x)); }
      if (f.k === 0 && grow > .9) { ring(up - 45); if (f.w === 180) ring(up + 45); } }
    if (n >= 3) { link(g, T[0], I[0]); const v = prog(st, 3, 0, .5); if (n === 3 && v < 1) { sec(x => x, 1 - v); sec(x => M.go(q, x), 1 - v); if (v < .6) { ring(up + 45); ring(up - 45); } } if (n > 3 || v === 1) Mk(0); }
    if (n >= 4) [1, 2].forEach(i => { const v = prog(st, 4, (i - 1) * .45, (i - 1) * .45 + .4); if (v > 0) link(g, T[i], lerp(T[i], I[i], v)); if (v === 1 && ext[i]) Mk(i); });
  }
  dots(g, T.map(to), OLD); if (n >= 2 || n === 1 && !f.on) dots(g, I.map(to), NEW);
  if (n >= 2 && f.k === 0) g.pt(...F[0].m, { r: 4.6, color: KEY });
  T.forEach((p, i) => name(g, to(p), seen(to, p, q.L[i]), NAME[i], OLD)); if (n >= 2 || n === 1 && !f.on) I.forEach((p, i) => name(g, to(p), seen(to, p, M.side(q, i)), NAME[i] + "'", NEW));
  ell(g, L);
  if (n >= 2 && f.k === 0) { const v = unit(45 - q.t); g.text(...F[0].m, 'M', { fixed: true, anchor: 'm', dx: v[0] * 1.15 * g.fs, dy: -v[1] * 1.15 * g.fs, color: KEY, bold: true }); }
};

/* ---------- 見分ける ---------- */
const drawQuiz = (g, s, q) => {
  const n = N(s), st = s.st, { T } = q, I = T.map(p => M.go(q, p)), B = T.map((p, i) => M.bisector(p, I[i])), f = foldAt(s, q), { to } = q.k === 'flip' ? M.cam(q, f.k) : { to: p => p }, go3 = n === 3, u = prog(st, 3, .2, .9), dim = go3 ? 1 - .72 * prog(st, 3, 0, .15) : 1;
  if (f.k > 0) for (const w of [0, 180]) g.poly(M.sheet(q, w).map(to), { fill: '#f1f5f9', fop: f.k ** 2, color: '#94a3b8', w: 1.8, op: f.k ** 2 });
  const flat = f.k === 0;
  if (n >= 2 && flat) B.forEach((b, i) => { const v = prog(st, 2, i / 3, i / 3 + .28), l = 2 * (g.x1 - g.x0) * v; if (v > 0) g.seg(add(b.m, b.d, -l), add(b.m, b.d, l), { color: KEY, w: v < 1 ? 6 : 3, op: q.k === 'flip' ? 1 : dim }); });
  if (!flat) g.seg(...axisEnds(g, q, f.k).map(to), { color: KEY, w: 3.6 });
  tri(g, T.map(to)); tri(g, I.map(to), true);
  if (n >= 1 && flat) T.forEach((p, i) => { const v = n === 1 ? prog(st, 1, i / 3, i / 3 + .3) : 1; if (v > 0) link(g, p, lerp(p, I[i], v), { op: q.k === 'shift' ? 1 : dim }); if (n === 2 && prog(st, 2, i / 3, i / 3 + .28) === 1) { tick(g, p, B[i].m, i + 1, .35); tick(g, B[i].m, I[i], i + 1, .65); if (!(i && q.a === 180)) square(g, B[i].m, p, add(B[i].m, B[i].d)); } });
  if (go3) { // 調べたとおりに動かして、重なることを確かめる
    if (q.k === 'flip') { if (f.on) drawFold(g, q, f, P => { tri(g, T.map(P), true); dots(g, T.map(P), NEW); g.seg(...axisEnds(g, q, f.k).map(to), { color: KEY, w: 3.6 }); }); }
    else {
      if (q.k === 'turn') T.forEach(p => g.arc(q.O, M.dist(p, q.O), M.ang(sub(p, q.O)) * Math.PI / 180, (M.ang(sub(p, q.O)) + q.a * u) * Math.PI / 180, { color: TRAIL, w: 2, dash: true }));
      if (u > 0 && u < 1) tri(g, T.map(p => M.go(q, p, u)), true, { w: 4.2 });
      if (q.k === 'turn') { [T[0], M.go(q, T[0], u)].forEach(p => { link(g, q.O, p); tick(g, q.O, p, 1, .6); }); }
      else { const a = T[0], b = M.go(q, a, u); if (u > .05) g.arrow(a, b, { color: LINK, w: 4 }); }
    }
  }
  dots(g, T.map(to), OLD); dots(g, I.map(to), NEW);
  if (q.k === 'turn' && (go3 || n === 2 && rest(s))) { g.pt(...q.O, { r: 6.5, color: KEY }); if (go3) { const a = q.a === 180 ? -45 : -90; name(g, q.O, a, 'O', KEY, 1.1); } }
  T.forEach((p, i) => name(g, to(p), seen(to, p, q.L[i]), NAME[i], OLD)); I.forEach((p, i) => name(g, to(p), seen(to, p, M.side(q, i)), NAME[i] + "'", NEW));
  if (go3 && q.k === 'flip') ell(g, axisEnds(g, q, f.k).map(to));
};

/* ---------- 枠 ---------- */
const FLAT = (() => { // スライダーを動かしても図の大きさが変わらないように、全範囲が入る枠にする
  const all = ss => M.box(ss.flatMap(s => { const q = M.make(s); return [...q.T, ...q.T.map(p => M.go(q, p)), ...(q.k === 'turn' ? [[0, s.fig === 'a' ? -.6 : 0], [0, 4.6]] : [])]; }));
  return { shift: all([4, 7].flatMap(p => [-2, 2].map(q => ({ mv: 'shift', p, q })))), turn: all(MA.range(60, 180, 15).map(a => ({ mv: 'turn', a }))), flip: all(MA.range(M.CT, 20, 5).map(t => ({ mv: 'flip', t }))), ...Object.fromEntries(Object.keys(M.quiz).map(f => [f, all([{ mv: 'which', fig: f }])])) };
})();
const view = (s, w, h) => {
  const q = M.make(s), b = FLAT[s.mv === 'which' ? s.fig : s.mv], f = foldAt(s, q), e = .15; let B = b.map(v => [v[0] - e, v[1] + e]);
  if (f.k > 0) {
    const { to } = M.cam(q, 1), ps = MA.range(0, 180, 15).flatMap(w => M.sheet(q, w).map(to)), now = M.cam(q, f.k).to, t = M.box(ps).map(v => [v[0], v[1]]);
    B = B.map((v, i) => lerp(v, t[i], f.k)); const c = M.box([...q.T, ...q.T.map(p => M.go(q, p)), ...q.T.map(p => M.fold(q, p, f.w))].map(now)); B = B.map((v, i) => [Math.min(v[0], c[i][0] - e), Math.max(v[1], c[i][1] + e)]);
    const pa = M.box([0, f.w, 180].flatMap(w => M.sheet(q, w).map(now))), h = Math.min(1, f.k * 2.5); B = B.map((v, i) => [lerp([v[0]], [Math.min(v[0], pa[i][0])], h)[0], lerp([v[1]], [Math.max(v[1], pa[i][1])], h)[0]]);
  }
  return { x: B[0], y: B[1], equal: true, pad: Array(4).fill(Math.round(1.7 * clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24))) };
};
const draw = (g, s) => ({ shift: drawShift, turn: drawTurn, flip: drawFlip, which: drawQuiz })[s.mv](g, s, M.make(s));

/* ---------- 文 ---------- */
const P3 = ["AA'", "BB'", "CC'"].map(x => `$${R(x)}$`).join('、'), ABC = '$\\triangle\\mathrm{ABC}$', ABD = "$\\triangle\\mathrm{A'B'C'}$", way = s => `右へ $${s.p}$${s.q ? `、${s.q < 0 ? '下' : '上'}へ $${Math.abs(s.q)}$` : ''}`;
const STEPS = {
  shift: s => [`方眼の上の ${ABC}。どの点も、${way(s)} だけ動かす。`, `向きを変えずに、まっすぐずらす。${ABD} の形と大きさは、もとと同じ。`, `$${R('A')}$ と $${R("A'")}$ を結ぶ。$${R("AA'")}$ は「${way(s)}」進む線分。`,
    `$${R('B')}$ も $${R('C')}$ も同じだけ進むので、$${R("AA'")}$ をずらすとぴったり重なる。<br>3つの線分は、平行で長さが等しい。`],
  turn: s => [`${ABC} と点 $${R('O')}$。$${R('O')}$ を中心に、左回りに $${s.a}^\\circ$ 回す。`, `3つの頂点は、$${R('O')}$ を中心とする円の上を動く。`, `$${R('OA')}$ を $${s.a}^\\circ$ 回すと $${R("OA'")}$ になる。<br>$${R("OA=OA'")}$、$\\angle\\mathrm{AOA'=${s.a}^\\circ}$`,
    s.a === 180 ? `$180^\\circ$ の回転移動を<b>点対称移動</b>という。$${R('O')}$ は、${P3} のどれでも真ん中の点になる。` : `この角を回すと、$\\angle\\mathrm{BOB'}$ にも $\\angle\\mathrm{COC'}$ にもぴったり重なる。<br>3つの角は等しく、どれも $${s.a}^\\circ$`],
  flip: s => [`${ABC} と直線 $\\ell$。$\\ell$ を折り目にして折り返すと、どこに重なるか。`, `うすい紙に ${ABC} を写し、$\\ell$ を折り目にして裏返す。重なった所が ${ABD}`, `$${R("AA'")}$ と $\\ell$ の交点を $${R('M')}$ とする。折ると、$${R('MA')}$ は $${R("MA'")}$ に、○の角は右の○の角に重なる。`,
    `だから $${R("MA=MA'")}$。○と○は等しく、合わせて $180^\\circ$ だから、1つは $90^\\circ$`, s.t === M.CT ? `$${R("BB'")}$ も同じ。$\\ell$ は線分の<b>垂直二等分線</b>。$\\ell$ の上にある点 $${R('C')}$ は、折っても動かない。` : `$${R("BB'")}$、$${R("CC'")}$ も同じ。$\\ell$ は、対応する点を結ぶ線分の<b>垂直二等分線</b>になる。`],
  which: s => [`${ABC} を1回動かして ${ABD} に重ねた。どの移動か、対応する点で調べる。`, `対応する点どうしを結ぶ。線分 ${P3}`, `それぞれの線分の垂直二等分線をひく。3本の直線は、どんな位置にあるか。`,
    { a: `3本が1点 $${R('O')}$ で交わるのは、$${R("OA=OA'")}$ のように $${R('O')}$ からの距離が等しいから。<b>回転移動</b>で、$${R('O')}$ が中心。`, i: `3本が1本に重なった。この直線 $\\ell$ で折ると、対応する点がどれも重なる。<b>対称移動</b>で、$\\ell$ が軸。`, u: `3本が平行なのは、線分 ${P3} が平行だから。長さも等しいので、<b>平行移動</b>。`, e: `3本が1点 $${R('O')}$ で交わり、$${R('O')}$ は線分 ${P3} の真ん中。$180^\\circ$ の<b>回転移動</b>（点対称移動）。` }[s.fig]]
};
const only = m => s => s.mv === m, MS = { shift: [0, 2200, 2600, 5200], turn: [0, 3600, 3200, 6000], flip: [0, 7000, 6400, 1800, 2600], which: [0, 2600, 4200, 5200] };
MA.define({
  id: 'j1-moves', subject: 'J1', unit: '平面図形',
  title: '図形の移動（平行・回転・対称）',
  lead: '三角形を、ずらす・回す・折り返す。移動の種類は、対応する点どうしを結んだ線分や角の関係で見分けられる。',
  problem: s => ({
    shift: `方眼の上の ${ABC} を、右へ $p$、上へ $q$ だけ平行移動した図を ${ABD} とする。線分 ${P3} の間にある関係を答えなさい。`,
    turn: `${ABC} を、点 $${R('O')}$ を中心に左回りに $a^\\circ$ 回転移動した図を ${ABD} とする。対応する点と $${R('O')}$ を結んでできる線分や角の関係を答えなさい。`,
    flip: `${ABC} を、直線 $\\ell$ を対称の軸として対称移動した図を ${ABD} とする。線分 ${P3} と直線 $\\ell$ の関係を答えなさい。`,
    which: `${ABC} を、平行移動、回転移動、対称移動のどれか1つで ${ABD} に重ねた。どの移動か、対応する点を使って調べなさい。`
  })[s.mv],
  vary: s => ({ shift: '$p$（右へ動かす長さ）と $q$（上へ動かす長さ。負の数は下へ）', turn: '$a$（時計の針と反対に回す角）を $60$ から $180$ まで', flip: '直線 $\\ell$ の傾き（たての線から左へ $25^\\circ$ 〜 右へ $20^\\circ$）', which: '調べる図（ア〜エ）' })[s.mv],
  params: [
    { key: 'mv', type: 'choice', pick: true, label: '移動', init: 'shift', options: [['shift', '平行移動'], ['turn', '回転移動'], ['flip', '対称移動'], ['which', '見分ける']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => MS[s.mv][n], steps: s => STEPS[s.mv](s) },
    { key: 'p', label: '$p$', name: '右へ動かす長さp', min: 4, max: 7, step: 1, init: 6, marks: [4, 5, 6, 7], when: only('shift') },
    { key: 'q', label: '$q$', name: '上へ動かす長さq', min: -2, max: 2, step: 1, init: 2, marks: [-2, -1, 0, 1, 2], when: only('shift') },
    { key: 'a', label: '$a$', name: '回す角a', min: 60, max: 180, step: 15, init: 120, marks: [60, 90, 120, [180, '180']], show: v => `${v}^\\circ`, when: only('turn') },
    { key: 't', label: '$\\ell$ の傾き', name: '直線の傾き', min: M.CT, max: 20, step: 5, init: 10, marks: [[M.CT, 'Cを通る'], [0, 'たて'], 20], show: v => v ? `\\text{${v < 0 ? '左' : '右'}へ}\\ ${Math.abs(v)}^\\circ` : '0^\\circ', when: only('flip') },
    { key: 'fig', type: 'choice', label: '図', init: 'a', options: [['a', 'ア'], ['i', 'イ'], ['u', 'ウ'], ['e', 'エ']], when: only('which') }
  ],
  plots: [{ ratio: .86, view, draw, handles: s => { const n = MA.stepsOf({ steps: STEPS[s.mv] }, s).length - 1, q = M.make(s); if (s.st < n) return []; const A = M.go(q, q.T[0]);
    return s.mv === 'shift' ? [{ x: A[0], y: A[1], name: "A'を動かす", move: (x, y) => ({ p: x - q.T[0][0], q: y - q.T[0][1] }) }] : s.mv === 'turn' ? [{ x: A[0], y: A[1], name: "A'を動かす", move: (x, y) => { let a = M.ang([x, y]) - M.ang(q.T[0]); if (a < -90) a += 360; return { a }; } }] : []; } }],
  cases: s => { if (s.mv !== 'which' || s.st < 3) return { groups: [] }; const k = M.make(s).k; return { groups: [{ title: '3本の垂直二等分線', items: [{ when: '平行', then: '平行移動', on: k === 'shift' }, { when: '1点で交わる', then: '回転移動（その点が中心）', on: k === 'turn' }, { when: '1本に重なる', then: '対称移動（その直線が軸）', on: k === 'flip' }] }] }; },
  points: [
    '<b>平行移動</b>：対応する点を結ぶ線分は、どれも平行で長さが等しい。',
    '<b>回転移動</b>：対応する点は、中心からの距離が等しい。中心と結んでできる角はどれも等しい。$180^\\circ$ なら点対称移動。',
    '<b>対称移動</b>：対称の軸は、対応する点を結ぶ線分の垂直二等分線。',
    '見分けるには、対応する点を結ぶ線分の垂直二等分線が、平行か、1点で交わるか、重なるかを見る。'
  ],
  exercises: [
    { level: '基本', q: `${ABC} を平行移動した図が $\\triangle\\mathrm{DEF}$ で、$${R('A')}$ と $${R('D')}$、$${R('B')}$ と $${R('E')}$、$${R('C')}$ と $${R('F')}$ が対応する。$${R('AD')}=7$ cm のとき、線分 $${R('BE')}$ の長さを求めなさい。また、線分 $${R('AD')}$ と平行な線分をすべて答えなさい。`, hint: '対応する点を結ぶ線分はどれか。',
      a: `<p>対応する点を結ぶ線分は $${R('AD')}$、$${R('BE')}$、$${R('CF')}$。どれも平行で長さが等しい。</p><p>$${R('BE')}=7$ cm、平行な線分は $${R('BE')}$ と $${R('CF')}$</p>` },
    { level: '基本', q: `点 $${R('A')}$ を、直線 $\\ell$ を対称の軸として対称移動した点を $${R("A'")}$ とする。点 $${R('A')}$ と直線 $\\ell$ の距離が $4.5$ cm のとき、線分 $${R("AA'")}$ の長さと、$${R("AA'")}$ と $\\ell$ がつくる角の大きさを求めなさい。`, hint: '$\\ell$ は線分 $\\mathrm{AA\'}$ の垂直二等分線。',
      a: `<p>$\\ell$ と $${R("AA'")}$ の交点を $${R('M')}$ とすると、$${R("MA=MA'=4.5")}$ cm。</p><p>$${R("AA'")}=9$ cm、角の大きさは $90^\\circ$</p>`, show: { mv: 'flip', st: 4 } },
    { level: '標準', q: `正方形 $${R('ABCD')}$（左回りに $${R('A')}$、$${R('B')}$、$${R('C')}$、$${R('D')}$）の対角線の交点を $${R('O')}$ とする。$\\triangle\\mathrm{OAB}$ を1回の移動で次の三角形に重ねる。それぞれ、どのような移動か答えなさい。<br>(1) $\\triangle\\mathrm{OBC}$　(2) $\\triangle\\mathrm{OCD}$　(3) $\\triangle\\mathrm{OCB}$（$${R('A')}$ が $${R('C')}$ に重なる）`, hint: '(1)(2)は $\\angle\\mathrm{AOB}$、$\\angle\\mathrm{AOC}$ の大きさを考える。(3)は動かない点を探す。',
      a: `<p>(1) $${R('OA=OB')}$、$\\mathrm{\\angle AOB=\\angle BOC=90^\\circ}$。$${R('O')}$ を中心に左回りに $90^\\circ$ の回転移動</p><p>(2) $${R('O')}$ は $${R('AC')}$、$${R('BD')}$ の真ん中。$${R('O')}$ を中心に $180^\\circ$ の回転移動（点対称移動）</p><p>(3) $${R('O')}$ と $${R('B')}$ は動かず、$${R('BD')}$ は $${R('AC')}$ の垂直二等分線。直線 $${R('BD')}$ を軸とする対称移動</p>` },
    { level: '標準', q: `3点 $${R('A')}(-4,\\ 1)$、$${R('B')}(-1,\\ 2)$、$${R('C')}(-3,\\ 5)$ を頂点とする ${ABC} を1回動かすと、$${R('A')}$、$${R('B')}$、$${R('C')}$ が次の点に移った。それぞれ、どのような移動か答えなさい。<br>(1) $(1,\\ -2)$、$(4,\\ -1)$、$(2,\\ 2)$<br>(2) $(4,\\ 1)$、$(1,\\ 2)$、$(3,\\ 5)$<br>(3) $(4,\\ -1)$、$(1,\\ -2)$、$(3,\\ -5)$`, hint: '対応する点どうしで、座標がどう変わったかを比べる。',
      a: `<p>(1) どの点も右へ $5$、下へ $3$ 動いた。平行移動</p><p>(2) $x$ 座標の符号だけが変わった。対応する点を結ぶ線分は、$y$ 軸で垂直に二等分される。$y$ 軸を対称の軸とする対称移動</p><p>(3) $x$ 座標も $y$ 座標も符号が変わった。原点は、対応する点を結ぶどの線分でも真ん中にある。原点を中心とする $180^\\circ$ の回転移動（点対称移動）</p>`, show: { mv: 'which', fig: 'e', st: 2 } },
    { level: '発展', q: `平行な2直線 $\\ell$、$m$ が $3$ cm はなれている。$\\ell$ の、$m$ と反対の側に ${ABC} があり、どの頂点も $\\ell$ から $3$ cm より近い。${ABC} を $\\ell$ を軸として対称移動し、できた図形を $m$ を軸として対称移動した図を $\\triangle\\mathrm{PQR}$ とする。$${R('A')}$ と $${R('P')}$ が対応するとき、線分 $${R('AP')}$ の長さを求めなさい。また、${ABC} を1回の移動で $\\triangle\\mathrm{PQR}$ に重ねるには、どの移動をすればよいか。`, hint: '$\\mathrm{A}$ と $\\ell$ の距離を $x$ cm として、移った点と $\\ell$、$m$ の距離を順に表す。',
      a: `<p>$${R('A')}$ と $\\ell$ の距離を $x$ cm とする。1回目に移った点 $${R("A'")}$ は $\\ell$ から $x$ cm、$m$ まで $(3-x)$ cm。$${R('P')}$ は $m$ の向こう側へ $(3-x)$ cm の所にある。</p><p>$${R('AP')}=2x+2(3-x)=6$（cm）</p><p>$${R('AP')}$ は $\\ell$ に垂直。$${R('B')}$、$${R('C')}$ でも同じなので、3つの線分は平行で長さが等しい。$\\ell$ に垂直な向きへ $6$ cm の平行移動</p>` }
  ],
  thumb: { mv: 'turn', st: 2, a: 120 }
});
})();
