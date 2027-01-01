(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j2-linear-function'], { F, L, X0, X1, P0, H0 } = M;
const COL = { fn: C.main, base: '#8fa9ee', dx: C.gold, dy: C.min, b: C.sub, hit: C.max };   // グラフ／y=ax のグラフ／x の増加量／y の増加量／切片／方眼の角を通る点
const N = s => Math.ceil((s.st || 0) - 1e-6), rest = s => s.st >= N(s) - 1e-6, mix = (a, b, u) => a + (b - a) * u, ab = Math.abs;
const fr = v => MA.frac(v).replace('\\frac', '\\dfrac'), eq = (a, b) => `y=${MA.poly([a, b], 'x', fr)}`, fig = t => t.replace('\\dfrac', '\\frac'), sg = v => v < 0 ? `-${fr(-v)}` : `+${fr(v)}`;
const INC = '\\dfrac{y\\text{の増加量}}{x\\text{の増加量}}', c = (v, col) => `<span style="color:${col}">$${v}$</span>`;
/** 今の直線。問いごとに、選んだ式か、スライダーの a, b */
const cur = s => s.q === 'r' ? F[s.f] : s.q === 'e' ? L[s.k] : { a: s.a, b: s.b };
const ud = v => v < 0 ? '下へ' : '上へ';

const STEPS = s => { const o = cur(s), { a, b } = o, A = fr(ab(a));
  if (s.q === 'r') { const ax = MA.poly([a, 0], 'x', fr), f = a > 0 ? ['ふえ', 'ふえる'] : ['へり', 'へる']; return [
    '測る場所や $x$ の増加量を変えると、変化の割合は変わるか。',
    `$x$ が $1$ ふえると、$${ax}$ は $${A}$ ${f[0]}、$${sg(b)}$ は変わらない。<br>だから $y$ は、どこでも $${A}$ ${f[1]}。`,
    '同じ三角形が同じ向きに並ぶので、折れ目ができない。<br>点は一直線に並び、グラフは直線になる。',
    `$x$ の増加量が $3$ のとき。三角形 $3$ つ分の横と縦を、それぞれよせると、$y$ の増加量も $3$ つ分になる。`,
    '測り始めを変えても、三角形 $3$ つ分であることは同じ。',
    `$${ax}$ の増加量は、いつも $x$ の増加量の $${fr(a)}$ 倍。<br>変化の割合は $${fr(a)}$ で一定。これがグラフの<b>傾き</b>。`]; }
  if (s.q === 'g') { const [m, r] = M.go(a), ax = `$${eq(a, 0)}$`; return [
    `$${eq(a, b)}$ のグラフは、${ax} のグラフとどこが同じで、どこがちがうか。`,
    b ? `同じ $x$ で比べると、$${eq(a, b)}$ の $y$ の値は、${ax} の値より、いつも $${ab(b)}$ だけ${b > 0 ? '大きい' : '小さい'}。` : '$b=0$ のときは、同じ $x$ に対する $y$ の値が等しい。$2$ つの式は同じになる。',
    b ? `どの点も${b > 0 ? '上' : '下'}へ $${ab(b)}$ 動く。グラフは、${ax} のグラフを<b>平行移動</b>した直線になる。` : `$b=0$ のときは動かない。${ax} のグラフそのもの。`,
    `$x=0$ のとき $y=${b}$。点 $(0,\\ ${b})$ で $y$ 軸と交わる。<br>この $b$ の値 $${b}$ を<b>切片</b>という。`,
    a ? `まず、切片の点をとる。<br>傾きが $${fr(a)}$ だから、右へ $${m}$、${ud(r)} $${ab(r)}$ 進んだ点もとる。` : `まず、切片の点をとる。<br>$a=0$ だから、右へ進んでも $y$ の値は変わらない。`,
    a ? `$2$ 点を通る直線をひく。$a$ を変えると傾きが、$b$ を変えると $y$ 軸と交わる位置が変わる。` : '$2$ 点を通る直線をひく。$a=0$ のときは、$x$ 軸に平行な直線になる。']; }
  const w = s.w, r = MA.round(a * w), ok = M.whole(a * w); return [
    '$y=ax+b$ の $a$ と $b$ の値は、グラフのどこから読みとれるか。',
    `まず、$y$ 軸と交わる点を見る。切片は $${b}$。これが $b$ の値になる。`,
    '切片の点から右へ進み、グラフが<b>方眼の角</b>を通る所をさがす。',
    ok ? `右へ $${w}$、${ud(r)} $${ab(r)}$ 進むから、傾きは $${M.go(a)[0] === w ? '' : `\\dfrac{${r}}{${w}}=`}${fr(a)}$。<br>直線の式は $${eq(a, b)}$` : `右へ $${w}$ の所は、方眼の角を通らないので、$y$ の増加量が読みとれない。ほかの所をさがす。`]; };

/* ---------- 部品 ---------- */
const view = s => { const [cx, cy, h] = s.q === 'r' ? s.f === 'v' ? [1, 1.4, 4.7] : [.7, 1, 6.9] : [0, 0, 6.9]; return { x: [cx - h, cx + h], y: [cy - h, cy + h], equal: true, pad: [13, 13, 9, 9] }; };
const put = (g, x, y, t, dx, dy, o = {}) => g.text(x, y, t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
/** 方眼と軸（中1のグラフと同じ形）。O は、直線が通らない側に置く */
const paper = (g, s, o) => {
  const X = g.X(0), Y = g.Y(0), T = g.pad[0], R = g.w - g.pad[1], q = 7 * g.u, r = v => MA.round(v, 1), up = o.b < 0, lf = (o.a > 0) === up;
  g.grid({ step: 1 }).seg([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.7 }).seg([0, g.y0], [0, g.y1], { color: C.ink, w: 1.7 });
  g.b.push(`<path d="M${r(R + 5)} ${r(Y)}l${r(-q * 1.5)} ${r(-q * .6)}v${r(q * 1.2)}zM${r(X)} ${r(T - 5)}l${r(-q * .6)} ${r(q * 1.5)}h${r(q * 1.2)}z" fill="${C.ink}"/>`);
  put(g, g.x1, 0, 'x', -.3, .95); put(g, 0, g.y1, 'y', s.q !== 'g' && o.a > 0 ? -.85 : .85, .35);
  const sd = o.a > 0 ? up ? [-.65, -.75] : [.7, .8] : up ? [.7, -.75] : [-.65, .8]; if (s.q !== 'g' || N(s) < 3 || o.b) put(g, 0, 0, 'O', sd[0], sd[1]); // 切片の点が原点に重なるときは、切片の文字だけを出す
  const t = { size: .85, color: '#475569' };
  if (s.q === 'g' && N(s) < 3) return; // 値を読まない段階では、目もりの数字を出さない
  for (const v of [-5, 5]) {
    if (v > g.x0 + .4 && v < g.x1 - .8) { const e = M.y(o, v), d = e > -1.5 && e < .2 ? -.8 : .85; g.seg([v, 5 * g.u / g.ky], [v, -5 * g.u / g.ky], { color: C.ink, w: 1.5 }); put(g, v, 0, num(v), 0, d, t); }
    if (s.q !== 'r' && v > g.y0 + .4 && v < g.y1 - .8) { const e = o.a ? (v - o.b) / o.a : 9, rt = e > -1.3 && e < .15; g.seg([5 * g.u / g.kx, v], [-5 * g.u / g.kx, v], { color: C.ink, w: 1.5 }); put(g, 0, v, num(v), rt ? .45 : -.45, 0, { ...t, anchor: rt ? 'l' : 'r' }); }
  }
};
const line = (g, o, st) => g.seg([g.x0 - 1, M.y(o, g.x0 - 1)], [g.x1 + 1, M.y(o, g.x1 + 1)], { w: 4, color: COL.fn, ...st });
/** 直線の名前。end: 右の端(1)か左の端(-1)、up: 直線の上の側か。枠の中で、端に近い所に置く */
const name = (g, o, t, end, up, color = COL.fn) => {
  const W = (/frac/.test(t) ? 4.4 : .58 * t.length) * g.fs / g.kx, e = (/frac/.test(t) ? 2 : 1.5) * g.fs / g.ky, mg = W * (.55 + (o.a && (up === o.a > 0 ? -1 : 1) === end ? .6 * Math.min(1, ab(o.a)) : 0)), lim = end > 0 ? g.x1 - mg : g.x0 + mg, ys = o.a ? [(g.y0 + e - o.b) / o.a, (g.y1 - e - o.b) / o.a].sort((p, q) => p - q) : [-99, 99], x = end > 0 ? Math.min(lim, ys[1]) : Math.max(lim, ys[0]);
  g.side([x - 1, M.y(o, x - 1)], [x + 1, M.y(o, x + 1)], t, { from: [x, M.y(o, x) + (up ? -1 : 1)], gap: (/frac/.test(t) ? 12 : 8) * g.u, color, bold: true, size: 1.05 });
};
/** 持ち手の輪（半径18px）の外に文字を置くための部品。inkW：数字の幅、off：輪の中心から縦に dy はなれた文字の、横の間 */
const inkW = (g, t, z) => [...t].reduce((u, c) => u + (c === '.' ? .25 : c === '-' ? .56 : .5), 0) * g.fs * z, off = (g, dy, z = 1) => Math.sqrt(Math.max(0, 20 ** 2 - Math.max(0, ab(dy) - .34 * z * g.fs) ** 2));
/** 増加量の数字。横：線分のまん中（短いときは、持ち手から少し右）。x 軸がすぐ近くなら、線分と軸のまん中。縦：線分の右 */
const incs = (g, P, K, Q, [tx, ty, flat], z, dn) => {
  if (tx) { const near = P[1] * g.ky * (dn ? -1 : 1), h = near > 0 && near < 1.75 * z * g.fs ? Math.max(.62 * z * g.fs, near / 2) : (dn ? .8 : .86) * z * g.fs, L = (K[0] - P[0]) * g.kx, x = Math.min(Math.max(L / 2, off(g, h, z) + inkW(g, tx, z) / 2), Math.max(L, L / 2)); g.text(P[0], P[1], tx, { fixed: true, dx: flat ? L / 2 : x, dy: flat ? -19 - .4 * g.fs : dn ? -h : h, color: COL.dx, bold: true, size: z }); }
  if (ty) g.text(K[0], (K[1] + Q[1]) / 2, ty, { fixed: true, anchor: 'l', dx: Math.max(.45 * z * g.fs, off(g, (Q[1] - K[1]) * g.ky / 2, z)), color: COL.dy, bold: true, size: z });
};
/** 三角形。横は x の増加量、縦は y の増加量。lab: [横の文字, 縦の文字] */
const tri = (g, T, lab, { w = 4.6, fop = .18, dash, op } = {}) => {
  const [P, K, Q] = T, dn = Q[1] < P[1]; g.poly(T, { color: 'none', fill: COL.fn, fop });
  g.seg(P, K, { color: COL.dx, w, ...(op === undefined ? {} : { op }) }); if (ab(Q[1] - K[1]) > 1e-9) g.seg(K, Q, { color: COL.dy, w, ...(dash ? { dash } : {}), ...(op === undefined ? {} : { op }) });
  if (lab) incs(g, P, K, Q, lab, 1, dn);
};
const val = v => num(v, 3);

/* ---------- 問い1：変化の割合 ---------- */
const drawR = (g, s, o) => {
  const n = N(s), st = s.st, xs = MA.range(X0, X1), m = X1 - X0, dots = (r = 6.4) => xs.forEach(x => g.pt(x, M.y(o, x), { color: COL.fn, r })), up = o.a > 0;
  const unit = (x, op) => tri(g, M.tri(o, x, 1), null, { w: 3.4, fop: .18 * op, op: MA.round(op, 2) });
  if (n < 1) return dots();
  if (n === 1) { // 同じ三角形を、点から点へずらして置いていく
    const t = clamp(st / .97, 0, 1) * m, i = Math.min(m - 1, Math.floor(t + 1e-9)), e = clamp((t - i) / .7, 0, 1), at = i ? xs[i - 1] + e * e * (3 - 2 * e) : xs[0], op = i ? 1 : clamp(t / .5, 0, 1);
    for (let j = 0; j < i; j++) unit(xs[j], 1); tri(g, M.tri(o, at, 1), op === 1 ? ['1', val(o.a)] : null, { w: 3.4, fop: .18 * op, op: MA.round(op, 2) }); return dots(5.8);
  }
  if (n === 2) { xs.slice(0, m).forEach(x => unit(x, 1)); const u = prog(st, 2, 0, .8), x = mix(g.x0 - .5, g.x1 + .5, u); if (u > 0) g.seg([g.x0 - .5, M.y(o, g.x0 - .5)], [x, M.y(o, x)], { color: COL.fn, w: 4 }); dots(5.8); if (u === 1) name(g, o, fig(eq(o.a, o.b)), 1, up); return; }
  const line1 = () => { line(g, o); name(g, o, fig(eq(o.a, o.b)), 1, up); };
  if (n === 3) { // 3つ分の横と縦を、平行移動でよせる
    const f = 1 - prog(st, 3, 0, .18), u = prog(st, 3, .24, .5), v = prog(st, 3, .54, .8), z = prog(st, 3, .8, .95), S = M.stairs(o, P0, H0, u, v), T = M.tri(o, P0, H0);
    if (f > .02) xs.slice(0, m).forEach(x => { if (x >= P0 + H0) unit(x, f); }); if (z > 0) g.poly(T, { color: 'none', fill: COL.fn, fop: .18 * z });
    inner(g, o, P0, 1); line1(); S.forEach(q => g.seg(q.h[0], q.h[1], { color: COL.dx, w: 4.6 }).seg(q.v[0], q.v[1], { color: COL.dy, w: 4.6 })); joints(g, S);
    if (f > .02) dots(5.8 * f + .01); ends(g, T); if (z > .6) labels(g, T, H0 * o.a, H0); return;
  }
  const p = n === 4 ? mix(P0, s.p, prog(st, 4, .05, .95)) : s.p, h = n === 5 ? mix(H0, s.h, prog(st, 5, .05, .9)) : H0, T = M.tri(o, p, h);
  g.poly(T, { color: 'none', fill: COL.fn, fop: .18 }); if (n === 4) inner(g, o, p, 1); line1(); g.seg(T[0], T[1], { color: COL.dx, w: 4.6 }).seg(T[1], T[2], { color: COL.dy, w: 4.6 }); if (n === 4) joints(g, M.stairs(o, p, H0, 1, 1)); ends(g, T);
  if (rest(s) || n === 4) labels(g, T, h * o.a, h);
};
/** もとの階段（うすい破線）と塗り */
const inner = (g, o, p) => { for (let i = 0; i < H0; i++) { const T = M.tri(o, p + i, 1); g.poly(T, { color: 'none', fill: COL.fn, fop: .16 }); g.poly(T, { close: false, color: COL.base, w: 1.8, dash: true }); } };
/** よせた線分のつぎ目 */
const joints = (g, S) => { const d = 4.6 * g.u; S.forEach((q, i) => { if (i) { const [x, y] = q.h[0]; g.seg([x, y - d / g.ky], [x, y + d / g.ky], { color: C.ink, w: 1.8 }); } if (i < S.length - 1) { const [x, y] = q.v[1]; g.seg([x - d / g.kx, y], [x + d / g.kx, y], { color: C.ink, w: 1.8 }); } }); };
const ends = (g, T) => { const r = clamp((T[1][0] - T[0][0]) * g.kx * .2, 4.6, 7); g.pt(T[0][0], T[0][1], { color: COL.fn, r }).pt(T[2][0], T[2][1], { color: COL.fn, r }); };
const labels = (g, T, dy, dx) => incs(g, ...T, [val(dx), val(dy)], 1.1, dy < 0);

/* ---------- 問い2：グラフをかく ---------- */
const drawG = (g, s, o) => {
  const { a, b } = o, n = N(s), st = s.st, O = { a, b: 0 }, hi = b >= 0, low = ab(a) < 1, e0 = low ? a * b >= 0 ? 1 : -1 : (a > 0) === hi ? -1 : 1; // 上にある直線の名前は上の側、下にある直線の名前は下の側へ（a>0 なら、上の直線は左の端、下の直線は右の端）。傾きが小さいときは、x 軸からはなれていく端に置き、軸の数字に重ねない
  const nmO = () => name(g, O, 'y=ax', -e0, !hi, '#5f7fd6'), nm = () => name(g, o, 'y=ax+b', e0, hi), bl = () => put(g, 0, b, 'b', -19 / g.fs, a < 0 ? .6 : -.6, { anchor: 'r', color: COL.b, bold: true, size: 1.1 });
  const xs = MA.range(-6, 6).filter(x => Math.max(ab(a * x), ab(a * x + b)) <= 6.4);
  if (n < 3) {
    const u = n < 1 ? 0 : n === 1 ? prog(st, 1, .25, .95) : 1, mv = n === 2 ? prog(st, 2, .1, .85) : 0;
    line(g, O, { color: COL.base }); nmO();
    if (n >= 1 && b) { xs.forEach(x => g.seg([x, a * x], [x, a * x + b * u], { color: COL.b, w: 3.6 })); const gap = a ? ab(b / a) * g.kx : 999, x = xs.filter(v => v > 0 && a * v + b / 2 !== 0)[0] ?? 1; if (u === 1 && (mv === 0 || mv === 1) && gap > 1.5 * g.fs) put(g, x, a * x + b / 2, 'b', .55, 0, { color: COL.b, bold: true, size: 1.1 }); }
    if (n === 2) line(g, { a, b: b * mv });
    if (n >= 1) { const k = prog(st, 1, 0, .2); xs.forEach(x => { if (b && n === 1) g.pt(x, a * x, { color: COL.base, r: 5.4 * k }); if (u > 0) g.pt(x, a * x + b * u, { color: COL.fn, r: 6 }); }); }
    if (n === 2 && mv === 1 && b) nm(); return;
  }
  if (n === 3) { const u = prog(st, 3, .2, .7), k = 1 - prog(st, 3, 0, .2); if (k > 0) { line(g, O, { color: COL.base, op: MA.round(k, 2) }); xs.forEach(x => g.seg([x, a * x], [x, a * x + b], { color: COL.b, w: 3.6, op: MA.round(k, 2) })); } line(g, o); nm(); if (b) g.seg([0, 0], [0, b * u], { color: COL.b, w: 5.5 }); if (u === 1) { g.pt(0, b, { color: COL.b, r: 8 }); bl(); } return; }
  const [m, r] = M.go(a), k = n === 4 ? 1 - prog(st, 4, 0, .2) : 0, u = n === 4 ? prog(st, 4, .28, .58) : 1, v = n === 4 ? prog(st, 4, .6, .9) : 1;
  if (k > 0) { line(g, o, { op: MA.round(k, 2) }); if (b) g.seg([0, 0], [0, b], { color: COL.b, w: 5.5, op: MA.round(k, 2) }); }
  if (u > 0) tri(g, [[0, b], [m * u, b], [m * u, b + r * v]], [u === 1 ? val(m) : '', v === 1 && r ? val(r) : '', !r], { fop: v === 1 ? .18 : 0 });
  if (n === 5) { const z = prog(st, 5, 0, .8), q = z * (Math.max(-g.x0, g.x1) + 3); if (z > 0) g.seg([m / 2 - q, a * (m / 2 - q) + b], [m / 2 + q, a * (m / 2 + q) + b], { color: COL.fn, w: 4 }); if (z === 1) low ? nm() : name(g, o, 'y=ax+b', a * b > 0 ? -1 : 1, a >= 0); }
  g.pt(0, b, { color: COL.b, r: 8 }); bl(); if (v === 1) g.pt(m, b + r, { color: COL.fn, r: 8 });
};

/* ---------- 問い3：式を読む ---------- */
const drawE = (g, s, o) => {
  const { a, b } = o, n = N(s), st = s.st, u = n < 2 ? 0 : n === 2 ? prog(st, 2, .05, .9) : 1, w = s.w * u, ok = M.whole(a * s.w), r = MA.round(a * s.w);
  line(g, o); if (u > 0) tri(g, M.tri(o, 0, w), u === 1 ? [val(s.w), ok ? val(r) : ''] : null, { dash: u === 1 && !ok, fop: u === 1 && ok ? .18 : .1 });
  if (n >= 1) { const k = prog(st, 1, .1, .5); if (n === 1 && k < 1) g.circle([0, b], mix(1.3, .25, k), { color: COL.b, w: 3, op: MA.round(Math.min(1, k * 3), 2) }); if (n > 1 || k === 1) { g.pt(0, b, { color: COL.b, r: 8 }); put(g, 0, b, num(b), -.55, a < 0 ? .65 : -.6, { anchor: 'r', color: COL.b, bold: true, size: 1.1 }); } }
  if (u > 0) { const c0 = u === 1 && ok; g.pt(w, M.y(o, w), { color: c0 ? COL.hit : C.gray, r: c0 ? 8.5 : 6.5 }); }
  if (n === 3 && prog(st, 3, 0, .5) === 1 && ok) name(g, o, fig(eq(a, b)), 1, a > 0);
};

const draw = (g, s) => { const o = cur(s); paper(g, s, o); ({ r: drawR, g: drawG, e: drawE })[s.q](g, s, o); };
const handles = s => { const n = N(s), o = cur(s); if (!rest(s)) return [];
  if (s.q === 'r') return n < 4 ? [] : [{ x: s.p, y: M.y(o, s.p), name: '測り始めの点', move: x => ({ p: x }) }, ...(n === 5 ? [{ x: s.p + s.h, y: M.y(o, s.p + s.h), name: '測り終わりの点', move: (x, y, t) => ({ h: x - t.p }) }] : [])];
  if (s.q === 'g') { const [m, r] = M.go(s.a); return [...(n ? [{ x: 0, y: s.b, name: '切片の点', move: (x, y) => ({ b: y }) }] : []), ...(n >= 4 ? [{ x: m, y: s.b + r, name: '右へ進んだ点', move: (x, y, t) => ({ a: (y - t.b) / Math.max(1, x) }) }] : [])]; }
  return n < 2 ? [] : [{ x: s.w, y: M.y(o, s.w), name: '右へ進んだ点', move: x => ({ w: x }) }]; };

/* ---------- 表：変化の割合は、ボタンを押して計算する ---------- */
const table = (s, on) => { if (s.q !== 'r') return null; const o = cur(s), n = N(s);
  if (n < 3) { const xs = MA.range(X0, X1); return { title: '対応する値', head: ['$x$', ...xs.map(x => `$${x}$`)], rows: [...(n ? [[`$${MA.poly([o.a, 0], 'x', fr)}$`, ...xs.map(x => `$${num(o.a * x)}$`)]] : []), ['$y$', ...xs.map(x => c(num(M.y(o, x)), COL.fn))]] }; }
  const hs = [[1, 'c1'], [H0, 'c3'], ...(n === 5 ? [[s.h, 'ch']] : [])];
  return { head: ['$x$ の増加量', '$y$ の増加量', '変化の割合'], rows: hs.map(([h, k]) => [c(val(h), COL.dx), c(val(o.a * h), COL.dy), { calc: k, label: `$\\dfrac{${val(o.a * h)}}{${val(h)}}$`, value: `$${fr(o.a)}$` }]), note: hs.every(h => on(h[1])) ? `どれも $${fr(o.a)}$ で、$x$ の係数と同じ。` : '' }; };

MA.define({
  id: 'j2-linear-function', subject: 'J2', unit: '一次関数',
  title: '一次関数の変化の割合とグラフ',
  lead: '同じ三角形をつないだ階段で、変化の割合がどこでも同じになる理由を見る。傾きと切片からグラフをかき、グラフから式を読む。',
  problem: s => s.q === 'r' ? `一次関数 $${eq(F[s.f].a, F[s.f].b)}$ で、$x$ がどこからどれだけ増加しても、変化の割合 $${INC}$ は同じか。`
    : s.q === 'g' ? '${y=ax+b}$ のグラフは、${y=ax}$ のグラフをどのように動かしたものか。また、$a$ と $b$ の値をもとに、グラフをかきなさい。'
      : `図の直線${{ a: 'ア', i: 'イ', u: 'ウ' }[s.k]}は、一次関数 $\{y=ax+b}$ のグラフである。$a$ と $b$ の値を読みとり、式を求めなさい。`,
  vary: s => s.q === 'r' ? '測り始めの $x$（$5$・$6$ 段階目）、$x$ の増加量（$6$ 段階目）' : s.q === 'g' ? '$a$（傾き）を $-2$ から $2$ まで、$b$（切片）を $-3$ から $3$ まで' : '切片の点から右へ進む量（$3$ 段階目から）',
  params: [
    { key: 'q', type: 'choice', pick: true, label: '問い', init: 'r', options: [['r', '変化の割合'], ['g', 'グラフをかく'], ['e', '式を読む']] },
    { key: 'f', type: 'choice', label: '式', init: 'u', options: Object.keys(F).map(k => [k, `$${eq(F[k].a, F[k].b)}$`]), when: s => s.q === 'r' },
    { key: 'k', type: 'choice', label: '直線', init: 'a', options: [['a', 'ア'], ['i', 'イ'], ['u', 'ウ']], onset: v => ({ w: L[v].m }), when: s => s.q === 'e' },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => ({ r: [0, 5200, 1800, 4600, 2600, 1800], g: [0, 2600, 2400, 2000, 3400, 1500], e: [0, 1300, 3000, 1000] })[s.q][n], steps: STEPS },
    { key: 'p', label: '測り始めの $x$', name: '測り始め', min: -2, max: 1, step: .5, init: 1, marks: [-2, -1, 0, 1], show: v => num(v, 1), when: s => s.q === 'r' && N(s) >= 4 },
    { key: 'h', label: '$x$ の増加量', name: 'xの増加量', min: .5, max: 3, step: .5, init: 1.5, marks: [1, 2, 3], show: v => num(v, 1), when: s => s.q === 'r' && N(s) === 5 },
    { key: 'a', label: '$a$', name: 'a', min: -2, max: 2, step: .5, init: .5, marks: [-2, -1, 0, 1, 2], show: fr, when: s => s.q === 'g' },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: 1, init: 3, marks: [-3, 0, 3], show: v => num(v), when: s => s.q === 'g' },
    { key: 'w', label: '右へ進む量', name: '右へ進む量', min: 1, max: 4, step: 1, init: 2, marks: [1, 2, 3, 4], show: v => num(v), when: s => s.q === 'e' && N(s) >= 2 }
  ],
  plots: [{ ratio: 1, view, draw, handles }],
  table,
  readout: s => { const o = cur(s), n = N(s); if (s.q === 'r') return []; if (s.q === 'g') return [['式', `$${eq(o.a, o.b)}$`, COL.fn]];
    const r = MA.round(o.a * s.w); return [...(n >= 1 ? [['切片 $b$', `$${o.b}$`, COL.b]] : []), ...(n >= 2 && rest(s) ? [['$y$ の増加量', M.whole(r) ? `$${r}$` : '読みとれない', COL.dy]] : [])]; },
  cases: s => s.q !== 'g' || N(s) < 5 ? { groups: [] } : { groups: [{ title: 'グラフの向き', items: [['$a>0$', '右上がりの直線', s.a > 0], ['$a=0$', '$x$ 軸に平行（一次関数ではない）', s.a === 0], ['$a<0$', '右下がりの直線', s.a < 0]].map(([when, then, on]) => ({ when, then, on })) }] },
  points: [
    '一次関数 $y=ax+b$ の変化の割合は一定で、$a$ に等しい。',
    '（$y$ の増加量）$=a\\times$（$x$ の増加量）',
    'グラフは傾き $a$、切片 $b$ の直線。$y=ax$ のグラフを $y$ 軸の正の方向に $b$ だけ平行移動したもの。',
    'グラフをかくときも式を読むときも、切片の点と、そこから傾きの分だけ進んだ点を使う。'
  ],
  thumb: { q: 'r', f: 'u', st: 3 },
  exercises: [
    { level: '基本', q: '一次関数 $y=-3x+5$ で、$x$ の値が $-1$ から $3$ まで増加するとき、次の値を求めなさい。<br>(1) $y$ の増加量　(2) 変化の割合', hint: '$x=-1$ のときと $x=3$ のときの $y$ の値をくらべる。',
      a: '(1) $x=-1$ のとき $y=8$、$x=3$ のとき $y=-4$。$y$ の増加量は $-4-8=-12$<br>(2) $x$ の増加量は $3-(-1)=4$ だから $\\dfrac{-12}{4}=-3$。$x$ の係数と同じになる。' },
    { level: '基本', q: '一次関数 $y=-\\dfrac23x+4$ のグラフについて答えなさい。<br>(1) 切片と傾きをいいなさい。<br>(2) 切片の点から右へ $3$ 進んだ所にある、グラフ上の点の座標を求めなさい。', hint: '(2) 傾きが $-\\dfrac23$ だから、右へ $3$ 進むと、上下にどれだけ進むか。',
      a: '(1) 切片 $4$、傾き $-\\dfrac23$<br>(2) 右へ $3$、下へ $2$ 進むから、$(0,\\ 4)$ から $(3,\\ 2)$ に着く。$2$ 点 $(0,\\ 4),\\ (3,\\ 2)$ を通る直線をひけば、グラフがかける。' },
    { level: '標準', q: 'ある直線は、$y$ 軸と点 $(0,\\ -3)$ で交わり、点 $(4,\\ 3)$ を通る。この直線の式を求めなさい。', hint: '切片の点から右へ $4$ 進むと、上へどれだけ進むか。',
      a: '切片は $-3$。$(0,\\ -3)$ から右へ $4$、上へ $6$ 進むから、傾きは $\\dfrac64=\\dfrac32$<br>$y=\\dfrac32x-3$' },
    { level: '標準', q: '$y$ は $x$ の一次関数で、$x$ の増加量が $6$ のとき $y$ の増加量は $-4$ である。また、$x=3$ のとき $y=1$ である。$y$ を $x$ の式で表しなさい。', hint: '変化の割合が $a$ になる。$b$ は、$x=3,\\ y=1$ を代入して求める。',
      a: '$a=\\dfrac{-4}{6}=-\\dfrac23$。$y=-\\dfrac23x+b$ に $x=3,\\ y=1$ を代入すると $1=-2+b$ から $b=3$<br>$y=-\\dfrac23x+3$' },
    { level: '発展', q: '一次関数 $y=ax+b$（$a<0$）で、$x$ の変域が $-2\\leqq x\\leqq4$ のとき、$y$ の変域は $-1\\leqq y\\leqq8$ である。$a$ と $b$ の値を求めなさい。', hint: '$a<0$ だから右下がり。$x=-2$ のとき、$y$ は最も大きい値になる。',
      a: '右下がりの直線だから、$x=-2$ のとき $y=8$、$x=4$ のとき $y=-1$<br>$x$ の増加量は $6$、$y$ の増加量は $-9$ だから $a=\\dfrac{-9}{6}=-\\dfrac32$<br>$8=-\\dfrac32\\times(-2)+b$ から $b=5$' }
  ]
});
})();
