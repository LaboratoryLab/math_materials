(() => {
const { C, frac, prog } = MA, M = MA.math['m1-parabola-shift'];
const cf = a => a === 1 ? '' : a === -1 ? '-' : frac(a), sg = v => v < 0 ? `-${frac(-v)}` : `+${frac(v)}`;
const vf = (a, p, q) => `${cf(a)}${p === 0 ? 'x^2' : `(x${sg(-p)})^2`}${q === 0 ? '' : sg(q)}`;
const P = (x, y) => `(${frac(x)},\\ ${frac(y)})`;
const PT = t => `\\mathrm{${t}}`;
const STEPS = [
  '$y=ax^2$ のグラフを、右へ $p$、上へ $q$ だけ動かす（負なら左・下）。式はどう変わるか。',
  `グラフの上に点 $${PT('P')}$ をとる。右へ $p$、上へ $q$ だけ動かした点を $${PT('Q')}(x,\\ y)$ とする。`,
  `$${PT('P')}$ を右へ動かすと、$${PT('Q')}$ もついていく（左へ動かしても同じ）。$${PT('Q')}$ の通った跡が、移した放物線。`,
  `$${PT('Q')}$ から左へ $p$、下へ $q$ もどると $${PT('P')}$。だから $${PT('P')}$ の座標は $(x-p,\\ y-q)$`,
  `$${PT('P')}$ は $y=ax^2$ の上の点だから、$y-q=a(x-p)^2$。つまり $ {y=a(x-p)^2+q}$`,
  'もとの頂点 $(0,\\ 0)$ は $(p,\\ q)$ に移る。これが新しい頂点で、軸は $x=p$'
];
MA.define({
  id: 'm1-parabola-shift', subject: '1', unit: '二次関数',
  title: '放物線の平行移動',
  lead: 'もとの放物線と移した放物線を<b>点と点で</b>比べて、式の数がグラフのどこに現れるかを見つけよう。',
  problem: '放物線 $y=ax^2$ を、$x$ 軸方向に $p$、$y$ 軸方向に $q$ だけ平行移動した放物線の方程式と、その頂点を求めよ。',
  vary: '$p$（横の移動）を $-4$ から $4$、$q$（縦の移動）を $-3$ から $3$ まで',
  params: [
    { key: 'st', type: 'step', init: 0, ms: n => n === 2 ? 3600 : 2000, steps: STEPS },
    { key: 'a', type: 'choice', label: '$a$', init: 1, options: [[-2, '$-2$'], [-1, '$-1$'], [-.5, '$-\\frac12$'], [.5, '$\\frac12$'], [1, '$1$'], [2, '$2$']] },
    { key: 'p', label: '$p$', name: 'p', min: -4, max: 4, step: .5, init: 3, marks: [0] },
    { key: 'q', label: '$q$', name: 'q', min: -3, max: 3, step: .5, init: 2, marks: [0] }
  ],
  plots: [{ ratio: 1, view: s => ({ x: [-6.6, 6.6], y: s.a > 0 ? [-5.4, 9.8] : [-9.8, 5.4], equal: true }),
    handles: s => s.st < 5 ? [] : [{ x: s.p, y: s.q, name: '頂点', move: (x, y) => ({ p: x, q: y }) }],
    draw(g, s) {
      const { a, p, q } = s, F = g.fs, U = a > 0 ? 1 : -1, R = p < 0 ? -1 : 1; // U: 開く向き、R: 頂点が y 軸の右か左か
      /** 点 (x,y) から (dx,dy)px ずらした所に置く。文字は曲線の外側・もとの放物線と反対の側にそろえる */
      const put = (x, y, t, dx, dy, o) => g.text(x, y, t, { fixed: true, anchor: dx > 0 ? 'l' : dx < 0 ? 'r' : 'm', dx, dy, bold: true, ...o });
      g.axes({ y: '', xticks: false, yticks: false, origin: false }).text(0, g.y1, 'y', { fixed: true, anchor: 'm', dx: -R * .8 * F, dy: .6 * F });
      const st = s.st, n = Math.ceil(st - 1e-6), fin = n >= 5, P = (i, a0, b0) => prog(st, i, a0, b0);
      const moved = p !== 0 || q !== 0, old = x => a * x * x, now = x => M.value(a, p, q, x), low = q < 0 ? -1 : 1; // low: Q が P より上にあるとき 1
      g.fn(old, n ? { color: '#93a4c3', w: 2.5 } : { w: 5 });
      if (n === 0) g.pt(0, 0, { color: C.main, r: 6 });
      // 段階2：P は段階1の位置から右へ、枠の外まで動く。Q がついていき、跡が残る。最初の位置は丸で残し、右へ出たあと左の部分もかく。止まったら、また最初の位置の P と Q を見る
      const w = P(2, 0, .82), left = P(2, .84, .97), u0 = M.pick(a), run = n === 2 && P(2) > 0 && P(2) < 1, u = run ? M.run(a, w) : u0, { P: A, Q, go, back } = M.trip(a, p, q, u);
      if (n >= 2) g.fn(now, run ? { w: 5, from: left < 1 ? u0 + p - 7 * left : undefined, to: w < 1 ? Q[0] : undefined } : { w: 5 });
      if (run) { const T = M.trip(a, p, q, u0); g.pt(...T.P, { color: C.min, r: 7, open: true }).pt(...T.Q, { color: C.accent, r: 7, open: true }); }
      if (n && !fin) {
        const f1 = M.along(A, go, Q, n === 1 ? P(1) : 1), rt = P(3), col = n < 3 ? C.gold : C.max;
        if (n < 3) { // P → 横に p → 縦に q → Q
          const mid = n === 1 && P(1) < .5 ? f1 : go; g.seg(A, mid, { color: col, w: 5 }); if (n > 1 || P(1) >= .5) g.seg(go, f1, { color: col, w: 5 });
        } else { // Q → 横にもどす → 縦にもどす → P
          const e = M.along(Q, back, A, n === 3 ? rt : 1), mid = n === 3 && rt < .5 ? e : back; g.seg(Q, mid, { color: col, w: 5 }); if (n > 3 || rt >= .5) g.seg(back, e, { color: col, w: 5 });
          if (n === 3 && rt < 1) g.pt(...e, { color: col, r: 7 });
        }
        const still = st === n;
        if (still && Math.abs(p) * g.kx > 2.8 * F) n < 3 ? put(A[0] + p / 2, A[1], 'p', 0, low * .95 * F, { color: col }) : put(A[0] + p / 2, Q[1], '-p', 0, low * .95 * F, { color: col });
        if (still && Math.abs(q) * g.ky > 1.6 * F) n < 3 ? put(Q[0], A[1] + q / 2, 'q', (p < 0 ? -1 : 1) * .5 * F, 0, { color: col }) : put(A[0], A[1] + q / 2, '-q', (p < 0 ? 1 : -1) * .5 * F, 0, { color: col });
        g.pt(...A, { color: C.min, r: 8 }).pt(...f1, { color: C.accent, r: 8 });
        // P は左の枝の上。P の名前は曲線の外（左）に、Q の名前は移した曲線の内（右）に置く
        const full = n > 3 || (n === 3 && rt === 1), on = p < 0 && Math.abs(q) < 1.5;
        if (still || n < 3) put(...A, full ? 'P(x-p, y-q)' : 'P', -.6 * F, on || n < 3 && p < 0 ? low * (full && Math.abs(q) < 1 ? 1.6 : .95) * F : 0, { color: C.min });
        if ((still || run) && moved) put(...Q, 'Q(x, y)', .6 * F, -low * .7 * F, { color: C.accent });
      }
      if (fin) {
        g.vline(p, { color: C.sub, dash: true, w: 2 });
        // 頂点の動き：原点から横に p、縦に q
        const down = q > 0 ? 1 : -1;
        if (p) { g.seg([0, 0], [p, 0], { color: C.gold, w: 5 }); if (Math.abs(p) >= 1) put(p / 2, 0, 'p', 0, down * .95 * F, { color: C.gold }); }
        if (q) { g.seg([p, 0], [p, q], { color: C.gold, w: 5 }); if (Math.abs(q) >= 1) put(p, q / 2, 'q', -R * .5 * F, 0, { color: C.gold }); }
        if (moved) g.pt(0, 0, { color: C.min, r: 6, open: true });
      }
      // 原点の文字：曲線・p, q・頂点の文字とぶつかる側をさけ、置けないときは消す
      const oy = a < 0 && !(q > 0) ? -1 : 1, hit = q && Math.abs(p) < 1 && Math.sign(q) === -oy;
      const nearO = n && !fin && Math.hypot(M.pick(a) + p, a * M.pick(a) ** 2 + q) * g.kx < 2.6 * F; // Q が原点の近くにあるとき
      if (!hit && !nearO) g.text(0, 0, 'O', { fixed: true, anchor: 'm', dx: -R * .75 * F, dy: oy * .75 * F });
      if (fin) { g.pt(p, q, { color: C.accent, r: 9 }); put(p, q, '頂点 (p, q)', R * .7 * F, U * .95 * F, { color: C.accent }); }
      if (fin) put(p, U * -4.85, '軸 x=p', R * .45 * F, 0, { color: C.sub, bold: false });
      if (!n || p || q) { const Y = U * (n && !fin ? 8.2 : 5.6), r = Math.sqrt(Y / a); put(-R * r, Y, 'y=ax^{2}', -R * .5 * F, U * .3 * F, { color: '#5b6f94', size: .85, bold: false }); }
    } }],
  readout: s => s.st < 4 ? [] : [['移した放物線', `$y=${vf(s.a, s.p, s.q)}$`, C.main], ['頂点', `$${P(s.p, s.q)}$`, C.accent], ['軸', `直線 $x=${frac(s.p)}$`, C.sub]].slice(0, s.st < 5 ? 1 : 3),
  thumb: { st: 5 },
  points: [
    '$y=ax^2$ を横に $p$、縦に $q$ 動かすと $y=a(x-p)^2+q$。頂点 $(p,\\ q)$、軸 $x=p$。',
    '$y=(x+3)^2$ は $x-(-3)$ と見て、<b>左へ</b> $3$。符号に注意。',
    '平行移動しても $a$ は変わらない。$a$ は放物線の開き方と向きを決める。'
  ],
  exercises: [
    { level: '基本', q: '放物線 $y=2x^2$ を、$x$ 軸方向に <span style="white-space:nowrap">$-3$、</span>$y$ 軸方向に $1$ だけ平行移動した放物線の方程式を求め、展開した形でも表せ。', hint: '$x-p$ の $p$ に $-3$ を入れる。', a: '$y=2\\{x-(-3)\\}^2+1=2(x+3)^2+1$<br>展開すると $y=2x^2+12x+19$' },
    { level: '基本', q: '放物線 $y=-2x^2$ を平行移動すると、頂点が点 $(-1,\\ 3)$ になった。移した放物線の方程式と、$y$ 軸との交点を求めよ。', hint: '$a$ は変わらない。頂点が $(p,\\ q)$ なら $y=a(x-p)^2+q$。', a: '$y=-2(x+1)^2+3$<br>$x=0$ のとき $y=-2+3=1$ だから、$y$ 軸との交点は点 $(0,\\ 1)$' },
    { level: '標準', q: '放物線 ${y=x^2-4x+1}$ をどのように平行移動すると、放物線 ${y=x^2+2x+5}$ に重なるか。', hint: '頂点がどこからどこへ動くかを見る。', a: '$y=(x-2)^2-3$ の頂点は $(2,\\ -3)$、$y=(x+1)^2+4$ の頂点は $(-1,\\ 4)$。<br>$-1-2=-3$、$4-(-3)=7$ より、$x$ 軸方向に $-3$、$y$ 軸方向に $7$ だけ平行移動すればよい。' },
    { level: '標準', q: '放物線 $y=x^2+2x$ を、$x$ 軸方向に $1$、$y$ 軸方向に $-3$ だけ平行移動した放物線の方程式を求めよ。', hint: '$x$ を $x-1$ に置きかえてから、$-3$ をたす。頂点で考えてもよい。', a: '$y=(x-1)^2+2(x-1)-3=x^2-4$<br>別の考え方：もとの頂点 $(-1,\\ -1)$ は $(0,\\ -4)$ に移るので $y=x^2-4$。' },
    { level: '発展', q: '$k$ を定数とする。放物線 $y=x^2$ を、$x$ 軸方向に $k$、$y$ 軸方向に $2k$ だけ平行移動した放物線が、点 $(1,\\ 5)$ を通るとき、$k$ の値を求めよ。', hint: '移した放物線は $y=(x-k)^2+2k$。', a: '$y=(x-k)^2+2k$ が点 $(1,\\ 5)$ を通るから $5=(1-k)^2+2k=1+k^2$。<br>$k^2=4$ より $k=\\pm2$' }
  ]
});
})();
