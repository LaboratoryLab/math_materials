(() => {
const { C, num, prog } = MA, M = MA.math['j1-pyramid-volume'], { A, R, N, dot } = M;
// 色の意味：青・緑・紫＝3つの四角錐（濃い面が底面）。赤＝頂点 O と、O から底面までの高さ。灰＝立方体・四角柱
const COL = [{ line: '#1e40af', lo: '#8fb0f5', hi: '#dbe6fd', base: '#5b86ea' }, { line: '#0a5f5b', lo: '#7cc4bb', hi: '#d5efeb', base: '#4fb3a7' }, { line: '#5b21b6', lo: '#b9a0f0', hi: '#e9e1fc', base: '#9d7cea' }];
const TH = 36, RED = C.max, CUBE = '#7485a0', PRISM = { line: '#7c8ca5', lo: '#dfe6ef', hi: '#f5f7fb' }, F = { fixed: true, anchor: 'm' };
const land = (w, h) => w > h * 1.25, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), op = v => MA.round(v, 3);
const hex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/** 3つを離したときの置き場所。横長の画面では横1列、縦長では上に1つ・下に2つ */
const spread = d => d ? [[0, 0], [-9.7, 0], [9.7, 0]] : [[-4.7, -4.85], [0, 4.85], [4.8, -4.85]];
/** 最後の段階の、四角柱と四角錐の置き場所 */
const SIDE = [[-4.75, 0], [4.75, 0]];
const go = st => ({ apart: prog(st, 3, 0, .8), tip: prog(st, 4, .05, .85), turn: prog(st, 5, .05, .85), gather: prog(st, 6, 0, .6), cube: prog(st, 6, .7, 1), side: prog(st, 7, 0, .25), cut: prog(st, 7, .28, .42), slide: prog(st, 7, .5, 1) });
function view(s, w, h) {
  const d = land(w, h), one = { x: [-5.2, 5.2], y: [-5, 5] }, three = d ? { x: [-14.9, 14.9], y: [-5.2, 5.2] } : { x: [-9, 10.1], y: [-10, 10] }, two = { x: [-9.7, 9.4], y: [-5.1, 7.8] };
  const k = s.st <= 5 ? [one, three, prog(s.st, 3, 0, .7)] : s.st <= 6 ? [three, one, prog(s.st, 6, .2, .75)] : [one, two, prog(s.st, 7, 0, .25)];
  return { x: mix(k[0].x, k[1].x, k[2]), y: mix(k[0].y, k[1].y, k[2]), equal: true, pad: [8, 8, 8, 8] };
}
function draw(g, s) {
  const { st, h } = s, K = go(st), c = M.look(s.th), sp = spread(land(g.w, g.h)), fs = g.fs;
  const at = (p, o) => { const q = c.at(p); return [q[0] + o[0], q[1] + o[1]]; };
  const shade = (n, col) => hex(col.lo, col.hi, MA.clamp(.5 + .25 * n[2] + .62 * dot(n, [c.eye[1] * -.5 + c.eye[0] * .35, c.eye[0] * .5 + c.eye[1] * .35, 0]), 0, 1));
  /** ふくらんだ立体（面と辺）をかく。見えない辺は破線。red：赤くする辺（高さ） */
  const solid = (V, faces, edges, col, o, { v = 1, red = -1, base = -1, hid = true, w = 2.6 } = {}) => {
    if (v <= 0) return; const P = V.map(p => at(p, o)), ns = faces.map(f => M.normal(V, f)), see = ns.map(n => dot(n, c.eye) > 1e-6), seen = ([a, b]) => faces.some((f, i) => see[i] && f.includes(a) && f.includes(b)), put = (e, i, dash) => g.seg(P[e[0]], P[e[1]], { color: i === red ? RED : col.line, w: (i === red ? 4.6 : w) * (dash ? .65 : 1), dash, op: op(v) });
    faces.forEach((f, i) => { if (see[i]) g.poly(f.map(j => P[j]), { fill: i === base ? col.base : shade(ns[i], col), fop: op(v), color: 'none' }); });
    if (hid) edges.forEach((e, i) => { if (!seen(e)) put(e, i, true); });
    edges.forEach((e, i) => { if (i !== red && seen(e)) put(e, i, false); }); if (red >= 0 && seen(edges[red])) put(edges[red], red, false);
  };
  const CB = M.box(-R, R, -R, R, -R, R), cubeSeen = e => M.BF.some(f => dot(M.normal(CB, f), c.eye) > 1e-6 && e.every(i => f.includes(i)));
  const wire = (back, o, v, w = 2.2, skip = []) => { if (v > 0) for (const e of M.BE) if (cubeSeen(e) !== back && !skip.includes(String(e))) g.seg(at(CB[e[0]], o), at(CB[e[1]], o), { color: CUBE, w: back ? 1.6 : w, dash: back, op: op(v) }); };
  const dotO = (p, v = 1) => { if (v > .5) g.pt(p[0], p[1], { r: 5.5, color: RED }); };

  if (st <= 6) {
    const cube = st <= 2 ? 1 : K.cube, home = [0, 0], late = [], off = i => mix(mix(home, sp[i], K.apart), home, K.gather);
    wire(true, home, cube);
    // 0〜2：立方体の中では、おくにあるものから。重ねるときは、青を手前にして、その後ろへ入れる
    for (const i of st > 5 ? [1, 2, 0] : M.order(c.eye)) {
      const V = M.pyr(i, K.tip, K.turn), o = off(i), k = i ? prog(st, i) : 1; if (!i || k === 1) { if (st < 6 || !i) solid(V, M.FACES, M.EDGES, COL[i], o, { red: 0, base: 0 }); dotO(at(V[0], o)); continue; }
      if (!k) continue; const f = prog(st, i, 0, .25), l = prog(st, i, .2, .6), v = prog(st, i, .6, 1), P = V.map(p => at(p, o));
      // 底面をぬる → O と底面の頂点を結ぶ → 四角錐
      g.poly([1, 2, 3, 4].map(j => P[j]), { fill: COL[i].base, fop: op(.75 * f), color: COL[i].line, w: 2.6, op: op(f) });
      if (l > 0) for (const j of [1, 2, 3, 4]) { const line = () => g.seg(P[0], mix(P[0], P[j], l), { color: j === 1 ? RED : COL[i].line, w: j === 1 ? 4.6 : 2.6 }); if (j === 1 && cubeSeen(i === 1 ? [7, 4] : [4, 5])) late.push(line); else line(); }
      solid(V, M.FACES, M.EDGES, COL[i], o, { v, red: 0, base: 0 });
    }
    // 赤い高さの辺は、立方体の辺でかくさない（0,4：下へ、4,7：おくへ、4,5：右へ）
    wire(false, home, cube, 2.2, ['0,4', ...(st >= 1 && st < 5 ? ['7,4'] : []), ...(st >= 2 && st < 5 ? ['4,5'] : [])]);
    late.forEach(f => f());
    if (st <= 2) { const O = at(M.P0[0], home), n = [O[0] / 3.9, .8], l = Math.hypot(...n); dotO(O); g.text(O[0], O[1], 'O', { ...F, dx: n[0] / l * 1.1 * fs, dy: -n[1] / l * 1.1 * fs, color: RED, bold: true }); }
    if (st === 0 && Math.abs(s.th - TH) <= 15) { const q = M.P0.map(p => at(p, home)), z = at([0, 0, 0], home); g.side(q[0], q[1], '6 cm', { from: z, color: RED, bold: true, gap: 8 }); g.side(q[1], q[2], '6 cm', { from: z, gap: 6 }); g.side(q[2], q[3], '6 cm', { from: z, gap: 6 }); }
    return;
  }
  // 7：四角柱と四角錐を並べ、同じ枚数のうすい板に切って、四角錐の板をずらす
  const a = mix([0, 0], SIDE[0], K.side), b = mix([0, 0], SIDE[1], K.side), T = (k, x = h) => k * x / N - R;
  if (K.cut < 1) { wire(true, a, 1); solid(M.pyr(0), M.FACES, M.EDGES, COL[0], b, { red: 0, base: 0 }); wire(false, a, 1, 2.2, K.side > 0 ? [] : ['0,4']); }
  if (K.cut > 0) {
    for (let k = 0; k < N; k++) solid(M.plate(k, h), M.BF, M.BE, PRISM, a, { v: K.cut, hid: false, w: 1.3 });
    for (let k = 0; k < N; k++) solid(M.slab(k, h, K.slide), M.BF, M.BE, COL[0], b, { v: K.cut, hid: false, w: 1.3 });
  }
  // 高さ h は、四角柱ではいちばん左に見えるたての辺で示す
  const q = [[-R, -R], [R, -R], [R, R], [-R, R]].map(v => [at([...v, -R], a), at([...v, h - R], a)]).sort((m, n) => m[0][0] - n[0][0])[0];
  if (K.cut >= 1) { g.seg(...q, { color: RED, w: 3.6 }); g.side(...q, 'h', { from: at([0, 0, 0], a), color: RED, bold: true, gap: 8 }); }
  const t = -R + R * K.slide, top = [t, t, h - R], foot = [t, t, -R]; if (K.cut >= 1) g.seg(at(top, b), at(foot, b), { color: RED, w: 3, dash: true }); dotO(at(top, b));
}
const STEPS = s => [
  '$h=6$ のとき、四角柱は立方体。まず、頂点 $\\mathrm{O}$ が、底面のかどの真上にある四角錐で考える。',
  '残りの部分から、濃い緑の面を底面、$\\mathrm{O}$ を頂点とする四角錐をつくる。',
  '残りは、濃い紫の面を底面、$\\mathrm{O}$ を頂点とする四角錐。立方体は、3つの四角錐にちょうど分かれた。',
  '3つを離す。大きさと形は、同じだろうか。',
  '底面が下になるように、$90^\\circ$ たおす。',
  '頂点の位置がそろうように、$90^\\circ$ 回す。3つとも同じ向きになった。',
  '3つは、ぴったり重なる。同じ立体3つで立方体になるから、四角錐1つは立方体の $\\dfrac13$。',
  s.h === 6 ? '同じ枚数のうすい板に切る。板をずらして頂点を真ん中にしても、体積は変わらない。' : `高さを $${MA.frac(s.h / 6)}$ 倍にすると、どの板の厚さも $${MA.frac(s.h / 6)}$ 倍。角柱も角錐も体積は $${MA.frac(s.h / 6)}$ 倍なので、$\\dfrac13$ のまま。`
];
MA.define({
  id: 'j1-pyramid-volume', subject: 'J1', unit: '空間図形',
  title: '角錐の体積が角柱の1/3になるわけ',
  lead: '立方体は、1つの頂点から3つの四角錐に分けられる。離して向きをそろえるとぴったり重なるので、角錐の体積は、底面と高さが同じ角柱の1/3になる。',
  problem: '底面が1辺 $6$ cm の正方形で、高さが $h$ cm の四角錐の体積は、底面も高さも同じ四角柱の体積の何倍か。はじめに、$h=6$ のときを考えなさい。',
  vary: s => s.st < 7 ? '立体を見る向き（$h=6$ なので、四角柱は立方体）' : '$h$（四角柱と四角錐の高さ）と、見る向き',
  params: [
    { key: 'st', type: 'step', init: 0, ms: n => [0, 2600, 2600, 2400, 2600, 2600, 3000, 5200][n], steps: STEPS },
    { key: 'h', label: '$h$', name: 'h', min: 3, max: 9, step: 1, init: 6, marks: [3, 6, 9], when: s => s.st >= 7 },
    { key: 'th', label: '見る向き', name: '見る向き', min: TH - 180, max: TH + 180, step: 10, init: TH, marks: [[TH - 90, ''], [TH, 'はじめ'], [TH + 90, '']], show: v => v === TH ? '\\text{はじめ}' : `\\text{${v < TH ? '左' : '右'}へ }${Math.abs(v - TH)}^\\circ` }
  ],
  plots: [{ ratio: 1.08, view, draw }],
  table: s => s.st < 6 ? null : { title: `体積（$h=${s.st < 7 ? 6 : s.h}$）`, rows: [
    [s.st < 7 ? '立方体' : '四角柱', { calc: 'p', label: `$6\\times6\\times${s.st < 7 ? 6 : s.h}$`, value: `$${num(M.prism(s.st < 7 ? 6 : s.h))}$ cm³` }],
    [`<span style="color:${C.main}">四角錐</span>`, { calc: 'c', label: `$\\dfrac13\\times6\\times6\\times${s.st < 7 ? 6 : s.h}$`, value: `$${num(M.cone(s.st < 7 ? 6 : s.h))}$ cm³` }]] },
  points: [
    '立方体は、1つの頂点から、同じ形の四角錐3つに分けられる。',
    '角錐の体積は、底面と高さが同じ角柱の $\\dfrac13$。底面積を $S$、高さを $h$ とすると $V=\\dfrac13Sh$',
    '高さは、頂点から底面に<b>垂直</b>にはかる。頂点が底面の真ん中の上になくてもよい。'
  ],
  exercises: [
    { level: '基本', q: '底面が1辺 $5$ cm の正方形で、高さが $9$ cm の正四角錐の体積を求めなさい。', hint: '底面と高さが同じ四角柱の体積の $\\dfrac13$。',
      a: '<p>四角柱の体積は $5\\times5\\times9=225$（cm³）</p><p>$\\dfrac13\\times225=75$（cm³）</p>' },
    { level: '基本', q: '底面が、底辺 $6$ cm、高さ $4$ cm の三角形で、高さが $7$ cm の三角錐の体積を求めなさい。', hint: '先に底面積を求める。底面の三角形の高さと、三角錐の高さを区別する。',
      a: '<p>底面積は $\\dfrac12\\times6\\times4=12$（cm²）</p><p>$\\dfrac13\\times12\\times7=28$（cm³）</p>' },
    { level: '標準', q: '底面が1辺 $8$ cm の正方形で、高さが $9$ cm の正四角錐の形をした容器に水をいっぱいに入れる。この水を、底面が1辺 $8$ cm の正方形の、四角柱の形をした空の容器に移すと、水の深さは何 cm になるか。', hint: '同じ底面で高さも $9$ cm の四角柱なら、水の体積はその $\\dfrac13$。',
      a: '<p>水の体積は、底面が同じで高さ $9$ cm の四角柱の $\\dfrac13$。</p><p>底面が同じだから、深さも $9$ cm の $\\dfrac13$ で $3$ cm</p>' },
    { level: '標準', q: '$\\mathrm{AB}=5$ cm、$\\mathrm{AD}=4$ cm、$\\mathrm{AE}=6$ cm の直方体 $\\mathrm{ABCD\\text{-}EFGH}$ から、頂点が $\\mathrm{A}$、底面が長方形 $\\mathrm{EFGH}$ の四角錐を切り取る。残った立体の体積を求めなさい。', hint: '四角錐の高さは $\\mathrm{AE}$。',
      a: '<p>直方体の体積は $5\\times4\\times6=120$（cm³）</p><p>四角錐の体積は $\\dfrac13\\times(5\\times4)\\times6=40$（cm³）</p><p>残りは $120-40=80$（cm³）</p>' },
    { level: '発展', q: '1辺 $6$ cm の立方体 $\\mathrm{ABCD\\text{-}EFGH}$ から、4つの三角錐 $\\mathrm{B\\text{-}ACF}$、$\\mathrm{D\\text{-}ACH}$、$\\mathrm{E\\text{-}AFH}$、$\\mathrm{G\\text{-}CFH}$ を切り取ると、三角錐 $\\mathrm{A\\text{-}CFH}$ が残る。三角錐 $\\mathrm{A\\text{-}CFH}$ の体積は、立方体の体積の何倍か。', hint: '三角錐 $\\mathrm{B\\text{-}ACF}$ は、底面を三角形 $\\mathrm{ABC}$ とみると、高さが $\\mathrm{BF}$。',
      a: '<p>三角錐 $\\mathrm{B\\text{-}ACF}$ の体積は $\\dfrac13\\times\\Bigl(\\dfrac12\\times6\\times6\\Bigr)\\times6=36$（cm³）。ほかの3つも同じ。</p><p>残りは $216-36\\times4=72$（cm³）</p><p>$\\dfrac{72}{216}=\\dfrac13$ だから、$\\dfrac13$ 倍</p>' }
  ],
  thumb: { st: 2.45 }
});
})();
