(() => {
const { C, num, prog } = MA, M = MA.math['j2-moving-point'], { W, H, K } = M, A = '\\mathrm{A}', R = t => `\\mathrm{${t}}`;
const COL = { area: C.main, base: C.min, h: C.accent, way: C.gold, turn: C.sub };   // 面積とグラフ／底辺／高さ／通り道／角
const key = s => s.k === 'ab' ? 'x' : 'z', X = s => s[key(s)], N = s => Math.ceil((s.st || 0) - 1e-6), last = s => K[s.k].stop.length - 1;
/** 辺ごとの、高さの表し方（図の文字・式）と y の式 */
const ED = {
  ab: [{ e: 'BC', h: 'x', y: '2x', r: '0\\leqq x\\leqq6' }, { e: 'CD', h: '6', y: '12', r: '6\\leqq x\\leqq10' }, { e: 'DA', h: '16-x', y: '-2x+32', r: '10\\leqq x\\leqq16' }],
  ad: [{ e: 'BC', h: '4', y: '12', r: '0\\leqq x\\leqq6' }, { e: 'CD', h: '10-x', y: '-3x+30', r: '6\\leqq x\\leqq10' }]
};
/** 段階 i+3 で辺 i の式を見る。見おわった辺か */
const seen = (s, i) => s.st >= i + 2.9;
const STEPS = s => s.k === 'ab' ? [
  `$${R('P')}$ が動くと、$\\triangle${R('ABP')}$ の面積はどう変わるか。ふえる所、変わらない所、へる所はあるか。`,
  `底辺を $${R('AB')}$ とみる。$4$ cm のまま変わらない。高さは、$${R('P')}$ から直線 $${R('AB')}$ までの長さ。`,
  `$${R('P')}$ の通り道を、角で回してまっすぐにのばす。$x$ 秒で $x$ cm 進むから、これをグラフの横軸にする。`,
  `$${R('BC')}$ 上：高さは $${R('BP')}$ で、進んだ道のりと同じ $x$。<br>$y=\\dfrac12\\times4\\times x=2x$`,
  `$${R('CD')}$ 上：$${R('P')}$ が動いても、高さは $6$ のまま。<br>$y=\\dfrac12\\times4\\times6=12$`,
  `$${R('DA')}$ 上：高さは $${R('AP')}$ で、残りの道のり $16-x$。<br>$y=\\dfrac12\\times4\\times(16-x)=-2x+32$`,
  `グラフが折れるのは、$${R('P')}$ が角 $${R('C')},\\ ${R('D')}$ に来たとき。高さの表し方が変わるので、式が分かれる。`
] : [
  `$${R('P')}$ が動くと、$\\triangle${R('APD')}$ の面積はどう変わるか。ふえる所、変わらない所、へる所はあるか。`,
  `底辺を $${R('AD')}$ とみる。$6$ cm のまま変わらない。高さは、$${R('P')}$ から直線 $${R('AD')}$ までの長さ。`,
  `$${R('P')}$ の通り道を、角で回してまっすぐにのばす。$x$ 秒で $x$ cm 進むから、これをグラフの横軸にする。`,
  `$${R('BC')}$ 上：$${R('P')}$ が動いても、高さは $4$ のまま。<br>$y=\\dfrac12\\times6\\times4=12$`,
  `$${R('CD')}$ 上：高さは $${R('DP')}$ で、残りの道のり $10-x$。<br>$y=\\dfrac12\\times6\\times(10-x)=-3x+30$`,
  `グラフが折れるのは、$${R('P')}$ が角 $${R('C')}$ に来たとき。高さの表し方が変わるので、式が分かれる。`
];
/** その場に置く文字（px でずらす） */
const put = (g, p, t, dx, dy, o = {}) => g.text(p[0], p[1], t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
/** 線の上の向きの印 */
const chev = (g, p, d, color) => { const a = .5 * g.fs / g.kx, [x, y] = p, n = [-d[1], d[0]]; g.poly([[x + d[0] * a * .7, y + d[1] * a * .7], [x - d[0] * a * .5 + n[0] * a * .6, y - d[1] * a * .5 + n[1] * a * .6], [x - d[0] * a * .5 - n[0] * a * .6, y - d[1] * a * .5 - n[1] * a * .6]], { color: 'none', fill: color, fop: 1 }); };

/* ---------- 図1：長方形と三角形 ---------- */
const drawFig = (g, s) => {
  const k = s.k, x = X(s), n = N(s), r = M.at(k, x), L = K[k].cut.at(-1), ab = k === 'ab', P = r.p, way = [0, W, W + H].filter(d => d < x - 1e-9).map(M.pos).concat([P]);
  g.rect(0, 0, W, H, { color: 'none', fill: '#fff', fop: 1 });
  if (!r.flat) g.poly(r.tri, { color: 'none', fill: COL.area, fop: .17 });
  g.rect(0, 0, W, H, { color: C.ink, w: 2.2 });
  if (n < 1) [[2 * W / 3, [1, 0]], [W + H * .62, [0, 1]], [W + H + W * .45, [-1, 0]]].filter(c => c[0] < L).forEach(([d, v]) => chev(g, M.pos(d), v, COL.way));
  if (!r.flat) g.poly(r.tri, { color: COL.area, w: 2.6 });
  if (n >= 2 && x > 0) g.poly(way, { close: false, color: COL.way, w: 6, op: n === 2 ? prog(s.st, 2, 0, .12) : 1 });
  // 底辺と高さ
  const on = n === 1 ? prog(s.st, 1, 0, .2) : 1, hu = n === 1 ? prog(s.st, 1, .15, .38) : 1, [b0, b1] = ab ? [[0, 0], [0, H]] : [[0, H], [W, H]], ho = n !== 2;
  if (n >= 1) g.seg(b0, b1, { color: COL.base, w: 6, op: on });
  if (n >= 1 && ho && r.h > 1e-9) {
    const q = [P[0] + (r.foot[0] - P[0]) * hu, P[1] + (r.foot[1] - P[1]) * hu];
    g.seg(P, q, { color: COL.h, w: 5 });
    if (hu === 1 && r.h * g.kx > 22) { const e = ab ? [0, r.foot[1] + (r.foot[1] > H - .5 ? -1 : 1)] : [r.foot[0] + (r.foot[0] > W - .5 ? -1 : 1), H]; g.angle(r.foot, e, P, { right: true, color: C.ink, w: 1.8, r: 24 }); }
  }
  if (n === last(s) && prog(s.st, n, .6, 1) > .3) K[k].cut.slice(1, -1).forEach(c => g.circle(M.pos(c), 10 * g.u / g.kx, { color: COL.turn, w: 3.2 }));
  // 文字：頂点は外側、4 と 6 は問題文の長さ、P は三角形の反対側
  put(g, [0, H], 'A', -.75, -.7); put(g, [0, 0], 'B', -.75, .75); put(g, [W, 0], 'C', 1.05, 1.1); put(g, [W, H], 'D', 1.05, -1.1);
  const bo = { color: n ? COL.base : C.ink, bold: n > 0 };
  put(g, [0, H / 2], '4', -.7, 0, ab ? bo : {}); if (ab) put(g, [W / 2, 0], '6', 0, 1); else put(g, [W / 2, H], '6', 0, -.9, bo);
  if (n >= 1 && ho && hu === 1) {
    const t = seen(s, r.i) ? ED[k][r.i].h : '高さ', wide = (t === '高さ' ? 2 : t.length * .55) * g.fs, o = { color: COL.h, bold: true };
    if (ab && r.h * g.kx > wide + (r.i === 2 ? .9 * g.fs : 3)) { // いつも高さの線のすぐ上。三角形がせまくなる D の近くでは、足のほうへ寄せる
      const a = r.i === 0 ? .5 : r.i === 1 ? .5 - .28 * P[1] / H : .22 + .28 * Math.min(1, (x - W - H) / 2); put(g, [r.h * a, P[1]], t, 0, -.72, o);
    }
    if (!ab && r.h * g.kx > 2.3 * g.fs) { if (r.i) put(g, [W, H - r.h / 2], t, .45, 0, { ...o, anchor: 'l' }); else put(g, [P[0], H * .6], t, P[0] < W / 2 ? .4 : -.4, 0, { ...o, anchor: P[0] < W / 2 ? 'l' : 'r' }); }
  }
  g.pt(P[0], P[1], { color: C.ink, r: 8 });
  const e = .38 + 19 / g.fs, c = .36 + 13.5 / g.fs, d = ab ? [[c, -c], [e, 0], [c, c]][x > W + H ? 2 : x >= W ? 1 : 0] : x >= W ? [e, 0] : [.5 - x / 12, e]; // 持ち手の輪（半径18px）の外に書く
  put(g, P, 'P', d[0], d[1], { bold: true });
};

/* ---------- 図2：グラフ。横軸は、まっすぐにのばした通り道 ---------- */
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const gview = (s, w, h) => { const f = fsOf(w, h), L = K[s.k].cut.at(-1), pad = [10, 12, 4, 12], ky = (h - 14 - 2.7 * f - 1.5 * f) / 12, kx = (w - 24 - 1.7 * f - 1.9 * f) / L; return { x: [-1.7 * f / kx, L + 1.9 * f / kx], y: [-2.7 * f / ky, 12 + 1.5 * f / ky], pad }; };
const drawGraph = (g, s) => {
  const k = s.k, x = X(s), n = N(s), r = M.at(k, x), { cut, stop } = K[k], L = cut.at(-1), F = g.fs, q = g.kx / g.ky, done = n > 2 || s.st >= 1.999;
  const a1 = n > 2 ? 1 : prog(s.st, 2, .12, .5), a2 = n > 2 ? 1 : k === 'ab' ? prog(s.st, 2, .5, .88) : 1, un = M.unroll(a1, a2), at = d => { const p = un.at(d); return [p[0], p[1] * q]; };
  const path = (a, b) => [a, ...cut.filter(c => c > a + 1e-9 && c < b - 1e-9), b].map(at), flat = a1 * a2 === 1;
  if (flat) g.axes({ x: 'x', y: 'y', xticks: false, yticks: false });
  // 通り道：進んだ分と残り。高さと同じ長さの部分は、高さの色にする
  const same = n > 2 && r.h > 1e-9 ? (k === 'ab' ? [[0, x], null, [x, L]] : [null, [x, L]])[r.i] : null;
  g.poly(path(0, L), { close: false, color: '#cbb98a', w: 3 });
  if (x > 0) g.poly(path(0, x), { close: false, color: COL.way, w: 6 });
  if (same) g.seg([same[0], 0], [same[1], 0], { color: COL.h, w: 6 });
  cut.forEach((c, i) => { const p = at(c), t = un.dir[Math.max(0, i - 1)] - Math.PI / 2, o = flat ? 2.02 : .95, tr = n === last(s) && i && i < cut.length - 1 && prog(s.st, n, .6, 1) > .3; // 角の文字は、通り道の外側。B だけは、y 軸の線をよけて左へ
    g.pt(p[0], p[1], { color: COL.way, r: 4.5 }); put(g, p, 'BCDA'[i], o * Math.cos(t) - (i ? 0 : .65 * a1 * a2), -o * Math.sin(t), { color: tr ? COL.turn : COL.way, bold: true }); if (flat && i) put(g, p, num(c), 0, .95); });
  if (n < 3) { const p = at(x); g.pt(p[0], p[1], { color: C.ink, r: 8 }); put(g, p, 'P', flat ? 0 : .9, flat ? -1.1 : -.5, { bold: true }); if (flat && x * g.kx > 2.4 * F) put(g, [x / 2, 0], 'x', 0, -.9, { color: COL.way, bold: true, size: 1.1 }); return; }
  if (n === 3 && prog(s.st, 3, .2, .22) === 0) return; // B にもどるまで
  const to = Math.max(x, s.st < n ? (n > 3 ? stop[n - 1] : 0) : stop[n]), f = v => M.at(k, v).y, flatTo = k === 'ab' ? [W, W + H] : [0, W];
  if (k === 'ab' ? to >= W : true) { if (k === 'ab') g.seg([0, 12], [W, 12], { dash: true, color: C.gray, w: 1.8 }); put(g, [0, 12], '12', -.4, 0, { anchor: 'r', size: .9 }); }
  if (n === last(s)) { const u = prog(s.st, n, .55, 1); cut.slice(1, -1).forEach(c => g.seg([c, 0], [c, 12 * u], { dash: true, color: COL.turn, w: 2.4 })); }
  g.seg([x, 0], [x, r.y], { dash: true, color: C.gray, w: 2 });
  for (let i = 0; i < cut.length - 1; i++) if (to > cut[i]) { const b = Math.min(to, cut[i + 1]); g.seg([cut[i], f(cut[i])], [b, f(b)], { color: COL.area, w: 5 }); }
  ED[k].forEach((e, i) => { if (!seen(s, i)) return; const up = f(cut[i + 1]) - f(cut[i]), m = cut[i] + (cut[i + 1] - cut[i]) * (up < 0 ? .36 : .5), y = f(m); put(g, [m, y], `y=${e.y}`, up > 0 ? -.75 : up < 0 ? .6 : 0, up ? -.3 : -.95, { anchor: up > 0 ? 'r' : up < 0 ? 'l' : 'm', color: COL.area, bold: true }); });
  if (n === last(s) && prog(s.st, n, .6, 1) > .3) cut.slice(1, -1).forEach(c => g.pt(c, f(c), { color: COL.turn, r: 7, open: true }));
  g.pt(x, r.y, { color: C.ink, r: 8 });
};

MA.define({
  id: 'j2-moving-point', subject: 'J2', unit: '一次関数の利用',
  title: '動く点と面積のグラフ',
  lead: '長方形の辺の上を点が動く。どの辺の上にいるかで、変わる長さと変わらない長さが入れかわり、面積の式が分かれる。',
  problem: s => `$${R('AB')}=4$ cm、$${R('BC')}=6$ cm の長方形 $${R('ABCD')}$ の辺上を、点 $${R('P')}$ が $${R(s.k === 'ab' ? 'B→C→D→A' : 'B→C→D')}$ と毎秒 $1$ cm で動く。$x$ 秒後の $\\triangle${R(s.k === 'ab' ? 'ABP' : 'APD')}$ の面積 $y$ cm² を $x$ の式で表しなさい。`,
  vary: s => `$x$（$${R('P')}$ が出発してからの秒数。進んだ道のりも $x$ cm）を $0$ から $${K[s.k].cut.at(-1)}$ まで`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '三角形', init: 'ab', options: [['ab', `$\\triangle${R('ABP')}$`], ['ad', `$\\triangle${R('APD')}$`]] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => [0, 2600, 3600, 3000, 2600, n === last(s) ? 1900 : 2600, 1900][n], steps: STEPS },
    { key: 'x', label: '$x$', name: 'x', min: 0, max: 16, step: .1, init: 2.5, marks: [0, 6, 10, 16], show: v => num(v, 1), when: s => s.k === 'ab' },
    { key: 'z', label: '$x$', name: 'x', min: 0, max: 10, step: .1, init: 2.5, marks: [0, 6, 10], show: v => num(v, 1), when: s => s.k === 'ad' }
  ],
  /** 段階とスライダーは、どちらも同じ x（P の位置）を動かす。段階が動いている間は x がそれに合わせて進み、段階が変わったら決まった所で止まる。止まったあとはスライダーで自由に動かせる。at は直前の [段階, 三角形, x]（画面の中だけで使い、アドレスには出ない） */
  normalize: s => { const n = N(s), q = key(s), at = s.at, put = v => ({ [q]: v, at: [s.st, s.k, v] }); if (s.st < n) return put(M.track(s.k, n, s.st - n + 1)); return put(at && (at[1] !== s.k || at[0] !== s.st && at[2] === s[q]) ? K[s.k].stop[n] : s[q]); },
  layout: 'row', cols: '1.15fr 1fr',
  plots: [
    { ratio: .68, view: { x: [-.72, 6.72], y: [-.62, 4.62], equal: true, pad: [6, 8, 6, 8] }, draw: drawFig, handles: s => [{ x: M.pos(X(s))[0], y: M.pos(X(s))[1], name: '点P', move: (px, py, t) => ({ [key(t)]: M.pull(t.k, px, py, X(t)) }) }] },
    { ratio: .64, when: s => N(s) >= 2, title: '横軸は時間 $x$（進んだ道のり）、縦軸は面積 $y$', view: gview, draw: drawGraph }
  ],
  readout: s => { if (N(s) < 1) return []; const r = M.at(s.k, Math.round(X(s) * 10) / 10), e = ED[s.k][r.i].h, v = num(r.h, 1); return [
    ['高さ', `$${seen(s, r.i) && /x/.test(e) ? `${e}=` : ''}${v}$ cm`, COL.h],
    ['面積 $y$', `$\\dfrac12\\times${r.b}\\times${v}=${num(r.y, 2)}$ cm²`, COL.area]]; },
  cases: s => { if (N(s) < 3) return { groups: [] }; const i = M.edge(s.k, X(s)); return { groups: [{ title: '$\\mathrm{P}$ がいる辺と式', items: ED[s.k].map((e, j) => ({ when: `$${R(e.e)}$ 上（$${e.r}$）`, then: seen(s, j) ? `$y=${e.y}$` : '？', on: j === i })) }] }; },
  points: [
    '底辺の長さが変わらない三角形では、面積は<b>高さ</b>で決まる。',
    `$${R('P')}$ がいる<b>辺ごとに</b>、高さを $x$ で表して式をつくる。変域もつける。`,
    '底辺に平行な辺の上では、高さが変わらない。グラフは横軸に平行になる。',
    '終わりに近づくときの高さは「残りの道のり」。（全体の道のり）$-x$ で表す。'
  ],
  thumb: { st: 5, x: 13 }, thumbPlot: 0,
  exercises: [
    { level: '基本', q: `1辺 $6$ cm の正方形 $${R('ABCD')}$ の辺上を、点 $${R('P')}$ が $${R('B')}$ から $${R('C')},\\ ${R('D')}$ を通って $${R('A')}$ まで毎秒 $1$ cm で動く。$x$ 秒後の $\\triangle${R('ABP')}$ の面積を $y$ cm² とする。$${R('P')}$ が辺 $${R('BC')}$、$${R('CD')}$、$${R('DA')}$ の上にあるとき、それぞれ $y$ を $x$ の式で表しなさい。`, hint: `底辺は $${R('AB')}=6$。高さを辺ごとに $x$ で表す。通り道の全体は $18$ cm。`,
      a: `<p>$${R('BC')}$ 上（$0\\leqq x\\leqq6$）：高さは $x$ だから $y=\\dfrac12\\times6\\times x=3x$</p><p>$${R('CD')}$ 上（$6\\leqq x\\leqq12$）：高さは $6$ だから $y=\\dfrac12\\times6\\times6=18$</p><p>$${R('DA')}$ 上（$12\\leqq x\\leqq18$）：高さは $18-x$ だから $y=\\dfrac12\\times6\\times(18-x)=-3x+54$</p>` },
    { level: '基本', q: `上の正方形の問題で、$\\triangle${R('ABP')}$ の面積が $12$ cm² になるのは、$${R('P')}$ が出発してから何秒後か。すべて求めなさい。`, hint: 'グラフに横の直線 $y=12$ をかき入れると、2か所で交わる。',
      a: `<p>$${R('BC')}$ 上：$3x=12$ から $x=4$</p><p>$${R('CD')}$ 上：$y=18$ なので、$12$ にはならない。</p><p>$${R('DA')}$ 上：$-3x+54=12$ から $x=14$</p><p>どちらも変域に入っている。$4$ 秒後と $14$ 秒後。</p>` },
    { level: '標準', q: `$${R('AB')}=6$ cm、$${R('BC')}=8$ cm の長方形 $${R('ABCD')}$ の辺上を、点 $${R('P')}$ が $${R('A')}$ から $${R('B')},\\ ${R('C')}$ を通って $${R('D')}$ まで毎秒 $2$ cm で動く。$x$ 秒後の $\\triangle${R('APD')}$ の面積を $y$ cm² とする。$y$ を $x$ の式で表しなさい。$x$ の変域もつけなさい。`, hint: `$x$ 秒で進む道のりは $2x$ cm。底辺を $${R('AD')}=8$ とみる。`,
      a: `<p>$${R('B')}$ に着くのは $3$ 秒後、$${R('C')}$ は $7$ 秒後、$${R('D')}$ は $10$ 秒後。</p><p>$0\\leqq x\\leqq3$：高さは $2x$ だから $y=\\dfrac12\\times8\\times2x=8x$</p><p>$3\\leqq x\\leqq7$：高さは $6$ だから $y=24$</p><p>$7\\leqq x\\leqq10$：高さは残りの道のり $20-2x$ だから $y=\\dfrac12\\times8\\times(20-2x)=-8x+80$</p>` },
    { level: '標準', q: `長方形 $${R('ABCD')}$ の辺上を、点 $${R('P')}$ が $${R('B')}$ から $${R('C')},\\ ${R('D')}$ を通って $${R('A')}$ まで毎秒 $1$ cm で動く。$x$ 秒後の $\\triangle${R('ABP')}$ の面積を $y$ cm² とすると、グラフは $4$ 点 $(0,\\ 0),\\ (5,\\ 15),\\ (11,\\ 15),\\ (16,\\ 0)$ を順に結んだ折れ線になった。$${R('AB')}$ と $${R('BC')}$ の長さを求めなさい。`, hint: 'グラフが折れるのは、点が角に来たとき。',
      a: `<p>$x=5$ で角 $${R('C')}$ に着くから $${R('BC')}=5$ cm。$x=11$ で角 $${R('D')}$ に着くから $${R('CD')}=11-5=6$ cm。よって $${R('AB')}=6$ cm。</p><p>確かめ：$${R('CD')}$ 上の面積は $\\dfrac12\\times6\\times5=15$ で、グラフと合う。</p>` },
    { level: '発展', q: `$${R('AB')}=6$ cm、$${R('BC')}=8$ cm の長方形 $${R('ABCD')}$ の辺上を、点 $${R('P')}$ が $${R('B')}$ から $${R('C')}$ を通って $${R('D')}$ まで毎秒 $1$ cm で動く。線分 $${R('AP')}$ で長方形を2つに分けたとき、頂点 $${R('D')}$ をふくむ方の面積が $18$ cm² になるのは何秒後か。`, hint: `$${R('P')}$ が $${R('BC')}$ 上のときは、長方形から $\\triangle${R('ABP')}$ をひく。求めた $x$ が変域に入るかを確かめる。`,
      a: `<p>$${R('BC')}$ 上（$0\\leqq x\\leqq8$）：$48-\\dfrac12\\times6\\times x=48-3x$。$48-3x=18$ の解 $x=10$ は変域に入らない。</p><p>$${R('CD')}$ 上（$8\\leqq x\\leqq14$）：$\\triangle${R('APD')}$ になり、$\\dfrac12\\times8\\times(14-x)=56-4x$。$56-4x=18$ から $x=\\dfrac{19}{2}$。これは変域に入る。</p><p>$\\dfrac{19}{2}$ 秒後（$9.5$ 秒後）</p>` }
  ]
});
})();
