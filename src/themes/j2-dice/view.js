(() => {
const { C, num, clamp, prog, round } = MA, M = MA.math['j2-dice'], { N } = M, is = m => s => s.m === m;
const A = C.main, B = C.max, K = C.gold, INK = '#22304d', GREY = '#5b6780', LINE = '#94a3b8', F = { fixed: true };
const R = v => round(v, 1), op = v => round(clamp(v, 0, 1), 3), mix = (a, b, t) => a + (b - a) * t, mixP = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
/* 図の座標は画面のpx。左上が (0, 0)、下が正。Q で作図の座標に直す */
const view = (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] }), Q = (g, [x, y]) => [x, g.h - y];
const txt = (g, x, y, t, o) => g.text(x, g.h - y, t, { ...F, ...o });
/** 中心 p、1辺 a の正方形を、左へ t 回してかく */
const sq = (g, [x, y], a, t, o) => { const c = Math.cos(t) * a / 2, s = Math.sin(t) * a / 2; g.poly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => Q(g, [x + u * c + v * s, y - u * s + v * c])), o); };

/* ---------- さいころの絵 ---------- */
const q = .5, PIP = { 1: [[0, 0]], 2: [[-q, q], [q, -q]], 3: [[-q, q], [0, 0], [q, -q]], 4: [[-q, -q], [q, q], [-q, q], [q, -q]], 5: [[-q, -q], [q, q], [-q, q], [q, -q], [0, 0]], 6: [[-q, -q], [q, q], [-q, q], [q, -q], [-q, 0], [q, 0]] };
/** 1つの面。r は半分の大きさ、t は左へ回した角 */
const face = (g, v, [x, y], r, c, o = 1, t = 0) => { if (o <= 0) return; g.top.push(`<g opacity="${op(o)}" transform="translate(${R(x)} ${R(y)}) rotate(${R(-t * 180 / Math.PI)})"><rect x="${R(-r)}" y="${R(-r)}" width="${R(2 * r)}" height="${R(2 * r)}" rx="${R(r * .3)}" fill="#fff" stroke="${c}" stroke-width="${R(Math.max(1.2, r * .13))}"/>${PIP[v].map(d => `<circle cx="${R(d[0] * r)}" cy="${R(d[1] * r)}" r="${round(r * (v === 1 ? .26 : .18), 2)}" fill="${c}"/>`).join('')}</g>`); };
/** 見取図。vs は上・左・右の面の目 */
const dieArt = (g, [x, y], r, vs, c, o) => {
  const cam = MA.cam(Math.PI / 4, .55), p = (a, b, z) => { const v = cam([a, b, z]); return `${R(x + v[0] * r)} ${R(y - v[1] * r)}`; };
  const S = [[(u, v) => p(u, v, 1), '#fff'], [(u, v) => p(1, u, v), '#e8edf5'], [(u, v) => p(-u, 1, v), '#d5dde9']];
  g.b.push(`<g opacity="${op(o)}">${S.map(([f, fill], i) => `<path d="M${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(e => f(...e)).join('L')}Z" fill="${fill}" stroke="${c}" stroke-width="${R(r * .05)}" stroke-linejoin="round"/>` + PIP[vs[i]].map(([a, b]) => `<path d="M${Array.from({ length: 24 }, (_, n) => f(a + (vs[i] === 1 ? .27 : .18) * Math.cos(n * Math.PI / 12), b + (vs[i] === 1 ? .27 : .18) * Math.sin(n * Math.PI / 12))).join('L')}Z" fill="${c}"/>`).join('')).join('')}</g>`);
};
/** 表の左上のます。ななめの線の左下が A（行）、右上が B（列） */
const corner = (g, x, y, a, o) => { if (o <= .5) return; g.seg(Q(g, [x - a * .34, y - a * .34]), Q(g, [x + a * .42, y + a * .42]), { color: LINE, w: 1.6 }); txt(g, x - a * .2, y + a * .22, 'A', { bold: true, size: 1.15, color: A }); txt(g, x + a * .24, y - a * .2, 'B', { bold: true, size: 1.15, color: B }); };

/* ---------- 問い1：2つのさいころ ---------- */
/** th だけ回した表が、見出しのさいころごと枠に入るときの、1ますの大きさ a と中心 c */
const fitD = (w, h, f, th) => {
  const ps = [[.5, .5], [.5, 6.5], [6.5, .5], [6.5, 6.5]].map(p => [...M.spin(...p, th), 0]).concat([[0, 1], [0, 6], [1, 0], [6, 0]].map(p => [...M.spin(...p, th), .48])), b = i => [Math.min(...ps.map(p => p[i] - p[2])), Math.max(...ps.map(p => p[i] + p[2]))], [x0, x1] = b(0), [y0, y1] = b(1), m = .45 * f, a = Math.min((w - 2 * m) / (x1 - x0), (h - 2 * m) / (y1 - y0));
  return { a, c: [w / 2 - a * (x0 + x1) / 2, h / 2 + a * (y0 + y1) / 2] };
};
/** 積んだ図の、1ますの大きさと床の高さ */
const layD = (w, h, f) => { const ah = Math.min((w - .9 * f) / 11, (h - 3.4 * f) / 6); return { ah, base: (h + 6 * ah - 2.3 * f) / 2 }; };
const drawD = (g, s) => {
  const { st, k } = s, f = g.fs, w = g.w, h = g.h, L = layD(w, h, f), P = (i, a, b) => prog(st, i, a, b);
  const rot = P(3, .05, .95), th = Math.PI / 4 * rot, { a: a0, c: c0 } = fitD(w, h, f, th), at = (i, j) => { const [x, y] = M.spin(i, j, th); return [c0[0] + a0 * x, c0[1] - a0 * y]; };
  const col = n => w / 2 + (n - 7) * L.ah, ax = Math.max(1 - P(1, 0, .2), P(4, .36, .46));
  // 和の目盛り。はじめと、積んでから
  if (ax > 0) { if (st > 3) g.seg(Q(g, [col(2) - L.ah / 2, L.base]), Q(g, [col(12) + L.ah / 2, L.base]), { color: INK, w: 2.4, op: op(ax) }); if (ax > .5) { for (let n = 2; n <= 12; n++) { const on = st > 3 && n === k; txt(g, col(n), L.base + .95 * f, num(n), { size: on ? 1.15 : 1, bold: on, color: on ? K : INK }); } txt(g, w / 2, L.base + 2.25 * f, '目の数の和', { size: .95, color: GREY }); } }
  if (st < 1) { // さいころと、11通りの和の箱
    const o = 1 - P(1, 0, .2), y = L.base - L.ah, r = Math.min(w * .13, y * .26), cy = y * .5; if (o > 0) {
      for (let n = 2; n <= 12; n++) { sq(g, [col(n), L.base - L.ah / 2], L.ah, 0, { fill: '#eef2f8', fop: 1, color: LINE, w: 1.8, op: op(o) }); if (o > .5) txt(g, col(n), L.base - L.ah / 2, '？', { size: .95, color: GREY }); }
      [[-1, [2, 3, 1], A, 'A'], [1, [4, 2, 1], B, 'B']].forEach(([e, v, c, t]) => { const x = w / 2 + e * r * 1.75; dieArt(g, [x, cy], r, v, c, o); if (o > .5) txt(g, x + e * r * 1.85, cy, t, { bold: true, size: 1.5, color: c }); });
      if (o > .5) txt(g, w / 2, cy, '+', { size: 1.7, bold: true, color: INK }); }
    if (st <= 0) return;
  }
  // 見出しのさいころ
  const hd = P(1, .15, .4) * (1 - P(4, 0, .15)), spread = P(4, 0, .2), up = P(4, .12, .28), fit = P(4, .22, .4), a = mix(a0, L.ah, fit), gap = (L.base - .4 * f) / 6, t1 = th * (1 - up);
  if (hd > 0) { for (let i = 1; i <= 6; i++) { face(g, i, at(i, 0), a0 * .34, A, hd, th); face(g, i, at(0, i), a0 * .34, B, hd, th); } if (rot < .2) corner(g, ...at(0, 0), a0, hd); }
  // 36ます
  const hot = P(2, .75, 1), less = P(6, .1, .8), num0 = 1 - P(5, .05, .3), pair = P(5, .3, .6), cells = M.CELLS.map((c, n) => {
    const p0 = at(c.a, c.b), x = mix(p0[0], col(c.s), spread), u = clamp((P4(st) - .42 - c.k * .075) / .2, 0, 1), y1 = L.base - (c.k + .5) * L.ah;
    const d = k - c.s, v = d === 0 ? hot : d > 0 ? clamp(less * (k - 1) - d + 1, 0, 1) : 0;
    return { ...c, p: [x, mix(mix(p0[1], L.base - 3 * gap - (c.b - c.a) / 2 * gap, fit), y1, u * u)], v, o: st < 1 ? P(1, .3 + (c.a - 1) * .09 + (c.b - 1) * .022, .42 + (c.a - 1) * .09 + (c.b - 1) * .022) : 1, t: P(2, (c.s - 2) * .055, .12 + (c.s - 2) * .055) };
  }).sort((x, y) => x.v - y.v);
  for (const c of cells) { if (c.o <= 0) continue; sq(g, c.p, a, t1, { fill: c.v > 0 ? '#fff' : '#f4f7fb', fop: 1, color: LINE, w: 1.7, op: op(c.o) }); if (c.v > 0) sq(g, c.p, a, t1, { fill: C.band, fop: op(c.v * .8), color: K, w: 2.6, op: op(c.v) });
    if (c.t > .5 && num0 > .5) txt(g, ...c.p, num(c.s), { size: a * .44 / f, bold: c.v > .5, color: c.v > .5 ? K : INK });
    if (pair > 0 && c.v > 0) { const r = a * .195; face(g, c.a, [c.p[0] - a * .235, c.p[1]], r, A, pair * c.v); face(g, c.b, [c.p[0] + a * .235, c.p[1]], r, B, pair * c.v); } }
};
/** 段階4の進み具合（なめらかにする前の値。落ちる動きは、ますごとに加速させる） */
const P4 = st => clamp(st - 3, 0, 1);
const STEPD = s => [
  '和は $2$ から $12$ までの $11$ 通り。どの和も起こりやすさは同じで、確率は $\\dfrac{1}{11}$ だろうか。',
  'Aの目 $1$ つに、Bの目が $6$ 通りずつある。<br>$6\\times6=36$（通り）で、どのますも同じ起こりやすさ。',
  `ますに和を書く。和が $${s.k}$ になるますは${M.eq(s.k) > 1 ? '、ななめに並んでいる' : ' $1$ つだけある'}。`,
  '表を回すと、和が同じますは、たての列にそろう。',
  '落として積むと、山の形になる。和によって、ますの数がちがう。だから $\\dfrac{1}{11}$ ではない。',
  `36ますは同じ起こりやすさだから、ますの数で確率が決まる。<br>$\\dfrac{\\text{和が }${s.k}\\text{ のますの数}}{36}$`,
  `和が $${s.k}$ 以下の確率は、左はしから $${s.k}$ の列までのますを、全部数える。`
];

/* ---------- 問い2：くじを引く順番 ---------- */
/** くじ1本。当たりは「当」の字と金色 */
const card = (g, n, win, [x, y], r, o = 1) => { if (o <= 0) return; const e = r * .84; g.top.push(`<rect x="${R(x - e)}" y="${R(y - r)}" width="${R(2 * e)}" height="${R(2 * r)}" rx="${R(r * .16)}" fill="${win ? K : '#fff'}" stroke="${win ? K : GREY}" stroke-width="${R(1.9 * g.u)}" opacity="${op(o)}"/>`); if (o < .5) return;
  const z = r / g.fs, c = win ? '#fff' : INK; if (win) { raw(g, x, y - r * .42, '当', r * .78, c); raw(g, x, y + r * .48, num(n), r * .88, c); } else raw(g, x, y + r * .02, num(n), r * .96, c); };
/** ふちどりのない文字（色のついた札の上に置く） */
const raw = (g, x, y, t, z, c) => { if (!g.mute) g.top.push(`<text x="${R(x)}" y="${R(y + z * .36)}" text-anchor="middle" font-size="${R(z)}" font-weight="700" fill="${c}">${t}</text>`); };
const layL = (w, h, f, gp) => { const m = .45 * f, a1 = (Math.min(w, h) - 2 * m) / 6, a2 = Math.min((h - 2 * m) / 6.45, (w - 2 * m - 3.5 * f) / 6), a = mix(a1, a2, gp), W = mix(6 * a1, 6 * a2 + 3.5 * f, gp), H = mix(6 * a1, 6.45 * a2, gp); return { a, x: (w - W) / 2, y: (h - H) / 2 }; };
const drawL = (g, s) => {
  const { st, w: k } = s, f = g.fs, w = g.w, h = g.h, P = (i, a, b) => prog(st, i, a, b), gp = P(5, .05, .6) * (1 - P(6, 0, .16)), L = layL(w, h, f, gp), { a } = L;
  const at = (i, j) => [L.x + (j + .5) * a, L.y + (i + .5) * a + (i > k ? .45 * a * gp : 0)];
  const mv = P(1, .03, .22), sw = P(1, .22, .5) * Math.PI / 2, cw = Math.min((w - f) / 5, h * .34), c0 = n => [w / 2 + (n - 3) * cw, h * .36];
  if (st < 1) { const o = 1 - P(1, 0, .15); if (o > .5) { const y = h * .36 - cw * .5, x0 = c0(1)[0] - cw * .4, x1 = c0(k)[0] + cw * .4; g.poly([[x0, y + 2], [x0, y - .4 * f], [x1, y - .4 * f], [x1, y + 2]].map(p => Q(g, p)), { close: false, color: K, w: 2.4 }); txt(g, (x0 + x1) / 2, y - 1.15 * f, '当たり', { bold: true, size: 1.1, color: K }); }
    if (o > 0) [[-1, A, 'A', '先に引く'], [1, B, 'B', '後に引く']].forEach(([e, c, t, u]) => { const r = cw * .42, x = w / 2 + e * cw * 1.1 - 1.2 * f, y = h * .8; g.rect(x - r * .84, h - y - r, r * 1.68, 2 * r, { fill: c, fop: .07, color: c, w: 2.4, dash: true, op: op(o) }); if (o > .5) { txt(g, x, y, t, { bold: true, size: 1.5, color: c }); txt(g, x + r * .84 + .4 * f, y, u, { anchor: 'l', size: .95, color: c, bold: true }); } }); }
  const del = P(2, .1, .75), ra = P(3), cb = P(4), sp = P(6, .1, 1), fadeA = 1 - .68 * P(4, 0, .3);
  corner(g, ...at(0, 0), a, P(1, .45, .6));
  // ます
  for (let i = 1; i <= N; i++) for (let j = 1; j <= N; j++) { const e = .5 + (i - 1) * .08 + (j - 1) * .025, o = P(1, e, e + .1), p = at(i, j); if (o <= 0) continue;
    if (i === j) { if (del < 1) sq(g, p, a, 0, { fill: '#f4f7fb', fop: 1, color: LINE, w: 1.7, op: op(o * (1 - del)) }); if (del > 0) g.seg(Q(g, [p[0] - a * .3, p[1] - a * .3]), Q(g, [p[0] - a * .3 + a * .6 * del, p[1] - a * .3 + a * .6 * del]), { color: LINE, w: 2.2 }); continue; }
    sq(g, p, a, 0, { fill: '#f4f7fb', fop: 1, color: LINE, w: 1.7, op: op(o) }); }
  const back = P(6, .05, .2);
  for (const c of M.LOT) { const p = at(c.a, c.b), vA = c.a <= k ? clamp(ra * (k + 1) - c.a + 1 - c.b * .1, 0, 1) : 0, vB = c.b <= k ? clamp(cb * (k + 1) - c.b + 1 - c.a * .1, 0, 1) : 0;
    if (vB > 0) sq(g, p, a, 0, { fill: B, fop: op(.34 * vB), color: B, w: 2.6, op: op(vB) });
    if (back > 0 && c.a <= k && c.b > k) sq(g, p, a * .86, 0, { color: A, w: 1.8, dash: true, op: op(.6 * back) }); // 回す前の場所
    if (vA > 0 && back < 1) sq(g, p, a * .86, 0, { fill: A, fop: op(.34 * vA * fadeA), color: A, w: 2.4, op: op(vA * (1 - back)) }); }
  // 当たりの行を、ななめの空きますを中心に90°回す
  if (back > 0) for (let i = 1; i <= k; i++) { const z = clamp(sp * (1 + .8 * (k - 1)) - (i - 1) * .8, 0, 1), t = Math.PI / 2 * (z * z * (3 - 2 * z));
    for (let j = 1; j <= N; j++) if (j !== i) { const [x, y] = M.turn(i, j, t); sq(g, [L.x + (x + .5) * a, L.y + (y + .5) * a], a * .86, -t, { fill: A, fop: .11, color: A, w: 2.6, op: op(back) }); }
    const p = at(i, i); g.pt(...Q(g, p), { color: A, r: 5 * back }); }
  // くじの札
  for (let n = 1; n <= N; n++) { const r = mix(cw * .44, a * .4, mv), win = n <= k; card(g, n, win, mixP(c0(n), at(0, n), mv), r); if (sw >= 1.57) card(g, n, win, at(n, 0), r); else if (sw > 0) card(g, n, win, [L.x + (n * Math.cos(sw) + .5) * a, L.y + (n * Math.sin(sw) + .5) * a], r); }
  // A が当たった行と、はずれた行
  if (gp > .6) [[1, k, 'A', '当たり', A], [k + 1, N, 'A', 'はずれ', GREY]].forEach(([i, j, t, u, c]) => { const x = at(i, N)[0] + a * .5 + .35 * f, y0 = at(i, 1)[1] - a * .44, y1 = at(j, 1)[1] + a * .44, y = (y0 + y1) / 2; g.seg(Q(g, [x, y0]), Q(g, [x, y1]), { color: c, w: 3.4 }); txt(g, x + .35 * f, y - .6 * f, 'Aが', { anchor: 'l', bold: true, size: .95, color: c }); txt(g, x + .35 * f, y + .6 * f, u, { anchor: 'l', bold: true, size: .95, color: c }); });
};
const STEPL = s => [
  '先に引く人は、くじが全部残っている。Aのほうが当たりやすいだろうか。',
  'Aが引くくじを行、Bが引くくじを列にして、表をつくる。',
  'Aが引いたくじを、Bは引けない。ななめの $5$ ますを消すと、残りは $20$ ます。どれも同じ起こりやすさ。',
  'Aが当たるのは、Aのくじが当たりの行のます。',
  'Bが当たるのは、Bのくじが当たりの列のます。',
  `Aが当たった行では、Bの当たりは $${s.w - 1}$ ます${s.w > 1 ? 'にへる' : 'になる'}。はずれた行では、$${s.w}$ ますのまま。`,
  'Aの当たりの行を、ななめの空いた所を中心に回すと、Bの当たりの列にぴったり重なる。ますの数は同じ。'
];

/* ---------- 文章 ---------- */
const fr = (n, d) => { const q = M.gcd(n, d), a = `\\dfrac{${n}}{${d}}`; return n === d ? `$${a}=1$` : q > 1 ? `$${a}=\\dfrac{${n / q}}{${d / q}}$` : `$${a}$`; };
/** 1つのことがらを1列にして、上にますの数、下に確率。2列目は、まだのときは空けておく */
const cols = (list, d, two) => { const L = two ? list : list.slice(0, 1), fill = a => two ? a : [...a, '']; return { head: fill(L.map(([t]) => t)), rows: [fill(L.map(([, k, n]) => ({ calc: 'n' + k, label: 'ますの数', ask: 'を数える', value: `$${n}$` }))), fill(L.map(([, k, n]) => ({ calc: 'p' + k, label: '確率', value: fr(n, d) })))] }; };
MA.define({
  id: 'j2-dice', subject: 'J2', unit: '確率',
  title: '表を使う確率（さいころとくじ）',
  lead: '2つのさいころの36通りの表を、和ごとに集めて積むと山になる。くじ引きの表では、先に引いても後に引いても当たる確率は同じになる。',
  problem: s => s.m === 'dice' ? '2つのさいころ A、B を同時に投げる。出る目の数の和が $k$ になる確率と、$k$ 以下になる確率を、それぞれ求めなさい。'
    : '5本のうち $w$ 本が当たりのくじがある。Aが先に1本引き、もどさずにBが1本引く。AとBでは、どちらが当たりやすいか。',
  vary: s => s.m === 'dice' ? '$k$（目の数の和）を $2$ から $12$ まで' : '$w$（当たりの本数）を $1$ 本から $4$ 本まで',
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'dice', options: [['dice', '2つのさいころ'], ['lot', 'くじの順番']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => (s.m === 'dice' ? [0, 3400, 3000, 3000, 5200, 1800, 2200] : [0, 3400, 1800, 1800, 1800, 1800, 2000 + 1100 * s.w])[n], steps: s => s.m === 'dice' ? STEPD(s) : STEPL(s) },
    { key: 'k', label: '$k$', name: '目の数の和', min: 2, max: 12, step: 1, init: 5, marks: [2, 7, 12], when: s => s.m === 'dice' && s.st >= 2 },
    { key: 'w', label: '$w$', name: '当たりの本数', min: 1, max: 4, step: 1, init: 2, marks: [1, 2, 3, 4], show: v => `${v}\\text{ 本}`, when: is('lot') }
  ],
  plots: [{ ratio: .9, view, draw: (g, s) => (s.m === 'dice' ? drawD : drawL)(g, s) }],
  table: (s, on) => {
    if (s.m === 'dice') return s.st < 5 ? null : cols([[`和が $${s.k}$`, 'e', M.eq(s.k)], [`和が $${s.k}$ 以下`, 'l', M.le(s.k)]], M.ALL, s.st >= 6);
    return s.st < 3 ? null : { ...cols([['Aが当たる', 'a', M.winA(s.w)], ['Bが当たる', 'b', M.winB(s.w)]], M.NL, s.st >= 4), note: s.st >= 4 && on('pa') && on('pb') ? 'AもBも、当たりやすさは同じ。' : '' };
  },
  points: [
    'さいころ2つの目の出方は $36$ 通り。表の1ますを、同じ起こりやすさの1通りとして数える。',
    '和は $11$ 通りだが、起こりやすさはちがう。いちばん起こりやすい和は $7$ で、確率は $\\dfrac{6}{36}=\\dfrac{1}{6}$。',
    'くじをもどさないときは、2人が同じくじを引くます（ななめ）を数えない。',
    'くじは、先に引いても後に引いても、当たる確率は同じ。'
  ],
  thumb: { st: 4, k: 7 }, thumbPlot: 0,
  exercises: [
    { level: '基本', q: '2つのさいころを同時に投げるとき、出る目の数の差が $2$ になる確率を求めなさい。', hint: '$36$ ますの表に、差が $2$ のますの印をつける。', a: '<p>$(1,3),\\ (2,4),\\ (3,5),\\ (4,6)$ と、その逆の $(3,1),\\ (4,2),\\ (5,3),\\ (6,4)$ の $8$ 通り。</p><p>$\\dfrac{8}{36}=\\dfrac{2}{9}$</p>' },
    { level: '基本', q: '2枚の硬貨を同時に投げると、「2枚とも表」「1枚が表で1枚が裏」「2枚とも裏」の3通りになる。だから、2枚とも表になる確率は $\\dfrac{1}{3}$ である。この考えは正しいか。正しくなければ、正しい確率を求めなさい。', hint: '2枚の硬貨を A、B と区別して、表をつくる。', a: '<p>正しくない。硬貨を A、B と区別すると、（表、表）（表、裏）（裏、表）（裏、裏）の $4$ 通りが、同じ起こりやすさになる。「1枚が表で1枚が裏」は、そのうちの $2$ 通りで、ほかの2つより起こりやすい。</p><p>2枚とも表になる確率は $\\dfrac{1}{4}$</p>' },
    { level: '標準', q: '2つのさいころを同時に投げるとき、少なくとも一方は $5$ 以上の目が出る確率を求めなさい。', hint: '「少なくとも一方は $5$ 以上」でないのは、両方とも $4$ 以下のとき。', a: '<p>両方とも $4$ 以下の目になるのは $4\\times4=16$（通り）。</p><p>少なくとも一方が $5$ 以上になるのは $36-16=20$（通り）。</p><p>$\\dfrac{20}{36}=\\dfrac{5}{9}$</p>' },
    { level: '標準', q: '6本のうち2本が当たりのくじがある。Aが先に1本引き、もどさないで、Bが1本引く。次の確率を求めなさい。<br>(1) Bが当たる確率<br>(2) 2人とも当たる確率<br>(3) 少なくとも1人が当たる確率', hint: '$6\\times6$ の表から、ななめのますを消すと $30$ ます。', a: '<p>引き方は $6\\times5=30$（通り）。</p><p>(1) 当たりの $2$ 列に $5$ ますずつあるから $\\dfrac{10}{30}=\\dfrac{1}{3}$</p><p>(2) 当たりを ①、② とすると、（①、②）（②、①）の $2$ 通りだから $\\dfrac{2}{30}=\\dfrac{1}{15}$</p><p>(3) 2人ともはずれるのは $4\\times3=12$（通り）。$\\dfrac{30-12}{30}=\\dfrac{18}{30}=\\dfrac{3}{5}$</p>' },
    { level: '発展', q: '正方形 $\\mathrm{ABCD}$ の頂点 $\\mathrm{A}$ に、こまがある。2つのさいころを同時に投げ、出た目の数の和だけ、こまを $\\mathrm{B},\\ \\mathrm{C},\\ \\mathrm{D},\\ \\mathrm{A},\\ \\mathrm{B},\\ \\cdots$ の順に頂点を1つずつ進める。こまが止まる確率がいちばん大きい頂点はどこか。また、その確率を求めなさい。', hint: '和が $2$ から $12$ のとき、それぞれどの頂点に止まるかを調べる。', a: '<p>止まる頂点ごとに、ますの数をたす。</p><p>$\\mathrm{A}$：和が $4,\\ 8,\\ 12$ で $3+5+1=9$<br>$\\mathrm{B}$：和が $5,\\ 9$ で $4+4=8$<br>$\\mathrm{C}$：和が $2,\\ 6,\\ 10$ で $1+5+3=9$<br>$\\mathrm{D}$：和が $3,\\ 7,\\ 11$ で $2+6+2=10$</p><p>いちばん大きいのは $\\mathrm{D}$ で、確率は $\\dfrac{10}{36}=\\dfrac{5}{18}$</p>' }
  ]
});
})();
