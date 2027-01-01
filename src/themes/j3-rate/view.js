(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j3-rate'], { F, B, END } = M;
const COL = { fn: C.main, dx: C.gold, dy: C.min, sq: C.sub, rate: C.max };   // グラフ・球／x の増加量・時間／y の増加量・道のり／q²-p²（a 倍する前）／変化の割合・平均の速さ
const N = s => Math.ceil((s.st || 0) - 1e-6), rest = s => s.st >= N(s) - 1e-6, mix = (a, b, u) => a + (b - a) * u, ab = Math.abs, o2 = v => MA.round(v, 2);
const lin = (v, i, a = 0, b = 1) => clamp((v - i + 1 - a) / (b - a), 0, 1), val = v => num(v, 3), fr = v => MA.frac(v).replace('\\frac', '\\dfrac'), par = v => v < 0 ? `(${num(v)})` : num(v);
const c = (v, col) => `<span style="color:${col}">$${v}$</span>`, b = (t, col) => `<b style="color:${col}">${t}</b>`;
/** 段階の名前。a=½ のときだけ「半分にする」が入る */
const KIND = s => s.m === 'b' ? ['ask', 'roll', 'graph', 'tri', 'even'] : ['ask', 'unit', 'tri', 'sq', 'rect', ...(s.f === 'v' ? ['half'] : []), 'col', 'free'], kind = s => KIND(s)[N(s)];
/** p, q のスライダーの名前（式で範囲が変わるので、3組ある） */
const KEYS = { b: ['t1', 't2'], v: ['p4', 'q4'], u: ['p', 'q'], w: ['p', 'q'] }, keys = s => KEYS[s.m === 'b' ? 'b' : s.f], PQ = s => keys(s).map(k => s[k]);
const EQ = { u: 'y=x^2', v: 'y=\\dfrac12x^2', w: 'y=-x^2' }, SUM = { u: 'p+q', v: '\\dfrac12(p+q)', w: '-(p+q)' }, fig = t => t.replace('\\dfrac12', '\\frac{1}{2}');
const calc = (f, p, q) => ({ u: `${num(p)}+${par(q)}`, v: `\\dfrac12\\times(${num(p)}+${par(q)})`, w: `-(${num(p)}+${par(q)})` })[f];

/* ---------- 段階の説明 ---------- */
const STEPS = s => {
  if (s.m === 'b') { const [p, q] = PQ(s), d = M.y(B, q) - M.y(B, p); return [
    'ころがり始めてから $x$ 秒間に、球は $y$ m 進む。速さはずっと同じか。',
    `$1$ 秒ごとの位置をしるす。$1$ 秒間に進む道のりは $2,\\ 6,\\ 10,\\ 14$ m と長くなる。速さは一定ではない。`,
    '斜面にとった道のりを、立てて高さにする。<br>時刻ごとに右へとっていくと、$y=2x^2$ のグラフになる。',
    `平均の速さは $\\dfrac{\\text{進んだ道のり}}{\\text{進んだ時間}}$。<br>これは、グラフの $\\dfrac{y\\text{の増加量}}{x\\text{の増加量}}$ と同じ計算。`,
    `${b('橙の球', COL.rate)}は、同じ ${c(num(q - p), COL.dx)} 秒間に同じ ${c(num(d), COL.dy)} m を、一定の速さで進む。<br>この速さが${b('平均の速さ', COL.rate)}。`]; }
  const f = s.f, { a, p, q } = F[f], r = M.rate(a, p, q), dy = M.y(a, q) - M.y(a, p), n = q * q - p * p, [P, Q] = PQ(s), R = M.rate(a, P, Q), rise = MA.range(0, F[f].R - 1).map(x => val(M.y(a, x + 1) - M.y(a, x))).join(',\\ ');
  const T = {
    ask: '$x$ が $1$ ずつふえるとき、$y$ の増加量はいつも同じか。',
    unit: `はじめの三角形をずらしても、次の点に合わない。<br>$y$ の増加量は $${rise}$ と変わる。`,
    tri: `$x$ が $${p}$ から $${q}$ まで増加するとき。<br>三角形の横と縦をよせると、$y$ の増加量は ${c(val(dy), COL.dy)}`,
    sq: `${a < 0 ? `$-${q}^2$ は負の数なので、ますを $x$ 軸の下にかく。` : `$${q}^2$ は、$1$ 辺 $${q}$ の正方形のますの数。`}<br>$${p}^2$ の分をとると、残りは ${c(`${q}^2-${p}^2=${n}`, f === 'v' ? COL.sq : COL.dy)} ます。`,
    rect: '残りを $2$ つに切り、片方を回してつなぐ。<br>横が $q-p$、縦が $q+p$ の長方形になる。',
    half: `$y=\\dfrac12x^2$ だから、$y$ の増加量は $q^2-p^2$ の半分。<br>縦を半分にした ${c(val(dy), COL.dy)} ます。`,
    col: `$1$ 列ずつずらすと、直線 $\\mathrm{PQ}$ にそう。<br>$x$ が $1$ ふえるごとに、平均して ${c(`${SUM[f]}=${val(r)}`, COL.rate)} ずつふえる。`,
    free: P + Q === 0 ? `変化の割合は $${SUM[f]}$。$p$ と $q$ で変わり、一定ではない。<br>$p+q=0$ のときは、$\\mathrm{P}$ と $\\mathrm{Q}$ の高さが同じで、変化の割合は ${c('0', COL.rate)}` : `変化の割合は $${SUM[f]}$。$p$ と $q$ で変わり、一定ではない。<br>$p$ や $q$ を変えると、直線 $\\mathrm{PQ}$ の傾きが変わる。`
  };
  return KIND(s).map(k => T[k]);
};

/* ---------- 共通の部品 ---------- */
/** 持ち手の輪（半径18px）の外に文字を置くときの、点からの間（文字の大きさを1とする） */
const far = g => 19 / g.fs + .5;
const put = (g, x, y, t, dx, dy, o = {}) => g.text(x, y, t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
const PAD = 6, LEFT = 5.6, RIGHT = 1.9, TOP = 1.9, BOT = 2.2;   // 平均の速さの図の余白（文字の大きさが1）
const fsOf = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const view = (s, w, h) => {
  if (s.m === 'b') { const f = fsOf(w, h), kx = (w - 2 * PAD - (LEFT + RIGHT) * f) / END, ky = (h - 2 * PAD - (TOP + BOT) * f) / M.y(B, END); return { x: [-LEFT * f / kx, END + RIGHT * f / kx], y: [-BOT * f / ky, M.y(B, END) + TOP * f / ky], pad: [PAD, PAD, PAD, PAD] }; }
  const [y0, y1] = { u: [-1.05, 10.1], v: [-.95, 9.05], w: [-10.1, 1.25] }[s.f], H = (y1 - y0) / 2; const c = s.f === 'v' ? .5 : 0; return { x: [c - H, c + H], y: [y0, y1], equal: true, pad: [13, 13, 9, 9] };
};
const axes = (g, w = false) => {
  const X = g.X(0), Y = g.Y(0), T = g.pad[0], R = g.w - g.pad[1], q = 7 * g.u, r = v => MA.round(v, 1);
  g.seg([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.7 }).seg([0, g.y0], [0, g.y1], { color: C.ink, w: 1.7 });
  g.b.push(`<path d="M${r(R + 5)} ${r(Y)}l${r(-q * 1.5)} ${r(-q * .6)}v${r(q * 1.2)}zM${r(X)} ${r(T - 5)}l${r(-q * .6)} ${r(q * 1.5)}h${r(q * 1.2)}z" fill="${C.ink}"/>`);
  put(g, g.x1, 0, 'x', -.3, w ? .95 : .95); put(g, 0, g.y1, 'y', .85, .35);
};
/** 横の線分（金）と縦の線分（緑）。塗りは三角形 */
const tri = (g, T, { w = 4.6, fop = .16, op = 1 } = {}) => { const [P, K, Q] = T; if (fop > 0) g.poly(T, { color: 'none', fill: COL.fn, fop: o2(fop * op) }); g.seg(P, K, { color: COL.dx, w, op: o2(op) }); if (ab(Q[1] - K[1]) > 1e-9) g.seg(K, Q, { color: COL.dy, w, op: o2(op) }); };

/* ---------- 問い1：変化の割合 ---------- */
const drawR = (g, s) => {
  const { f } = s, { a, p: p0, q: q0, R } = F[f], n = N(s), k = kind(s), st = s.st, sg = Math.sign(a), Y = x => M.y(a, x), P = (i, x, y) => prog(st, n, i, x, y), at = (x, y) => lin(st, n, x, y);
  const area = ['sq', 'rect', 'half', 'col'].includes(k), H = M.rate(a, p0, q0), full = sg * (p0 + q0), D = k === 'free' ? PQ(s) : [p0, q0];
  g.grid({ step: 1 });
  if (area) cells(g, s, { a, f, p: p0, q: q0, k, n, sg, H, full });
  axes(g); const named = k !== 'ask' && k !== 'unit', zero = named && D.includes(0) && rest(s);
  if (!zero) put(g, 0, 0, 'O', -.65, sg * .8);
  /* 曲線 */
  const thin = k === 'sq' ? prog(st, n, 0, .3) : k === 'free' ? 1 - prog(st, n, 0, .3) : area ? 1 : 0;
  g.fn(Y, { color: COL.fn, w: mix(4, 2.6, thin), op: o2(1 - .55 * thin) });
  if (f === 'v') put(g, -3.05, 2, fig(EQ.v), -.3, 0, { anchor: 'r', color: COL.fn, bold: true }); else put(g, -2.8, sg * 7.9, EQ[f], -.5, 0, { anchor: 'r', color: COL.fn, bold: true });
  const dots = op => op > .02 && MA.range(-R, R).forEach(x => g.pt(x, Y(x), { color: COL.fn, r: 5.6 * op }));
  const tick = (x, t) => { g.seg([x, 5 * g.u / g.ky], [x, -5 * g.u / g.ky], { color: C.ink, w: 1.6 }); put(g, x, 0, t, x === 0 ? -.65 : 0, sg * .85, { size: 1.05 }); };
  /** 点 P, Q。名前は、のばした直線とグラフをさけて、P は左、Q は右（左半分では左）に置く */
  const k0 = k, ends = (p, q, nm = true) => { const k = Math.sign(MA.round(p + q, 6)), wide = k0 === 'free', near = x => wide && ab(Y(x)) * g.ky < 2.2 * g.fs, low = near(p), lowQ = near(q), dP = p >= 0 ? p === 0 && wide ? -1.7 : -.75 : (low ? [0, -.4, -.1] : [.5, .8, -.1])[k + 1], dQ = q < 0 ? lowQ ? 0 : .4 : q === 0 ? wide ? .55 : -.75 : lowQ && !k ? -.4 : [-.1, .8, .35][k + 1]; for (const [x, t, side, e] of [[p, 'P', -1, dP], [q, 'Q', ...(k > 0 && ab(Y(q) - Y(p)) < 1.2 ? [-.4, -1] : [q < 0 ? -1 : 1, dQ])]]) { g.pt(x, Y(x), { color: COL.fn, r: 7 }); const m = wide ? Math.max(1, far(g) / Math.hypot(.85 * side, e)) : 1; if (nm) put(g, x, Y(x), t, .85 * side * m, sg * e * m, { color: COL.fn, bold: true, size: .95 }); } };
  const chord = (p, q, o = {}) => { const m = M.rate(a, p, q), e = (q - p) * .12 + .35, d = e / Math.hypot(1, m); g.seg([p - d, Y(p) - d * m], [q + d, Y(q) + d * m], { color: COL.rate, w: 3.6, ...o }); };
  /** 横と縦の増加量の数。横の線分の、三角形の外側に置く */
  const nums = (p, q) => { const dy = Y(q) - Y(p), up = dy ? dy < 0 : a > 0, m = p < 0 && p + q > 0 ? (q - p) / 2 : (p + q) / 2, x = ab(m) < .3 ? m + (q - p > 2 ? 1 : .5) : m; put(g, x, Y(p), val(q - p), 0, up ? -.8 : .85, { color: COL.dx, bold: true, size: 1.1 }); const hi = q === 0 ? Math.max(ab(dy) / 2, 2 * g.fs / g.ky) : ab(dy) / 2; if (dy) put(g, q, Y(q) - Math.sign(dy) * hi, val(dy), .5, 0, { anchor: 'l', color: COL.dy, bold: true, size: 1.1 }); };

  if (k === 'ask') return dots(1);
  if (k === 'unit') { // はじめの三角形を次の点へずらすと、次の点にとどかない。たりない分だけ縦をのばす
    const t = at(0, .97) * R, i = Math.min(R - 1, Math.floor(t + 1e-9)), e = clamp((t - i) / .4, 0, 1), m = i ? e * e * (3 - 2 * e) : 1, z = clamp((t - i - .48) / .35, 0, 1), op = i ? 1 : e;
    const first = (x, y, v) => g.poly([[x, y], [x + 1, y], [x + 1, y + a]], { color: 'none', fill: COL.fn, fop: o2(.3 * v) });
    for (let j = 0; j <= i; j++) { const now = j === i, x = now ? j - 1 + m : j, y = now && j ? mix(Y(j - 1), Y(j), m) : Y(j), r = Y(j + 1) - Y(j), d = now ? mix(a, r, j ? z : 1) : r, v = now ? op : 1; tri(g, [[x, y], [x + 1, y], [x + 1, y + d]], { fop: .13, op: v }); first(x, y, v); if (!now || z === 1) put(g, j + 1, Y(j) + r / 2, val(r), .4, 0, { anchor: 'l', color: COL.dy, bold: true, size: ab(r) < .6 ? .85 : 1.05 }); }
    if (z === 1 && i === R - 1) put(g, R - .5, Y(R - 1), '1', 0, sg * .85, { color: COL.dx, bold: true, size: 1.05 }); return dots(1);
  }
  if (k === 'tri') { // p から q までの三角形の、横と縦をそれぞれ平行移動でよせる
    const o = 1 - prog(st, n, 0, .18), u = prog(st, n, .24, .5), v = prog(st, n, .52, .78), z = prog(st, n, .78, .9), T = M.tri(a, p0, q0), S = M.stairs(a, p0, q0, u, v);
    if (o > .02) for (let x = 0; x < p0; x++) tri(g, M.tri(a, x, x + 1), { op: o }); MA.range(p0, q0 - 1).forEach(x => g.poly(M.tri(a, x, x + 1), { color: 'none', fill: COL.fn, fop: .15 })); if (z > 0) g.poly(T, { color: 'none', fill: COL.fn, fop: o2(.15 * z) });
    S.forEach(q => g.seg(q.h[0], q.h[1], { color: COL.dx, w: 4.6 }).seg(q.v[0], q.v[1], { color: COL.dy, w: 4.6 })); if (z > 0) chord(p0, q0, { op: o2(z) }); dots(o);
    ends(p0, q0, z > .5); for (const [x, t] of [[p0, 'p'], [q0, 'q']]) { g.seg([x, 0], [x, Y(p0)], { color: C.gray, w: 1.6, dash: true }); tick(x, t); } if (z === 1) nums(p0, q0); return;
  }
  if (area) { const T = M.tri(a, p0, q0), o = k === 'sq' ? 1 - prog(st, n, 0, .25) : 0, dy = f !== 'v' && k === 'sq' ? 1 : k === 'rect' || f === 'v' && k === 'sq' ? 1 - prog(st, n, 0, .15) : 0;
    if (o > .02) { g.poly(T, { color: 'none', fill: COL.fn, fop: o2(.15 * o) }).seg(T[0], T[1], { color: COL.dx, w: 4.6, op: o2(o) }); chord(p0, q0, { op: o2(o) }); }
    if (dy > .02) { g.seg(T[1], T[2], { color: COL.dy, w: 4.6, op: o2(dy) }); if (dy === 1) put(g, q0, (T[1][1] + T[2][1]) / 2 + sg, val(T[2][1] - T[1][1]), .5, 0, { anchor: 'l', color: COL.dy, bold: true, size: 1.1 }); }
    if (k === 'col' && prog(st, n, .7, .95) > 0) chord(p0, q0, { op: o2(prog(st, n, .7, .95)) }); ends(p0, q0, k === 'col'); tick(p0, 'p'); tick(q0, 'q'); return;
  }
  const z = prog(st, n, .25, .95), p = mix(p0, D[0], z), q = mix(q0, D[1], z), T = M.tri(a, p, q);
  for (const x of [p, q]) g.seg([x, 0], [x, Y(x === p || Y(p) * sg < Y(q) * sg ? p : q)], { color: C.gray, w: 1.6, dash: true }); tri(g, T, { w: ab(T[2][1] - T[1][1]) < .05 ? 9 : 4.6 }); chord(p, q); ends(p, q); if (z === 1) nums(p, q); if (z === 1 || z === 0) { tick(p, 'p'); tick(q, 'q'); }
};
/** ますをかいた図形。at(u,v)：図形の中の位置 → 座標。横 w、縦 h の長方形 */
const block = (g, at, w, h, color, op = 1, line = true) => { if (op < .02) return; const P = (u, v) => at(u, v); g.poly([P(0, 0), P(w, 0), P(w, h), P(0, h)], { color: line ? color : 'none', w: 2.2, op: o2(op), fill: color, fop: .2 }); for (let i = 1; i < w; i++) g.seg(P(i, 0), P(i, h), { color, w: 1, op: o2(.5 * op) }); for (let i = 1; i < h; i++) g.seg(P(0, i), P(w, i), { color, w: 1, op: o2(.5 * op) }); };
/** 正方形 → p² をとった残り → 長方形 →（半分）→ 1列ずつずらす */
const cells = (g, s, { a, f, p, q, k, n, sg, H, full }) => {
  const st = s.st, half = f === 'v', col0 = half ? COL.sq : COL.dy, d = q - p, box = (x, y) => (u, v) => [x + u, sg * (y + v)], dash = (x, y, w, h, op) => op > .02 && g.poly([[x, sg * y], [x + w, sg * y], [x + w, sg * (y + h)], [x, sg * (y + h)]], { color: C.gray, w: 1.6, dash: true, op: o2(op) });
  const bar = (x, y0, y1, t, op = 1) => { if (op < .02) return; g.seg([x, y0], [x, y1], { color: COL.rate, w: 4.6, op: o2(op) }); if (op === 1) put(g, x, (y0 + y1) / 2, t, .45, 0, { anchor: 'l', color: COL.rate, bold: true, size: 1.05 }); }, base = op => { if (op > .02) g.seg([p, 0], [q, 0], { color: COL.dx, w: 5, op: o2(op) }); };
  const wide = op => { base(op); if (op === 1) put(g, (p + q) / 2, 0, 'q-p', 0, sg * .85, { color: COL.dx, bold: true, size: 1 }); };
  if (k === 'sq') { const on = prog(st, n, .2, .45), cut = prog(st, n, .6, .85); // 1辺 q の正方形を4つの部分でかき、p² の部分だけ消す
    block(g, box(p, 0), d, q, col0, on, false); block(g, box(0, p), p, d, col0, on, false); block(g, box(0, 0), p, p, col0, on * (1 - cut), false); if (cut > .02) g.rect(0, 0, p, sg * p, { color: 'none', fill: C.gray, fop: o2(.16 * cut) }); dash(0, 0, p, p, cut);
    if (on > .02) { const o = { color: col0, w: 2.6, op: o2(on) }; g.poly([[p, sg * 0], [q, 0], [q, sg * q], [0, sg * q], ...(cut < 1 ? [[0, 0]] : [[0, sg * p], [p, sg * p]])], o); } return; }
  if (k === 'rect') { const t = lin(st, n, .08, .74), z = prog(st, n, .75, .9), m = M.move(p, q, t); if (z < 1) g.rect(0, 0, p, sg * p, { color: 'none', fill: C.gray, fop: o2(.16 * (1 - z)) }); dash(0, p, p, d, Math.min(1, t * 4)); block(g, box(p, 0), d, q, col0); block(g, (u, v) => { const [x, y] = m(u - p / 2, v - d / 2); return [x, sg * y]; }, p, d, col0);
    wide(z); bar(q, 0, sg * q, 'q', z); bar(q, sg * q, sg * (q + p), 'p', z); if (z > 0) g.seg([q - 5 * g.u / g.kx, sg * q], [q + 5 * g.u / g.kx, sg * q], { color: COL.rate, w: 2, op: o2(z) }); return; }
  if (k === 'half') { const o = 1 - prog(st, n, .3, .7), z = prog(st, n, .75, .95), h = full / 2; block(g, box(p, h), d, h, col0, o); if (o < 1) dash(p, h, d, h, 1 - o); block(g, box(p, 0), d, h, prog(st, n, .3, .5) < 1 ? col0 : COL.dy); wide(1); bar(q, 0, sg * full, 'q+p', prog(st, n, 0, .1) * (o < 1 ? 0 : 1)); bar(q, 0, H, fig(SUM[f]), z); return; }
  /* col */
  const e = 1 - prog(st, n, 0, .12), z = prog(st, n, .75, .95); if (e > .02) { base(e); g.seg([q, 0], [q, H], { color: COL.rate, w: 4.6, op: o2(e) }); }
  for (let i = 0; i < d; i++) { const t = prog(st, n, .15 + .28 * (d - 1 - i), .4 + .28 * (d - 1 - i)), [x, y] = M.col(a, p, q, i, t); block(g, (u, v) => [x + u, y + sg * v], 1, ab(H), COL.dy); if (t === 1 && z > 0) { g.seg([x, y], [x + 1, y], { color: COL.dx, w: 4.6, op: o2(z) }).seg([x + 1, y], [x + 1, y + H], { color: COL.rate, w: 4.6, op: o2(z) }); if (z === 1) { put(g, x + 1, y + H / 2, fig(SUM[f]), .45, 0, { anchor: 'l', color: COL.rate, bold: true, size: 1.05 }); put(g, x + .5, y, '1', 0, sg * .8, { color: COL.dx, bold: true, size: 1.05 }); } } }
};

/* ---------- 問い2：平均の速さ ---------- */
/** 斜面の置き方。家の図のように、形を変えずに回して立てる。at(進んだ道のり, 斜面からのはなれ) → 座標 */
const slope = (g, s) => {
  const f = g.fs, D = M.y(B, END), L1 = D * g.ky, L0 = Math.min(.9 * g.w, 1.45 * g.h), zoom = mix(L0 / D, g.ky, prog(s.st, 2, .05, .3)), u = prog(s.st, 2, .22, .6), a0 = -Math.PI / 7, th = a0 + (Math.PI / 2 - a0) * u, cx = Math.cos(th), sx = Math.sin(th), L = D * zoom, x0 = (g.w - L0 * Math.cos(a0)) / 2, y0 = (g.h + L0 * Math.sin(a0)) / 2 - .3 * f, k = prog(s.st, 2, .05, .6), bx = mix(x0, PAD + 2.4 * f, k), by = mix(y0, g.Y(0), k);
  return { f, L, px: (d, o = 0) => [bx + d * zoom * cx - o * f * sx, by - d * zoom * sx - o * f * cx], at(d, o) { const [x, y] = this.px(d, o); return [g.ux(x), g.uy(y)]; } };
};
const ROLL = .46;   // 球の半径（文字の大きさが1）
const drawB = (g, s) => {
  const n = N(s), k = kind(s), st = s.st, R = slope(g, s), f = g.fs, Y = x => M.y(B, x), D = Y(END), at = (d, o) => R.at(d, o), [p, q] = PQ(s);
  const ball = (d, o = {}, side = 1) => { const [x, y] = at(d, side * (ROLL + .1)); g.pt(x, y, { color: COL.fn, r: ROLL * f / g.u, ...o }); };
  const ground = n < 2 ? 1 : n === 2 ? 1 - prog(st, 2, 0, .08) : 0;
  if (ground > .02) { const a = at(0), e = at(D), h = 1.7 * f / g.ky; g.poly([a, e, [e[0], e[1] - h], [a[0], e[1] - h]], { color: 'none', fill: '#dfe6ef', fop: o2(ground) }); }
  const road = () => g.seg(at(0), at(D), { color: '#64748b', w: 3.4 });
  const along = (d0, d1, o = {}) => g.seg(at(d0), at(d1), { color: COL.dy, w: 6, ...o }), on = (d, o, t, e = {}) => { const [x, y] = at(d, o); g.text(x, y, t, { fixed: true, ...e }); };
  if (k === 'ask') { road(); const d = Y(2.6); along(0, d); ball(0, { open: true }); ball(d); on(d, 1.95, 'x 秒後', {}); on(d / 2, -1.15, 'y ｍ', { color: COL.dy, bold: true, size: 1.1 }); return; }
  if (k === 'roll') { const t = lin(st, 1, .03, .97) * END; road(); // 1秒ごとの位置を残しながら、ころがる
    for (let i = 0; i < END; i++) { const e = Math.min(t, i + 1); if (e > i) along(Y(i), Y(e)); if (t >= i + 1 - 1e-6) on((Y(i) + Y(i + 1)) / 2, -1, num(Y(i + 1) - Y(i)), { color: COL.dy, bold: true, size: 1.1 }); }
    for (let i = 0; i <= Math.floor(t + 1e-6); i++) { g.seg(at(Y(i), -.3), at(Y(i), .3), { color: C.ink, w: 2 }); ball(Y(i), { open: t > i + 1e-6 || i < END }); on(Y(i), 1.75, i === END ? '4 秒後' : num(i), { size: .95 }); } ball(Y(t)); return; }

  /* グラフ */
  const gr = k === 'graph' ? prog(st, 2, .6, .7) : 1, go = k === 'graph' ? prog(st, 2, .7, .86) : 1, cv = k === 'graph' ? lin(st, 2, .87, .99) : 1;
  const ax = (o = 1) => { const A = { color: C.ink, w: 1.8, head: 6, op: o2(o) }; g.arrow([0, 0], [END + 1.2 * f / g.kx, 0], A).arrow([0, 0], [0, D + 1.6 * f / g.ky], A); if (o === 1) { put(g, END + 1.2 * f / g.kx, 0, 'x（秒）', .2, 1.95, { anchor: 'r', size: .92 }); put(g, 0, D + 1.3 * f / g.ky, 'y（ｍ）', .55, 0, { anchor: 'l', size: .92 }); put(g, 0, 0, 'O', -.6, .7); } };
  if (gr > 0) ax(gr); const tick = (x, t = num(x), e = {}) => { g.seg([x, 4 * g.u / g.ky], [x, -4 * g.u / g.ky], { color: C.ink, w: 1.6 }); if (x) put(g, x, 0, t, 0, .85, e); };
  const tie = (x, d, color = C.gray, side = 0) => { const [X] = at(d); g.seg([X, d], [x, d], { color, w: 1.6, dash: true }); };
  const curve = e => e > 0 && g.fn(Y, { from: 0, to: END * e, color: COL.fn, w: 4 });
  if (k === 'graph') { if (ground > .02) for (let i = 0; i < END; i++) along(Y(i), Y(i + 1), { op: o2(ground) }); road(); if (gr === 1) MA.range(1, END).forEach(x => { tick(x); tie(x * go, Y(x)); }); curve(cv); MA.range(0, END).forEach(x => { ball(Y(x), { open: true }); if (gr === 1) g.pt(x * go, Y(x), { color: COL.fn, r: 6 }); }); if (cv === 1) put(g, 3.5, Y(3.5), 'y=2x^2', -.7, -.3, { anchor: 'r', color: COL.fn, bold: true }); return; }
  const T = M.tri(B, p, q), e = k === 'tri' ? prog(st, 3, .1, .45) : 1, v = k === 'tri' ? prog(st, 3, .5, .9) : 1, t = k === 'even' ? mix(p, q, lin(st, 4, .25, .97)) : q, r = M.rate(B, p, q), line = x => Y(p) + r * (x - p), dy = Y(q) - Y(p);
  road(); along(Y(p), Y(p) + dy * v); tie(p, Y(p)); tie(q, Y(q)); if (p) g.seg([p, 0], [p, Y(p)], { color: C.gray, w: 1.6, dash: true }); g.seg([q, 0], [q, Y(p)], { color: C.gray, w: 1.6, dash: true });
  if (v === 1) g.poly(T, { color: 'none', fill: COL.fn, fop: .14 }); curve(1); g.seg(T[0], [mix(p, q, e), Y(p)], { color: COL.dx, w: 4.6 }); if (v > 0) g.seg(T[1], [q, Y(p) + dy * v], { color: COL.dy, w: 4.6 });
  tick(p); tick(q); if (e === 1) put(g, (p + q) / 2, Y(p), num(q - p), 0, p ? -.75 : .85, { color: COL.dx, bold: true, size: 1.1 }); if (v === 1) put(g, q, (Y(p) + Y(q)) / 2, num(dy), .45, .2, { anchor: 'l', color: COL.dy, bold: true, size: 1.1 });
  g.pt(p, Y(p), { color: COL.fn, r: 7 }).pt(q, Y(q), { color: COL.fn, r: 7 });
  if (k === 'tri') { ball(Y(p), { open: true }); ball(Y(q)); return; }
  /* 同じ時間に同じ道のりを、一定の速さで進む球をならべる */
  g.seg([p, Y(p)], [t, line(t)], { color: COL.rate, w: 4 });
  for (let x = p; x <= t + 1e-6; x++) { ball(Y(x), { open: true }); ball(line(x), { open: true, color: COL.rate }, -1); }
  ball(Y(t)); ball(line(t), { color: COL.rate }, -1); if (t < q) g.pt(t, line(t), { color: COL.rate, r: 6.5 }).pt(t, Y(t), { color: COL.fn, r: 6.5 });
};

const draw = (g, s) => (s.m === 'b' ? drawB : drawR)(g, s);
const handles = s => { const k = kind(s), a = s.m === 'b' ? B : F[s.f].a; if (!rest(s) || !(k === 'free' || s.m === 'b' && N(s) >= 3)) return []; return keys(s).map((key, i) => ({ x: s[key], y: M.y(a, s[key]), name: i ? '測り終わりの点' : '測り始めの点', move: x => ({ [key]: x }) })); };

/* ---------- 表：割り算は、ボタンを押して計算する ---------- */
const table = (s, on) => {
  const k = kind(s), two = on('c1') && on('c2');
  if (s.m === 'b') { if (N(s) < 3) return null; const [p, q] = PQ(s), d = M.y(B, q) - M.y(B, p), r = num(M.rate(B, p, q)); return { rows: [['進んだ時間', `${c(num(q - p), COL.dx)} 秒`], ['進んだ道のり', `${c(num(d), COL.dy)} m`], ['平均の速さ', { calc: 'c1', label: `$\\dfrac{${num(d)}}{${num(q - p)}}$`, value: `毎秒 $${r}$ m` }], ['$2\\times$（時刻の和）', { calc: 'c2', label: `$2\\times(${p}+${q})$`, value: `$${r}$` }]], note: two ? '平均の速さは、$y=2x^2$ の変化の割合と等しい。' : '' }; }
  if (k === 'ask' || k === 'unit') { const { a, R } = F[s.f], xs = MA.range(-R, R); return { head: ['$x$', ...xs.map(x => `$${x}$`)], rows: [['$y$', ...xs.map(x => c(val(M.y(a, x)), COL.fn))]] }; }
  const { a, p: p0, q: q0 } = F[s.f], [p, q] = k === 'free' ? PQ(s) : [p0, q0], d = M.y(a, q) - M.y(a, p), r = fr(M.rate(a, p, q));
  return { rows: [['$x$ の増加量', c(num(q - p), COL.dx)], ['$y$ の増加量', c(val(d), COL.dy)], ['変化の割合', { calc: 'c1', label: `$\\dfrac{${val(d)}}{${num(q - p)}}$`, value: `$${r}$` }], ...(k === 'free' ? [[`$${SUM[s.f]}$`, { calc: 'c2', label: `$${calc(s.f, p, q)}$`, value: `$${r}$` }]] : [])], note: k === 'free' && two ? `どちらも $${r}$` : '' };
};

MA.define({
  id: 'j3-rate', subject: 'J3', unit: '関数 y=ax²',
  title: 'y=ax² の変化の割合と平均の速さ',
  lead: '測る場所で変化の割合が変わることを、並べた三角形で見る。正方形のますを移して、変化の割合が a(p+q) になる理由をたしかめる。',
  problem: s => s.m === 'b' ? `球が斜面をころがり始めてから $x$ 秒間に進む道のりを $y$ m とすると、$y=2x^2$ の関係がある。$${s.t1}$ 秒後から $${s.t2}$ 秒後までの平均の速さを求めなさい。` : `関数 $${EQ[s.f]}$ で、$x$ の値が $p$ から $q$ まで増加するときの変化の割合は、いつも同じといえるか。また、$p$ と $q$ を使って表しなさい。`,
  vary: s => s.m === 'b' ? '測り始めと測り終わりの時刻を $0$ 秒後から $4$ 秒後まで（$4$ 段階目から）' : `$p$（測り始め）と $q$（測り終わり）を $-${F[s.f].R}$ から $${F[s.f].R}$ まで（最後の段階）`,
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'r', options: [['r', '変化の割合'], ['b', '平均の速さ']] },
    { key: 'f', type: 'choice', label: '式', init: 'u', options: Object.keys(F).map(k => [k, `$${EQ[k]}$`]), when: s => s.m === 'r' },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => ({ ask: 0, unit: s.f === 'v' ? 5600 : 4600, tri: s.m === 'b' ? 2600 : 3800, sq: 3200, rect: 3600, half: 2400, col: 3800, free: 1800, roll: 4200, graph: 5200, even: 4200 })[KIND(s)[n]], steps: STEPS },
    ...[['p', 'q', 3, -1, 2, 'u'], ['p4', 'q4', 4, -3, 1, 'v'], ['t1', 't2', 4, 1, 3, 'b']].flatMap(([p, q, R, i, j, g]) => { const t = g === 'b', lo = t ? 0 : -R, when = s => keys(s)[0] === p && (t ? N(s) >= 3 : kind(s) === 'free'), marks = t ? MA.range(0, R) : [-R, 0, R], e = { step: 1, show: v => num(v), when };
      return [{ key: p, label: t ? '測り始め（秒後）' : '$p$', name: t ? '測り始め' : 'p', min: lo, max: R - 1, init: i, marks: marks.filter(v => v < R), ...e }, { key: q, label: t ? '測り終わり（秒後）' : '$q$', name: t ? '測り終わり' : 'q', min: lo + 1, max: R, init: j, marks: marks.filter(v => v > lo), ...e }]; })
  ],
  /** いつも p<q にする。p を q まで動かしたら q を、q を p まで動かしたら p を、1だけ先へ押す。at は直前の p, q */
  normalize: s => { const o = {}, at = { ...s.at }; for (const [p, q] of [KEYS.u, KEYS.v, KEYS.b]) { if (s[p] >= s[q]) { if (at[p] === s[p]) o[p] = s[q] - 1; else o[q] = s[p] + 1; } at[p] = o[p] ?? s[p]; at[q] = o[q] ?? s[q]; } return { ...o, at }; },
  plots: [{ ratio: 1, view, draw, handles }],
  table,
  points: [
    '関数 $y=ax^2$ の変化の割合は、一定ではない。',
    '$x$ の値が $p$ から $q$ まで増加するときの変化の割合は $a(p+q)$',
    '変化の割合は、グラフ上の $2$ 点を通る直線の傾き。',
    '道のりが $y=ax^2$ で表されるとき、平均の速さは変化の割合と同じ計算で求められる。'
  ],
  thumb: { m: 'r', f: 'u', st: 1 },
  exercises: [
    { level: '基本', q: '関数 $y=3x^2$ で、$x$ の値が $1$ から $4$ まで増加するとき、次の値を求めなさい。<br>(1) $y$ の増加量　(2) 変化の割合', hint: '$x=1$ のときと $x=4$ のときの $y$ の値をくらべる。',
      a: '(1) $x=1$ のとき $y=3$、$x=4$ のとき $y=48$。$y$ の増加量は $48-3=45$<br>(2) $x$ の増加量は $3$ だから $\\dfrac{45}{3}=15$。$3\\times(1+4)=15$ とも一致する。' },
    { level: '基本', q: '関数 $y=-\\dfrac12x^2$ で、$x$ の値が $-6$ から $-2$ まで増加するときの変化の割合を求めなさい。', hint: '$y$ の値はふえるか、へるか。グラフの左側で考える。',
      a: '$x=-6$ のとき $y=-18$、$x=-2$ のとき $y=-2$<br>$\\dfrac{-2-(-18)}{-2-(-6)}=\\dfrac{16}{4}=4$<br>$-\\dfrac12\\times(-6-2)=4$ とも一致する。' },
    { level: '標準', q: '関数 $y=ax^2$ で、$x$ の値が $2$ から $6$ まで増加するときの変化の割合が、一次関数 $y=-4x+7$ の変化の割合と等しい。$a$ の値を求めなさい。', hint: '一次関数の変化の割合は、どこでも $x$ の係数と同じ。',
      a: '一次関数 $y=-4x+7$ の変化の割合は $-4$<br>$y=ax^2$ の方は $a\\times(2+6)=8a$<br>$8a=-4$ から $a=-\\dfrac12$' },
    { level: '標準', q: '球が斜面をころがり始めてから $x$ 秒間に進む道のりを $y$ m とすると、$y=3x^2$ の関係があった。<br>(1) $2$ 秒後から $5$ 秒後までの平均の速さを求めなさい。<br>(2) $t$ 秒後から $(t+1)$ 秒後までの平均の速さが毎秒 $27$ m になるとき、$t$ の値を求めなさい。', hint: '平均の速さは、$y=3x^2$ の変化の割合と同じ計算。(2) は $p=t$、$q=t+1$ とする。',
      a: '(1) 進んだ道のりは $75-12=63$ m、進んだ時間は $3$ 秒だから $\\dfrac{63}{3}=21$　毎秒 $21$ m<br>(2) $3\\{t+(t+1)\\}=27$ から $2t+1=9$、$t=4$' },
    { level: '発展', q: '関数 $y=\\dfrac12x^2$ のグラフ上に $2$ 点 $\\mathrm{A}$、$\\mathrm{B}$ がある。$\\mathrm{A}$ の $x$ 座標は $-4$ で、直線 $\\mathrm{AB}$ の傾きは $1$ である。<br>(1) 点 $\\mathrm{B}$ の座標を求めなさい。<br>(2) 直線 $\\mathrm{AB}$ の式を求めなさい。', hint: '直線 $\\mathrm{AB}$ の傾きは、$x$ の値が $\\mathrm{A}$ から $\\mathrm{B}$ まで増加するときの変化の割合。',
      a: '(1) $\\mathrm{B}$ の $x$ 座標を $t$ とすると $\\dfrac12(-4+t)=1$ から $t=6$。$y=\\dfrac12\\times6^2=18$ だから $\\mathrm{B}(6,\\ 18)$<br>(2) $y=x+b$ が点 $\\mathrm{A}(-4,\\ 8)$ を通るから $b=12$。$y=x+12$' }
  ]
});
})();
