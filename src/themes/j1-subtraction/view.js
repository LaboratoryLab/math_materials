(() => {
const { C, prog: P } = MA, M = MA.math['j1-subtraction'];
const INK = '#22304d', GREY = '#64748b', F = { fixed: true };
const CA = C.main, CB = C.min, CO = C.sub, CX = C.max;                     // ひかれる数、ひく数、符号を変えた数、答え
const N = v => v > 0 ? `+${v}` : `${v}`, B = v => v ? `(${N(v)})` : '0';    // 図と文の数。正の数にも + をつける
const LIFT = 14;                                                          // 持ち手を数直線より上へ上げる分（px）
const way = v => v > 0 ? `右へ $${v}$` : `左へ $${-v}$`;
// 段の高さ。数直線の上が「ひき算」、下が「たし算」。1つの段に矢印は1本だけ
const Y = { eqT: 9.5, sub: 7.75, box: 6.05, line: 4.85, add: 3.2, opp: 1.65, eqB: .3 };

/** 色分けした式。k: [[文字, 色], ...]。文字が null なら □ */
function eq(g, y, k) {
  const f = 1.2 * g.fs, wd = t => t === null ? 1.15 : [...t].reduce((u, c) => u + (/\d/.test(c) ? .52 : /[()]/.test(c) ? .34 : .62), 0), gap = .22;
  const all = k.reduce((u, [t]) => u + wd(t) + gap, -gap); let x = (g.X(g.x0) + g.X(g.x1)) / 2 - all * f / 2;
  k.forEach(([t, c]) => { const w = wd(t) * f; if (t === null) square(g, x + w / 2, g.Y(y) - .07 * f, f, c); else g.text(g.ux(x + w / 2), y, t, { ...F, size: 1.2, bold: true, color: c || INK }); x += w + gap * f; });
}
const square = (g, px, py, f, c) => { const r = .46 * f; g.rect(g.ux(px - r), g.uy(py + r), 2 * r / g.kx, 2 * r / g.ky, { color: c, w: 2.6, fill: '#ffffff', fop: 1 }); };
/** 白とまぜて薄くした色（重なった所がまだらにならない） */
const pale = (c, op = 1) => '#' + [1, 3, 5].map(i => Math.round(255 + (parseInt(c.slice(i, i + 2), 16) - 255) * MA.clamp(op, 0, 1)).toString(16).padStart(2, '0')).join('');
/** 矢印（端は画面の位置）。1目盛りごとの切れ目で、長さを数えられる */
function bar(g, p, q, n, color, op) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1) return;
  const col = pale(color, op), R = v => MA.round(v, 1), H = Math.min(.85 * L, 19 * g.u), ex = (q[0] - p[0]) / L, ey = (q[1] - p[1]) / L, bx = q[0] - ex * H, by = q[1] - ey * H; // 1目盛りの短い矢印でも、先の三角がつぶれない
  g.seg([g.ux(p[0]), g.uy(p[1])], [g.ux(q[0] - ex * H * .7), g.uy(q[1] - ey * H * .7)], { color: col, w: 5.5 });
  g.b.push(`<path d="M${R(q[0])} ${R(q[1])}L${R(bx - ey * H * .46)} ${R(by + ex * H * .46)}L${R(bx + ey * H * .46)} ${R(by - ex * H * .46)}Z" fill="${col}"/>`);
  const one = L / n, k = 3.4 * g.u, u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  for (let i = 1; i < n - 1e-6; i++) { const x = p[0] + u[0] * one * i, y = p[1] + u[1] * one * i; if (L - one * i < 15 * g.u) continue; g.b.push(`<path d="M${MA.round(x - u[1] * k, 1)} ${MA.round(y + u[0] * k, 1)}L${MA.round(x + u[1] * k, 1)} ${MA.round(y - u[0] * k, 1)}" stroke="#fff" stroke-width="${MA.round(1.8 * g.u, 1)}"/>`); }
}

function draw(g, s) {
  const { a, b, st } = s, d = M.diff(a, b), m = M.flip(b), A = M.arrows(a, b, st), c = M.copy(st), fs = g.fs, n = Math.ceil(st - 1e-6);
  const p = (k, f = 0, t = 1) => P(st, k, f, t), end = p(6, .85, 1), now = p(5, .85, 1);
  /* 出ている矢印：[段, 根もと, 先, 色, のび具合, 濃さ, 文字（null は □、'' はなし）, 文字の側] */
  const R = [], row = (k, v, color, u, op, t) => { if (u > 0 && op > .02) R.push({ k, v, color, u, op, t, up: Y[k] > Y.line }); };
  row('sub', A.sub, CB, p(1, .15, .85), (1 - .72 * p(5, 0, .3)) * (1 - p(6, 0, .3)), N(b));
  row('box', A.box, CX, p(2, .05, .8), 1, st > 1.85 ? N(d) : null);
  row('opp', A.opp, CO, p(3, .05, .45), n === 4 ? MA.clamp(.3 + .7 * p(4, .86, .94), 0, 1) : 1, p(4, .86, 1) > .5 ? N(m) : '');
  row('add', A.add, CA, p(3, .5, .95), 1, N(a));
  const lab = R.filter(r => r.t !== '' && r.u > .35).map(r => { const x = (r.v[0] + r.v[0] + (r.v[1] - r.v[0]) * r.u) / 2; return { ...r, px: g.X(x), py: g.Y(Y[r.k]) + (r.up ? -1 : 1) * 1.02 * fs, hw: (r.t === null ? .55 : .36 * r.t.length) * fs + 3 }; });
  /** 矢印の端をつなぐ縦の破線。文字の所では切る */
  const tie = (x, y0, y1, op = 1, color = '#94a3b8') => {
    if (op <= .02) return; let t = Math.min(g.Y(y0), g.Y(y1)); const e = Math.max(g.Y(y0), g.Y(y1)), px = g.X(x), o = { color, w: 2, dash: true, op: MA.round(op, 3) };
    lab.filter(l => Math.abs(l.px - px) < l.hw).sort((i, j) => i.py - j.py).forEach(l => { const u = l.py - .62 * fs, v = l.py + .62 * fs; if (v <= t || u >= e) return; if (u > t + 2) g.seg([x, g.uy(t)], [x, g.uy(u)], o); t = v; });
    if (e > t + 2) g.seg([x, g.uy(t)], [x, g.uy(e)], o);
  };
  const low = Y.line - 1.75 * fs / g.ky, s1 = p(1, 0, .2), s2 = p(2, .7, 1), off = 1 - p(6, 0, .15), old = p(5, 0, .1);
  tie(0, Y.sub, Y.line, s1 * off); tie(b, Y.sub, Y.line, p(1, .8, 1) * off); tie(a, Y.box, Y.line, s2 * off);
  tie(b, low, Y.opp, p(3, 0, .1) * (1 - old)); tie(0, Y.opp, Y.add, p(3, .4, .5) * (1 - old)); tie(a, low, Y.add, p(3, .9, 1) * (1 - old));
  tie(0, low, Y.add, p(5, .1, .3)); tie(a, Y.add, Y.opp, now); tie(d, low, Y.opp, now, CX);
  tie(0, Y.box, Y.line, end); tie(d, Y.box, Y.line, end, CX);

  // 数直線
  const L = g.x0, E = g.x1, y = Y.line, h = 5 * g.u / g.ky, q = 10 * g.u;
  g.seg([L, y], [E, y], { color: INK, w: 2.4 }); [[L, 1], [E, -1]].forEach(([x, k]) => g.seg([x, y], [g.ux(g.X(x) + k * q), y + .6 * q / g.ky], { color: INK, w: 2.4 }).seg([x, y], [g.ux(g.X(x) + k * q), y - .6 * q / g.ky], { color: INK, w: 2.4 }));
  for (let v = -10; v <= 10; v++) { const k = v ? v % 5 ? 1 : 1.7 : 2; g.seg([v, y - k * h], [v, y + k * h], { color: INK, w: v ? 1.8 : 2.8 }); }
  const num = {}; num[0] = INK; if (end < .5) num[b] = CB; num[a] = CA; if (now > .5) num[d] = CX;
  if (num[0] !== INK && num[0] !== CX) num[0] = INK;
  for (const v of [-10, -5, 5, 10]) if (!num[v] && ![v - 1, v + 1].some(k => num[k])) num[v] = '#8a97ab';
  Object.entries(num).forEach(([v, color]) => g.text(+v, y, N(+v), { ...F, dy: 1.05 * fs, size: .9, bold: color !== '#8a97ab', color }));
  if (end < .5) g.pt(b, y, { color: CB, r: a === b ? 9.5 : 7 }); g.pt(a, y, { color: CA, r: a === b && end < .5 ? 5 : a === d && now > .5 ? 10 : 7 }); if (now > .5) g.pt(d, y, { color: CX, r: a === d ? 5 : 7.5 });
  if (st < .15) g.text(a, y, 'ひかれる数', { ...F, dy: -(LIFT + 21 + .6 * fs), bold: true, color: CA }).text(b, y, 'ひく数', { ...F, dy: 2.35 * fs, bold: true, color: CB });

  // 矢印。移ったあとの、もとの場所には薄い跡
  const ghost = (k, v, color, op) => { if (op > .02 && v[0] !== v[1]) bar(g, [g.X(v[0]), g.Y(Y[k])], [g.X(v[1]), g.Y(Y[k])], Math.abs(v[1] - v[0]), color, op); };
  if (d) { ghost('opp', [b, 0], CO, .2 * p(5, 0, .1) * off); } if (b) ghost('box', [b, a], CX, .2 * p(6, 0, .1) * (1 - p(6, .8, 1)));
  R.forEach(r => { const w = r.v[1] - r.v[0], Yp = g.Y(Y[r.k]), X0 = g.X(r.v[0]);
    if (!w) return g.pt(r.v[0], Y[r.k], { color: r.color, r: 6.5 });
    bar(g, [X0, Yp], [X0 + w * r.u * g.kx, Yp], Math.abs(w * r.u), r.color, r.op); });
  if (b && n === 4 && p(4, .86, .94) < 1) { // ひく数の矢印の写しを下ろして、向きを反対にする
    const x = g.X(b / 2), yy = g.Y(Y.sub + (Y.opp - Y.sub) * c.down), l = b * g.kx / 2, e = [l * Math.cos(c.turn), l * Math.sin(c.turn)];
    if (c.down > 0) bar(g, [x - e[0], yy - e[1]], [x + e[0], yy + e[1]], Math.abs(b), c.turn > Math.PI / 2 ? CO : CB);
  }
  lab.forEach(l => { if (l.op < .2) return; if (l.t === null) square(g, l.px, l.py, fs, l.color); else g.text(g.ux(l.px), g.uy(l.py), l.t, { ...F, bold: true, size: 1.1, color: pale(l.color, l.op < .6 ? .5 : 1) }); });

  // 式
  const ta = [B(a), CA], tb = [B(b), CB], to = [B(m), CO], td = [B(d), CX], minus = ['-'], plus = ['+'], is = ['='];
  if (st < .15) eq(g, Y.eqT, [ta, minus, tb]); else if (st >= .3 && end < .5) eq(g, Y.eqT, [tb, plus, st > 1.85 ? td : [null, CX], is, ta]);
  if (end >= .5) eq(g, Y.eqT, [ta, minus, tb, is, [N(d), CX]]);
  if (p(4, .86, 1) > .5 && st < 4.2) eq(g, Y.eqB, [to, plus, ta]); else if (now > .5) eq(g, Y.eqB, [ta, plus, to, is, [N(d), CX]]);
}

const STEPS = s => { const { a, b } = s, d = M.diff(a, b), m = M.flip(b), q = `${B(a)}-${B(b)}`;
  return [
    `数直線に、ひかれる数と、ひく数をとる。$${q}$ の答えは、いくつになるか。`,
    `ひき算は、たし算の逆。$${B(b)}+\\square=${B(a)}$ の $\\square$ が答え。${b ? `まず、$0$ から $${N(b)}$ へ進む。` : '$0$ からは、まだ動かない。'}`,
    d ? `$${N(b)}$ から $${N(a)}$ まで進む矢印が $\\square$。${way(d)} なので、$\\square=${N(d)}$。` : `もう $${N(a)}$ に着いているので、動かない。$\\square=0$。`,
    a && b ? `$${N(b)}$ から $${N(a)}$ へは、$0$ を通って進んでもよい。着く所は同じ。` : b ? `$${N(b)}$ から $0$ へ進むだけで、着く。` : a ? `もう $0$ にいるので、$0$ から $${N(a)}$ へ進むだけ。` : '始まりも終わりも $0$ なので、動かない。',
    b ? `$${N(b)}$ から $0$ への矢印は、ひく数 $${N(b)}$ の矢印と長さが同じで、向きが反対。だから $${N(m)}$。` : 'ひく数が $0$ なので、動かない。',
    b ? `たす順を変えても、答えは同じ。$${N(m)}$ の矢印を、$${N(a)}$ ${a ? 'の矢印の先につなぐ' : 'から始める'}。` : `$0$ をたしても、着く所は $${N(a)}$ のまま。`,
    `$\\square$ の矢印${d ? ` $${N(d)}$ ` : ''}も、$0$ から始めると同じ所に着く。<br>だから $\{${q}=${B(a)}+${B(m)}\}$`
  ]; };

const slider = (key, label) => ({ key, label, name: label, min: -5, max: 5, step: 1, init: key === 'a' ? 2 : -3, marks: [[-5, '−5'], [0, '0'], [5, '+5']], show: N });
MA.define({
  id: 'j1-subtraction', subject: 'J1', unit: '正の数・負の数',
  title: '負の数をひく計算',
  lead: '負の数をひくと、なぜ「符号を変えてたす」ことになるのかを、数直線の矢印で確かめる。',
  problem: s => `$${B(s.a)}-${B(s.b)}$ を計算しなさい。また、答えがそうなるわけを、数直線の矢印を使って説明しなさい。`,
  vary: 'ひかれる数と、ひく数を、それぞれ $-5$ から $+5$ まで',
  params: [
    { key: 'st', type: 'step', init: 0, ms: n => [0, 1400, 1900, 2200, 3200, 2200, 2000][n] || 1600, steps: STEPS },
    slider('a', 'ひかれる数'), slider('b', 'ひく数')
  ],
  plots: [{ ratio: .98, view: { x: [-10.7, 10.7], y: [-.1, 9.9], pad: [8, 12, 8, 12] }, draw,
    // 持ち手の点線の丸（半径18px）が下の数に重ならないように、点より少し上に置く。点も持ち手の中に入る
    handles: (s, g) => [...(s.st < 6 ? [{ x: s.b, y: Y.line + LIFT / g.ky, name: 'ひく数', move: x => ({ b: Math.round(x) }) }] : []), { x: s.a, y: Y.line + LIFT / g.ky, name: 'ひかれる数', move: x => ({ a: Math.round(x) }) }] }],
  readout: s => { const d = `$${N(M.diff(s.a, s.b))}$`, r = []; if (s.st >= 2) r.push([`$${B(s.a)}-${B(s.b)}$`, d, CX]); if (s.st >= 5) r.push([`$${B(s.a)}+${B(M.flip(s.b))}$`, d, CX]); return r; },
  cases: s => s.st < 6 ? { groups: [] } : { groups: [{ title: '答えは、ひかれる数とくらべて', items: [['負の数をひく', '大きくなる'], ['$0$ をひく', '変わらない'], ['正の数をひく', '小さくなる']].map(([when, then], i) => ({ when, then, on: M.zone(s.b) === i })) }] },
  thumb: { st: 6 },
  points: [
    'ひき算は、たし算の逆。$(-3)+\\square=(+2)$ の $\\square$ が $(+2)-(-3)$ の答え。',
    '<b>ひく数の符号を変えて、たす。</b><br>$(+2)-(-3)=(+2)+(+3)$<br>$(+2)-(+3)=(+2)+(-3)$',
    '負の数をひくと、答えは、ひかれる数より大きくなる。'
  ],
  exercises: [
    { level: '基本', q: '次の計算をしなさい。<br>(1) $(+7)-(-2)$　(2) $(-6)-(+3)$<br>(3) $(-4)-(-9)$　(4) $0-(-8)$', hint: 'ひく数の符号を変えて、たす。',
      a: '(1) $(+7)+(+2)=+9$<br>(2) $(-6)+(-3)=-9$<br>(3) $(-4)+(+9)=+5$<br>(4) $0+(+8)=+8$' },
    { level: '基本', q: '$(-5)+\\square=(-1)$ の $\\square$ にあてはまる数を求めなさい。また、$\\square$ を求めるひき算の式を書きなさい。', hint: '数直線で、$-5$ から $-1$ へ進む矢印を考える。',
      a: '$-5$ から $-1$ へは、右へ $4$ 進むので、$\\square=+4$。<br>式は $(-1)-(-5)=+4$。', show: { a: -1, b: -5, st: 2 } },
    { level: '標準', q: 'ある日の気温は、朝が $-6$ ℃、昼が $+5$ ℃、夜が $-9$ ℃だった。<br>(1) 昼の気温は、朝より何℃高いか。<br>(2) 夜の気温から朝の気温をひいた差を求めなさい。', hint: '(1)も(2)も、朝の気温 $-6$ をひく。',
      a: '(1) $(+5)-(-6)=(+5)+(+6)=+11$　よって、$11$ ℃高い。<br>(2) $(-9)-(-6)=(-9)+(+6)=-3$　よって、$-3$ ℃。（朝より $3$ ℃低い。）' },
    { level: '標準', q: '$(-8)-(-3)$ を計算して、$-11$ と答えた人がいる。この答えは正しいといえるか。数直線の矢印を使って説明しなさい。', hint: '$(-3)+\\square=(-8)$ の $\\square$ が答えになる。',
      a: '正しいといえない。<br>$-3$ から $-8$ への矢印は、左へ $5$ なので、答えは $-5$。<br>$-11$ は、ひく数の符号を変えずにたした $(-8)+(-3)$ の答え。' },
    { level: '発展', q: '$-6,\\ -2,\\ 0,\\ +3,\\ +5$ の $5$ つの数から、ちがう $2$ つを選んで、ひき算の式をつくる。<br>(1) 答えがいちばん大きくなる式と、その答えを書きなさい。<br>(2) 答えが $+5$ になる式を、すべて書きなさい。', hint: '答えは、ひく数から、ひかれる数への矢印。(1)は、右へいちばん長い矢印。(2)は、右へ $5$ 進む矢印をさがす。',
      a: '(1) いちばん左の $-6$ から、いちばん右の $+5$ への矢印なので、$(+5)-(-6)=+11$。<br>(2) 右へ $5$ 進む矢印は、$-2$ から $+3$ と、$0$ から $+5$。<br>よって、$(+3)-(-2)$ と $(+5)-0$。' }
  ]
});
})();
