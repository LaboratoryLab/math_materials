(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j3-parabola-range'], { K, f } = M;
const COL = { gr: C.main, x: C.gold, y: C.min, end: C.max, miss: C.accent };   // グラフ／x の変域／y の変域／両端の値だけの範囲／ぬけている所
const TEX = { u1: 'x^2', u2: '\\dfrac12x^2', d1: '-x^2', d2: '-\\dfrac12x^2' }, FIG = { u1: 'y=x^{2}', u2: 'y=\\frac{1}{2}x^{2}', d1: 'y=-x^{2}', d2: 'y=-\\frac{1}{2}x^{2}' };
const keys = k => k[1] === '1' ? ['p', 'q'] : ['u', 'v'], ends = s => keys(s.k).map(i => s[i]), N = s => Math.ceil((s.st || 0) - 1e-6), rest = s => s.st >= N(s) - 1e-6, mix = (a, b, u) => a + (b - a) * u;
const cal = (k, x) => `${{ u1: '', u2: '\\dfrac12\\times', d1: '-', d2: '-\\dfrac12\\times' }[k]}${x < 0 ? `(${x})` : x}^2`;
const rg = (a, v, b) => `{${num(a)}\\leqq ${v}\\leqq ${num(b)}}`;
const STEPS = s => {
  const [p, q] = ends(s), r = M.solve(s.k, p, q), up = K[s.k].a > 0, [a, b] = r.ends.map(v => num(v)), [lo, hi] = r.band, way = (v, w) => Math.abs(v) < Math.abs(w) === up ? 'ふえる' : 'へる';
  return [
    `$x$ が $${p}$ から $${q}$ まで変わるとき、$y$ はどこからどこまで変わるか。`,
    '点をとって、なめらかな曲線で結ぶ。グラフは、$y$ 軸について対称な<b>放物線</b>になる。',
    '$x$ の変域に入るのは、グラフの太い部分だけ。<br>この部分の $y$ の値を調べる。',
    a === b ? `両端の $y$ の値は、どちらも $${a}$。<br>$y$ はいつも $${a}$ といえるか。` : `両端の $y$ の値は $${a}$ と $${b}$。<br>$y$ の変域は $${rg(lo, 'y', hi)}$ といえるか。`,
    r.turn ? `点を $p$ から $q$ まで動かす。$y$ は $${a}\\to0\\to${b}$ と変わる。<br>$x=0$ の所で<b>折り返す</b>。` : `点を $p$ から $q$ まで動かす。$y$ は $${a}\\to${b}$ と変わる。<br>$y$ は${way(p, q)}だけで、<b>折り返さない</b>。`,
    r.turn ? `両端の値だけの範囲からは、グラフがはみ出す。<br>$${up ? `{0\\leqq y<${num(lo)}}` : `{${num(hi)}<y\\leqq0}`}$ の所がぬけている。` : `グラフは、両端の値だけの範囲にちょうどおさまる。<br>${r.zero ? '$x=0$ が、ちょうど変域の端にある。' : '$x$ の変域に $0$ をふくまないから。'}`,
    `$y$ の変域は $${rg(r.y[0], 'y', r.y[1])}$<br>${r.zero ? `$x$ の変域に $0$ をふくむので、<b>${up ? '最小' : '最大'}は $0$</b>。` : '$x$ の変域に $0$ をふくまないので、両端の値でよい。'}`
  ];
};

/** 横長の画面では、横の1目もりを少し広くする */
const view = (s, w, h) => { const pad = [13, 12, 9, 12], ky = (h - 22) / 11.7, kx = Math.min((w - 24) / 9.5, ky * 1.4), X = (w - 24) / 2 / kx, up = K[s.k].a > 0; return { x: [-X, X], y: up ? [-1.3, 10.25] : [-10.1, 1.6], pad }; };
/** 持ち手の輪（半径18px）の外に文字を置くときの、点からの間（文字の大きさを1とする） */
const far = g => 19 / g.fs + .5;
const put = (g, x, y, t, dx, dy, o = {}) => g.text(x, y, t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
const draw = (g, s) => {
  const k = s.k, a = K[k].a, up = a > 0 ? 1 : -1, L = K[k].L, [p, q] = ends(s), r = M.solve(k, p, q), n = N(s), st = s.st, P = (i, u, v) => prog(st, i, u, v), F = x => f(k, x), top = up * 10.25, zero = (color) => put(g, 0, 0, '0', q ? p ? .5 : -.5 : .5, (p && q ? .82 : -.68) * up, { anchor: q && !p ? 'r' : 'l', color, bold: true }); // 0 の文字は、グラフの太い部分がない側へ
  const w6 = P(6, 0, .6), fade = 1 - w6, yl = (y, color) => { const d = p > 0 && Math.abs(y) < 1 ? -1 : 1; if (y) put(g, 0, y, num(y), .5 * d, -.68 * up, { anchor: d > 0 ? 'l' : 'r', color, bold: true }); else zero(color); };
  g.grid({ step: 1 });
  if (n >= 2) g.rect(p, 0, q - p, top, { color: 'none', fill: C.band, fop: MA.round(.42 * P(2, 0, .4) * (1 - .6 * P(5, 0, .4)), 2) });
  // 両端の値だけの範囲（オレンジ）→ 正しい変域（緑）。段階6では、ぬけていた所まで枠を広げる
  if (n >= 5) {
    const u = P(5, 0, .4), y0 = mix(r.band[0], r.y[0], w6), y1 = mix(r.band[1], r.y[1], w6), box = (c, op) => op > .02 && g.rect(p, y0, q - p, y1 - y0, { color: c, w: 3.4, fill: c, fop: .1, op: MA.round(op, 2) });
    if (r.miss && P(5, .5, .8) * fade > .02) g.rect(p, r.miss[0], q - p, r.miss[1] - r.miss[0], { color: 'none', fill: COL.miss, fop: MA.round(.16 * P(5, .5, .8) * fade, 2) });
    box(COL.end, u * fade); box(COL.y, w6);
  }
  g.axes({ xticks: false, yticks: false, origin: false, x: '', y: '' });
  put(g, g.x1, 0, 'x', -.3, .95 * up); put(g, 0, g.y1, 'y', -.8, .35); put(g, 0, 0, 'O', -.65, .82 * up);
  // x の変域
  g.seg([p, 0], [q, 0], { color: COL.x, w: 7 });
  // グラフ
  const all = (color, w, op = 1) => op > .02 && g.fn(F, { color, w, op: MA.round(op, 2), n: 240 });
  if (n === 1) {
    for (let x = -L; x <= L; x++) { const u = clamp((st * 1.75 * (L + 1) - Math.abs(x)) / 1.1, 0, 1), h = clamp(u / .6, 0, 1), op = 1 - clamp((u - .7) / .3, 0, 1); if (u <= 0) continue; if (x && op > .02) g.seg([x, 0], [x, F(x) * h], { color: COL.y, w: 3, op: MA.round(op, 2) }); if (h === 1) g.pt(x, F(x), { color: COL.gr, r: 6.4 }); }
    const c = P(1, .62, 1) * 4.9; if (c > 0) g.fn(F, { from: -c, to: c, color: COL.gr, w: 4, n: 240 });
  }
  if (n >= 2) {
    const u = P(2, .12, 1), d = 1 - P(2, 0, .4); all('#a9bff2', 2.6); all(COL.gr, 4, d); if (u > 0) g.fn(F, { from: p, to: mix(p, q, u), color: COL.gr, w: 5.4, n: 200 });
    if (n === 2 && d > .45) for (let x = -L; x <= L; x++) g.pt(x, F(x), { color: COL.gr, r: 6.4 * d });
    const o = r.out, m = P(5, .5, .8) * fade; if (o && m > .02) g.fn(F, { from: -o, to: o, color: COL.miss, w: 5.8, n: 120, op: MA.round(m, 2) });
  }
  // y 軸の上：両端の値（オレンジ）、点の影がぬった所（緑）
  if (n >= 3) {
    const h = P(3, 0, .5), e = P(3, .55, .95);
    [p, q].forEach((x, i) => { if (fade > .02) g.seg([x, F(x)], [mix(x, 0, h), F(x)], { color: COL.end, w: 2.4, dash: true, op: MA.round(fade, 2) }); });
    if (n === 6 && !r.zero) [p, q].forEach(x => g.seg([p > 0 ? p : q, F(x)], [0, F(x)], { color: COL.y, w: 2.4, dash: true, op: MA.round(w6, 2) }));
    if (e > 0 && n < 6) g.seg([0, r.ends[0]], [0, mix(r.ends[0], r.ends[1], e)], { color: COL.end, w: 7 });
  }
  if (n >= 4) {
    const x = n === 4 ? s.x : q, y = M.span(k, p, x), m = P(5, .5, .8) * fade;
    g.seg([0, y[0]], [0, y[1]], { color: COL.y, w: 7 }); if (r.miss && m > .02) g.seg([0, r.miss[0]], [0, r.miss[1]], { color: COL.miss, w: 7, op: MA.round(m, 2) });
  }
  // 点
  g.pt(p, 0, { color: COL.x, r: 6 }).pt(q, 0, { color: COL.x, r: 6 }); for (const [x, t] of [[p, 'p'], [q, 'q']]) put(g, x, 0, t, x ? 0 : .5 * far(g), (x ? 1 : .87) * far(g) * up, { color: COL.x, bold: true });
  if (n >= 2) { const e = P(2, .1, .2), z = P(2, .9, 1); if (e) g.pt(p, F(p), { color: COL.gr, r: 7 * e }); if (z) g.pt(q, F(q), { color: COL.gr, r: 7 * z }); }
  if (n >= 3 && n < 6 && P(3, .45, .5) === 1) r.ends.forEach((y, i) => { g.pt(0, y, { color: COL.end, r: 6 }); if (!i || y !== r.ends[0]) yl(y, COL.end); });
  if (n === 4) { const x = s.x, y = F(x); g.seg([x, 0], [x, y], { color: COL.x, w: 2.6, dash: true }).seg([x, y], [0, y], { color: COL.y, w: 2.6, dash: true }).pt(x, 0, { color: COL.x, r: 6 }).pt(0, y, { color: COL.y, r: 7.5 }).pt(x, y, { color: C.ink, r: 8.5 }); }
  if (r.turn && (n === 4 && s.x >= 0 || n === 5)) { if (n === 5 || s.x > 0) g.pt(0, 0, { color: n === 5 && P(5, .5, .8) > .5 ? COL.miss : COL.y, r: 6.5 }); yl(0, n === 5 && P(5, .5, .8) > .5 ? COL.miss : COL.y); }
  if (n === 6) r.y.forEach(y => { g.pt(0, y, { color: COL.y, r: 6.5 }); yl(y, COL.y); });
  if (n > 1 || P(1, .62, 1) === 1) { const d = p >= L - 1 ? -1 : 1; put(g, d * Math.sqrt(6.4 / Math.abs(a)), up * 6.4, FIG[k], -.75 * d, 0, { anchor: d > 0 ? 'r' : 'l', color: COL.gr, bold: true }); } // 枠の左の線が来るときは、反対側の枝の内側へ
};

const last = s => N(s) === 6 && rest(s);
/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-parabola-range', subject: 'J3', unit: '関数 y=ax²',
  title: 'y=ax² のグラフと変域',
  lead: 'x の変域の端から端まで点を動かすと、0 をふくむときは途中で折り返す。両端の値だけで求めるまちがいとの違いが見える。',
  problem: s => `関数 $y=${TEX[s.k]}$ で、$x$ の変域が $` + '{p\\leqq x\\leqq q}$ のとき、$y$ の変域を求めなさい。',
  vary: s => N(s) === 4 ? '$x$（グラフの上を動く点の $x$ 座標）を $p$ から $q$ まで' : `$p,\\ q$（$x$ の変域の両端）を $-${K[s.k].L}$ から $${K[s.k].L}$ まで`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '関数', init: 'u1', options: Object.keys(K).map(k => [k, `$y=${TEX[k]}$`]) },
    { key: 'st', type: 'step', init: 0, ms: n => [0, 3200, 1900, 2600, 5200, 2600, 2200][n], steps: STEPS },
    { key: 'p', label: '$p$', name: 'p', min: -3, max: 2, step: 1, init: -2, marks: [-3, 0, 2], when: s => s.k[1] === '1' && N(s) !== 4 },
    { key: 'q', label: '$q$', name: 'q', min: -2, max: 3, step: 1, init: 3, marks: [-2, 0, 3], when: s => s.k[1] === '1' && N(s) !== 4 },
    { key: 'u', label: '$p$', name: 'p', min: -4, max: 3, step: 1, init: -2, marks: [-4, 0, 3], when: s => s.k[1] === '2' && N(s) !== 4 },
    { key: 'v', label: '$q$', name: 'q', min: -3, max: 4, step: 1, init: 4, marks: [-3, 0, 4], when: s => s.k[1] === '2' && N(s) !== 4 },
    { key: 'x', label: '$x$', name: 'x', min: -4, max: 4, step: .1, init: 4, marks: [-4, -2, 0, 2, 4], show: v => num(v, 1), when: s => N(s) === 4 }
  ],
  /** p<q を守る（動かした方に、もう一方がついていく）。段階4では、点 x が p から q まで進み、着いたあとはスライダーで自由に動かせる。at は直前の [段階, p, q]（アドレスには出ない） */
  normalize: s => {
    const [i, j] = keys(s.k), at = s.at; let p = s[i], q = s[j]; if (p >= q) { if (at && at[1] === p && at[2] !== q) p = q - 1; else q = p + 1; }
    const go = N(s) === 4 && !rest(s), free = N(s) === 4 && !(at && at[0] !== 4); return { [i]: p, [j]: q, x: go ? M.run(p, q, s.st - 3) : free ? clamp(s.x, p, q) : q, at: [s.st, p, q] };
  },
  plots: [{ ratio: 1.08, view, draw, handles: s => { const [i, j] = keys(s.k), [p, q] = ends(s); return N(s) === 4 ? rest(s) ? [{ x: s.x, y: f(s.k, s.x), name: '動く点', move: x => ({ x: clamp(x, p, q) }) }] : [] : [{ x: p, y: 0, name: '左の端p', move: x => ({ [i]: x }) }, { x: q, y: 0, name: '右の端q', move: x => ({ [j]: x }) }]; } }],
  readout: s => { const [p, q] = ends(s), r = M.solve(s.k, p, q), n = N(s), o = [['$x$ の変域', `$${rg(p, 'x', q)}$`, COL.x]];
    if (n > 3 || n === 3 && rest(s)) o.push(['両端の $y$ の値', `$${cal(s.k, p)}=${num(r.ends[0])}$、$${cal(s.k, q)}=${num(r.ends[1])}$`, COL.end]); if (last(s)) o.push(['$y$ の変域', `$${rg(r.y[0], 'y', r.y[1])}$`, COL.y]); return o; },
  cases: s => { if (!last(s)) return { groups: [] }; const [p, q] = ends(s), z = M.solve(s.k, p, q).zero, up = K[s.k].a > 0; return { groups: [{ title: '$x$ の変域に $0$ をふくむか', items: [
    { when: 'ふくむ（$a>0$）', then: '最小は $0$、最大は $0$ から遠い端', on: z && up }, { when: 'ふくむ（$a<0$）', then: '最大は $0$、最小は $0$ から遠い端', on: z && !up }, { when: 'ふくまない', then: '両端の値が、最小と最大', on: !z }] }] }; },
  points: [
    'まず、<b>$x$ の変域に $0$ をふくむか</b>を見る。',
    'ふくむとき：$a>0$ なら最小が $0$、$a<0$ なら最大が $0$。もう一方は、$0$ から遠い端の値。',
    'ふくまないとき：両端の値が、最小と最大になる。'
  ],
  thumb: { st: 6 },
  exercises: [
    { level: '基本', q: '関数 $y=2x^2$ で、$x$ の変域が次のとき、$y$ の変域を求めなさい。<br>(1) ${1\\leqq x\\leqq 3}$<br>(2) ${-3\\leqq x\\leqq 2}$', hint: '$x$ の変域に $0$ をふくむかを、先に見る。',
      a: '(1) $0$ をふくまない。$x=1$ のとき $y=2$、$x=3$ のとき $y=18$ だから、${2\\leqq y\\leqq 18}$<br>(2) $0$ をふくむので、最小は $0$。$0$ から遠い端は $x=-3$ で $y=18$ だから、${0\\leqq y\\leqq 18}$' },
    { level: '基本', q: '関数 $y=-3x^2$ で、$x$ の変域が次のとき、$y$ の変域を求めなさい。<br>(1) ${-2\\leqq x\\leqq 1}$<br>(2) ${-4\\leqq x\\leqq -1}$', hint: 'グラフは下に開く。$0$ をふくむとき、$0$ は最大になる。',
      a: '(1) $0$ をふくむので、最大は $0$。$0$ から遠い端は $x=-2$ で $y=-12$ だから、${-12\\leqq y\\leqq 0}$<br>(2) $0$ をふくまない。$x=-4$ のとき $y=-48$、$x=-1$ のとき $y=-3$ だから、${-48\\leqq y\\leqq -3}$' },
    { level: '標準', q: '関数 $y=\\dfrac14x^2$ で、$x$ の変域が ${-4\\leqq x\\leqq 2}$ のとき、$y$ の変域を ${1\\leqq y\\leqq 4}$ と答えた。この答えは正しいといえるか。正しくないときは、正しい $y$ の変域を求めなさい。', hint: '$x=-4$ から $x=2$ までの部分だけ、グラフを太くかいてみる。',
      a: '正しいといえない。$1$ と $4$ は両端の値で、途中の $x=0$ のとき $y=0$ になることがぬけている。<br>正しい変域は ${0\\leqq y\\leqq 4}$' },
    { level: '標準', q: '次の値を求めなさい。<br>(1) 関数 $y=ax^2$ で、$x$ の変域が ${-3\\leqq x\\leqq 2}$ のとき、$y$ の変域は ${-6\\leqq y\\leqq 0}$ である。$a$ の値<br>(2) 関数 $y=2x^2$ で、$x$ の変域が ${p\\leqq x\\leqq 1}$ のとき、$y$ の変域は ${0\\leqq y\\leqq 32}$ である。$p$ の値', hint: '(1) $y=-6$ になるのは、どちらの端か。(2) $x=1$ のとき $y=2$ で、$32$ ではない。',
      a: '(1) $0$ から遠い端 $x=-3$ で $y=-6$ になる。$-6=a\\times(-3)^2$ から $a=-\\dfrac23$<br>(2) $x=p$ のとき $y=32$ だから $2p^2=32$、$p=\\pm4$。$p$ は $1$ より小さいので $p=-4$<br>このとき変域に $0$ をふくみ、最小は $0$ で、合っている。' },
    { level: '発展', q: '$x$ の変域が ${-2\\leqq x\\leqq 4}$ のとき、$2$ つの関数 $y=\\dfrac34x^2$ と $y=bx+c$ の $y$ の変域が同じになった。$b>0$ のとき、$b,\\ c$ の値を求めなさい。', hint: '$y=bx+c$ のグラフは直線なので、$y$ の変域は両端の値で決まる。',
      a: '$y=\\dfrac34x^2$ は、$0$ をふくむので最小は $0$、最大は $x=4$ のとき $12$。$y$ の変域は ${0\\leqq y\\leqq 12}$<br>$b>0$ だから、$y=bx+c$ は $x=-2$ のとき $y=0$、$x=4$ のとき $y=12$。<br>$-2b+c=0,\\ 4b+c=12$ を解いて $b=2,\\ c=4$' }
  ].map(e => ({ ...e, q: nz(e.q) }))
});
})();
