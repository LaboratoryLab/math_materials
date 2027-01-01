(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j3-sqrt'], { lerp } = M, B = { bold: true }, TRI = '#d5dce6';
const COL = { it: C.main, lo: C.min, hi: C.max, in: C.gold, big: C.max, a: C.main, b: C.min, rest: C.sub };   // 調べる正方形／小さい方／大きい方／√ のある範囲／大きい正方形／a・b の正方形／余分な長方形
const N = s => Math.ceil((s.st || 0) - 1e-6), still = s => s.st >= N(s) - 1e-6, U = s => s.st - N(s) + 1;
const FS = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), D = (v, d) => num(v, d).padEnd(d ? d + 2 : 1, '0');
const put = (g, x, y, t, dx, dy, o = {}) => g.text(x, y, t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
const box = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], rt = v => `\\sqrt{${v}}`;

/* ---------- 画面に入れる範囲 ---------- */
const camTwo = (s, w, h) => { const f = FS(w, h), n = N(s), u = U(s), b = 3.3 * f, side = 4.3 * f;
  const A = M.fit(w, h, [-1, 1, 0, 2], [2.2 * f, 2.2 * f, 1.9 * f, 1.9 * f]), L = M.fit(w, h, [0, 2, 0, 2], [1.4 * f, 3.1 * f, 1.2 * f, b]), G = M.fit(w, h, [0, 4, 0, 4], [1.4 * f, 3.6 * f, 1.2 * f, b]);
  const Z = (lo, hi) => { const k = (w - 2 * side) / (hi - lo); return { k, x: side - k * lo, y: b }; }, z1 = Z(1.4, 1.5), z2 = Z(1.41, 1.42);
  return n < 3 ? A : n === 3 ? M.cam(A, L, M.ease(u / .9)) : n === 4 ? L : n === 5 ? M.cam(L, z1, M.ease((u - .56) / .42)) : n === 6 ? M.cam(z1, z2, M.ease((u - .42) / .56)) : M.cam(z2, G, M.ease(u / .8)); };
const camTile = (s, w, h) => { const f = FS(w, h), q = .9 + .025 * (s.m - 2), v = j => { const t = M.tiles(s.n, s.m, j); return M.fit(w, h, [0, t.W, 0, t.W], [3.3 * f, 1.5 * f, 1.9 * f, 3.9 * f], q); }, e = prog(s.st, 2, .1, .7), A = v(0), Z = v(1); return { k: lerp(A.k, Z.k, e), x: lerp(A.x, Z.x, e), y: lerp(A.y, Z.y, e) }; };
const camSum = (s, w, h) => { const f = FS(w, h), r = M.pair(s.a, s.b), q = .62 + .38 * (r.T - 2) / 6, m = [1.4 * f, 1.4 * f, 2.2 * f, 3.5 * f], Z = M.fit(w, h, [0, r.T, 0, r.T], m, q), hi = Math.max(r.p, r.q), k = Math.min(Z.k, (w - 2.8 * f) / (r.T + r.gap)), A = { k, x: (w - k * (r.T + r.gap)) / 2, y: m[3] + (h - m[2] - m[3] - k * hi) / 2 }, J = { ...A, x: (w - k * r.T) / 2 }, n = N(s);
  const mix = (P, Q, e) => ({ k: lerp(P.k, Q.k, e), x: lerp(P.x, Q.x, e), y: lerp(P.y, Q.y, e) }); return n < 2 ? mix(A, J, prog(s.st, 1, .1, .7)) : mix(J, Z, prog(s.st, 2, 0, .35)); };
const view = (s, w, h) => { const c = ({ two: camTwo, tile: camTile, sum: camSum })[s.k](s, w, h), P = 6; return { x: [(P - c.x) / c.k, (w - P - c.x) / c.k], y: [(P - c.y) / c.k, (h - P - c.y) / c.k], equal: true, pad: [P, P, P, P] }; };

/* ---------- 1：√2 の大きさ ---------- */
/** 数直線に1辺を重ねた正方形。拡大したときは、見える所だけをかく */
const stand = (g, v, o) => { const m = 24 / g.kx, x = Math.min(v, Math.max(0, g.x0 - m)), y = Math.min(v, g.y1 + m); g.poly(box(x, 0, v - x, y), o); };
/** 数直線。1, 0.1, 0.01 … の目もりは、間が広がると見えてくる */
const ruler = (g, most) => {
  g.seg([g.x0 - 1 / g.kx, 0], [g.x1 + 1 / g.kx, 0], { color: C.ink, w: 2.2 });
  for (let d = 0; d <= most; d++) { const e = 10 ** d, px = g.kx / e, op = clamp((px - 9) / 8, 0, 1); if (!op) continue; const H = clamp(px / 9, 4, d ? 8.5 : 9) * g.u / g.ky; for (let i = Math.max(0, Math.ceil(g.x0 * e - 1e-9)); i <= g.x1 * e + 1e-9; i++) if (!d || i % 10) g.seg([i / e, H], [i / e, -H], { color: C.ink, w: 1.7, op: MA.round(op, 2) }); }
};
const drawTwo = (g, s) => {
  const n = N(s), u = U(s), f = g.fs, rest = still(s), a = n === 7 && u > .9 ? s.c : 2, r = n === 7 ? lerp(Math.SQRT2, Math.sqrt(s.c), M.ease((u - .74) / .2)) : Math.SQRT2, R = rt(a);
  if (n < 3 || n === 3 && u < 1) {
    const out = n === 3 ? 1 - prog(s.st, 3, 0, .2) : 1, q = M.lay(n === 3 ? M.ease((u - .12) / .72) : 0), gone = n === 2 ? prog(s.st, 2, .05, .4) : n === 3 ? 1 : 0;
    if (out) g.poly(M.OUT, { fill: TRI, fop: n < 2 ? .55 * out : .55 * out * (1 - gone), color: C.ink, w: n < 2 ? 3.4 : 2, dash: n > 1, op: out });
    if (n === 1) for (let i = 0; i < 4; i++) if (u * 4 - i > 0) g.poly(M.corner(i, 0), { fill: '#fff', fop: 1, color: C.gray, w: 1.8, dash: true });
    if (n < 2) g.poly(M.OUT, { color: C.ink, w: 3.4 });
    g.poly(q, { fill: '#fff', fop: 1, color: 'none' }).poly(q, { fill: COL.it, fop: .24, color: COL.it, w: 3.6 });
    if (n === 1 || n === 2 && gone < 1) { const turned = []; for (let i = 0; i < 4; i++) { const v = n === 1 ? M.ease((u * 4 - i) / .92) : 1; if (v > 0) turned.push([M.corner(i, v), v]); } for (const [p, v] of turned) g.poly(p, { fill: TRI, fop: n === 1 ? .9 : .9 * (1 - gone), color: C.ink, w: v < 1 ? 3.4 : 2.4, op: 1 - gone }); if (n === 1) g.poly(q, { color: COL.it, w: 3.6 }); }
    if (!n) for (const p of M.IN) g.pt(...p, { r: 5.5 });
    if (n < 3) g.side([-1, 0], [-1, 2], '2', { from: [0, 1], ...B, size: 1.15 });
    if (n === 2) { const k = prog(s.st, 2, .4, .8); if (k) g.seg(q[0], [lerp(q[0][0], q[1][0], k), lerp(q[0][1], q[1][1], k)], { color: COL.it, w: 7.5 }); if (k === 1) g.side(q[0], q[1], R, { from: [0, 1], ...B, size: 1.15, color: COL.it, gap: 7 }); }
    if (n > 1 && gone === 1) put(g, (q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, '面積 2', 0, 0, { ...B, size: 1.2, color: COL.it });
    if (n === 3) { g.seg(q[0], q[1], { color: COL.it, w: 7.5 }); const k = prog(s.st, 3, .05, .3); if (k) g.seg([g.x0 - .1, 0], [lerp(g.x0 - .1, g.x1 + .1, k), 0], { color: C.ink, w: 2.2 }); }
    return;
  }
  /* ここから数直線。くらべる2つの正方形（小さい方・大きい方）の間に、面積 a の正方形がある */
  const t = n === 7 ? { ...M.between(a, 0), d: 0 } : M.probe(n, u), ex = n === 7 && u > .9 && t.exact, k = n === 4 ? prog(s.st, 4, 0, .3) : 1, k2 = n === 4 ? prog(s.st, 4, .45, .8) : 1;
  const pair = n > 3 && !ex && (n < 7 || u > .97);   // 最後の段階では、はじめに √2 の正方形にもどってから、面積を変える
  if (pair && k2) stand(g, t.hi, { fill: COL.hi, fop: .1, color: COL.hi, w: 3.2, dash: true, op: k2 });
  stand(g, r, { fill: '#fff', fop: 1, color: 'none' }); stand(g, r, { fill: COL.it, fop: .2, color: COL.it, w: 3.6 });
  if (pair && k) stand(g, t.lo, { fill: COL.lo, fop: .16, color: COL.lo, w: 3.2, op: k });
  ruler(g, n < 5 || n === 7 && g.kx < 400 ? 0 : 3);
  if (pair && k2 === 1) g.seg([t.lo, 0], [t.hi, 0], { color: COL.in, w: 7 });
  if (n === 3) g.seg([0, 0], [r, 0], { color: COL.it, w: 7.5 });
  /* 数直線の数。√ はいつも1段下に置くので、となりの数と重ならない */
  const vis = x => x > g.x0 + .5 * f / g.kx && x < g.x1 - .5 * f / g.kx, zoomed = n === 5 && u > .5 || n === 6, lab = (x, txt, o) => vis(x) && put(g, x, 0, txt, 0, 1.05, o);
  if (!zoomed && g.kx < 400) for (let i = 0; i <= g.x1; i++) lab(i, String(i), pair && k2 === 1 && (i === t.lo || i === t.hi) ? { ...B, color: i === t.lo ? COL.lo : COL.hi } : ex && i === t.lo ? { ...B, color: COL.it } : {});
  const moving = n === 5 && u > .56 && u < 1 || n === 6 && u > .42 && u < 1 || n === 7 && u < .97;
  if (zoomed && !moving && (t.hi - t.lo) * g.kx > 3.4 * f) { lab(t.lo, D(t.lo, t.d === 2 && u < .2 ? 1 : t.d), { ...B, color: COL.lo }); lab(t.hi, D(t.hi, t.d === 2 && u < .32 ? 1 : t.d), { ...B, color: COL.hi }); }
  if (vis(r) && !(n === 7 && moving && u > .74)) { if (!ex) g.seg([r, 0], [r, -1.5 * f / g.ky], { color: COL.it, w: 2 }); put(g, r, 0, R, 0, 2.35, { ...B, color: COL.it, size: 1.15 }); }
  if (pair && k2 === 1) { if (vis(t.lo)) g.pt(t.lo, 0, { r: 5.5, color: COL.lo }); if (vis(t.hi)) g.pt(t.hi, 0, { r: 5.5, color: COL.hi }); } g.pt(r, 0, { r: 6.5, color: COL.it });
  /* 面積。小さい方は左、大きい方は右、調べる正方形は中 */
  const y = zoomed && u > .56 || n === 6 ? g.Y(0) / f * .5 : 1.15, two = t.d > 0;
  if (!moving) {
    const say = (v, v2, d, sg, c) => { const o = { ...B, color: c, anchor: sg < 0 ? 'r' : 'l' }; if (two) put(g, v, 0, `${D(v, d)}^{2}`, .5 * sg, -y - 1.35, o).text(v, 0, `=${num(v2, 6)}`, { fixed: true, dx: .5 * sg * f, dy: -y * f, ...o }); else put(g, v, 0, `${v}^{2}=${v2}`, .5 * sg, -y, o); };
    const d1 = t.d === 2 && u < .2 ? 1 : t.d, d2 = n === 5 && t.hi === 2 ? 0 : t.d === 2 && u < .32 ? 1 : t.d;
    if (pair && k === 1) say(t.lo, MA.round(t.lo * t.lo, 6), n === 5 && t.lo === 1 ? 0 : d1, -1, COL.lo);
    if (pair && k2 === 1) say(t.hi, MA.round(t.hi * t.hi, 6), d2, 1, COL.hi);
    if (zoomed && (u > .56 || n === 6)) (r - t.lo) * g.kx > 1.3 * f && put(g, (t.lo + r) / 2, 0, '2', 0, -y, { ...B, size: 1.15, color: COL.it }); else put(g, r / 2, n === 7 && t.lo === 1 && !ex ? (1 + r) / 2 : r / 2, `面積 ${a}`, 0, 0, { ...B, size: 1.2, color: COL.it });
  }
};

/* ---------- 2：√8=2√2 ---------- */
const drawTile = (g, s) => {
  const n = N(s), u = U(s), f = g.fs, k = prog(s.st, 2, .1, .7), r = M.tiles(s.n, s.m, k), { t, S } = r, one = rt(s.m), big = rt(r.area), many = `${s.n}${one}`, E = (x, y) => g.pt(x, y, { r: 4.5, color: COL.it });
  for (const [x, y] of r.o) g.poly(box(x, y, t), { fill: COL.it, fop: .2, color: COL.it, w: n > 2 || k === 1 ? 2 : 3 });
  for (const [x, y] of r.o) put(g, x + t / 2, y + t / 2, String(s.m), 0, 0, { ...B, size: n > 2 ? 1 : 1.2, color: COL.it });
  if (n > 1 && k === 1) { const op = prog(s.st, 2, .7, 1); g.poly(box(0, 0, S), { color: COL.big, w: 4.4, op }); if (op === 1) put(g, S / 2, S, `面積 ${r.area}`, 0, -.95, { ...B, color: COL.big, size: 1.1 }); }
  if (n >= 3) { const v = prog(s.st, 3, .05, .8); g.seg([0, 0], [0, S * v], { color: COL.big, w: n > 4 ? 13 : 8 }); if (v === 1) g.side([0, 0], [0, S], big, { from: [S / 2, S / 2], ...B, color: COL.big, size: 1.2, gap: 10 }); }
  if (n >= 1) { const v = n === 1 ? prog(s.st, 1, .05, .7) : 1, j = n === 4 ? prog(s.st, 4, .05, .7) * s.n : n > 4 ? s.n : 0, L = Math.max(t * v, t * j); g.seg([0, 0], [L, 0], { color: COL.it, w: 8 });
    for (let i = 0; i < s.n; i++) if (i === 0 ? v === 1 : j >= i + 1 - 1e-9) put(g, t * (i + .5), 0, one, 0, 1.15, { ...B, color: COL.it });
    if (n >= 4) for (let i = 0; i <= Math.floor(j + 1e-9); i++) E(t * i, 0);
    if (n === 4 && j === s.n) put(g, S / 2, 0, many, 0, 2.85, { ...B, color: COL.it, size: 1.3 }); }
  if (n === 5) { const w = prog(s.st, 5, .05, .8) * Math.PI / 2, p = q => [q * Math.cos(w), q * Math.sin(w)]; if (w < Math.PI / 2) g.arc([0, 0], S, 0, w, { color: C.gray, w: 1.8, dash: true }); g.seg([0, 0], p(S), { color: COL.it, w: 6 }); for (let i = 0; i <= s.n; i++) E(...p(t * i));
    if (still(s)) { const z = { ...B, size: 1.55 }; put(g, S / 2, 0, '=', 0, 2.95, z); put(g, S / 2, 0, big, -.9, 2.95, { ...z, anchor: 'r', color: COL.big }); put(g, S / 2, 0, many, .9, 2.95, { ...z, anchor: 'l', color: COL.it }); } }
};

/* ---------- 3：√a+√b と √(a+b) ---------- */
const drawSum = (g, s) => {
  const n = N(s), r = M.pair(s.a, s.b), { p, q, T, R } = r, join = prog(s.st, 1, .1, .7), up = prog(s.st, 2, .35, .8), x = p + r.gap * (1 - join), y = p * up, last = prog(s.st, 4, .05, .55), dim = 1 - .55 * last, sq = (Q, c) => g.poly(Q, { fill: c, fop: .24 * dim, color: c, w: 3, op: MA.round(dim, 2) });
  if (n > 1) { const op = prog(s.st, 2, .8, 1); if (op) g.poly(box(0, 0, T), { color: C.ink, w: 3, op }); }
  if (n > 2) { const k = prog(s.st, 3, .05, .6); for (const v of r.rest) g.rect(...v, { fill: COL.rest, fop: .34 * k * dim, color: COL.rest, w: 3, op: MA.round(k * dim, 2) }); }
  sq(box(0, 0, p), COL.a); sq(box(x, y, q), COL.b);
  if (n < 4) { put(g, p / 2, p / 2, String(s.a), 0, 0, { ...B, size: 1.3, color: COL.a }); put(g, x + q / 2, y + q / 2, String(s.b), 0, 0, { ...B, size: 1.3, color: COL.b }); }
  if (n > 3) { const Q = box(0, T - R, R); g.poly(Q, { fill: '#fff', fop: .8 * last, color: 'none' }).poly(Q, { fill: COL.big, fop: .3 * last, color: COL.big, w: 3.4, op: last }).poly(box(0, 0, T), { color: C.ink, w: 3 }); const k = prog(s.st, 4, .55, .95); if (k) g.seg([0, T], [R * k, T], { color: COL.big, w: 8 }); if (k === 1) { g.pt(0, T, { r: 4.5, color: COL.big }).pt(R, T, { r: 4.5, color: COL.big }); put(g, R / 2, T, rt(`${s.a}+${s.b}`), 0, -1.2, { ...B, color: COL.big, size: 1.1 }); } if (last === 1) put(g, R / 2, T - R / 2, String(s.a + s.b), 0, 0, { ...B, size: 1.4, color: COL.big }); }
  g.seg([0, 0], [p, 0], { color: COL.a, w: 8 }); g.seg([x, 0], [x + q, 0], { color: COL.b, w: 8 }); for (const [v, c] of [[0, COL.a], [p, COL.a], [x, COL.b], [x + q, COL.b]]) if (v !== p || join < 1) g.pt(v, 0, { r: 4.5, color: c }); if (join === 1) g.pt(p, 0, { r: 4.5, color: C.ink });
  put(g, p / 2, 0, rt(s.a), 0, 1.2, { ...B, color: COL.a }); put(g, x + q / 2, 0, rt(s.b), 0, 1.2, { ...B, color: COL.b });
  if (n > 0 && join === 1) { const z = { ...B, size: 1.15 }; put(g, T / 2, 0, '+', 0, 2.75, z); put(g, T / 2, 0, rt(s.a), -.55, 2.75, { ...z, anchor: 'r', color: COL.a }); put(g, T / 2, 0, rt(s.b), .55, 2.75, { ...z, anchor: 'l', color: COL.b }); }
};
const draw = (g, s) => ({ two: drawTwo, tile: drawTile, sum: drawSum })[s.k](g, s);

/* ---------- 段階の説明 ---------- */
const STEPS = s => {
  if (s.k === 'two') { const t = M.between(s.c, 0); return [
    '外の正方形の面積は $2^2=4$。中の正方形の面積は、いくつか。',
    '四すみの三角形を回すと、中の正方形にぴったりはまる。中の正方形の面積は、$4$ の半分の $2$',
    '面積が $2$ だから、1辺の長さは、2乗すると $2$ になる正の数。これを $\\sqrt2$ と書く。',
    '正方形を回して、1辺を数直線に重ねる。$\\sqrt2$ は、どのくらいの大きさの数か。',
    '1辺が $1$ と $2$ の正方形とくらべる。<br>${1^2<2<2^2}$ だから ${1<\\sqrt2<2}$',
    '$0.1$ ずつ大きくしてくらべ、数直線を拡大する。<br>${1.4^2<2<1.5^2}$ だから ${1.4<\\sqrt2<1.5}$',
    '$0.01$ ずつでくらべて、さらに拡大する。${1.41<\\sqrt2<1.42}$<br>続けると $\\sqrt2=1.41421356\\cdots$',
    t.exact ? `面積が $${s.c}$ のとき、$${s.c}=${t.lo}^2$ だから<br>$\\sqrt{${s.c}}=${t.lo}$` : `面積が $${s.c}$ のときも、同じようにくらべる。<br>$\{${t.lo}^2<${s.c}<${t.hi}^2}$ だから $\{${t.lo}<\\sqrt{${s.c}}<${t.hi}}$`]; }
  if (s.k === 'tile') { const A = s.n * s.n * s.m, one = `\\sqrt{${s.m}}`; return [
    `面積が $${s.m}$ の正方形が、${s.n}枚ずつ${s.n}列、全部で $${s.n * s.n}$ 枚ある。`,
    `1枚の面積が $${s.m}$ だから、1枚の1辺の長さは $${one}$`,
    `すきまなく並べると、大きい正方形になる。面積は $${s.m}\\times${s.n * s.n}=${A}$`,
    `大きい正方形の面積が $${A}$ だから、1辺の長さは $\\sqrt{${A}}$`,
    `下の辺には $${one}$ が $${s.n}$ つ並んでいる。1辺の長さは $${one}\\times${s.n}=${s.n}${one}$`,
    `下の辺を回すと、左の辺にぴったり重なる。同じ長さだから<br>$\\sqrt{${A}}=${s.n}${one}$${s.m === 4 ? `（$\\sqrt4=2$ だから $${2 * s.n}$）` : ''}`]; }
  const a = rt(s.a), b = rt(s.b), c = s.a + s.b; return [
    `面積が $${s.a}$ と $${s.b}$ の正方形。1辺の長さは $${a}$ と $${b}$`,
    `横につなげると、下の辺の長さは $${a}+${b}$`,
    `右の正方形を上へ動かす。外側は、1辺が $${a}+${b}$ の正方形になる。`,
    `長方形が $2$ つ余分にある。外側の正方形の面積は、<br>$${s.a}+${s.b}=${c}$ より大きい。`,
    `面積が $${c}$ の正方形は、外側の正方形より小さい。だから、1辺も短い。<br>$\{\\sqrt{${s.a}+${s.b}}<${a}+${b}}$`];
};
const MS = { two: [0, 5200, 2200, 2800, 2400, 5600, 5200, 2400], tile: [0, 1100, 1900, 1100, 1700, 2400], sum: [0, 1400, 2600, 1100, 2200] };
const is = k => s => s.k === k;

/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-sqrt', subject: 'J3', unit: '平方根',
  title: '平方根と正方形の1辺',
  lead: '平方根を、正方形の1辺の長さとして見る。$\\sqrt2$ を近い小数ではさみ、$\\sqrt8=2\\sqrt2$ や $\\sqrt a+\\sqrt b$ を、正方形を並べて考える。',
  problem: s => ({
    two: '1辺が $2\\,\\mathrm{cm}$ の正方形の、各辺の真ん中の点を結んで、中に正方形をつくる。中の正方形の1辺は、およそ何 cm か。小数第2位まで求めなさい。',
    tile: '面積が $m\\,\\mathrm{cm}^2$ の正方形を、たてと横に $n$ 枚ずつすきまなく並べて、大きい正方形をつくる。その1辺の長さを、2通りの式で表しなさい。',
    sum: '面積が $a\\,\\mathrm{cm}^2$ と $b\\,\\mathrm{cm}^2$ の正方形がある。1辺の長さの和 $\\sqrt a+\\sqrt b$ は、$\\sqrt{a+b}$ と等しいといえるか。'
  })[s.k],
  vary: s => ({ two: '最後の段階で、正方形の面積を $1$ から $15$ まで', tile: '$m$（1枚の面積）を $2$ から $6$ まで、$n$（1列に並べる枚数）を $2$ から $4$ まで', sum: '$a$ と $b$（2つの正方形の面積）を、それぞれ $1$ から $16$ まで' })[s.k],
  params: [
    { key: 'st', type: 'step', init: 0, ms: (n, s) => MS[s.k][n], steps: STEPS },
    { key: 'k', type: 'choice', pick: true, label: '調べること', init: 'two', options: [['two', '$\\sqrt2$ の大きさ'], ['tile', '$\\sqrt8$ と $2\\sqrt2$'], ['sum', '$\\sqrt a+\\sqrt b$']] },
    { key: 'c', label: '正方形の面積', name: '正方形の面積', min: 1, max: 15, step: 1, init: 7, marks: [1, 4, 9, 15], when: s => s.k === 'two' && s.st > 6 },
    { key: 'n', label: '$n$', name: 'n', min: 2, max: 4, step: 1, init: 2, marks: [2, 3, 4], show: v => `${v}`, when: is('tile') },
    { key: 'm', label: '$m$', name: 'm', min: 2, max: 6, step: 1, init: 2, marks: [2, 3, 4, 5, 6], when: is('tile') },
    { key: 'a', label: '$a$', name: 'a', min: 1, max: 16, step: 1, init: 9, marks: [1, 4, 9, 16], when: is('sum') },
    { key: 'b', label: '$b$', name: 'b', min: 1, max: 16, step: 1, init: 16, marks: [1, 4, 9, 16], when: is('sum') }
  ],
  plots: [{ ratio: 1, view, draw }],
  table: (s, on) => { if (s.k !== 'sum') return null; const { p, q, T, R } = M.pair(s.a, s.b), w = Number.isInteger, a = rt(s.a), b = rt(s.b), ab = `\\sqrt{${s.a}+${s.b}}`;
    return { rows: [[`$${a}+${b}$`, { calc: 'l', label: '和', value: w(p) && w(q) ? `$${p}+${q}=${T}$` : `約 $${T.toFixed(2)}$` }], [`$${ab}$`, { calc: 'r', label: `$\\sqrt{${s.a + s.b}}$`, value: w(R) ? `$\\sqrt{${s.a + s.b}}=${R}$` : `約 $${R.toFixed(2)}$` }]], note: on('l') && on('r') ? `$${a}+${b}$ と $${ab}$ は等しくない` : '' }; },
  cases: s => { if (s.k !== 'two' || s.st < 7) return { groups: [] }; const e = M.between(s.c, 0).exact; return { groups: [{ title: '正方形の面積が', items: [{ when: '整数の2乗（$1,\\ 4,\\ 9$）', then: '1辺は整数', on: e }, { when: 'そのほかの整数', then: '1辺は、続いた2つの整数の間', on: !e }] }] }; },
  points: [
    '2乗すると $a$ になる数を $a$ の<b>平方根</b>という。正の方 $\\sqrt a$ は、面積が $a$ の正方形の1辺の長さ。',
    '$a,\\ b$ が正の数で $a<b$ ならば $\\sqrt a<\\sqrt b$。大きさは、2乗してくらべる。',
    '$m,\\ n$ が正の数のとき $\\sqrt{n^2m}=n\\sqrt m$　例：$\\sqrt8=\\sqrt{2^2\\times2}=2\\sqrt2$',
    '$\\sqrt a+\\sqrt b$ は $\\sqrt{a+b}$ と<b>等しくない</b>（$a,\\ b$ は正の数）。'
  ],
  exercises: [
    { level: '基本', q: '面積が $30\\,\\mathrm{cm}^2$ の正方形の1辺の長さを、$\\sqrt{\\phantom{0}}$ を使って表しなさい。また、その長さは、続いた2つの整数のどれとどれの間にあるか。', hint: '$30$ に近い、整数の2乗を2つさがす。',
      a: '<p>1辺の長さは $\\sqrt{30}\\,\\mathrm{cm}$。</p><p>$5^2=25,\\ 6^2=36$ で $25<30<36$ だから $5<\\sqrt{30}<6$</p><p>答え：$5$ と $6$ の間</p>' },
    { level: '基本', q: '面積が $3\\,\\mathrm{cm}^2$ の正方形を、たてと横に $4$ 枚ずつすきまなく並べて、大きい正方形をつくった。この正方形の1辺の長さを、$\\sqrt a$ の形と $a\\sqrt b$ の形で表しなさい。', hint: '全部で $16$ 枚。1枚の1辺は $\\sqrt3\\,\\mathrm{cm}$。',
      a: '<p>面積は $3\\times16=48\\,(\\mathrm{cm}^2)$ だから、1辺は $\\sqrt{48}\\,\\mathrm{cm}$。</p><p>1辺には $\\sqrt3\\,\\mathrm{cm}$ が $4$ つ並ぶから $4\\sqrt3\\,\\mathrm{cm}$。</p>' },
    { level: '標準', q: '$n$ は自然数とする。$3<\\sqrt n<4$ となる $n$ は全部で何個あるか。', hint: '$3$、$\\sqrt n$、$4$ をそれぞれ2乗する。',
      a: '<p>それぞれを2乗して $9<n<16$</p><p>$n=10,\\ 11,\\ 12,\\ 13,\\ 14,\\ 15$</p><p>答え：$6$ 個</p>' },
    { level: '標準', q: '面積が $3\\,\\mathrm{cm}^2$ と $12\\,\\mathrm{cm}^2$ の正方形を、下の辺をそろえて横につなげた。下の辺全体の長さを $a\\sqrt b$ の形で表しなさい。また、面積が $15\\,\\mathrm{cm}^2$ の正方形の1辺と、どちらが長いか。', hint: '$\\sqrt{12}$ は $\\sqrt3$ の何倍か。',
      a: '<p>$\\sqrt{12}=\\sqrt{2^2\\times3}=2\\sqrt3$ だから $\\sqrt3+\\sqrt{12}=\\sqrt3+2\\sqrt3=3\\sqrt3\\,(\\mathrm{cm})$</p><p>$3\\sqrt3=\\sqrt{27}$ で $27>15$ だから、下の辺全体の方が長い。</p>', show: { k: 'sum', st: 4, a: 3, b: 12 } },
    { level: '発展', q: '$\\sqrt7$ の整数の部分を $a$、小数の部分を $b$ とする（$\\sqrt7=a+b$、$0<b<1$）。$a$ の値と、$b^2+4b$ の値を求めなさい。', hint: '$b=\\sqrt7-a$。$b^2+4b=b(b+4)$ に代入する。',
      a: '<p>$2^2<7<3^2$ だから $2<\\sqrt7<3$。よって $a=2,\\ b=\\sqrt7-2$</p><p>$b^2+4b=b(b+4)=(\\sqrt7-2)(\\sqrt7+2)=7-4=3$</p><p>答え：$a=2$、$b^2+4b=3$</p>', show: { k: 'two', st: 7, c: 7 } }
  ].map(e => ({ ...e, q: nz(e.q) })),
  thumb: { k: 'two', st: 4 }
});
})();
