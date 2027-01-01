(() => {
const { C, num, prog } = MA, M = MA.math['j1-sector'], R = M.R, PI = Math.PI;
// 色の意味：赤＝弧の長さ ℓ、緑＝半径 r、紫＝中心角 a、青い面＝面積 S。こい青とうすい青は、上向きと下向きの細いおうぎ形
const RED = C.max, GRN = C.min, VIO = C.sub, FACE = '#cfdefb', DARK = '#b4caf8', PALE = '#e4edfe', CUT = '#5f7fc4', GAP = 2.1, N0 = 8, WIDE = a => Math.max(a, 180), F = { fixed: true, anchor: 'm' };
const land = (w, h) => w > h * 1.25, lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), count = s => 2 ** s.n;
const hex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/** 並べる所の真ん中。縦長の図ではおうぎ形の下、横長の図では右 */
const place = (a, d) => { const { low } = M.ends(a); return d ? [R + GAP + .6 + M.row(WIDE(a), 32).w / 2, (R + low) / 2] : [0, low - GAP - R / 2]; };
/** 図に入れる範囲 [左,右,下,上] と余白px [左,右,下,上]。0：おうぎ形だけ、1：円全体、2：おうぎ形と並べた形 */
function frame(a, k, d, f) {
  const { low } = M.ends(a), o = place(a, d), w = M.row(WIDE(a), 4).w / 2, m = Math.max(w, R); // 180° までは縮尺を変えない（r の長さが同じに見える）
  if (k === 0) { const y = Math.max(0, (d ? 9 : 0) - (R - low)) / 2; return [[-R, R, low - y, R + y], [f * 2, f * 2, f * 1.6, f * 1.8]]; }
  if (k === 1) return [[-R, R, -R, R], [f, f, f * 2, f * 1.8]];
  return d ? [[-R, o[0] + w, Math.min(low, o[1] - R / 2), Math.max(R, o[1] + R / 2)], [f, f, f * 2.4, f * 1.8]] : [[-m, m, o[1] - M.row(a, 4).tall / 2, R], [f * .6, f * .6, f * 2.3, f * 1.6]];
}
function view(s, w, h) {
  const d = land(w, h), f = d ? 20 : 15, a = s.a, F0 = frame(a, 0, d, f), F1 = frame(a, 1, d, f), F2 = frame(a, 2, d, f), mix = (p, q, t) => p.map((v, i) => lerp(v, q[i], t));
  const [b, m] = mix(mix(mix(F0, F1, prog(s.st, 1, 0, .25)), F0, prog(s.st, 4, 0, .35)), F2, prog(s.st, 5, 0, .2)), P = 6;
  const k = Math.min((w - m[0] - m[1]) / (b[1] - b[0]), (h - m[2] - m[3]) / (b[3] - b[2]));
  return { x: [b[0] - (m[0] - P) / k, b[1] + (m[1] - P) / k], y: [b[2] - (m[2] - P) / k, b[3] + (m[3] - P) / k], equal: true, pad: [P, P, P, P] };
}
/** 細いおうぎ形の動き：[分ける数, 番号→進み具合]。段階5で8個を並べ、段階6でいったんもどして、もっと細かく分けて並べ直す。並べる所が右（d）なら右のものから動かす */
function motion(s, d) {
  const ease = x => { const t = MA.clamp(x, 0, 1); return t * t * (3 - 2 * t); }, fly = (v, n) => i => { const up = i % 2 === 0, j = Math.floor(i / 2) / Math.max(1, n / 2 - 1), k = d ? 1 - j : j; return ease(((up ? v : v - .5) * 2 - .45 * k) / .55); };
  const p = (i, a, b) => MA.clamp((s.st - i + 1 - a) / (b - a), 0, 1);
  if (s.st <= 5) return [N0, fly(p(5, .2, 1), N0)];
  const back = p(6, 0, .24); return back < 1 ? [N0, () => 1 - ease(back)] : [count(s), fly(p(6, .36, 1), count(s))];
}
function draw(g, s) {
  const { a, st } = s, f = g.fs, d = land(g.w, g.h), E = M.ends(a), still = Number.isInteger(st), O = [0, 0], up = PI / 2, k = M.parts(a), th = M.rad(a);
  const name = (p, dir, t, gap, o = {}) => { const l = Math.hypot(...dir) || 1; g.text(p[0], p[1], t, { ...F, bold: true, dx: dir[0] / l * gap * f, dy: -dir[1] / l * gap * f, ...o }); };
  const sec = (t0, t1, m = 60) => [O, ...MA.range(0, m).map(i => M.at(t0 + (t1 - t0) * i / m))];
  const gone = prog(st, 4, 0, .3), ring = prog(st, 1, 0, .2) * (1 - gone), arcOn = prog(st, 2, 0, .8), areaOn = prog(st, 3, 0, .7), cut = prog(st, 4, .35, 1);
  // ---- 円全体と、30° ずつの12等分 ----
  if (ring > 0) {
    if (areaOn) g.poly(MA.range(0, 119).map(i => M.at(i * PI / 60)), { fill: PALE, fop: areaOn * (1 - gone), color: 'none' });
    g.arc(O, R, E.right, E.right - (2 * PI - th) * prog(st, 1, 0, .2), { color: '#9aa8bd', w: 2.4, op: 1 - gone });
  }
  if (st < 4 || gone < 1) g.poly(sec(E.left, E.right), { fill: FACE, fop: 1, color: 'none' });
  const turn = prog(st, 1, .2, 1) * 2 * PI;
  if (ring > 0 && turn > 0) for (let i = 1; i < 12; i++) if (turn > i * PI / 6 - 1e-9 && i !== k) { // 面積や角の文字の所は線をあける
    const t = E.left - i * PI / 6, e = Math.abs(Math.atan2(Math.sin(t - up), Math.cos(t - up))) < .1;
    for (const [p, q] of e ? st > 2.5 ? [[0, 1.1], [2.5, 3.3], [4.7, R]] : [[0, 1.1], [2.5, R]] : [[0, R]]) g.seg(M.at(t, p), M.at(t, q), { color: i < k ? CUT : '#9aa8bd', w: 1.8, dash: true, op: 1 - gone });
  }
  if (arcOn && ring > 0) g.arc(O, R, E.left, E.left - 2 * PI * arcOn, { color: '#f5b99c', w: 7, op: (1 - gone) * (1 - areaOn) });
  const hot = turn > 0 && st <= 1 ? 1 : 1 - prog(st, 2, 0, .2); // 回す1個分
  if (turn > 0 && hot > 0 && st < 2) g.poly(sec(E.left - turn, E.left - turn - PI / 6, 16), { fill: '#fde68a', fop: .85 * hot, color: C.gold, w: 3.4, op: hot });
  // ---- おうぎ形（段階4の途中まで）／細いおうぎ形 ----
  const [n, go] = motion(s, d), moved = st > 4 && MA.range(0, n - 1).some(i => go(i) > 0), soft = prog(st, 7, 0, .4), redC = hex(RED, '#f4ae8e', soft);
  if (st <= 4 && cut < 1) {
    if (cut > 0) for (let i = 0; i < N0; i++) g.poly(sec(E.left - i * th / N0, E.left - (i + 1) * th / N0, 12), { fill: i % 2 ? PALE : DARK, fop: cut, color: 'none' });
    for (let i = 1; i < N0 && cut > 0; i++) { const u = MA.clamp(cut * (N0 + 1) - i, 0, 1); if (u > 0) g.seg(O, M.at(E.left - i * th / N0, R * u), { color: CUT, w: 2 }); }
    g.seg(O, M.at(E.right), { color: GRN, w: 4 }).arc(O, R, E.left, E.right, { color: RED, w: 5 + 2 * arcOn * (1 - areaOn) }).seg(O, M.at(E.left), { color: GRN, w: 4 });
  } else {
    if (moved) { g.arc(O, R, E.left, E.right, { color: RED, w: 2, dash: true, op: .75 }); for (const t of [E.left, E.right]) g.seg(O, M.at(t), { color: GRN, w: 2, dash: true, op: .75 }); } // もとの場所
    const o = place(a, d), th1 = th / n, pc = MA.range(0, n - 1).map(i => ({ i, u: go(i), ...M.pose(a, n, i, go(i), o) })).sort((p, q) => (p.u > 0) - (q.u > 0) || (p.u < 1) - (q.u < 1)); // 動いているものを上にかく
    const line = Math.min(2, Math.max(.35, R * th1 * g.kx * .16 / g.u)), m = Math.max(2, Math.ceil(40 / n));
    // 止まっているものをかいてから、動いているものを1つずつ重ねる
    const face = q => g.poly(M.wedge(q, th1, m), { fill: q.up ? DARK : PALE, fop: 1, color: CUT, w: line }), arc = q => { const w = M.wedge(q, th1, m); g.poly(w.slice(1), { close: false, color: redC, w: 5 }); if (!q.i) g.seg(w[0], w[1], { color: GRN, w: 4, op: 1 - .65 * soft }); };
    const calm = pc.filter(q => q.u === 0 || q.u === 1); calm.forEach(face); calm.forEach(arc); const w = M.wedge(pc.find(x => !x.i), th1, m); const e = pc.find(x => x.i === n - 1); if (e.u === 0) g.seg(O, M.at(E.right), { color: GRN, w: 4 });
    pc.filter(q => q.u > 0 && q.u < 1).forEach(q => { face(q); arc(q); });
    // 並べた形のふちの文字
    const all = pc.every(x => x.u === 1), z = M.row(a, n), half = z.tall / 2;
    if (soft > 0) { const [A, B, D, G] = M.rect(a, o); g.seg(A, B, { color: RED, w: 4, op: soft }).seg(D, G, { color: RED, w: 4, op: soft }).seg(A, G, { color: GRN, w: 4, op: soft }).seg(B, D, { color: GRN, w: 4, op: soft }); }
    if (all && (still || st > 6)) {
      name([o[0], o[1] + half], [0, 1], '\\frac{ℓ}{2}', 1.32, { color: RED }); name([o[0], o[1] - half], [0, -1], '\\frac{ℓ}{2}', 1.32, { color: RED });
      name([Math.min(o[0] - M.arcPi(a) * PI / 4, (w[0][0] + w[1][0]) / 2), o[1]], [-1, 0], 'r', .75, { color: GRN });
    }
  }
  // ---- 中心角 ----
  const ang = 1 - prog(st, 4, 0, .2);
  if (ang > 0 && st < 4) {
    if (ring > 0) g.circle(O, 1.15, { color: '#cdbdf0', w: 2, op: ring });
    g.arc(O, 1.15, E.left, E.right, { color: VIO, w: 3.4, op: ang }); name(M.at(up, 1.15), [0, 1], 'a°', .8, { color: VIO });
  }
  // ---- 文字（もとのおうぎ形） ----
  const mid = M.at(E.left, R * .55), out = M.at(E.left + up, 1); if (still || st < 4.2) name(mid, out, 'r', .75, { color: GRN });
  name([0, R], [0, 1], 'ℓ', .9, { color: RED });
  if (st < 4 && (st === 0 || st > 2.5) && st <= 3) name([0, 4], [0, 1], 'S', 0, { color: C.main, size: 1.25 });
  if (still && st === 1) name(M.at(E.left - PI / 12, 3.9), [0, 1], '30°', 0, { color: C.gold, bold: true });
  if (still && (st === 2 || st === 3)) name([0, -R], [0, -1], st === 2 ? '円周 2πr' : '円の面積 πr^{2}', 1.05, { color: st === 2 ? RED : C.main });
}
const pi = k => k === 1 ? '\\pi' : `${num(k)}\\pi`, col = (c, t) => `<span style="color:${c}">${t}</span>`;
MA.define({
  id: 'j1-sector', subject: 'J1', unit: '平面図形',
  title: 'おうぎ形の弧の長さと面積',
  lead: 'おうぎ形の弧の長さも面積も、円全体の 360 分の a になる。細いおうぎ形に分けて並べると長方形に近づき、面積が弧の長さと半径だけで求められる。',
  problem: '半径 $r$ cm、中心角 $a^\\circ$ のおうぎ形がある。$r=6$ のとき、弧の長さ $\\ell$ cm と面積 $S$ cm² を求めなさい。',
  vary: s => '$a$（中心角）を $30^\\circ$ から $270^\\circ$ まで。$r=6$ のまま' + (s.st > 5 ? '。細いおうぎ形に分ける数を $4$ から $32$ まで' : ''),
  params: [
    { key: 'st', type: 'step', init: 0, ms: n => [0, 4600, 2000, 1600, 2400, 6500, 7000, 1400][n], enter: n => n === 6 ? { n: 5 } : null, steps: s => { const q = `\\dfrac{${s.a}}{360}`; return [
      'おうぎ形の弧の長さと面積は、同じ半径の円全体のどれだけにあたるか。',
      `円を12等分した形は、回すとぴったり重なる。<br>その $${num(M.parts(s.a))}$ 個分だから、円全体の $\\dfrac{${num(M.parts(s.a))}}{12}=${q}$`,
      `だから、弧の長さは円周の $${q}$<br>$\\ell=2\\pi\\times6\\times${q}=${pi(M.arcPi(s.a))}$（cm）`,
      `面積も、円の面積の $${q}$<br>$S=\\pi\\times6^2\\times${q}=${pi(M.areaPi(s.a))}$（cm²）`,
      `面積の、もう1つの求め方。<br>おうぎ形を、細いおうぎ形に $${N0}$ 等分する。`,
      '向きを交互に変えて並べる。面積は変わらない。<br>赤い弧は、上と下に半分ずつになる。',
      `もとにもどし、$${count(s)}$ 等分して並べ直す。<br>細かく分けるほど、長方形に近づく。`,
      '長方形の縦は半径 $r$、横は弧の長さの半分 $\\dfrac{\\ell}{2}$<br>$S=r\\times\\dfrac{\\ell}{2}=\\dfrac12\\ell r$'
    ]; } },
    { key: 'a', label: '$a$', name: 'a', min: 30, max: 270, step: 30, init: 150, marks: [[90, '90'], [180, '180'], [270, '270']] },
    { key: 'n', label: '分ける数', name: '分ける数', min: 2, max: 5, step: 1, init: 5, marks: [[2, '4'], [3, '8'], [4, '16'], [5, '32']], show: v => String(2 ** v), when: s => s.st > 5 }
  ],
  plots: [{ ratio: 1.22, view, draw }],
  table: (s, on) => { if (s.st < 7) return null; const l = pi(M.arcPi(s.a)), S = pi(M.areaPi(s.a)); return { rows: [
    [col(RED, '弧の長さ $\\ell$'), `$${l}$（cm）`],
    [col(C.main, '面積（円の割合）'), { calc: 'p', label: `$\\pi\\times6^2\\times\\dfrac{${s.a}}{360}$`, value: `$${S}$` }],
    [col(C.main, '面積（$\\dfrac12\\ell r$）'), { calc: 'l', label: `$\\dfrac12\\times${l}\\times6$`, value: `$${S}$` }]],
    note: on('p') && on('l') ? 'どちらで求めても、面積は同じ。' : '' }; },
  points: [
    '弧の長さ $\\ell=2\\pi r\\times\\dfrac{a}{360}$、面積 $S=\\pi r^2\\times\\dfrac{a}{360}$',
    '半径が同じなら、弧の長さも面積も<b>中心角に比例</b>する。',
    '弧の長さが分かれば、中心角がなくても面積を求められる。$S=\\dfrac12\\ell r$'
  ],
  exercises: [
    { level: '基本', q: '半径 $8$ cm、中心角 $45^\\circ$ のおうぎ形の、弧の長さと面積を求めなさい。', hint: '円全体の $\\dfrac{45}{360}$ にあたる。',
      a: '<p>$\\dfrac{45}{360}=\\dfrac18$ だから、円全体の $\\dfrac18$</p><p>弧の長さは $2\\pi\\times8\\times\\dfrac18=2\\pi$（cm）</p><p>面積は $\\pi\\times8^2\\times\\dfrac18=8\\pi$（cm²）</p>' },
    { level: '基本', q: '半径 $5$ cm、弧の長さ $4\\pi$ cm のおうぎ形の面積を求めなさい。', hint: '細かく分けて並べると、縦 $5$ cm、横が弧の半分の長方形に近づく。',
      a: '<p>$S=\\dfrac12\\ell r$ にあてはめて $\\dfrac12\\times4\\pi\\times5=10\\pi$</p><p>答えは $10\\pi$ cm²</p>' },
    { level: '標準', q: '半径 $9$ cm、面積 $27\\pi$ cm² のおうぎ形の、中心角と弧の長さを求めなさい。', hint: '面積が、円の面積のどれだけにあたるかを考える。',
      a: '<p>円の面積は $81\\pi$ cm² だから、おうぎ形は円全体の $\\dfrac{27\\pi}{81\\pi}=\\dfrac13$</p><p>中心角は $360\\times\\dfrac13=120$（度）</p><p>弧の長さは $2\\pi\\times9\\times\\dfrac13=6\\pi$（cm）</p>' },
    { level: '標準', q: '半径 $10$ cm、中心角 $72^\\circ$ のおうぎ形から、中心と中心角が同じで半径 $5$ cm のおうぎ形を切り取る。残った図形の面積と、まわりの長さを求めなさい。', hint: 'まわりは、2つの弧と2本の線分。',
      a: '<p>どちらも、円全体の $\\dfrac{72}{360}=\\dfrac15$</p><p>面積は $\\pi\\times10^2\\times\\dfrac15-\\pi\\times5^2\\times\\dfrac15=20\\pi-5\\pi=15\\pi$（cm²）</p><p>弧は $2\\pi\\times10\\times\\dfrac15=4\\pi$ と $2\\pi\\times5\\times\\dfrac15=2\\pi$、線分は $10-5=5$ が2本。まわりの長さは $6\\pi+10$（cm）</p>' },
    { level: '発展', q: '縦 $2$ m、横 $4$ m の長方形の形をした建物の、1つの角の外側に、長さ $6$ m のロープの端を地面の高さで結んだ。ロープは建物の中を通れない。ロープのもう一方の端が動ける部分の面積を求めなさい。', hint: 'ロープが建物の角に引っかかると、そこから先は残りの長さを半径とするおうぎ形になる。',
      a: '<p>結んだ角のまわりは、建物の $90^\\circ$ を除いた中心角 $270^\\circ$、半径 $6$ m のおうぎ形。$\\pi\\times6^2\\times\\dfrac{270}{360}=27\\pi$</p><p>縦の壁の先の角では、残りが $6-2=4$（m）で中心角 $90^\\circ$。$\\pi\\times4^2\\times\\dfrac14=4\\pi$</p><p>横の壁の先の角では、残りが $6-4=2$（m）で中心角 $90^\\circ$。$\\pi\\times2^2\\times\\dfrac14=\\pi$</p><p>3つは重ならないから $27\\pi+4\\pi+\\pi=32\\pi$（m²）</p>' }
  ],
  thumb: { st: 5 }
});
})();
