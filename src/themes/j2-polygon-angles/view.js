(() => {
const { C, prog: P, clamp } = MA, M = MA.math['j2-polygon-angles'], { add, sub, unit, lerp } = M;
const INK = '#22304d', GREY = '#8a97ab', F = { fixed: true };
// 色の意味：三角形は1つずつ青・緑・紫。角も、もとの三角形と同じ色。外角はだいだい、内角（外角の問い）は青、P のまわりの角は赤紫
const TRI = [C.main, C.min, C.sub], OUT = ['#f0a070', '#fbd3b8', '#f7ba94'], OUTLINE = C.max, INN = C.main, EXTRA = C.accent, SIDE = C.min;
const pale = (c, op = 1) => '#' + [1, 3, 5].map(i => Math.round(255 + (parseInt(c.slice(i, i + 2), 16) - 255) * clamp(op, 0, 1)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join('');
const shade = (i, n) => OUT[i === n - 1 && n % 3 === 1 ? 1 : i % 3]; // となりどうしは、いつもちがう濃さ
const KAN = '三四五六七八九', gon = n => KAN[n - 3] + '角形', ABC = 'abcdefghi';
const fsOf = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), BOX = { in: M.box('in'), mid: M.box('mid'), out: M.box('out') };
const view = (s, w, h) => { const f = fsOf(w, h), [x, y] = BOX[s.w]; return { x, y, equal: true, pad: s.w === 'out' ? [.5 * f, .6 * f, 2.2 * f, .6 * f] : [1.5 * f, 1.9 * f, 3.5 * f, 1.9 * f] }; };

/* ---------- 部品 ---------- */
/** 角の印（おうぎ形）。c：{ v, a0, w } */
const wedge = (g, c, r, color, o = {}) => { if (c.w < .05 || r < .005) return; const n = Math.max(6, Math.ceil(c.w / 4)), A = MA.range(0, n, 1).map(k => add(c.v, unit(c.a0 + c.w * k / n), r)); g.poly([c.v, ...A], { fill: color, fop: 1, color: 'none' }); if (o.line) g.poly(A, { close: false, color: o.line, w: o.w || 2.4 }); };
const arc = (g, c, r, color, w = 3.2, u = 1) => { if (u > .01) g.arc(c.v, r, c.a0 * Math.PI / 180, (c.a0 + c.w * u) * Math.PI / 180, { color, w }); };
/** 点 p から a° の向きへ d 文字分はなして置く文字 */
const name = (g, p, a, t, color, d = 1, o = {}) => { const v = unit(a); g.text(p[0], p[1], t, { ...F, bold: true, dx: v[0] * d * g.fs * (1 + .22 * (String(t).length - 1)), dy: -v[1] * d * g.fs, color, ...o }); };
const poly = (g, n, o = {}) => g.poly(M.verts(n), { color: INK, w: 3.6, ...o });
/** 図の下の式。k：[[文字, 色], ...] */
function words(g, k, size = 1.3) {
  const f = size * g.fs, wd = t => [...t].reduce((u, c) => u + (/[0-9n]/.test(c) ? .5 : /[()°]/.test(c) ? .36 : c === ' ' ? .25 : /[+\-×=]/.test(c) ? .57 : 1), 0), all = k.reduce((u, [t]) => u + wd(t), 0) * f; let x = g.w / 2 - all / 2;
  for (const [t, c] of k) { const w = wd(t) * f; g.text(g.ux(x + w / 2), g.uy(g.h - 1.15 * g.fs), t.trim(), { ...F, size, bold: true, color: c || INK }); x += w; }
}

/* ---------- 内角の和 ---------- */
const rIn = n => Math.min(.25, .36 * M.radius(n) / .34);
function drawIn(g, s) {
  const { w, n, st } = s, mid = w === 'mid', V = M.verts(n), R = M.tris(w, n), N = R.length, S = M.apart(w, n), r = rIn(n), p = (k, a = 0, b = 1) => P(st, k, a, b);
  // 段階の番号（mid には「個数を数える」段階がない）
  const k = mid ? { cut: 1, count: 1, off: 2, back: 3, end: 4 } : { cut: 1, count: 2, off: 3, back: 4, end: 5 };
  const each = (i, q, a, b, m = N) => p(q, a + (b - a) * i / m, a + (b - a) * (i + 1) / m); // 1つずつ順に
  const e = p(k.off, .1, .8) * (1 - p(k.back, 0, .6)), at = i => T => T.map(q => add(q, S[i], e)), col = i => TRI[i === N - 1 && mid && N % 3 === 1 ? 1 : i % 3];
  const full = i => mid ? p(1, .7, .95) : each(i, 2, .05, .85), mark = p(k.off, 0, .1), far = 1 - p(k.end, .1, .5);
  const lines = p(k.count, 0, .2), E = M.inner(n), ring = st < k.off ? 1 - mark : p(k.back, .62, .95);

  R.forEach(({ T }, i) => { const u = full(i); if (u > 0) g.poly(at(i)(T), { fill: pale(col(i), .17 * u), fop: 1, color: 'none' }); });
  // 三角形の角。もとの三角形の色のまま動く
  if (mark > 0) R.forEach(({ T }, i) => { const Q = at(i)(T); [0, 1, 2].forEach(j => { const c = M.corner(Q, j), x = mid && j === 0; if (x && far < .02) return; wedge(g, c, r * mark, x ? pale(col(i), .17 + .38 * far) : pale(col(i), .55)); }); });
  // 線。分ける前の線 → 三角形ごとの辺
  if (st <= k.off - 1) {
    const cut = mid ? V.map(v => [M.P, v]) : V.slice(2, -1).map(v => [V[0], v]);
    poly(g, n); cut.forEach(([a, b], i) => { const u = mid ? p(1, .05, .6) : each(i, 1, .05, .9, cut.length); if (u > 0) g.seg(a, lerp(a, b, u), { color: INK, w: 2.8 }); });
    if (!mid) { const b = p(2, 0, .12); if (b > 0) [[n - 1, 0], [0, 1]].forEach(([i, j]) => g.seg(V[i], V[j], { color: '#fff', w: 4.4 }).seg(V[i], V[j], { color: '#b6c0cf', w: 3.6 })); R.forEach(({ T }, i) => { const u = each(i, 2, .05, .85); if (u > 0) g.seg(T[1], lerp(T[1], T[2], u), { color: col(i), w: 7 }); }); }
  } else R.forEach(({ T }, i) => g.poly(at(i)(T), { color: st < k.off ? mix(INK, col(i), mark) : mix(INK, col(i), clamp(e * 12, 0, 1)), w: 3 }));
  if (ring > 0) E.forEach(c => arc(g, c, r, st < k.off && lines > 0 ? mix(INK, '#a3afc0', lines) : INK, 3, st < k.off ? 1 : ring));
  if (e < .002 && st > k.off - 1) poly(g, n);
  // P のまわりの角は、多角形の内角ではない
  if (mid && p(3, .8, 1) > 0) g.circle(M.P, r, { color: EXTRA, w: 4.2, ...(st > 3 ? { dash: true } : {}) });
  // 文字
  const B = R.map(({ T }, i) => { const Q = at(i)(T), d = sub(Q[2], Q[1]); return [lerp(Q[1], Q[2], .5), M.ang([d[1], -d[0]])]; });
  if (!mid && st > 1 && st <= k.off) B.forEach(([q, a], i) => { if (each(i, 2, .05, .85) > .6 && mark < .5) name(g, q, a, String(i + 1), col(i), 1); });
  if (p(k.off, .8, 1) > .5) B.forEach(([q, a], i) => name(g, q, a, '180°', col(i), 1.05, { size: .95 }));
  if (!mid) { if (e < .02) { name(g, V[0], 90, 'A', INK, .95); g.pt(...V[0], { color: INK, r: 5 }); } }
  else if (e < .02) { g.pt(...M.P, { color: st > 2.8 ? EXTRA : INK, r: 5 }); { const c = R.map(({ T }) => M.corner(T, 0)).reduce((a, b) => b.w > a.w + .1 ? b : a); name(g, M.P, c.a0 + c.w / 2, 'P', st > 2 ? EXTRA : INK, st > 2 ? r * g.kx / g.fs + .8 : c.w > 60 ? 1.05 : 1.5); } } // P は、いちばん広いすきまに置く。角の印が出たあとは、そのすぐ外
  if (p(k.end, .4, .6) > .5) words(g, mid ? [[`180°×${n}`], [' - '], ['360°', EXTRA]] : [[`180°×(${n}-2)`]]);
}

/* ---------- 外角の和 ---------- */
function drawOut(g, s) {
  const { n, st } = s, V = M.verts(n), E = M.outer(n), r = M.radius(n), q = Math.ceil(st - 1e-6), p = (k, a = 0, b = 1) => P(st, k, a, b), one = .62 / (n - 2), back = q === 3 ? p(3, 0, .38) : 0; // 段階3では、集めた角を頂点にもどして内角とならべる
  const fly = E.map((_, i) => (1 - back) * (i < 2 ? p(1, i * .5 + .04, i * .5 + .44) : p(2, .03 + (i - 2) * one * .9, Math.min(.98, .03 + (i - 2) * one * .9 + Math.max(.3, one))))), chk = p(3, .42, .75) * (1 - p(4, 0, .1)), walk = q === 4 ? M.walk(n, clamp((st - 3.06) / .9, 0, 1)) : null;
  const same = clamp(p(1, 0, .1) * (1 - p(2, 0, .12)), 0, 1);
  const home = i => fly[i] === 0 || walk; // もとの頂点に、角の印がこくのこっているか
  // 多角形と、のばした辺
  E.forEach(({ v, a0 }, i) => wedge(g, E[i], r, home(i) ? shade(i, n) : pale(shade(i, n), .35), { line: home(i) ? OUTLINE : '' }));
  if (chk > 0) M.inner(n).forEach(c => wedge(g, { ...c, a0: c.a0 + c.w * (1 - chk), w: c.w * chk }, r, pale(INN, .32), { line: INN }));
  E.forEach(({ v, a0 }) => g.seg(v, add(v, unit(a0), r * 1.32), { color: INK, w: 2 })); poly(g, n);
  if (same > 0) g.seg(V[0], add(V[1], unit(E[0].a0 + E[0].w), r * 1.32), { color: SIDE, w: 6, op: MA.round(same, 2) });
  // 集めた角
  const T = E.map((c, i) => ({ ...c, v: lerp(c.v, M.O, fly[i]) }));
  T.forEach((c, i) => { if (fly[i] <= 0 ) return; const done = walk ? clamp((E[0].a0 + walk.t - c.a0) / c.w, 0, 1) : 1; if (walk) { wedge(g, c, r, pale(shade(i, n), .3)); wedge(g, { ...c, w: c.w * done }, r, shade(i, n), { line: OUTLINE }); } else wedge(g, c, r, shade(i, n), { line: OUTLINE });
    [0, c.w].forEach((d, j) => g.seg(c.v, add(c.v, unit(c.a0 + d), r * (same > 0 && (i === 0 && j || i === 1 && !j) ? 1.3 : 1)), same > 0 && (i === 0 && j || i === 1 && !j) ? { color: SIDE, w: 6 * same + 2 * (1 - same) } : { color: OUTLINE, w: 2 })); });
  T.forEach((c, i) => { const t = (k, o = {}) => name(g, add(k.v, unit(k.a0 + k.w / 2), r * (k.w < 50 ? .7 : .6)), 0, ABC[i], '#7c2d12', 0, { size: n > 7 ? .84 : .95, ...o }); if (fly[i] > 0 && (!walk || walk.t > c.a0 + c.w * .97 - E[0].a0)) t(c); if (home(i)) t(E[i]); });
  if (walk) { const { p: m, a } = walk, L = 1.5 * g.fs / g.kx, u = unit(a), k = unit(a + 90), tip = add(m, u, L * .62), arrow = (c, l, z) => g.poly([add(c, u, l), add(add(c, u, -l * .8), k, l * z), add(c, u, -l * .35), add(add(c, u, -l * .8), k, -l * z)], { fill: EXTRA, fop: 1, color: '#fff', w: 1.6 });
    g.seg(M.O, add(M.O, u, r * 1.1), { color: EXTRA, w: 4.5 }); arrow(add(M.O, u, r * 1.1), L * .5, .6); arrow(m, L * .72, .62); }
  if (fly[0] > 0) g.pt(...M.O, { color: INK, r: 4.5 });
  if (q === 3 && p(3, .75, .95) > .5) words(g, [[`180°×${n}`], [' - '], [`180°×(${n}-2)`, INN]]);
}
const draw = (g, s) => s.w === 'out' ? drawOut(g, s) : drawIn(g, s);

/* ---------- 文 ---------- */
const d = v => `$${v}^\\circ$`, R = t => `$\\mathrm{${t}}$`;
const STEPS = s => { const { w, n } = s, G = gon(n);
  if (w === 'in') return [
    `${G}の $${n}$ つの内角を全部たす。三角形の内角の和は ${d(180)} であることを使う。`,
    n === 3 ? `三角形では、頂点 ${R('A')} から対角線はひけない。三角形が $1$ つのまま。` : `頂点 ${R('A')} から、ひける対角線を全部ひく。${G}が三角形に分かれる。`,
    `三角形は、${R('A')} を通らない辺 $1$ 本につき $1$ つできる。${R('A')} を通る辺は $2$ 本だから、三角形は $${n}-2=${n - 2}$ (個)`,
    n === 3 ? `三角形は $1$ つだけ。$3$ つの角の和は ${d(180)}` : `三角形をばらばらにはなす。どの三角形も、$3$ つの角の和は ${d(180)}`,
    n === 3 ? `三角形の $3$ つの角が、そのまま $3$ つの内角になる。` : `もとにもどす。三角形の角が集まって、${G}の内角になる。あまる角も、たりない角もない。`,
    `内角の和は、三角形 $${n - 2}$ 個分。$n$ 角形なら三角形は $(n-2)$ 個で、<br>$180^\\circ\\times(n-2)$`];
  if (w === 'mid') return [
    `${G}の中に点 ${R('P')} をとる。今度は、この点を使って三角形に分ける。`,
    `${R('P')} と各頂点を結ぶ。三角形は、辺 $1$ 本につき $1$ つできるから $${n}$ 個。`,
    `三角形をばらばらにはなす。角の和は、全部で $180^\\circ\\times ${n}$`,
    `もとにもどす。${R('P')} のまわりの角だけは、${G}の内角ではない。多くたしていた。`,
    `${R('P')} のまわりの ${d(360)} をひく。$n$ 角形なら<br>$180^\\circ\\times n-360^\\circ$`];
  return [
    `辺をのばした線と、次の辺がつくる角が外角。${G}の $${n}$ つの外角を全部たす。`,
    `$\\angle a$ と $\\angle b$ を、向きを変えずに $1$ 点に集める。緑の辺は同じ直線で、向きが同じだから、ぴったりくっつく。`,
    `残りの外角も、向きを変えずに集める。すきまも重なりもなく、ちょうど $1$ 周して ${d(360)}`,
    `式でも確かめる。どの頂点も、内角と外角の和は ${d(180)}。$${n}$ つ分の ${d(180)} から、内角の和をひく。`,
    `矢印が辺にそって $1$ 周する。外角の分ずつ向きを変え、はじめの向きにもどるまでに、ちょうど $1$ 回転する。`]; };
const PROB = { in: '$n$ 角形を、$1$ つの頂点からひいた対角線で三角形に分ける。$n$ 角形の内角の和を、$n$ を使った式で表しなさい。',
  mid: `$n$ 角形を、中の点 $\\mathrm{P}$ と各頂点を結んで三角形に分ける。この分け方で、$n$ 角形の内角の和を、$n$ を使った式で表しなさい。`,
  out: '$n$ 角形の外角を、$1$ つの頂点に $1$ つずつとって全部たす。その和は、$n$ がいくつでも同じといえるか。' };
const MS = { in: [0, 1800, 2600, 2000, 2400, 900], mid: [0, 1600, 2000, 2400, 1400], out: [0, 3600, 4200, 1800, 9000] };

MA.define({
  id: 'j2-polygon-angles', subject: 'J2', unit: '平行と合同',
  title: '多角形の内角の和と外角の和',
  lead: '多角形を三角形に分けて内角の和の式をつくる。外角を1点に集めると、頂点がいくつでもちょうど1周になる。',
  problem: s => PROB[s.w],
  vary: '頂点の数 $n$ を $3$ から $9$ まで',
  params: [
    { key: 'w', type: 'choice', label: '問い', init: 'in', pick: true, options: [['in', '内角の和'], ['mid', '別の分け方'], ['out', '外角の和']] },
    { key: 'st', type: 'step', init: 0, ms: (k, s) => MS[s.w][k] || 1400, steps: STEPS },
    { key: 'n', label: '頂点の数 $n$', name: '頂点の数', min: M.NMIN, max: M.NMAX, step: 1, init: 6, marks: [3, 4, 5, 6, 7, 8, 9] }
  ],
  plots: [{ ratio: .84, view, draw }],
  readout: s => { const { w, n, st } = s; if (w === 'out') return st >= 2 ? [[`${gon(n)}の外角の和`, d(360), C.max]] : [];
    return [...(st >= (w === 'in' ? 2 : 1) ? [['三角形の個数', w === 'in' ? `$${n}-2=${n - 2}$` : `$${n}$`]] : []), ...(st >= (w === 'in' ? 5 : 4) ? [[`${gon(n)}の内角の和`, d(M.innerSum(n))]] : [])]; },
  points: [
    '$n$ 角形の内角の和は <b>$180^\\circ\\times(n-2)$</b>。頂点が $1$ つふえると $180^\\circ$ ふえる。',
    '中の点で分けても、同じ式になる。<br>$180^\\circ\\times n-360^\\circ=180^\\circ\\times(n-2)$',
    '多角形の外角の和は <b>$360^\\circ$</b>。頂点がいくつでも変わらない。',
    '$1$ つの頂点で　内角＋外角 $=180^\\circ$'
  ],
  exercises: [
    { level: '基本', q: '次の多角形の内角の和を求めなさい。<br>(1) 十角形　(2) 十五角形', hint: '$1$ つの頂点からひいた対角線で、三角形は何個できるか。',
      a: '(1) $180^\\circ\\times(10-2)=1440^\\circ$<br>(2) $180^\\circ\\times(15-2)=2340^\\circ$' },
    { level: '基本', q: '五角形の $4$ つの内角が $95^\\circ,\\ 110^\\circ,\\ 120^\\circ,\\ 88^\\circ$ のとき、残りの内角の大きさを求めなさい。', hint: '五角形の内角の和から、$4$ つの角の和をひく。',
      a: '五角形の内角の和は $180^\\circ\\times(5-2)=540^\\circ$<br>$540^\\circ-(95^\\circ+110^\\circ+120^\\circ+88^\\circ)=127^\\circ$　答え：$127^\\circ$' },
    { level: '標準', q: '$1$ つの外角の大きさが $24^\\circ$ の正多角形がある。<br>(1) この正多角形は正何角形か求めなさい。<br>(2) $1$ つの内角の大きさを求めなさい。', hint: '正多角形の外角は全部等しい。その和は何度か。',
      a: '(1) 外角の和は $360^\\circ$ だから、$\\dfrac{360}{24}=15$　答え：正十五角形<br>(2) $180^\\circ-24^\\circ=156^\\circ$　答え：$156^\\circ$' },
    { level: '標準', q: '内角の和が $1260^\\circ$ である多角形は何角形か求めなさい。', hint: '$180^\\circ\\times(n-2)=1260^\\circ$ となる $n$ を求める。',
      a: '$n$ 角形とすると $180(n-2)=1260$<br>$n-2=7$ より $n=9$　答え：九角形' },
    { level: '発展', q: '$n$ 角形の $1$ つの辺の上に点 $\\mathrm{Q}$ をとり、$\\mathrm{Q}$ と、その辺の両はし以外のすべての頂点を結んで三角形に分ける。ただし、$\\mathrm{Q}$ は頂点ではないとする。<br>(1) 三角形は何個できるか、$n$ の式で表しなさい。<br>(2) この分け方で、内角の和が $180^\\circ\\times(n-2)$ になることを説明しなさい。', hint: '$\\mathrm{Q}$ のまわりの角は、多角形の内角ではない。$\\mathrm{Q}$ は辺の上にあるから、その和は何度か。',
      a: '(1) $\\mathrm{Q}$ のある辺をのぞいた、$(n-1)$ 本の辺に $1$ つずつできる。　答え：$(n-1)$ 個<br>(2) 三角形の角の和は全部で $180^\\circ\\times(n-1)$。このうち $\\mathrm{Q}$ のまわりの角の和 $180^\\circ$ は、多角形の内角ではない。<br>$180^\\circ\\times(n-1)-180^\\circ=180^\\circ\\times(n-2)$' }
  ],
  thumb: { w: 'in', st: 4, n: 6 }
});
})();
