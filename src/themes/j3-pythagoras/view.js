(() => {
const { C, num, prog: P } = MA, M = MA.math['j3-pythagoras'];
const COL = { a: C.main, b: C.min, c: C.max }, TRI = '#d5dce6', INK = C.ink, GREY = '#475569', HOLE = C.gold, PALE = '#b3bdcc', CX = C.sub, GAP = .22;   // a², b², c² の色は、どの説明でも同じ
const F = { fixed: true, anchor: 'm', bold: true }, LAW = '$a^2+b^2=c^2$', mix = (p, q, u) => p + (q - p) * u, mid = (p, q, k = .5) => M.lerp(p, q, k);

/* ---------- 共通の部品 ---------- */
/** 図の文字の大きさ（px）。view の中で余白を決めるときに使う */
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
/** 範囲 box=[左,右,下,上] を、余白 m=[左,右,上,下]（文字の大きさの何倍か）を残して、枠いっぱいに入れる。to と u があれば、そこへなめらかに移る */
const fit = (w, h, from, to = from, u = 0) => { const box = M.lerp(from.box, to.box, u), f = fsOf(w, h), m = M.lerp(from.m, to.m, u).map(v => v * f), k = Math.min((w - m[0] - m[1]) / (box[1] - box[0]), (h - m[2] - m[3]) / (box[3] - box[2])), p = 6; return { x: [box[0] - (m[0] - p) / k, box[1] + (m[1] - p) / k], y: [box[2] - (m[3] - p) / k, box[3] + (m[2] - p) / k], equal: true, pad: [p, p, p, p] }; };
/** 面：白い地に、うすい色。op：こさ */
const face = (g, q, c, o = {}) => { const op = o.op ?? 1; return op > 0 ? g.poly(q, { fill: '#fff', fop: op * (o.back ?? 1), color: 'none' }).poly(q, { fill: c, fop: (o.fop ?? .3) * op, color: o.line || c, w: o.w ?? 3, op, ...(o.line === 'none' ? { color: 'none' } : {}) }) : g; };
const tri = (g, p, o = {}) => face(g, p, TRI, { fop: 1, line: INK, w: o.hot ? 4 : 2.8, ...o });
const sq = (g, q, k, o = {}) => g.text(...M.ctr(q), `${k}^{2}`, { ...F, size: 1.35, color: COL[k], ...o });
/** 辺の文字。いつも from と反対の側 */
const side = (g, p, q, t, from, o = {}) => g.side(p, q, t, { from, bold: true, size: 1.1, color: COL[t] || INK, gap: 5, ...o });
const square = (g, v, p, q) => g.angle(v, p, q, { right: true, color: INK, r: 20, w: 2.2 });
/** ○ と × の角の印。○ は中まで白くぬる。細い角では、印を弧から少しはなす */
const mark = (g, v, p, q, k, r = 20) => {
  const un = t => { const l = Math.hypot(t[0] - v[0], t[1] - v[1]); return [(t[0] - v[0]) / l, (t[1] - v[1]) / l]; }, e = un(p), f = un(q), m = [e[0] + f[0], e[1] + f[1]], l = Math.hypot(m[0], m[1]), half = Math.sqrt(1 - l * l / 4), d = Math.max(r * g.u + .85 * g.fs, .62 * g.fs / half) / g.kx / l, c = k === '○' ? CX : C.accent, x = v[0] + m[0] * d, y = v[1] + m[1] * d, z = .34 * g.fs / g.kx;
  g.angle(v, p, q, { r, w: 2.6, color: c });
  if (k === '○') g.pt(x, y, { open: true, r: .38 * g.fs / g.u, color: c }); else g.seg([x - z, y - z], [x + z, y + z], { color: c, w: 3 }).seg([x - z, y + z], [x + z, y - z], { color: c, w: 3 });
};
/** 式の文字の幅（字の大きさを1とする） */
const tw = t => [...t.replace(/\\frac\{.\}\{.\}/g, 'F').replace(/\^\{(.)\}/g, 'S')].reduce((u, c) => u + (c === 'F' ? .76 : c === 'S' ? .36 : /[0-9a-z]/.test(c) ? .52 : /[():]/.test(c) ? .34 : .62), 0);
/** i 番目の文字の前の間。＋・−・＝・：の両どなりだけあける */
const sp = (k, i) => !i ? 0 : [k[i - 1], k[i]].some(([t]) => /^[-+=:]$/.test(t)) ? .22 : .04;
/** 色分けした式。k：[[文字, 色], ...]。x を左の端にしてかく */
const words = (g, x, y, k, f) => k.forEach(([t, c], i) => { const w = tw(t) * f; x += sp(k, i) * f; g.text(g.ux(x + w / 2), g.uy(y), t, { ...F, size: f / g.fs, color: c || INK }); x += w; });
const wide = (k, f) => k.reduce((u, [t], i) => u + tw(t) + sp(k, i), 0) * f;
/** ＝ の位置 x をそろえた式の1行 */
const row = (g, x, y, L, R, f) => { if (L.length) words(g, x - .55 * f - wide(L, f), y, L, f); words(g, x - .31 * f, y, [['=']], f); words(g, x + .55 * f, y, R, f); };
const a2 = ['a^{2}', COL.a], b2 = ['b^{2}', COL.b], c2 = ['c^{2}', COL.c], PL = ['+'], MI = ['-'], ab2 = ['2ab', GREY], four = ['4×\\frac{1}{2}ab', GREY];

/* ---------- 説明ごとの、段階の文と図 ---------- */
const WAYS = {
  /* ① 並べかえ：同じ正方形から同じ三角形4つをのぞいた残りを、くらべる */
  move: {
    name: '並べかえ', ms: [0, 4800, 900, 5600, 4400, 8000],
    steps: () => [
      '直角三角形の3つの辺の上に、正方形をかく。面積は $a^2,\\ b^2,\\ c^2$',
      '同じ直角三角形をあと3つ、$c^2$ の残りの3つの辺につける。',
      '○と×の角の和は $90^\\circ$ だから、○と×と直角で $180^\\circ$。外側は1辺が $a+b$ の正方形になる。',
      '三角形を3つ、平行移動する。三角形は重ならないので、残りの面積は $c^2$ のまま、2つの正方形に分かれる。',
      '残りの1辺は $a$ と $b$。もとの $a^2$ と $b^2$ を移すと、ぴったりはまる。',
      `右は、三角形をもとにもどしたもの。同じ正方形から同じ三角形4つをのぞいた残りだから、${LAW}`],
    view: (v, st, w, h) => { const r = M.make(v.a); return fit(w, h, { box: [-r.b, r.s, -r.a, r.s], m: [.7, 1.75, 1.75, .7] }, { box: [0, r.s * (2 + GAP), 0, r.s], m: [1, 1, 1, w > h * 1.3 ? 3 : 4.1] }, P(st, 5, 0, .3)); },
    draw(g, { a }, st, n) {
      const r = M.make(a), { b } = r, S = r.s, still = st === n, f = g.fs, at = (p, x) => M.move(p, [x, 0]), o = [a * .3, b * .3];
      const end = P(st, 5, .05, .3), back = MA.clamp((st - 4.34) / .6, 0, 1), fly = { a: P(st, 4, 0, .45), b: P(st, 4, .5, .95) }, u = M.turn(3 * MA.clamp(st - 2, 0, 1)), T = M.slide(r, u);
      if (end) { const x = S * (1 + GAP) * end, w = M.turn(3 * (1 - back)); face(g, at(r.big, x), COL.c, { line: 'none' }); M.slide(r, w).forEach((p, k) => tri(g, at(p, x), { hot: w[k] > 0 && w[k] < 1 })); g.poly(at(r.big, x), { color: INK, w: 4 }); }   // 同じものを右に写し、三角形をもとの並べ方にもどす
      const out = 1 - P(st, 5, 0, .15); for (const [k, q] of [['a', r.a2], ['b', r.b2]]) if (!fly[k]) face(g, q, COL[k]); else if (out) g.poly(q, { color: COL[k], w: 2, dash: true, op: out });   // 移したあとは破線のわくが残る
      if (n < 3) face(g, r.c2, COL.c); else face(g, r.big, COL.c, { line: 'none' });
      if (n < 2) { const v = P(st, 1) * 3, k = Math.min(2, Math.floor(v)), e = v - k; tri(g, T[0]); for (let i = 1; i <= (v === 3 ? 3 : v ? k : 0); i++) tri(g, r.T[i]); if (v > 0 && v < 3) tri(g, M.carry(r.T[k], r.T[k + 1], e * e * (3 - 2 * e)), { hot: true }); g.poly(r.T[0], { color: INK, w: 4.4 }); }
      else { const hot = k => u[k] > 0 && u[k] < 1; if (n === 3) [1, 2, 3].filter(hot).forEach(k => g.poly(r.T[k], { color: C.gray, w: 1.8, dash: true })); [0, 1, 2, 3].filter(k => !hot(k)).forEach(k => tri(g, T[k])); [1, 2, 3].filter(hot).forEach(k => tri(g, T[k], { hot: true })); g.poly(r.big, { color: INK, w: n === 2 ? 2.8 + 2.2 * P(st, 2) : 4 }); }
      for (const [k, q, v] of [['a', r.a2, r.up], ['b', r.b2, r.right]]) { const p = M.move(q, v, fly[k]), on = fly[k] < 1; if (fly[k]) face(g, p, COL[k], { back: on ? .72 : 1, line: on ? COL[k] : INK, w: on ? 3.6 : 2.8 }); sq(g, p, k, { dy: k === 'a' ? f * .3 * (1 - fly.a) : 0 }); }
      if (n >= 4) g.poly(r.big, { color: INK, w: 4 });
      if (n < 5) { side(g, [0, 0], [a, 0], 'a', o); side(g, [0, 0], [0, b], 'b', o); }
      if (n < 3) { g.angle([0, 0], [a, 0], [0, b], { right: true, color: INK, r: 20 }); side(g, [a, 0], [0, b], 'c', o); sq(g, r.c2, 'c'); }
      if (n >= 2 && n < 5 && (still || n > 2)) { side(g, [a, 0], [S, 0], 'b', [S / 2, 1]); side(g, [0, b], [0, S], 'a', [1, S / 2]); }
      if (n === 2 && still) { const [p, q, , l] = r.c2; mark(g, l, [0, 0], p, '○'); mark(g, p, [S, 0], q, '○'); mark(g, p, [0, 0], l, '×'); square(g, p, l, q); }
      if (n === 3 && still || n === 4) { side(g, [0, S], [a, S], 'a', [S / 2, S / 2]); side(g, [S, 0], [S, b], 'b', [S / 2, S / 2]); }
      if (n === 5 && still) { const x = S * (1 + GAP), z = g.w > g.h * 1.3 ? 1.7 : 2.1, d = f * z * .95, e = { ...F, size: z, dy: d }; sq(g, at(r.c2, x), 'c'); g.text(S / 2, 0, 'a^{2}', { ...e, color: COL.a, dx: -d }).text(S / 2, 0, '+', e).text(S / 2, 0, 'b^{2}', { ...e, color: COL.b, dx: d }).text(S * (1 + GAP / 2), 0, '=', e).text(x + S / 2, 0, 'c^{2}', { ...e, color: COL.c }); }
    }
  },

  /* ② 式で計算：大きな正方形の面積を2通りに表す */
  calc: {
    name: '式で計算', ms: [0, 1400, 1400, 3000, 4200, 2600],
    steps: () => [
      '1辺が $a+b$ の正方形の4つのすみに、同じ直角三角形を置く。まん中に、4つの辺が $c$ の四角形ができる。',
      '○と×の角の和は $90^\\circ$。だから、まん中の四角形の角は $180^\\circ-90^\\circ=90^\\circ$。1辺が $c$ の正方形になる。',
      '大きな正方形の面積を、2通りに表す。まず、1辺が $a+b$ の正方形とみると、$(a+b)^2$',
      '次に、中の図形の合計とみる。1辺が $c$ の正方形と、直角三角形が4つ。同じ面積だから、＝ でつなぐ。',
      '$(a+b)^2$ を展開すると $a^2+2ab+b^2$。右辺の三角形4つも $4\\times\\dfrac12ab=2ab$',
      `両辺から、同じ $2ab$ をひく。残りは<br>${LAW}`],
    size: fs => 1.35 * fs, x0: s => -s * (1 + GAP),
    view(v, st, w, h) { const r = M.make(v.a), f = this.size(1); return fit(w, h, { box: [0, r.s, 0, r.s], m: [1.75, 1.75, .7, 1.8 + 2.1 * f] }, { box: [this.x0(r.s), r.s, 0, r.s], m: [1, 1, .7, 1.8 + 5.3 * f] }, P(st, 4, 0, .45)); },
    draw(g, { a }, st, n) {
      const r = M.make(a), { b, s } = r, H = M.holes(r), f = this.size(g.fs), up = P(st, 1, .5, .9), all = n < 3 ? P(st, 2, .1, .6) : 1, sq0 = n < 3 ? 0 : P(st, 3, .05, .25), t4 = [0, 1, 2, 3].map(k => n < 3 ? 0 : P(st, 3, .4 + .12 * k, .52 + .12 * k)), gone = P(st, 5, .1, .6), o = [s / 2, s / 2];
      const bottom = x => { side(g, [x, 0], [x + a, 0], 'a', [x, s]); side(g, [x + a, 0], [x + s, 0], 'b', [x, s]); };
      if (n >= 4) { const x = mix(0, this.x0(s), P(st, 4, .05, .5)), q = P(st, 4, .55, .9), on = p => M.move(p, [x, 0]); { // 展開の図。同じ正方形を、うしろから左へ写す
        g.poly(on(r.big), { fill: C.band, fop: .75 * (1 - q), color: INK, w: gone ? 2 : 4, dash: gone > .5 }); H.ab.forEach((p, k) => { const c = on(p); g.poly(c, { color: INK, w: 2, dash: gone > 0, op: q }); tri(g, c, { op: q * (1 - gone), w: 2.8 }); if (q === 1 && !gone) g.text(...M.ctr(c), 'ab', { ...F, color: GREY, size: 1.15 }); });
        for (const k of ['a', 'b']) { face(g, on(H[k]), COL[k], { op: q }); if (q === 1) sq(g, on(H[k]), k); } if (q === 1) bottom(x); } }
      g.poly(r.big, { fill: '#fff', fop: 1, color: 'none' });
      if (n >= 2 && t4[3] < 1) g.poly(r.big, { fill: C.band, fop: .75 * all, color: 'none' });   // ひとまとまりの正方形とみる
      if (n < 2) { face(g, r.c2, COL.c, { op: up }); r.T.forEach(p => tri(g, p)); } else { if (n === 2) { r.T.forEach(p => tri(g, p, { op: 1 - all })); face(g, r.c2, COL.c, { op: 1 - all }); } else face(g, r.c2, COL.c, { op: sq0 }); r.T.forEach((p, k) => { g.poly(p, { color: n === 2 ? C.gray : INK, w: n === 2 ? 1.6 : 2, dash: gone > 0 }); if (t4[k]) tri(g, p, { op: t4[k] * (1 - gone), w: 2.8 }); }); }
      if (n < 2) g.poly(r.c2, { color: INK, w: 2.8 }); if (gone) g.poly(r.c2, { color: COL.c, w: 3.4 });
      g.poly(r.big, { color: INK, w: gone ? 2 : 4, dash: gone > .5 });
      bottom(0); if (n < 4) { side(g, [0, 0], [0, b], 'b', o); side(g, [0, b], [0, s], 'a', o); }
      if (n < 1 || n === 1 && st < 1) r.T.forEach(p => side(g, p[1], p[2], 'c', M.ctr(p))); if (n === 1 && st === 1) { const [p, q, , l] = r.c2; mark(g, p, [0, 0], l, '×'); mark(g, p, [s, 0], q, '○'); mark(g, l, [0, 0], p, '○'); square(g, p, l, q); square(g, [0, 0], [a, 0], [0, b]); }
      if (up === 1 && n !== 2 && (n < 3 || sq0 === 1)) sq(g, r.c2, 'c');
      const y1 = g.h - mix(2.1, 5.3, P(st, 4, 0, .45)) * f + .85 * f, x = g.w / 2 + .25 * f, L1 = [['('], ['a', COL.a], PL, ['b', COL.b], [')^{2}']], R1 = [...(sq0 === 1 ? [c2] : []), ...(t4[3] === 1 ? [PL, four] : [])];
      if (all === 1 && n >= 2) R1.length ? row(g, x, y1, L1, R1, f) : words(g, x - .55 * f - wide(L1, f), y1, L1, f);
      if (n >= 4 && P(st, 4, .55, .9) === 1) row(g, x, y1 + 1.95 * f, [a2, PL, ab2, PL, b2], [c2, PL, ab2], f); if (gone === 1) row(g, x, y1 + 3.6 * f, [a2, PL, b2], [c2], f);
    }
  },

  /* ③ 内側に並べる：1辺 c の正方形の内側に三角形4つ。まん中にすきま */
  inner: {
    name: '内側に並べる', ms: [0, 4600, 1600, 3000, 3000],
    steps: ({ a, b }) => { const d = a < b ? 'b-a' : 'a-b', eq = a === b; return [
      '1辺が $c$ の正方形をかき、直角三角形を、斜辺を合わせて内側に置く。',
      '同じ直角三角形を、あと3つ置く。○と×の角の和は $90^\\circ$ なので、正方形のすみにぴったり入る。',
      eq ? '$a=b$ のときは、となりの三角形と辺の長さがそろうので、まん中にすきまはできない。' : `まん中のすきまは、4つの角がどれも $90^\\circ$ で、辺は長い方から短い方をひいた $${d}$。1辺が $${d}$ の正方形。`,
      eq ? '1辺が $c$ の正方形の面積 $c^2$ は、三角形4つの面積の合計。' : '1辺が $c$ の正方形の面積 $c^2$ は、三角形4つと、まん中の正方形の面積の合計。',
      eq ? `$a=b$ だから、$ab$ は $a^2$ とも $b^2$ とも等しい。よって<br>${LAW}` : `$(${d})^2$ を展開すると、$+2ab$ と $-2ab$ で $0$ になる。よって<br>${LAW}`]; },
    size: fs => 1.25 * fs, wideBox: (w, h) => w > 1.4 * h,
    view(v, st, w, h) { const { c } = M.inner(v.a), f = this.size(1), side = this.wideBox(w, h); return fit(w, h, { box: [0, c, 0, c], m: [1, 1, 1, 2] }, { box: [0, c, 0, c], m: side ? [1, 12.5 * f, 1, 2] : [1, 1, .7, 1.9 + 5.3 * f] }, P(st, 3, 0, .3)); },
    draw(g, { a, b }, st, n) {
      const r = M.inner(a), { c, T } = r, eq = a === b, d = a < b ? 'b-a' : 'a-b', [s1, s2] = a < b ? ['a', 'b'] : ['b', 'a'], go = P(st, 1, 0, .92) * 3, k = Math.min(2, Math.floor(go)), e = go - k, count = n < 1 ? 0 : go === 3 || n > 1 ? 3 : k, seen = P(st, 2, .4, .8), t4 = [0, 1, 2, 3].map(i => n < 3 ? 1 : P(st, 3, .35 + .1 * i, .45 + .1 * i)), h0 = n < 3 ? seen : P(st, 3, .8, .9), all = n === 3 && t4[3] < 1;
      face(g, r.sq, COL.c, { w: 4 });
      if (n >= 2 && !eq) face(g, r.hole, C.band, { op: h0, fop: .8, line: INK, w: 2.8 });
      T.forEach((p, i) => { if (i > count) return; if (all) g.poly(p, { color: INK, w: 1.6 }); if (t4[i]) tri(g, p, { op: t4[i] }); }); if (n === 1 && go < 3 && go > 0) tri(g, M.around(r, k, e * e * (3 - 2 * e)), { hot: true });
      g.poly(r.sq, { color: COL.c, w: 4.4 }); side(g, [0, 0], [c, 0], 'c', [c / 2, c]);
      const legs = () => { side(g, T[0][0], T[0][1], 'a', [0, c]); side(g, T[0][0], T[0][2], 'b', [c, c]); };   // 2辺の文字は、下の三角形の内側
      if (n < 2) { legs(); square(g, ...T[0]); }
      if (n === 1 && st === 1) { mark(g, [c, 0], [0, 0], T[0][0], '○'); mark(g, [c, 0], T[0][0], [c, c], '×'); }
      if (n === 2 && seen === 1) { const [p, q] = r.long, m = r.cutAt; r.hole.forEach((v, i) => { if (!eq && (i % 2 === 0 || Math.abs(a - b) * g.kx > 2.6 * g.fs)) square(g, v, r.hole[(i + 1) % 4], r.hole[(i + 3) % 4]); });
        if (eq) { g.seg(T[0][1], T[0][0], { color: COL.a, w: 6 }).seg(T[0][2], T[0][0], { color: COL.b, w: 6 }); legs(); }
        else { g.seg(p, m, { color: COL[s1], w: 6 }).seg(m, q, { color: HOLE, w: 6 }); side(g, p, m, s1, M.ctr(T[0])); side(g, p, q, s2, r.hole[2]); if (Math.abs(a - b) * g.kx > 2.6 * g.fs) side(g, m, q, d, M.ctr(T[0]), { color: HOLE }); } }
      const f = this.size(g.fs), wb = this.wideBox(g.w, g.h), y1 = wb ? g.h / 2 - 1.7 * f : g.h - 4.45 * f, D2 = [['('], [s2, COL[s2]], MI, [s1, COL[s1]], [')^{2}']].map(([t, q], i) => [t, q || (i === 2 ? INK : HOLE)]), R2 = eq ? [ab2] : [ab2, PL, s2 === 'b' ? b2 : a2, MI, ab2, PL, s1 === 'a' ? a2 : b2], x = (wb ? g.w - 6.25 * f : g.w / 2) - (wide(R2.length > 1 ? R2 : [four], f) - wide([c2], f)) / 2;
      if (n >= 3 && P(st, 3, .2, .3) === 1) { const R1 = [...(t4[3] === 1 && n > 2 ? [four] : []), ...(!eq && h0 === 1 ? [PL, ...D2] : [])]; R1.length ? row(g, x, y1, [c2], R1, f) : words(g, x - .55 * f - wide([c2], f), y1, [c2], f); }
      if (n >= 4) { const yy = y1 + 1.95 * f; if (P(st, 4, .1, .25) === 1) row(g, x, yy, [], !eq && P(st, 4, .5, .6) === 1 ? R2.map((q, i) => [0, 3, 4].includes(i) ? [q[0], PALE] : q) : R2, f);   // 打ち消し合う 2ab と −2ab は、うすくする
        if (P(st, 4, .8, .9) === 1) row(g, x, yy + 1.65 * f, [], [a2, PL, b2], f); }
    }
  },

  /* ④ 切って移す：a² と b² を横に並べ、三角形2つを切って回す */
  cut: {
    name: '切って移す', ms: [0, 2000, 3600, 5200, 1600],
    steps: () => [
      '直角三角形の2辺の上の正方形 $b^2$ と $a^2$ を、横に並べる。面積は合わせて $a^2+b^2$',
      '下の辺の長さは $b+a$。左から $a$ の所に点をとると、右の残りは $b$。この点から、2本の線をひく。',
      'どちらの三角形も、2辺が $a,\\ b$ で、間の角が直角。もとの三角形と合同だから、線の長さはどちらも $c$',
      '2つの三角形を切りはなし、それぞれ●を中心に $90^\\circ$ 回す。切って回すだけなので、面積の合計は変わらない。',
      `辺は4つとも $c$。●の角は、線が $90^\\circ$ 回ってできたので $90^\\circ$。1辺が $c$ の正方形になったから、${LAW}`],
    view: (v, st, w, h) => fit(w, h, { box: M.cut(v.a).box, m: [1.75, 1.75, 1, 1.9] }),
    draw(g, { a, b }, st, n) {
      const r = M.cut(a), { P: p0, L, R, T } = r, s = r.s, pt = P(st, 1, .1, .25), ln = P(st, 1, .4, .9), fade = 1 - P(st, 3, 0, .12), cp = [P(st, 2, .05, .4), P(st, 2, .5, .85)], u = [P(st, 3, .14, .5), P(st, 3, .58, .94)], turned = T.map((t, k) => M.turnAt(t, r.pivot[k], r.ang[k] * u[k])), tag = (t, o) => { side(g, t[0], t[1], 'a', M.ctr(t)); side(g, t[0], t[2], 'b', M.ctr(t)); side(g, t[1], t[2], 'c', M.ctr(t), o); };
      if (n < 3) { face(g, r.b2, COL.b); face(g, r.a2, COL.a); } else { g.poly([L, [0, 0], [s, 0], R], { close: false, color: C.gray, w: 2, dash: true }); for (const k of ['b', 'a']) face(g, r.keep[k], COL[k], { line: 'none' }); }
      if (fade && n < 4) { tri(g, r.orig, { op: fade }); if (fade === 1) { tag(r.orig); square(g, ...r.orig); } }
      if (n < 3) { side(g, [0, 0], L, 'b', r.top); side(g, [s, 0], R, 'a', r.top); if (pt === 1) { side(g, [0, 0], p0, 'a', r.top); side(g, p0, [s, 0], 'b', r.top); } }
      const put = (k, q) => { const o = r.pivot[k]; r.parts[k].forEach(([c, p]) => face(g, M.turnAt(p, o, r.ang[k] * q), COL[c], { line: 'none', back: q > 0 && q < 1 ? .8 : 1 })); g.poly(turned[k], { color: INK, w: q > 0 && q < 1 ? 4 : 2.8, op: n === 4 ? 1 - .8 * P(st, 4, 0, .5) : 1 }); };
      if (n >= 3) { [0, 1].forEach(k => { if (u[k] > 0) g.poly(T[k], { color: C.gray, w: 1.6, dash: true }); }); const order = u[0] > 0 && u[0] < 1 ? [1, 0] : [0, 1]; order.forEach(k => put(k, u[k])); }
      if (n === 2) T.forEach((t, k) => { if (cp[k]) tri(g, M.carry(r.orig, t, cp[k]), { back: .8, fop: .75, hot: cp[k] < 1 }); });
      if (ln && n < 3) { g.seg(p0, mid(p0, L, ln), { color: INK, w: 3.4 }).seg(p0, mid(p0, R, ln), { color: INK, w: 3.4 }); } if (pt && n < 3) g.pt(...p0, { r: 6.5 * pt + .01 });
      if (n === 2) T.forEach((t, k) => { if (cp[k] === 1) { side(g, t[1], t[2], 'c', M.ctr(t)); square(g, ...t); } });
      if (n < 2 && !ln) { sq(g, r.b2, 'b'); sq(g, r.a2, 'a'); }
      if (n > 2) [0, 1].forEach(k => g.pt(...r.pivot[k], { r: 6.5, color: C.accent }));
      if (n === 4) { const w = P(st, 4, 0, .5), m = M.ctr(r.c2); g.poly(r.c2, { color: COL.c, w: 3 + 2 * w }); r.c2.forEach((v, i) => { side(g, v, r.c2[(i + 1) % 4], 'c', m); if (i % 2) square(g, v, r.c2[(i + 1) % 4], r.c2[(i + 3) % 4]); }); if (w === 1) sq(g, r.c2, 'c'); }
    }
  },

  /* ⑤ 相似を使う：直角の頂点から斜辺に垂線をひく */
  sim: {
    name: '相似を使う', ms: [0, 1400, 5600, 5600, 2800, 1600],
    steps: () => [
      '直角の頂点から、斜辺に垂線をひく。斜辺 $c$ は、$x$ と $y$ に分かれる。',
      '○と×の角の和は $90^\\circ$。3つの三角形の角は、どれも ○、×、$90^\\circ$。2組の角がそれぞれ等しいから、相似。',
      '左の三角形を写し、裏返して向きをそろえる。対応する辺の比は等しいから<br>$a:c=x:a$　よって $a^2=cx$',
      '右の三角形も、裏返して向きをそろえると<br>$b:c=y:b$　よって $b^2=cy$',
      '斜辺の下に1辺が $c$ の正方形をかき、垂線をのばす。左の長方形は $cx=a^2$、右の長方形は $cy=b^2$',
      `$x+y=c$ だから、2つの長方形を合わせると、1辺が $c$ の正方形。よって<br>${LAW}`],
    /** 写した三角形を置く所。a, b：底辺の左の端。間と余白は px で決め、その残りに大きくかく */
    place(r, w, h) { const fs = fsOf(w, h), { a, b, c } = r, G = .9, X = c / 2 - (a + b + G) / 2, hm = r.h * Math.max(a, b) / c, p1 = 3.9 * fs, top = 1.5 * fs, low = 5 * fs, W = Math.max(c, a + b + G), k = Math.min((w - 3.2 * fs) / W, (h - top - p1 - low) / (r.h + hm)), y = -(p1 / k + hm); return { a: [X, y], b: [X + a + G, y], box: [c / 2 - W / 2, c / 2 + W / 2, y, r.h], m: [1.6, 1.6, 1.5, 5] }; },
    view(v, st, w, h) { const r = M.sim(v.a), q = this.place(r, w, h), one = { box: [0, r.c, 0, r.h], m: [1.6, 1.6, 1.4, 3.3] }, two = { box: [0, r.c, -r.c, r.h], m: [1.6, 1.8, .7, 3.2] }; return st <= 3 ? fit(w, h, one, q, P(st, 2, 0, .2)) : fit(w, h, q, two, P(st, 4, 0, .3)); },
    draw(g, { a, b }, st, n) {
      const r = M.sim(a), { A, B: O, C: V, D, c, x } = r, fs = g.fs, q = this.place(r, g.w, g.h), on = n < 1 ? 0 : P(st, 1, .1, .5), box = P(st, 4, .3, .6), cut = P(st, 4, .6, .9), done = P(st, 5, .2, .8), put = (p, t, dy, o) => g.text(p[0], p[1], t, { ...F, size: 1.1, dy: dy * fs, ...o }), m = M.ctr([O, A, V]);
      if (box) { const all = M.box(0, -c * box, c, c * box); g.poly(all, { fill: '#fff', fop: 1, color: 'none' }); if (cut) { face(g, M.box(0, -c, x, c), COL.a, { op: cut, line: 'none' }); face(g, M.box(x, -c, c - x, c), COL.b, { op: cut, line: 'none' }); g.seg([x, 0], [x, -c * cut], { color: INK, w: 2.8 }); } g.poly(all, { color: COL.c, w: 3.4 + 2 * done }); }
      tri(g, [V, O, A]); for (const k of ['a', 'b']) face(g, k === 'a' ? [V, O, D] : [V, D, A], COL[k], { op: on, line: INK, w: 2.8 });
      g.seg(V, D, { color: INK, w: 2.8 }); square(g, D, A, V); if (n < 1) square(g, V, O, A); side(g, O, V, 'a', A); side(g, A, V, 'b', O);
      /** 全体の長さ c を、下から線でくくって示す */
      const brace = y => { const p = g.Y(y) + 1.75 * fs, e = .35 * fs; g.poly([[0, g.uy(p - e)], [0, g.uy(p)], [c, g.uy(p)], [c, g.uy(p - e)]], { close: false, color: C.gray, w: 1.8 }); put([c / 2, y], 'c', 2.55, { color: COL.c }); };
      if (n < 4) { put([x / 2, 0], 'x', .9); put([(x + c) / 2, 0], 'y', .9); brace(0); } else if (cut === 1) { put([x / 2, -c], 'x', .9); put([(x + c) / 2, -c], 'y', .9); side(g, [c, 0], [c, -c], 'c', [0, -c / 2]); if (done === 1) brace(-c);
        for (const [k, p, t] of [['a', x / 2, 'x'], ['b', (x + c) / 2, 'y']]) put([p, -c / 2], `c${t}`, -.85, { color: INK, size: 1.15 }), put([p, -c / 2], `=${k}^{2}`, .85, { color: COL[k], size: 1.15 }); }
      if (n === 1 && on === 1 || n === 2 || n === 3) { const z = n > 1 ? 15 : 20; if (n === 1 || g.kx * c > 9 * fs) { mark(g, O, A, V, '○', z); mark(g, A, O, V, '×', z); } if (n === 1) { mark(g, V, O, D, '×', 24); mark(g, V, D, A, '○', 24); } }
      /* 小さい三角形を写し、斜辺を折り目に下へ裏返して、もとの三角形と同じ向きにする */
      if (n === 2 || n === 3) for (const [k, i, L, t] of [['a', 2, a, 'x'], ['b', 3, b, 'y']]) { if (n < i) continue;
        const f = P(st, i, .2, .5), go = P(st, i, .52, .84), to = M.same(r, L, q[k]), now = M.flip(r, k, f); if (!f) continue;
        face(g, go ? M.carry(now, to, go) : now, COL[k], { line: INK, w: go < 1 ? 3.6 : 2.8, back: go < 1 ? .85 : 1 });
        if (go === 1) { const [R, l, e] = to, h = M.ctr(to); square(g, R, l, e); if (L * g.kx > 6 * fs) { mark(g, l, e, R, '○', 15); mark(g, e, l, R, '×', 15); } put(mid(l, e), k, .9, { color: COL[k] }); k === 'a' ? side(g, l, R, 'x', h) : side(g, e, R, 'y', h);
          const f = 1.15 * fs, cx = g.X(mid(l, e)[0]), y0 = g.Y(l[1]) + 2.45 * fs, W = [k, COL[k]], J = [':'], r1 = [W, J, ['c', COL.c], ['='], [t], J, W], r2 = [[`${k}^{2}`, COL[k]], ['='], ['c', COL.c], [t]]; words(g, cx - wide(r1, f) / 2, y0, r1, f); if (st > i - .08) words(g, cx - wide(r2, f) / 2, y0 + 1.55 * fs, r2, f); } }
    }
  },

  /* ⑥ 等積変形：底辺と高さを変えずに、平行にずらす */
  shear: {
    name: '等積変形', ms: [0, 3000, 2800, 2400, 3000, 8000],
    steps: () => [
      '3つの辺の上の正方形。$a^2$ と $b^2$ を、面積を変えずに形だけ変えて、$c^2$ の中に入れる。',
      '$a^2$ を、うすい紙のたばと考えて、三角形の上の頂点まで平行にずらす。どの紙も大きさは同じだから、面積の合計は $a^2$ のまま。',
      '紙をもっとうすくしていくと、平行四辺形になる。底辺も高さも $a$ のままなので、面積はやはり $a^2$',
      '●を中心に $90^\\circ$ 回す。斜辺と重なっていた長さ $c$ の辺が、$c^2$ の正方形の辺と重なる。回しても、面積は同じ。',
      '今度は、その $c$ の辺を底辺にして、平行にずらす。底辺も高さも変わらないので、面積 $a^2$ のまま長方形になる。',
      `$b^2$ も同じように動かすと、残りの長方形にぴったり入る。だから<br>${LAW}`],
    view: (v, st, w, h) => { const r = M.make(v.a); return fit(w, h, { box: [-r.b, r.s, -r.a, r.s], m: [.8, 2.6, .8, 2.2] }); },
    draw(g, { a, b }, st, n) {
      const r = M.make(a), E = M.shear(a), O = [0, 0], Bp = [a, 0], Ap = [0, b], m = M.ctr(r.T[0]), { D, n: N } = E;
      const A3 = [P(st, 1, .15, .9), P(st, 3, .1, .9), P(st, 4, .12, .9)], B3 = [P(st, 5, .03, .3), P(st, 5, .36, .58), P(st, 5, .64, .92)], moved = { a: n > 0 && A3[0] > 0, b: B3[0] > 0 };
      for (const [k, q] of [['a', r.a2], ['b', r.b2]]) moved[k] ? g.poly(q, { color: COL[k], w: 2, dash: true }) : face(g, q, COL[k]);
      face(g, r.c2, COL.c); tri(g, r.T[0]);
      /** 底辺をふくむ直線と、向かいの辺が動く直線（平行） */
      const rails = (q, op) => { const t = [q.Q[0] - q.P[0], q.Q[1] - q.P[1]], l = Math.hypot(t[0], t[1]), u = [t[0] / l, t[1] / l]; for (const p of [q.P, [q.P[0] + q.e[0], q.P[1] + q.e[1]]]) g.line(p, [p[0] + u[0], p[1] + u[1]], { color: C.gray, w: 1.8, dash: true, op }); };
      /** 正方形 k の、いまの形。u：[1回目のずれ, 回転, 2回目のずれ]。sheet：紙の枚数（0 なら、ずれたあとのまっすぐな形） */
      const flow = (k, u, sheet = 0) => { const q = E[k], late = u[1] === 1, now = late ? q.last : q.first, t = late ? 1 - u[2] : u[0], p = M.turnAt(M.para(now, t), q.o, late ? 0 : q.w * u[1]), run = u.some(v => v > 0 && v < 1), fin = u[2] === 1;
        if (u[1] === 0 || late && !fin && n !== 3) rails(now, .8);
        if (sheet) { const L = M.sheets(now, t, sheet); L.forEach(s => g.poly(s, { fill: '#fff', fop: .85, color: 'none' })); L.forEach(s => g.poly(s, { fill: COL[k], fop: .3, color: sheet < 30 ? COL[k] : 'none', w: sheet < 15 ? 1.8 : 1 })); }
        else { face(g, p, COL[k], { back: fin ? 1 : .85, w: run ? 3.6 : 3 }); const op = fin ? 0 : late ? .45 : .45 * (1 - MA.clamp(u[1] * 5, 0, 1)); if (op > 0) for (let i = 1; i < 10; i++) g.seg(mid(p[0], p[3], i / 10), mid(p[1], p[2], i / 10), { color: COL[k], w: 1.3, op }); }
        return { p, now, late, fin }; };
      /** 底辺（太い線）と高さ。どちらも、ずらす間ずっと変わらない */
      const bh = (q, k, base, hi) => { const F2 = [q.Q[0] + q.e[0], q.Q[1] + q.e[1]], c = M.ctr(M.para(q, 0)); g.seg(q.P, q.Q, { color: base === 'c' ? COL.c : COL[k], w: 6.5 }).seg(q.Q, F2, { color: C.accent, w: 4 }); g.angle(q.Q, q.P, F2, { right: true, color: INK, r: 18, w: 2 }); side(g, q.P, q.Q, `底辺${base}`, c, { color: base === 'c' ? COL.c : COL[k], gap: .5 * g.fs }); side(g, q.Q, F2, hi, c, { color: C.accent, gap: .5 * g.fs }); };
      if (n === 4 && A3[2] === 1 || n === 5 && (B3[1] < 1 || B3[2] === 1)) g.line(O, D, { color: C.gray, w: 1.8, dash: true, op: .6 });   // 直角の頂点を通り、斜辺に垂直な直線
      const k2 = n === 2 ? st - 1 : 0, sheet = n === 1 && moved.a ? 10 : n === 2 ? [10, 20, 40, 80][[.15, .35, .55, .75].findIndex(v => k2 < v)] || 0 : 0;
      let fa = null, fb = null; if (moved.a || n > 1) fa = flow('a', n < 2 ? A3 : [1, A3[1], A3[2]], sheet); if (moved.b) fb = flow('b', B3);
      g.poly(r.T[0], { color: INK, w: 3 });
      if (n === 1 || n === 2) { if (n === 1 && !fa) rails(E.a.first, .8); bh(E.a.first, 'a', 'a', '高さa'); } if (n === 4) bh(E.a.last, 'a', 'c', '高さ'); if (n === 3) g.pt(...E.a.o, { r: 7, color: C.accent });
      if (fb) { if (B3[1] === 0) g.seg(E.b.first.P, E.b.first.Q, { color: COL.b, w: 6.5 }); else if (B3[1] < 1) g.pt(...E.b.o, { r: 7, color: C.accent }); else if (B3[2] < 1) g.seg(E.b.last.P, E.b.last.Q, { color: COL.c, w: 6.5 }); }
      if (n === 5 && fb && fb.fin) g.poly(r.c2, { color: COL.c, w: 5 });
      if (n < 1) { side(g, O, Bp, 'a', m); side(g, O, Ap, 'b', m); side(g, Bp, Ap, 'c', m); } if (n < 2) square(g, O, Bp, Ap);
      sq(g, fa ? fa.p : r.a2, 'a', { dy: n < 1 ? .3 * g.fs : 0 }); sq(g, fb ? fb.p : r.b2, 'b'); if (n < 5) sq(g, n < 3 ? r.c2 : E.b.rect, 'c');
    }
  }
};
const V = s => ({ a: s.a, b: M.b }), STEPS = s => WAYS[s.k].steps(V(s)), last = s => STEPS(s).length - 1;

/* ---------- 最後の段階の表：その説明の数で、面積を計算する ---------- */
const S2 = v => num(v, 2);
/** c=√(a²+b²)。a は .5 きざみなので、4倍すると整数 */
const root = q => { const k = Math.round(4 * q), t = MA.sqrtTex(k), i = Math.round(Math.sqrt(k)); return i * i === k ? S2(i / 2) : Number.isInteger(q) ? MA.sqrtTex(q) : `\\dfrac{${t}}{2}`; };
const table = (s, on) => {
  if (s.st < last(s)) return null; const { a, b } = V(s), t = 2 * a * b, big = (a + b) ** 2, gap = (a - b) ** 2, q = a * a + b * b, hi = Math.max(a, b), lo = Math.min(a, b), sum = { calc: 'ab', label: '$a^2+b^2$', value: `$${S2(a * a)}+${b * b}=${S2(q)}$` }, four = ['三角形4つ', `$4\\times\\dfrac12\\times ${S2(a)}\\times ${b}=${S2(t)}$`], both = on('c') && on('ab');
  if (s.k === 'move' || s.k === 'calc') return { rows: [['大きな正方形', `$(${S2(a)}+${b})^2=${S2(big)}$`], four, ['のぞいた残り', { calc: 'c', label: '$c^2$', value: `$${S2(big)}-${S2(t)}=${S2(big - t)}$` }], ['2つの正方形', sum]], note: both ? LAW : '' };
  if (s.k === 'inner') return { rows: [four, ['まん中', gap ? `$(${S2(hi)}-${S2(lo)})^2=${S2(gap)}$` : 'すきまなし'], ['合わせて', { calc: 'c', label: '$c^2$', value: gap ? `$${S2(t)}+${S2(gap)}=${S2(t + gap)}$` : `$${S2(t)}$` }], ['2つの正方形', sum]], note: both ? LAW : '' };
  return { rows: [['$c^2$', { ...sum, label: '$a^2+b^2$' }], ['$c$', { calc: 'c', label: '$\\sqrt{a^2+b^2}$', value: `$${root(q)}$` }]], note: both ? '2辺の長さから、斜辺の長さが求められる。' : '' };
};

/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-pythagoras', subject: 'J3', unit: '三平方の定理',
  title: '三平方の定理の証明',
  lead: '直角三角形の3つの辺に $a^2+b^2=c^2$ が成り立つわけを、並べかえ・式の計算・相似・等積変形など、6通りの説明から選んで確かめる。',
  tag: '問い',
  expr: s => `直角三角形の3つの辺 $a,\\ b,\\ c$（$c$ は斜辺）には、どんな関係があるか。${s.st >= last(s) ? LAW : ''}`,
  vary: '直角をはさむ辺 $a$ の長さを $2$ から $6$ まで（$b=4$ のまま）',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '説明', init: 'move', options: Object.entries(WAYS).map(([k, w]) => [k, w.name]) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => WAYS[s.k].ms[n] || 1600, steps: STEPS },
    { key: 'a', label: '$a$', name: '辺a', min: 2, max: 6, step: .5, init: 3, marks: [2, 3, [4, '4＝b'], 5, 6], reset: true }
  ],
  plots: [{ ratio: .98, view: (s, w, h) => WAYS[s.k].view(V(s), s.st, w, h), draw: (g, s) => WAYS[s.k].draw(g, V(s), s.st, Math.ceil(s.st - 1e-6)) }],
  table,
  points: [
    '<b>三平方の定理</b>：直角をはさむ2辺が $a,\\ b$、斜辺が $c$ の直角三角形では<br>$a^2+b^2=c^2$',
    '斜辺 $c$ は、直角の向かいにある、いちばん長い辺。',
    '面積を使う説明は、どれも、同じ面積を2通りに見ている。',
    '説明のしかたは、いくつもある。どれで考えても、同じ式になる。'
  ],
  exercises: [
    { level: '基本', q: '直角をはさむ2辺の長さが $2\\,\\mathrm{cm},\\ 4\\,\\mathrm{cm}$ の直角三角形の、斜辺の長さを求めなさい。', hint: '斜辺を $c$ とすると、$c^2$ は残りの2辺の2乗の和。',
      a: '<p>斜辺を $c\\,\\mathrm{cm}$ とすると $c^2=2^2+4^2=20$</p><p>$c>0$ だから $c=2\\sqrt5$。答え：$2\\sqrt5\\,\\mathrm{cm}$</p>', show: { k: 'cut', a: 2, st: 4 } },
    { level: '基本', q: '直角三角形の3つの辺の上に、それぞれ正方形をかいた。いちばん大きい正方形の面積が $58\\,\\mathrm{cm}^2$、もう1つの正方形の面積が $9\\,\\mathrm{cm}^2$ のとき、残りの正方形の1辺の長さを求めなさい。', hint: 'いちばん大きい正方形は、どの辺の上にあるか。',
      a: '<p>いちばん大きい正方形は斜辺の上にある。残りの正方形の面積は $58-9=49\\,(\\mathrm{cm}^2)$</p><p>1辺は正の数だから $7\\,\\mathrm{cm}$。</p>' },
    { level: '標準', q: '直角をはさむ2辺の長さが $5\\,\\mathrm{cm},\\ 12\\,\\mathrm{cm}$ の直角三角形の斜辺は、$13\\,\\mathrm{cm}$ になる。そのわけを、面積や相似を使って、自分の分かりやすい方法で説明しなさい。', hint: '例えば、1辺が $5+12$ の正方形の4つのすみに、この三角形を置いてみる。',
      a: '<p>（例1）1辺が $17\\,\\mathrm{cm}$ の正方形の4つのすみに、この三角形を置く。まん中に残るのは、1辺が斜辺の正方形で、面積は $17^2-4\\times\\dfrac12\\times5\\times12=289-120=169$</p><p>（例2）この三角形4つを、斜辺を外にして正方形に並べると、まん中に1辺 $12-5=7\\,(\\mathrm{cm})$ の正方形のすきまができる。全体の面積は $120+7^2=169$</p><p>どちらも、斜辺を1辺とする正方形の面積が $169\\,\\mathrm{cm}^2$ なので、斜辺は $13\\,\\mathrm{cm}$。</p>', show: { k: 'calc', st: 3 } },
    { level: '標準', q: '$\\mathrm{AB}=\\mathrm{AC}=9\\,\\mathrm{cm},\\ \\mathrm{BC}=6\\,\\mathrm{cm}$ の二等辺三角形 $\\mathrm{ABC}$ の面積を求めなさい。', hint: '$\\mathrm{A}$ から $\\mathrm{BC}$ に垂線をひくと、$\\mathrm{BC}$ の真ん中を通る。',
      a: '<p>$\\mathrm{A}$ から $\\mathrm{BC}$ に垂線 $\\mathrm{AH}$ をひくと、$\\mathrm{BH}=3\\,\\mathrm{cm}$。</p><p>直角三角形 $\\mathrm{ABH}$ で $\\mathrm{AH}^2+3^2=9^2$ から $\\mathrm{AH}^2=72,\\ \\mathrm{AH}=6\\sqrt2$</p><p>面積は $\\dfrac12\\times6\\times6\\sqrt2=18\\sqrt2\\,(\\mathrm{cm}^2)$</p>' },
    { level: '発展', q: '合同な直角三角形4つを、斜辺がすべて外側になるように並べると、面積が $52\\,\\mathrm{cm}^2$ の正方形ができ、その中央に面積が $4\\,\\mathrm{cm}^2$ の正方形のすきまが残った。直角三角形の、直角をはさむ2辺の長さを求めなさい。', hint: '外側の正方形の1辺は斜辺。すきまの1辺は、直角をはさむ2辺の長さの差。',
      a: '<p>直角をはさむ2辺のうち、短い方を $x\\,\\mathrm{cm}$ とする。すきまの1辺は $2\\,\\mathrm{cm}$ だから、長い方は $(x+2)\\,\\mathrm{cm}$。</p><p>斜辺の2乗が $52$ だから $x^2+(x+2)^2=52$</p><p>$x^2+2x-24=0$ より $(x+6)(x-4)=0$。$x>0$ だから $x=4$</p><p>答え：$4\\,\\mathrm{cm}$ と $6\\,\\mathrm{cm}$</p>', show: { k: 'inner', a: 6, st: 2 } }
  ].map(e => ({ ...e, q: nz(e.q) })),
  thumb: { k: 'move', st: 4 }
});
})();
