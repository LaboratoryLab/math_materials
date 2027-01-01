(() => {
const { C, num, prog } = MA, M = MA.math['j3-pythagoras'], COL = { a: C.main, b: C.min, c: C.max }, TRI = '#d5dce6', GAP = .22;
const mid = (p, q, k = .5) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], ctr = q => mid(q[0], q[2]);

/* 画面に入れる範囲：段階5までは3つの正方形と大きな正方形、最後は大きな正方形2つ。余白は px で決める */
const view = (s, w, h) => {
  const r = M.make(s.a), u = prog(s.st, 6, 0, .3), box = M.lerp([-r.b, r.s, -r.a, r.s], [0, r.s * (2 + GAP), 0, r.s], u), m = M.lerp([10, 26, 26, 10], [14, 14, 14, 62], u); // 左・右・上・下
  const k = Math.min((w - m[0] - m[1]) / (box[1] - box[0]), (h - m[2] - m[3]) / (box[3] - box[2])), P = 6;
  return { x: [box[0] - (m[0] - P) / k, box[1] + (m[1] - P) / k], y: [box[2] - (m[3] - P) / k, box[3] + (m[2] - P) / k], equal: true, pad: [P, P, P, P] };
};

function draw(g, s) {
  const r = M.make(s.a), { a, b } = r, S = r.s, st = s.st, n = Math.ceil(st - 1e-6), still = st === n, f = g.fs, fill = (q, c, o = {}) => g.poly(q, { fill: '#fff', fop: 1, color: 'none' }).poly(q, { fill: c, fop: .3, color: c, w: 3, ...o });
  const tri = (p, hot) => g.poly(p, { fill: TRI, fop: 1, color: C.ink, w: hot ? 4 : 2.8 }), sq = (q, k, dy = 0) => g.text(...ctr(q), `${k}^{2}`, { dy, fixed: true, anchor: 'm', bold: true, size: 1.35, color: COL[k] });
  const side = (p, q, t, from, o = {}) => g.side(p, q, t, { from, bold: true, size: 1.1, color: COL[t], gap: 5, ...o });
  const end = prog(st, 6, .05, .3), back = MA.clamp((st - 5.34) / .6, 0, 1), fly = { a: prog(st, 5, 0, .45), b: prog(st, 5, .5, .95) };
  const u = M.turn(MA.clamp(st - 2, 0, 1) + 2 * MA.clamp(st - 3, 0, 1)), T = M.slide(r, u), at = (p, x) => M.move(p, [x, 0]);

  /* 最後の段階：同じものを右に写し、三角形をもとの並べ方にもどす */
  if (end) { const x = S * (1 + GAP) * end; fill(at(r.big, x), COL.c, { color: 'none' }); const w = M.turn(3 * (1 - back)); M.slide(r, w).forEach((p, k) => tri(at(p, x), w[k] > 0 && w[k] < 1)); g.poly(at(r.big, x), { color: C.ink, w: 4 }); }

  /* はじめの図の a² と b²。移したあとは破線のわくが残る */
  const out = 1 - prog(st, 6, 0, .15);
  for (const [k, q] of [['a', r.a2], ['b', r.b2]]) if (!fly[k]) fill(q, COL[k]); else if (out) g.poly(q, { color: COL[k], w: 2, dash: true, op: out });

  /* 大きな正方形（残りの所は c² の色）と、三角形 */
  if (n < 3) fill(r.c2, COL.c); else fill(r.big, COL.c, { color: 'none' });
  if (n < 2) { const v = prog(st, 1) * 3, k = Math.min(2, Math.floor(v)); // 1つの三角形を写しながら、辺から辺へ運ぶ
    tri(T[0]); if (v > 0) { for (let i = 1; i <= (v === 3 ? 3 : k); i++) tri(r.T[i]); if (v < 3) { const e = v - k; tri(M.copy(r, k, e * e * (3 - 2 * e)), true); } } }
  else { const hot = k => u[k] > 0 && u[k] < 1;
    if (n === 3 || n === 4) for (const k of n === 3 ? [2] : [3, 1]) if (u[k] > 0 && (n === 3 || u[k] < 1)) g.poly(r.T[k], { color: C.gray, w: 1.8, dash: true }); // 動かす前の場所。段階4では、残りの正方形の中に線を残さない
    [0, 1, 2, 3].filter(k => !hot(k)).forEach(k => tri(T[k])); [1, 2, 3].filter(hot).forEach(k => tri(T[k], true)); g.poly(r.big, { color: C.ink, w: n === 2 ? 2.8 + 2.2 * prog(st, 2) : 4 }); }
  if (n < 2) g.poly(r.T[0], { color: C.ink, w: 4.4 });

  /* a² と b² を、向きも大きさも変えずに残りの2か所へ */
  for (const [k, q, v] of [['a', r.a2, r.up], ['b', r.b2, r.right]]) { const p = M.move(q, v, fly[k]), go = fly[k] > 0; if (go) { g.poly(p, { fill: '#fff', fop: fly[k] < 1 ? .72 : 1, color: 'none' }).poly(p, { fill: COL[k], fop: .3, color: fly[k] < 1 ? COL[k] : C.ink, w: fly[k] < 1 ? 3.6 : 2.8 }); } sq(p, k, k === 'a' ? f * .3 * (1 - fly.a) : 0); }
  if (n >= 5) g.poly(r.big, { color: C.ink, w: 4 });

  /* 文字。辺の a, b は、はじめから最後まで同じ所 */
  const o = [a * .3, b * .3];
  if (n < 6) { side([0, 0], [a, 0], 'a', o); side([0, 0], [0, b], 'b', o); }
  if (n < 3) g.angle([0, 0], [a, 0], [0, b], { right: true, color: C.ink, r: 20 });
  if (n < 3) { side([a, 0], [0, b], 'c', o); sq(r.c2, 'c'); }
  if (n >= 2 && n < 6 && (still || n > 2)) { side([a, 0], [S, 0], 'b', [S / 2, 1]); side([0, b], [0, S], 'a', [1, S / 2]); }
  if (n === 2 && still) { const [P, , , L] = r.c2, O = [0, 0], Q = [S, 0], w = { r: 20, w: 2.6, size: 1.25 };
    const ring = (v, p, q) => { const un = (t, l = Math.hypot(t[0] - v[0], t[1] - v[1])) => [(t[0] - v[0]) / l, (t[1] - v[1]) / l], [e, f] = [un(p), un(q)], m = [e[0] + f[0], e[1] + f[1]], k = (20 * g.u + g.fs * 1.05) / g.kx / Math.hypot(...m); g.angle(v, p, q, { ...w, color: C.sub }).pt(v[0] + m[0] * k, v[1] + m[1] * k, { open: true, r: .4 * g.fs / g.u, color: C.sub }); }; // ○は中まで白くぬる
    ring(L, O, P); ring(P, Q, r.c2[1]); g.angle(P, O, L, { ...w, label: '×', color: C.accent }).angle(P, L, r.c2[1], { right: true, r: 20, color: C.ink, w: 2.2 }); }
  if (n === 3 && still) g.text(S / 2 + .2 * b, S / 2 + .2 * a, 'c^{2}', { fixed: true, anchor: 'm', bold: true, size: 1.35, color: COL.c });
  if (n === 4 && still || n === 5) { side([0, S], [a, S], 'a', [S / 2, S / 2]); side([S, 0], [S, b], 'b', [S / 2, S / 2]); }
  if (n === 6 && still) { const x = S * (1 + GAP), z = g.w > g.h * 1.3 ? 1.7 : 2.1, w = f * z, e = { fixed: true, anchor: 'm', bold: true, size: z, dy: w * .95 };
    sq(at(r.c2, x), 'c'); g.text(S / 2, 0, 'a^{2}', { ...e, color: COL.a, dx: -w * .95 }).text(S / 2, 0, '+', e).text(S / 2, 0, 'b^{2}', { ...e, color: COL.b, dx: w * .95 }).text(S * (1 + GAP / 2), 0, '=', e).text(x + S / 2, 0, 'c^{2}', { ...e, color: COL.c }); }
}

const S2 = v => num(v, 2);
/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-pythagoras', subject: 'J3', unit: '三平方の定理',
  title: '三平方の定理の証明',
  lead: '同じ大きな正方形から、同じ4つの直角三角形を除く。並べ方を変えると、残りは $c^2$ にも、$a^2$ と $b^2$ にもなる。',
  problem: '直角をはさむ2辺の長さが $a,\\ b$、斜辺の長さが $c$ の直角三角形で、$a^2+b^2=c^2$ となるわけを、正方形の面積を使って説明しなさい。',
  vary: '直角をはさむ辺 $a$ の長さを $2$ から $6$ まで（$b=4$ のまま）',
  params: [
    { key: 'st', type: 'step', init: 0, ms: n => ({ 1: 4800, 2: 900, 3: 2600, 4: 4400, 5: 4400, 6: 8000 })[n], steps: [
      '直角三角形の3つの辺の上に、正方形をかく。面積は $a^2,\\ b^2,\\ c^2$',
      '同じ直角三角形をあと3つ、$c^2$ の残りの3つの辺につける。',
      '○と×の角の和は $90^\\circ$ だから、○と×と直角で $180^\\circ$。外側は1辺が $a+b$ の正方形になる。',
      '三角形を1つ、平行移動する。三角形どうしは重ならないので、大きな正方形の残りの面積は $c^2$ のまま。',
      'あと2つも平行移動する。残りは、2つの正方形に分かれた。',
      '残りの1辺は $a$ と $b$。もとの $a^2$ と $b^2$ を移すと、ぴったりはまる。',
      '右は、三角形をもとにもどしたもの。同じ正方形から同じ三角形4つを除いた残りだから、$a^2+b^2=c^2$'] },
    { key: 'a', label: '$a$', name: '辺a', min: 2, max: 6, step: .5, init: 3, marks: [2, 3, [4, '4＝b'], 5, 6] }
  ],
  plots: [{ ratio: .98, view, draw }],
  table: (s, on) => { if (s.st < 6) return null; const { a, b } = M.make(s.a), big = (a + b) ** 2, t = 2 * a * b; return {
    rows: [['全体', `$(${S2(a)}+4)^2=${S2(big)}$`], ['三角形4つ', `$\\dfrac12\\times ${S2(a)}\\times 4\\times 4=${S2(t)}$`],
      ['右の残り', { calc: 'c', label: '$c^2$', value: `$${S2(big)}-${S2(t)}=${S2(big - t)}$` }], ['左の残り', { calc: 'ab', label: '$a^2+b^2$', value: `$${S2(a * a)}+16=${S2(a * a + b * b)}$` }]],
    note: on('c') && on('ab') ? '$a^2+b^2=c^2$' : '' }; },
  points: [
    '三平方の定理：直角をはさむ2辺が $a,\\ b$、<b>斜辺</b>が $c$ の直角三角形では $a^2+b^2=c^2$',
    '同じ正方形から、合同な直角三角形4つを除いた残りの面積は、並べ方を変えても等しい。',
    '式で表すと $(a+b)^2-4\\times\\dfrac12ab=c^2$。左辺を計算すると $a^2+b^2$'
  ],
  exercises: [
    { level: '基本', q: '直角をはさむ2辺の長さが $5\\,\\mathrm{cm},\\ 12\\,\\mathrm{cm}$ の直角三角形の、斜辺の長さを求めなさい。', hint: '斜辺を $c$ とすると、$c^2$ は残りの2辺の2乗の和。',
      a: '<p>斜辺を $c\\,\\mathrm{cm}$ とすると $c^2=5^2+12^2=169$</p><p>$c>0$ だから $c=13$。答え：$13\\,\\mathrm{cm}$</p>' },
    { level: '基本', q: '直角三角形の3つの辺の上に、それぞれ正方形をかいた。いちばん大きい正方形の面積が $58\\,\\mathrm{cm}^2$、もう1つの正方形の面積が $9\\,\\mathrm{cm}^2$ のとき、残りの正方形の1辺の長さを求めなさい。', hint: 'いちばん大きい正方形は、どの辺の上にあるか。',
      a: '<p>いちばん大きい正方形は斜辺の上にある。残りの正方形の面積は $58-9=49\\,(\\mathrm{cm}^2)$</p><p>1辺は正の数だから $7\\,\\mathrm{cm}$。</p>' },
    { level: '標準', q: '1辺が $7\\,\\mathrm{cm}$ の正方形 $\\mathrm{ABCD}$ の辺 $\\mathrm{AB},\\ \\mathrm{BC},\\ \\mathrm{CD},\\ \\mathrm{DA}$ の上に、点 $\\mathrm{E},\\ \\mathrm{F},\\ \\mathrm{G},\\ \\mathrm{H}$ を $\\mathrm{AE}=\\mathrm{BF}=\\mathrm{CG}=\\mathrm{DH}=2\\,\\mathrm{cm}$ となるようにとる。四角形 $\\mathrm{EFGH}$ の面積と、線分 $\\mathrm{EF}$ の長さを求めなさい。', hint: '四すみの直角三角形は合同。正方形 $\\mathrm{ABCD}$ から4つを除く。',
      a: '<p>四すみの三角形は、直角をはさむ2辺が $2\\,\\mathrm{cm},\\ 5\\,\\mathrm{cm}$ で、4つとも合同。</p><p>$7^2-4\\times\\dfrac12\\times2\\times5=49-20=29$ から、面積は $29\\,\\mathrm{cm}^2$。</p><p>四角形 $\\mathrm{EFGH}$ は、4つの辺が等しく、角がすべて $90^\\circ$ なので正方形。よって $\\mathrm{EF}=\\sqrt{29}\\,\\mathrm{cm}$。</p>' },
    { level: '標準', q: '$\\mathrm{AB}=\\mathrm{AC}=9\\,\\mathrm{cm},\\ \\mathrm{BC}=6\\,\\mathrm{cm}$ の二等辺三角形 $\\mathrm{ABC}$ の面積を求めなさい。', hint: '$\\mathrm{A}$ から $\\mathrm{BC}$ に垂線をひくと、$\\mathrm{BC}$ の真ん中を通る。',
      a: '<p>$\\mathrm{A}$ から $\\mathrm{BC}$ に垂線 $\\mathrm{AH}$ をひくと、$\\mathrm{BH}=3\\,\\mathrm{cm}$。</p><p>直角三角形 $\\mathrm{ABH}$ で $\\mathrm{AH}^2+3^2=9^2$ から $\\mathrm{AH}^2=72,\\ \\mathrm{AH}=6\\sqrt2$</p><p>面積は $\\dfrac12\\times6\\times6\\sqrt2=18\\sqrt2\\,(\\mathrm{cm}^2)$</p>' },
    { level: '発展', q: '合同な直角三角形4つを、斜辺がすべて外側になるように並べると、面積が $65\\,\\mathrm{cm}^2$ の正方形ができ、その中央に面積が $9\\,\\mathrm{cm}^2$ の正方形のすきまが残った。直角三角形の、直角をはさむ2辺の長さを求めなさい。', hint: '外側の正方形の1辺は斜辺。すきまの1辺は、直角をはさむ2辺の長さの差。',
      a: '<p>直角をはさむ2辺のうち、短い方を $x\\,\\mathrm{cm}$ とする。すきまの1辺は $3\\,\\mathrm{cm}$ だから、長い方は $(x+3)\\,\\mathrm{cm}$。</p><p>斜辺の2乗が $65$ だから $x^2+(x+3)^2=65$</p><p>$x^2+3x-28=0$ より $(x+7)(x-4)=0$。$x>0$ だから $x=4$</p><p>答え：$4\\,\\mathrm{cm}$ と $7\\,\\mathrm{cm}$</p>' }
  ].map(e => ({ ...e, q: nz(e.q) })),
  thumb: { st: 5 }
});
})();
