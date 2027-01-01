(() => {
const { C, prog: P, clamp, poly } = MA, M = MA.math['j3-factor'], { X, FORM } = M;
// タイルの色。式の中の項も同じ色
const SQ = C.main, BAR = C.min, ONE = C.max, NG = C.accent, F = { fixed: true };
const of = s => { const [p, q] = FORM[s.f], a = clamp(s['a' + p], 1, p - 1), b = p - a, ans = M.answer(p, q); return { p, q, a, b, ans, last: ans ? 5 : 4, ...M.judge(a, b, q) }; };
const fsOf = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), mix = (a, b, u) => a + (b - a) * u;

/* タイルの大きさ（px）は、式を決めると、段階や分け方を変えても同じ。最後の段階だけ、引いて全部の分け方を見わたす */
const view = (s, w, h) => {
  const z = of(s), { p, q } = z, f = fsOf(w, h), l = 2.9 * f, r = .5 * f, t = 1.9 * f, d = 2.9 * f, c = Math.min(z.a, z.b) - 1, hh = h - t - d;
  const W = X + p - 1 + M.SIDE + M.G + 1, H = Math.max(X + p - 1, X + .35 + (Math.ceil(q / 2) - 1) * M.G + 1), W0 = X + .55 + (Math.max(p, Math.min(q, 5)) - 1) * M.G + 1, U1 = Math.min((w - l - r) / W, (w - 2.1 * f) / W0, hh / H), L1 = l + (w - l - r - W * U1) / 2, T1 = t + (hh - H * U1) / 2;
  const H0 = X + 1.1 + M.G + 1, L0 = Math.max(1.6 * f, (w - W0 * U1) / 2), T0 = t + (hh - H0 * U1) / 2, e = P(s.st, 1, 0, .4); // はじめのタイルは、まん中に
  const sp = M.span(p), cap = 3.1 * f, U2 = Math.min(U1, (w - 2.2 * f) / sp, (hh - cap) / (X + p - 1)), L2 = 1.5 * f + (w - 1.9 * f - sp * U2) / 2 + M.slot(c) * U2, T2 = t + (hh - cap - (X + p - 1) * U2) / 2, v = P(s.st, z.last, 0, .55);
  const U = mix(U1, U2, v), L = mix(mix(L0, L1, e), L2, v), T = mix(mix(T0, T1, e), T2, v);
  return { x: [-L / U, (w - L) / U], y: [-(h - T) / U, T / U], pad: [0, 0, 0, 0] };
};

/** 色分けした文字の列。k：[[文字, 色], ...]。at：'m' 中央、'l' 左。幅を返す */
function words(g, px, py, k, size = 1, at = 'm') {
  const f = size * g.fs, wd = t => [...t.replace(/\^\{2\}/g, '²')].reduce((u, c) => u + (/[0-9x]/.test(c) ? .52 : c === '²' ? .36 : /[()]/.test(c) ? .36 : c === ' ' ? .3 : /[+=×]/.test(c) ? .64 : 1), 0), all = k.reduce((u, [t]) => u + wd(t), 0) * f;
  let x = at === 'm' ? px - all / 2 : px;
  for (const [t, c] of k) { const w = wd(t) * f; if (t.trim()) g.text(g.ux(x + w / 2), g.uy(py), t.trim(), { ...F, size, dy: /\^/.test(t) ? -.065 * f : 0, bold: true, color: c || C.ink }); x += w; }
  return all;
}
const tile = (g, t, c, o = {}) => { const q = M.corners(t); g.poly(q, { fill: '#fff', fop: 1, color: 'none' }).poly(q, { fill: c, fop: .3, color: c, w: 2.4, ...o }); };
const at = (t, d) => ({ ...t, c: [t.c[0] + d, t.c[1]] });
/** 角のます。つめる前の破線のわく */
const hole = (g, t, c, o = {}) => g.poly(M.corners({ ...t, w: .9, h: .9 }), { fill: c, fop: .07, color: c, w: 1.8, dash: true, ...o });
const judged = z => z.fit ? ['ちょうど', C.ink] : z.left ? [`${z.left} 枚あまる`, ONE] : [`${z.lack} 枚たりない`, NG];

/** できあがった長方形を1つ（最後の段階で並べるもの） */
function done(g, z, d, on) {
  const pale = on ? {} : { fop: .17, op: .6 };
  tile(g, at(M.sq, d), SQ, pale); if (on) g.text(d + X / 2, -X / 2, 'x^{2}', { ...F, bold: true, color: SQ }); for (let i = 0; i < z.a + z.b; i++) tile(g, at(M.bar1(i, z.a), d), BAR, pale);
  for (let j = 0; j < z.need; j++) j < z.put ? tile(g, at(M.cell(j, z.a), d), ONE, pale) : hole(g, at(M.cell(j, z.a), d), NG);
}
/** 長方形のふちを、左上から右回りに u（0〜1）までたどる */
const frame = (g, a, b, u = 1, d = 0) => { const w = X + a, h = X + b, Q = [[0, 0], [w, 0], [w, -h], [0, -h], [0, 0]], out = [[d, 0]]; let left = u * 2 * (w + h); for (let i = 1; i < 5 && left > 0; i++) { const [p, q] = [Q[i - 1], Q[i]], l = i % 2 ? w : h, k = Math.min(1, left / l); out.push([d + mix(p[0], q[0], k), mix(p[1], q[1], k)]); left -= l; } g.poly(out, { color: C.ink, w: 4.4, close: u > .999 }); };

function draw(g, s) {
  const z = of(s), { st } = s, v = P(st, z.last, .4, .9), gal = st > z.last - 1, f = g.fs, n = Math.ceil(st - 1e-6), still = st === n;
  const a = gal ? Math.min(z.a, z.b) : z.a, b = z.p - a, { q, p, need, put } = z, top = g.Y(0) - .8 * f, W = X + p - 1;

  /* 最後の段階：ほかの分け方を、左から順に並べる */
  if (v > .02) M.pairs(p).forEach(([i, j], k) => { const d = M.slot(k) - M.slot(a - 1), y = M.judge(i, j, q), on = i === a; if (!on && v > .5) done(g, { a: i, b: j, ...y }, d, y.fit); });

  /* x² と x のタイル */
  tile(g, M.sq, SQ); g.text(X / 2, -X / 2, 'x^{2}', { ...F, size: v > .5 ? 1 : 1.35, bold: true, color: SQ });
  const go = i => { const k = i < a ? i : p - 1 - (i - a), t0 = i < a ? .12 + .3 * k / p : .42 + .38 * (i - a) / Math.max(1, b); return P(st, 1, t0, t0 + .2); }; // 右の分、下の分の順に
  const from = i => M.bar0(i < a ? i : p - 1 - (i - a)); // 下へ行くのは、外側のタイルから
  const bars = MA.range(0, p - 1).map(i => [i, go(i)]), fly = u => u > 0 && u < 1; for (const [i, u] of [...bars.filter(b => !fly(b[1])), ...bars.filter(b => fly(b[1]))]) tile(g, M.mix(from(i), M.bar1(i, a), u), BAR); // 動いているものを上に

  /* 角のあき */
  for (let j = 0; j < need; j++) { const c = M.cell(j, a), u = P(st, 2, .6 * j / need, .6 * j / need + .3); if (u > .3) hole(g, c, j < put || n < 3 ? ONE : NG, { op: u }); }

  /* 1 のタイル。わきから角へ1枚ずつ。あまりはわきに残る */
  for (let i = 0; i < q; i++) { const j = q - 1 - i, m = M.mix(M.one0(i), M.side(i, p), P(st, 1, 0, .3)), k = .72 * j / Math.max(1, put), u = j < put ? P(st, 3, k, k + .25) : 0; const op = gal && j >= put ? 1 - P(st, z.last, 0, .2) : 1; if (op > .02) tile(g, M.mix(m, M.cell(j, a), u), ONE, op < 1 ? { op, fop: .3 * op } : {}); }

  const fine = z.fit && st > 3; if (fine) frame(g, a, b, P(st, 4, 0, .75)); if (!z.fit && z.ans && v > .9) frame(g, ...z.ans, 1, M.slot(z.ans[0] - 1) - M.slot(a - 1));

  /* 文字。たて・横の長さは、図形の上と左 */
  const edge = (d, a, b) => { g.text(d + X + a / 2, 0, String(a), { ...F, dy: -.8 * f, bold: true, color: BAR }); g.text(d, -X - b / 2, String(b), { ...F, dx: -.75 * f, bold: true, color: BAR }); };
  const ex = (d = 0) => { g.text(d + X / 2, 0, 'x', { ...F, dy: -.8 * f, bold: true }); g.text(d, -X / 2, 'x', { ...F, dx: -.75 * f, bold: true }); };
  if (n === 0) { ex(); g.text(M.bar0(0).c[0], 0, '1', { ...F, dy: -.8 * f, bold: true }); const o = M.one0(0).c; g.text(o[0] - .5, o[1], '1', { ...F, dx: -.6 * f, bold: true }).text(o[0], o[1] + .5, '1', { ...F, dy: -.7 * f, bold: true }); }
  else if (!gal) {
    if (fine && P(st, 4) > .5) { const m = [(X + a) / 2, -(X + b) / 2]; words(g, g.X(m[0]), top, [['x'], ['+'], [String(a), BAR]], 1.15); words(g, g.X(0) - 1.45 * f, g.Y(m[1]), [['x'], ['+'], [String(b), BAR]], 1.15); }
    else if (P(st, 1, .8, 1) > .5) { ex(); edge(0, a, b); }
    if (n === 3 && still || n === 4 && !z.fit) { const [t, c] = judged(z), y = g.Y(-X - .35) - .9 * f; words(g, g.X(W + M.SIDE + (M.G + 1) / 2), y, [[t, c]]); }
  } else if (v > .9) M.pairs(p).forEach(([i, j], k) => { const d = M.slot(k) - M.slot(a - 1), y = M.judge(i, j, q), [t, c] = judged(y), m = g.X(d + (X + i) / 2), yy = g.Y(-X - p + 1); edge(d, i, j);
    words(g, m, yy + 1.15 * f, [[`${i}×${j} = ${y.need}`, ONE]], 1.05); words(g, m, yy + 2.5 * f, [[t, c]], y.fit ? 1.1 : .9); });

  /* 式 */
  const L = [['x^{2}', SQ], [' + '], [`${p}x`, BAR], [' + '], [String(q), ONE]], R = z.ans ? [[' = '], ['(x'], [' + '], [String(z.fit ? a : z.ans[0]), BAR], ...(z.ans[0] === z.ans[1] ? [[')^{2}']] : [[')(x'], [' + '], [String(z.fit ? b : z.ans[1]), BAR], [')']])] : [], size = 1.45, y = g.h - 1.25 * f, len = k => words({ fs: f, text() { }, ux: () => 0, uy: () => 0 }, 0, 0, k, size);
  const x0 = (g.w - len(L) - len(R)) / 2, wl = words(g, x0, y, L, size, 'l'); if (R.length && (v > .9 || z.fit && P(st, 4, .5, 1) > .5)) words(g, x0 + wl, y, R, size, 'l');
}

const fx = s => poly([1, ...FORM[s.f]]), eq = z => `x^2+${z.p}x+${z.q}=${z.a === z.b ? `(x+${z.a})^2` : `(x+${z.a})(x+${z.b})`}`;
const STEPS = s => { const z = of(s), { p, q, a, b, need, left, lack, fit, ans } = z;
  return [
    `$${fx(s)}$ を表すタイル。$x^2$ が $1$ 枚、$x$ が $${p}$ 本、$1$ が $${q}$ 枚。`,
    `$x$ のタイル $${p}$ 本を、右に $${a}$ 本、下に $${b}$ 本と分けて並べる。`,
    `角があいている。横に $${a}$ 枚、たてに $${b}$ 枚だから、$1$ のタイルは ${'$'}{${a}\\times${b}=${need}}$ 枚いる。`,
    `$1$ のタイル $${q}$ 枚を角に置く。` + (fit ? 'ちょうど長方形になる。' : left ? `$${left}$ 枚あまる。分け方を変えると、どうなるか。` : `$${lack}$ 枚たりない。分け方を変えると、どうなるか。`),
    ...(ans ? [fit ? (a === b ? `$1$ 辺が $x+${a}$ の正方形になる。` : `長方形の横は $x+${a}$、たては $x+${b}$`) + `<br>$${eq(z)}$` : `右に $${a}$ 本、下に $${b}$ 本では、` + (left ? `$1$ のタイルが $${left}$ 枚あまる。` : `$1$ のタイルが $${lack}$ 枚たりない。`)] : []),
    `$x$ のタイルの分け方を全部並べる。<br>` + (ans ? `角に $${q}$ 枚入るのは、$${ans[0]}$ 本と $${ans[1]}$ 本に分けたときだけ。` : `角に $${q}$ 枚入る分け方はない。整数を使って因数分解できない。`)
  ]; };
const slider = p => ({ key: 'a' + p, label: '右の本数 $a$', name: '右に置く本数', min: 1, max: p - 1, step: 1, init: 1, marks: MA.range(1, p - 1), when: s => FORM[s.f][0] === p });

MA.define({
  id: 'j3-factor', subject: 'J3', unit: '式の展開と因数分解',
  title: '因数分解とタイルの長方形',
  lead: '$x$ のタイルを右と下に分けると、角に入る $1$ のタイルの枚数が決まる。ちょうど足りる分け方が、因数分解になる。',
  problem: s => `面積が $x^2$、$x$、$1$ のタイルで $${fx(s)}$ を表す。全部をすき間なく並べて、長方形にできるか。できるときは、$${fx(s)}$ を因数分解しなさい。`,
  vary: s => `$a$（$x$ のタイルのうち、右に置く本数）を $1$ から $${FORM[s.f][0] - 1}$ まで。残りは下に置く`,
  params: [
    { key: 'f', type: 'choice', label: '式', init: 'a', pick: true, options: Object.keys(FORM).map(k => [k, `$${poly([1, ...FORM[k]])}$`]), onset: () => ({ a4: 1, a6: 1, a7: 1 }) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => n === of(s).last ? 2600 : [0, 4200, 1600, 3200, 1100][n], steps: STEPS, enter: (n, s) => { const z = of(s), k = 'a' + z.p; return n === z.last ? { [k]: Math.min(z.a, z.b) } : n === 4 && !z.fit ? { [k]: z.ans[0] } : {}; } },
    slider(6), slider(7), slider(4)
  ],
  plots: [{ ratio: .9, view, draw }],
  readout: s => { const z = of(s); return s.st < 2 ? [] : [['$x$ のタイル（和）', `$${z.a}+${z.b}=${z.p}$ (本)`, BAR], ['角に入る枚数（積）', `$${z.a}\\times${z.b}=${z.need}$ (枚)`, ONE]]; },
  points: [
    '$x^2+(a+b)x+ab=(x+a)(x+b)$',
    '$x$ の係数が<b>和</b>、数の項が<b>積</b>になる2数 $a,\\ b$ をさがす。',
    '積になる2数の組は少ないから、積から先にさがすと早い。',
    '和と積の両方に合う整数の組がなければ、この方法では因数分解できない。'
  ],
  exercises: [
    { level: '基本', q: '次の式を因数分解しなさい。<br>(1) $x^2+8x+15$　(2) $x^2+9x+8$', hint: '(1) 積が $15$ になる2数の組を書き出し、和が $8$ になるものを選ぶ。',
      a: '(1) 積が $15$、和が $8$ の2数は $3$ と $5$。<br>$x^2+8x+15=(x+3)(x+5)$<br>(2) 積が $8$、和が $9$ の2数は $1$ と $8$。<br>$x^2+9x+8=(x+1)(x+8)$' },
    { level: '基本', q: '次の式を因数分解しなさい。<br>(1) $x^2-7x+12$　(2) $x^2+2x-15$', hint: '(1) 積が正で和が負だから、2数はどちらも負。(2) 積が負だから、2数は正と負。',
      a: '(1) 積が $12$、和が $-7$ の2数は $-3$ と $-4$。<br>$x^2-7x+12=(x-3)(x-4)$<br>(2) 積が $-15$、和が $2$ の2数は $5$ と $-3$。<br>$x^2+2x-15=(x+5)(x-3)$' },
    { level: '標準', q: '$x^2$ のタイルが $1$ 枚、$x$ のタイルが $10$ 本ある。これに $1$ のタイルを $16$ 枚加えて、全部をすき間なく並べて長方形を作る。この長方形のまわりの長さを、$x$ を使った式で表しなさい。', hint: '長方形のたてと横は、$x^2+10x+16$ の因数。',
      a: '$x^2+10x+16=(x+2)(x+8)$ だから、2辺は $x+2$ と $x+8$。<br>まわりの長さは $2\\{(x+2)+(x+8)\\}=4x+20$' },
    { level: '標準', q: '$x^2+\\square x+12$ が $(x+a)(x+b)$ の形に因数分解できるように、$\\square$ に入る自然数を全部求めなさい。ただし、$a,\\ b$ は自然数とする。', hint: '$ab=12$ になる自然数の組を全部書き出す。$\\square$ は $a+b$。',
      a: '積が $12$ になる組は、$1$ と $12$、$2$ と $6$、$3$ と $4$。<br>それぞれの和を求めて、$\\square$ は $13,\\ 8,\\ 7$' },
    { level: '発展', q: '$n$ は自然数とする。$n^2+12n+20$ が素数になることはあるか。因数分解を使って説明しなさい。', hint: '素数は、$1$ とその数自身のほかに約数がない。2つの因数は、それぞれ $1$ になることがあるか。',
      a: '積が $20$、和が $12$ の2数は $2$ と $10$ だから、<br>$n^2+12n+20=(n+2)(n+10)$<br>$n$ は自然数だから、$n+2$ は $3$ 以上、$n+10$ は $11$ 以上の自然数。<br>$1$ より大きい2つの自然数の積で表せるから、素数になることはない。' }
  ],
  thumb: { f: 'a', st: 4, a6: 2 }
});
})();
