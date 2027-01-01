(() => {
const { C, num, prog: P } = MA, M = MA.math['j1-construction'], { at, go } = M;
const INK = '#22304d', GREY = '#64748b', CA = C.main, CR = C.max, CL = C.min, CE = C.accent; // はじめの弧の半径 a、同じ半径 r、ひいた直線、重なって等しいもの
const PAPER = '#fde68a', BACK = '#cfd9e6', col = k => k === 'first' ? CA : CR, neg = v => [-v[0], -v[1]], mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const NAME = { mid: ['P', 'Q'], ang: ['O', 'P'], perp: ['P', 'Q'] }, RS = MA.range(1.5, 5, .5);
const VIEW = { mid: { x: [-4.1, 4.1], y: [-4.8, 4.8] }, ang: { x: [-1.4, 6.85], y: [-.75, 7] }, perp: { x: [-4.9, 4.9], y: [-4.6, 4.35] } };

/** コンパス。針は c、ペンは p。脚の長さは変わらない。同じ開きのままなら、形を変えずに回転と平行移動だけで動く */
function compass(g, H) {
  const c = H.c, p = at(c, H.rad, H.ang), u = g.u, R = v => MA.round(v, 1), e = H.op, h = Math.sqrt(2.65 ** 2 - (H.rad / 2) ** 2) * g.kx, v = [-Math.sin(H.ang), -Math.cos(H.ang)];
  const N = [g.X(c[0]), g.Y(c[1])], T = [g.X(p[0]), g.Y(p[1])], K = [(N[0] + T[0]) / 2 + v[0] * h, (N[1] + T[1]) / 2 + v[1] * h], o = `opacity="${MA.round(e, 3)}"`;
  const leg = (q, f, t, w0, w1, c) => { const L = Math.hypot(q[0] - K[0], q[1] - K[1]) || 1, x = [(q[1] - K[1]) / L, -(q[0] - K[0]) / L], a = mix(K, q, f), b = mix(K, q, t), y = (m, w) => `${R(m[0] + x[0] * w * u)} ${R(m[1] + x[1] * w * u)}`; g.b.push(`<path d="M${y(a, w0)}L${y(b, w1)}L${y(b, -w1)}L${y(a, -w0)}Z" fill="${c}" ${o}/>`); };
  leg(N, 0, .86, 4, 3, '#475569'); leg(N, .86, 1, 1.5, .5, INK); leg(T, 0, .8, 4, 3.4, '#475569'); leg(T, .8, .92, 4.6, 4.6, col(H.key)); leg(T, .92, 1, 4.6, .6, col(H.key));
  g.b.push(`<path d="M${R(K[0])} ${R(K[1])}L${R(K[0] + v[0] * 15 * u)} ${R(K[1] + v[1] * 15 * u)}" stroke="#475569" stroke-width="${R(7 * u)}" stroke-linecap="round" ${o}/><circle cx="${R(K[0])}" cy="${R(K[1])}" r="${R(6.5 * u)}" fill="#fff" stroke="#475569" stroke-width="${R(3 * u)}" ${o}/>`);
}

function draw(g, s) {
  const m = M.make(s), { k, A, B, S, T, u, n } = m, st = s.st, f = g.fs, z = Math.ceil(st - 1e-6), L = M.arcs(m), D = M.done(m, st), H = M.hand(m, st), F = { fixed: true, anchor: 'm' }, [nS, nT] = NAME[k];
  /** 文字。点から v の向きに、いつも同じだけはなす */
  const lab = (p, t, v, o = {}) => { const d = Math.hypot(...v), e = (o.far || 1.15) * f / d; g.text(p[0], p[1], t, { ...F, dx: v[0] * e, dy: -v[1] * e, size: 1.1, color: INK, ...o }); };
  const old = P(st, 5, 0, .2), last = P(st, 7, 0, .3), fade = 1 - .65 * old + .35 * last, ok = m.ok;

  /* 四角形（折るときは、A の側だけがうく） */
  const kite = ok ? P(st, 4, .78, 1) * (1 - .6 * last) : 0, sheet = (p, c, op) => op > .01 && g.poly(p, { fill: c, fop: MA.round(op, 3), color: 'none' });
  const turn = ok ? P(st, 5, .12, .86) - P(st, 6, 0, .5) : 0, lift = p => { const q = M.fold(m, p, Math.PI * turn); return go(go([q[0], q[1]], u, -.42 * q[2]), n, .22 * q[2]); }; // 高さは、ななめ上にずらしてかく
  const A1 = turn > 0 ? lift(A) : A, up = turn > 0, back = up && (A1[0] - m.M[0]) * n[0] + (A1[1] - m.M[1]) * n[1] < 0;
  if (ok) { sheet([S, T, B], PAPER, .5 * kite); if (!up) sheet([S, A, T], PAPER, .5 * kite); }

  /* 問題の図 */
  const base = { color: INK, w: 3.4 };
  if (k === 'mid') g.seg(A, B, base);
  if (k === 'ang') { const X = at([0, 0], 6.5, M.TILT - M.OPEN / 2), Y = at([0, 0], 6.5, M.TILT + M.OPEN / 2); g.seg([0, 0], X, base).seg([0, 0], Y, base); lab(X, 'X', n, { far: 1 }); lab(Y, 'Y', neg(n), { far: 1 }); }
  if (k === 'perp') { g.line([0, 0], [1, 0], base); g.text(g.ux(g.w - 1.1 * f), 0, 'ℓ', { ...F, dy: -.95 * f, size: 1.15, color: INK }); }

  /* 弧 */
  for (const q of ['first', 'A', 'B']) if (L[q] && D[q] > 0) { const a = L[q]; g.arc(a.c, a.rad, a.t0, a.t0 + (a.t1 - a.t0) * D[q], { color: col(q), w: 3, op: MA.round(fade, 3) }); }

  /* とどかないとき：AB の上に半径をとると、すきまが見える */
  if (A && !ok && st > 1.9) { const e = P(st, 2, .92, 1); if (k === 'ang') g.seg(A, B, { color: GREY, w: 2, dash: true }); for (const c of [A, B]) { const q = mix(c, m.M, m.r / m.h); g.seg(c, mix(c, q, e), { color: CR, w: 5 }); } if (e === 1) { const q = mix(A, m.M, m.r / m.h / 2), w = mix(B, m.M, m.r / m.h / 2), o = { bold: true, color: CR, far: 1 }, d = k === 'mid' ? [0, -1] : neg(u); lab(q, 'r', d, o); lab(w, 'r', d, o); } }

  /* 2点を通る直線 */
  const pen = ok ? P(st, 3, .25, .85) : 0;
  if (ok && z >= 3) { const ex = k === 'ang' ? 0 : 1, E = k === 'ang' ? [S, go(S, u, 9)] : [go(S, u, -6), go(T, u, 6)], r = MA.clamp(P(st, 3, 0, .2) - P(st, 3, .86, 1), 0, 1);
    const from = go(S, u, -ex * .9), to = go(T, u, .9);
    if (r > 0) g.poly([from, to, go(to, n, -.62), go(from, n, -.62)], { fill: '#94a3b8', fop: .35 * r, color: GREY, w: 1.4, op: r }); // 定規
    if (pen > 0) { const x = P(st, 3, .84, 1); g.seg(mix(from, E[0], x), pen < 1 ? mix(from, to, pen) : mix(to, E[1], x), { color: CL, w: 4.4 }); } }

  /* ほかの半径でかいたときの交点。短い弧が、どれも同じ直線の上で交わる */
  const more = P(st, 7, .3, .9);
  if (ok && more > 0) for (const v of RS) { const o = M.make({ ...s, r: v, q: v }); if (!o.ok || v === m.r || k !== 'mid' && v > 4.5) continue; for (const p of k === 'mid' ? [o.S, o.T] : [o.T]) for (const c of [A, B]) { const w = Math.atan2(p[1] - c[1], p[0] - c[0]), e = 11 * g.u / (v * g.kx); g.arc(c, v, w - e, w + e, { color: GREY, w: 2, op: more }); } }

  /* 同じ半径の線分。針の位置から、弧までのびる */
  if (ok && z >= 4) { const e1 = P(st, 4, 0, .36), e2 = P(st, 4, .4, .76), w = z === 7 ? 2.6 : 4.4, op = MA.round(1 - .45 * last, 3), side = (p, q, e, c) => e > 0 && g.seg(p, mix(p, q, e), { color: c, w, op });
    const q = k === 'mid' ? [[A, S, e1, CR], [A, T, e1, CR], [B, S, e2, CR], [B, T, e2, CR]] : [[S, A, e1, CA], [S, B, e1, CA], [A, T, e2, CR], [B, T, e2, CR]];
    q.forEach(([p, r, e, c]) => { if (up && (p === A || r === A)) return g.seg(p, r, { color: c, w: 1.8, dash: true, op: .55 }); side(p, r, e, c); });
    if (z < 7 && !(up && turn < 1)) q.forEach(([p, r, e, c]) => { if (e === 1 && !(up && (p === A || r === A))) g.side(p, r, c === CA ? 'a' : 'r', { from: m.M, bold: true, size: 1.15, color: c, gap: 6 * g.u, at: k === 'perp' && c === CR ? .45 : .5 }); });
    if (up) { sheet([S, A1, T], back ? BACK : PAPER, .88); g.seg(S, A1, { color: k === 'mid' ? CR : CA, w: 4.4 }).seg(A1, T, { color: CR, w: 4.4 }); if (k !== 'ang') g.seg(m.M, A1, { color: INK, w: 3 }); g.seg(go(S, u, k === 'ang' ? 0 : -6), k === 'ang' ? go(S, u, 9) : go(T, u, 6), { color: CL, w: 4.4 }); } }

  /* 重なって等しいもの */
  const eq = P(st, 6, .55, .85); if (ok && eq > 0) { const o = { color: CE, w: 3.2, op: eq };
    if (k === 'ang') { const q = { color: CE, w: 3.2, r: 40, size: 1.3, label: eq > .9 ? '○' : '' }; g.angle(S, A, T, q).angle(S, T, B, q); }
    else { g.angle(m.M, A, S, { ...o, right: true, r: 22 }).angle(m.M, B, S, { ...o, right: true, r: 22 });
      if (k === 'mid') for (const p of [A, B]) for (const d of [-3, 3]) { const c = mix(p, m.M, .42), x = g.X(c[0]) + d * g.u, y = g.Y(c[1]), h = 8 * g.u; g.seg([g.ux(x), g.uy(y - h)], [g.ux(x), g.uy(y + h)], { ...o, w: 2.8 }); } } }

  /* コンパス */
  if (H) { const p = at(H.c, H.rad, H.ang), c = col(H.key), q = [Math.sin(H.ang), -Math.cos(H.ang)]; // 文字は、コンパスの頭と反対の側
    g.seg(H.c, p, { color: c, w: 2, dash: true, op: H.op }); compass(g, H); if (H.op === 1 && (!H.carry || k === 'mid')) lab(mix(H.c, p, .5), H.key === 'first' ? 'a' : 'r', q, { bold: true, color: c, far: .95, size: 1.15 }); }

  /* 点 */
  const dot = (p, t, v, c = INK, o = {}) => { g.pt(...p, { color: c, r: 6 }); if (t) lab(p, t, v, o); }, vA = k === 'mid' ? n : k === 'ang' ? [n[0] + .3 * u[0], n[1] + .3 * u[1]] : [-.8, -1], vB = k === 'mid' ? neg(n) : k === 'ang' ? [-n[0] + .3 * u[0], -n[1] + .3 * u[1]] : [.8, -1];
  if (k === 'perp') dot(S, nS, [-1, .25], INK, { far: 1.25 }); if (k === 'ang') dot(S, nS, neg(u));
  if (A && (k === 'mid' || D.first > .98)) { if (!up) dot(A, 'A', vA); else if (turn < 1) dot(A1, 'A', back ? [n[0] * .2 - u[0], n[1] * .2 - u[1]] : vA); dot(B, turn === 1 ? 'B(A)' : 'B', vB, INK, turn === 1 ? { far: k === 'perp' ? 1.5 : 1.8 } : {}); }
  if (k === 'perp' && m.touch && st >= 1) g.pt(0, 0, { color: CA, r: 5.5, open: true });
  if (m.meet === 2 && D.B === 1) g.pt(...m.M, { color: CR, r: 6, open: true });
  if (ok && D.B > .97) { if (k === 'mid') dot(S, nS, neg(n), CL, { far: 1.35 }); dot(T, nT, neg(n), CL, { far: 1.35 }); }
  if (ok && k === 'mid' && eq > .5) dot(m.M, 'M', [1, -1], CE, { far: 1.25 });
  if (H) g.pt(...H.c, { color: INK, r: 4.5 });
}

const CM = '\\,\\mathrm{cm}', cm = v => num(v) + CM;
const ng = m => m.meet === 0 ? (m.touch ? '$a$ が P と ℓ の距離と同じときは、弧は ℓ に1点でふれるだけ。2点 A、B が決まらない。' : '$a$ が P と ℓ の距離より短いと、弧は ℓ にとどかない。2点 A、B が決まらない。')
  : m.meet === 2 ? '$r$ が AB の半分のときは、2つの弧は AB の真ん中で1点でふれるだけ。' : '$r$ が AB の半分より短いと、2つの弧はとどかない。';
const T = {
  mid: s => ['線分 AB の真ん中を通り、AB に垂直な直線をかきたい。定規の目もりは使わない。',
    `コンパスの針を A に置いて、半径 $r=${num(s.r)}${CM}$ の弧をかく。`,
    '<b>開きを変えずに</b>、針を B に移して弧をかく。2つの弧の交点を P、Q とする。',
    '2点 P、Q を通る直線をひく。どうして、これが垂直二等分線になるのか。',
    'どの弧も、半径は同じ $r$。4つの辺が等しいから、四角形 PAQB は<b>ひし形</b>。',
    '直線 PQ で折る。3つの辺の長さが同じだから、△PAQ は △PBQ にぴったり重なる。',
    'AM と BM は重なるから等しい。M の2つの角も重なるから、$180^\\circ$ の半分で $90^\\circ$。',
    '×は、ほかの半径でかいたときの交点。どれも A と B から同じ距離にあり、同じ直線に並ぶ。'],
  ang: s => ['∠XOY を2等分する半直線をかきたい。分度器は使わない。',
    `針を O に置いて、半径 $a=${num(s.a)}${CM}$ の弧をかく。OX、OY との交点を A、B とする。`,
    `針を A に置いて、半径 $r=${num(s.q)}${CM}$ の弧をかく。<b>開きを変えずに</b> B からもかき、交点を P とする。`,
    '半直線 OP をひく。どうして、これが角の二等分線になるのか。',
    s.a === s.q ? '同じ弧の半径だから、OA＝OB、PA＝PB。今は $a=r$ なので、四角形 OAPB は<b>ひし形</b>。' : '同じ半径だから、OA＝OB、PA＝PB。四角形 OAPB は、となり合う2辺ずつが等しい<b>たこ形</b>。',
    '直線 OP で折る。3つの辺の長さが同じだから、△OAP は △OBP にぴったり重なる。',
    '∠AOP と ∠BOP は重なるから等しい。OP は ∠XOY の二等分線。',
    '×は、ほかの半径でかいたときの交点。$a$ や $r$ を変えても、同じ半直線の上にある。'],
  perp: s => ['点 P を通り、直線 ℓ に垂直な直線をかきたい。分度器は使わない。',
    `針を P に置いて、半径 $a=${num(s.a)}${CM}$ の弧をかく。ℓ との交点を A、B とする。`,
    `針を A に置いて、半径 $r=${num(s.q)}${CM}$ の弧をかく。<b>開きを変えずに</b> B からもかき、交点を Q とする。`,
    '2点 P、Q を通る直線をひく。どうして、これが ℓ に垂直になるのか。',
    s.a === s.q ? '同じ半径だから、PA＝PB、QA＝QB。今は $a=r$ なので、四角形 PAQB は<b>ひし形</b>。' : '同じ半径だから、PA＝PB、QA＝QB。四角形 PAQB は、となり合う2辺ずつが等しい<b>たこ形</b>。',
    '直線 PQ で折る。3つの辺の長さが同じだから、△PAQ は △PBQ にぴったり重なる。',
    'A と B が重なるから、ℓ の左右も重なる。2つの角は等しく、$180^\\circ$ の半分で $90^\\circ$。',
    '×は、ほかの半径でかいたときの交点。$a$ や $r$ を変えても、同じ直線の上にある。']
};
const steps = s => { const m = M.make(s), t = T[s.k](s); return m.ok ? t : t.map((x, i) => i < (m.meet ? 2 : 1) ? x : ng(m) + (i > 2 ? '直線はひけない。' : '')); };

MA.define({
  id: 'j1-construction', subject: 'J1', unit: '平面図形',
  title: '作図のしくみ（二等分線と垂線）',
  lead: 'コンパスで同じ半径の弧をかくと、線対称な四角形ができる。作図でひく直線は、その対称の軸。',
  problem: s => ({ mid: `長さ $6${CM}$ の線分 AB の<b>垂直二等分線</b>を、定規とコンパスで作図しなさい。`, ang: '∠XOY の<b>二等分線</b>を、定規とコンパスで作図しなさい。', perp: `直線 ℓ から $3${CM}$ はなれた点 P を通る、ℓ の<b>垂線</b>を、定規とコンパスで作図しなさい。` })[s.k] + 'また、その方法でよいわけを説明しなさい。',
  vary: s => s.k === 'mid' ? '$r$（A、B からかく弧の半径）' : `$a$（${s.k === 'ang' ? 'O' : 'P'} からかく弧の半径）、$r$（A、B からかく弧の半径）`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '作図', init: 'mid', options: [['mid', '垂直二等分線'], ['ang', '角の二等分線'], ['perp', '点を通る垂線']], onset: () => ({ r: 4, a: 4, q: 3.5 }) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => ({ 1: 2600, 2: s.k === 'mid' ? 3800 : 6200, 3: 2200, 4: 3000, 5: 3600, 6: 2600, 7: 1600 })[n], steps,
      enter: (n, s) => { const o = {}; if (s.k === 'perp' && n >= 2 && s.a <= M.FAR) o.a = 4; if (n >= 3 && !M.make({ ...s, ...o }).ok) Object.assign(o, s.k === 'mid' ? { r: 4 } : { a: 4, q: 3.5 }); return o; } },
    { key: 'a', label: '$a$', name: '半径a', min: 2, max: 5, step: .5, init: 4, marks: [2, 3, 4, 5], show: cm, when: s => s.k !== 'mid' },
    { key: 'r', label: '$r$', name: '半径r', min: 1.5, max: 5, step: .5, init: 4, marks: [2, [3, 'ABの半分'], 4, 5], show: cm, when: s => s.k === 'mid' },
    { key: 'q', label: '$r$', name: '半径r', min: 1.5, max: 4.5, step: .5, init: 3.5, marks: [2, 3, 4], show: cm, when: s => s.k !== 'mid' }
  ],
  plots: [{ ratio: 1.08, view: s => ({ ...VIEW[s.k], equal: true, pad: [8, 8, 8, 8] }), draw }],
  cases: s => { if (s.st < 2) return { groups: [] }; const m = M.make(s), two = '2点で交わる。直線がひける';
    return { groups: [{ title: '半径と、弧の交わり方', items: s.k === 'perp' ? [
      { when: `$a\\leqq 3${CM}$`, then: '弧が ℓ と2点で交わらない', on: m.meet === 0 }, { when: '$r$ が AB の半分以下', then: '2つの弧が2点で交わらない', on: m.meet === 1 || m.meet === 2 }, { when: '$r$ が AB の半分より長い', then: two, on: m.meet === 3 }] : [
      { when: '$r$ が AB の半分より短い', then: 'とどかない', on: m.meet === 1 }, { when: '$r$ が AB の半分と同じ', then: '1点でふれる', on: m.meet === 2 }, { when: '$r$ が AB の半分より長い', then: two, on: m.meet === 3 }] }] }; },
  points: [
    '作図でひく直線は、同じ半径の弧がつくる<b>線対称な四角形の、対称の軸</b>',
    '垂直二等分線は<b>ひし形</b>の軸。角の二等分線と垂線は<b>たこ形</b>の軸（$a=r$ ならひし形）',
    '線分 AB の垂直二等分線の上の点は、A と B から同じ距離にある。',
    'A と B を中心とする同じ半径の弧は、半径が AB の半分より長いとき2点で交わる。'
  ],
  exercises: [
    { level: '基本', q: `長さ $9${CM}$ の線分 AB の垂直二等分線を作図する。A と B を中心にしてかく同じ半径の弧が2点で交わるのは、半径が何 cm より長いときか。`, hint: '2つの半径を AB の上にとって、とどくかどうかを考える。',
      a: `<p>AB の半分は $\\dfrac92=4.5${CM}$</p><p>半径がこれより短いととどかず、同じだと1点でふれるだけになる。答え：$4.5${CM}$ より長いとき</p>` },
    { level: '基本', q: `線分 AB の垂直二等分線を、半径 $7${CM}$ の弧で作図した。2つの弧の交点を P、Q とするとき、四角形 PAQB のまわりの長さを求めなさい。また、AB と PQ がつくる角の大きさを答えなさい。`, hint: '四角形の4つの辺は、どれも弧の半径。',
      a: `<p>4つの辺はどれも半径 $7${CM}$ だから $7\\times4=28\\,(\\mathrm{cm})$</p><p>四角形 PAQB はひし形で、対角線は垂直に交わる。答え：$28${CM}$、$90^\\circ$</p>` },
    { level: '標準', q: '$\\angle\\mathrm{XOY}=70^\\circ$ の二等分線を作図した。O を中心とする弧と OX、OY の交点を A、B、A と B を中心とする弧の交点を P とする。$\\angle\\mathrm{OAP}=120^\\circ$ のとき、$\\angle\\mathrm{OPA}$ の大きさを求めなさい。', hint: 'OP は対称の軸。∠AOP は ∠XOY の半分。',
      a: '<p>四角形 OAPB は直線 OP について線対称だから $\\angle\\mathrm{AOP}=70^\\circ\\times\\dfrac12=35^\\circ$</p><p>△OAP の角の和は $180^\\circ$ だから $180^\\circ-120^\\circ-35^\\circ=25^\\circ$</p>' },
    { level: '標準', q: '直線 ℓ の上に点 P がある。P を通る ℓ の垂線を作図する手順を説明しなさい。', hint: '$180^\\circ$ の角を2等分すると、何度になるか。',
      a: '<p>① P を中心に弧をかき、ℓ との交点を A、B とする。</p><p>② A と B を中心に、①より長い同じ半径の弧をかき、交点の1つを Q とする。</p><p>③ 直線 PQ をひく。</p><p>P を頂点とする $180^\\circ$ の角の二等分線なので、ℓ との角は $90^\\circ$ になる。</p>' },
    { level: '発展', q: '長方形の紙 ABCD を、頂点 A が辺 CD 上の点 E に重なるように折る。折り目の直線を作図する方法を、理由もつけて説明しなさい。', hint: '折り目は対称の軸。A と E は、折ると重なる2点。',
      a: '<p>線分 AE の垂直二等分線を作図すればよい。</p><p>理由：折り目は対称の軸で、A と E は折ると重なる。重なる2点を結ぶ線分は、対称の軸と垂直に交わり、その交点で2等分される。</p><p>方法：A と E を中心に同じ半径の弧をかき、2つの交点を通る直線をひく。</p>' }
  ],
  thumb: { st: 4, r: 4 }
});
})();
