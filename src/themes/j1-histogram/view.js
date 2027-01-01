(() => {
const { C, num, clamp, prog } = MA, M = MA.math['j1-histogram'];
const is = m => s => s.m === m, INK = '#22304d', GREY = '#5b6780', BALL = '#5f7397', COL = { 1: C.min, 3: C.sub, A: C.main, B: C.max }, F = { fixed: true };
/** 数と単位の間で行が折れないように、ひとまとまりにする */
const nb = t => `<span style="white-space:nowrap">${t}</span>`, rg = (a, b, u = 'm') => nb(`$${a}$〜$${b}$ ${u}`);
const op = p => MA.round(clamp(p, 0, 1), 3), mix = (a, b, t) => a + (b - a) * t;
const hx = (c, i) => parseInt(c.slice(i, i + 2), 16), tint = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(mix(hx(a, i), hx(b, i), t)).toString(16).padStart(2, '0')).join('');
const fsOf = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);

/* ---------- 問い1：階級の幅 ---------- */
/** 段階ごとの階級の幅。最後の段階だけ、選んだ幅 */
const WID = s => [0, 10, 10, 5, 2, s.w], TOP = 16.6;
const viewW = (s, w, h) => { const f = fsOf(w, h); return { x: [0, M.END], y: [0, TOP], pad: [1.5 * f, 2.4 * f, 1.75 * f, 1.75 * f] }; };
const drawW = (g, s) => {
  const st = s.st, n = Math.ceil(st - 1e-6), W = WID(s), to = W[n], from = n ? W[n - 1] : 0, q = n ? st - n + 1 : 0, P = (a, b) => prog(st, n, a, b), move = n > 0 && to !== from, f = g.fs;
  const ax = st > 0 ? (n === 1 ? P(0, .15) : 1) : 0, hot = n === 3 ? P(.86, 1) : n === 4 ? 1 - P(0, .1) : 0;
  // 縦の目盛り（人数）
  if (ax > 0) { [5, 10, 15].forEach(v => { g.seg([0, v], [M.END, v], { color: '#dde4ee', w: 1.4, op: op(ax) }); if (ax > .5) g.text(0, v, num(v), { ...F, anchor: 'r', dx: -.4 * f, size: .86, color: GREY }); }); g.seg([0, 0], [0, TOP], { color: GREY, w: 1.8, op: op(ax) }); if (ax > .5) g.text(0, TOP, '(人)', { ...F, anchor: 'm', dy: -.8 * f, size: .86, color: GREY }); }
  // 長方形。幅が変わるときは、古い方が消え、ボールが落ちきってから新しい方が出る
  const bars = (w, p, k = 1) => { if (!w || p <= 0) return; M.freq(w).forEach((v, i) => { if (!v) return; const on = hot > 0 && w === 5 && (i === 3 || i === 4); g.rect(i * w, 0, w, v, { fill: on ? C.max : C.main, fop: op(p * k * (on ? .15 + .15 * hot : .15)), color: on ? C.max : INK, w: on ? 3.4 : 2.2, op: op(p) }); }); };
  const solo = n === 2 ? P(.1, .7) : n === 3 ? 1 - P(0, .18) : 0; // 長方形だけの図
  if (move) { bars(from, 1 - P(n === 3 ? .2 : 0, n === 3 ? .34 : .14)); bars(to, P(.86, 1)); } else bars(to, 1, 1 + 2 * solo);
  if (n === 3 || n === 4) { const t = n === 3 ? P(.2, .34) : 1 - P(0, .14), z = M.freq(10); if (t > 0) g.poly([[0, 0], ...z.flatMap((v, i) => [[i * 10, v], [i * 10 + 10, v]]), [M.END, 0]], { close: false, color: C.gray, w: 2, dash: true, op: op(t) }); }
  // 区切りの線
  if (move) { const t = P(...(n === 1 ? [.08, .24] : n === 3 ? [.2, .34] : [.05, .18])), out = 1 - P(.9, 1); if (out > 0) for (let x = to; x < M.END; x += to) g.seg([x, TOP], [x, TOP * (1 - t)], { color: C.gold, w: to > 2 ? 2.6 : 1.8, op: op(out) }); }
  // 数直線
  g.seg([0, 0], [M.END, 0], { color: INK, w: 2.4 }); const now = move && q < .5 ? from : to, fine = now === 5 ? 5 : 10;
  for (let x = 0; x <= M.END; x += now === 2 ? 2 : fine) g.seg([x, 0], [x, g.uy(g.Y(0) + (x % 10 ? 4 : 6) * g.u)], { color: INK, w: 1.6 });
  for (let x = 0; x <= M.END; x += fine) g.text(x, 0, num(x), { ...F, dy: 1.02 * f, size: .86, color: x % 10 ? GREY : INK });
  g.text(M.END, 0, '(ｍ)', { ...F, anchor: 'l', dx: .7 * f, dy: 1.02 * f, size: .86, color: GREY });
  if (!n) { g.seg([0, 0], [0, TOP], { color: C.gold, w: 5 }); g.text(0, TOP, '投げる線', { ...F, anchor: 'l', dx: -1.2 * f, dy: -.8 * f, size: .92, bold: true, color: C.gold }); }
  // ボール：横の位置は記録。積む高さだけが変わる
  const vis = 1 - solo; if (vis > 0) {
    const r = Math.min(.5 * g.ky, .94 * g.kx) - g.u, S = w => w && M.stack(w), a = S(from), b = S(to), N = M.DATA.length, lo = n === 1 ? .22 : n === 3 ? .36 : .2, paint = n === 5 ? P(.05, .5) : 0;
    const X = (d, w) => { const m = (r + 2.6 * g.u) / g.kx, c = w ? Math.floor(d.v / w) : 0; return w && w < 4 * m ? (c + .5) * w : w ? clamp(d.v + .5, c * w + m, c * w + w - m) : d.v + .5; }, Y = (z, i) => z ? z[i].k + .5 : M.LANE[i];
    M.DATA.forEach((d, i) => { const t = move ? clamp((q - lo - (.84 - lo) * .55 * i / N) / ((.84 - lo) * .45), 0, 1) : 1, x = n ? mix(X(d, from), X(d, to), t) : X(d, 0), y = n ? mix(Y(a, i), Y(b, i), t * t) : Y(null, i), c = paint ? tint(BALL, COL[d.g], paint) : BALL;
      g.top.push(`<circle cx="${MA.round(g.X(x), 1)}" cy="${MA.round(g.Y(y), 1)}" r="${MA.round(r, 1)}" fill="${tint(c, '#ffffff', paint ? .62 : .72)}" stroke="${c}" stroke-width="${MA.round(2.2 * g.u, 1)}" opacity="${op(vis)}"/>`); });
    if (paint > .5) [[1, 15.7], [3, 14.1]].forEach(([k, y]) => { g.pt(1.9, y, { color: COL[k], r: 6 }); g.text(1.9, y, `${k}年生`, { ...F, anchor: 'l', dx: .75 * f, bold: true, color: COL[k] }); });
  }
};
const LASTW = { 5: '学年で色分けする。山が2つになったのは、1年生と3年生の記録が混じっていたから。', 10: '幅が $10$ m だと、2つの学年の多い所が見分けられず、山は1つに見える。', 2: '幅が $2$ m だと、でこぼこが多い。2つの学年のちがいは、幅 $5$ m のほうが読み取りやすい。' };
const STEPW = s => [
  '40人が投げたボールの落ちた所を、上から見た図。右へ行くほど、記録がよい。',
  '$10$ m ごとに区切り、ボールを下へ積む。ボール1個が1人。区切りちょうどの記録は、右の階級に入れる。',
  '長方形だけにする。山は1つで、$20$ m 以上 $30$ m 未満がいちばん多い。',
  '階級の幅を $5$ m にすると、ボールが分かれて落ち、山が2つになる。' + rg(20, 25) + ' は少ない所だった。',
  '幅を $2$ m にすると、でこぼこが多くなる。せまくしすぎても、全体の形がつかみにくい。',
  LASTW[s.w]
];

/* ---------- 問い2：人数のちがう2つの学校 ---------- */
const X0 = -7.5, X1 = 67.5, HI = 67;
/** 上に、全体の人数を表す帯を2本おく（帯の横の長さ＝全体の人数） */
const bandPx = f => ({ h: 1.42 * f, gap: .34 * f, low: 2.3 * f });
const viewR = (s, w, h) => { const f = fsOf(w, h), b = bandPx(f), pad = [6, .5 * f, 1.75 * f, 2.3 * f], all = 2 * b.h + b.gap + b.low, ky = (h - pad[0] - pad[2] - all) / HI; return { x: [X0, X1], y: [0, HI + all / ky], pad }; };
const drawR = (g, s) => {
  const st = s.st, f = g.fs, b = bandPx(f), P = (i, a, z) => prog(st, i, a, z), cp = P(2, .1, .85), rl = P(3, .25, .6), k = 1 + (M.K - 1) * cp, N = M.A.length, cw = M.CW;
  const L1 = P(1, .1, .75), faB = (1 - .6 * P(1, .6, 1)) * (1 - P(2, 0, .15)), faA = 1 - .55 * P(1, .6, 1), goA = 1 - P(3, .3, .8), cut = P(4, 0, .35), fill = P(4, .35, .9), end = P(5, .1, .7);
  // 区切り t より左
  if (cut > 0) { g.rect(0, 0, s.t * cut, HI, { fill: C.band, fop: .42, color: 'none' }); g.seg([s.t * cut, 0], [s.t * cut, HI], { color: C.gold, w: 3, dash: true }); if (cut > .9) g.text(s.t, HI, 't', { ...F, dy: -.7 * f, bold: true, size: 1.1, color: C.gold }); }
  // 目盛り：200人を1とみると、20人の所が 0.1 になる
  [1, 2, 3].forEach(i => { g.seg([X0, 20 * i], [X1, 20 * i], { color: '#dde4ee', w: 1.4 }); g.text(X0, 20 * i, rl < .5 ? num(20 * i) : `0.${i}`, { ...F, anchor: 'r', dx: -.35 * f, size: .86, color: rl < .5 ? GREY : C.accent, bold: rl >= .5 }); });
  g.text(X0, HI, rl < .5 ? '(人)' : '相対度数', { ...F, anchor: 'l', dx: -2 * f, dy: -.55 * f, size: .86, color: rl < .5 ? GREY : C.accent, bold: rl >= .5 });
  // ヒストグラム。A校は、同じものを3つ、上へ平行に移して重ねる
  if (faB > 0) M.B.forEach((v, i) => g.rect(i * cw, 0, cw, v, { fill: COL.B, fop: op(.2 * faB), color: COL.B, w: 2.2, op: op(faB) }));
  if (goA > 0) for (let j = cp > 0 ? M.K - 1 : 0; j >= 0; j--) M.A.forEach((v, i) => g.rect(i * cw, j * cp * v, cw, v, { fill: st <= 1 ? '#c9d8f8' : COL.A, fop: op(st <= 1 ? faA : (j ? .12 : .2) * goA), color: COL.A, w: 2, op: op((st <= 1 ? faA : .5) * goA) }));
  // 横軸
  g.seg([X0, 0], [X1, 0], { color: INK, w: 2.4 });
  for (let i = 0; i <= N; i++) { g.seg([i * cw, 0], [i * cw, g.uy(g.Y(0) + 6 * g.u)], { color: INK, w: 1.6 }); g.text(i * cw, 0, num(i * cw), { ...F, dy: 1.02 * f, size: .86 }); }
  g.text(X1, 0, '(分)', { ...F, anchor: 'r', dx: .3 * f, dy: 1.02 * f, size: .86, color: GREY });
  // 度数折れ線
  const poly = (fr, kk, c, w) => { const p = M.line(fr, kk), m = L1 * (p.length - 1), a = Math.floor(m), d = m - a, v = p.slice(0, a + 1); if (L1 <= 0) return; if (d > 0) v.push([mix(p[a][0], p[a + 1][0], d), mix(p[a][1], p[a + 1][1], d)]); g.poly(v, { close: false, color: c, w }); p.slice(1, -1).forEach((z, i) => { if (m >= i + 1 - 1e-9) g.pt(z[0], z[1], { color: c, r: fill > 0 && z[0] < s.t ? 5 + 2.2 * fill : 5 }); }); };
  poly(M.B, 1, COL.B, 4.5); poly(M.A, k, COL.A, 4.5);
  // 山の頂上
  const pk = [[M.A, k, COL.A, 'A校'], [M.B, 1, COL.B, 'B校']].map(([fr, kk, c, t]) => { const i = fr.indexOf(Math.max(...fr)); return { x: (i + .5) * cw, y: fr[i] * kk, c, t }; });
  if (end > 0) pk.forEach(p => g.seg([p.x, p.y], [p.x, p.y * (1 - end)], { color: p.c, w: 3, dash: true }));
  pk.forEach((p, i) => g.text(p.x, p.y, p.t, { ...F, dy: -.95 * f, bold: true, color: p.c }));
  // 帯：横の長さが、全体の人数
  const y = i => g.uy(g.Y(g.y1) + i * (b.h + b.gap)), hh = b.h / g.ky, U = (X1 - X0) / M.NB, band = (x, i, n, c, o = {}) => g.rect(X0 + x * U, y(i) - hh, n * U, hh, { fill: c, fop: .13, color: c, w: 2.2, ...o }), word = (x, i, n, t, c) => g.text(X0 + (x + n / 2) * U, y(i), t, { ...F, dy: b.h / 2, bold: true, size: .92, color: c });
  const one = rl >= .5;
  if (!one) for (let j = cp > 0 ? M.K - 1 : 0; j >= 0; j--) { band(j * cp * M.NA, 0, M.NA, COL.A, { fill: '#e4ecfc', fop: 1 }); } else band(0, 0, M.NB, COL.A);
  band(0, 1, M.NB, COL.B);
  if (fill > 0) [[M.A, M.NB / M.NA, COL.A], [M.B, 1, COL.B]].forEach(([fr, kk, c], i) => { const n = M.under(fr, s.t) * kk; band(0, i, n * fill, c, { fop: .42, color: 'none' }); let x = 0; fr.slice(0, -1).forEach(v => { x += v * kk; if (x <= n * fill + 1e-9) g.seg([X0 + x * U, y(i) - hh], [X0 + x * U, y(i)], { color: c, w: Math.abs(x - n) < 1e-9 ? 4 : 1.8 }); }); });
  if (!one) { word(0, 0, M.NA, `A校 ${M.NA}人`, COL.A); if (cp > .95) for (let j = 1; j < M.K; j++) word(j * M.NA, 0, M.NA, `${M.NA}人`, COL.A); word(0, 1, M.NB, `B校 ${M.NB}人`, COL.B); }
  else ['A', 'B'].forEach((c, i) => fill > 0 ? g.text(X0, y(i), `${c}校`, { ...F, anchor: 'r', dx: -.3 * f, dy: b.h / 2, bold: true, size: .92, color: COL[c] }) : word(0, i, M.NB, `${c}校の全体を1とみる`, COL[c]));
};
const STEPR = s => [
  '2つの学校のヒストグラムを、重ねてかいた図。上の帯の長さは、全体の人数。',
  '長方形の上の辺の真ん中を結び、折れ線にする。B校がどこでも上になるのは、人数が4倍だから。',
  'A校と同じようすの学校を4つ集めて、$200$ 人にする。人数がそろうと、A校が上になる所が出てくる。',
  '4つ集めなくても、<br>$\\text{相対度数}=\\dfrac{\\text{度数}}{\\text{度数の合計}}$ にすれば、どちらも全体が $1$ になる。',
  `$t=${s.t}$ のとき。$t$ 分未満の相対度数を足すと、帯の色のついた部分になる。${s.t === 60 ? 'どちらも全体の $1$。' : 'A校のほうが長い。'}`,
  '山の頂上は、A校が ' + rg(10, 20, '分') + '、B校が ' + rg(30, 40, '分') + '。A校のほうが、通学時間が短い傾向にある。'
];

/* ---------- 文章 ---------- */
const fr = (a, b) => `$\\dfrac{${a}}{${b}}$`, cl = (a, b) => `$${a}$〜$${b}$`, row = (a, tag = 'td') => `<tr>${a.map((c, i) => `<${i ? tag : 'th'}>${c}</${i ? tag : 'th'}>`).join('')}</tr>`, tbl = rows => `<table style="margin:.4em 0">${rows.map(r => row(r)).join('')}</table>`;
MA.define({
  id: 'j1-histogram', subject: 'J1', unit: 'データの活用',
  title: 'ヒストグラムと相対度数',
  lead: 'ボールを階級ごとに積んでヒストグラムをつくり、階級の幅で山の数が変わることを見る。人数のちがう2つの学校は、相対度数の折れ線で比べる。',
  problem: s => s.m === 'width' ? '40人のボール投げの記録を $10$ m ごとに分けると、' + rg(20, 30) + ' がいちばん多い。' + rg(15, 20) + ' より ' + rg(20, 25) + ' の人のほうが多いといえるか。'
    : 'A校50人とB校200人の通学時間のヒストグラム。通学時間が短い傾向にあるのはどちらか。$t$ 分未満の人の割合で比べなさい。',
  vary: s => s.m === 'width' ? '階級の幅を $10$ m、$5$ m、$2$ m' : '$t$（通学時間の区切り）を $10$ 分から $60$ 分まで',
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'width', options: [['width', '階級の幅'], ['two', '2つの学校']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => (s.m === 'width' ? [0, 5200, 1600, 5200, 3600, 3600] : [0, 2600, 3200, 2400, 2400, 1600])[n], steps: s => s.m === 'width' ? STEPW(s) : STEPR(s) },
    { key: 'w', type: 'choice', keep: true, label: '階級の幅', init: 5, options: [[10, '$10$ m'], [5, '$5$ m'], [2, '$2$ m']], when: s => s.m === 'width' && s.st > 4 },
    { key: 't', label: '$t$', name: '通学時間の区切り', min: 10, max: 60, step: 10, init: 20, marks: [10, 20, 30, 40, 50, 60], show: v => `${v}\\text{ 分}`, when: s => s.m === 'two' && s.st > 3 }
  ],
  plots: [
    { ratio: .9, when: is('width'), view: viewW, draw: drawW },
    { ratio: .98, when: is('two'), view: viewR, draw: drawR }
  ],
  readout: s => { const n = Math.ceil(s.st - 1e-6), w = WID(s)[n]; if (s.m !== 'width' || !w || s.st < n) return []; const t = M.top(w); return [['階級の幅', `$${w}$ m`, C.gold], ['いちばん多い階級', `$${t.lo}$ m 以上 $${t.hi}$ m 未満`, C.main]]; },
  table: (s, on) => {
    if (s.m === 'width') return s.st < 3 ? null : { rows: [[15, 20], [20, 25]].map(([a, b]) => [`${cl(a, b)} m`, { calc: 'n' + a, label: '人数', ask: 'を数える', value: `$${M.count(a, b)}$ 人` }]), note: on('n15') && on('n20') ? rg(20, 25) + ' のほうが多いとはいえない。' : '' };
    if (s.st < 3) return null; const a = M.under(M.A, s.t), b = M.under(M.B, s.t), cell = (k, x, n) => ({ calc: k, label: fr(x, n), value: `$${num(x / n, 2)}$` });
    // 学校ごとに1行。横に2つ並べると、右の欄からはみ出す
    return { ...(s.st < 4 ? { title: rg(10, 20, '分') + ' の相対度数', rows: [['A校', cell('a', M.A[1], M.NA)], ['B校', cell('b', M.B[1], M.NB)]] } : { title: `$${s.t}$ 分未満の人の割合`, rows: [['A校', cell('ua', a, M.NA)], ['B校', cell('ub', b, M.NB)]] }),
      note: s.st < 4 || !(on('ua') && on('ub')) ? '' : s.t === 60 ? 'どちらも $1$（全体）になる。' : 'A校のほうが、割合が大きい。' };
  },
  points: [
    '階級の幅を変えると、山の数や、いちばん多い階級が変わって見える。',
    '幅が広すぎると山がかくれ、せますぎるとでこぼこになる。いくつかの幅で比べる。',
    '$\\text{相対度数}=\\dfrac{\\text{度数}}{\\text{度数の合計}}$。人数のちがう集団は、相対度数で比べる。',
    'ある階級までの相対度数を足した値を、<b>累積相対度数</b>という。「〜未満の割合」を表す。'
  ],
  thumb: { st: 5 }, thumbPlot: 0,
  exercises: [
    { level: '基本', q: '80人の睡眠時間を調べると、$7$ 時間以上 $8$ 時間未満の人は28人だった。この階級の相対度数を求めなさい。', hint: '度数を、度数の合計でわる。', a: '$\\dfrac{28}{80}=0.35$' },
    { level: '基本', q: '120人が受けた小テストで、$8$ 点以上の人の相対度数は $0.15$ だった。$8$ 点以上の人は何人か。', hint: '相対度数は、全体を $1$ とみたときの割合。', a: '$120\\times0.15=18$　<br>18人' },
    { level: '標準', q: '反復横とびの記録が $50$ 回以上の人は、1組では40人のうち14人、2組では25人のうち10人だった。$50$ 回以上の人の割合が大きいのは、どちらの組か。', hint: '人数でなく、それぞれの組の中での割合を比べる。', a: '<p>1組：$\\dfrac{14}{40}=0.35$　2組：$\\dfrac{10}{25}=0.40$</p><p>人数は1組のほうが多いが、割合は2組のほうが大きい。答えは2組。</p>' },
    { level: '標準', q: '次の14個の値を、$0$ から始まる階級に分ける。<br>$4,\\ 8,\\ 10,\\ 11,\\ 12,\\ 13,\\ 14,\\ 20,\\ 22,\\ 24,\\ 25,\\ 27,\\ 29,\\ 33$<br>階級の幅を $10$ にしたときと $5$ にしたときで、度数がいちばん大きい階級をそれぞれ答えなさい。', hint: '「$10$ 以上 $20$ 未満」には、$10$ は入り、$20$ は入らない。',
      a: '<p>幅 $10$：度数は順に $2,\\ 5,\\ 6,\\ 1$。いちばん大きいのは $20$ 以上 $30$ 未満。</p><p>幅 $5$：度数は順に $1,\\ 1,\\ 5,\\ 0,\\ 3,\\ 3,\\ 1$。いちばん大きいのは $10$ 以上 $15$ 未満。</p><p>幅を変えると、いちばん多い階級が変わる。</p>' },
    { level: '発展', q: `A校の生徒80人の通学時間の相対度数は、次のようになった。${tbl([['階級（分）', '$0$〜$10$', '$10$〜$20$', '$20$〜$30$', '$30$〜$40$'], ['相対度数', '$0.15$', '$x$', '$0.40$', '$0.20$']])}(1) $x$ の値を求めなさい。<br>(2) 中央値がふくまれる階級を答えなさい。<br>(3) B校では、150人のうち51人が $20$ 分未満だった。$20$ 分未満の人の割合が大きいのは、A校とB校のどちらか。`, hint: '相対度数を全部足すと $1$ になる。(2) は、$20$ 分未満、$30$ 分未満の人数を求める。',
      a: '<p>(1) $1-(0.15+0.40+0.20)=0.25$</p><p>(2) $20$ 分未満は $80\\times0.40=32$（人）、$30$ 分未満は $80\\times0.80=64$（人）。小さい方から40番目と41番目は、どちらも $20$ 分以上 $30$ 分未満の階級に入る。</p><p>(3) A校は $0.15+0.25=0.40$、B校は $\\dfrac{51}{150}=0.34$。割合が大きいのはA校。</p>' }
  ]
});
})();
