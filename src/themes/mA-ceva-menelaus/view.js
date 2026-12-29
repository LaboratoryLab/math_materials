(() => {
const { C, prog } = MA, M = MA.math['mA-ceva-menelaus'];
const isC = s => s.mode === 'ceva', G = s => isC(s) ? M.CE : M.ME, S = s => isC(s) ? M.ceva(s.p, s.q) : M.mene(s.r, s.k);
const DEN = '#c2410c', NUM = '#0f766e', FOX = '#fdba74'; // 頂点→交点（分母）、交点→頂点（分子）
const rm = x => `\\mathrm{${x}}`, seg = ([u, v]) => rm(u + v), fr = (a, b) => `\\dfrac{${a}}{${b}}`, tri = '\\triangle';
/** たどる順の3つの分数（交点→頂点 が上、頂点→交点 が下） */
const fracsOf = side => { const L = M.legs(side); return [0, 1, 2].map(i => fr(seg(L[2 * i + 1]), seg(L[2 * i]))); };
const clampInt = (v, N) => MA.clamp(Math.round(v), 1, N - 1);
/** 点(x,y)に最も近い、線分p→qのN等分点の番号 */
const along = (p, q, x, y, N) => { const d = [q[0] - p[0], q[1] - p[1]]; return clampInt(N * ((x - p[0]) * d[0] + (y - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), N); };
const first = s => isC(s) ? 2 : 4, step = s => Math.ceil(s.st - 1e-6); // first: 口（はじめの頂点）から①をたどる段階
/** アーチ型の矢印 a→b。ref の側（toward）か、反対の側へふくらむ。u は進み具合、k は番号 */
function arch(g, a, b, ref, toward, H, col, k, u) {
  if (u <= 0) return; const A = [g.X(a[0]), g.Y(a[1])], B = [g.X(b[0]), g.Y(b[1])], L = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; let n = [-e[1], e[0]];
  if ((n[0] * (g.X(ref[0]) - A[0]) + n[1] * (g.Y(ref[1]) - A[1]) > 0) !== toward) n = [-n[0], -n[1]];
  const h = MA.clamp(L * .3, H[0] * g.u, H[1] * g.u), at = t => { const z = 4 * h * t * (1 - t); return [A[0] + e[0] * L * t + n[0] * z, A[1] + e[1] * L * t + n[1] * z]; }, cut = Math.min(.2, 8 * g.u / Math.hypot(L, 4 * h)), t1 = cut + (1 - 2 * cut) * u, U = p => [g.ux(p[0]), g.uy(p[1])];
  const E = at(t1), w = 11 * g.u; let t0 = t1; while (t0 > 0 && Math.hypot(at(t0)[0] - E[0], at(t0)[1] - E[1]) < w) t0 -= .01; const F = at(Math.max(0, t0)), q = Math.hypot(E[0] - F[0], E[1] - F[1]) || 1, d = [(E[0] - F[0]) / q, (E[1] - F[1]) / q], pts = []; for (let i = 0; i <= 30; i++) pts.push(U(at(cut + (Math.max(cut, t0) - cut) * i / 30)));
  g.poly(pts, { color: col, w: 3.4, close: false }).poly([E, [F[0] - d[1] * w * .55, F[1] + d[0] * w * .55], [F[0] + d[1] * w * .55, F[1] - d[0] * w * .55]].map(U), { fill: col, fop: 1, color: 'none' });
  if (u > .5) { const c = at(.5), z = L < 48 * g.u ? 8 * g.u : 0, p = U([c[0] + n[0] * z, c[1] + n[1] * z]); g.pt(...p, { r: 10.5, color: col, open: true }).text(...p, String(k), { fixed: true, anchor: 'm', bold: true, color: col, size: .84 }); }
}
/** 図の下の式。k 本目までたどったところ。進んだ順に、分母・分子とうまる */
function fracs(g, L, on) {
  const f = g.fs, y = g.h - g.pad[2] - f * 1.6, x0 = g.w / 2 - f * 8.6, put = (x, dy, t, c, o) => g.text(g.ux(x), g.uy(y + dy), t, { fixed: true, anchor: 'm', bold: true, color: c, size: 1.15, ...o });
  put(x0, -f * .78, '交点→頂点', NUM, { anchor: 'l', size: .8 }); put(x0, f * .78, '頂点→交点', DEN, { anchor: 'l', size: .8 });
  for (let i = 0; i < 3; i++) { const x = x0 + f * (6.3 + i * 3.7); g.seg([g.ux(x - f * 1.15), g.uy(y)], [g.ux(x + f * 1.15), g.uy(y)], { color: C.ink, w: 2 }); if (i < 2) put(x + f * 1.85, 0, '×', C.ink);
    if (on(2 * i) > .5) put(x, f * .82, L[2 * i].join(''), DEN); if (on(2 * i + 1) > .5) put(x, -f * .82, L[2 * i + 1].join(''), NUM); }
  if (on(5) > .85) put(x0 + f * 16.6, 0, '= 1', C.ink, { size: 1.25 });
}
const STEPS = s => { const r = S(s), ce = isC(s); if (!ce && r.none) return Array(10).fill('$ℓ$ が $\\mathrm{BC}$ と平行なので、延長と交わらない。キツネの形ができず、メネラウスの定理は使えない。');
  const L = M.legs(r.side), go = L.map(([u, v], i) => i % 2 ? `交点 $${rm(u)}$ から頂点 $${rm(v)}$ へ。$${rm(u + v)}$ は分子に書く。` : `頂点 $${rm(u)}$ から交点 $${rm(v)}$ へ。$${rm(u + v)}$ は分母に書く。`);
  go[0] = `${ce ? `頂点 $${rm(L[0][0])}$` : `口の $${rm(L[0][0])}$`} からスタート。${go[0]}`; go[5] += `${ce ? 'はじめの頂点' : '口'}に戻った。3つの分数の積は $1$。`;
  const see = ce ? '三角形の頂点 $\\mathrm{A,\\ B,\\ C}$ と、辺の上の交点 $\\mathrm{P,\\ Q,\\ R}$ を見分ける。$\\mathrm{O}$ は使わない。' : '三角形の頂点 $\\mathrm{A,\\ B,\\ C}$ と、$ℓ$ との交点 $\\mathrm{P,\\ Q,\\ R}$ を見分ける。';
  if (ce) return ['3本の直線が1点 $\\mathrm{O}$ で交わる。$\\mathrm{AR}:\\mathrm{RB}$ を求める式は、どう作ればよいだろうか。', see, ...go];
  return ['三角形と直線 $ℓ$ がある。$\\mathrm{BP}:\\mathrm{PC}$ を求める式は、どう作ればよいだろうか。', '辺 $\\mathrm{BC}$ の延長が、直線 $ℓ$ と $\\mathrm{P}$ で交わる。このとき、キツネの顔の形ができる。', `$${rm('BC')}$ を延長していない方の頂点 $${rm(L[0][0])}$ を、キツネの口とみる。`, see, ...go]; };
MA.define({
  id: 'mA-ceva-menelaus', subject: 'A', unit: '図形の性質',
  title: 'チェバの定理とメネラウスの定理',
  lead: '3つの辺の比は、2つを決めると残りが決まる。3つの比の積はいつも <b>$1$</b> になる。',
  problem: s => isC(s)
    ? `$${tri}\\mathrm{ABC}$ の内部の点 $\\mathrm{O}$ を通る直線 $\\mathrm{AO}$、$\\mathrm{BO}$、$\\mathrm{CO}$ が、対辺と $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ で交わる。$\{\\mathrm{BP}:\\mathrm{PC}=a:b}$、$\{\\mathrm{CQ}:\\mathrm{QA}=c:d}$ のとき、$\{\\mathrm{AR}:\\mathrm{RB}}$ を求めよ。`
    : `直線 $ℓ$ が、$${tri}\\mathrm{ABC}$ の辺 $\\mathrm{AB}$、$\\mathrm{CA}$ と $\\mathrm{R}$、$\\mathrm{Q}$ で、辺 $\\mathrm{BC}$ の延長と $\\mathrm{P}$ で交わる。$\{\\mathrm{AR}:\\mathrm{RB}=a:b}$、$\{\\mathrm{CQ}:\\mathrm{QA}=c:d}$ のとき、$\{\\mathrm{BP}:\\mathrm{PC}}$ を求めよ。`,
  vary: s => isC(s) ? '$a:b$ と $c:d$（それぞれ $1:5$ から $5:1$ まで）' : '$a:b$ と $c:d$（それぞれ $1:4$ から $4:1$ まで）',
  normalize: s => isC(s) ? {} : s.r + s.k < 3 ? { k: 2 } : s.r + s.k > 7 ? { k: 3 } : {}, // P が頂点にくっつく組（1:4 と 1:4 など）は使わない
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '図', init: 'ceva', options: [['ceva', 'チェバ'], ['mene', 'メネラウス']] },
    { key: 'st', type: 'step', init: 0, ms: 1500, steps: STEPS },
    { key: 'p', label: `$a:b$（$${rm('BP')}:${rm('PC')}$）`, name: 'BPの比', min: 1, max: 5, step: 1, init: 4, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${6 - v}`, when: isC },
    { key: 'q', label: `$c:d$（$${rm('CQ')}:${rm('QA')}$）`, name: 'CQの比', min: 1, max: 5, step: 1, init: 4, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${6 - v}`, when: isC },
    { key: 'r', label: `$a:b$（$${rm('AR')}:${rm('RB')}$）`, name: 'ARの比', min: 1, max: 4, step: 1, init: 2, marks: [[1, '1:4'], [2, '2:3'], [3, '3:2'], [4, '4:1']], show: v => `${v}:${5 - v}`, when: s => !isC(s) },
    { key: 'k', label: `$c:d$（$${rm('CQ')}:${rm('QA')}$）`, name: 'CQの比', min: 1, max: 4, step: 1, init: 2, marks: [[1, '1:4'], [2, '2:3'], [3, '3:2'], [4, '4:1']], show: v => `${v}:${5 - v}`, when: s => !isC(s) }
  ],
  plots: [{ ratio: 1.02, view: (s, w, h) => { const ce = isC(s), f = MA.clamp(w / 34, 15, 24), u = Math.max(.75, f / 18), [X0, X1, Y] = ce ? [0, 6, 5.6] : [-4, 9, 8.2], side = f * (ce ? 2.6 : 2.9), top = f * 1.5, low = f * 3.4 + (ce ? 40 : 60) * u, k = Math.min((w - 28 - 2 * side) / (X1 - X0), (h - 24 - top - low) / Y), H = (h - 24) / k, W = (w - 28) / k, y0 = -(low + (h - 24 - top - low - Y * k) / 2) / k, c = (X0 + X1) / 2; return { x: [c - W / 2, c + W / 2], y: [y0, y0 + H], equal: true }; },
    handles: s => { const r = S(s), { N, A, B, C: K } = G(s);
      return isC(s) ? [{ x: r.P[0], y: r.P[1], name: '点P', move: x => ({ p: clampInt(x, N) }) }, { x: r.Q[0], y: r.Q[1], name: '点Q', move: (x, y) => ({ q: along(K, A, x, y, N) }) }, { x: r.O[0], y: r.O[1], name: '点O', move: (x, y) => {
        let best = { d: Infinity }; for (let p = 1; p < N; p++) for (let q = 1; q < N; q++) { const O = M.ceva(p, q).O, d = Math.hypot(O[0] - x, O[1] - y); if (d < best.d) best = { d, p, q }; } return { p: best.p, q: best.q }; } }]
        : [{ x: r.R[0], y: r.R[1], name: '点R', move: (x, y) => ({ r: along(A, B, x, y, N) }) }, { x: r.Q[0], y: r.Q[1], name: '点Q', move: (x, y) => ({ k: along(K, A, x, y, N) }) }]; },
    draw(g, s) {
      const r = S(s), ce = isC(s), { A, B, C: K } = G(s), f = g.fs, n = !ce && r.none ? 0 : step(s), D = { A, B, C: K, P: r.P, Q: r.Q, R: r.R }, L = M.legs(r.side), W = M.walk(r.side), mouth = D[W[0]], other = D[W[2]], away = r.side === 'B', n0 = first(s), on = i => prog(s.st, n0 + i), O3 = [(A[0] + K[0]) / 3, A[1] / 3];
      g.poly([A, B, K], { fill: '#eef2f8', fop: 1, color: 'none' });
      const fox = !ce && n > 0 ? prog(s.st, 1, .5, 1) : 0; if (fox) { const F = M.fox(r.side).map(x => D[x]); g.poly(F, { fill: '#fff', fop: fox, color: 'none' }).poly(F, { fill: FOX, fop: .5 * fox, color: DEN, w: 9, op: fox * .5 }); }
      // 三角形と直線
      if (!ce && r.P) g.seg(other, r.P, { color: C.gray, w: 2, dash: true }); if (!ce && n > 0) g.seg(other, M.mix(other, r.P, prog(s.st, 1, 0, .5)), { color: n === 1 ? DEN : C.ink, w: n === 1 ? 5 : 3 });
      g.poly([A, B, K], { color: C.ink, w: 3 });
      if (ce) [[A, r.P], [B, r.Q], [K, r.R]].forEach(([u, v]) => g.seg(u, v, { color: C.main, w: 2.2 })); else g.line(r.Q, r.R, { color: C.main, w: 3 });
      // 問題文の文字は、たどり始めるまで辺の外側に出す
      if (n < n0) (ce ? [['a', B, r.P], ['b', r.P, K], ['c', K, r.Q], ['d', r.Q, A]] : [['c', K, r.Q], ['d', r.Q, A], ['a', A, r.R], ['b', r.R, B]]).forEach(([t, u, v]) => g.side(u, v, t, { from: O3, color: C.ink, size: 1.1, gap: 6 * g.u }));
      // アーチの矢印。いま進んでいる線分を太くする
      L.forEach(([a, b], i) => { const u = n ? on(i) : 0; if (u <= 0) return; const p = D[a], q = D[b], c = i % 2 ? NUM : DEN; if (n === n0 + i) g.seg(p, M.mix(p, q, u), { color: c, w: 8, op: .55 });
        if (ce) arch(g, p, q, O3, false, [15, 30], c, i + 1, u); else arch(g, p, q, i === 0 ? A : i === 1 ? A : i === 2 ? mouth : i === 3 ? mouth : other, i === 1 || i === 2, [[34, 50], [14, 24], [13, 24], [15, 26], [15, 26], [15, 26]][i], c, i + 1, u); });
      /** 点vの名前を、向き u, w の間のまん中に置く。せまいときは離す */
      const dir = (v, q) => { const l = Math.hypot(q[0] - v[0], q[1] - v[1]) || 1; return [(q[0] - v[0]) / l, (q[1] - v[1]) / l]; };
      const name = (v, t, u, w) => { const e = [u[0] + w[0], u[1] + w[1]], l = Math.hypot(...e) || 1, h = Math.sqrt(Math.max(.02, 1 - l * l / 4)), d = MA.clamp(.66 * f / h, 8 * g.u + f * .7, 2.3 * f); g.text(...v, t, { fixed: true, anchor: 'm', bold: true, color: C.main, dx: e[0] / l * d, dy: -e[1] / l * d }); };
      const put = (v, t, dx, dy, o) => g.text(...v, t, { fixed: true, anchor: 'm', bold: true, color: C.ink, dx: dx * f, dy: dy * f, ...o }), sg = away ? -1 : 1, part = { color: DEN, size: 1.1 };
      put(A, 'A', 0, -1);
      if (ce) { put(B, 'B', -.9, .5); put(K, 'C', .9, .5); name(r.P, 'P', dir(r.P, A), dir(r.P, K)); name(r.Q, 'Q', dir(r.Q, B), dir(r.Q, A)); name(r.R, 'R', dir(r.R, K), dir(r.R, A)); const V = [A, r.Q, K, r.P, B, r.R].map(v => dir(r.O, v)), i = V.map((v, j) => v[0] * V[(j + 1) % 6][0] + v[1] * V[(j + 1) % 6][1]).reduce((b, c, j, a) => c < a[b] - 1e-9 ? j : b, 0); name(r.O, 'O', V[i], V[(i + 1) % 6]); } // O の名前は一番広いすきまへ
      else { put(mouth, W[0], -.95 * sg, .45); put(other, W[2], 0, 1.05); if (r.P) put(r.P, 'P', .85 * sg, -.75, { color: C.main }); const X = D[W[3]], Y = D[W[5]]; name(X, W[3], dir(X, Y), dir(X, A)); name(Y, W[5], dir(Y, X).map(v => v * 1.4), dir(Y, mouth));
        if (fox > .5) { put(A, '耳', 1.5, -1, part); put(r.P, '耳', 2.1 * sg, -.75, part); } if (n > 1 && prog(s.st, 2) > .5) put(mouth, '口', -2.2 * sg, .5, { ...part, size: 1.35 });
        const lq = dir(r.R, r.Q), sl = lq[1] / lq[0], T = 9, x0 = away ? 8.2 : -2.6, x = r.R[1] + sl * (x0 - r.R[0]) > T ? r.R[0] + (T - r.R[1]) / sl : x0, y = r.R[1] + sl * (x - r.R[0]); g.side([x - .3, y - .3 * sl], [x + .3, y + .3 * sl], 'ℓ', { from: [x, y + 5], color: C.main, bold: true, size: 1.2 }); }
      const big = (ce ? n === 1 : n === 3) ? 1 + .6 * Math.sin(Math.PI * prog(s.st, n)) : 1;
      [A, B, K].forEach(v => g.pt(...v, { r: 6 * big, color: C.ink })); [r.P, r.Q, r.R].filter(Boolean).forEach(v => g.pt(...v, { r: 6 * big, color: C.main })); if (ce) g.pt(...r.O, { r: 4, color: C.gray });
      const y = g.h - g.pad[2] - f * 1.6; if (n === n0 - 1) for (const [x, t, c] of [[-6.6, '頂点 A, B, C', C.ink], [1.4, '交点 P, Q, R', C.main]]) { g.pt(g.ux(g.w / 2 + x * f), g.uy(y), { r: 6, color: c }); g.text(g.ux(g.w / 2 + (x + .7) * f), g.uy(y), t, { fixed: true, anchor: 'l', bold: true, color: c }); }
      if (n >= n0) fracs(g, L, on);
    } }],
  table: (s, on) => {
    const r = S(s), ce = isC(s), N = G(s).N, [a, b] = ce ? [s.p, s.q] : [s.r, s.k], given = `$${rm(ce ? 'BP' : 'AR')}:${rm(ce ? 'PC' : 'RB')}=${a}:${N - a}$　$${rm('CQ')}:${rm('QA')}=${b}:${N - b}$`;
    if (r.none) return { rows: [[given]], note: `$ℓ\\parallel ${rm('BC')}$ なので、$${rm('P')}$ はない` };
    const x = r.ratios[ce ? 2 : 0], note = on('x') && on('m') ? '2つの比を変えても、積は $1$ のまま' : '';
    return { rows: [[given], [{ calc: 'x', label: ce ? `$${rm('AR')}:${rm('RB')}$` : `$${rm('BP')}:${rm('PC')}$`, value: `$${x[0]}:${x[1]}$` }], [{ calc: 'm', label: `$${fracsOf(r.side).join('\\cdot')}$`, value: '$1$' }]], note };
  },
  points: [
    'メネラウスが使える形：三角形の辺の延長が直線と交わる、キツネの形。延長していない方の頂点が口。',
    '口（チェバはどの頂点でもよい）から、頂点→交点→頂点→… とひとまわりして戻る。',
    '頂点→交点は分母、交点→頂点は分子。$\\dfrac{\\mathrm{PC}}{\\mathrm{BP}}\\cdot\\dfrac{\\mathrm{QA}}{\\mathrm{CQ}}\\cdot\\dfrac{\\mathrm{RB}}{\\mathrm{AR}}=1$。',
    '3直線が1点で交わるときはチェバ、3点が一直線上にあるときはメネラウス。どちらも逆が成り立つ。'
  ],
  exercises: [
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ の内部の点 $\\mathrm{O}$ と頂点を結ぶ直線 $\\mathrm{AO}$、$\\mathrm{BO}$、$\\mathrm{CO}$ が、対辺とそれぞれ $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ で交わる。$\\mathrm{BP}:\\mathrm{PC}=3:4$、$\\mathrm{CQ}:\\mathrm{QA}=2:5$ のとき、$\\mathrm{AR}:\\mathrm{RB}$ を求めよ。', hint: '$\\mathrm{B}$ から出発してひとまわりし、分母、分子の順に書く。',
      a: '<p>チェバの定理より $\\dfrac43\\cdot\\dfrac52\\cdot\\dfrac{\\mathrm{RB}}{\\mathrm{AR}}=1$。</p><p>$\\dfrac{\\mathrm{RB}}{\\mathrm{AR}}=\\dfrac3{10}$ より $\\mathrm{AR}:\\mathrm{RB}=10:3$。</p>' },
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ の辺 $\\mathrm{AB}$ を $2:3$ に内分する点を $\\mathrm{R}$ とし、辺 $\\mathrm{BC}$ の $\\mathrm{C}$ をこえる延長上に $\\mathrm{BC}:\\mathrm{CP}=3:2$ となる点 $\\mathrm{P}$ をとる。直線 $\\mathrm{PR}$ と辺 $\\mathrm{CA}$ の交点を $\\mathrm{Q}$ とするとき、$\\mathrm{CQ}:\\mathrm{QA}$ を求めよ。', hint: '口は $\\mathrm{B}$。はじめに進むのは $\\mathrm{B}→\\mathrm{P}$ で、$\\mathrm{BC}$ ではない。',
      a: '<p>$\\mathrm{BP}:\\mathrm{PC}=(3+2):2=5:2$。</p><p>メネラウスの定理より $\\dfrac25\\cdot\\dfrac{\\mathrm{QA}}{\\mathrm{CQ}}\\cdot\\dfrac32=1$。</p><p>$\\dfrac{\\mathrm{QA}}{\\mathrm{CQ}}=\\dfrac53$ より $\\mathrm{CQ}:\\mathrm{QA}=3:5$。</p>' },
    { level: '標準', q: '$\\triangle\\mathrm{ABC}$ の辺 $\\mathrm{AB}$ を $3:2$ に内分する点を $\\mathrm{R}$、辺 $\\mathrm{AC}$ を $2:1$ に内分する点を $\\mathrm{Q}$ とする。$\\mathrm{BQ}$ と $\\mathrm{CR}$ の交点を $\\mathrm{O}$、直線 $\\mathrm{AO}$ と $\\mathrm{BC}$ の交点を $\\mathrm{P}$ とする。$\\mathrm{BP}:\\mathrm{PC}$、$\\mathrm{AO}:\\mathrm{OP}$、$\\triangle\\mathrm{OBC}:\\triangle\\mathrm{ABC}$ を求めよ。', hint: '$\\mathrm{AO}:\\mathrm{OP}$ は、$\\triangle\\mathrm{ABP}$ と直線 $\\mathrm{RC}$ のキツネの形で考える。口は $\\mathrm{B}$。',
      a: '<p>チェバの定理より $\\dfrac{\\mathrm{PC}}{\\mathrm{BP}}\\cdot\\dfrac21\\cdot\\dfrac23=1$。よって $\\mathrm{BP}:\\mathrm{PC}=4:3$。</p><p>$\\triangle\\mathrm{ABP}$ と直線 $\\mathrm{RC}$ で $\\dfrac{\\mathrm{CP}}{\\mathrm{BC}}\\cdot\\dfrac{\\mathrm{OA}}{\\mathrm{PO}}\\cdot\\dfrac{\\mathrm{RB}}{\\mathrm{AR}}=1$。</p><p>$\\dfrac37\\cdot\\dfrac{\\mathrm{OA}}{\\mathrm{PO}}\\cdot\\dfrac23=1$ より $\\mathrm{AO}:\\mathrm{OP}=7:2$。</p><p>底辺 $\\mathrm{BC}$ が共通なので $\\triangle\\mathrm{OBC}:\\triangle\\mathrm{ABC}=\\mathrm{OP}:\\mathrm{AP}=2:9$。</p>' },
    { level: '標準', q: '$\\triangle\\mathrm{ABC}$ の内接円が辺 $\\mathrm{BC}$、$\\mathrm{CA}$、$\\mathrm{AB}$ と接する点をそれぞれ $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ とする。3直線 $\\mathrm{AP}$、$\\mathrm{BQ}$、$\\mathrm{CR}$ は1点で交わることを証明せよ。', hint: '円の外の点から引いた2本の接線の長さは等しい。',
      a: '<p>接線の長さは等しいので、$\\mathrm{AQ}=\\mathrm{AR}=x$、$\\mathrm{BR}=\\mathrm{BP}=y$、$\\mathrm{CP}=\\mathrm{CQ}=z$ とおける。</p><p>$\\dfrac{\\mathrm{PC}}{\\mathrm{BP}}\\cdot\\dfrac{\\mathrm{QA}}{\\mathrm{CQ}}\\cdot\\dfrac{\\mathrm{RB}}{\\mathrm{AR}}=\\dfrac zy\\cdot\\dfrac xz\\cdot\\dfrac yx=1$</p><p>$\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ は3点とも辺の上にあるから、チェバの定理の逆より、3直線は1点で交わる。</p>' },
    { level: '発展', q: '$\\mathrm{AB}>\\mathrm{AC}$ である $\\triangle\\mathrm{ABC}$ で、$\\angle\\mathrm{A}$ の外角の二等分線と直線 $\\mathrm{BC}$ の交点を $\\mathrm{P}$、$\\angle\\mathrm{B}$、$\\angle\\mathrm{C}$ の二等分線と対辺の交点をそれぞれ $\\mathrm{Q}$、$\\mathrm{R}$ とする。3点 $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ は一直線上にあることを証明せよ。', hint: '角の二等分線は、対辺を、角をはさむ2辺の比に分ける（外角なら外分）。',
      a: '<p>$\\mathrm{BC}=a$、$\\mathrm{CA}=b$、$\\mathrm{AB}=c$ とおく。角の二等分線の性質より</p><p>$\\dfrac{\\mathrm{PC}}{\\mathrm{BP}}=\\dfrac bc,\\quad\\dfrac{\\mathrm{QA}}{\\mathrm{CQ}}=\\dfrac ca,\\quad\\dfrac{\\mathrm{RB}}{\\mathrm{AR}}=\\dfrac ab$</p><p>この3つの積は $1$。</p><p>$\\mathrm{Q}$、$\\mathrm{R}$ は辺の上、$\\mathrm{P}$ は辺 $\\mathrm{BC}$ の延長上にあるから、メネラウスの定理の逆より、3点は一直線上にある。</p>' }
  ]
});
})();
