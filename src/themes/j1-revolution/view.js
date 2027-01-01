(() => {
const { C, num, prog } = MA, M = MA.math['j1-revolution'], { H, EL, AZ } = M, PI = Math.PI;
// 色の意味：青＝もとの図形と、それが2つならぶ切り口①。赤＝線分 PQ と、それがえがく切り口②。黄＝切る平面。灰青＝立体の表面
const FIG = '#9db8f7', BLUE = C.main, RED = C.max, DISC = '#f8bb9d', BODY = { outer: '#e1e8f5', top: '#eff3fa', inner: '#c2cde2' }, LINE = '#475569', MER = '#bcc8de', PLANE = '#fde68a', GOLD = C.gold;
const T = {
  rect: { p: '縦 $6$ cm、横 $2$ cm の長方形を、縦の辺を軸 $\\ell$ に', name: '円柱', one: '長方形', a: '2\\times(6\\times2)', A: '24' },
  tri: { p: '底辺 $3$ cm、高さ $6$ cm の直角三角形を、高さを軸 $\\ell$ に', name: '円錐', one: '二等辺三角形', a: '2\\times\\Bigl(\\dfrac12\\times3\\times6\\Bigr)', A: '18' },
  semi: { p: '半径 $3$ cm の半円を、直径を軸 $\\ell$ に', name: '球', one: '円', a: '\\pi\\times3^2', A: '9\\pi' },
  far: { p: '縦 $6$ cm、横 $2$ cm の長方形を、$1$ cm はなれた軸 $\\ell$ で', name: '円柱の中を円柱の形にくりぬいた立体', short: '円柱を円柱でくりぬいた形', one: '合同な長方形が2つ', a: '2\\times(6\\times2)', A: '24' }
};
const land = (w, h) => w > h * 1.25, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), FX = { fixed: true, anchor: 'm' }, SE = Math.sin(EL), CE = Math.cos(EL), pol = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
/** 取り出した切り口の中心（横, 縦）と、どけた部分のずれ。横長の画面では右、縦長では下 */
const spot = (k, d) => { const R = M.F[k].R; return d ? { one: [2 * R + 1.9, 2.85], two: [2 * R + 1.9, 2.85], off: [2 * R + 1.9, 0], gone: [6 * R + 14, 0] } : { one: [0, -R * SE - 3.9], two: [0, -R * SE - .95 - R], off: [0, -(H * CE + R * SE + .35)], gone: [0, -24] }; };
/** 画面の上で [du, dv] だけ動かす向き。見る人のほうへ十分に出して、ほかの部分を通りぬけない */
const push = ([du, dv], t, dw = 26) => [du * t, dw * t, (dv + dw * SE) / CE * t];
const LIFT = 2.1;
/** 軸の上のはし。上の面の奥のふちより上に「ℓ」を書けるようにする */
const TOP = k => H + (k === 'rect' || k === 'far' ? M.F[k].R * SE / CE + .5 : .85);
/** 図が入る枠。key 0：もとの図形、1：立体、3：切り口①を取り出す、6：上を持ち上げる、7：切り口②を取り出す */
const frame = (k, key, d) => {
  const R = M.F[k].R, lo = -Math.max(R * SE, .65) - .3, hi = TOP(k) * CE + .3, q = spot(k, d);
  if (key === 0) return { x: [-1.9, R + 1.5], y: [-.95, TOP(k) + .3] };
  if (key === 1) return { x: [-R - .5, R + .5], y: [lo, hi] };
  if (key === 6) return { x: [-R - .95, R + .95], y: [lo - .1, hi + LIFT * CE] };
  if (d) return { x: [-R - 1, q.one[0] + R + 1.1], y: [Math.min(lo, -.9), hi] };
  return { x: [-R - 1, R + 1], y: [key === 3 ? q.one[1] - 4.05 : q.two[1] - R - .35, hi] };
};
const KEY = [0, 1, 1, 3, 3, 1, 6, 7], MOVE = [0, [0, .2], [0, 1], [0, .3], [0, 1], [.12, .4], [0, .35], [0, .35]];
function view(s, w, h) {
  const d = land(w, h), i = Math.min(6, Math.floor(s.st)), a = frame(s.f, KEY[i], d), b = frame(s.f, KEY[i + 1], d), t = prog(s.st, i + 1, ...MOVE[i + 1]);
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), equal: true, pad: d ? [16, 20, 16, 20] : [12, 10, 10, 10] };
}
function draw(g, s) {
  const st = s.st, k = s.f, q = M.F[k], R = q.R, d = land(g.w, g.h), f = g.fs, tilt = prog(st, 1, 0, .2), v = M.cam(AZ * tilt, EL * tilt), c = H - s.x, [ro, ri] = M.radius(k, s.x), S = spot(k, d), P = (r, a, z, off) => M.flat(v, M.at(v, a, r, z, off));
  const name = (p, dir, t, gap, o = {}) => { const l = Math.hypot(...dir) || 1; g.text(p[0], p[1], t, { ...FX, dx: dir[0] / l * gap * f, dy: -dir[1] / l * gap * f, ...o }); };
  /** 軸の上の、いちばん上から P までの長さ x */
  const span = (t = 'x') => { const a = M.flat(v, [0, 0, H]), b = M.flat(v, [0, 0, c]); g.seg(a, b, { color: GOLD, w: 5 }); if (t) name(mix(a, b, s.x === 1 ? 0 : .5), [-1, 0], t, t === 'x' ? .85 : 1.55, { color: GOLD, bold: true }); };
  const whole = { f0: 0, f1: 2 * PI, z0: 0, z1: H, off: [0, 0, 0] };
  /** 面をぬる。red: 上の面を切り口②の色にする */
  const fill = (p, o = {}) => M.faces(v, k, p).forEach(x => g.poly(x.p, { fill: x.kind === 'face' ? FIG : x.kind === 'top' && o.red ? DISC : BODY[x.kind], fop: o.op ?? 1, color: 'none' }));
  /** 線をかく。by: かくすもの、move: 回っている図形の角（かくれていても破線で見せる）、dash: かくれたふちを破線で出す濃さ */
  const ink = (p, o = {}) => { const by = o.by || [p], op = o.op ?? 1, L = M.edges(v, k, p); for (const kind of ['mer', 'rim', 'sil', 'cut']) for (const e of L) if (e.kind === kind) { if (kind === 'mer' && o.mer === false || e.z === o.skip) continue;
    const red = o.red && kind === 'rim' && Math.abs(e.z - c) < 1e-9, col = red ? RED : { mer: MER, rim: LINE, sil: LINE, cut: BLUE }[kind], w = red ? 3.6 : { mer: 1.3, rim: 2.4, sil: 2.4, cut: 3.4 }[kind];
    for (const x of M.split(v, k, by, e.f, e.n || 72)) if (!x.hid) g.poly(x.p, { close: false, color: col, w, op }); else if (kind === 'rim' && o.dash) g.poly(x.p, { close: false, color: '#8a99b3', w: 1.7, dash: true, op: o.dash * op }); else if (kind === 'cut' && e.at === o.move) g.poly(x.p, { close: false, color: BLUE, w: 1.8, dash: true }); } };
  /** 回転の軸。by にかくれる所は破線 */
  const axis = (by, top = TOP(k), bot = -.65, op = 1) => { for (const x of M.split(v, k, by, t => [0, 0, bot + (top - bot) * t], 150)) g.poly(x.p, { close: false, color: C.ink, w: x.hid ? 1.6 : 2.4, ...(x.hid ? { dash: true } : {}), op }); name(M.flat(v, [0, 0, top]), [1, 0], 'ℓ', .75, { color: C.ink, bold: true }); };
  const quad = (p, op) => op > 0 && g.poly(p, { fill: PLANE, fop: .55 * op, color: GOLD, w: 1.8, op: op < 1 ? op : undefined });
  const fig = p => g.poly(p, { fill: FIG, fop: 1, color: BLUE, w: 3.6 });

  if (st <= 2) { // ---- 図形を回す ----
    const th = PI * prog(st, 1, .2, 1) + PI * prog(st, 2), p = { ...whole, f1: th };
    if (th < 1e-6) fig(M.sheet(k).map(([r, z]) => P(r, 0, z))); else { fill(p); ink(p, { dash: prog(st, 2, .9, 1), move: Number.isInteger(st) ? null : th }); }
    axis(th < 1e-6 ? [] : [p]);
    if (st === 0) {
      const cm = (a, b, t, from, o) => g.side(a, b, t, { from, color: BLUE, bold: true, gap: 8, ...o });
      if (k === 'semi') { const e = pol(3, .7); g.seg([0, 3], [e[0], 3 + e[1]], { color: BLUE, w: 2, dash: true }).pt(0, 3, { r: 3.5, color: BLUE }); cm([0, 3], [e[0], 3 + e[1]], '3 cm', [0, 6]); }
      else { const x0 = q.gap; cm([x0, 0], [x0 + (k === 'tri' ? 3 : 2), 0], k === 'tri' ? '3 cm' : '2 cm', [1, 3]); if (k === 'tri') name([0, 3], [1, 0], '6 cm', 1.75, { color: BLUE, bold: true }); else cm([x0 + 2, 0], [x0 + 2, H], '6 cm', [0, 3]); if (x0) { g.seg([0, 0], [1, 0], { color: LINE, w: 2, dash: true }); g.side([0, 0], [1, 0], '1 cm', { from: [1, 3], color: C.ink, gap: 8 }); } }
      span('x cm'); g.pt(0, c, { r: 5, color: RED }); name([0, c], [-1, 0], 'P', .9, { color: RED, bold: true });
    }
    return;
  }
  const ends = a => [[a, -.2], [a + PI, -.2], [a + PI, H + .2], [a, H + .2]].map(([t, z]) => P(R + .5, t, z));
  const one = (st <= 4 ? 1 : 1 - prog(st, 5, 0, .2)); // ---- ① 軸をふくむ平面 ----
  if (one > 0) {
    const D = -s.d * PI / 180, sep = prog(st, 3, .32, 1), go = prog(st, 4, 0, .5), e = prog(st, 4, .2, 1), pl = prog(st, 3, 0, .25) * (1 - prog(st, 4, 0, .3)) * one, off = sep ? push(mix(S.off, S.gone, go), sep) : [0, 0, 0], back = { f0: D, f1: D + PI, z0: 0, z1: H, off: [0, 0, 0] }, front = { ...back, f0: D + PI, f1: D + 2 * PI, off };
    fill(back, { op: one });
    quad(ends(D), pl);
    if (pl > 0) M.faces(v, k, back).filter(x => x.kind === 'face').forEach(x => g.poly(x.p, { fill: FIG, fop: 1, color: 'none' }));
    if (!sep) { fill(front); ink(whole, { dash: 1 }); if (pl > 0) ink(front, { mer: false }); axis([whole]); }
    else { ink(back, { op: one }); axis([back], TOP(k), -.65, one); if (go < 1) { fill(front); ink(front); } }
    if (e > 0) { // 切り口を取り出し、正面に向ける（平行移動と回転だけ）
      const w = M.cam(AZ * (1 - e), EL * (1 - e)), o = mix(M.flat(v, [0, 0, H / 2]), S.one, e), Q = (r, a, z) => { const p = M.flat(w, M.at(w, D * (1 - e) + a, r, z - H / 2)); return [p[0] + o[0], p[1] + o[1]]; };
      for (const a of [PI, 0]) g.poly(M.sheet(k).map(([r, z]) => Q(r, a, z)), { fill: FIG, fop: one, color: BLUE, w: 3.6, op: one });
      g.seg(Q(0, 0, -.35), Q(0, 0, H + .35), { color: C.ink, w: 1.8, dash: true, op: one });
      if (st === 4) { const x0 = q.gap, x1 = k === 'tri' ? 3 : x0 + 2, lab = (a, b, t, from, o) => g.side(a, b, t, { from, color: BLUE, bold: true, gap: 7, ...o });
        if (k === 'semi') { const r = pol(3, .7); g.seg(o, [o[0] + r[0], o[1] + r[1]], { color: BLUE, w: 2, dash: true }).pt(...o, { r: 3.5, color: BLUE }); lab(o, [o[0] + r[0], o[1] + r[1]], '3 cm', [o[0], o[1] + 3]); }
        else { for (const a of [0, PI]) lab(Q(x0, a, 0), Q(x1, a, 0), k === 'tri' ? '3 cm' : '2 cm', o); if (k === 'tri') name(Q(0, 0, 2), [1, 0], '6 cm', 1.75, { color: BLUE, bold: true }); else lab(Q(x1, 0, 0), Q(x1, 0, H), '6 cm', o); } }
    }
  }
  if (st <= 4) return;
  // ---- ② 軸に垂直な平面 ----
  const in5 = prog(st, 5, .15, .35), sw = 2 * PI * prog(st, 5, .42, 1), body = prog(st, 6, 0, .2), lift = prog(st, 6, .45, 1), gone = prog(st, 7, 0, .45), e = prog(st, 7, .15, 1), full = sw > 2 * PI - 1e-6;
  const arc = (Z, r, a, b, n = 72) => MA.range(0, n).map(i => Z(r, a + (b - a) * i / n)), at = (r, a) => P(r, a, c);
  const ring = (Z, a, o) => { const i = ri ? arc(Z, ri, 0, a).reverse() : a > 2 * PI - 1e-6 ? [] : [Z(0, 0)]; g.poly([...arc(Z, ro, 0, a), ...i], { fill: DISC, fop: o.fop, color: 'none' }); for (const r of ri ? [ro, ri] : [ro]) g.poly(arc(Z, r, 0, a), { close: false, color: RED, w: 3.6, op: o.op }); };
  /** 線分 PQ（はなれた長方形では QR）と点の名前 */
  const pq = (Z, a, lab, o = {}) => { if (ri) g.seg(Z(0, a), Z(ri, a), { color: RED, w: 1.8, dash: true, op: o.op }); g.seg(Z(ri, a), Z(ro, a), { color: RED, w: 5, op: o.op }); if (o.dot !== false) g.pt(...Z(0, a), { r: 4.5, color: RED }); if (!lab) return;
    const p = Z(0, a), u = Z(1, a), w = [u[0] - p[0], u[1] - p[1]]; name(p, [-1, -.25], 'P', .95, { color: RED, bold: true }); if (ri) name(Z(ri, a), [w[1] + .25, -w[0]], 'Q', .95, { color: RED, bold: true }); name(Z(ro, a), w, ri ? 'R' : 'Q', .95, { color: RED, bold: true }); };
  if (body < 1) { // 中がすけて見える立体の中で、図形をもう一度回す
    const o = in5 * (1 - body); g.b.push(`<g opacity="${MA.round(o, 3)}">`);
    fill(whole, { op: .3 }); ink(whole, { dash: 1, mer: false, op: .6 });
    const half = (z0, z1) => g.poly(M.sheet(k, z0, z1).map(([r, z]) => P(r, sw, z)), { fill: FIG, fop: .8, color: 'none' });
    half(0, c); if (sw > 0) ring(at, sw, { fop: .9 }); half(c, H); g.poly(M.sheet(k).map(([r, z]) => P(r, sw, z)), { color: BLUE, w: 3 }); pq(at, sw, st === 5); g.b.push('</g>');
    if (!body) { axis([whole]); if (st === 5) { span(); g.pt(...at(0, 0), { r: 4.5, color: RED }); } }
  }
  if (body > 0) {
    const low = { ...whole, z1: c }, up = { ...whole, z0: c, off: [0, 0, LIFT * lift + 14 * gone] }, pl = prog(st, 6, .2, .4) * (1 - gone), B = R + .35, W = R + .45, plane = [[B + .5, -W], [B - .5, W], [-B - .5, W], [-B + .5, -W]].map(([x, y]) => M.flat(v, [x, y, c]));
    if (gone > 0) ink({ ...whole, z0: c }, { by: [], mer: false, op: .4 * gone, skip: c });
    fill(low, { op: body, red: true });
    // 平面は、立体の切り口のまわりだけをぬる
    quad(plane, pl); if (pl > 0 || lift > 0) M.faces(v, k, low).filter(x => x.kind === 'top').forEach(x => g.poly(x.p, { fill: DISC, fop: 1, color: 'none' }));
    if (!lift) { fill(up, { op: body }); ink(whole, { dash: body, op: body }); if (pl > 0) ink({ ...up, z1: c + 1e-5 }, { by: [whole], red: true, mer: false, op: pl }); axis([whole]); }
    else { ink(low, { by: [low], dash: 1, red: true }); pq(at, 0, Number.isInteger(st), { dot: !M.hidden(v, k, gone < 1 ? [up] : [], [0, 0, c]) }); if (gone < 1) { fill(up); ink(up, { dash: 1 }); } axis(gone < 1 ? [low, up] : [low], TOP(k) + LIFT * lift * (1 - gone)); if (gone === 1) { span(st === 7 ? 'x' : ''); g.pt(...at(0, 0), { r: 4.5, color: RED }); } }
    if (e > 0) { // 切り口②を取り出し、真上から見た向きにする
      const w = M.cam(AZ * (1 - e), EL + (PI / 2 - EL) * e), o = mix(M.flat(v, [0, 0, c]), S.two, e), Z = (r, a) => { const p = M.flat(w, M.at(w, a, r, 0)); return [p[0] + o[0], p[1] + o[1]]; };
      ring(Z, 2 * PI, { fop: 1 }); pq(Z, 0, st === 7);
      if (st === 7 && (k !== 'semi' || s.x === 3)) { const t = `${num(ro)} cm`; if (ri) { g.seg(Z(0, 0), Z(ro, 2 * PI / 3), { color: RED, w: 2, dash: true }); g.side(Z(0, 0), Z(ro, 2 * PI / 3), t, { from: Z(3, 0), at: .68, color: RED, bold: true, gap: 6 }); name(Z(.5, 0), [0, 1], '1 cm', .75, { color: RED, bold: true }); } else if ((ro * g.kx) > 2.6 * f) name(Z(ro / 2, 0), [0, 1], t, .95, { color: RED, bold: true }); }
    }
  }
}
const two = s => { const k = s.f, x = s.x, [r] = M.radius(k, x); return k === 'far' ? { n: '円から小さい円をのぞいた形', a: '\\pi\\times3^2-\\pi\\times1^2', A: '8\\pi' } : k === 'semi' && x !== 3 ? { n: '円', less: true } : { n: '円', a: `\\pi\\times${num(r)}^2`, A: `${r === 1 ? '' : num(r ** 2, 4)}\\pi` }; };
MA.define({
  id: 'j1-revolution', subject: 'J1', unit: '空間図形',
  title: '回転体',
  lead: '平面の図形を軸のまわりに1回転させて立体をつくり、軸をふくむ平面と、軸に垂直な平面で切った切り口の形と面積を調べる。',
  problem: s => `${T[s.f].p}1回転させる。① $\\ell$ をふくむ、② ${s.f === 'tri' ? '$\\mathrm{P}$ で ' : ''}$\\ell$ に垂直な平面での切り口の形と面積${s.f === 'semi' ? '（②は最大のとき）' : ''}を求めなさい。`,
  vary: '①の平面の向き、②で切る点 $\\mathrm{P}$ の位置 $x$ cm（上から）',
  params: [
    { key: 'f', type: 'choice', pick: true, label: '図形', init: 'tri', options: [['rect', '長方形'], ['tri', '直角三角形'], ['semi', '半円'], ['far', 'はなれた長方形']] },
    { key: 'd', label: '平面の向き', name: '平面の向き', min: 0, max: 90, step: 5, init: 0, marks: [[0, '0°'], [45, '45°'], [90, '90°']], show: x => `${x}^\\circ`, when: s => s.st > 2 && s.st <= 4 },
    { key: 'x', label: '$x$', name: 'x', min: 1, max: 5, step: 1, init: 4, marks: [1, 3, 5], when: s => s.st > 4 },
    { key: 'st', type: 'step', init: 0, ms: n => [0, 3600, 3200, 3400, 3000, 4200, 3200, 3000][n], steps: s => { const k = s.f, x = s.x, far = k === 'far', r = num(M.radius(k, x)[0]), Q = far ? '\\mathrm{QR}' : '\\mathrm{PQ}'; return [
      '直線 $\\ell$ のまわりに1回転させると、どんな立体ができるか。',
      '半回転すると、もとの図形は $\\ell$ の反対側に来る。図形が通った所が、立体になる。',
      `さらに半回転すると、もとの位置にもどる。できた立体は<b>${T[k].name}</b>。`,
      '① $\\ell$ をふくむ平面で切り、手前をどける。切り口には、もとの図形が2つ見える。',
      `正面から見ると、$\\ell$ を対称の軸とする線対称な図形で、<b>${T[k].one}</b>。面積は、もとの図形の2つ分。`,
      `② $\\mathrm{P}$ の所で、$\\ell$ に垂直な線分 $${Q}$ を見る。1回転すると、$\\mathrm{P}$ を中心とする${far ? '大小2つの円の間をうめる' : '円をえがく'}。`,
      `$\\mathrm{P}$ を通り $\\ell$ に垂直な平面で切り、上をどける。切り口は、$${Q}$ が通った所と同じ。`,
      `真上から見る。${{ rect: '$\\mathrm{PQ}$ はいつも $2$ cm なので、$\\mathrm{P}$ がどこでも同じ大きさの円。', far: '半径 $3$ cm の円から、半径 $1$ cm の円をのぞいた形。$\\mathrm{P}$ がどこでも同じ。', tri: `$\\mathrm{P}$ は頂点から $6$ cm のうちの $${x}$ cm の所だから<br>半径は $\\mathrm{PQ}=3\\times\\dfrac{${x}}{6}=${r}$（cm）`, semi: x === 3 ? '$\\mathrm{P}$ が球の中心にあるとき、円は最も大きく、半径は $3$ cm。' : '$\\mathrm{PQ}$ は $3$ cm より短い。$\\mathrm{P}$ が球の中心に来ると、円は最も大きくなる。' }[k]}`
    ]; } }
  ],
  plots: [{ ratio: 1.29, view, draw, handles: s => s.st < 5 ? [] : [{ x: 0, y: (H - s.x) * CE, name: '点 P', move: (_, y) => ({ x: H - y / CE }) }] }],
  table: s => { if (s.st < 2) return null; const k = s.f, t = T[k], w = two(s), rows = [], tag = (c, x) => `<span style="color:${c}">${x}</span>`; // 字が右の欄からはみ出さないように、形と面積は別の行にする
    if (s.st < 4) rows.push(['できる立体', t.short || t.name]);
    else rows.push([tag(BLUE, '①の形'), tag(BLUE, t.one)], [tag(BLUE, '面積'), { calc: 'one', label: `$${t.a}$`, value: `$${t.A}$ cm²` }]);
    if (s.st >= 7) rows.push([tag(RED, '②の形'), tag(RED, w.n)], [tag(RED, '面積'), w.less ? '$9\\pi$ cm² より小さい' : { calc: 'two', label: `$${w.a}$`, value: `$${w.A}$ cm²` }]);
    return { rows }; },
  points: [
    '平面の図形を、直線 $\\ell$ のまわりに1回転させてできる立体を<b>回転体</b>、$\\ell$ を<b>回転の軸</b>という。',
    '軸をふくむ平面で切ると、どの向きでも同じ形。軸について<b>線対称</b>で、もとの図形の2つ分。',
    '軸に垂直な平面で切ると<b>円</b>。半径は、軸から図形のはしまでの長さ。',
    '図形が軸からはなれているときは、大きい円から小さい円をのぞいた形。'
  ],
  exercises: [
    { level: '基本', q: '縦 $5$ cm、横 $4$ cm の長方形を、縦の辺を軸として1回転させる。できる立体の名前をいいなさい。また、軸をふくむ平面で切った切り口の面積と、軸に垂直な平面で切った切り口の面積を求めなさい。', hint: '軸をふくむ平面では、長方形が2つならぶ。軸に垂直な平面では、横の辺が円の半径になる。',
      a: '<p>立体は円柱。</p><p>軸をふくむ平面：縦 $5$ cm、横 $8$ cm の長方形で $5\\times8=40$（cm²）</p><p>軸に垂直な平面：半径 $4$ cm の円で $\\pi\\times4^2=16\\pi$（cm²）</p>' },
    { level: '基本', q: '直角をはさむ2辺が $5$ cm と $12$ cm の直角三角形を、$12$ cm の辺を軸として1回転させる。軸をふくむ平面で切った切り口は、どんな三角形か。また、その面積を求めなさい。', hint: 'もとの三角形が、軸の両側に1つずつある。',
      a: '<p>底辺 $10$ cm、高さ $12$ cm の二等辺三角形。</p><p>面積は $\\dfrac12\\times10\\times12=60$（cm²）</p>' },
    { level: '標準', q: '高さが $6$ cm の円錐を、軸をふくむ平面で切ったら、切り口の面積が $30$ cm² になった。この円錐の底面の半径を求めなさい。', hint: '切り口の面積の半分が、回転させた直角三角形の面積。',
      a: '<p>回転させた直角三角形の面積は $\\dfrac{30}{2}=15$（cm²）</p><p>底面の半径を $x$ cm とすると $\\dfrac12\\times x\\times6=15$ だから $x=5$。答えは $5$ cm</p>' },
    { level: '標準', q: '上底 $2$ cm、下底 $4$ cm、高さ $3$ cm で、1つの辺が上底と下底に垂直な台形がある。この台形を、その垂直な辺を軸として1回転させる。軸をふくむ平面で切った切り口の面積と、軸に垂直な平面で切った切り口のうち最も大きいものの面積を求めなさい。', hint: '軸に垂直な平面で切ると、軸からの長さがいちばん長い所で円が最も大きい。',
      a: '<p>もとの台形の面積は $\\dfrac12\\times(2+4)\\times3=9$（cm²）。切り口は2つ分で $18$ cm²</p><p>最も大きい円は、半径が下底の $4$ cm のときで $\\pi\\times4^2=16\\pi$（cm²）</p>' },
    { level: '発展', q: '縦 $8$ cm、横 $3$ cm の長方形を、縦の辺に平行で、長方形から $2$ cm はなれた直線を軸として1回転させる。軸に垂直な平面で切った切り口の面積と、この立体の表面積を求めなさい。', hint: '外側の半径は $2+3=5$（cm）、内側の半径は $2$ cm。内側にも側面がある。',
      a: '<p>切り口は $\\pi\\times5^2-\\pi\\times2^2=21\\pi$（cm²）</p><p>外側の側面は $8\\times(2\\pi\\times5)=80\\pi$、内側の側面は $8\\times(2\\pi\\times2)=32\\pi$、上と下の面は $21\\pi\\times2=42\\pi$</p><p>表面積は $80\\pi+32\\pi+42\\pi=154\\pi$（cm²）</p>' }
  ],
  thumb: { f: 'tri', st: 1.45 }
});
})();
