(() => {
const { C } = MA, M = MA.math['j1-sign-product'];
const INK = '#22304d', GREY = '#64748b', F = { fixed: true };
const CV = C.main, CT = C.sub, CX = C.max;                                  // 速さ、時間、位置
const N = v => v > 0 ? `+${v}` : `${v}`, B = v => v ? `(${N(v)})` : '0';
const way = v => v < 0 ? '西' : '東', when = t => t ? `${Math.abs(t)}時間${t < 0 ? '前' : '後'}` : 'いま';
const KM = 13.4;                                                            // 道の、O から端まで
const HEAD = 4.13, WORD = -3.72, CALC = -4.3;                               // 見出し、ことばの式、数の式の高さ。時間 t の道は高さ -t

/** 左に時間、まん中に道、右に位置の欄 */
const view = (s, w) => { const f = MA.clamp(Math.max(w / 34, w > 420 ? w / 40 : 0), 15, 24), p = 6, l = 6.05 * f, r = 5.05 * f, k = (w - 2 * p - l - r) / (2 * KM); return { x: [-KM - l / k, KM + r / k], y: [-4.68, 4.44], pad: [p, p, p, p] }; };

/** 歩いている人。足もとの真ん中が (x, y)。d：向き（東 1、西 -1） */
function person(g, x, y, d, color, edge) {
  const H = .64 * g.ky, X = g.X(x), Y = g.Y(y) - 1.2 * g.u, r = v => MA.round(v, 1), sw = .2 * Math.cos(Math.PI * x), P = (a, b) => `${r(X + d * a * H)} ${r(Y - b * H)}`;
  const body = `M${P(-sw, .02)}L${P(0, .42)}L${P(sw, .02)}M${P(0, .42)}L${P(.05, .7)}M${P(-.9 * sw, .44)}L${P(.05, .68)}L${P(.95 * sw + .03, .46)}`, w = .115 * H;
  const one = (c, m) => `<path d="${body}" fill="none" stroke="${c}" stroke-width="${r(w + m)}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${r(X + d * .09 * H)}" cy="${r(Y - .88 * H)}" r="${r(.125 * H + m / 2)}" fill="${c}"/>`;
  g.b.push(one(edge, 3.4 * g.u) + one(color, 0));
}

function draw(g, s) {
  const { v } = s, { n, x, now, lo, hi } = M.scene(s.st, s.t, s.f), d = Math.sign(v), fs = g.fs, rest = Math.abs(now - Math.round(now)) < .02, row = Math.round(now);
  const L = g.ux(g.X(-KM) - 5.5 * fs), TX = g.ux(g.X(-KM) - .8 * fs), PX = g.ux(g.X(KM) + 1.95 * fs), up = .31, seen = k => k >= lo - .02 && k <= hi + .02;
  const ask = n === 3 && x > .8 && s.t === 0;

  // いま見ている時間の帯
  const SX = g.ux(g.X(PX) + 1.2 * fs), strip = (t, o) => g.rect(g.x0, -t - .2, SX - g.x0, .98, o); // 右は「位置」の数まで。1行ごとの変わり方の矢印は帯の外
  strip(now, { fill: '#fdeeb5', fop: .6, color: '#dfb13a', w: 1.6 }); if (ask) strip(-1, { color: '#dfb13a', w: 1.8, dash: true });

  // 道と O
  g.seg([0, 3.78], [0, -3.2], { color: '#9aa8bc', w: 1.6 });
  for (let k = -3; k <= 3; k++) if (seen(k) || (ask && k === -1)) road(g, -k, '#9aa8bc', 1.8);
  road(g, -now, INK, 2.4);

  // 1時間ごとに進む道のりの矢印と、次の時間の位置へおろす線
  const hour = (k, to) => { if (Math.abs(to - k) * Math.abs(v) * g.kx < 6) return; g.arrow([v * k, -k + up], [v * to, -k + up], { color: CV, w: 3.6, head: 4.2 }); };
  const tie = (at, k, y) => { if (-k + up - y > .1) g.seg([v * at, -k + up - .12], [v * at, y], { color: CV, w: 1.8, dash: true, op: .7 }); };
  for (let k = -3; k < 3; k++) if (k === 0 || (k >= lo - .02 && k < hi)) { hour(k, k < 0 || k === 0 ? k + 1 : Math.min(k + 1, hi)); if (hi > k + 1e-6 && (k < 0 || hi > k)) { const e = Math.min(k + 1, hi); tie(e, k, -e + .02); } }
  const back = now < 0 && !rest && now <= lo + 1e-6; if (back) hour(now, now + 1);

  // 位置：O から人の足もとまで
  if (Math.abs(now) > .02) g.seg([0, -now], [v * now, -now], { color: CX, w: 5.5 });
  for (let k = -3; k <= 3; k++) if (seen(k) && Math.abs(k - now) > .02) person(g, v * k, -k, d, '#a9b6c8', '#ffffff');
  person(g, v * now, -now, d, INK, '#fdf3cf'); g.pt(v * now, -now, { color: CX, r: 4.6 });

  // 見出しと、行ごとの文字
  const h = (px, t, o) => g.text(px, HEAD, t, { ...F, size: .84, color: GREY, ...o });
  h(g.ux((g.X(L) + g.X(TX)) / 2 + .4 * fs), '時間', { color: CT, bold: true }); h(-KM, '西（負）', { anchor: 'l', dx: -.1 * fs }); h(KM, '東（正）', { anchor: 'r', dx: .1 * fs }); h(0, 'O', { color: INK, size: .95, bold: true }); h(PX, '位置', { color: CX, bold: true });
  for (let k = -3; k <= 3; k++) { const on = rest && k === row, y = -k + .25;
    g.text(L, y, when(k), { ...F, anchor: 'l', size: .84, color: on ? INK : GREY, bold: on }).text(TX, y, N(k), { ...F, anchor: 'r', size: 1.05, bold: true, color: CT });
    if (seen(k)) g.text(PX, y, N(M.pos(v, k)), { ...F, anchor: 'r', dx: .95 * fs, size: 1.1, bold: true, color: CX }); else if (ask && k === -1) g.text(PX, y, '？', { ...F, size: 1.15, bold: true, color: CX }); }
  if (n === 6) for (let k = 2; k >= -3; k--) { const u = MA.clamp((x - .05 - (2 - k) * .14) / .16, 0, 1); if (u > 0) jump(g, g.X(PX) + 1.5 * fs, k, u, N(-v)); }
  if (rest && (n === 4 ? row === -1 : (n < 2 || n === 3) && row === 0)) g.text(v * (row + 1), up - row, '4 km', { ...F, anchor: d < 0 ? 'r' : 'l', dx: d * .35 * fs, size: .9, bold: true, color: CV });

  // 式
  const c = [-4.5, 0, 4.5].map(k => g.ux(g.w / 2 + k * fs)), m = [-2.3, 2.25].map(k => g.ux(g.w / 2 + k * fs)), put = (X, y, t, color, size) => g.text(X, y, t, { ...F, color, size, bold: true });
  ['速さ', '時間', '位置'].forEach((t, i) => put(c[i], WORD, t, [CV, CT, CX][i], .9)); put(m[0], WORD, '×', INK, 1); put(m[1], WORD, '=', INK, 1);
  const t = ask ? -1 : row; if (n && (ask || rest)) { put(c[0], CALC, B(v), CV, 1.25); put(m[0], CALC, '×', INK, 1.2); put(c[1], CALC, B(t), CT, 1.25); put(m[1], CALC, '=', INK, 1.2); put(c[2], CALC, ask ? '？' : N(M.pos(v, t)), CX, 1.25); }
}
/** 道。4 km ごとに短い印 */
function road(g, y, color, w) { g.seg([-KM, y], [KM, y], { color, w }); const h = 3.4 * g.u / g.ky; for (let k = -12; k <= 12; k += 4) if (k) g.seg([k, y - h], [k, y + h], { color, w }); }
/** 位置の数が、1つ上の行でいくつ変わるか（時間 k+1 の行から k の行へ） */
function jump(g, px, k, u, t) {
  const y0 = g.Y(-k - 1 + .25), y1 = g.Y(-k + .25), b = .5 * g.fs, q = [], m = 14; for (let i = 0; i <= m; i++) { const z = .14 + .72 * u * i / m; q.push([px + b * Math.sin(Math.PI * z), y0 + (y1 - y0) * z]); }
  const e = q.at(-1), a = q.at(-3), A = Math.atan2(e[1] - a[1], e[0] - a[0]), h = 5.5 * g.u, r = v => MA.round(v, 1), w = z => `${r(e[0] - h * Math.cos(A + z))} ${r(e[1] - h * Math.sin(A + z))}`;
  g.b.push(`<path d="M${q.map(p => p.map(r).join(' ')).join('L')}M${w(.55)}L${r(e[0])} ${r(e[1])}L${w(-.55)}" fill="none" stroke="${GREY}" stroke-width="${r(1.8 * g.u)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  if (u > .6) g.text(g.ux(px + b), g.uy((y0 + y1) / 2), t, { ...F, anchor: 'l', dx: .2 * g.fs, size: .84, bold: true, color: GREY });
}

const STEPS = ({ v }) => { const w = way(v), o = way(-v), q = `$${N(v)}$`; return [
  `東を正の数とするので、${w}へ時速 $4$ km は ${q}。<br>$3$ 時間後は $+3$、$3$ 時間前は $-3$ と表す。`,
  `$1$ 時間たつと、${w}へ $4$ km 進む。$1$ 時間後の位置は ${q}。`,
  `$2$ 時間後、$3$ 時間後も、$1$ 時間ごとに $4$ km ずつ${w}へ進む。`,
  `いまにもどる。では、$1$ 時間前はどこにいたか。<br>${w}へ $4$ km 歩くと、ちょうど O に着く所を考える。`,
  `O から${o}へ $4$ km の所。<br>そこから${w}へ $4$ km 歩いて、いま O に着いた。`,
  `$2$ 時間前、$3$ 時間前は、さらに $4$ km ずつ${o}にいた。`,
  `$1$ つ上の行へうつるごとに、時間は $1$ へり、位置は $4$ ${v < 0 ? 'ふえる' : 'へる'}。<br>いまより前でも、同じきまりが続いている。`
]; };

MA.define({
  id: 'j1-sign-product', subject: 'J1', unit: '正の数・負の数',
  title: '負の数×負の数が正になるわけ',
  lead: '西へ歩く人が、いまより前にはどこにいたか。時間をもどして位置を調べ、負の数×負の数が正の数になるわけを考える。',
  problem: ({ v }) => `${way(v)}へ時速 $4$ km で歩く人が、いま O にいる。東と、いまより後を正の数とし、$3$ 時間後と $3$ 時間前の位置を 速さ×時間 で求めなさい。`,
  vary: '時間を、$-3$（$3$ 時間前）から $+3$（$3$ 時間後）まで',
  params: [
    { key: 'st', type: 'step', init: 0, ms: n => [0, 2000, 3400, 3000, 2600, 3800, 3000][n], steps: STEPS },
    { key: 'v', type: 'choice', pick: true, label: '歩く向き', init: -4, options: [[-4, '西へ'], [4, '東へ']], onset: () => ({ t: 0 }) },
    { key: 't', label: '時間', name: '時間', min: -3, max: 3, step: 1, init: 0, marks: [[-3, '3時間前'], [0, 'いま'], [3, '3時間後']], show: N }
  ],
  // 段階が変わったら、時間もその段階で見る時間にする（n：いまの段階、f：動きはじめの時間）
  normalize: s => { const n = Math.ceil(s.st - 1e-6); if (+s.n === n) return { n }; const first = s.n === undefined; return { n, f: s.n === n - 1 ? s.t : undefined, t: first && s.t ? s.t : M.STOP[n] }; },
  plots: [{ ratio: 1, view, draw, handles: s => [{ x: s.v * s.t, y: -s.t + .3, name: '時間を上下に動かす', move: (x, y) => ({ t: MA.clamp(Math.round(.3 - y), -3, 3) }) }] }],
  readout: ({ v, t }) => [[`${when(t)}の位置`, t ? `O から${way(v * t)}へ $${Math.abs(M.pos(v, t))}$ km` : 'O', CX]],
  cases: ({ st, v, t }) => { if (st < 6) return { groups: [] }; const a = v < 0 ? '負の数' : '正の数'; return { groups: [{ title: `速さ $${N(v)}$ に時間をかけると`, items: [[`${a}×正の数（いまより後）`, v < 0 ? '負の数' : '正の数'], [`${a}×$0$（いま）`, '$0$'], [`${a}×負の数（いまより前）`, v < 0 ? '正の数' : '負の数']].map(([when, then], i) => ({ when, then, on: M.zone(t) === i })) }] }; },
  thumb: { st: 5, t: -3, n: 5 },
  points: [
    '西へ時速 $4$ km は $-4$、$3$ 時間前は $-3$ と表す。$3$ 時間前は、東へ $12$ km の所にいた。<br>$(-4)\\times(-3)=+12$',
    '<b>符号が同じ $2$ つの数の積は正の数。</b><br>$(+4)\\times(+3)=+12$　$(-4)\\times(-3)=+12$',
    '<b>符号がちがう $2$ つの数の積は負の数。</b><br>$(-4)\\times(+3)=-12$　$(+4)\\times(-3)=-12$'
  ],
  exercises: [
    { level: '基本', q: '次の計算をしなさい。<br>(1) $(-6)\\times(-3)$　(2) $(-5)\\times(+4)$<br>(3) $(+7)\\times(-2)$　(4) $(-8)\\times 0$', hint: '先に符号を決める。符号が同じなら正の数、ちがえば負の数。',
      a: '(1) $(-6)\\times(-3)=+18$<br>(2) $(-5)\\times(+4)=-20$<br>(3) $(+7)\\times(-2)=-14$<br>(4) $(-8)\\times 0=0$' },
    { level: '基本', q: '水そうの水面が、$1$ 時間に $2$ cm ずつ下がっている。いまの水面の高さを $0$ cm とし、それより高い方と、いまより後の時間を正の数で表す。$5$ 時間前の水面の高さを、かけ算の式で求めなさい。', hint: '$1$ 時間の変化は $-2$ cm、$5$ 時間前は $-5$ 時間。',
      a: '$(-2)\\times(-5)=+10$　よって、$+10$ cm。<br>下がり続けているので、$5$ 時間前は、いまより $10$ cm 高い。' },
    { level: '標準', q: 'まっすぐな道を西へ時速 $4$ km で歩く人が、いま地点 O にいる。この人が O から東へ $8$ km の所にいたのは、いつか。$(-4)\\times\\square=+8$ の $\\square$ にあてはまる数を求めて答えなさい。', hint: '積が正の数なので、$\\square$ は $-4$ と同じ符号。',
      a: '$(-4)\\times(-2)=+8$ なので、$\\square=-2$。<br>よって、$2$ 時間前。', show: { v: -4, st: 5, t: -2, n: 5 } },
    { level: '標準', q: '$(-3)\\times(+2)=-6$、$(-3)\\times(+1)=-3$、$(-3)\\times 0=0$ と、かける数を $1$ ずつへらしていく。このきまりが続くとして、$(-3)\\times(-2)$ の答えを求め、そのわけを説明しなさい。', hint: '答えは、$-6$、$-3$、$0$ といくつずつ変わっているか。',
      a: 'かける数が $1$ へるごとに、答えは $3$ ずつふえる。<br>$0$ の次は $(-3)\\times(-1)=+3$、その次は $(-3)\\times(-2)=+6$。' },
    { level: '発展', q: 'まっすぐな道を、兄は西へ時速 $5$ km、弟は東へ時速 $3$ km で歩き続けている。$2$ 人は、いま同じ地点ですれちがった。$2$ 時間前、兄は弟より東と西のどちらへ何 km の所にいたか。東を正の数として、式を書いて答えなさい。', hint: '$2$ 人の $2$ 時間前の位置を、それぞれ求める。兄の位置から弟の位置をひく。',
      a: '兄の位置は $(-5)\\times(-2)=+10$<br>弟の位置は $(+3)\\times(-2)=-6$<br>$(+10)-(-6)=+16$　よって、東へ $16$ km の所。' }
  ]
});
})();
