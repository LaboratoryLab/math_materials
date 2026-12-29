(() => {
const { C, frac, poly, prog } = MA, M = MA.math['m1-axis-vertex'];
const cf = a => a === 1 ? '' : a === -1 ? '-' : frac(a), sg = v => v < 0 ? `-${frac(-v)}` : `+${frac(v)}`;
const V = s => M.vertex(s.a, s.b, s.c), vf = (a, p, q) => `${cf(a)}${p === 0 ? 'x^2' : `(x${sg(-p)})^2`}${q === 0 ? '' : sg(q)}`;
/** 図の枠。a が大きいほど曲線が細いので、頂点のまわりが見えるように枠もせまくする */
const WX = s => ({ 2: 2.7, 1: 4.3, .5: 7 })[Math.abs(s.a)], HY = s => ({ 2: 6.4, 1: 7.6, .5: 9.6 })[Math.abs(s.a)];
const STEPS = s => s.b ? [
  '$y=ax^2+bx+c$ のグラフの軸と頂点は、$a,\\ b,\\ c$ からどう決まるか。',
  '高さが $c$ の点をさがす。$ax^2+bx=x(ax+b)=0$ から、$x=0$ と ${x=-\\dfrac{b}{a}}$ の2つ。',
  '同じ高さの2点は、軸から同じだけ離れている。軸はその真ん中で ${x=-\\dfrac{b}{2a}}$',
  '頂点は軸の上にある。$x=-\\dfrac{b}{2a}$ のときの $y$ が、頂点の高さ。',
  '$y=ax^2$ を、頂点が重なるまで動かすとぴったり重なる。式は $y=a(x-p)^2+q$ の形になる（平方完成）。'
] : [
  '$y=ax^2+bx+c$ のグラフの軸と頂点は、$a,\\ b,\\ c$ からどう決まるか。',
  '$b=0$ なので、高さが $c$ の点は $x=0$ の1つだけ。',
  '左右対称なので、軸は $x=0$（$y$ 軸）。',
  '頂点は軸の上にあり、$(0,\\ c)$',
  s.c ? '$y=ax^2$ を上下に $c$ だけ動かすと重なる。もう $y=ax^2+q$ の形になっている。' : '$y=ax^2$ そのもの。頂点は原点。'
];
MA.define({
  id: 'm1-axis-vertex', subject: '1', unit: '二次関数',
  title: '二次関数の軸と頂点',
  lead: '同じ高さの2点の真ん中から軸を見つけ、頂点と平方完成につなげよう。',
  problem: '二次関数 $y=ax^2+bx+c$ のグラフの軸と頂点を求めよ。',
  vary: '$b$ と $c$ を、それぞれ $-3$ から $3$ まで',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: STEPS },
    { key: 'a', type: 'choice', label: '$a$', init: 1, options: [[-2, '$-2$'], [-1, '$-1$'], [-.5, '$-\\frac12$'], [.5, '$\\frac12$'], [1, '$1$'], [2, '$2$']] },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: .5, init: 2, marks: [0] },
    { key: 'c', label: '$c$', name: 'c', min: -3, max: 3, step: .5, init: 2, marks: [0] },
    { key: 'path', type: 'toggle', label: '$b$ を動かしたときの頂点の跡', init: false, when: s => s.st >= 4 }
  ],
  plots: [{ ratio: 1, view: s => ({ x: [-WX(s), WX(s)], y: [-HY(s), HY(s)] }),
    handles: s => { if (s.st < 3) return []; const v = V(s); return [{ x: v.p, y: v.q, name: '頂点', move: (x, y, t) => ({ b: -2 * t.a * x, c: y + t.a * x * x }) }]; },
    draw(g, s) {
      const { a } = s, v = V(s), F = g.fs, U = a > 0 ? 1 : -1, R = v.p < 0 ? -1 : 1; // U: 開く向き、R: 頂点が y 軸の右か左か
      const put = (x, y, t, dx, dy, o) => g.text(x, y, t, { fixed: true, anchor: dx > 0 ? 'l' : dx < 0 ? 'r' : 'm', dx, dy, bold: true, ...o });
      g.axes({ y: '', xticks: false, yticks: false, origin: false }).text(0, g.y1, 'y', { fixed: true, anchor: 'm', dx: -R * .8 * F, dy: .6 * F });
      const st = s.st, n = Math.ceil(st - 1e-6), fin = n >= 4, P = (i, a0, b0) => prog(st, i, a0, b0);
      const f = x => M.value(a, s.b, s.c, x), far = M.level(a, s.b)[1], pathOn = s.path && fin;
      if (pathOn) { g.fn(x => a * x * x + s.c, { color: '#93a4c3', w: 2.5 }).fn(M.path(a, s.c), { color: C.max, w: 2.5, dash: true }); for (let b = -3; b <= 3; b++) { const w = M.vertex(a, b, s.c); g.pt(w.p, w.q, { color: C.max, r: 4, open: true }); } }
      if (n > 1) g.vline(v.p, { color: C.sub, dash: true, w: 2, op: P(2, .7, 1) });
      // 段階4：y=ax² を、頂点が重なるまで動かす。形は変えない
      const go = P(4, .1, .9), same = !v.p && !v.q; if (n === 4 && !same && !pathOn && go < 1) g.fn(x => a * x * x, { color: '#93a4c3', w: 2.5 });
      g.fn(f, { w: 5 });
      if (n === 4 && !pathOn) { g.fn(M.slide(a, s.b, s.c, go), { color: C.gold, w: 3, dash: true }); if (go < 1) g.pt(v.p * go, v.q * go, { color: C.gold, r: 7 }); if (go < 1 && !same) { const Y = U * .62 * HY(s); put(-R * Math.sqrt(Y / a), Y, 'y=ax^{2}', -R * .5 * F, U * .3 * F, { color: '#5b6f94', size: .85, bold: false }); } }
      // 高さ c の2点と、その真ん中（軸）
      if (n && n < 4 && s.b) {
        g.seg([0, s.c], [far * P(1), s.c], { color: C.gold, w: 2.4, dash: true });
        if (n > 1) [0, far].forEach(x => g.seg([x, s.c], [x + (v.p - x) * P(2, 0, .7), s.c], { color: C.gold, w: 5.5 }));
        if (n > 1 && P(2) === 1 && Math.abs(far) * g.kx > 4 * F) [far * .25, far * .75].forEach(x => { const k = .32 * F / g.kx, h = .3 * F / g.ky; g.seg([x - k * .3, s.c - h], [x - k * .3, s.c + h], { color: C.gold, w: 2.6 }).seg([x + k * .3, s.c - h], [x + k * .3, s.c + h], { color: C.gold, w: 2.6 }); }); // 等しい長さの印
        if (P(1) === 1) { g.pt(far, s.c, { color: C.main, r: 7 }); if (n < 3 && Math.abs(far) * g.kx > 1.6 * F) put(far, s.c, 'x=-\\frac{b}{a}', (far < 0 ? -1 : 1) * .5 * F * (Math.abs(far) > .7 * WX(s) ? -1 : 1), (Math.abs(far) > .7 * WX(s) ? -U : U) * 1.3 * F, { color: C.main }); }
      }
      if (n && (s.b || n < 3)) { g.pt(0, s.c, { color: C.main, r: 7 }); put(0, s.c, 'c', -R * .55 * F, U * .85 * F, { color: C.main }); } // b を変えても動かない点
      // 原点の文字：頂点・c の文字とぶつかるときは消す
      if (!(Math.abs(v.p) * g.kx < 3 * F && Math.abs(v.q) * g.ky < 3 * F || Math.abs(s.c) * g.ky < 1.7 * F)) g.text(0, 0, 'O', { fixed: true, anchor: 'm', dx: R * .75 * F, dy: .75 * F });
      if (n > 2) { const o = n === 3 ? P(3) : 1; if (o > .5) { g.pt(v.p, v.q, { color: C.accent, r: 9 }); put(v.p, v.q, '頂点', R * .7 * F, U * .95 * F, { color: C.accent }); } }
      if (n > 1) put(v.p, -U * .94 * HY(s), '軸', R * .45 * F, 0, { color: C.sub, bold: false });
      if (s.b && s.path && fin) { const Y = U * .62 * HY(s), r = Math.sqrt(Math.max(0, (Y - s.c) / a)); put(-R * r, Y, 'b=0 のとき', -R * .5 * F, U * .3 * F, { color: '#5b6f94', size: .85, bold: false }); }
    } }],
  readout: s => { const v = V(s), st = s.st; return [
    st >= 4 && ['平方完成', `$y=${poly([s.a, s.b, s.c], 'x', frac)}=${vf(s.a, v.p, v.q)}$`, C.main],
    st >= 3 && ['頂点', `$(${frac(v.p)},\\ ${frac(v.q)})$`, C.accent],
    st >= 2 && ['軸', `直線 $x=${frac(v.p)}$`, C.sub]].filter(Boolean); },
  thumb: { st: 3 },
  points: [
    '軸は直線 $x=-\\dfrac{b}{2a}$。同じ高さの2点の真ん中を通る。',
    '頂点の $y$ 座標は、$x=-\\dfrac{b}{2a}$ を式に入れた値。',
    '<b>平方完成</b>して $y=a(x-p)^2+q$ の形にすると、頂点 $(p,\\ q)$、軸 $x=p$ がすぐ分かる。'
  ],
  exercises: [
    { level: '基本', q: '二次関数 $y=-x^2+6x-5$ のグラフの軸と頂点を求めよ。', hint: '$-(x^2-6x)-5$ として平方完成する。', a: '$y=-(x^2-6x)-5=-(x-3)^2+9-5=-(x-3)^2+4$<br>軸は直線 $x=3$、頂点は点 $(3,\\ 4)$' },
    { level: '基本', q: '二次関数 $y=2x^2+8x+3$ のグラフの軸と頂点を求めよ。', hint: '$2(x^2+4x)+3$ として平方完成する。', a: '$y=2(x^2+4x)+3=2(x+2)^2-8+3=2(x+2)^2-5$<br>軸は直線 $x=-2$、頂点は点 $(-2,\\ -5)$' },
    { level: '標準', q: '二次関数 $y=x^2-5x+4$ のグラフ上で、$y$ 座標が $4$ である点の $x$ 座標をすべて求めよ。また、それを使って軸と頂点を求めよ。', hint: '同じ高さの2点の真ん中を、軸が通る。', a: '$x^2-5x=0$ より $x=0,\\ 5$。軸はその真ん中で、直線 $x=\\dfrac{5}{2}$。<br>$x=\\dfrac{5}{2}$ のとき $y=\\dfrac{25}{4}-\\dfrac{25}{2}+4=-\\dfrac{9}{4}$ だから、頂点は点 $\\left(\\dfrac{5}{2},\\ -\\dfrac{9}{4}\\right)$' },
    { level: '標準', q: '二次関数 $y=x^2+bx+c$ のグラフの軸が直線 $x=2$ で、点 $(1,\\ 3)$ を通る。定数 $b,\\ c$ の値と、頂点を求めよ。', hint: '軸は $x=-\\dfrac{b}{2}$。', a: '$-\\dfrac{b}{2}=2$ より $b=-4$。点 $(1,\\ 3)$ を通るから $1-4+c=3$、$c=6$。<br>$y=x^2-4x+6=(x-2)^2+2$ なので、頂点は点 $(2,\\ 2)$' },
    { level: '発展', q: '$k$ を定数とする。放物線 ${y=x^2+2kx+3}$ について、次の問いに答えよ。<br>(1) $k$ の値が変わるとき、頂点はどんな曲線の上を動くか。<br>(2) 頂点が直線 $y=2x$ の上にあるとき、$k$ の値を求めよ。', hint: '$y=(x+k)^2-k^2+3$。頂点の座標を $k$ で表す。', a: '(1) 頂点は $(-k,\\ 3-k^2)$。$x=-k$ とおくと $k=-x$ だから $y=3-x^2$。放物線 $y=-x^2+3$ の上を動く。<br>(2) $3-k^2=-2k$ より $k^2-2k-3=0$、$(k-3)(k+1)=0$ だから $k=3,\\ -1$' }
  ]
});
})();
