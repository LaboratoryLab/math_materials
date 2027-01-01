(() => {
const { C, num, prog } = MA, M = MA.math['j2-speed-graph'], { D, V1, V2, END, RUN, LAST, limit } = M;
const YO = C.main, AN = C.min, GAP = C.max, WIDE = C.sub, ROAD = '#e6ebf2', EDGE = '#a9b6c8';   // 弟／兄／2人の間の道のり／時間の差
/** 「毎分 $90$ m」などが途中で折れないようにする */
const nz = x => x.replace(/(?:毎分 )?\$\d+\$ ?(?:m|分間|分後|分|人)/g, m => `<span style="white-space:nowrap">${m}</span>`);
const F = { fixed: true }, N = s => Math.ceil((s.st || 0) - 1e-6), ch = s => s.k === 'ch', A = s => ch(s) ? s.a : s.b, TMAX = 25;

const LANE = .96, DISC = .76, HALF = 1.86;   // 道の中の2人の横の位置、人の印の半径、道のはばの半分（文字の大きさが1）

/* ---------- 図：左に立てた道、右にグラフ。高さ（家からの道のり）の目盛りは共通 ---------- */
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), PAD = 6, LEFT = 6.5, RIGHT = .8, TOP = 2.9, BOT = 2.7;
const view = (s, w, h) => { const f = fsOf(w, h), kx = (w - 2 * PAD - (LEFT + RIGHT) * f) / TMAX, ky = (h - 2 * PAD - (TOP + BOT) * f) / D; return { x: [-LEFT * f / kx, TMAX + RIGHT * f / kx], y: [-BOT * f / ky, D + TOP * f / ky], pad: [PAD, PAD, PAD, PAD] }; };
/** 道の置き方。家の位置と向き。段階1で、形を変えずに、回して立てる（横長の画面では、先に全体を縮めてグラフの高さに合わせる）。at(d, 横のずれ) → 画面の px */
const roadOf = (g, s) => {
  const f = g.fs, big = Math.max(1, .7 * g.w / (D * g.ky)), z = g.ky * (big + (1 - big) * prog(s.st, 1, .03, .25)), u = prog(s.st, 1, big > 1.05 ? .25 : .05, .65), L = D * z, th = Math.PI / 2 * u, c = Math.cos(th), n = Math.sin(th), x0 = (g.w - L) / 2, y0 = g.h * .45, bx = x0 + (PAD + (HALF + .1) * f - x0) * u, by = y0 + (g.Y(0) - y0) * u;
  return { u, z, at: (d, o = 0) => [bx + d * z * c + o * f * n, by - d * z * n + o * f * c] };
};
const draw = (g, s) => {
  const k = s.k, n = N(s), a = A(s), x = s.x, f = g.fs, u = s.st < n ? s.st - n + 1 : 1, P = ([px, py]) => [g.ux(px), g.uy(py)], R = roadOf(g, s), at = (d, o) => P(R.at(d, o)), y1 = M.pos1(x), y2 = M.pos2(k, a, x), c = M.cross(k, a), dx = v => v * f / g.kx, dy = v => v * f / g.ky;
  const put = (X, Y, t, ox, oy, o = {}) => g.text(X, Y, t, { ...F, dx: ox * f, dy: oy * f, ...o });
  const go1 = x < END + 1e-9, go2 = x <= a + RUN + 1e-9, gr = n > 1 ? 1 : n === 1 ? prog(s.st, 1, .65, 1) : 0;

  /* 道 */
  const ex = 1.05 * f / R.z; g.poly([at(-ex, -HALF), at(D + ex, -HALF), at(D + ex, HALF), at(-ex, HALF)], { color: EDGE, w: 1.6, fill: ROAD, fop: 1 });
  for (const d of [0, D]) g.seg(at(d, -HALF), at(d, HALF), { color: C.gray, w: 1.8 });
  { const q = .55 + .55 * (1 - R.u), h = R.at(-ex - (q + .25) * f / R.z), e = R.at(D + ex + (q + .25) * f / R.z); g.text(...P(h), '家', { ...F, bold: true }); g.text(...P(e), '駅', { ...F, bold: true }); }
  if (n < 1) scene(g, s, at, { y1, y2, a, go1, k });

  /* 軸 */
  if (gr > 0) {
    const o = { color: C.ink, w: 1.8, head: 6, op: gr }; g.seg([g.ux(R.at(0, HALF)[0]), D], [TMAX, D], { color: C.light, w: 1.6, op: gr }); g.seg([g.ux(R.at(0, HALF)[0]), 0], [0, 0], { color: C.light, w: 1.6, op: gr });
    g.arrow([0, 0], [TMAX + dx(.6), 0], o); g.arrow([0, 0], [0, D + dy(2.5)], o);
    if (gr > .5) { put(TMAX + dx(.6), 0, 'x（分）', 0, 2.05, { anchor: 'r', size: .9 }); put(0, D + dy(2.3), 'y（ｍ）', .6, 0, { anchor: 'l', size: .9 }); put(0, 0, 'O', -.6, .75, { size: .9 }); put(0, D, `${D}`, -.4, -.62, { anchor: 'r', size: .86 }); }
  }
  /** 横軸の目盛りの数字。近いときは左右に少しはなす */
  const ticks = (vs, o = {}) => { const v = vs.filter((z, i) => z > .2 && vs.indexOf(z) === i).sort((p, q) => p - q), m = 1.35 * f / g.kx; let q = [...v]; if (v.length === 2 && v[1] - v[0] < m) { const e = (v[0] + v[1]) / 2; q = [e - m / 2, e + m / 2]; } v.forEach((z, i) => { g.seg([z, -dy(.22)], [z, dy(.22)], { color: C.ink, w: 1.8 }); put(q[i], 0, num(z), 0, .88, { size: .9, ...o }); }); };

  if (n >= 2) {
    /* 時刻 x の道：グラフの中では縦の帯 */
    if (x > dx(.4)) g.rect(x - dx(.34), 0, dx(.68), D, { color: 'none', fill: ROAD, fop: 1 });
    /* 横の差を見る場所 */
    const p = s.p, q = M.pass(a, p), lo = Math.min(...q);
    if (n === 6 && ch(s)) { const o = u < 1 ? prog(s.st, 6, 0, .15) : 1; g.seg([g.ux(R.at(0, -HALF)[0]), p], [TMAX, p], { color: WIDE, w: 2, dash: true, op: o }); }
    /* 2人の線 */
    const to1 = n > 2 || u === 1 ? END : u < .15 ? 0 : x, to2 = n > 3 || n === 3 && u === 1 ? a + RUN : n === 3 && u >= .15 ? M.tau(a, u) : 0, L2 = (e, t, o) => { const pts = e > .05 ? [[0, M.pos2(k, 99, 0)]] : [[t, M.pos2(k, t, t)]]; if (e > .05) pts.push([Math.min(t, e), M.pos2(k, 99, 0)]); if (t > e) pts.push([t, M.pos2(k, e, t)]); g.poly(pts, { close: false, color: AN, w: 5, ...o }); };
    if (to1 > 0) g.seg([0, 0], [to1, V1 * to1], { color: YO, w: 5 });
    if (to2 > 0) L2(a, to2);
    if (n === 2) for (let t = 0; t <= to1 + 1e-9; t += 2) g.pt(t, V1 * t, { color: YO, r: 4.2 });
    if (n === 3) for (let t = a; t <= to2 + 1e-9; t += 1) g.pt(t, M.pos2(k, a, t), { color: AN, r: 4.2 });
    const late = ch(s) && a > limit, nm = (X, t, side, color) => put(X, D, t, .4 * side, -.92, { anchor: side < 0 ? 'r' : 'l', color, bold: true });
    if (n > 2 || u === 1) nm(END, '弟', late ? -1 : 1, YO);
    if (n > 3 || n === 3 && u === 1) ch(s) ? nm(a + RUN, '兄', late ? 1 : -1, AN) : nm(a, '兄', 1, AN);
    /* 道の上の人とグラフの点をつなぐ線 */
    const tie = (o, y, color) => g.seg(at(y, o + DISC), [x, y], { color, w: 1.8, dash: true });
    if (go1 && !(n === 6 && ch(s))) tie(-LANE, y1, YO); if (n >= 3 && go2 && !(n === 6 && ch(s))) tie(LANE, y2, AN);
    /* 縦の差：道の上の長さを、そのまま右へ移す */
    if (n === 4 || n === 5) {
      const on = n === 5 ? 1 : prog(s.st, 4, .32, .46), m = n === 5 ? 1 : prog(s.st, 4, .5, .9), rx = g.ux(R.at(0)[0]), o = { color: GAP, w: 7.5 };
      if (on > 0 && Math.abs(y1 - y2) > 2) { g.seg([rx, y1], [rx, y1 + (y2 - y1) * on], o); if (m > 0) g.seg([rx + (x - rx) * m, y1], [rx + (x - rx) * m, y2], o); }
      if (n === 4 && m === 1) gapName(g, s, y1, y2, a, c);
    }
    /* 交点：同じ時刻に同じ場所 */
    if (n === 5 && c && prog(s.st, 5, .7, .9) > .3) {
      g.seg([c.x, 0], [c.x, c.y], { color: GAP, w: 2, dash: true }); put(0, c.y, num(c.y), -.4, c.y > D - 1 ? -.62 : -.68, { anchor: 'r', size: .9, color: GAP, bold: true });
      const e = R.at(c.y); g.param(t => P([e[0] + 2.02 * f * Math.cos(t), e[1] + 1.16 * f * Math.sin(t)]), { from: 0, to: 2 * Math.PI, color: GAP, w: 3.4 });
      if (Math.abs(x - c.x) < .01) g.pt(c.x, c.y, { color: GAP, r: 10, open: true });
    }
    /* 和：弟の進んだ分と兄の進んだ分で、道がちょうどうまる */
    if (n === 6 && !ch(s)) {
      const e = prog(s.st, 6, 0, .4), m = prog(s.st, 6, .48, .9), rx = g.ux(R.at(0)[0]); for (const X of m > 0 ? [rx, rx + (x - rx) * m] : [rx]) { g.seg([X, D], [X, D - (D - y2) * e], { color: AN, w: 8 }); g.seg([X, 0], [X, y1 * e], { color: YO, w: 8 }); }
      if (m === 1) { put(x, y1 * .36, num(y1), -.6, 0, { anchor: 'r', color: YO, bold: true }); put(x, D, num(D - y2), .6, .85, { anchor: 'l', color: AN, bold: true }); }
    }
    /* 横の差 */
    if (n === 6 && ch(s)) {
      const e = u === 1 ? Math.max(...q) : u < .3 ? lo : Math.max(lo, x), done = e > Math.max(...q) - .02;
      if (u >= .28) { g.seg([q[0], 0], [q[0], p], { color: YO, w: 2, dash: true, op: e >= q[0] - .02 ? 1 : 0 }); g.seg([q[1], 0], [q[1], p], { color: AN, w: 2, dash: true, op: e >= q[1] - .02 ? 1 : 0 }); if (e - lo > .05) g.seg([lo, p], [e, p], { color: WIDE, w: 7.5 }); }
      if (done && u >= .28) { ticks(q, { bold: true }); if (Math.abs(q[0] - q[1]) > .5) { const o = { color: WIDE, bold: true }; // ふつうは右はしのすぐ下。右にあきがなければ、線の下の中ほどか、いちばん上の段
        if (e + dx(3.9) <= TMAX + 1) put(e, p, '横の差', .5, p * g.ky < 1.2 * f ? -.8 : .75, { ...o, anchor: 'l' }); else if (e - lo > dx(3.9)) put((lo + e) / 2, p, '横の差', -.25, .8, o); else put(e, D, '横の差', .6, -2, { ...o, anchor: 'r' }); } }
    }
    /* 追いつける境目：兄の線を平行移動する */
    if (n === 7) { const m = prog(s.st, 7, .3, .9), e = a + (limit - a) * m; if (m > 0) { g.seg([e, 0], [e + RUN, D], { color: AN, w: 3, dash: true }); g.seg([0, 0], [e, 0], { color: AN, w: 3, dash: true }); } if (prog(s.st, 7, .15, .3) > .3) g.pt(END, D, { color: C.gold, r: 10, open: true }); if (m === 1) ticks([limit, END], { bold: true, color: C.gold }); }
    if (n >= 3 && n <= 5 || n === 6 && !ch(s)) ticks(c && (n === 5 && prog(s.st, 5, .7, .9) > .3 || n === 6) ? [a, c.x] : [a]);
    /* グラフの上の2人 */
    if (go1) g.pt(x, y1, { color: YO, r: n === 6 && ch(s) ? 5.5 : 7.5 }); if (n >= 3 && go2) g.pt(x, y2, { color: AN, r: n === 6 && ch(s) ? 5.5 : 7.5 });
  }
  /* 道の上の2人 */
  const man = (d, o, t, color) => { const z = at(d, o); g.pt(z[0], z[1], { color, r: DISC * f / g.u, open: true }); g.text(z[0], z[1], t, { ...F, size: .88, color, bold: true }); };
  man(y1, -LANE, '弟', YO); man(y2, LANE, '兄', n === 2 ? '#a9b6c8' : AN);
};
/** 「縦の差」の文字。線と線の間の、あいている側に置く。入らないほど差が小さいときは出さない */
const gapName = (g, s, y1, y2, a, c) => {
  const x = s.x, f = g.fs, px = Math.abs(y1 - y2) * g.ky, left = x * g.kx > 3.9 * f, o = { ...F, color: GAP, bold: true }, at = (y, d, e) => g.text(x, y, '縦の差', { ...o, anchor: d < 0 ? 'r' : 'l', dx: .62 * d * f, dy: e * f });
  if (ch(s)) { if (px < .8 * f) return; const low = Math.min(y1, y2); if (low * g.ky > 1.6 * f) at(low, 1, .8); else if (left) at(Math.max(y1, y2), -1, -.8); return; }
  if (px < 1.7 * f) return; if (x > c.x) at((y1 + y2) / 2, 1, 0); else if (left) at((y1 + y2) / 2, -1, 0); else at(Math.max(y1, 1.6 * f / g.ky), 1, .8);
};
/** 段階0：横にのびた道と、進む向き・速さ */
const scene = (g, s, at, { y1, y2, a, go1, k }) => {
  const f = g.fs, L = 3, one = (d, v, o, t, color, e) => { const w = d + v * L; g.arrow(at(d, o), at(w, o), { color, w: 4, head: 4.5 }); const m = at((d + w) / 2, o + e); g.text(MA.clamp(m[0], g.ux(3.2 * f), g.ux(g.w - 3.2 * f)), m[1], t, { ...F, color, bold: true }); };
  if (go1 && y1 + V1 * L <= D + 60) one(y1, V1, -2.5, `毎分 ${V1} ｍ`, YO, -1.05);
  const v = k === 'ch' ? V2 : -V2; if (s.x <= a + RUN - L) one(y2, v, 2.5, `毎分 ${V2} ｍ`, AN, 1.15);
  const o = 5.8, p = at(0, o), q = at(D, o); g.seg(at(0, 2.1), at(0, o + .5), { color: C.light, w: 1.6 }); g.seg(at(D, 2.1), at(D, o + .5), { color: C.light, w: 1.6 });
  const m = at(D / 2, o), h = 2.6 * f / g.kx; g.arrow([m[0] - h, m[1]], p, { color: C.gray, w: 2, head: 6 }); g.arrow([m[0] + h, m[1]], q, { color: C.gray, w: 2, head: 6 }); g.text(m[0], m[1], `${D} ｍ`, F);
};

/* ---------- 文 ---------- */
const STEPS = s => { const a = A(s), c = M.cross(s.k, a), [t1, t2] = M.pass(a, s.p), d = num(Math.abs(t1 - t2)), hi = '家からの道のり $y$ m を高さで表すために、道を立てる。<br>横には、弟が出てからの時間 $x$ 分をとる。', yo = `弟は $1$ 分に $${V1}$ m ずつ進む。<br>時刻ごとの高さを右へとっていくと、直線になる。$y=${V1}x$`;
  return ch(s) ? [
    `兄が出るとき、弟は $${V1 * a}$ m 先にいる。$1$ 分に進む道のりは兄の方が長い。いつ、どこで追いつくか。`, hi, yo,
    `兄は $${a}$ 分待ってから、$1$ 分に $${V2}$ m ずつ進む。<br>進んだ時間は $(x-${a})$ 分なので、$y=${V2}(x-${a})$`,
    '道の上の $2$ 人の間の道のりを、そのまま右へ移す。<br>グラフの<b>縦の差</b>は、その時刻の $2$ 人の間の道のり。',
    c ? `縦の差が $0$ になる<b>交点</b>では、同じ時刻に同じ場所にいる。ここで追いつく。<br>${`$${V1}x=${V2}(x-${a})$`} から $x=${num(c.x)}$` : `弟が駅に着いたとき、兄はまだ $${num(D - M.pos2(s.k, a, END))}$ m うしろにいる。$2$ つの線は交わらず、追いつけない。`,
    `家から $${s.p}$ m の所を、弟は $${num(t1)}$ 分後、兄は $${num(t2)}$ 分後に通る。<br><b>横の差</b>は、同じ場所を通る時間の差で、$${d}$ 分。`,
    `弟が駅に着くのは $${END}$ 分後。兄は駅まで $${RUN}$ 分かかる。<br>${a === limit ? '' : `兄の線を${a < limit ? '右' : '左'}へずらすと、`}$${limit}$ 分後に出れば、同時に駅に着く。`
  ] : [
    `兄が駅を出るとき、弟は家から $${V1 * a}$ m の所にいる。$2$ 人は向かい合って進む。いつ、どこで出会うか。`, hi, yo,
    `兄は駅から家へ進むので、$y$ は $${D}$ から $1$ 分に $${V2}$ ずつへる。<br>$y=${D}-${V2}(x-${a})$`,
    '道の上の $2$ 人の間の道のりを、そのまま右へ移す。<br>グラフの<b>縦の差</b>は、その時刻の $2$ 人の間の道のり。',
    `縦の差が $0$ になる<b>交点</b>では、同じ時刻に同じ場所にいる。ここで出会う。<br>${`$${V1}x=${D}-${V2}(x-${a})$`} から $x=${num(c.x)}$`,
    `出会うまでに $2$ 人が進んだ道のりの和は、家から駅までの道のり。<br>$${V1}x+${V2}(x-${a})=${D}$ からも $x=${num(c.x)}$`
  ]; };

MA.define({
  id: 'j2-speed-graph', subject: 'J2', unit: '一次関数の利用',
  title: '追いつく・出会うとグラフ',
  lead: '道を立ててグラフの縦軸にする。道の上の2人とグラフの2つの点を同じ時刻で動かし、交点・縦の差・横の差の意味を読み取る。',
  problem: s => ch(s) ? `弟が家から $${D}$ m 先の駅へ毎分 $${V1}$ m で歩く。$${A(s)}$ 分後に兄が家から毎分 $${V2}$ m で追う。駅までに追いつくか。それは弟が出て何分後か。` : `弟が家から $${D}$ m 先の駅へ毎分 $${V1}$ m で歩く。$${A(s)}$ 分後に兄が駅から家へ毎分 $${V2}$ m で走る。出会うのは、弟が出て何分後か。`,
  vary: s => `兄が出るまでの時間（$2$〜$14$ 分）${N(s) < 6 || N(s) === 7 ? 'と、いまの時刻 $x$（弟が出てから $x$ 分後）' : ch(s) ? 'と、時間の差を見る場所（家から $0$〜$1200$ m）' : ''}`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '場面', init: 'ch', options: [['ch', '追いかける'], ['me', '向かい合う']] },
    { key: 'st', type: 'step', init: 0, ms: n => [0, 2600, 4200, 4200, 3200, 2600, 3200, 3600][n], steps: STEPS },
    { key: 'a', label: '兄が出るまでの時間（分）', name: '兄が出るまでの時間', min: 2, max: 14, step: 1, init: 6, marks: [2, 6, 10, 14], when: ch },
    { key: 'b', label: '兄が出るまでの時間（分）', name: '兄が出るまでの時間', min: 2, max: 14, step: 3, init: 2, marks: [2, 5, 8, 11, 14], when: s => !ch(s) },
    { key: 'x', label: 'いまの時刻 $x$（分後）', name: 'いまの時刻', min: 0, max: END, step: .5, init: 6, marks: [0, 5, 10, 15, 20], when: s => N(s) !== 6 },
    { key: 'p', label: '場所（家から何 m か）', name: '場所', min: 0, max: D, step: 120, init: 240, marks: [0, 240, 720, D], when: s => ch(s) && N(s) === 6 }
  ],
  /** 段階が変わったら、時刻 x をその段階で見る時刻に合わせる。兄の出発や場所を動かしたときも合わせる（追いかける場面の最後の段階では、x はそのまま）。at は直前の [段階, 場面, 兄の出発, 場所, x] */
  normalize: s => {
    const n = N(s), a = A(s), { k, p, at } = s, S = M.stop(k, n, a, p), put = x => ({ x, at: [s.st, k, a, p, x] });
    if (s.st < n) return put(M.track(k, n, s.st - n + 1, a, p));
    if (n === 6) return put(S);
    if (!at) return put(s.x === 6 ? S : s.x);
    if (at[1] !== k) return put(S);
    if (at[0] !== s.st) return put(Math.abs(at[4] - s.x) < .26 ? S : s.x);
    return put((at[2] !== a || at[3] !== p) && n < LAST[k] ? S : s.x);
  },
  plots: [{ ratio: .98, view, draw, handles: s => { const n = N(s); if (n < 2) return []; if (n === 6) return ch(s) ? [{ x: M.pass(s.a, s.p)[0], y: s.p, name: '場所', move: (x, y) => ({ p: MA.clamp(Math.round(y / 120) * 120, 0, D) }) }] : []; return [{ x: s.x, y: M.pos1(s.x), name: 'いまの時刻', move: x => ({ x: MA.clamp(Math.round(x * 2) / 2, 0, END) }) }]; } }],
  readout: s => {
    const n = N(s), a = A(s), k = s.k, x = s.x, c = M.cross(k, a), y1 = M.pos1(x), y2 = M.pos2(k, a, x), X = num(x, 1);
    if (n < 2) return [];
    if (n === 6 && ch(s)) { const [p, q] = M.pass(a, s.p); return [['弟が通る時刻', `$${num(p)}$ 分後`, YO], ['兄が通る時刻', `$${num(q)}$ 分後`, AN], ['時間の差', `$${num(Math.abs(p - q))}$ 分`, WIDE]]; }
    if (n === 6) return [['弟が進んだ道のり', `$${V1}\\times${X}=${num(y1)}$ m`, YO], ['兄が進んだ道のり', `$${V2}\\times(${X}-${a})=${num(D - y2)}$ m`, AN], ['道のりの和', `$${num(y1)}+${num(D - y2)}=${D}$ m`]];
    if (n === 7) return c ? [['追いつく時刻', `弟が出てから $${num(c.x)}$ 分後`, GAP], ['追いつく場所', `家から $${num(c.y)}$ m`, GAP]] : [['追いつく時刻', 'なし（弟が先に駅に着く）', GAP]];
    const go = x > a, r = [['弟の位置（家から）', `$${V1}\\times${X}=${num(y1)}$ m`, YO]];
    if (n > 2) r.push(['兄の位置（家から）', !go ? `$${num(y2)}$ m（出る前）` : x >= a + RUN ? `$${num(y2)}$ m（着いた）` : `$${ch(s) ? '' : `${D}-`}${V2}\\times(${X}-${a})=${num(y2)}$ m`, AN]);
    if (n > 3) r.push(['2人の間の道のり', `$${num(Math.abs(y1 - y2))}$ m`, GAP]); return r;
  },
  cases: s => N(s) < 7 ? { groups: [] } : { groups: [{ title: '兄が出るのは、弟が出てから', items: [[`$${limit}$ 分後より前`, '駅に着く前に追いつく', s.a < limit], [`$${limit}$ 分後`, 'ちょうど駅で追いつく', s.a === limit], [`$${limit}$ 分後よりあと`, '駅までに追いつけない', s.a > limit]].map(([when, then, on]) => ({ when, then, on })) }] },
  points: [
    '<b>交点</b>は、同じ時刻に同じ場所にいる所。追いつく・出会う時刻と場所がわかる。',
    '<b>縦の差</b>は、その時刻の $2$ 人の間の道のり。<b>横の差</b>は、同じ場所を通る時間の差。',
    '家から遠ざかると右上がり、家へ近づくと右下がり。傾きの大きさは速さを表す。',
    '追いつくとき：進んだ道のりが等しい。<br>向かい合って出会うとき：進んだ道のりの和が全体の道のり。'
  ],
  thumb: { st: 5 }, thumbPlot: 0,
  exercises: [
    { level: '基本', q: '妹が家を出て、毎分 $50$ m で公園へ歩く。妹が出てから $x$ 分後の、家からの道のりを $y$ m とする。姉は妹の $6$ 分後に家を出て、同じ道を毎分 $80$ m で追いかける。<br>(1) 妹と姉について、$y$ を $x$ の式で表しなさい。<br>(2) 姉が追いつくのは、妹が出てから何分後か。', hint: '姉が歩いた時間は $(x-6)$ 分。交点では $2$ つの式の $y$ が等しい。',
      a: '<p>(1) 妹：$y=50x$<br>姉：$y=80(x-6)=80x-480$</p><p>(2) $50x=80x-480$ から $x=16$　$16$ 分後（家から $800$ m の所）</p>' },
    { level: '基本', q: 'A さんは P 町から Q 町へ、B さんは Q 町から P 町へ、同じ道を歩く。出発してから $x$ 分後の、P 町からの道のりを $y$ m とすると、A さんは ${y=70x}$、B さんは ${y=1800-50x}$ と表される。<br>(1) 出発して $10$ 分後の、$2$ 人の間の道のりを求めなさい。<br>(2) $2$ 人が出会うのは何分後か。', hint: '(1) は $x=10$ のときの縦の差。(2) は交点。',
      a: '<p>(1) $x=10$ のとき、$70\\times10=700$、$1800-50\\times10=1300$<br>$1300-700=600$　$600$ m</p><p>(2) $70x=1800-50x$ から $120x=1800$、$x=15$　$15$ 分後</p>' },
    { level: '標準', q: '家から図書館まで $1800$ m の道を、兄は毎分 $90$ m、弟は毎分 $60$ m で歩く。$2$ 人は同時に家を出た。<br>(1) 家から $900$ m の所にある橋を、兄が通ってから弟が通るまでに何分かかるか。<br>(2) 兄が図書館に着いたとき、弟は図書館まであと何 m の所にいるか。', hint: '(1) は $y=900$ での横の差、(2) は兄が着いた時刻での縦の差。',
      a: '<p>(1) 兄は $\\dfrac{900}{90}=10$ 分後、弟は $\\dfrac{900}{60}=15$ 分後に通る。$15-10=5$　$5$ 分</p><p>(2) 兄が着くのは $\\dfrac{1800}{90}=20$ 分後。弟は $60\\times20=1200$ m 進んでいる。$1800-1200=600$　あと $600$ m</p>' },
    { level: '標準', q: '弟が家を出て、$1500$ m 先の学校へ毎分 $60$ m で歩く。弟の忘れ物に気づいた母が、あとから自転車で毎分 $150$ m で追いかける。弟が学校に着くまでに追いつくには、母は弟が出てから何分後までに家を出ればよいか。', hint: '弟が学校に着く時刻に、母もちょうど学校に着く場合を考える。',
      a: '<p>弟が学校に着くのは $\\dfrac{1500}{60}=25$ 分後。</p><p>母が学校まで行くのにかかる時間は $\\dfrac{1500}{150}=10$ 分。</p><p>$25-10=15$　$15$ 分後まで</p>' },
    { level: '発展', q: '姉は家から $1200$ m はなれた店まで毎分 $80$ m で歩き、店で $5$ 分間買い物をして、同じ道を同じ速さで家へもどった。妹は、姉が家を出てから $14$ 分後に家を出て、毎分 $40$ m で店へ向かった。姉が家を出てから $x$ 分後に $2$ 人が出会うとして、$x$ を求めなさい。また、出会うのは家から何 m の所か。', hint: '姉のグラフは、右上がり → 横軸に平行 → 右下がり。店を出る時刻を先に求める。',
      a: '<p>姉が店に着くのは $\\dfrac{1200}{80}=15$ 分後、店を出るのは $20$ 分後。</p><p>帰りの姉：$y=1200-80(x-20)=-80x+2800$<br>妹：$y=40(x-14)=40x-560$</p><p>$-80x+2800=40x-560$ から $x=28$。$20\\leqq x\\leqq35$ に入る。</p><p>$y=40\\times14=560$　$x=28$、家から $560$ m の所</p>' }
  ].map(e => ({ ...e, q: nz(e.q) }))
});
})();
