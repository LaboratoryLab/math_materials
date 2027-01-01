(() => {
const { C, num, clamp, prog } = MA, M = MA.math['j3-sampling'], { NS, TIMES, EX } = M;
const F = { fixed: true }, INK = C.ink, GREY = '#5b6780', POP = C.main, SMP = C.sub, RES = C.max, R = v => MA.round(v, 1);
const is = m => s => s.m === m, mv = (a, b, t) => a + (b - a) * t, ease = x => x * x * (3 - 2 * x), part = (x, a, b) => clamp((x - a) / (b - a), 0, 1), op = v => MA.round(clamp(v, 0, 1), 3);
const fsOf = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
/** 図の座標は画面のpx（左上が原点）。文字だけは g.text を通す */
const view = (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] });
const put = (g, x, y, t, o) => g.text(g.ux(x), g.uy(y), t, { ...F, ...o });
const group = (g, o, f) => { if (o <= 0) return; const n = g.b.length; f(); if (o < 1) { const a = g.b.splice(n); g.b.push(`<g opacity="${op(o)}">${a.join('')}</g>`); } };
const line = (g, x1, y1, x2, y2, c, w, dash) => g.b.push(`<path d="M${R(x1)} ${R(y1)}L${R(x2)} ${R(y2)}" stroke="${c}" stroke-width="${R(w * g.u)}"${dash ? ` stroke-dasharray="${R(7 * g.u)} ${R(6 * g.u)}"` : ''} fill="none" stroke-linecap="round"/>`);
const frame = (g, x, y, w, h, c, o = {}) => g.b.push(`<rect x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}" rx="${R(o.r ?? 5 * g.u)}" fill="${o.fill || 'none'}" stroke="${c}" stroke-width="${R((o.w || 2.4) * g.u)}"/>`);
/** 同じ大きさの丸をまとめて1つの線でかく（数が多くても軽い） */
const dots = (g, L, r, fill, stroke, sw) => { if (L.length) g.b.push(`<path fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${R(sw)}"` : ''} d="${L.map(([x, y]) => `M${R(x - r)} ${R(y)}a${MA.round(r, 2)} ${MA.round(r, 2)} 0 1 0 ${MA.round(2 * r, 2)} 0a${MA.round(r, 2)} ${MA.round(r, 2)} 0 1 0 ${MA.round(-2 * r, 2)} 0`).join('')}"/>`); };

/* ==================== 問い1：標本の大きさ ==================== */
const ROWS = NS.map(n => M.rowsOf(n)), XM = .8, BC = 25, BR = M.ALL / BC;
/** 置き場所。D：ボールの直径（数直線の 0.02 の長さ）。上に箱と標本、下に数直線。最後は、3本の数直線をたてに並べる */
const geo = (w, h) => {
  const f = fsOf(w, h), low = 1.75 * f, sep = 1.15 * f, D = Math.min((w - 2.4 * f) / (XM / M.BALL), (h - low - 3 * sep - .2 * f) / ROWS.reduce((a, b) => a + b, 0)), wide = D * XM / M.BALL, x0 = (w - wide) / 2, base = h - low;
  const X = v => x0 + v / XM * wide, line3 = [base - (ROWS[2] + ROWS[1]) * D - 2 * sep, base - ROWS[2] * D - sep, base], name = base - Math.max(...ROWS) * D - 1.0 * f;
  const top = 1.9 * f, H = name - 1.0 * f - top, gap = 1.5 * f, m = .55 * f, e0 = (H - 1.35 * f - 2 * m * .5) / 10, c = Math.min((H - m) / BR, (w - gap - 2 * m - 12) / (BC + 10 * 1.75)), e = Math.min(e0, (w - gap - 2 * m - 12 - BC * c) / 10, 2.2 * c);
  const all = BC * c + gap + 2 * m + 10 * e, bx = (w - all) / 2 + m / 2, sx = bx + BC * c + gap + m;
  return { f, D, X, x0, wide, base, line3, name, top, c, e, m, bx, by: top + m / 2, sx, sy: top + m / 2, slot: i => [bx + (i % BC + .5) * c, top + m / 2 + (Math.floor(i / BC) + .5) * c], cell: i => [sx + (i % 10 + .5) * e, top + m / 2 + (Math.floor(i / 10) + .5) * e] };
};
const drawBox = (g, s) => {
  const { st, n } = s, q = geo(g.w, g.h), { f, D } = q, N = Math.ceil(st - 1e-6), now = Number.isInteger(st), A = M.draws(n, s.e), ni = NS.indexOf(n), P = (i, a, b) => part(st - i + 1, a, b), u = g.u;
  const cmp = ease(P(5, .12, .42)), upper = 1 - P(5, 0, .14), lineY = mv(q.base, q.line3[ni], cmp), hot = P(6, .05, .5);

  /* いま調べている標本 j と、その進み具合：out 箱から出る、sort 黒玉をまとめる、back 箱へもどる、ball 割合のボールが出る、fall 落ちる */
  let j = 0, out = P(1, .08, .95), sort = P(2, 0, .3), ball = P(2, .34, .46), fall = P(2, .5, 1), back = -1, t = Array(TIMES).fill(0);
  if (st > 2 && st <= 3) { const z = (st - 2) * 4, c = Math.min(3, Math.floor(z)), v = z - c; for (let i = 0; i <= c; i++) t[i] = 1; j = c + 1; back = part(v, 0, .16); out = part(v, .18, .46); sort = part(v, .46, .58); ball = part(v, .6, .66); fall = part(v, .68, 1); if (st === 3) { t[4] = 1; fall = 1; } }
  else if (st > 3) { const a = P(4, .02, .98), at = i => .86 * Math.sqrt((i - 5) / (TIMES - 5)); for (let i = 0; i < TIMES; i++) t[i] = i < 5 ? 1 : part(a, at(i), at(i) + .14); j = 4; for (let i = 5; i < TIMES; i++) if (a > 0 && a >= at(i)) j = i; out = sort = 1; ball = fall = 0; }
  const k = A.k[j], r1 = q.c * .43, r2 = q.e * .43;

  if (upper > 0) group(g, upper, () => {
    // 箱（母集団）と標本の枠
    frame(g, q.bx - q.m / 2, q.by - q.m / 2, BC * q.c + q.m, BR * q.c + q.m, POP, { fill: '#e9eef6' });
    const rows = n / 10; if (st > 0) group(g, st < 1 ? part(st, 0, .15) : 1, () => frame(g, q.sx - q.m / 2, q.sy - q.m / 2, 10 * q.e + q.m, rows * q.e + q.m, SMP, { fill: '#f3effc' }));
    // 取り出した玉は箱からなくなり、あとに穴が残る
    const gone = new Map(); A.pick[j].forEach((b, i) => { const d = part(out * (n > 10 ? 1.5 : 1.9), i / n * (n > 10 ? .5 : .9), i / n * (n > 10 ? .5 : .9) + 1); if (d > 0) gone.set(b, [i, ease(d)]); });
    const old = new Map(); if (back >= 0 && back < 1) A.pick[j - 1].forEach((b, i) => old.set(b, [i, 1 - ease(back)]));
    const order = v => { const b = v.filter(i => M.box[i]), w = v.filter(i => !M.box[i]), m = new Map(); [...b, ...w].forEach((i, a) => m.set(i, a)); return m; }, O = order(A.pick[j]), Q = old.size ? order(A.pick[j - 1]) : null;
    const Bk = [], Wh = [], hole = [], mB = [], mW = [];
    for (let i = 0; i < M.ALL; i++) if (gone.has(i) || old.has(i)) hole.push(q.slot(i)); else (M.box[i] ? Bk : Wh).push(q.slot(i));
    const fly = (i, d, a) => { const p = q.slot(i); return [mv(p[0], a[0], d), mv(p[1], a[1], d), mv(r1, r2, d)]; };
    gone.forEach(([a, d], i) => { const c0 = q.cell(a), c1 = q.cell(O.get(i)), z = ease(sort), y = fly(i, d, [mv(c0[0], c1[0], z), mv(c0[1], c1[1], z)]); (M.box[i] ? mB : mW).push(y); });
    old.forEach(([, d], i) => (M.box[i] ? mB : mW).push(fly(i, d, q.cell(Q.get(i)))));
    dots(g, hole, r1 * .5, '#c3cedf'); const sw = clamp(q.c * .09, .7, 1.6);
    dots(g, Wh, r1 - sw / 2, '#fff', '#64748b', sw); dots(g, Bk, r1, INK);
    const each = (L, fill) => { if (!L.length) return; if (L.every(p => Math.abs(p[2] - r2) < .01)) return fill ? dots(g, L, r2 - sw, '#fff', '#64748b', sw * 1.5) : dots(g, L, r2, INK); L.forEach(p => fill ? dots(g, [p], p[2] - sw / 2, '#fff', '#64748b', sw) : dots(g, [p], p[2], INK)); };
    each(mW, true); each(mB, false);
  });
  if (upper > .5) {
    put(g, q.bx - q.m / 2, q.top - 1.0 * f, '箱（母集団）', { anchor: 'l', bold: true, color: POP });
    if (st === 0) [['白玉', M.ALL - M.BLACK], ['黒玉', M.BLACK]].forEach(([t, v], i) => { const y = q.by + (.5 + 1.7 * i) * f, x = q.sx + .1 * f, z = .42 * f; dots(g, [[x, y]], z, i ? INK : '#fff', i ? INK : '#64748b', 1.5 * u); put(g, x + .8 * f, y, `${t} ${v} 個`, { anchor: 'l', bold: true }); });
    if (st > .1) put(g, q.sx - q.m / 2, q.top - 1.0 * f, `標本 ${n} 個`, { anchor: 'l', bold: true, color: SMP });
    if (sort > .9 && st <= 4) put(g, q.sx - q.m / 2, q.sy + n / 10 * q.e + q.m / 2 + .85 * f, `黒玉 ${k} 個`, { anchor: 'l', bold: true });
  }

  /* 数直線（3本のときは、目盛りの数は下の1本だけ） */
  const fade = P(5, .3, .5), axis = y => { line(g, q.x0 - .5 * f, y, q.x0 + q.wide + .5 * f, y, INK, 1.8); for (let i = 0; i <= 8; i++) line(g, q.X(i / 10), y, q.X(i / 10), y + (i % 2 ? 4 : 7) * u, INK, i === 4 ? 2.6 : 1.5); };
  const roof = cmp > 0 ? mv(q.name + .85 * f, .35 * f, cmp) : q.name + .85 * f;
  if (hot > 0) g.b.push(`<rect x="${R(q.X(M.LO))}" y="${R(roof)}" width="${R(q.X(M.HI) - q.X(M.LO))}" height="${R(q.base - roof)}" fill="${C.band}" fill-opacity="${op(.55 * hot)}"/>`);
  line(g, q.X(M.P), q.base, q.X(M.P), roof, POP, 2.4, true);
  [0, .2, .4, .6, .8].forEach(v => put(g, q.X(v), q.base + 1.05 * f, num(v), { size: v === M.P ? 1.08 : .92, bold: v === M.P, color: v === M.P ? POP : '#334155' }));
  if (cmp <= 0) {
    put(g, q.x0 - .5 * f, q.name, '黒玉の割合', { anchor: 'l', bold: true, size: .95, color: RES });
    put(g, q.X(M.P), q.name, '母集団', { bold: true, size: .95, color: POP });
  }

  /* 積もったボール */
  /* 標本の下 from から出て、箱の下を通って横へ動き、数直線へ落ちる道すじ。t は 0〜1 */
  const lane = q.name - .9 * f, way = (from, to, t) => [mv(from[0], to[0], ease(part(t, .24, .62))), t < .55 ? mv(from[1], lane, ease(part(t, 0, .3))) : mv(lane, to[1], part(t, .55, 1) ** 2)];
  const r = D * .46, pile = (B, n, t, y, from) => {
    const many = {}; B.at.forEach(([x, k], i) => { many[x + '/' + k] = (many[x + '/' + k] || 0) + t[i] ** 3; });
    const on = [], off = []; B.at.forEach(([x, k, c], i) => { if (t[i] <= 0) return; const X = q.X(x) + (c - (Math.max(1, many[x + '/' + k]) - 1) / 2) * D, Y = y - (k + .5) * D; (hot <= 0 || M.inside(B.k[i], n) ? on : off).push(from ? way(from, [X, Y], t[i]) : [X, mv(y - ROWS[NS.indexOf(n)] * D - .5 * f, Y, t[i] ** 2)]); });
    if (off.length) { if (hot < 1) group(g, 1 - hot, () => dots(g, off, r, RES)); group(g, hot, () => dots(g, off, r - .6 * u, '#fff', '#e8a07f', 1.2 * u)); } dots(g, on, r, RES);
  };
  const src = [q.sx - q.m / 2 + 5.9 * f, q.sy + n / 10 * q.e + q.m / 2 + .85 * f];
  NS.forEach((z, i) => { const y = z === n ? lineY : q.line3[i]; if (z === n) { axis(y); pile(A, n, t, y, src); } else if (fade > 0) { group(g, fade, () => axis(y)); const w = P(5, .42, 1); pile(M.draws(z, s.e), z, Array.from({ length: TIMES }, (_, a) => part(w, .7 * a / TIMES, .7 * a / TIMES + .3)), y); } });
  if (cmp > .9) NS.forEach((z, i) => { if (z === n || fade > .9) put(g, q.x0 + q.wide + .5 * f, q.line3[i] - (z === 10 ? 1.5 * D + .9 * f : 1.1 * f), `n=${z}`, { anchor: 'r', bold: true, size: 1.1, color: SMP }); });

  /* 1回の結果が、1個のボールになって落ちる */
  if (ball > 0 && st <= 3) {
    const [ax, k2] = A.at[j], low = [q.X(ax), lineY - (k2 + .5) * D]; let c = 0; for (let i = 0; i < j; i++) if (A.at[i][0] === ax && A.at[i][1] === k2) c++; if (c && fall >= 1) low[0] += c / 2 * D;
    const [x, y] = way(src, low, fall), b = mv(Math.max(r, .42 * f), r, ease(fall)) * ease(ball);
    if (!(st === 3 || t[j])) dots(g, [[x, y]], b, RES);
    if (fall < .6) put(g, x + b + .35 * f, y, num(k / n, 3), { anchor: 'l', bold: true, color: RES }); else { const v = num(k / n, 3), half = (v.length * .26 + .35) * f, X4 = q.X(M.P); put(g, k / n >= M.P ? Math.max(x, X4 + half) : Math.min(x, X4 - half), y - b - .75 * f, v, { bold: true, color: RES }); } // 母集団の線に重ねない
  }
  if (st > 2 && upper > .5) put(g, q.x0 + q.wide + .5 * f, q.name, `${st === 3 ? 5 : t.filter(v => v >= 1).length} 回`, { anchor: 'r', bold: true, color: C.gold });
};
const STEP1 = s => {
  const n = s.n, A = M.draws(n, s.e), k = A.k[0], v = `\\dfrac{${k}}{${n}}=${num(k / n, 3)}`;
  return [
    `箱の中の $${M.ALL}$ 個が母集団。黒玉の割合は<br>$\\dfrac{${M.BLACK}}{${M.ALL}}=${num(M.P)}$`,
    `1回目。箱の中から $${n}$ 個を無作為に取り出す。これが標本で、標本の大きさは $${n}$。`,
    `標本の黒玉の割合は $${v}$。これをボール1個にして、数直線に置く。`,
    `箱にもどして、2回目から5回目も同じように調べる。割合は、取り出すたびに変わる。`,
    `$${TIMES}$ 回くり返す。ボールは、母集団の割合 $${num(M.P)}$ のまわりに積もる。`,
    '標本の大きさが $10$、$40$、$100$ のときを、同じ目盛りでくらべる。大きいほど、せまい所に集まる。',
    `$${num(M.LO)}$ 以上 $${num(M.HI)}$ 未満のボールに色をつけた。標本が大きいほど、1回調べただけでも $${num(M.P)}$ に近くなりやすい。`
  ];
};

/* ==================== 問い2：全体の数を推定 ==================== */
const TAG = C.max, MAXR = M.fish(M.KS[0]).x / M.COLS, SROW = M.CATCH / M.COLS, SEA = '#e3f0f8';
const geoF = (w, h) => {
  const f = fsOf(w, h), top = 3.3 * f, low = 3.35 * f, ch = (h - top - low) / MAXR, cw = Math.min((w - 1.4 * f) / M.COLS, 2.3 * ch), W = cw * M.COLS, x0 = (w - W) / 2, py = top + SROW * ch + 1.9 * f;
  const pw = Math.min(w - .8 * f, 1.25 * W + 2 * f), px = (w - pw) / 2;
  return { f, top, ch, cw, W, x0, px, py, pw, ph: h - py - .5 * f, L: Math.min(cw * .8, ch * 1.75, (pw - 1.6 * f) / 12 * .92), cell: i => [x0 + (i % M.COLS + .5) * cw, top + (Math.floor(i / M.COLS) + .5) * ch], shore: i => [x0 + (i % 12 + .5) * W / 12, top + (Math.floor(i / 12) + .5) * ch] };
};
/** 魚1匹。L は体の長さ、a はかたむき。印は、背中の太い帯（mark 0〜1 でつく） */
const fish = (x, y, L, a, mark) => {
  const h = L * .2, c = mark > .5 ? TAG : '#56719a', f = mark > .5 ? '#fbd9c8' : '#d3dfee', w = R(Math.max(1, L * .05)), z = v => R(v * L);
  return `<g transform="translate(${R(x)} ${R(y)}) rotate(${R(a * 180 / Math.PI)})"><path d="M${z(-.5)} 0C${z(-.3)} ${R(-h * 1.35)} ${z(.1)} ${R(-h * 1.2)} ${z(.3)} ${R(-h * .18)}L${z(.5)} ${R(-h * .95)}V${R(h * .95)}L${z(.3)} ${R(h * .18)}C${z(.1)} ${R(h * 1.2)} ${z(-.3)} ${R(h * 1.35)} ${z(-.5)} 0Z" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>${mark > 0 ? `<path d="M${z(-.14)} ${R(-h * 1.0 * mark)}H${z(.06)}V${R(h * 1.0 * mark)}H${z(-.14)}Z" fill="${TAG}"/>` : ''}<circle cx="${z(-.34)}" cy="${R(-h * .2)}" r="${R(Math.max(.9, L * .035))}" fill="${INK}"/></g>`;
};
/** 長さを示す線。文字は、全体の線では線の中ほど（線を切って置く）、印の線ではすぐ右 */
const span = (g, x1, x2, y, c, t, mid) => { const f = g.fs, e = .32 * f, m = (x1 + x2) / 2, d = mid ? (t.length * .46 + .5) * f : 0; if (mid) { line(g, x1, y, m - d, y, c, 2.6); line(g, m + d, y, x2, y, c, 2.6); } else line(g, x1, y, x2, y, c, 2.6); [x1, x2].forEach(x => line(g, x, y - e, x, y + e, c, 2.6)); put(g, mid ? m : x2 + .5 * f, y, t, { anchor: mid ? 'm' : 'l', bold: true, size: 1.08, color: c }); };
const drawPond = (g, s) => {
  const { st, k } = s, { x, p } = M.fish(k), K = M.lake(k), q = geoF(g.w, g.h), { f, ch, cw } = q, P = (i, a, b) => part(st - i + 1, a, b), rows = x / M.COLS, L = q.L;
  const lift = P(1, .02, .6), mark = P(1, .66, .95), back = P(2, .05, .95), take = P(3, .05, .9), sort = ease(P(4, .1, .8)), lay = P(5, .12, .82), cut = ease(P(5, .84, 1)), word = +(P(6, .3, 1) > 0), water = 1 - P(5, .05, .4);
  const inPond = v => [q.px + .8 * f + v[0] * (q.pw - 1.6 * f), q.py + .35 * f + v[1] * (q.ph - .7 * f)];
  if (water > 0) group(g, water, () => frame(g, q.px, q.py, q.pw, q.ph, POP, { fill: SEA, r: 1.3 * f }));
  if (water > .5) put(g, q.px + .5 * f, q.py - .85 * f, `池の魚（母集団） x 匹`, { anchor: 'l', bold: true, color: POP });
  if (st > 2 && st <= 5) group(g, P(3, .0, .2) * (st > 4 ? 1 - P(5, .8, .95) : 1), () => frame(g, q.x0 - 3 * g.u, q.top - 2 * g.u, q.W + 6 * g.u, SROW * ch + 4 * g.u, SMP, { fill: '#f6f2fd' }));
  if (st > .6 && st < 1.2 || st === 1) put(g, q.x0, q.top - 1.05 * f, `印をつけた魚 ${M.MARK} 匹`, { anchor: 'l', bold: true, color: TAG });

  /* 標本は、上の2段。残りの魚は、印のあるものを左の p 列に、ないものを右に並べる */
  const got = new Map(K.got.map((v, i) => [v, i])), to = new Map(), L1 = [], L2 = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < M.COLS; c++) (c < p ? L1 : L2).push(r * M.COLS + c);
  const put1 = K.got.filter(v => v < M.MARK), put2 = K.got.filter(v => v >= M.MARK), rest = Array.from({ length: x }, (_, i) => i).filter(v => !got.has(v));
  // 池の上のほうにいる魚から順に、上の段へ。同じ段では左から（動く道すじがなるべく交わらないように）
  const tidy = (L, c) => { const a = [...L].sort((i, j) => K.b[i][1] - K.b[j][1]), o = []; for (let i = 0; i < a.length; i += c) o.push(...a.slice(i, i + c).sort((i, j) => K.b[i][0] - K.b[j][0])); return o; };
  [...put1, ...tidy(rest.filter(v => v < M.MARK), p)].forEach((v, i) => to.set(v, L1[i])); [...put2, ...tidy(rest.filter(v => v >= M.MARK), M.COLS - p)].forEach((v, i) => to.set(v, L2[i]));
  // 印の列と、そうでない列の色わけ（境目が1本の線になる）
  if (lay > .9) { const o = ease(P(5, .76, .95)); g.b.push(`<rect x="${R(q.x0)}" y="${R(q.top)}" width="${R(p * cw)}" height="${R(rows * ch)}" fill="${TAG}" fill-opacity="${op(.13 * o)}"/>`); }
  const still = [], move = [];
  for (let v = 0; v < x; v++) {
    const a = inPond(K.a[v]), b = inPond(K.b[v]); let w = a, t = K.tilt[v], hot = false;
    if (v < M.MARK && st < 2) { const d = ease(part(lift * 1.4, v / M.MARK * .4, v / M.MARK * .4 + 1)), h = q.shore(v), e = ease(back); w = [mv(a[0], h[0], d), mv(a[1], h[1], d)]; w = [mv(w[0], b[0], e), mv(w[1], b[1], e)]; t *= 1 - d * (1 - e); hot = d > 0; }
    else if (st < 2) { const e = ease(back), z = Math.sin(Math.PI * back) * .35 * f; w = [mv(a[0], b[0], e) + z * Math.cos(v * 2.4), mv(a[1], b[1], e) + .5 * z * Math.sin(v * 2.4)]; }
    else if (got.has(v)) { const i = got.get(v), d = ease(part(take * 1.4, i / M.CATCH * .4, i / M.CATCH * .4 + 1)), c0 = q.cell(i), c1 = q.cell(to.get(v)), h = [mv(c0[0], c1[0], sort), mv(c0[1], c1[1], sort)]; w = [mv(b[0], h[0], d), mv(b[1], h[1], d)]; t *= 1 - d; hot = d > 0; }
    else { const i = to.get(v), z = K.b[v][1] * .5, d = ease(part(lay * 1.5, z, z + 1)), h = q.cell(i); w = [mv(b[0], h[0], d), mv(b[1], h[1], d)]; t *= 1 - d; }
    (hot ? move : still).push(fish(w[0], w[1], L, t, v < M.MARK ? mark : 0));
  }
  g.b.push(still.join(''), move.join(''));
  // 長さの線：上が標本、下が池全体。どちらも、オレンジが印のある魚の幅
  const xe = q.x0 + q.W, xp = q.x0 + p * cw; if (st > 2.9) span(g, q.x0, xe, q.top - 2.4 * f, SMP, `標本 ${M.CATCH} 匹`, true); if (sort >= 1) span(g, q.x0, xp, q.top - .85 * f, TAG, `印 ${k} 匹`);
  if (cut > 0) { // 標本の枠、全体の枠、境目の線
    const B = q.top + rows * ch, xb = xp;
    group(g, cut, () => { frame(g, q.x0 - 3 * g.u, q.top - 3 * g.u, q.W + 6 * g.u, rows * ch + 6 * g.u, POP, { w: 2.8 }); frame(g, q.x0 - .2 * g.u, q.top - .2 * g.u, q.W + .4 * g.u, SROW * ch, SMP, { w: 2.8, r: 3 * g.u }); });
    line(g, xb, q.top, xb, mv(q.top, B, cut), TAG, 3.4);
    span(g, q.x0, xe, B + 2.55 * f, POP, '池全体 x 匹', true); if (word > 0) span(g, q.x0, xb, B + 1.05 * f, TAG, `印 ${M.MARK} 匹`);
  }
};
const STEP2 = s => { const { k } = s, { x } = M.fish(k), r = `\\dfrac{${k}}{${M.CATCH}}=${MA.frac(k / M.CATCH).replace('\\frac', '\\dfrac')}`; return [
  '池の魚は泳ぎまわるので、全部は数えられない。一部をつかまえて、全体の数 $x$ を推定する。',
  `$${M.MARK}$ 匹をつかまえて、印をつける。`,
  '池にもどす。数日たつと、印のついた魚は池全体にまざる。',
  `$${M.CATCH}$ 匹を無作為につかまえる。これが標本で、池の魚全体が母集団。`,
  `標本を、印のある魚とない魚に分けて並べる。印のある魚の割合は $${r}$。`,
  '母集団でも、印の割合は標本と同じと考える。同じ幅に並べると、境目が1本の線でつながる。',
  `印の数と全体の数の比が、標本と母集団で等しいから<br>$${k}:${M.CATCH}=${M.MARK}:x$、${'$'}{x=\\dfrac{${M.CATCH}\\times${M.MARK}}{${k}}=${x}}$（匹）`
]; };

/* ==================== 文章 ==================== */
MA.define({
  id: 'j3-sampling', subject: 'J3', unit: '標本調査',
  title: '標本調査と母集団の推定',
  lead: '箱から玉を無作為に取り出すことを50回くり返し、黒玉の割合をボールにして積む。標本が大きいほど、母集団の割合の近くに集まる。同じ考え方で、池の魚の数を推定する。',
  problem: s => s.m === 'size' ? `白玉 $${M.ALL - M.BLACK}$ 個と黒玉 $${M.BLACK}$ 個の箱から無作為に $n$ 個を取り出し、もどす。$${TIMES}$ 回行うと、黒玉の割合の散らばりは $n$ でどう変わるか。`
    : `池の魚 $${M.MARK}$ 匹に印をつけてもどした。数日後、無作為につかまえた $${M.CATCH}$ 匹のうち $${s.k}$ 匹に印があった。池の魚の数 $x$ を推定しなさい。`,
  vary: s => s.m === 'size' ? `$n$（標本の大きさ）を $10,\\ 40,\\ 100$${s.st < 4 ? '' : ' と、実験のやり直し'}` : '標本の中の、印のついた魚の数を $4,\\ 6,\\ 8$ 匹（$5$ 段階目から）',
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'size', options: [['size', '標本の大きさ'], ['fish', '全体の数を推定']] },
    { key: 'n', type: 'choice', label: '$n$（標本の大きさ）', init: 10, options: NS.map(n => [n, String(n)]), when: is('size') },
    { key: 'st', type: 'step', init: 0, ms: (i, s) => (s.m === 'size' ? [0, 2400, 3000, 8000, 8000, 3400, 1000] : [0, 3000, 3400, 2600, 1600, 3600, 900])[i], steps: s => s.m === 'size' ? STEP1(s) : STEP2(s) },
    { key: 'e', label: '実験のやり直し', name: '実験の番号', min: 1, max: EX, step: 1, init: 1, marks: [1, 2, 3, 4, 5], show: v => `${v}\\text{ 回目}`, when: s => s.m === 'size' && s.st >= 4 },
    { key: 'k', label: '標本の中の印の数', name: '標本の中の印の数', min: M.KS[0], max: M.KS[2], step: 2, init: M.KS[0], marks: M.KS, show: v => `${v}\\text{ 匹}`, when: s => s.m === 'fish' && s.st >= 4 }
  ],
  plots: [
    { ratio: 1, when: is('size'), view, draw: drawBox },
    { ratio: 1, when: is('fish'), view, draw: drawPond }
  ],
  thumb: { n: 100, st: 5 }, thumbPlot: 0,
  readout: s => {
    if (s.m === 'fish') { const { k, x } = M.fish(s.k); return s.st < 4 ? [] : [['標本での、印のある魚の割合', `$\\dfrac{${k}}{${M.CATCH}}=${num(k / M.CATCH)}$`, TAG], ...(s.st < 6 ? [] : [['池の魚の数（推定）', `およそ $${x}$ 匹`, POP]])]; }
    return s.st < 2 || s.st >= 5 ? [] : s.st < 4 ? [['1回目の標本での黒玉の割合', `$${num(M.draws(s.n, s.e).k[0] / s.n, 3)}$`, RES]] : [[`$${TIMES}$ 回の割合`, `最小 $${num(M.draws(s.n, s.e).min, 3)}$、最大 $${num(M.draws(s.n, s.e).max, 3)}$`, RES]];
  },
  table: (s, on) => {
    if (s.m !== 'size' || s.st < 5) return null; const D = NS.map(n => M.draws(n, s.e)), six = s.st >= 6;
    return { title: `$${TIMES}$ 回の結果`, head: ['$n$', '割合の範囲', ...(six ? [`$${num(M.LO)}$ 以上<br>$${num(M.HI)}$ 未満`] : [])],
      rows: NS.map((n, i) => [`$${n}$`, six ? `$${num(D[i].max - D[i].min, 3)}$` : { calc: 'r' + n, label: `$${num(D[i].max, 3)}-${num(D[i].min, 3)}$`, value: `$${num(D[i].max - D[i].min, 3)}$` }, ...(six ? [{ calc: 'c' + n, label: '回数', ask: 'を数える', value: `$${D[i].near}$ 回` }] : [])]),
      note: NS.every(n => on((six ? 'c' : 'r') + n)) ? `標本が大きいほど、割合は $${num(M.P)}$ の近くに集まる。` : '' };
  },
  points: [
    '標本は、<b>無作為に</b>（くじや乱数などで、かたよりなく）選ぶ。',
    '標本での割合は、取り出すたびに変わる。標本が大きいほど、母集団での割合に近くなりやすい。',
    '無作為に選んだ標本なら、母集団での割合は、標本での割合とほぼ等しいと考えて推定する。',
    '（標本の印の数）：（標本の大きさ）＝（全体の印の数）：（全体の数）'
  ],
  exercises: [
    { level: '基本', q: '全校生徒 $600$ 人の、1日の読書時間を標本調査で調べる。標本の選び方として適切なものを1つ選びなさい。<br>ア　図書委員の $50$ 人を選ぶ。<br>イ　朝、早く登校した $50$ 人を選ぶ。<br>ウ　全員に番号をつけ、乱数を使って $50$ 人を選ぶ。<br>エ　調査に答えたい人を $50$ 人募集する。', hint: 'どの生徒も、同じ起こりやすさで選ばれるものはどれか。',
      a: '<p>ア：本が好きな人が多いかもしれない。イ、エ：選ばれやすい人と選ばれにくい人がいる。どれも、かたよりが出るおそれがある。</p><p>ウは無作為に選んでいる。答え　ウ</p>' },
    { level: '基本', q: '白玉と赤玉が合わせて $400$ 個入った袋がある。よくかき混ぜて $30$ 個を無作為に取り出すと、赤玉が $12$ 個あった。袋の中の赤玉は、およそ何個と考えられるか。', hint: '袋全体でも、赤玉の割合は標本と同じと考える。',
      a: '<p>標本での赤玉の割合は $\\dfrac{12}{30}=\\dfrac25$。</p><p>$400\\times\\dfrac25=160$ から、およそ $160$ 個。</p>' },
    { level: '標準', q: '湖の魚の数を調べるため、$90$ 匹をつかまえ、印をつけてもどした。$1$ 週間後に $60$ 匹を無作為につかまえると、印のついた魚が $8$ 匹いた。湖の魚の数を推定し、十の位を四捨五入して答えなさい。', hint: '湖の魚の数を $x$ 匹として、（印の数）：（全体の数）の比の式をつくる。',
      a: '<p>$8:60=90:x$ から $8x=5400$、$x=675$。</p><p>十の位を四捨五入して、およそ $700$ 匹。</p>' },
    { level: '標準', q: '箱に白玉だけがたくさん入っている。この箱に黒玉を $60$ 個入れ、よくかき混ぜてから $45$ 個を無作為に取り出すと、黒玉が $5$ 個あった。はじめに箱に入っていた白玉は、およそ何個と考えられるか。', hint: '取り出した玉の中の、黒玉と白玉の数の比を考える。',
      a: '<p>取り出した白玉は $45-5=40$ 個。はじめの白玉を $x$ 個とすると、<br>$5:40=60:x$ から $x=480$。およそ $480$ 個。</p><p>$5:45=60:x$ とすると、$x$ は黒玉もふくめた数になる。</p>' },
    { level: '発展', q: '白玉と黒玉が合わせて $750$ 個入った箱がある。$10$ 個を無作為に取り出して黒玉を数え、もとにもどすことを $5$ 回行うと、黒玉は順に $3,\\ 5,\\ 2,\\ 6,\\ 4$ 個だった。<br>(1) 1回分の結果だけで箱の黒玉の数を推定するとき、いちばん多い推定といちばん少ない推定の差は何個か。<br>(2) $5$ 回分を合わせて、大きさ $50$ の標本とみる。箱の黒玉は、およそ何個と考えられるか。<br>(3) (1) のような1回分だけの推定と (2) の推定では、どちらが信頼できるといえるか。理由もいいなさい。', hint: '(1) 割合がいちばん大きい回と小さい回を使う。(3) 標本の大きさを比べる。',
      a: '<p>(1) 多いのは $750\\times\\dfrac6{10}=450$ 個、少ないのは $750\\times\\dfrac2{10}=150$ 個。差は $300$ 個。</p><p>(2) 黒玉は合わせて $3+5+2+6+4=20$ 個。$750\\times\\dfrac{20}{50}=300$ から、およそ $300$ 個。</p><p>(3) (2) の推定。標本が大きいほど、標本での割合は母集団での割合に近くなりやすいから。</p>' }
  ]
});
})();
