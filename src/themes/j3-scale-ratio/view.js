(() => {
const { C, prog } = MA, M = MA.math['j3-scale-ratio'], { add, lerp, ease, at, out } = M;
// 色の意味：青＝ア、だいだい＝イ、緑＝ウ（アとイに共通の部品）、黄＝立方体の1つの面。三角形の部品は、うすい色が平行移動だけ、濃い色が 180° 回したもの
const PAL = { a: { line: '#1e40af', f: '#aac2f8', r: '#7f9ff0', t: '#dce6fd', lo: '#cddbfc', hi: '#8fb0f5' }, b: { line: C.max, f: '#fbd3bd', r: '#f4b08d', t: '#fdece2', lo: '#fdeee5' }, u: { line: '#0a5f5b', f: '#a8dbd4', r: '#74c2b8', t: '#def3ef', lo: '#cbebe6', hi: '#86cabf' } }, FACE = '#fde68a';
const isTri = s => s.q[0] === 't', isK = s => s.q[1] === 'k', pair = s => isK(s) ? [1, s.k] : M.RATIOS[s.r], PAD = 6, op = v => MA.round(v, 3);
/** 段階 a の、動きの進み（なめらかにする前）と、n 個のうち i 番目の部品の進み */
const raw = (st, a) => MA.clamp(st - a + 1, 0, 1), turn = (u, i, n, len) => MA.round(MA.clamp((u - (n > 1 ? (1 - len) * i / (n - 1) : 0)) / len, 0, 1), 9), win = (u, a, b) => MA.clamp((u - a) / (b - a), 0, 1);
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
/** 横長の画面では、三角形の左右の端が枠につかないように、余白を足す（上はその半分） */
const side = (w, h) => w > 420 ? .7 * fsOf(w, h) : 0;
const spot = (s, w, h, last) => { const [m, n] = pair(s); return M.place(isTri(s) ? (last ? 'para' : 'tri') : 'cube', m, !isK(s) ? n : Math.max(n, last ? 4 : 3), !isK(s), w - 2 * (PAD + side(w, h)), h - 2 * PAD - side(w, h) / 2, fsOf(w, h)); };
/** 1:k の最後の段階では、k を変えて見比べられるように、k=4 まで同じ大きさでかける枠に移る（三角形は、平行四辺形が入る枠） */
const move4 = s => isK(s) ? prog(s.st, 4, 0, .2) : 0, spotA = (s, g) => { const a = spot(s, g.w, g.h).A, u = move4(s); return u ? lerp(a, spot(s, g.w, g.h, true).A, u) : a; };
function view(s, w, h) { const a = spot(s, w, h).box, u = move4(s), b = u ? lerp(a, spot(s, w, h, true).box, u) : a; return { x: [b[0], b[1]], y: [b[2], b[3]], equal: true, pad: [PAD + side(w, h) / 2, PAD + side(w, h), PAD, PAD + side(w, h)] }; }

/* ---------- 部品 ---------- */
const px = (g, v) => v * g.fs / g.kx;
/** 名前（右の辺の外）と、相似比の数（底辺の外。丸でかこむ） */
const name = (g, kind, k, o, t, color, v = 1) => { if (v < .5) return; const m = M.marks(kind, k), p = add(o, out(m.right, m.inn, px(g, M.NAME))); g.text(...p, t, { fixed: true, anchor: 'm', color, bold: true, size: 1.1 }); };
const count = (g, kind, k, o, t, color) => { const m = M.marks(kind, k), c = add(o, out(m.base, m.inn, px(g, M.NUM))); g.circle(c, px(g, .7), { color, w: 2, fill: '#fff', fop: 1 }); g.text(...c, String(t), { fixed: true, anchor: 'm', color, bold: true, size: .95 }); };
const piece = (g, ps, pal, up, o = {}) => g.poly(ps, { fill: up ? pal.lo : pal.hi, fop: 1, color: pal.line, w: 2, ...o });
/** 底辺を同じ長さに分けた印。list：かく番号 */
const bars = (g, [p, q], n, list, v, shift = [0, 0]) => { const e = Math.min(.14, px(g, .34)), P = t => add(lerp(p, q, t / n), shift); list.forEach(i => { if (i) g.seg(P(i - e), P(i + e), { color: '#fff', w: 6.5, op: op(v) }); }); list.forEach(i => { g.seg(P(i ? i + e : i), P(i < n - 1 ? i + 1 - e : i + 1), { color: PAL.u.line, w: 6.5, op: op(v) }); }); };

/* ---------- 三角形 ---------- */
/** 1辺 k の三角形（左下 o）を、from にある部品でうめる。prg(i, t)：i 番目の部品の進み */
const fill = (g, k, o, from, pal, prg, line) => { const L = M.tiles(k).map((t, i) => [t, prg(i, t)]), src = M.sub(from, o), put = ([t, u]) => piece(g, M.fly(t, src, u).map(p => add(p, o)), pal, t.up); L.filter(x => x[1] === 1).forEach(put); g.poly(M.tri(k, o), line); L.filter(x => x[1] > 0 && x[1] < 1).reverse().forEach(put); };
const drawTK = (g, s) => {
  const { st, k } = s, A = spotA(s, g), rest = k * k - 2 * k + 1, len = Math.max(.2, 1 / (rest * .45 + 1)), line = { color: PAL.b.line, w: 4.4 }, n0 = 2 * k - 1;
  const pairA = ease(win(raw(st, 4), .24, .46)), w4 = ease(win(raw(st, 4), .46, .86)), net = ease(win(raw(st, 4), .86, 1));
  g.poly(M.tri(k), { fill: PAL.b.lo, fop: 1, color: 'none' });
  if (w4 > 0) { const c = M.mid(k), go = ps => M.spin(ps, c, Math.PI * w4); M.tiles(k).forEach(t => piece(g, go(M.fly(t, [0, 0], 1)), PAL.a, !t.up)); g.poly(go(M.tri(k)), { ...line, w: 3, dash: w4 === 1 }); }
  // アは、動く部品の下にかく
  if (pairA > 0) piece(g, M.spin(M.tri(1), M.mid(1), Math.PI * pairA).map(p => add(p, A)), PAL.a, false);
  piece(g, M.tri(1, A), PAL.a, true, { w: 3.6 });
  fill(g, k, [0, 0], A, PAL.a, (i, t) => i < k ? turn(raw(st, 1), i, k, .5) : i < n0 ? turn(raw(st, 2), i - k, k - 1, k > 2 ? .55 : 1) : turn(raw(st, 3), i - n0, rest, len), line);
  if (net > 0) { const o = { color: PAL.a.line, w: 4.6, op: op(net) }; for (let i = 0; i <= k; i++) g.seg(M.Q(i, 0), M.Q(i, k), o).seg(M.Q(0, i), M.Q(k, i), o); g.poly(M.para(1, A), { color: PAL.a.line, w: 4.6, op: op(net) }); g.poly(M.tri(k), line); }
  name(g, 'tri', 1, A, 'ア', PAL.a.line); name(g, 'tri', k, [0, 0], 'イ', PAL.b.line); count(g, 'tri', 1, A, 1, PAL.a.line); count(g, 'tri', k, [0, 0], k, PAL.b.line);
};
const drawTR = (g, s) => {
  const { st } = s, [m, n] = pair(s), { A, U } = spot(s, g.w, g.h), O = [0, 0], t1 = raw(st, 1), t2 = raw(st, 2), t3 = raw(st, 3), t4 = raw(st, 4), la = { color: PAL.a.line, w: 4.4 }, lb = { color: PAL.b.line, w: 4.4 }, base = (k, o) => [o, add(o, [k, 0])];
  g.poly(M.tri(n), { fill: PAL.b.lo, fop: 1, ...lb }); g.poly(M.tri(m, A), { fill: PAL.a.lo, fop: op(1 - .7 * ease(win(t3, 0, .1))), ...la });
  // 1：アをイに入れてみる。2 のはじめにもどす
  const back = ease(win(t2, 0, .15)), q = Math.floor(n / m), over = ease(win(t1, .75, 1)) * (1 - back);
  if (over > 0) g.seg([q * m, 0], [n, 0], { color: C.accent, w: 9, op: op(over) });
  if (t1 > 0 && back < 1) for (let i = q - 1; i >= 0; i--) { const u = ease(turn(win(t1, 0, .7), i, q, q > 1 ? .6 : 1)) * (1 - back); if (u > 0) g.poly(M.tri(m, lerp(A, [i * m, 0], u)), { fill: PAL.a.lo, fop: 1, ...la }); }
  // 2：底辺を等分すると、1つ分は同じ長さ。その長さを底辺とするウ
  if (t2 > .15 && t3 < .1) { const v = ease(win(t2, .15, .25)) * (1 - ease(win(t3, 0, .1))), go = ease(win(t2, .3, .48)); bars(g, base(m, A), m, MA.range(0, m - 1), v); if (go > 0) { bars(g, base(n, O), n, MA.range(1, n - 1).filter(i => win(t2, .48, .62) > (i - .5) / n), v); bars(g, base(m, A), m, [0], v, lerp([0, 0], M.sub(O, A), go)); } }
  const born = ease(win(t2, .66, .74)), gone = ease(win(t2, .76, 1)); if (born > 0) { if (t3 === 0) g.poly(M.tri(1, A), { fill: PAL.u.lo, fop: op(born), color: PAL.u.line, w: 2.6, op: op(born) }); piece(g, M.tri(1, lerp(A, U, gone)), PAL.u, true, { w: 3, op: op(born), fop: op(born) }); }
  // 3・4：ウでしきつめる
  const go = (k, o, t, line) => { if (t > 0) fill(g, k, o, U, PAL.u, i => turn(t, i, k * k, Math.max(.16, 1 / (k * k * .4 + 1))), line); }; go(m, A, t3, la); go(n, O, t4, lb);
  name(g, 'tri', m, A, 'ア', PAL.a.line); name(g, 'tri', n, O, 'イ', PAL.b.line); name(g, 'tri', 1, U, 'ウ', PAL.u.line, gone === 1 ? 1 : 0); count(g, 'tri', m, A, m, PAL.a.line); count(g, 'tri', n, O, n, PAL.b.line);
};

/* ---------- 立方体 ---------- */
const V3 = (o, l) => l.map(p => at(p, o)), edgesOf = k => { const B = [0, k, 0], see = [[[0, 0, 0], [k, 0, 0]], [[k, 0, 0], [k, k, 0]], [[0, 0, 0], [0, 0, k]], [[k, 0, 0], [k, 0, k]], [[k, k, 0], [k, k, k]], [[0, 0, k], [k, 0, k]], [[k, 0, k], [k, k, k]], [[k, k, k], [0, k, k]], [[0, k, k], [0, 0, k]]]; return { see, hid: [[B, [0, 0, 0]], [B, [k, k, 0]], [B, [0, k, k]]] }; };
const wire = (g, k, o, pal, back, v = 1, w = 4) => { if (v > 0) edgesOf(k)[back ? 'hid' : 'see'].forEach(e => g.seg(...V3(o, e), { color: pal.line, w: back ? 2 : w, dash: back, op: op(v) })); };
const solid = (g, c, a, o, pal, { v = 1, skip = '', front, w = 1.9 } = {}) => { const F = M.faces(c, a); for (const q of ['f', 'r', 't']) if (!skip.includes(q)) { g.poly(V3(o, F[q]), { fill: pal[q], fop: op(v), color: pal.line, w, op: op(v) }); if (q === 'f' && front) g.poly(V3(o, F.f), { fill: FACE, fop: op(front), color: pal.line, w }); } };
/** 1辺 k の立方体を積む。row, plane, pile：手前の1列、1段、k 段の進み。部品は1列目が from から飛び、あとは列・段ごとに上からおりる */
const stack = (g, k, o, from, pal, row, plane, pile, line, front = () => 0) => {
  const len = k > 2 ? Math.min(.55, 1.3 / (k - 1)) : 1, prg = (x, y, z) => z ? turn(pile, z - 1, k - 1, len) : y ? turn(plane, y - 1, k - 1, len) : turn(row, x, k, .5), air = [];
  wire(g, k, o, line, true);
  for (const c of M.cells(k)) { const [x, y, z] = c, u = prg(x, y, z); if (!u) continue; if (!y && !z && u < 1) { air.push([c, u]); continue; } const same = (x, y, z) => y >= 0 && x < k && z < k && prg(x, y, z) === u, skip = (same(x, y - 1, z) ? 'f' : '') + (same(x + 1, y, z) ? 'r' : '') + (same(x, y, z + 1) ? 't' : ''); if (skip.length < 3) solid(g, [x, y, z + M.LIFT * (1 - ease(u))], 1, o, pal, { v: ease(u * 4), skip, front: y ? 0 : front(x, z) }); }
  wire(g, k, o, line, false); air.reverse().forEach(([c, u]) => solid(g, [0, 0, 0], 1, lerp(from, at(c, o), ease(u)), pal));
};
const plainCube = (g, k, o, pal, v = 1) => { if (v > 0) solid(g, [0, 0, 0], k, o, pal, { v, w: 4 }); };
const drawCK = (g, s) => {
  const { st, k } = s, A = spotA(s, g), O = [0, 0], t1 = raw(st, 1), t4 = raw(st, 4), fade = ease(win(t1, 0, .15)), fr = (x, z) => turn(win(t4, .22, 1), z * k + x, k * k, Math.max(.2, 1 / (k * k * .35 + 1)));
  if (fade < 1) { wire(g, k, O, PAL.b, true); plainCube(g, k, O, PAL.b, 1 - fade); }
  solid(g, [0, 0, 0], 1, A, PAL.a, { w: 3, front: ease(win(t4, .1, .22)) });
  if (t1 > 0) stack(g, k, O, A, PAL.a, win(t1, .1, 1), raw(st, 2), raw(st, 3), PAL.b, (x, z) => fr(x, z) === 1 ? 1 : 0);
  // 4：アの面を平行移動して、イの面にならべる
  if (t4 > 0) for (let z = k - 1; z >= 0; z--) for (let x = k - 1; x >= 0; x--) { const u = fr(x, z); if (u > 0 && u < 1) g.poly(V3(lerp(A, at([x, 0, z]), ease(u)), M.faces([0, 0, 0]).f), { fill: FACE, fop: 1, color: PAL.a.line, w: 1.9 }); }
  name(g, 'cube', 1, A, 'ア', PAL.a.line); name(g, 'cube', k, O, 'イ', PAL.b.line); count(g, 'cube', 1, A, 1, PAL.a.line); count(g, 'cube', k, O, k, PAL.b.line);
};
const drawCR = (g, s) => {
  const { st } = s, [m, n] = pair(s), { A, U } = spot(s, g.w, g.h), O = [0, 0], t1 = raw(st, 1), t4 = raw(st, 4), gold = k => (x, z) => ease(turn(t4, x + z, 2 * k - 1, .4));
  const one = (k, o, pal, t) => { const f = ease(win(t, 0, .1)); if (f < 1) { wire(g, k, o, pal, true); plainCube(g, k, o, pal, 1 - f); } if (t > 0) stack(g, k, o, U, PAL.u, win(t, .06, .34), win(t, .36, .6), win(t, .62, 1), pal, gold(k)); };
  one(n, O, PAL.b, raw(st, 3)); one(m, A, PAL.a, raw(st, 2));
  const base = (k, o) => [o, at([k, 0, 0], o)], v = ease(win(t1, 0, .12)), go = ease(win(t1, .2, .42)), lay = (k, o, l, t, sh) => { const z = v * (1 - ease(win(t, 0, .1))); if (z > 0) bars(g, base(k, o), k, l, z, sh); };
  if (t1 > 0) { lay(m, A, MA.range(0, m - 1), raw(st, 2)); if (go > 0) { lay(n, O, MA.range(1, n - 1).filter(i => win(t1, .42, .58) > (i - .5) / n), raw(st, 3)); lay(m, A, [0], raw(st, 3), lerp([0, 0], M.sub(O, A), go)); } }
  const born = ease(win(t1, .62, .72)), gone = ease(win(t1, .74, 1)); if (born > 0) { if (raw(st, 2) === 0) solid(g, [0, 0, 0], 1, A, PAL.u, { v: born, w: 2.6 }); solid(g, [0, 0, 0], 1, lerp(A, U, gone), PAL.u, { v: born, w: 2.6, front: st > 3 ? ease(win(t4, 0, .2)) : 0 }); }
  name(g, 'cube', m, A, 'ア', PAL.a.line); name(g, 'cube', n, O, 'イ', PAL.b.line); name(g, 'cube', 1, U, 'ウ', PAL.u.line, gone === 1 ? 1 : 0); count(g, 'cube', m, A, m, PAL.a.line); count(g, 'cube', n, O, n, PAL.b.line);
};

/* ---------- 文 ---------- */
const X = (k, e) => Array(e).fill(k).join('\\times '), R = (m, n) => `{${m}:${n}}`, odd = k => MA.range(1, k).map(i => 2 * (k - i) + 1).join('+');
const STEPS = {
  tk: ({ k }) => [
    `対応する辺の長さの比は $${R(1, k)}$。イの中に、アは何個入るだろうか。`,
    `イの底辺は、アの底辺の $${k}$ 倍。角も等しいから、底辺にアが $${k}$ 個ちょうどならぶ。`,
    `すきまも、3つの辺がアと同じ長さの三角形。アを $180^\\circ$ 回すと、ちょうどはまる。`,
    `残りも、1段ずつ同じようにならべる。<br>アは全部で $${odd(k)}=${k * k}$（個）`,
    `どちらも $180^\\circ$ 回したものと合わせると、横に $${k}$ 列、たてに $${k}$ 段。<br>イの面積は、アの $${k}\\times ${k}=${k * k}$（倍）`],
  tr: s => { const [m, n] = pair(s); return [
    `対応する辺の長さの比は $${R(m, n)}$。今度は、イの辺はアの辺の整数倍でない。`,
    `アをイの底辺にならべると、<b style="color:${C.accent}">あまり</b>が出る。アだけでは、イをしきつめられない。`,
    `アの底辺を $${m}$ 等分、イの底辺を $${n}$ 等分すると、1つ分は同じ長さ。これを底辺とする、相似な三角形をウとする。`,
    `アの辺は、ウの辺の $${m}$ 倍。アには、ウが $${m}\\times ${m}=${m * m}$（個）入る。`,
    `イの辺は、ウの辺の $${n}$ 倍。イには、ウが $${n}\\times ${n}=${n * n}$（個）入る。<br>面積の比は $${R(m * m, n * n)}$`]; },
  ck: ({ k }) => [
    `辺の長さの比は $${R(1, k)}$。イの中に、アは何個入るだろうか。`,
    `イの辺はアの辺の $${k}$ 倍だから、手前の辺にアが $${k}$ 個ならぶ。`,
    `おくにも $${k}$ 列ならぶ。1段に、アが $${k}\\times ${k}=${k ** 2}$（個）`,
    `高さも $${k}$ 倍だから、$${k}$ 段積める。アは全部で $${X(k, 3)}=${k ** 3}$（個）<br>イの体積は、アの $${k ** 3}$ 倍。`,
    `<b style="color:${C.gold}">1つの面</b>には、アの面が $${k}\\times ${k}=${k ** 2}$（個）ならぶ。<br>面積は $${k ** 2}$ 倍、体積は $${k ** 3}$ 倍。`],
  cr: s => { const [m, n] = pair(s); return [
    `辺の長さの比は $${R(m, n)}$。イの辺は、アの辺の整数倍でない。`,
    `アの辺を $${m}$ 等分、イの辺を $${n}$ 等分すると、1つ分は同じ長さ。これを1辺とする小さい立方体をウとする。`,
    `アには、ウが1段に $${m}\\times ${m}$ 個、それが $${m}$ 段。<br>全部で $${X(m, 3)}=${m ** 3}$（個）`,
    `イには、ウが1段に $${n}\\times ${n}$ 個、それが $${n}$ 段。<br>全部で $${X(n, 3)}=${n ** 3}$（個）。体積の比は $${R(m ** 3, n ** 3)}$`,
    `<b style="color:${C.gold}">1つの面</b>にならぶウの面は、$${m * m}$ 個と $${n * n}$ 個。<br>面積の比は $${R(m * m, n * n)}$、体積の比は $${R(m ** 3, n ** 3)}$`]; }
};
const MS = { tk: (n, k) => [0, 1500 + 450 * k, 1600 + 450 * k, 1600 + 260 * (k - 1) ** 2, 5600][n], tr: (n, m, N) => [0, 2600, 5600, 1600 + 260 * m * m, 1800 + 240 * N * N][n], ck: (n, k) => [0, 1500 + 450 * k, 900 + 600 * k, 900 + 800 * k, 2000 + 200 * k * k][n], cr: (n, m, N) => [0, 5600, 3000 + 900 * m, 3000 + 1100 * N, 1800][n] };
const ms = (n, s) => Math.min(8000, isK(s) ? MS[s.q](n, s.k) : MS[s.q](n, ...pair(s)));
const only = (...l) => s => l.includes(s.q);

/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-scale-ratio', subject: 'J3', unit: '相似な図形',
  title: '相似比と面積比・体積比',
  lead: '相似な三角形に小さい三角形をしきつめ、立方体に小さい立方体を積むと、長さがk倍のとき、面積はk²倍、体積はk³倍になるわけが分かる。',
  problem: s => ({
    tk: '相似な三角形ア、イの相似比は $1:k$ である。イの面積は、アの面積の何倍か。はじめに、$k=3$ のときを考えなさい。',
    tr: '相似な三角形ア、イの相似比は $m:n$ である。アとイの面積の比を求めなさい。はじめに、$2:3$ のときを考えなさい。',
    ck: '立方体ア、イの相似比は $1:k$ である。イの1つの面の面積と体積は、アの何倍か。はじめに、$k=3$ のときを考えなさい。',
    cr: '立方体ア、イの相似比は $m:n$ である。1つの面の面積の比と体積の比を求めなさい。はじめに $2:3$ のときを考えなさい。'
  })[s.q],
  vary: s => isK(s) ? '$k$（イの辺の長さが、アの対応する辺の何倍か）を $2$ から $5$ まで' : 'アとイの相似比 $m:n$（図の丸の中の数）',
  params: [
    { key: 'q', type: 'choice', pick: true, label: '図形と相似比', init: 'tk', options: [['tk', '三角形 $1:k$'], ['tr', '三角形 $m:n$'], ['ck', '立方体 $1:k$'], ['cr', '立方体 $m:n$']] },
    { key: 'st', type: 'step', init: 0, ms, steps: s => STEPS[s.q](s) },
    { key: 'k', label: '$k$', name: 'k', min: 2, max: 5, step: 1, init: 3, marks: [2, 3, 4, 5], when: only('tk', 'ck') },
    { key: 'r', label: '$m:n$', name: '相似比', min: 0, max: 3, step: 1, init: 0, marks: M.RATIOS.map(([m, n], i) => [i, `${m}:${n}`]), show: v => R(...M.RATIOS[v]), when: only('tr', 'cr') }
  ],
  plots: [{ ratio: .95, view, draw: (g, s) => ({ tk: drawTK, tr: drawTR, ck: drawCK, cr: drawCR })[s.q](g, s) }],
  table: (s, on) => {
    if (s.st < (s.q === 'tk' ? 3 : 4)) return null; const [m, n] = pair(s), pw = (k, e) => e > 1 ? `${k}^${e}` : k, times = e => { const [a, b] = M.ratio(m, n, e); return `$${a === 1 ? b : `\\dfrac{${b}}{${a}}`}$`; };
    const row = (t, e) => [t, { calc: 'p' + e, label: `$${R(pw(m, e), pw(n, e))}$`, value: `$${R(m ** e, n ** e)}$` }, { calc: 't' + e, label: m === 1 ? `$${n}^${e}$` : `$\\left(\\dfrac{${n}}{${m}}\\right)^${e}$`, value: times(e) }], tri = isTri(s), all = (tri ? [2] : [2, 3]).every(e => on('p' + e) && on('t' + e));
    return { ...(tri ? {} : { title: '面積は、1つの面でくらべる' }), head: ['', 'ア：イ', 'イはアの何倍'], rows: [['長さ', `$${R(m, n)}$`, times(1)], row(tri ? '面積' : '面積', 2), ...(tri ? [] : [row('体積', 3)])], note: all ? (tri ? '長さが $k$ 倍なら、面積は $k^2$ 倍。' : '長さが $k$ 倍なら、面積は $k^2$ 倍、体積は $k^3$ 倍。') : '' };
  },
  points: [
    '相似比が $m:n$ のとき、面積の比は $m^2:n^2$、体積の比は $m^3:n^3$',
    '長さが $k$ 倍なら、面積は $k^2$ 倍、体積は $k^3$ 倍。整数でない $k$ でも同じ。',
    'どんな形の相似な図形・立体でも成り立つ。表面積や側面積の比も $m^2:n^2$'
  ],
  exercises: [
    { level: '基本', q: '$\\triangle\\mathrm{ABC}\\,$∽$\\,\\triangle\\mathrm{DEF}$ で、相似比は $3:5$ である。$\\triangle\\mathrm{ABC}$ の面積が $18$ cm² のとき、$\\triangle\\mathrm{DEF}$ の面積を求めなさい。', hint: '面積の比は $3^2:5^2$', a: '<p>面積の比は $3^2:5^2=9:25$</p><p>$18\\times\\dfrac{25}{9}=50$（cm²）</p>' },
    { level: '基本', q: '相似な2つの円柱P、Qがあり、高さは $6$ cm と $12$ cm である。Pの体積が $70$ cm³ のとき、Qの体積を求めなさい。', hint: '相似比は $6:12=1:2$。体積は何倍になるか。', a: '<p>相似比は $1:2$ だから、体積の比は $1^3:2^3=1:8$</p><p>$70\\times8=560$（cm³）</p>' },
    { level: '標準', q: '$\\triangle\\mathrm{ABC}$ の辺 $\\mathrm{AB}$ 上に、$\\mathrm{AD:DB}=3:2$ となる点 $\\mathrm{D}$ をとる。$\\mathrm{D}$ を通り $\\mathrm{BC}$ に平行な直線と辺 $\\mathrm{AC}$ の交点を $\\mathrm{E}$ とする。$\\triangle\\mathrm{ADE}$ の面積が $27$ cm² のとき、四角形 $\\mathrm{DBCE}$ の面積を求めなさい。', hint: '$\\triangle\\mathrm{ADE}$ と $\\triangle\\mathrm{ABC}$ の相似比は $\\mathrm{AD:AB}$。$\\mathrm{AD:DB}$ ではない。', a: '<p>$\\triangle\\mathrm{ADE}\\,$∽$\\,\\triangle\\mathrm{ABC}$ で、相似比は $3:(3+2)=3:5$。面積の比は $9:25$</p><p>$\\triangle\\mathrm{ABC}=27\\times\\dfrac{25}{9}=75$（cm²）だから、$75-27=48$（cm²）</p>' },
    { level: '標準', q: '相似な2つの立体P、Qがあり、表面積の比は $16:25$ である。Pの体積が $128$ cm³ のとき、Qの体積を求めなさい。', hint: '表面積の比 $m^2:n^2$ から、先に相似比 $m:n$ を求める。', a: '<p>$16:25=4^2:5^2$ だから、相似比は $4:5$</p><p>体積の比は $4^3:5^3=64:125$ だから、$128\\times\\dfrac{125}{64}=250$（cm³）</p>' },
    { level: '発展', q: '円錐の形をした容器を、頂点を下にして、底面が水平になるように置く。この容器に水を $80$ cm³ 入れると、水の深さは容器の深さの $\\dfrac23$ になった。容器をいっぱいにするには、あと何 cm³ の水が必要か。', hint: '水の部分は、容器と相似な円錐。相似比は深さの比と同じ。', a: '<p>水の部分と容器は相似で、相似比は $2:3$。体積の比は $8:27$</p><p>容器の容積は $80\\times\\dfrac{27}{8}=270$（cm³）だから、$270-80=190$（cm³）</p>' }
  ].map(e => ({ ...e, q: nz(e.q) })),
  thumb: { st: 3 }
});
})();
