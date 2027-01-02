(() => {
const { C, prog: P } = MA, M = MA.math['j2-triangle-angles'], { add, lerp, unit, sub, dist } = M;
// 色の意味：だいだい＝∠a、青＝∠b、緑＝∠c、紫＝一直線（180°）・1回転（360°）、赤紫＝外角（曲がる角）、金＝動く鉛筆・矢印、灰＝補助線。塗った角が、移す角
const COL = { a: C.max, b: C.main, c: C.min, sum: C.sub, out: C.accent, go: C.gold }, INK = C.ink, PAPER = '#f1f5f9';
const R = t => `\\mathrm{${t}}`, AN = t => `\\angle ${t}`, TRI = `$\\triangle${R('ABC')}$`, ABC = `${AN('a+')}${AN('b+')}${AN('c')}`, SUM = `$\{${ABC}=180^\\circ}$`, K3 = ['a', 'b', 'c'];
const clamp01 = v => MA.clamp(v, 0, 1), N = st => Math.ceil(st - 1e-6), wide = (w, h) => w > 1.5 * h;

/* ---------- 部品 ---------- */
const arc = (S, r) => MA.range(0, 1, 1 / 30).map(t => add(S.O, unit(S.a0 + S.w * t), r));
const put = (g, p, t, a, gap = 1, o = {}) => { const v = unit(a); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: v[0] * gap * g.fs, dy: -v[1] * gap * g.fs, ...o }); };
/** 角の文字。2つの辺にふれない所まで頂点からはなす。far：回る間は、頂点の名前に重ならないように外へよせる */
const inner = (g, S, r, t, color, far = 0) => { const k = lerp([MA.clamp(.5 * g.fs / g.kx / Math.sin(S.w / 2 * M.D), r * .56, r * .74)], [r * .78], far)[0], p = add(S.O, unit(S.a0 + S.w / 2), k); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', color, bold: true, size: 1.08 }); };
/** 塗った角。o.edge：2つの辺もかく、o.solid：下の線をかくす（切り取った紙）、o.t：文字（'' なら書かない） */
const sec = (g, S, r, key, o = {}) => {
  const c = COL[key], op = o.op ?? 1; if (op <= 0 || S.w < .5) return;
  if (o.solid) g.poly([S.O, ...arc(S, r)], { color: 'none', fill: '#ffffff', fop: op });
  g.poly([S.O, ...arc(S, r)], { color: 'none', fill: c, fop: (o.fop ?? .26) * op }); g.poly(arc(S, r), { close: false, color: c, w: 3.4, op });
  if (o.edge) g.poly([add(S.O, unit(S.a0), r * o.edge), S.O, add(S.O, unit(S.a0 + S.w), r * o.edge)], { close: false, color: c, w: 4, op });
  if (op > .6 && o.t !== '') inner(g, S, r, o.t || key, c, o.far);
};
/** 平行の印 */
const chev = (g, p, a, op = 1) => { const k = .34 * g.fs / g.kx, d = unit(a), e = [-d[1], d[0]], b = add(p, d, -k); g.poly([add(b, e, k), add(p, d, k * .4), add(b, e, -k)], { close: false, color: C.gray, w: 2.8, op }); };
/** 直角の印 */
const square = (g, S, op = 1) => { const k = .72 * g.fs / g.kx, u = unit(S.a0), v = unit(S.a0 + 90); g.poly([add(S.O, u, k), add(add(S.O, u, k), v, k), add(S.O, v, k)], { close: false, color: INK, w: 2.2, op }); };
/** 半回転の間、角の2つの辺をのばした破線を見せる */
const guide = (g, S, r, op) => { if (op > 0) [S.a0, S.a0 + S.w].forEach(a => g.seg(S.O, add(S.O, unit(a), -r), { color: C.gray, w: 2.2, dash: true, op })); };
/** 集まった3つの角が一直線になったことを示す、線と弧 */
const straight = (g, O, r, a0, k) => { if (k <= 0) return; const e = unit(a0), l = r * 1.5 * Math.min(1, 2 * k); g.seg(add(O, e, l), add(O, e, -l), { color: COL.sum, w: 5.5 }); g.poly(arc({ O, a0, w: 180 * k }, r * 1.2), { close: false, color: COL.sum, w: 3.8 }); };
/** 式を1行で。parts: [[文字, 色], ...] */
const row = (g, x, y, parts, size = 1.1) => {
  const f = size * g.fs, wd = t => [...t].reduce((u, c) => u + (/[\d]/.test(c) ? .5 : /[a-z()°]/.test(c) ? .46 : c > '\u3000' ? 1 : .66), 0), gap = .16, all = parts.reduce((u, [t]) => u + wd(t) + gap, -gap); let q = -all * f / 2;
  parts.forEach(([t, color = INK]) => { const w = wd(t) * f; g.text(x, y, t, { fixed: true, anchor: 'm', dx: q + w / 2, size, bold: true, color }); q += w + gap * f; });
};
/** 頂点の名前。段階0だけは、持ち手の輪の外に置く */
const names = (g, q, at, st, gap = lerp([HD(g)], [1.05], P(st, 1, 0, .3))[0]) => K3.forEach((k, i) => put(g, q[k].O, 'ABC'[i], at[i], gap));
/** 持ち手の輪（半径18px）の外に、点の名前を置く間 */
const HD = g => .5 + 19 / g.fs;
const side = (g, q, o) => g.poly([q.A, q.B, q.C], { color: INK, w: 3.4, ...o });
/** 角の半径。いちばん短い辺でも、両はしの角がぶつからない */
const rad = q => Math.min(1.12, .46 * Math.min(dist(q.B, q.C), dist(q.A, q.B)));
const out2 = q => q.a.a0 + q.a.w / 2 + 180; // A の外向き
/** 図の左右の真ん中。どの値でも三角形が真ん中に来るように、見る範囲をずらす。more：C の右と B の左に足す長さ */
const mid = (q, right = 0, left = 0) => (Math.min(q.B[0] - left, q.A[0] - left) + Math.max(right, q.A[0])) / 2;
const box = (x, half, y) => ({ x: [x - half, x + half], y, equal: true, pad: [8, 8, 8, 8] });
/** 三角形と、3つの角を集める所 O を、スマホでは上下、横長の画面では左右に置く */
const GO = (q, w) => w ? [mid(q) + 4.75, .95] : [mid(q), -2.35], gatherView = (q, w, h) => wide(w, h) ? box(mid(q) + 1.95, 5.1, [-.9, 4.65]) : box(mid(q), 3.2, [-2.86, 4.72]);

const HALF = q => M.half(q.b.w, q.c.w, 5.7, 3.6);

/* ---------- 説明ごとの、段階の文と図 ---------- */
const WAYS = {
  /* ① 平行線をひく：錯角で、A に集める */
  para: {
    name: '平行線をひく', view: q => box(mid(q), 3.72, [-.95, 5.5]), ms: [0, 2400, 4200, 4200, 1600],
    steps: () => [
      '小学校では、3つの角を切って集めると、一直線にならんだ。今度は切らずに、1つの点に集めたい。',
      `頂点 $${R('A')}$ を通り、$${R('BC')}$ に平行な直線 $${R('DE')}$ をひく。平行線があれば、角を同じ大きさのまま移せる。`,
      `$${R('DE')}\\,/\\!/\\,${R('BC')}$ の<b>錯角</b>だから、$${AN('b')}$ は $${AN(R('DAB'))}$ と等しい。ずらして半回転させると、ぴったり重なる。`,
      `$${AN('c')}$ も、錯角の $${AN(R('EAC'))}$ と等しい。同じように移せる。`,
      `3つの角が $${R('A')}$ に集まって、一直線になった。平行線は、どの三角形でもひけるから、いつも<br>${SUM}`
    ],
    draw(g, q, st) {
      const n = N(st), { A } = q, r = rad(q), k = P(st, 1, .05, .9), y = A[1] * k, X = [mid(q) - 3.55, mid(q) + 3.55];
      if (n >= 1) { g.seg([X[0], y], [X[1], y], { color: C.gray, w: 3.4 }); if (k === 1) { chev(g, [X[1] - .25, y], 0); chev(g, [q.B[0] / 2, 0], 0); put(g, [X[0], y], 'D', 65, .95); put(g, [X[1], y], 'E', 115, .95); } }
      K3.forEach(key => sec(g, q[key], r, key));
      ['b', 'c'].forEach((key, i) => { const u = P(st, i + 2, .04, .46), v = P(st, i + 2, .54, .94) * (i ? -1 : 1); if (u > 0) { const S = M.carry(q[key], A, u, v); guide(g, { ...S, a0: q[key].a0, O: A }, r * 1.3, u === 1 && Math.abs(v) < 1 ? .9 : 0); sec(g, S, r, key, { edge: Math.abs(v) < 1 ? 1.3 : 0, far: Math.min(1, 6 * Math.abs(v) * (1 - Math.abs(v))) }); } });
      side(g, q); straight(g, A, r, 180, P(st, 4, .1, .9)); if (n) g.pt(...A, { r: 4.6, color: INK });
      names(g, q, [90, 225, 315], st);
    },
    handles: true
  },
  /* ② 辺をのばす：同位角と錯角で、C に集める。外角もわかる */
  ext: {
    name: '辺をのばす', view: q => box(mid(q, 1.8, .2), 3.85, [-1.6, 4.55]), ms: [0, 3000, 2600, 4200, 2800],
    steps: () => [
      `$${AN('c')}$ のとなりに $${AN('a')}$ と $${AN('b')}$ を移して、3つの角を $${R('C')}$ に集めたい。`,
      `$${R('BC')}$ をのばして $${R('CD')}$ とする。$${R('BA')}$ に平行な直線 $${R('CE')}$ をひくと、角を移せる。`,
      `$${R('BA')}\\,/\\!/\\,${R('CE')}$ の<b>同位角</b>だから、$${AN('b')}$ は $${AN(R('ECD'))}$ と等しい。ずらすと、ぴったり重なる。`,
      `$${R('BA')}\\,/\\!/\\,${R('CE')}$ の<b>錯角</b>だから、$${AN('a')}$ は $${AN(R('ACE'))}$ と等しい。ずらして半回転させる。`,
      `一直線になったから、いつも ${SUM}<br>外角 $${AN(R('ACD'))}$ は、移した2つの角だから $${AN('a+')}${AN('b')}$`
    ],
    draw(g, q, st) {
      const n = N(st), { A, B } = q, O = q.C, D = [1.8, 0], r = rad(q), E = add(O, q.e, 2.35), g1 = P(st, 1, 0, .25), g2 = P(st, 1, .3, .9), lab = g2 === 1;
      if (g1 > 0) g.seg(O, lerp(O, D, g1), { color: INK, w: 3.2 });
      if (g2 > 0 && !lab) g.seg(lerp(B, O, g2), add(lerp(B, O, g2), q.e, dist(A, B)), { color: C.gray, w: 3.6 });
      if (lab) g.seg(O, E, { color: C.gray, w: 3.4 });
      K3.forEach(key => sec(g, q[key], r, key));
      const u2 = P(st, 2, .05, .95), u3 = P(st, 3, .04, .46), v3 = P(st, 3, .54, .94);
      if (u2 > 0) sec(g, M.carry(q.b, O, u2), r, 'b', { edge: u2 < 1 ? 1.3 : 0 });
      if (u3 > 0) { guide(g, { ...q.a, O }, r * 1.3, u3 === 1 && v3 < 1 ? .9 : 0); sec(g, M.carry(q.a, O, u3, v3), r, 'a', { edge: v3 < 1 ? 1.3 : 0, far: Math.min(1, 6 * v3 * (1 - v3)) }); }
      side(g, q); if (lab) { chev(g, lerp(B, A, .56), q.b.w); chev(g, add(O, q.e, 1.85), q.b.w); }
      straight(g, O, r, 0, P(st, 4, .05, .45)); const w = P(st, 4, .55, .95); if (w > 0) { g.poly(arc({ O, a0: 0, w: (180 - q.c.w) * w }, r * 1.42), { close: false, color: COL.out, w: 3.8 }); if (w === 1) put(g, add(O, unit(Math.min(q.b.w - 22, 62)), r * 1.42), '外角', Math.min(q.b.w - 22, 62), 1.25, { color: COL.out, bold: true }); }
      if (n) g.pt(...O, { r: 4.6, color: INK });
      names(g, q, [out2(q), 225, 270], st); if (g1 === 1) put(g, D, 'D', 270, 1.1); if (lab) put(g, E, 'E', q.b.w, .8);
    },
    handles: true
  },
  /* ③ 切って集める：実験 */
  cut: {
    name: '切って集める', view: gatherView, ms: [0, 4200, 4200, 1600],
    steps: () => [
      '三角形の紙がある。3つの角を切り取って、1つの点に集めたい。',
      `$${AN('b')}$ と $${AN('c')}$ を切り取り、向きを変えずにずらす。下の辺は、どちらも $${R('BC')}$ の上にあった辺なので、一直線にならぶ。`,
      `すきまに、$${AN('a')}$ は入るか。切り取って、半回転させて上から入れると、ぴったりはまる。`,
      `一直線になった。ただし、これは実験。どの三角形でもそうなるわけは、「平行線をひく」で分かる。<br>${SUM}`
    ],
    draw(g, q, st) {
      const r = rad(q), O = GO(q, wide(g.w, g.h)), T = { b: [1, .05, .48], c: [1, .52, .95], a: [2, .05, .55] }, v = P(st, 2, .1, .55), fall = P(st, 2, .66, .96), over = add(O, unit(q.b.w + q.a.w / 2), 1.35), far = {};
      side(g, q, { fill: PAPER, fop: 1, color: '#94a3b8', w: 2.6 });
      K3.forEach(key => { const [i, f, t] = T[key], u = far[key] = P(st, i, f, t), S = q[key]; if (u > 0) { g.poly([S.O, ...arc(S, r)], { fill: '#ffffff', fop: 1, color: '#ffffff', w: 5 }); g.poly([add(S.O, unit(S.a0), r), S.O, add(S.O, unit(S.a0 + S.w), r)], { close: false, color: C.light, w: 2, dash: true }); g.poly(arc(S, r), { close: false, color: '#94a3b8', w: 2.6 }); } });
      ['c', 'b', 'a'].forEach(key => sec(g, key === 'a' ? { ...M.carry(q.a, over, far.a, v), O: fall ? lerp(over, O, fall) : lerp(q.A, over, far.a) } : M.carry(q[key], O, far[key]), r, key, { solid: true, edge: 1 }));
      straight(g, O, r, 0, P(st, 3, .1, .9));
      if (st === 0) put(g, O, '集める点', 270, 1.2, { color: C.gray, size: .95 }); g.pt(...O, { r: 4.6, color: INK });
      names(g, q, [out2(q), 225, 315], st);
    },
    handles: true
  },
  /* ④ 長方形の半分：直角三角形は180°。どの三角形も、直角三角形2つ */
  half: {
    name: '長方形の半分', view: q => box(0, 3.66, [-1.75, HALF(q).h + 1.55]), ms: [0, 1600, 4200, 3000, 2600],
    steps: q => { const T = R(HALF(q).t.toUpperCase()); return [
      `${TRI} を直角三角形に分けて、角の和を考えたい。そこで、まず直角三角形の角の和を調べる。`,
      '長方形を使う。4つの角は、どれも $90^\\circ$ なので、合わせて $360^\\circ$。',
      '対角線で切る。片方を半回転させると、ぴったり重なる。$360^\\circ$ を2つの直角三角形で等しく分けたから、1つ分は $180^\\circ$。',
      `${TRI} は、いちばん大きい角の頂点 $${T}$ から垂線 $${T}${R('H')}$ をひくと、直角三角形2つに分かれる。角の和は $180^\\circ\\times 2$。`,
      `あわせると、$${R('H')}$ の所の $90^\\circ$ 2つは、${TRI} の角ではない。その分をひく。<br>${SUM}`
    ]; },
    draw(g, q, st) {
      const n = N(st), h = HALF(q), s = h.side, E = s < 0 ? h.L : h.R, own = s < 0 ? h.left : h.right, ek = s < 0 ? h.l : h.r, V = [E[0], h.h], mid = lerp(E, h.T, .5), mark = { a: 'A', b: 'B', c: 'C' }, x0 = (h.L[0] + h.R[0]) / 2;
      const near = P(st, 1, 0, .35) - P(st, 3, 0, .3), fs = [-x0 - (E[0] / 2 - x0) * near, 0], sh = p => add(p, fs), S2 = (S, d = [0, 0]) => ({ ...S, O: add(sh(S.O), d) }), r = Math.min(1.02, .42 * h.h, .85 * Math.min(-h.L[0], h.R[0])), y = -1.25;
      /** 直角三角形。part：3つの角、rot：中心 mid のまわりの回転（度）、d：ずらし */
      const piece = (p, key, { rot = 0, d = [0, 0], fill = '#e2e8f0', op = .75, sq = 1 } = {}) => {
        const w = z => { const v = sub(z, mid), c = unit(rot); return add(rot ? [mid[0] + v[0] * c[0] - v[1] * c[1], mid[1] + v[0] * c[1] + v[1] * c[0]] : z, add(fs, d)); }, t = S => ({ O: w(S.O), a0: S.a0 + rot, w: S.w });
        g.poly([p.P, h.T, h.F].map(w), { fill, fop: op, color: INK, w: 3 }); sec(g, t(p.end), r, key, { t: p.end.w < 20 ? '' : key }); sec(g, t(p.top), r, h.t, { t: '' }); square(g, t(p.sq), sq);
      };
      if (n === 0) { g.poly([h.T, h.L, h.R].map(sh), { color: INK, w: 3.4 }); sec(g, S2({ O: h.T, a0: 180 + h.left.end.w, w: 180 - h.left.end.w - h.right.end.w }), r, h.t); sec(g, S2(h.left.end), r, h.l); sec(g, S2(h.right.end), r, h.r); g.poly([h.T, h.L, h.R].map(sh), { color: INK, w: 3.4 }); }
      if (n === 1) { const k = P(st, 1, .35, .7), m = P(st, 1, .7, 1); g.poly([h.T, h.L, h.R].map(sh), { color: INK, w: 3.4, op: 1 - P(st, 1, 0, .3) }); g.poly([h.F, h.T, V, E].map(sh), { color: INK, w: 3.4, fill: '#e2e8f0', fop: .75 * k, op: k }); [[h.F, s < 0 ? 90 : 0], [h.T, s < 0 ? 180 : 270], [V, s < 0 ? 270 : 180], [E, s < 0 ? 0 : 90]].forEach(([p, a]) => square(g, { O: sh(p), a0: a }, k)); if (m === 1) row(g, 0, y, [['90°×4'], ['='], ['360°']]); }
      if (n === 2) { const c = P(st, 2, .05, .25), u = P(st, 2, .32, .92), off = [s * .22 * (c - P(st, 2, .8, .98)), .22 * (c - P(st, 2, .8, .98))];
        if (u > 0) g.poly([h.T, V, E].map(sh), { color: C.light, w: 2, dash: true }); piece(own, ek); if (c > 0 || u > 0) piece(own, ek, { rot: 180 * (1 - u) + 1e-9, d: off, fill: C.band, op: u === 1 ? .3 : .55 }); if (u === 1) row(g, 0, y, [['360°'], ['の'], ['半分'], ['='], ['180°', COL.sum]]); }
      if (n >= 3) { const a = P(st, 3, .1, .4), d = P(st, 3, .45, .95) - P(st, 4, .05, .5), e = P(st, 4, .55, .95), D = .36 * d;
        if (a < 1) g.poly([h.T, h.L, h.R].map(sh), { color: INK, w: 3.4, op: a }); if (a > .02) { const lo = a < 1; [[h.left, h.l, -1], [h.right, h.r, 1]].forEach(([p, k, z]) => { if (z === s || a > .5) piece(p, k, { d: [z * D, 0], sq: lo ? a : 1 }); }); }
        const big = S2({ O: h.T, a0: 180 + h.left.end.w, w: 180 - h.left.end.w - h.right.end.w }); if (e > 0) { inner(g, big, r, h.t, COL[h.t]); [h.left.sq, h.right.sq].forEach(S => { const Q = S2(S), k = .72 * g.fs / g.kx, z = Q.a0 ? -1 : 1; g.rect(Q.O[0] + (z < 0 ? -k : 0), 0, k, k, { color: COL.out, w: 2.6, fill: COL.out, fop: .35, op: e }); if (e === 1) g.text(Q.O[0] + z * 1.5 * g.fs / g.kx, -1.1 * g.fs / g.kx, '90°', { fixed: true, anchor: 'm', bold: true, color: COL.out }); }); }
        if (n === 3 && P(st, 3, .45, .95) === 1) [[h.left, -1], [h.right, 1]].forEach(([p, z]) => g.text(sh(p.P)[0] / 2 + sh(h.F)[0] / 2 + z * D, -1.1 * g.fs / g.kx, '180°', { fixed: true, anchor: 'm', bold: true, size: 1.05, color: COL.sum }));
        if (n === 3 && P(st, 3, .45, .95) === 1) row(g, 0, y, [['180°×2', COL.sum], ['='], ['360°']]); if (e === 1) row(g, 0, y, [['180°×2', COL.sum], ['-'], ['90°×2', COL.out], ['='], ['180°', COL.sum]]); }
      if (n === 0 || P(st, 3, 0, .3) === 1) { const j = n >= 3 ? .36 * (P(st, 3, .45, .95) - P(st, 4, .05, .5)) : 0; put(g, sh(h.T), mark[h.t], 90, 1); put(g, add(sh(h.L), [-j, 0]), mark[h.l], 200, 1.1); put(g, add(sh(h.R), [j, 0]), mark[h.r], -20, 1.1); if (n === 4 && j === 0) put(g, sh(h.F), 'H', 270, 1.1); }
    }
  },
  /* ⑤ 鉛筆を回す：3つの角の分だけ続けて回すと、ちょうど反対の向き */
  pencil: {
    name: '鉛筆を回す', view: gatherView, ms: [0, 4200, 4200, 2600, 1600],
    steps: () => [
      `鉛筆を、$${R('BC')}$ の上に右向きに置く。3つの角の分を続けて左に回すと、合わせて何度回るか。`,
      `$${R('B')}$ で、$${AN('b')}$ の分だけ左に回す。次に、辺にそって $${R('A')}$ までずらす。ずらしても、向きは変わらない。`,
      `$${R('A')}$ で、$${AN('a')}$ の分だけ左に回す。次に、辺にそって $${R('C')}$ までずらす。`,
      `$${R('C')}$ で、$${AN('c')}$ の分だけ左に回す。鉛筆は、もとの辺 $${R('BC')}$ にもどる。`,
      `はじめは右向き、今は左向き。ちょうど反対なので、回ったのは半回転で $180^\\circ$。<br>だから、${SUM}`
    ],
    draw(g, q, st) {
      const n = N(st), W = wide(g.w, g.h), O = GO(q, W), r = rad(q), L = Math.min(1.75, .47 * dist(q.B, q.C)), t = (f, e) => n ? P(st, n, f, e) : 0, rot = n === 4 ? 1 : n === 3 ? t(.05, .9) : t(.03, .5), p = M.pencil(q, L, Math.min(n, 3), rot, n < 3 ? t(.58, .97) : 0), G = M.gather(q, O);
      K3.forEach(k => sec(g, q[k], r, k, { fop: .12 })); ['b', 'a', 'c'].forEach((k, i) => { const w = clamp01((p.dir - G[k].a0) / G[k].w); if (w > 0) { const S = q[k]; sec(g, { ...S, w: S.w * w }, r, k, { t: '', fop: .34 }); sec(g, { ...G[k], w: G[k].w * w }, r, k, { t: w > .98 ? k : '' }); } });
      side(g, q);
      const rod = (tail, dir, ghost) => { const u = unit(dir), v = [-u[1], u[0]], b = .135, T = L * .24, at = (x, y) => add(add(tail, u, x), v, y), o = ghost ? { color: '#94a3b8', w: 2.2, fill: '#ffffff', fop: 1, dash: true } : { color: COL.go, w: 2.4, fill: C.band, fop: 1 }; g.poly([at(0, b), at(L - T, b), at(L, 0), at(L - T, -b), at(0, -b)], o); if (!ghost) { g.seg(at(L - T, b), at(L - T, -b), { color: COL.go, w: 2 }); g.poly([at(L - T * .4, b * .4), at(L, 0), at(L - T * .4, -b * .4)], { color: INK, w: 1.6, fill: INK, fop: 1 }); } };
      if (n === 4) rod(q.B, 0, true); rod(p.tail, p.dir);
      // 向きを集めた図：はじめの向き（破線）と、今の向き
      const l = r * 1.62; g.seg(O, add(O, unit(0), l), { color: '#94a3b8', w: 2.6, dash: true }); straight(g, O, r, 0, n === 4 ? P(st, 4, .1, .9) : 0); g.arrow(O, add(O, unit(p.dir), l), { color: COL.go, w: 4 }); g.pt(...O, { r: 4.6, color: INK }); put(g, O, '鉛筆の向き', 270, 1.15, { color: C.gray, size: .95 }); if (n === 4) [[1, 'はじめ'], [-1, '今']].forEach(([z, t]) => put(g, add(O, [z * l, 0]), t, 270, 1.15, { color: INK, size: .9, bold: true }));
      names(g, q, [out2(q), 225, 315], st);
    },
    handles: true
  },
  /* ⑥ 1周まわる：曲がる角（外角）は、合わせて1回転 */
  turn: {
    name: '1周まわる', ms: [0, 3200, 7600, 1600, 2600, 2400],
    view: (q, w, h) => wide(w, h) ? box(mid(q, 1.2, .8) + 1.95, 5.6, [-1.4, 5.1]) : box(mid(q, 1.2, .8), 3.72, [-3.05, 5]),
    steps: () => [
      '矢印が、三角形のまわりを左回りに1周する。頂点で曲がる角を、1つの点に集めてみる。',
      `$${R('C')}$ まで進んで、曲がる。曲がる角は、まっすぐ進む向きからはかるので、$${R('C')}$ の<b>外角</b>。`,
      `$${R('A')}$ と $${R('B')}$ でも同じように曲がり、もとの所にもどる。辺を進む間は、向きは変わらない。`,
      '1周して、はじめと同じ向きにもどった。矢印はちょうど1回転したので、曲がる角の和は $360^\\circ$。',
      'どの頂点でも、曲がる角と三角形の角を合わせると、一直線で $180^\\circ$。3つ分で $540^\\circ$。',
      `$540^\\circ$ から、曲がる角の和 $360^\\circ$ をひくと、残りが三角形の角の和。だから、<br>${SUM}`
    ],
    draw(g, q, st) {
      const n = N(st), W = wide(g.w, g.h), cx = mid(q, 1.2, .8), O = W ? [cx + 5.6, 1.9] : [cx + 2, -1.9], r = rad(q) * .86, ro = W ? 1.45 : 1.08, lin = (i, f, e) => clamp01((st - i + 1 - f) / (e - f)), p = n < 2 ? lin(1, .03, .97) * (n ? 1 : 0) : 1 + 3 * lin(2, .02, .98), m = M.walk(q, p), U = M.outer(q), ord = ['c', 'a', 'b'], fade = 1 - .6 * P(st, 5, .05, .5), l = 1.15;
      let acc = 0; const done = ord.map(k => { const w = U[k].w, a0 = acc; acc += w; return { k, a0, w, f: clamp01((m.dir - a0) / w) }; });
      done.forEach(({ k, f }, i) => { const near = n >= 1 && p > i + .02; if (near) g.seg(U[k].O, add(U[k].O, unit(U[k].a0), l), { color: C.gray, w: 2.8, dash: true }); if (f > 0) sec(g, { ...U[k], w: U[k].w * f }, r, 'out', { t: '', fop: .3, op: fade }); });
      K3.forEach(k => sec(g, q[k], r, k, { fop: n === 5 ? .4 : .2 })); side(g, q);
      if (n >= 4) { const k = P(st, 4, .08, .9); ord.forEach(x => { const o = U[x]; if (n === 4 || P(st, 5, .05, .5) < 1) g.poly(arc({ ...o, w: 180 * k }, r * 1.24), { close: false, color: COL.sum, w: 3.6, op: n === 5 ? 1 - P(st, 5, .05, .5) : 1 }); }); }
      const ship = (c, a, z) => { const u = unit(a), v = [-u[1], u[0]], L = z * g.fs / g.kx, at = (x, y) => add(add(c, u, x * L), v, y * L); g.poly([at(.95, 0), at(-.7, .62), at(-.35, 0), at(-.7, -.62)], { fill: COL.go, fop: 1, color: '#ffffff', w: 1.6 }); };
      // 曲がった角を1つの点に集めた図
      g.circle(O, ro, { color: n >= 3 ? COL.sum : C.light, w: n >= 3 ? 2 + 3 * P(st, 3, .1, .7) : 2 }); g.seg(O, add(O, [1, 0], ro), { color: '#94a3b8', w: 2.6, dash: true });
      done.forEach(({ k, a0, w, f }) => { if (f <= 0) return; const S = { O, a0, w: w * f }; g.poly([O, ...arc(S, ro * .94)], { fill: COL.out, fop: .24, color: COL.out, w: 2.4 }); if (f > .98) { const c = add(O, unit(a0 + w / 2), ro * .6); g.text(c[0], c[1], k.toUpperCase(), { fixed: true, anchor: 'm', color: COL.out, size: .95 }); } });
      if (n < 4) { g.seg(O, add(O, unit(m.dir), ro), { color: COL.go, w: 4 }); ship(add(O, unit(m.dir), ro), m.dir, .78); ship(m.p, m.dir, 1.05); } g.pt(...O, { r: 4, color: INK });
      g.text(O[0] - (W ? 0 : ro + .1), W ? O[1] - ro - .35 : -1.55, n < 4 ? '矢印の向き' : '曲がる角', { fixed: true, anchor: W ? 'm' : 'r', color: C.gray, size: .95 });
      const ex = W ? [O[0], -.75] : [cx - 1.5, -2.55]; if (n === 3 && st > 2.7) row(g, ...ex, [['1回転'], ['='], ['360°', COL.sum]]); if (n === 4 && st > 3.9) row(g, ...ex, [['180°×3', COL.sum], ['='], ['540°']]); if (n === 5 && st > 4.6) { row(g, ...ex, [['540°'], ['-'], ['360°', COL.out], ['='], ['180°', COL.sum]]); }
      names(g, q, [90 - q.c.w, 172, 230], st);
    },
    handles: true
  }
};
const Q = s => M.tri(s.b, s.c), STEPS = s => WAYS[s.k].steps(Q(s)), last = s => STEPS(s).length - 1;
const deg = (k, max, init, marks) => ({ key: k, label: `$${AN(k)}$`, name: `角${k}`, min: k === 'b' ? 50 : 40, max, step: 5, init, marks, reset: true, show: v => `${v}^\\circ` });
/** 点を動かしたときも、スライダーと同じように段階を最初に戻す */
const slide = (s, key, v) => { const t = MA.themes['j2-triangle-angles']; return MA.slide(t, s, t.params.find(p => p.key === key), v).set; };

MA.define({
  id: 'j2-triangle-angles', subject: 'J2', unit: '平行と合同',
  title: '三角形の内角の和が180°になるわけ',
  lead: '三角形の3つの角の和は、なぜいつも180°になるのかを、6通りの説明から選んで確かめる。',
  tag: '問い', expr: s => s.st >= last(s) ? `$${ABC}$<wbr>$\{\{\}=180^\\circ\}$` : `3つの角の和 $\{${ABC}\}$ は何度か。`,
  vary: `$${AN('b')}$ と $${AN('c')}$（$${AN('a')}$ は $30^\\circ$ より小さくしない）`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '説明', init: 'para', options: Object.entries(WAYS).map(([k, w]) => [k, w.name]) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => WAYS[s.k].ms[n] || 1600, steps: STEPS },
    deg('b', 100, 60, [50, 90, 100]), deg('c', 100, 50, [40, 90, 100])
  ],
  normalize: s => { const b = Math.max(50, Math.min(s.b, 180 - M.AMIN - s.c)); return { b, c: Math.min(s.c, 180 - M.AMIN - b) }; }, // ∠a が 30° より小さくなるときは、∠b を小さくする
  plots: [{
    ratio: .98, view: (s, w, h) => WAYS[s.k].view(Q(s), w, h), draw: (g, s) => WAYS[s.k].draw(g, Q(s), s.st),
    handles: s => { if (s.st > 0 || !WAYS[s.k].handles) return []; const q = Q(s); return [{ x: q.B[0], y: 0, name: '点Bを動かす', move: x => slide(s, 'b', M.ang([q.A[0] - x, q.A[1]])) }, { x: q.A[0], y: q.A[1], name: '点Aを動かす', move: (x, y) => slide(s, 'c', 180 - M.ang([x, Math.max(y, .1)])) }]; }
  }],
  readout: s => { const a = 180 - s.b - s.c; return s.st < last(s) ? [] : [[`$${ABC}$`, `$${a}+${s.b}+${s.c}=180\\,(^\\circ)$`, COL.sum], ...(s.k === 'ext' ? [[`外角 $${AN(R('ACD'))}$`, `$${a}+${s.b}=${a + s.b}\\,(^\\circ)$`, COL.out]] : [])]; },
  points: [
    '三角形の3つの内角の和は $180^\\circ$。',
    '三角形の外角は、それととなり合わない2つの内角の和に等しい。',
    '平行線をひくと、同位角や錯角を使って、角を同じ大きさのまま移せる。',
    '説明のしかたは、いくつもある。どれで考えても、和は $180^\\circ$ になる。'
  ],
  exercises: [
    { level: '基本', q: `${TRI} で、$\{${AN(R('A'))}=48^\\circ}$、$\{${AN(R('B'))}=75^\\circ}$ である。$${AN(R('C'))}$ の大きさと、頂点 $${R('C')}$ の外角の大きさを求めなさい。`, hint: '外角は、それととなり合わない2つの内角の和。',
      a: `<p>$${AN(R('C'))}=180^\\circ-(48^\\circ+75^\\circ)=57^\\circ$</p><p>頂点 $${R('C')}$ の外角は $48^\\circ+75^\\circ=123^\\circ$</p>`, show: { k: 'ext', st: 4 } },
    { level: '基本', q: `${TRI} で、$${AN(R('A'))}$ は $${AN(R('B'))}$ より $20^\\circ$ 大きく、$${AN(R('C'))}$ は $${AN(R('B'))}$ の2倍である。3つの角の大きさを、それぞれ求めなさい。`, hint: `$${AN(R('B'))}=x^\\circ$ として、3つの角の和の式をつくる。`,
      a: `<p>$${AN(R('B'))}=x^\\circ$ とすると、$(x+20)+x+2x=180$ より $x=40$</p><p>$${AN(R('A'))}=60^\\circ$、$${AN(R('B'))}=40^\\circ$、$${AN(R('C'))}=80^\\circ$</p>` },
    { level: '標準', q: `$${AN(R('A'))}=76^\\circ$ の ${TRI} で、$${AN(R('B'))}$ の二等分線と $${AN(R('C'))}$ の二等分線の交点を $${R('I')}$ とする。$${AN(R('BIC'))}$ の大きさを求めなさい。`, hint: `$${AN(R('B'))}$ と $${AN(R('C'))}$ は、1つずつは分からなくても、和なら分かる。`,
      a: `<p>$${AN(R('B'))}+${AN(R('C'))}=180^\\circ-76^\\circ=104^\\circ$</p><p>二等分した角の和は $${AN(R('IBC'))}+${AN(R('ICB'))}=\\dfrac{104^\\circ}{2}=52^\\circ$</p><p>$\\triangle${R('IBC')}$ の内角の和は $180^\\circ$ だから、$${AN(R('BIC'))}=180^\\circ-52^\\circ=128^\\circ$</p>` },
    { level: '標準', q: '「大きい三角形のほうが、3つの内角の和も大きい」と言った人がいる。この考えが正しくないわけを、自分の分かりやすい方法で説明しなさい。', hint: '三角形の大きさを変えても、変わらないことは何か。',
      a: `<p>（例1）どんな大きさの三角形でも、1つの頂点を通り、向かいの辺に平行な直線がひける。ほかの2つの角は、錯角でその頂点に移り、3つの角が一直線になる。だから、和はいつも $180^\\circ$。</p><p>（例2）辺にそって鉛筆を動かし、3つの角の分だけ続けて回すと、いつも反対の向きになる。辺が長くなっても、ずらす長さが変わるだけで、回る角は半回転のまま。だから、和はいつも $180^\\circ$。</p>`, show: { k: 'para', st: 4 } },
    { level: '発展', q: `$${AN(R('A'))}=50^\\circ$ の ${TRI} の紙がある。辺 $${R('AB')}$ 上の点 $${R('D')}$ と、辺 $${R('AC')}$ 上の点 $${R('E')}$ を結ぶ線分 $${R('DE')}$ を折り目として折ると、頂点 $${R('A')}$ が三角形の内側の点 $${R('F')}$ に重なった。$${AN(R('BDF'))}$ と $${AN(R('CEF'))}$ の大きさの和を求めなさい。`, hint: `折っても角の大きさは変わらないから、$${AN(R('ADE'))}=${AN(R('FDE'))}$、$${AN(R('AED'))}=${AN(R('FED'))}$。`,
      a: `<p>$\\triangle${R('ADE')}$ で、$${AN(R('ADE'))}+${AN(R('AED'))}=180^\\circ-50^\\circ=130^\\circ$</p><p>折って重なる角は等しいから、$${AN(R('ADF'))}+${AN(R('AEF'))}=130^\\circ\\times 2=260^\\circ$</p><p>$${AN(R('BDF'))}=180^\\circ-${AN(R('ADF'))}$、$${AN(R('CEF'))}=180^\\circ-${AN(R('AEF'))}$ だから、<br>和は $180^\\circ\\times 2-260^\\circ=100^\\circ$</p>` }
  ],
  thumb: { k: 'para', st: 4 }
});
})();
