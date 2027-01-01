(() => {
const { C, num } = MA, M = MA.math['j2-boxplot'], P = MA.prog;
const INK = '#22304d', GREY = '#5b6780', PALE = '#b8c2d3', DOT = '#8fa3c4', QC = [C.main, C.max, C.min];   // QC：第1・第2・第3四分位数の色
const q = m => s => s.m === m, fade = p => p <= 0 ? null : MA.round(p, 3), F = { fixed: true }, Z = g => g.fs / 18;
/** 「14日」「$27$ 分」などが、数と単位の間で折れないようにする */
const nz = x => x.replace(/(?:[A-C] |[A-C]が)?(?:\$[^$ぁ-龥]*\$|\d+) ?(?:日|分|人|番目|つ)(?:以上|以下|前)?/g, m => `<span style="white-space:nowrap">${m}</span>`);
const QN = ['第1四分位数', '第2四分位数（中央値）', '第3四分位数'];

/* ---------- 問い1：かき方（四分位数の位置から箱ひげ図へ） ---------- */
const YR = 9.1, LH = .8, YB = 4.3, BX = 1.25, AX = .8, YS = 1.85, NAME = ['最小値', '第1四分位数', '中央値', '第3四分位数', '最大値'], PLAIN = '#5f7397', WHITE = '#ffffff';
const ball = (g, x, y, r, c) => g.top.push(`<circle cx="${MA.round(g.X(x), 1)}" cy="${MA.round(g.Y(y), 1)}" r="${MA.round(r, 1)}" fill="${mix(c, WHITE, .86)}" stroke="${c}" stroke-width="${MA.round(2.4 * g.u, 1)}"/>`);
const data = s => M.SETS[s.r], hex = (c, i) => parseInt(c.slice(i, i + 2), 16);
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(hex(a, i) * (1 - t) + hex(b, i) * t).toString(16).padStart(2, '0')).join('');
/** ボールの置き場所。値の位置に置き、重なるときは中央、上、下の順に積む。区切りからはみ出さない。四分位数と同じ値は線の上にのせる */
function settle(a, e, g, r) {
  const to = M.place(a.length), used = [[], [], [], []], k = (r + 4 * g.u) / g.kx, w = 2 * r / g.kx, d = 2 * r / g.ky;
  return a.map((v, i) => {
    const c = to[i]; if (c.line) return [e[c.line], YB + BX + d / 2 + 1.5 * g.u / g.ky];
    const x = MA.clamp(v, e[c.part] + k, e[c.part + 1] - k), rows = used[c.part]; let l = 0;
    while (rows[l] !== undefined && x - rows[l] < w - 1e-9) l++;
    rows[l] = x; return [x, YB + [0, 1, -1][l] * d];
  });
}
function drawMake(g, s) {
  const a = data(s), n = a.length, r = M.summary(a), e = r.five, z = Z(g), st = s.st, h = r.seats.h, gap = 56 / (n - 1), X = i => 3 + gap * i;
  const ser = [r.seats.q1, r.seats.q2, r.seats.q3], at = t => t.reduce((u, i) => u + X(i - 1), 0) / t.length;
  const xr = [X(0), ...ser.map(at), X(n - 1)], col = [INK, ...QC, INK], rad = Math.min(.46 * gap * g.kx, BX * g.ky / 3 - 1, .78 * g.fs), balls = P(st, 5, 0, .15);
  g.seg([0, AX], [62, AX], { color: C.gray, w: 2 });
  for (let v = 0; v <= 60; v += 10) g.seg([v, AX - .1], [v, AX + .1], { color: C.gray, w: 2 }).text(v, AX, v === 60 ? '60分' : num(v), { ...F, dy: 13 * z, dx: v === 60 ? 3 * z : 0, size: .82, color: GREY });
  // 前半と後半（奇数人なら、真ん中の1人はどちらにも入れない）
  const half = P(st, 2, 0, .2) * (1 - P(st, 3, 0, .3));
  if (half > 0) [[0, h - 1, '前半', C.main], [n - h, n - 1, '後半', C.min]].forEach(([i, j, t, c]) => {
    g.rect(X(i) - .46 * gap, YR - .55, X(j) - X(i) + .92 * gap, 1.1, { fill: c, fop: .13 * half, color: 'none' });
    if (half > .5) g.text((X(i) + X(j)) / 2, YR - LH, `${t} ${h}人`, { ...F, dy: 14 * z, color: c, bold: true });
  });
  // 両端から同じ人数ずつ数えて、真ん中をさがす
  const pale = Array(n).fill(0);
  const sweep = (i, j, k, from, to) => {
    const u = P(st, k, from, to), back = P(st, k, to + .1, to + .25), m = Math.ceil((j - i + 1) / 2) - 1, c = u * m; if (u <= 0 || back >= 1) return;
    for (let t = 0; t < m; t++) pale[i + t] = pale[j - t] = MA.clamp(c - t, 0, 1) * (1 - back);
    if (back <= 0) [X(i + c), X(j - c)].forEach(x => g.rect(x - .46 * gap, YR - .5, .92 * gap, 1, { color: C.gold, w: 3 }));
  };
  sweep(0, n - 1, 1, 0, .6); sweep(0, h - 1, 2, .2, .7); sweep(n - h, n - 1, 2, .2, .7);
  // 箱とひげ
  const bx = P(st, 3, .75, 1), wh = P(st, 4, .75, 1), iq = P(st, 7, 0, .5);
  if (bx > 0) g.rect(e[1], YB - BX, e[3] - e[1], 2 * BX, { fill: C.main, fop: .1 * bx * (1 - iq), color: INK, w: 3, op: fade(bx) });
  if (iq > 0) g.rect(e[1], YB - BX, e[3] - e[1], 2 * BX, { fill: C.band, fop: iq, color: INK, w: 3 });
  if (wh > 0) [[1, 0], [3, 4]].forEach(([i, j]) => g.seg([e[i], YB], [e[i] + (e[j] - e[i]) * wh, YB], { color: INK, w: 3 }));
  // 縦線：並びの中に入り、数直線の同じ値の所へ下りる
  const seen = t => t === 1 ? P(st, 1, .65, 1) : P(st, 2, .75, 1);
  [2, 1, 3, 0, 4].forEach(i => {
    const end = i % 4 === 0, inn = end ? P(st, 4, 0, .25) : seen(i - 1), go = end ? P(st, 4, .3, .75) : P(st, 3, .05, .75); if (inn <= 0) return;
    const x = xr[i] + (e[i] - xr[i]) * go, y = YR + (YB - YR) * go, k = LH + (BX - LH) * go, stay = go * (1 - balls);
    if (stay > 0) g.seg([xr[i], YR - LH], [xr[i], YR + LH], { color: mix(col[i], WHITE, .6), w: 2.4, op: fade(stay) });
    g.seg([x, y + k], [x, y + k - 2 * k * inn], { color: col[i], w: end ? 4 : 5.5 });
    // 箱の下では「第3四分位数」を右へよせて、中央値の文字とはなす
    if (inn > .6 && (go < .02 || go > .5)) g.text(x, go < .5 ? y + k : y - k, NAME[i], { ...F, dy: (go < .5 ? -12 : 15) * z, ...(i === 3 && go > .5 ? { anchor: 'l', dx: -.55 * g.fs } : {}), bold: true, size: .9, color: col[i] });
  });
  // 箱の長さ＝四分位範囲
  if (iq > 0) { const k = .2, b = e[1] + (e[3] - e[1]) * iq; [e[1], e[3]].forEach((v, i) => { if (!i || iq === 1) g.seg([v, YS - k], [v, YS + k], { color: C.gold, w: 3.5 }); }); g.seg([e[1], YS], [b, YS], { color: C.gold, w: 5 }); if (iq > .9) g.text(e[3], YS, '四分位範囲', { ...F, anchor: 'l', dx: .5 * g.fs, bold: true, color: C.gold }); }
  // 並んだ値と、ボール
  const pos = settle(a, e, g, rad);
  a.forEach((v, i) => {
    const t = ser.findIndex(c => c.includes(i + 1)), on = t >= 0 && seen(t) > .5, one = on && ser[t].length === 1, u0 = .5 * i / (n - 1), big = P(st, 5, u0, u0 + .15), fall = P(st, 5, u0 + .15, u0 + .5);
    const x = X(i) + (pos[i][0] - X(i)) * Math.min(1, 1.5 * fall), y = YR + (pos[i][1] - YR) * fall * fall, solo = one || big > 0;
    if (solo) ball(g, x, y, one ? rad : Math.max(.1, rad * big), one ? QC[t] : PLAIN);
    g.text(x, y, num(v), { ...F, bold: true, size: 1 - .14 * Math.max(big, one ? 1 : 0), color: mix(on && (one || big < .5) ? QC[t] : INK, WHITE, .72 * pale[i]) });
  });
  // 区切りごとの人数
  if (P(st, 6) > .4) [0, 1, 2, 3].forEach(i => g.text((e[i] + e[i + 1]) / 2, YB + BX, `${M.place(n).filter(c => c.part === i).length}人`, { ...F, dy: -((n % 4 ? 2 * rad : 0) + 16 * z), bold: true, size: 1.05, color: C.accent }));
}

/* ---------- 問い2・3：箱ひげ図を並べる ---------- */
const BH = 1, GA = 1.6, X0 = 10.6, X1 = 47.4, UP = 1.5;   // 箱の半分の高さ、数直線の高さ、横の範囲、箱の中心から点の台まで
/** 点を下から積む。値の位置は動かさない */
const levels = (a, kx, d) => { const last = []; return a.map(v => { const x = v * kx; let k = 0; while (last[k] !== undefined && x - last[k] < d - .01) k++; last[k] = x; return k; }); };
/** 図の文字の大きさ（共通部品と同じ決め方）。左の列の幅に使う */
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const rowsOf = (list, h) => Object.fromEntries(list.map((k, i) => [k, GA + h * (list.length - 1 - i) + 1.7]));
function scale(g, top) {
  for (let v = 15; v <= 45; v += 5) g.seg([v, GA], [v, top], { color: '#e3e9f1', w: 1.3 });
  g.seg([X0, GA], [X1, GA], { color: C.gray, w: 2 });
  for (let v = 15; v <= 45; v += 5) { g.seg([v, GA - .14], [v, GA + .14], { color: C.gray, w: 2 }); if (v % 10 === 0) g.text(v, GA, v === 40 ? '40分' : num(v), { ...F, dy: 13 * Z(g), dx: v === 40 ? .4 * g.fs : 0, size: .85, color: GREY }); }
}
/** blue：4つの区切りのうち、色をつけるもの */
function box(g, e, y, blue = []) {
  [0, 3].forEach(i => g.seg([e[i], y], [e[i + 1], y], blue[i] ? { color: C.main, w: 7 } : { color: INK, w: 3 }));
  [0, 4].forEach(i => g.seg([e[i], y - BH * .55], [e[i], y + BH * .55], { color: INK, w: 3 }));
  [1, 2].forEach(i => g.rect(e[i], y - BH, e[i + 1] - e[i], 2 * BH, { fill: blue[i] ? C.main : '#fff', fop: blue[i] ? .5 : 1, color: INK, w: 3 }));
  g.seg([e[2], y - BH], [e[2], y + BH], { color: INK, w: 5 });
}
/** 点の大きさ：1分の幅をこえず、いちばん高い列が space（縦の目盛り）に入る */
const dotSize = (g, sets, space) => { let d = Math.min(g.kx, 17 * g.u); while (d > 3 && sets.some(a => (1 + Math.max(...levels(a, g.kx, d))) * d > space * g.ky)) d -= .2; return d; };
const dots = (g, a, lv, base, d, space, fall, color) => a.forEach((v, i) => { const f = fall(i); if (f <= 0) return; const r = d / 2 - .5, y1 = g.uy(g.Y(base) - r - 1 - lv[i] * d); g.pt(v, base + space + (y1 - base - space) * f * f, { color: color(v), r: r * Math.min(1, 4 * f) / g.u }); });

const HC = 6.5, RC = rowsOf(['A', 'B', 'C'], HC), TC = GA + 3 * HC;
function drawComp(g, s) {
  const st = s.st, x = s.x, z = Z(g), line = P(st, 1, 0, .7), cut = P(st, 2), sum = P(st, 3, .1, .8), hot = P(st, 4, 0, .5), ex = P(st, 5), space = HC - UP - 1.7;
  if (line > 0) g.rect(X0, GA, Math.max(0, x - X0), TC - GA, { fill: C.band, fop: .5 * P(st, 1, .6, 1), color: 'none' });
  scale(g, TC);
  const E = M.EX[0], d = dotSize(g, Object.values(E), space);
  Object.entries(RC).forEach(([k, y]) => {
    const e = M.FIVE[k], base = y + UP, blue = [0, 1, 2, 3].map(i => sum > i / 4 && M.sure(k, x, i)), n = M.atLeast(k, x), good = hot > .5 && n >= 15, nx = g.x0;
    box(g, e, y, blue);
    // 区切りごとに5日
    if (cut > 0 && ex < .15) [0, 1, 2, 3].forEach(i => { const p = MA.clamp(cut * 4 - i, 0, 1), gap = 2.2 / g.kx, c = blue[i] ? C.main : GREY; if (p <= 0) return; g.seg([e[i] + gap, base + .3], [e[i] + gap + (e[i + 1] - e[i] - 2 * gap) * p, base + .3], { color: c, w: blue[i] ? 6 : 4 }); if (p > .6) g.text((e[i] + e[i + 1]) / 2, base + .3, '5日', { ...F, dy: -13 * z, bold: true, size: .8, color: c }); });
    if (ex > 0) { g.seg([e[0] - .8, base], [e[4] + .8, base], { color: DOT, w: 1.6 }); dots(g, E[k], levels(E[k], g.kx, d), base, d, space, i => P(st, 5, .1 + .45 * i / 20, .5 + .45 * i / 20), v => v <= x ? C.main : DOT); }
    // 左の列：道の名前と日数
    if (good) g.top.push(`<circle cx="${MA.round(g.X(nx) - 2.1 * g.fs, 1)}" cy="${MA.round(g.Y(y + .15), 1)}" r="${MA.round(.88 * g.fs, 1)}" fill="none" stroke="${C.accent}" stroke-width="${MA.round(3 * g.u, 1)}"/>`);
    g.text(nx, y + .15, k, { ...F, dx: -2.1 * g.fs, bold: true, size: 1.2, color: good ? C.accent : INK });
    const t = ex > .5 ? `${M.count(E[k], v => v <= x)}日` : sum > .9 ? n && n < 20 ? `${n}日以上` : `${n}日` : '';
    if (t) g.text(nx, y + .15, t, { ...F, dx: -2.1 * g.fs, dy: -1.55 * g.fs, bold: true, size: .95, color: C.main });
  });
  if (line > 0) { g.seg([x, TC], [x, TC + (GA - TC) * line], { color: C.gold, w: 4 }); g.text(x, TC, 'x', { ...F, dy: -20 - .52 * g.fs, bold: true, size: 1.15, color: C.gold }); }
  if (hot > 0) Object.entries(RC).forEach(([k, y]) => g.seg([M.FIVE[k][3], y - BH - .3], [M.FIVE[k][3], y + BH + .3], { color: QC[2], w: 7, op: fade(hot) })); // x の線と重なっても見えるように、あとでかく
}
const HM = 7.2, RM = rowsOf(['A', 'B'], HM), TM = GA + 2 * HM;
function drawMean(g, s) {
  const st = s.st, t = P(st, 3), m = P(st, 2, 0, .6), space = HM - UP - 1.7 - 1.5, d = dotSize(g, ['A', 'B'].flatMap(k => M.EX.map(e => e[k])), space);
  scale(g, TM - .2);
  Object.entries(RM).forEach(([k, y]) => {
    const e = M.FIVE[k], base = y + UP, a = M.blend(k, t), L = M.EX.map(u => levels(u[k], g.kx, d)), v = M.mean(a), top = base + space + .35;
    box(g, e, y); g.text(g.x0, y, k, { ...F, dx: -1.2 * g.fs, bold: true, size: 1.2, color: INK });
    if (st > 0) { g.seg([e[0] - .8, base], [e[4] + .8, base], { color: DOT, w: 1.6 }); dots(g, a, L[0].map((l, i) => l + (L[1][i] - l) * t), base, d, space, i => P(st, 1, .45 * i / 20, .5 + .5 * i / 20), () => DOT); }
    if (m > 0) { g.seg([v, top], [v, top + (y - BH - top) * m], { color: C.accent, w: 4 }); if (m > .5) g.text(v, top, `平均 ${num(v, 1)}分`, { ...F, dy: -11 * Z(g), bold: true, color: C.accent }); }
  });
}

/* ---------- 文章 ---------- */
const where = r => r.length > 1 ? `${r[0]}番目と${r[1]}番目の間` : `${r[0]}番目`;
const makeSteps = s => {
  const a = data(s), n = a.length, r = M.summary(a), x = r.seats, two = x.q2.length > 1, v = x.q2.map(i => a[i - 1]);
  return [
    `小さい順に $${n}$ 人。同じ人数ずつ4つに分ける位置はどこか。`,
    `両端から同じ人数ずつ数えると、真ん中は${where(x.q2)}。第2四分位数（中央値）は${two ? ` $${v[0]}$ と $${v[1]}$ の平均で` : ''} $${num(r.q2)}$ 分。`,
    `${two ? '前半と後半に分け、' : '真ん中の1人を除いて前半と後半に分け、'}それぞれの真ん中に線を入れる。左が第1四分位数、右が第3四分位数。`,
    '3本の線を、数直線の同じ値の所へ下ろす。第1四分位数から第3四分位数までが箱になる。',
    '最小値と最大値にも線を入れ、箱とひげで結ぶ。箱ひげ図の完成。',
    `1人を1つのボールにして、数直線の同じ値の所へ落とす。${s.r ? '四分位数と同じ値の人は、線の上にのる。' : ''}`,
    `4つの区切りに入るのは、どこも $${M.PER}$ 人。長い区切りは値がまばらで、短い区切りは値が集まっている。`,
    `箱の長さが四分位範囲。$${num(r.q3)}-${num(r.q1)}=${num(r.iqr)}$（分）<br>箱の中に、全体の約半分の人がいる。`
  ];
};
const join = l => l.length ? l.join('と') : 'ない';
const compSteps = s => {
  const g = M.ok(s.x), c = k => M.count(M.EX[0][k], v => v <= s.x);
  return [
    'かかった時間が $x$ 分以下の日は、電車に間に合う。まず、箱ひげ図だけを見て考える。',
    `$x=${s.x}$ の所に線を入れる。線より左（線の上も）なら間に合う。`,
    '$20$ 日を4つに分けるから、どの区切りにも $5$ 日ずつ入る。',
    '右のはしまで線の左に入っている区切りの日は、必ず間に合う。その日数を合わせる。',
    `第3四分位数（緑の線）が $x$ 以下なら、区切り3つ分で $15$ 日以上。$x=${s.x}$ のときは${g.length ? join(g) + '。' : '1つもない。'}`,
    `20日分のデータの例。1つの点が1日。間に合ったのは、A ${c('A')}日、B ${c('B')}日、C ${c('C')}日。`
  ];
};
const av = (e, k) => `$${num(M.mean(M.EX[e][k]), 1)}$ 分`;
const MEAN = [
  'まず、箱ひげ図だけを見る。平均値は、図のどこかに出ているか。',
  '20日分のデータの例1。1つの点が1日。点を4つに分けると、下の箱ひげ図になる。',
  `例1の平均値は、Aが${av(0, 'A')}、Bが${av(0, 'B')}。Bのほうが小さい。`,
  `例2：点が動いても、箱ひげ図は同じ。平均値は、Aが${av(1, 'A')}、Bが${av(1, 'B')}。Aのほうが小さい。`
];
const ON = ['なし', '中央値の1人', '第1・第3の2人', '第1・中央値・第3の3人'];
const tbl = rows => '<table style="margin:.4em 0">' + rows.map(r => `<tr>${r.map((c, i) => `<t${i ? 'd' : 'h'}>${c}</t${i ? 'd' : 'h'}>`).join('')}</tr>`).join('') + '</table>';

MA.define({
  id: 'j2-boxplot', subject: 'J2', unit: 'データの比較',
  title: '四分位数と箱ひげ図',
  lead: '小さい順に並べたデータに四分位数の線を入れ、その線から箱ひげ図をかく。できた箱ひげ図を3つ並べて、データを比べる。',
  problem: s => nz(s.m === 'comp' ? `駅までの道A、B、Cでかかった時間を $20$ 日ずつ調べた。電車の $x$ 分前に家を出て、$15$ 日以上間に合うといえる道を答えなさい。`
    : s.m === 'mean' ? '駅までの道A、Bでかかった時間を $20$ 日ずつ調べた。この箱ひげ図から、平均値が小さいのはどちらか決められるといえるか。'
    : `$${data(s).length}$ 人の1日の読書時間（分）を、小さい順に並べた。四分位数を求めて箱ひげ図をかき、区切りごとの人数を比べなさい。`),
  vary: s => s.m === 'comp' ? '$x$（電車が出る何分前に家を出るか）を $12$ から $46$ まで' : s.m === 'mean' ? 'データ（「次へ」で例1から例2に変わる。箱ひげ図は同じ）' : '人数（$12$ 人から $15$ 人まで）',
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'make', options: [['make', 'かき方'], ['comp', '3つを比べる'], ['mean', '平均値']], onset: () => ({ st: 0 }) },
    { key: 'r', type: 'choice', label: '人数', init: 0, options: M.SETS.map((a, i) => [i, `${a.length}人`]), onset: () => ({ st: 0 }), when: q('make') },
    { key: 'st', type: 'step', init: 0, ms: (i, s) => (s.m === 'make' ? [0, 3200, 3000, 2600, 2600, 5000, 800, 1400] : s.m === 'comp' ? [0, 1400, 2200, 2000, 1200, 3200] : [0, 3000, 1400, 3000])[i], steps: s => (s.m === 'comp' ? compSteps(s) : s.m === 'mean' ? MEAN : makeSteps(s)).map(nz) },
    { key: 'x', label: '$x$', name: 'x', min: 12, max: 46, step: 1, init: 30, marks: [20, 27, 33, 37], when: q('comp') }
  ],
  plots: [
    { ratio: .85, when: q('make'), view: { x: [0, 62], y: [0, 10.7], pad: [6, 16, 6, 12] }, draw: drawMake },
    { ratio: .98, when: q('comp'), view: (s, w, h) => ({ x: [X0, X1], y: [0, TC], pad: [23 + .9 * fsOf(w, h), 10, 4, 4.3 * fsOf(w, h)] }), draw: drawComp, handles: s => s.st >= 1 ? [{ x: s.x, y: TC, name: 'x', move: x => ({ x: Math.round(x) }) }] : [] },
    { ratio: .8, when: q('mean'), view: (s, w, h) => ({ x: [X0, X1], y: [0, TM + .3], pad: [4, 10, 4, 2.3 * fsOf(w, h)] }), draw: drawMean }
  ],
  thumb: { st: 6 }, thumbPlot: 0,
  table: (s, on) => {
    if (s.m === 'mean') { const k2 = s.st > 1.5, k3 = s.st > 2.5, E = k2 ? k3 ? [0, 1] : [0] : []; // 平均値は、図に出た段階で表にも入れる
      return { head: ['道', '中央値', ...(k2 ? E.map(e => `例${e + 1}の平均値`) : ['平均値'])], rows: Object.keys(RM).map(k => [k, `$${M.FIVE[k][2]}$ 分`, ...(k2 ? E.map(e => `<span style="color:${C.accent}">${av(e, k)}</span>`) : ['？'])]), note: k3 ? '箱ひげ図は同じなのに、平均値が小さいほうが入れかわった。' : '' }; }
    if (s.m !== 'comp') return null;
    const D = [10, 15], K = Object.keys(M.FIVE), best = d => K.reduce((u, k) => M.need(k, d) < M.need(u, d) ? k : u);
    return { title: '間に合うといえる $x$ の、いちばん小さい値', head: ['道', '半分（10日）以上', '$\\dfrac34$（15日）以上'], rows: K.map(k => [k, ...D.map(d => ({ calc: k + d, label: '$x$', ask: 'の値を見る', value: `$${M.need(k, d)}$` }))]),
      note: K.every(k => D.every(d => on(k + d))) ? `家をいちばんおそく出られるのは、半分以上なら <b>${best(10)}</b>、$\\dfrac34$ 以上なら <b>${best(15)}</b>。` : '' };
  },
  readout: s => {
    if (s.m !== 'make') return [];
    const a = data(s), r = M.summary(a), f = k => { const v = r.seats[k].map(i => a[i - 1]); return `$${num(r[k])}$ 分${v.length > 1 ? `（$${v[0]}$ と $${v[1]}$ の平均）` : `（${r.seats[k][0]}番目の値）`}`; };
    return [...(s.st >= 2 ? [[QN[0], f('q1'), QC[0]]] : []), ...(s.st >= 1 ? [[QN[1], f('q2'), QC[1]]] : []), ...(s.st >= 2 ? [[QN[2], f('q3'), QC[2]]] : [])];
  },
  cases: s => ({ groups: s.m === 'make' && s.st > 5 ? [{ title: '線の上にのる人', items: M.SETS.map((a, i) => ({ when: `${a.length}人`, then: ON[i], on: i === s.r })) }] : [] }),
  points: [
    '人数が奇数のときは、真ん中の1人を除いて、前半と後半に分ける。',
    '4つの区切りには、長くても短くても、全体の約 $25\\,\\%$ ずつ入る。中央値以下の値は全体の半分以上、第3四分位数以下の値は $\\dfrac34$ 以上ある。',
    '（四分位範囲）＝（第3四分位数）−（第1四分位数）。箱の長さで表される。',
    '箱ひげ図から分かるのは5つの値だけ。平均値は決まらない。'
  ],
  exercises: [
    { level: '基本', q: '次のデータは、11人が30点満点の漢字テストを受けたときの得点である。四分位数と四分位範囲を求めなさい。<br>$14,\\ 9,\\ 21,\\ 17,\\ 6,\\ 25,\\ 12,\\ 19,\\ 30,\\ 11,\\ 16$', hint: 'まず小さい順に並べる。真ん中の1人は、前半にも後半にも入れない。',
      a: '<p>小さい順に $6,\\ 9,\\ 11,\\ 12,\\ 14,\\ 16,\\ 17,\\ 19,\\ 21,\\ 25,\\ 30$</p><p>第2四分位数は6番目の $16$ 点。</p><p>前半 $6,9,11,12,14$ から、第1四分位数は $11$ 点。後半 $17,19,21,25,30$ から、第3四分位数は $21$ 点。</p><p>四分位範囲は $21-11=10$（点）</p>' },
    { level: '基本', q: '次のデータは、8人が30秒間に上体起こしをした回数を、小さい順に並べたものである。箱ひげ図をかくとき、箱の左のはし、箱の中の線、箱の右のはしは、それぞれ何回の所になるか求めなさい。<br>$13,\\ 17,\\ 18,\\ 22,\\ 26,\\ 27,\\ 31,\\ 34$', hint: '8人だから、真ん中は4番目と5番目の間。前半は4人、後半も4人。',
      a: '<p>箱の左のはし（第1四分位数）は $\\dfrac{17+18}{2}=17.5$（回）</p><p>箱の中の線（第2四分位数）は $\\dfrac{22+26}{2}=24$（回）</p><p>箱の右のはし（第3四分位数）は $\\dfrac{27+31}{2}=29$（回）</p>' },
    { level: '標準', q: `次の表は、2つの店P、Qで、$28$ 日間の昼の待ち時間（分）を調べてまとめたものである。${tbl([['', '最小値', '第1四分位数', '中央値', '第3四分位数', '最大値'], ['P店', '$2$', '$5$', '$9$', '$14$', '$25$'], ['Q店', '$4$', '$7$', '$8$', '$10$', '$18$']])}(1) 四分位範囲が大きいのは、どちらの店か。<br>(2) 待ち時間が $10$ 分以下の日が $21$ 日以上あったと必ずいえるのは、どちらの店か。`, hint: '$28$ 日を4つに分けると、1つの区切りに $7$ 日ずつ。$21$ 日は区切り3つ分。',
      a: '<p>(1) P店は $14-5=9$（分）、Q店は $10-7=3$（分）。大きいのは<b>P店</b>。</p><p>(2) 第3四分位数以下の日は、区切り3つ分で $21$ 日以上ある。Q店の第3四分位数は $10$ 分だから、必ずいえるのは<b>Q店</b>。P店の第3四分位数は $14$ 分なので、必ずとはいえない。</p>' },
    { level: '標準', q: '次のデータは、10人の計算テストの得点を、小さい順に並べたものである。中央値が $14$ 点、四分位範囲が $13$ 点のとき、$a$、$b$ の値を求めなさい。<br>$3,\\ 5,\\ 8,\\ 10,\\ a,\\ 16,\\ 17,\\ b,\\ 23,\\ 27$', hint: '10人だから、中央値は5番目と6番目の平均。第1四分位数は3番目、第3四分位数は8番目。',
      a: '<p>中央値は $a$ と $16$ の平均だから $\\dfrac{a+16}{2}=14$。よって $a=12$</p><p>第1四分位数は $8$、第3四分位数は $b$ だから $b-8=13$。よって $b=21$</p><p>どちらも小さい順の並びに合う。</p>' },
    { level: '発展', q: '次のデータは、10人の小テストの得点を、小さい順に並べたものである。<br>$4,\\ 6,\\ 7,\\ 9,\\ 10,\\ 12,\\ 13,\\ 15,\\ 16,\\ 19$<br>この中に、まちがって記録した得点が1つある。正しい得点に直すと、平均値は $0.5$ 点高くなり、中央値は $12$ 点になる。まちがっていた得点と正しい得点を答えなさい。また、直したあとの第1四分位数を求めなさい。', hint: '平均値が $0.5$ 点高くなるから、10人の合計は $5$ 点ふえる。', 
      a: '<p>合計が $5$ 点ふえるから、1つの得点を $5$ 点高くする。</p><p>直したあとの中央値は $12$ 点だから、5番目と6番目の和は $24$。</p><p>$12$ 点以上の人を直すと、5番目は $10$ のままで、6番目は $14$ になるはずだが、そうなる直し方はない。</p><p>$4,\\ 6,\\ 7,\\ 9,\\ 10$ を1つずつ $5$ 点高くして調べると、5番目と6番目の和が $24$ になるのは $7$ を $12$ にしたときだけ。</p><p>まちがっていたのは $7$ 点、正しくは $12$ 点。</p><p>並べ直すと $4,\\ 6,\\ 9,\\ 10,\\ 12,\\ 12,\\ 13,\\ 15,\\ 16,\\ 19$ だから、第1四分位数は3番目の $9$ 点。</p>' }
  ]
});
})();
