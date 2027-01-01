(() => {
const { C, num, prog } = MA, M = MA.math['j1-cone-net'], L = M.L, PI = Math.PI;
// 色の意味：赤＝底面の円周と、それと同じ長さの弧（半径 r も）。緑＝母線 6 cm と、半径 6 cm の円。紫＝中心角
const RED = C.max, GRN = C.min, VIO = C.sub, OUT = '#c9d9f8', IN = '#eaf1fe', DISC = '#fdeee3', LINE = '#33415c';
const land = (w, h) => w > h * 1.25, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), F = { fixed: true, anchor: 'm' };
const hex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/** 底面を開く・側面を開く・円をかく、の進み具合 */
const go = st => ({ red: prog(st, 1, 0, .25), lid: prog(st, 1, .25, 1), cut: prog(st, 2, 0, .12), open: prog(st, 2, .12, 1), ring: prog(st, 3, .25, 1), six: prog(st, 4), ang: prog(st, 5) });
function view(s, w, h) {
  const d = land(w, h), i = Math.min(3, Math.floor(s.st)), a = M.frame(s.r, i, d), b = M.frame(s.r, Math.min(3, i + 1), d), t = i === 3 ? 0 : prog(s.st, i + 1, ...[[.1, .8], [0, .7], [0, .4]][i]);
  // 動きの途中の形が、いつも枠の中に入るように広げる
  const k = go(s.st), S = M.shape(s.r, k.lid, k.open, d), ps = [...M.rim(S, -1, 1, 48), ...MA.range(-1, 1, .05).map(q => S.disc(q))], hold = (v, j) => [Math.min(v[0], ...ps.map(p => p[j])), Math.max(v[1], ...ps.map(p => p[j]))];
  return { x: hold(mix(a.x, b.x, t), 0), y: hold(mix(a.y, b.y, t), 1), equal: true, pad: d ? [38, 44, 38, 64] : [32, 30, 26, 30] };
}
function draw(g, s) {
  const r = s.r, d = land(g.w, g.h), k = go(s.st), S = M.shape(r, k.lid, k.open, d), f = g.fs, O = [0, 0, 0], flat = k.open === 1, still = Number.isInteger(s.st);
  const name = (p, dir, t, gap, o = {}) => { const l = Math.hypot(dir[0], dir[1]) || 1; g.text(p[0], p[1], t, { ...F, dx: dir[0] / l * gap * f, dy: -dir[1] / l * gap * f, ...o }); };
  // 面：底面 → 側面の内側 → 側面の外側
  const fc = M.faces(S).sort((a, b) => a.out - b.out), pol = x => [O, ...M.rim(S, x.from, x.to)], all = fc.map(pol), shut = k.open === 0 && fc.length > 2, outer = shut ? [[O, ...M.rim(S, fc.find(x => x.from === -1).from, fc.find(x => x.from === -1).to).reverse(), ...M.rim(S, fc.find(x => x.to === 1).from, 1).reverse()]] : fc.filter(x => x.out).map(pol), rim = hex(LINE, RED, k.red);
  g.poly(MA.range(-1, 1, .025).map(q => S.disc(q)), { fill: DISC, fop: 1, color: 'none' });
  fc.forEach((x, i) => g.poly(all[i], { fill: x.out ? OUT : IN, fop: 1, color: 'none' }));
  // 半径6の円（おうぎ形の残り）
  if (k.ring > 0) { const a = d ? 0 : -PI / 2, h = PI * r / L, w = (PI - h) * k.ring; for (const q of [1, -1]) g.arc(O, L, a + q * h, a + q * (h + w), { color: GRN, w: 3.2 }); }
  // 円周を6等分する半径
  if (k.six > 0) { const a = (d ? 0 : -PI / 2) + PI * r / L; for (let i = 0; i <= L; i++) { const u = MA.clamp(k.six * (L + .6) - i, 0, 1), t = a - i * PI / 3; if (u > 0 && !(i === L) && !(i === 0) && Math.abs(i - r) > 1e-9) { const e = Math.abs(((i * PI / 3 - PI * r / L) % (2 * PI))), near = e < .38, back = Math.abs(e - PI) < .38; for (const [p, q] of near ? [[0, 1.3], [2.5, L]] : back ? [[1.4, L]] : [[0, L]]) if (L * u > p) g.seg([p * Math.cos(t), p * Math.sin(t)], [Math.min(q, L * u) * Math.cos(t), Math.min(q, L * u) * Math.sin(t)], { color: '#7b8aa5', w: 1.8, dash: true }); } } }
  const curve = (fn, a, b, on, o) => M.split(fn, a, b, on).forEach(x => g.poly(x.p, { close: false, ...o, ...(x.hid ? { dash: true, w: Math.min(o.w, 2.4) } : {}) }));
  const under = ps => p => ps.some(q => M.inside(p, q));
  // 底面の円周と半径
  const H = S.H, E = S.disc(1);
  curve(t => mix(H, E, t), 0, 1, under(all), { color: k.red ? RED : LINE, w: 2.4 });
  curve(q => S.disc(q), -1, 1, k.lid || k.open ? under(all) : p => under(outer)(p), { color: rim, w: 3 + 2 * k.red });
  // 輪郭（面の境目）と、切る母線
  fc.forEach(x => { if (x.from > -1) g.seg(O, S.side(x.from), { color: LINE, w: 2.6 }); });
  const cutC = { color: GRN, w: 3 + 2 * prog(s.st, 2, 0, .12) };
  for (const q of k.open ? [1, -1] : [1]) curve(t => S.side(q, L * t), 0, 1, shut ? () => false : under(outer), cutC);
  // 側面のふち（＝おうぎ形の弧）
  fc.forEach(x => curve(q => S.side(q), x.from, x.to, x.out ? () => false : under(outer), { color: rim, w: 3 + 2 * k.red }));
  // 中心角
  const th = 1.3, a0 = d ? 0 : -PI / 2, half = PI * r / L;
  if (flat) { const sw = k.ang; if (sw > 0) { g.circle(O, th, { color: '#c4b5e8', w: 2 }); const e = a0 + half, q = []; for (let i = 0; i <= 60; i++) { const t = e - 2 * half * sw * i / 60; q.push([th * Math.cos(t), th * Math.sin(t)]); } g.poly([[0, 0], ...q], { fill: VIO, fop: .22, color: 'none' }); g.poly(q, { close: false, color: VIO, w: 5 }); } else g.arc(O, th, a0 - half, a0 + half, { color: VIO, w: 2.6 }); }
  g.pt(0, 0, { r: 4, color: LINE });
  // ---- 文字 ----
  const A = S.side(1), A2 = S.side(-1), up = d ? mix([0, 1], [-1, 0], k.open) : [0, 1], bd = d ? [1, 0] : [0, -1];
  if (r < 4.25 || s.st < 4.5) name(O, up, 'O', r > 4 && flat ? 1.45 : 1, { color: C.ink });
  if (!k.open) name(A, [A[0], -1.2], 'A', 1, { color: C.ink }); else { name(A, A, 'A', 1, { color: C.ink }); if (Math.hypot(A[0] - A2[0], A[1] - A2[1]) * g.kx > 2.4 * f) name(A2, A2, "A'", 1, { color: C.ink }); }
  const ends = [fc.find(x => x.to === 1).from, fc.find(x => x.from === -1).to], sil = 1 - ends[0] < 1 + ends[1] ? ends[0] : ends[1]; // 切る母線に近いほうの輪郭。文字はその外側に置く
  if (k.open < .02 || flat) g.side(O, flat ? A : S.side(sil), '6 cm', { from: flat ? [3 * bd[0], 3 * bd[1]] : [-3 * A[0], A[1]], at: flat ? .48 + .12 * MA.clamp((r - 3) / 2, 0, 1) : .5, color: GRN, bold: true, gap: 8 });
  // 底面の半径と円周
  const m = mix(H, E, .5), v = [E[0] - H[0], E[1] - H[1]];
  if (k.lid === 0 || still || flat) { const n = Math.abs(v[0]) > Math.abs(v[1]) ? [0, 1] : [1, 0]; name(m, n, 'r', .62, { color: k.red ? RED : LINE, bold: true }); }
  if (flat) { const t = d ? [.72, .7] : [.76, -.65]; name([H[0] + r * t[0], H[1] + r * t[1]], t, '2πr', 1.3, { color: RED, bold: true }); }
  if (k.lid === 1 && !k.open) { const q = d ? 1 : -1, far = (c, z) => c.reduce((a, b) => z * b[0] > z * a[0] ? b : a), ks = MA.range(-1, 1, .02); name(far(ks.map(x => S.disc(x)), q), [q, -.15], '2πr', 1.3, { color: RED, bold: true }); name(far(ks.map(x => S.side(x)), -q), [-q, 0], '2πr', 1.3, { color: RED, bold: true }); }
  if (flat && k.six < .1) name([L * bd[0], L * bd[1]], [-bd[0], -bd[1]], '2πr', d ? 1.6 : 1.05, { color: RED, bold: true });
  if (flat) name([th * bd[0], th * bd[1]], bd, 'a°', d ? 1 : .9, { color: VIO, bold: true });
  if (k.ring === 1) name([-L * bd[0], -L * bd[1]], [-bd[0], -bd[1]], '2π×6', d ? 1.75 : .85, { color: GRN, bold: true });
  if (k.six > 0) for (const q of M.parts(r)) { const t = a0 + half - (q.from + q.to) / 2 * PI / 3; if (k.six * (L + .6) - q.to > -.01) { const c = [Math.cos(t), Math.sin(t)]; name([L * c[0], L * c[1]], [-c[0], -c[1]], q.to - q.from === 1 ? '2π' : 'π', 1.15, { color: q.red ? RED : GRN, bold: true }); } }
}
const pi = k => k === 1 ? '\\pi' : `${num(k)}\\pi`;
MA.define({
  id: 'j1-cone-net', subject: 'J1', unit: '空間図形',
  title: '円錐の展開図と側面のおうぎ形',
  lead: '円錐の側面を切り開くと、底面の円周がそのままおうぎ形の弧になる。弧が、半径が母線の円の円周のどれだけにあたるかを見て、中心角を求める。',
  problem: '底面の半径が $r$ cm、母線の長さが $6$ cm の円錐がある。側面を切り開いてできるおうぎ形の中心角 $a^\\circ$ を求めなさい。',
  vary: '$r$（底面の半径）を $1$ から $5$ まで。母線は $6$ cm のまま',
  params: [
    { key: 'st', type: 'step', init: 0, ms: n => [0, 2800, 6500, 2600, 3200, 2400][n], steps: s => [
      '円錐の見取図。側面を切り開くと、どんな形になるか。',
      `底面を開く。底面の円周と側面のふちは、もとは重なっていたので同じ長さ。$2\\pi r=${pi(2 * s.r)}$（cm）`,
      `母線 $\\mathrm{OA}$ で切り、側面を開く。母線も赤い線も、長さは変わらない。半径 $6$ cm、弧 $${pi(2 * s.r)}$ cm のおうぎ形になる。`,
      '同じ半径 $6$ cm の円に重ねる。円周は $2\\pi\\times6=12\\pi$（cm）。弧はこの円周のどれだけか。',
      `円周を6等分すると、1個分は $2\\pi$ cm。赤い弧は $${pi(2 * s.r)}$ cm だから $${num(s.r)}$ 個分で、円周の $\\dfrac{${num(s.r)}}{6}$。`,
      `中心角も、弧と同じように $360^\\circ$ の $\\dfrac{${num(s.r)}}{6}$ になる。$a=360\\times\\dfrac{r}{6}$`
    ] },
    { key: 'r', label: '$r$', name: 'r', min: 1, max: 5, step: .5, init: 2, marks: [[1, '1'], [3, '3'], [5, '5']] }
  ],
  plots: [{ ratio: 1.2, view, draw }],
  table: s => s.st < 5 ? null : { rows: [
    [`<span style="color:${RED}">弧の長さ（底面の円周）</span>`, `$2\\pi\\times${num(s.r)}=${pi(2 * s.r)}$（cm）`],
    [`<span style="color:${GRN}">半径 $6$ cm の円の円周</span>`, '$2\\pi\\times6=12\\pi$（cm）'],
    [`<span style="color:${VIO}">中心角</span>`, { calc: 'a', label: `$360\\times\\dfrac{${num(s.r)}}{6}$`, value: `$${num(M.angle(s.r))}$（度）` }]] },
  points: [
    '側面の展開図はおうぎ形。半径は<b>母線</b>、弧の長さは<b>底面の円周</b>に等しい。',
    '中心角 $=360\\times\\dfrac{\\text{半径}}{\\text{母線}}$（度）',
    '側面積も、円の面積の $\\dfrac{\\text{半径}}{\\text{母線}}$。$\\pi\\times(\\text{母線})\\times(\\text{半径})$ になる。'
  ],
  exercises: [
    { level: '基本', q: '底面の半径が $3$ cm、母線の長さが $8$ cm の円錐がある。側面のおうぎ形の弧の長さと中心角を求めなさい。', hint: '弧の長さは、底面の円周と等しい。',
      a: '<p>弧の長さは $2\\pi\\times3=6\\pi$（cm）</p><p>半径 $8$ cm の円の円周は $16\\pi$ cm だから、中心角は $360\\times\\dfrac{6\\pi}{16\\pi}=135$（度）</p>' },
    { level: '基本', q: '底面の半径が $4$ cm、母線の長さが $10$ cm の円錐の側面積を求めなさい。', hint: '側面のおうぎ形は、半径 $10$ cm の円のどれだけにあたるか。',
      a: '<p>おうぎ形は、半径 $10$ cm の円の $\\dfrac{2\\pi\\times4}{2\\pi\\times10}=\\dfrac{4}{10}$</p><p>側面積は $\\pi\\times10^2\\times\\dfrac{4}{10}=40\\pi$（cm²）</p>' },
    { level: '標準', q: '半径 $9$ cm、中心角 $160^\\circ$ のおうぎ形を丸めて、円錐の側面をつくる。この円錐の底面の半径を求めなさい。', hint: 'おうぎ形の弧が、底面の円周になる。',
      a: '<p>弧の長さは $2\\pi\\times9\\times\\dfrac{160}{360}=8\\pi$（cm）</p><p>底面の半径を $x$ cm とすると $2\\pi x=8\\pi$ だから $x=4$。答えは $4$ cm</p>' },
    { level: '標準', q: '母線の長さが $10$ cm で、側面の展開図が半円になる円錐がある。この円錐の表面積を求めなさい。', hint: '半円の弧の長さから、底面の半径を求める。',
      a: '<p>弧の長さは $2\\pi\\times10\\times\\dfrac12=10\\pi$（cm）だから、底面の半径は $5$ cm</p><p>側面積は $\\pi\\times10^2\\times\\dfrac12=50\\pi$、底面積は $\\pi\\times5^2=25\\pi$</p><p>表面積は $50\\pi+25\\pi=75\\pi$（cm²）</p>' },
    { level: '発展', q: '底面の半径が $3$ cm の円錐を平面の上にたおし、頂点 $\\mathrm{O}$ を動かさずに、すべらないように転がした。円錐はちょうど $4$ 回転して、もとの位置にもどった。この円錐の母線の長さと表面積を求めなさい。', hint: '底面の円周 $4$ 回分が、$\\mathrm{O}$ を中心とする円の円周になる。この円の半径は母線。',
      a: '<p>底面の円周は $6\\pi$ cm。4回分の $24\\pi$ cm が、母線を半径とする円の円周と等しい。</p><p>母線を $x$ cm とすると $2\\pi x=24\\pi$ だから $x=12$。母線は $12$ cm</p><p>側面は、半径 $12$ cm の円の $\\dfrac14$ だから $\\pi\\times12^2\\times\\dfrac14=36\\pi$。底面積は $9\\pi$</p><p>表面積は $36\\pi+9\\pi=45\\pi$（cm²）</p>' }
  ],
  thumb: { r: 2, st: 3 }
});
})();
