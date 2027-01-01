(() => {
const { C, prog } = MA, M = MA.math['j3-complete-square'], COL = { x: C.main, p: C.min, add: C.max, all: C.sub, neg: C.accent }; // x² の正方形／px の長方形／たす正方形／できた正方形の1辺／負の解
const B = { bold: true }, tc = (c, t) => `\\textcolor{${COL[c]}}{${t}}`;

/* ---------- 正確な値の文字。F は分数の書き方（図では \frac、文では \dfrac） ---------- */
const texts = (p, q, F = 'frac') => {
  const e = M.exact(p, q), one = e.m === 1, rt = k => one ? String(k) : `${k === 1 ? '' : k}\\sqrt{${e.m}}`, fr = a => `\\${F}{${a}}{2}`;
  const k = e.even ? e.k / 2 : e.k, hn = p / 2; // p が偶数なら n は 4 の倍数なので k は偶数
  return { one, h: e.even ? String(hn) : fr(p), sq: e.even ? String(hn * hn) : `\\${F}{${p * p}}{4}`, R: e.even ? String(q + hn * hn) : `\\${F}{${e.n}}{4}`, r: e.even ? rt(k) : fr(rt(k)),
    x: one ? String((k - (e.even ? hn : p)) / (e.even ? 1 : 2)) : e.even ? `-${hn}+${rt(k)}` : fr(`-${p}+${rt(k)}`), neg: one ? String(-(k + (e.even ? hn : p)) / (e.even ? 1 : 2)) : e.even ? `-${hn}-${rt(k)}` : fr(`-${p}-${rt(k)}`) };
};
/** もとの式の左辺に解を代入した計算。sg=1：正の解、-1：負の解 */
const check = (p, q, sg) => {
  const e = M.exact(p, q), h = p / 2; if (e.m === 1) { const v = (-p + sg * e.k) / 2; return `${v * v}${MA.signed(p * v)}=${q}`; }
  const a = sg > 0 ? '-' : '+', b = sg > 0 ? '+' : '-'; if (e.even) { const t = `${h * e.k}\\sqrt{${e.m}}`; return `${2 * h * h + q}${a}${t}-${2 * h * h}${b}${t}=${q}`; }
  const t = `${p * e.k === 1 ? '' : p * e.k}\\sqrt{${e.m}}`; return `\\dfrac{${p * p + 2 * q}${a}${t}-${p * p}${b}${t}}{2}=${q}`; // x²=(p²+2q∓pk√m)/2、px=(−p²±pk√m)/2
};
const PX = p => `${p}x`;

/* 画面に入れる範囲。右辺の数を動かしても目盛が変わらないように、いちばん大きいときに合わせる。はじめは横に長い図、次に正方形、最後は数直線 */
const view = (s, w, h) => {
  const m = M.make(s.p, M.Q[1]), { x, h: a, r } = m, st = s.st, up = prog(st, 2, 0, .3), sq = prog(st, 3, 0, .4), ax = prog(st, 6, 0, .4), f = MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), P = 6, L = M.lerp;
  const b = L(L(L([-s.p, x, 0, x], [-s.p, x, 0, r], up), [-a, x, 0, r], sq), [m.neg, x, 0, r], ax), pad = L(L([1.1, 1.6, s.p % 2 ? 2.5 : 1.7, 1.2], [2.2, 2, s.p % 2 ? 2.4 : 1.9, 1.9], sq), [2, 2.2, s.p % 2 ? 5.4 : 4.2, 1.1], ax).map(v => v * f); // 左・右・下・上の余白
  const k = Math.min((w - pad[0] - pad[1]) / (b[1] - b[0]), (h - pad[2] - pad[3]) / (b[3] - b[2]));
  return { x: [b[0] - (pad[0] - P) / k, b[1] + (pad[1] - P) / k], y: [b[2] - (pad[2] - P) / k, b[3] + (pad[3] - P) / k], equal: true, pad: [P, P, P, P] };
};

function draw(g, s) {
  const r = M.make(s.p, s.q), T = texts(s.p, s.q), st = s.st, n = Math.ceil(st - 1e-6), still = st === n, { x, h } = r, f = g.fs, c = M.mid;
  const fill = (q, col, o = {}) => g.poly(q, { fill: '#fff', fop: 1, color: 'none' }).poly(q, { fill: col, fop: .3, color: col, w: 3, ...o });
  const inside = (q, t, col, size = 1.3, o = {}) => g.text(...c(q), t, { fixed: true, anchor: 'm', bold: true, size, color: col, ...o }), side = (p, q, t, o = {}) => g.side(p, q, t, { from: [x / 2, x / 2], ...B, size: 1.15, gap: 6 * g.u + (s.p % 2 && p[1] === q[1] && t.startsWith('\\') ? .5 * f : 0), ...o }); // 横の辺の分数は、線から少し離す
  const xs = Math.min(1.35, x * g.kx / f * .62), half = `${T.h}x`;

  /* 部品：x² の正方形と、p x の長方形（切ったあとは2枚） */
  if (n < 5) { fill(n < 1 ? r.bar : r.right, COL.p); fill(r.x2, COL.x); }
  if (n === 1) { const u = prog(st, 1, 0, .6); fill(r.left, COL.p, { color: 'none' }).poly(r.bar, { color: COL.p, w: 3 }).seg([-h, x], [-h, x * (1 - u)], { color: C.ink, w: 3.4, dash: true }); }
  if (n === 2) { g.poly(r.left, { color: COL.p, w: 2, dash: true, op: .8 }); fill(M.carry(r, prog(st, 2, .2, .95)), COL.p, { w: still ? 3 : 4.2 }); }
  if (n === 3 || n === 4) fill(r.top, COL.p);

  /* 欠けた角と、そこへ入れる正方形 */
  if (n === 3) { const u = prog(st, 3, .45, .9); g.poly(r.corner, { fill: COL.add, fop: .07 * u, color: COL.add, w: 3, dash: true, op: u }); }
  if (n === 4) { const u = prog(st, 4, .1, .8); g.poly(r.corner, { color: COL.add, w: 3, dash: true }); const a = prog(st, 4, 0, .12), d = [-Math.min(.75 * h, -h - g.x0), Math.min(.4 * h, g.y1 - x - h)], q = M.move(r.corner, [d[0] * (1 - u), d[1] * (1 - u)]); // はじめは、画面に入る所まで離して浮かせておく
    g.poly(q, { fill: '#fff', fop: a, color: 'none' }).poly(q, { fill: COL.add, fop: .3 * a, color: COL.add, w: u < 1 ? 4.2 : 3, op: a }); }
  if (st > 3.8 && n === 4) g.poly(r.big, { color: C.ink, w: 4.4, op: prog(st, 4, .8, 1) });
  if (n >= 5) { const u = prog(st, 5, 0, .5), no = { color: 'none' }; g.poly(r.big, { fill: '#fff', fop: 1, ...no }); // 1枚の正方形とみる：中の線を消し、色をうすくする
    for (const [q, c] of [[r.x2, COL.x], [r.right, COL.p], [r.top, COL.p], [r.corner, COL.add]]) g.poly(q, { fill: c, fop: .3 - .19 * u, ...(u < 1 ? { color: c, w: 3, op: 1 - u } : no) });
    g.poly(r.big, { color: C.ink, w: 4.4 }); if (n === 5) g.seg([-h, 0], [-h, r.r], { color: COL.all, w: 6.5, op: u }); }

  /* 図形の中の文字（面積） */
  if (n < 5) { const fly = M.carry(r, n === 2 ? prog(st, 2, .2, .95) : 1), free = q => n !== 2 || still || !M.near(c(q), fly, .8 * f / g.kx); // 上を通る紙にかくれる文字は消す
    if (free(r.x2)) inside(r.x2, 'x^{2}', COL.x, xs); if (n < 1) inside(r.bar, PX(s.p), COL.p); else { if ((n > 1 || still) && free(r.right)) inside(r.right, half, COL.p, 1.2); if (n === 1 && still) inside(r.left, half, COL.p, 1.2); if (n === 2) inside(fly, half, COL.p, 1.2); if (n > 2) inside(r.top, half, COL.p, Math.min(1.2, x * g.kx / f * .5)); } }
  if (n === 3 && still) inside(r.corner, '?', COL.add, 1.6);
  if (n === 4 && still) inside(r.corner, T.sq, COL.add, 1.35);
  if (n >= 5) { const up = prog(st, 6, 0, .4); if (n > 5 || still) g.text(r.x / 2 - h / 2, r.r * (.5 + (s.p % 2 ? .22 : .14) * up), T.R, { fixed: true, anchor: 'm', bold: true, size: 1.7 - (s.p % 2 ? .4 : .25) * up }); }

  /* 辺の長さ */
  if (n < 6) { side([0, 0], [x, 0], 'x', { color: COL.x });
    if (n < 1) side([-s.p, 0], [0, 0], String(s.p), { color: COL.p });
    else { if (n > 1 || still) side([-h, 0], [0, 0], T.h, { color: COL.p }); if (n === 1 && still) side([-s.p, 0], [-h, 0], T.h, { color: COL.p }); }
    if (n < 5) side([x, 0], [x, x], 'x', { color: COL.x }); if (n === 2 && still || n === 3 || n === 4) side([x, x], [x, x + h], T.h, { color: COL.p }); }
  if (n === 3 && still) { const o = { from: c(r.corner), color: COL.add }; side([-h, x + h], [0, x + h], T.h, o); side([-h, x], [-h, x + h], T.h, o); }
  if (n === 5 && still) side([-h, 0], [-h, r.r], T.r, { color: COL.all, size: 1.3 });

  /* 下の辺を数直線に重ねる。1辺の長さの矢印を、-h の点のまわりに回す：上から右へ倒すと正の解、右から左へ回すと負の解 */
  if (n >= 6) { const u = prog(st, 6, .25, .45), dot = 7 * g.u / g.kx, tk = 5 * g.u / g.kx, odd = s.p % 2, e = { fixed: true, anchor: 'm' }, y1 = .95 * f, y2 = (odd ? 3.1 : 2.45) * f;
    g.seg([g.x0 - 1, 0], [g.x1 + 1, 0], { color: C.ink, w: 2.4, op: u }); for (const t of [-h, 0]) g.seg([t, tk], [t, -tk], { color: C.ink, w: 2.4, op: u });
    if (u === 1) g.text(-h, 0, `-${T.h}`, { ...e, dy: odd ? y1 * 1.25 : y1, ...B, color: COL.p }).text(0, 0, '0', { ...e, dy: y1 });
    const arm = (w, done, to, t, name, col, pc) => { const L = r.r - (done ? dot : 0); g.arrow([-h, 0], [-h + L * Math.cos(w), L * Math.sin(w)], { color: col, w: 5.5, head: 4 }); if (done) g.pt(to, 0, { r: 7, color: pc }).text(to, 0, name, { ...e, dy: y2, ...B, size: 1.25, color: pc }).text((to - h) / 2, 0, t, { ...e, dy: -(odd ? 1.35 : .95) * f, ...B, size: 1.1, color: col }); };
    const a = prog(st, 6, .45, .95), b = prog(st, 7, .1, .9); arm(Math.PI / 2 * (1 - a), a === 1, r.x, `+${T.r}`, T.x, COL.all, COL.x); if (b) arm(Math.PI * b, b === 1, r.neg, `-${T.r}`, T.neg, COL.neg, COL.neg); g.pt(-h, 0, { r: 5.5 }); }
}

const ON = [[6, 16], [4, 9], [3, 10]], nb = t => `<span style="white-space:nowrap">${t}</span>`; // nb：途中で行を折らない
MA.define({
  id: 'j3-complete-square', subject: 'J3', unit: '二次方程式',
  title: '二次方程式と平方の形',
  lead: '$x^2+px$ を正方形と長方形の面積とみて、切って移すと、角が1か所欠けた正方形になる。角をたすと $(x+m)^2=n$ の形になり、平方根で解ける。',
  problem: s => `二次方程式 $x^2+${s.p}x=${s.q}$ を、左辺が $(x+m)^2$ の形になるように変形して解きなさい。`,
  vary: s => `式の<b>右辺の数</b>（$x^2$ と $${s.p}x$ を合わせた面積）を $${M.Q[0]}$ から $${M.Q[1]}$ まで`,
  params: [
    { key: 'p', type: 'choice', pick: true, label: '左辺', init: 6, options: ON.map(([p]) => [p, `$x^2+${p}x$`]), onset: v => ({ q: ON.find(o => o[0] === v)[1] }) },
    { key: 'st', type: 'step', init: 0, ms: n => ({ 1: 1400, 2: 3200, 3: 2000, 4: 2200, 5: 1400, 6: 2600, 7: 2200 })[n], steps: s => { const { p, q } = s, T = texts(p, q, 'dfrac'), sum = `x+${T.h}`; return [
      `$x$ を正の長さとみる。$${tc('x', 'x^2')}$ は正方形、$${tc('p', PX(p))}$ は縦 $x$、横 $${p}$ の長方形で、合わせた面積は $${q}$`,
      `長方形を半分に切る。1枚の横は $\\dfrac{${p}}{2}${p % 2 ? '' : '=' + T.h}$`,
      `左の1枚を $90^\\circ$ 回して、正方形の上へ移す。切って動かしただけなので、面積は $${q}$ のまま。`,
      `角が1か所欠けた正方形になった。欠けた所は、1辺が $${tc('add', T.h)}$ の正方形。$x$ が分からなくても、面積は決まる。`,
      `両辺に $${p % 2 ? `\\left(${T.h}\\right)^2` : T.h + '^2'}=${tc('add', T.sq)}$ をたすと、1辺が $${sum}$ の正方形。<br>$\{${tc('x', 'x^2')}+${tc('p', PX(p))}+${tc('add', T.sq)}=${q}+${tc('add', T.sq)}}$`,
      `$${p % 2 ? `\\left(${sum}\\right)` : `(${sum})`}^2=${T.R}$ で、1辺は正だから $\{${sum}=${tc('all', T.r)}}$。<br>よって ${nb(`$x=-${T.h}+${T.r}${T.one ? '=' + T.x : p % 2 ? '=' + T.x : ''}$`)}`,
      `下の辺を数直線に重ね、左の辺を右へ倒す。$x$ は、$-${T.h}$ から右へ $${tc('all', T.r)}$ 進んだ数。`,
      `2乗して $${T.R}$ になる数は $${tc('neg', '-' + T.r)}$ もある。$\{${sum}=-${T.r}}$ から ${nb(`$x=${T.neg}$。`)}<br>負の数は長さにならないので、正方形の図には出ない。`]; } },
    { key: 'q', label: '右辺の数', name: '右辺の数', min: M.Q[0], max: M.Q[1], step: 1, init: 16, marks: [5, 10, 16, 21] }
  ],
  plots: [{ ratio: .9, view, draw }],
  table: s => { if (s.st < 7) return null; const T = texts(s.p, s.q, 'dfrac'), row = (k, v, sg) => { const [e, r] = check(s.p, s.q, sg).split('='); return [`$${v}$`, { calc: k, label: `$${e}$`, value: `$${r}$` }]; }; return { head: ['$x$', `$x^2+${s.p}x$ の値`], rows: [row('pos', T.x, 1), row('neg', T.neg, -1)] }; },
  points: [
    '$x^2+px$ に、$x$ の係数の半分の2乗 $\\left(\\dfrac p2\\right)^2$ をたすと $\\left(x+\\dfrac p2\\right)^2$',
    '$(x+m)^2=n$ の形にすれば、$x+m=\\pm\\sqrt n$ から $x=-m\\pm\\sqrt n$',
    '図の長さは正なので、図から分かるのは正の解だけ。負の解は式の $\\pm$ から求める。'
  ],
  exercises: [
    { level: '基本', q: '次の □ にあてはまる正の数を求めなさい。<br>(1) $x^2+10x+□=(x+□)^2$<br>(2) $x^2-14x+□=(x-□)^2$', hint: '$x$ の係数の半分と、その2乗。', a: '<p>(1) $10$ の半分は $5$、$5^2=25$。順に $25,\\ 5$</p><p>(2) $14$ の半分は $7$、$7^2=49$。順に $49,\\ 7$</p>' },
    { level: '基本', q: '二次方程式 $x^2+8x=20$ を、$(x+m)^2=n$ の形に変形して解きなさい。', hint: '欠けた角は1辺が $4$ の正方形。', a: '<p>両辺に $4^2=16$ をたすと $x^2+8x+16=20+16$</p><p>$(x+4)^2=36$ から $x+4=\\pm6$</p><p>答え：$x=2,\\ x=-10$</p>' },
    { level: '標準', q: '二次方程式 $x^2-6x=2$ を、$(x+m)^2=n$ の形に変形して解きなさい。', hint: '$-6$ の半分は $-3$。2乗すると正の数になる。', a: '<p>両辺に $(-3)^2=9$ をたすと $x^2-6x+9=2+9$</p><p>$(x-3)^2=11$ から $x-3=\\pm\\sqrt{11}$</p><p>答え：$x=3\\pm\\sqrt{11}$</p>' },
    { level: '標準', q: '二次方程式 $x^2+5x-1=0$ を、$(x+m)^2=n$ の形に変形して解きなさい。', hint: '$-1$ を右辺に移項する。$5$ の半分は $\\dfrac52$', a: '<p>$x^2+5x=1$ の両辺に $\\left(\\dfrac52\\right)^2=\\dfrac{25}{4}$ をたすと $\\left(x+\\dfrac52\\right)^2=1+\\dfrac{25}{4}=\\dfrac{29}{4}$</p><p>$x+\\dfrac52=\\pm\\dfrac{\\sqrt{29}}{2}$</p><p>答え：$x=\\dfrac{-5\\pm\\sqrt{29}}{2}$</p>' },
    { level: '発展', q: '二次方程式 $x^2+ax=b$ の解が $x=-5\\pm\\sqrt3$ であるとき、$a,\\ b$ の値を求めなさい。', hint: '$x+5=\\pm\\sqrt3$ から、逆にたどる。', a: '<p>$x+5=\\pm\\sqrt3$ だから $(x+5)^2=3$</p><p>$x^2+10x+25=3$ から $x^2+10x=-22$</p><p>答え：$a=10,\\ b=-22$</p>' }
  ],
  thumb: { st: 4 }
});
})();
