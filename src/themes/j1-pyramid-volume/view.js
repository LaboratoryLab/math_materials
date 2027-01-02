(() => {
const { C, num, prog: P } = MA, M = MA.math['j1-pyramid-volume'], { R, N, SQ, dot, TH } = M;
// 色の意味：青＝求める角錐（水も、角錐1ぱい分の青）。緑・紫＝いっしょに分けた角錐（濃い面が底面）。赤＝頂点と高さ。灰＝角柱
const COL = [{ line: '#1e40af', lo: '#8fb0f5', hi: '#dbe6fd', base: '#5b86ea' }, { line: '#0a5f5b', lo: '#7cc4bb', hi: '#d5efeb', base: '#4fb3a7' }, { line: '#5b21b6', lo: '#b9a0f0', hi: '#e9e1fc', base: '#9d7cea' }];
const PRISM = { line: '#7c8ca5', lo: '#dfe6ef', hi: '#f5f7fb' }, WATER = [{ line: '#3b6fd4', lo: '#6fa3ee', hi: '#a9ccf8' }, { line: '#3b6fd4', lo: '#8bb8f3', hi: '#c3dcfb' }];
const RED = C.max, CUBE = '#7485a0', INK = '#22304d', GREY = '#52617a', F = { fixed: true, anchor: 'm' };
const land = (w, h) => w > h * 1.25, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), op = v => MA.round(v, 3), tex = MA.frac;
const hex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/** 画面の範囲。blend：u が 0 から 1 で a から b へ */
const box = (x0, x1, y0, y1) => ({ x: [x0, x1], y: [y0, y1], equal: true, pad: [8, 8, 8, 8] }), blend = (a, b, u) => box(...mix([...a.x, ...a.y], [...b.x, ...b.y], u));
/** 高さ h の立体（真ん中が原点）の、図での上下の半分の長さ */
const half = h => h * .457 + 1.75;
/** うすい板に切ってならべたときの範囲。高さ h が変わっても大きさはそのままで、真ん中に見せる */
const two = h => { const y = (h / 2 - R) * .914; return box(-10, 9.4, y - 7.2, y + 6.2); };
/** 2つの立体を左右にならべるときの置き場所 */
const LEFT = [-4.75, 0], RIGHT = [4.75, 0];

/** 点の列を全部ふくむ、いちばん小さい多角形（円柱・円錐の、見た目のふち） */
const hull = ps => { const s = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]), side = l => { const h = []; for (const p of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }; return [...side(s), ...side(s.reverse())]; };

/* ---------- 立体をかく道具 ---------- */
function scene(g, th) {
  const c = M.look(th), at = (p, o = [0, 0]) => { const q = c.at(p); return [q[0] + o[0], q[1] + o[1]]; }, see = S => M.normals(S).map(n => dot(n, c.eye) > 1e-6);
  const shade = (n, col) => hex(col.lo, col.hi, MA.clamp(.5 + .25 * n[2] + .62 * dot(n, [c.eye[1] * -.5 + c.eye[0] * .35, c.eye[0] * .5 + c.eye[1] * .35, 0]), 0, 1));
  /** 面をぬり、見えない辺を破線、見える辺を実線でかく。o：置き場所、v：濃さ、base：{ 底面の番号: 濃さ }、red：赤くする辺（高さ）、fine：辺をかかない細かい板 */
  const solid = (S, col, { o, v = 1, base = {}, red = [], hid = true, w = 2.6, fine } = {}) => {
    if (v <= 0) return; const Q = S.V.map(p => at(p, o)), ns = M.normals(S), on = see(S), isRed = e => red.some(r => r.includes(e.a) && r.includes(e.b));
    S.F.forEach((f, i) => { if (on[i]) g.poly(f.map(j => Q[j]), { fill: base[i] ? hex(shade(ns[i], col), col.base, base[i]) : shade(ns[i], col), fop: op(v), color: fine ? hex(col.line, col.lo, fine) : 'none', w: .6, op: fine ? op(v) : undefined }); });
    if (fine) return; const E = M.edges(S.F).map(e => ({ ...e, n: e.f.filter(i => on[i]).length, r: isRed(e) }));
    const put = (e, dash) => g.seg(Q[e.a], Q[e.b], { color: e.r ? RED : col.line, w: (e.r ? 4.6 : w) * (dash ? .65 : 1), dash, op: op(v) });
    if (hid) E.filter(e => !e.n).forEach(e => put(e, true)); E.filter(e => e.n && !e.r).forEach(e => put(e)); E.filter(e => e.n && e.r).forEach(e => put(e));
  };
  /** すけて見える入れ物・立方体の辺だけ。back：むこう側（破線）か、手前側。side：側面の番号のはじめ（円のときだけ。側面どうしの辺は、ふちに見える所だけかく） */
  const wire = (S, back, { o, v = 1, w = 2.2, side, skip = [] } = {}) => { if (v <= 0) return; const on = see(S); for (const e of M.edges(S.F)) { const n = e.f.filter(i => on[i]).length; if (!n !== back || skip.includes(`${Math.min(e.a, e.b)},${Math.max(e.a, e.b)}`) || side && n !== 1 && e.f.every(i => i >= side)) continue; g.seg(at(S.V[e.a], o), at(S.V[e.b], o), { color: CUBE, w: back ? 1.6 : w, dash: back && !side, op: op(back && side ? v * .5 : v) }); } };
  const dotAt = (p, o) => { const q = at(p, o); g.pt(q[0], q[1], { r: 5.5, color: RED }); };
  /** 点の名前。立体の真ん中 mid から遠ざかる向きに置く */
  const name = (p, t, mid = [0, 0, 0], color = RED) => { const q = at(p), m = at(mid), n = [q[0] - m[0], q[1] - m[1] + .8], l = Math.hypot(...n) || 1; g.text(q[0], q[1], t, { ...F, dx: n[0] / l * 1.1 * g.fs, dy: -n[1] / l * 1.1 * g.fs, color, bold: true }); };
  /** 高さ h：柱の、いちばん左に見えるたての辺を赤くする */
  const tall = (B, z0, h, o) => { const q = B.map(p => [at([...p, z0], o), at([...p, z0 + h], o)]).sort((m, n) => m[0][0] - n[0][0])[0]; g.seg(...q, { color: RED, w: 3.6 }); g.side(...q, 'h', { from: at([0, 0, z0 + h / 2], o), color: RED, bold: true, gap: 8 }); };
  return { ...c, at, solid, wire, dotAt, name, tall };
}
/** 角柱と角錐をならべ、同じ枚数のうすい板に切る。q0→q1：頂点の真下の点を動かして、角錐の板をずらす。立方体のときの続きで、底は z=-R */
function sliced(g, sc, u, h, h0, q0, q1) {
  const K = { side: P(u, 1, 0, .25), cut: P(u, 1, .28, .42), slide: P(u, 1, .5, 1) }, a = mix([0, 0], LEFT, K.side), b = mix([0, 0], RIGHT, K.side), box = M.prism(SQ, -R, h0 - R), q = mix(q0, q1, K.slide);
  if (K.cut < 1) { sc.wire(box, true, { o: a }); sc.solid(M.cone(SQ, -R, [...q0, h0 - R]), COL[0], { o: b, base: { 0: 1 }, red: q0[0] ? [[0, 4]] : [] }); sc.wire(box, false, { o: a, skip: K.side ? [] : ['0,4'] }); }
  if (K.cut > 0) for (const [S, col, o] of [[k => M.plate(SQ, k, h, -R), PRISM, a], [k => M.slab(SQ, q, k, h, -R), COL[0], b]]) for (let k = 0; k < N; k++) sc.solid(S(k), col, { o, v: K.cut, hid: false, w: 1.3 });
  if (K.cut >= 1) { sc.tall(SQ, -R, h, a); g.seg(sc.at([...q, h - R], b), sc.at([...q, -R], b), { color: RED, w: 3, dash: true }); }
  sc.dotAt([...q, h - R], b); if (K.cut >= 1) ['四角柱', '四角錐'].forEach((t, i) => g.text([a, b][i][0], sc.at([0, 0, -R])[1] - 2.8, t, { ...F, bold: true, color: i ? COL[0].line : GREY }));
}
const ONE = box(-5.2, 5.2, -5, 5), CUT = ['cube3', 'center6'], CUBE6 = M.prism(SQ, -R, R);
/** 立方体の1辺の長さ。はじめの向きのときだけ */
const sizes = (g, sc, s, red) => { if (Math.abs(s.th - TH) > 15) return; const q = [[-R, -R, R], [-R, -R, -R], [R, -R, -R], [R, R, -R]].map(p => sc.at(p)), from = [0, 0]; g.side(q[0], q[1], '6 cm', { from, color: red ? RED : INK, bold: red, gap: 8 }); g.side(q[1], q[2], '6 cm', { from, gap: 6 }); g.side(q[2], q[3], '6 cm', { from, gap: 6 }); };

/* ---------- 水を移す・三角柱・板で使う文 ---------- */
const SOLID = { sq: ['四角錐', '四角柱'], tri: ['三角錐', '三角柱'], disk: ['円錐', '円柱'] };
const THIN = (r, base) => `$h=${base}$ のときとくらべて、どの板の厚さも $${tex(r)}$ 倍。角柱も角錐も体積が $${tex(r)}$ 倍なので、$\\dfrac13$ のまま。`;
const ratio = n => { const b = M.blocks(n); return `角柱の \\frac{${b.step}}{${b.full}}（約 ${num(b.rate, 3)}）`; };

const WAYS = {
  /* ① 立方体を、1つのかどから、同じ四角錐3つに分ける */
  cube3: {
    name: '3つに分ける', ms: [0, 4600, 2400, 4600, 3000, 5200],
    view(s, w, h) { const three = land(w, h) ? box(-14.9, 14.9, -5.2, 5.2) : box(-9, 10.1, -10, 10); return s.st <= 3 ? blend(ONE, three, P(s.st, 2, 0, .7)) : s.st <= 4 ? blend(three, ONE, P(s.st, 4, .2, .75)) : blend(ONE, two(s.H), P(s.st, 5, 0, .25)); },
    steps: s => [
      '1辺 $6$ cm の立方体（高さ $6$ cm の四角柱）の中に、四角錐をつくる。頂点 $\\mathrm{O}$ は、底面のかどの真上。',
      '残りの部分も、$\\mathrm{O}$ を頂点とする2つの四角錐に分かれる（濃い面が底面）。立方体は、ちょうど3つに分かれた。',
      '3つを離す。大きさと形は、同じだろうか。',
      '底面が下になるようにたおして、$\\mathrm{O}$ の位置がそろうように回す。',
      '3つは、ぴったり重なる。同じ立体3つで立方体になるから、四角錐1つは立方体の $\\dfrac13$。',
      s.H === 6 ? 'うすい板に切ってずらすと、頂点を真ん中にしても、体積は変わらず $\\dfrac13$。<br>底面がほかの形のときは、「三角柱を分ける」で。' : THIN(s.H / 6, 6)
    ],
    draw(g, s) {
      const { st } = s, sc = scene(g, s.th); if (st > 4) return sliced(g, sc, st - 4, s.H, 6, [-R, -R], [0, 0]);
      const apart = P(st, 2, 0, .8), tip = P(st, 3, .03, .47), turn = P(st, 3, .52, .97), gather = P(st, 4, 0, .6), cube = st <= 1 ? 1 : P(st, 4, .7, 1), sp = land(g.w, g.h) ? [[0, 0], [-9.7, 0], [9.7, 0]] : [[-4.7, -4.85], [0, 4.85], [4.8, -4.85]], late = [];
      const S = [0, 1, 2].map(i => M.third(i, tip, turn)), seen = e => { const on = M.normals(CUBE6).map(n => dot(n, sc.eye) > 1e-6); return CUBE6.F.some((f, i) => on[i] && e.every(j => f.includes(j))); };
      sc.wire(CUBE6, true, { v: cube });
      // 立方体の中では、おくにあるものから。重ねるときは、青を手前にして、その後ろへ入れる
      for (const i of st > 3 ? [1, 2, 0] : M.order([0, 1, 2].map(i => M.third(i)), sc.eye)) {
        const o = mix(mix([0, 0], sp[i], apart), [0, 0], gather), k = j => P(st, 1, (i - 1 + j) / 2, (i - .5 + j) / 2), full = { o, base: { 0: 1 }, red: [[0, 4]] };
        if (!i || st >= 1) { if (st < 4 || !i) sc.solid(S[i], COL[i], full); sc.dotAt(S[i].V[4], o); continue; }
        // 底面をぬる → O と底面のかどを結ぶ → 四角錐
        const f = P(st, 1, (i - 1) / 2, (i - .75) / 2), l = P(st, 1, (i - .8) / 2, (i - .4) / 2), v = P(st, 1, (i - .4) / 2, i / 2), Q = S[i].V.map(p => sc.at(p, o)); if (!f) continue;
        g.poly(Q.slice(0, 4), { fill: COL[i].base, fop: op(.75 * f), color: COL[i].line, w: 2.6, op: op(f) });
        if (l > 0) for (const j of [0, 1, 2, 3]) { const line = () => g.seg(Q[4], mix(Q[4], Q[j], l), { color: j ? COL[i].line : RED, w: j ? 2.6 : 4.6 }); if (!j && seen(i === 1 ? [4, 7] : [4, 5])) late.push(line); else line(); }
        sc.solid(S[i], COL[i], { ...full, v });
      }
      sc.wire(CUBE6, false, { v: cube, skip: ['0,4', ...(st > 0 && st < 3 ? ['4,7', '4,5'] : [])].filter(k => k === '0,4' || P(st, 1, k === '4,7' ? .1 : .6, k === '4,7' ? .3 : .8) === 1) }); late.forEach(f => f());
      if (st <= 1) sc.name(M.P0.V[4], 'O'); if (st === 0) sizes(g, sc, s, true);
    }
  },
  /* ② 立方体を、真ん中の点から、同じ四角錐6つに分ける */
  center6: {
    name: '6つに分ける', ms: [0, 2600, 3200, 4200, 4200, 3000],
    view(s, w, h) { const six = land(w, h) ? box(-14.2, 14.2, -7.4, 7.4) : box(-9.7, 9.7, -10.6, 10.6), lift = box(-5.2, 5.2, -4.9, 7.9); return s.st <= 2 ? blend(ONE, six, P(s.st, 2, .3, .9)) : s.st <= 3 ? blend(six, ONE, P(s.st, 3, .55, 1)) : s.st <= 4 ? blend(ONE, lift, P(s.st, 4, .4, .9)) : blend(lift, two(s.H), P(s.st, 5, 0, .25)); },
    steps: s => [
      '1辺 $6$ cm の立方体の、真ん中の点を $\\mathrm{P}$ とする。',
      '$\\mathrm{P}$ と、すべてのかどを結ぶ。下の面を底面、$\\mathrm{P}$ を頂点とする四角錐ができる。',
      '立方体の面は6つなので、四角錐も6つ。離して見る。大きさと形は、同じだろうか。',
      '底面を下にすると、6つは、ぴったり重なる。だから、四角錐1つは立方体の $\\dfrac16$。',
      '$\\mathrm{P}$ は真ん中だから、高さは立方体の半分。高さが半分の四角柱は立方体の $\\dfrac36$ で、四角錐3つ分。だから、四角錐は四角柱の $\\dfrac13$。',
      s.H === 3 ? '同じ枚数のうすい板に切る。高さ $h$ を変えると、どの板の厚さも同じ割合で変わるので、$\\dfrac13$ のまま。' : THIN(s.H / 3, 3)
    ],
    draw(g, s) {
      const { st } = s, sc = scene(g, s.th), low = M.prism(SQ, -R, 0), O = [0, 0]; if (st > 4) return sliced(g, sc, st - 4, s.H, 3, O, O);
      const PY = M.cone(SQ, -R, [0, 0, 0]), me = { base: { 0: 1 } };
      if (st <= 1) {
        const l = P(st, 1, .05, .5), v = P(st, 1, .55, .95); sc.wire(CUBE6, true); if (l) for (const p of CUBE6.V) g.seg(sc.at([0, 0, 0]), sc.at(p.map(x => x * l)), { color: COL[0].line, w: 1.8, op: .75 }); sc.solid(PY, COL[0], { ...me, v }); sc.wire(CUBE6, false); sc.dotAt([0, 0, 0]);
        const q = sc.at([0, 0, 0]); g.text(q[0], q[1], 'P', { ...F, dy: -1.15 * g.fs, color: RED, bold: true }); if (st === 0) sizes(g, sc, s); return;
      }
      if (st <= 3) {
        const v = P(st, 2, 0, .25), go = P(st, 2, .3, .95), turn = P(st, 3, .03, .5), back = P(st, 3, .55, .97), sp = land(g.w, g.h) ? [[0, -3.6], [0, 3.6], [-9.4, 3.6], [9.4, 3.6], [-9.4, -3.6], [9.4, -3.6]] : [[0, -6.6], [0, 6.6], [4.8, 1.9], [4.8, -2.4], [-4.8, 1.9], [-4.8, -2.4]];
        const k = i => [0, 0, 1, 2, 2, 1][i], L = M.order([0, 1, 2, 3, 4, 5].map(i => M.move(M.sixth(i), M.mid(i))), sc.eye), home = sc.at(M.mid(0)); if (back) L.sort((i, j) => (j === 0 ? -1 : 0) - (i === 0 ? -1 : 0));
        sc.wire(CUBE6, true, { v: 1 - go }); for (const i of L) { const o = mix(mix(sc.at(M.mid(i)), sp[i], go), home, back), S = M.sixth(i, turn); sc.solid(S, COL[k(i)], { ...me, o, v: i ? v : 1 }); if (go > .3) sc.dotAt(S.V[4], o); } return sc.wire(CUBE6, false, { v: 1 - v });
      }
      const cube = P(st, 4, 0, .15), cut = P(st, 4, .18, .35), up = 3.2 * P(st, 4, .42, .95), top = M.prism(SQ, up, R + up);
      sc.wire(low, true, { v: cube, skip: ['4,7', '6,7', '5,6', '4,5'] }); sc.solid(PY, COL[0], me); if (!up || up > 2.6) sc.dotAt([0, 0, 0]); // 持ち上げる途中は、上の箱のかげになる
      if (!up) { sc.wire(CUBE6, true, { v: cube, skip: [] }); sc.wire(CUBE6, false, { v: cube }); if (cut) g.poly([0, 1, 2, 3].map(i => sc.at(low.V[4 + i])), { fill: PRISM.lo, fop: op(.5 * cut), color: CUBE, w: 2.2, op: op(cut) }); return; }
      const on = M.normals(low).map(n => dot(n, sc.eye) > 1e-6); low.F.forEach((f, i) => { if (on[i]) g.poly(f.map(j => sc.at(low.V[j])), { fill: PRISM.lo, fop: .35, color: 'none' }); }); sc.wire(low, false); sc.solid(top, PRISM, { hid: false, w: 2.2 });
    }
  },
  /* ③ 水を移す（実験） */
  water: {
    name: '水を移す', ms: [0, 5600, 4600, 4600],
    view(s, w, h) { const a = s.h, y = -half(a), one = box(-6, 6, y - .5, -y + .9), b = box(-5.4, 7.6, y - .4, a * 1.37 + 1.75 + .9); return blend(one, b, P(s.st, 1, 0, .14)); },
    steps: s => { const [k, p] = SOLID[s.base]; return [
      `底面と高さが同じ、${k}の容器と${p}の容器。${k}に水をいっぱい入れて${p}へ移すと、何ばいでいっぱいになるか。`,
      `1ぱい目。${k}の先のせんをぬいて、水を${p}へ移す。まだ、いっぱいにならない。`,
      '2はい目。まだ、いっぱいにならない。',
      `3ばい目で、ちょうどいっぱい。${k}は${p}の $\\dfrac13$。<br>これは実験。わけは「3つに分ける」「三角柱を分ける」で。`]; },
    draw(g, s) {
      const { st, h } = s, sc = scene(g, TH), B = M.BASE[s.base].B, z = -h / 2, i = Math.ceil(st - 1e-9), x = st - i + 1, disk = s.base === 'disk', lift = P(st, 1, 0, .2) * (h + .7), a = z + lift;
      // 1つの段階の中で：持ち上げる（1ぱい目だけ）→ いっぱいに入れる → せんをぬいて移す
      const t0 = i === 1 ? .22 : 0, rest = i ? MA.clamp((x - t0) / .16, 0, 1) - MA.clamp((x - t0 - .24) / (.72 - t0), 0, 1) : 0, done = i ? i - 1 + MA.clamp((x - t0 - .24) / (.72 - t0), 0, 1) : 0, flow = rest > 0 && done > i - 1 && done < i;
      const tank = M.prism(B, z, -z), cup = (k, v = a) => M.cone(M.shrink(B, [0, 0], k), v + h * k, [0, 0, v]), side = disk ? 2 : 0;
      const fill = (S, col, from) => { const on = M.normals(S).map(n => dot(n, sc.eye) > 1e-6); if (!disk) return sc.solid(S, col, { v: .9, hid: false, w: 1.6 }); g.poly(hull(S.V.map(p => sc.at(p))), { fill: col.lo, fop: .9, color: 'none' }); S.F.slice(0, from).forEach((f, j) => { if (on[j]) g.poly(f.map(q => sc.at(S.V[q])), { fill: col.hi, fop: .9, color: col.line, w: 1.6 }); }); };
      sc.wire(tank, true, { side }); for (let j = 0; j < 3; j++) { const d = MA.clamp(done - j, 0, 1); if (d > 0) fill(M.prism(B, z + j * h / 3, z + (j + d) * h / 3), WATER[j % 2], 2); }
      if (flow) { const p = sc.at([0, 0, a]), q = sc.at([0, 0, z + done * h / 3]); g.seg(p, q, { color: WATER[0].lo, w: 6 }); }
      const C0 = cup(1);
      if (lift) { sc.wire(tank, false, { side }); if (rest > 0) fill(cup(M.depth(rest)), WATER[0], 1); blue(C0, false); } else { blue(C0, true); sc.wire(tank, false, { side }); }
      function blue(S, all) { const on = M.normals(S).map(n => dot(n, sc.eye) > 1e-6); for (const e of M.edges(S.F)) { const n = e.f.filter(j => on[j]).length; if (!n && !all || disk && n !== 1 && !e.f.includes(0)) continue; g.seg(sc.at(S.V[e.a]), sc.at(S.V[e.b]), { color: COL[0].line, w: n ? 2.6 : 1.7, dash: !n }); } }
      if (!flow && (lift || !i)) { const p = sc.at([0, 0, a]); g.pt(p[0], p[1], { r: 5, color: INK }); }
      const right = Math.max(...B.map(p => sc.at([...p, 0])[0])) + .35; ['1ぱい目', '2はい目', '3ばい目'].forEach((n, j) => { if (done >= j + 1) g.text(right, sc.at([0, 0, z + (j + .5) * h / 3])[1], n, { ...F, anchor: 'l', color: COL[0].line, bold: true }); });
      if (!i || x === 1 || !lift) sc.tall(disk ? [[sc.eye[1] * R / Math.cos(M.EL), -sc.eye[0] * R / Math.cos(M.EL)]] : B, z, h);
    }
  },
  /* ④ 板を重ねる */
  plates: {
    name: '板を重ねる', ms: [0, 2400, 1800, 2400, 6000],
    view: s => box(-10.2, 9.5, -half(s.h) - 2, half(s.h) + 2.4),
    steps: () => [
      '底面と高さが同じ、四角柱と四角錐。四角錐を、うすい正方形の板を重ねた形とみる。',
      '高さを $3$ つに分けて、板 $3$ 枚で考える。四角錐のふち（太い線）はまっすぐなので、板の1辺は、同じ分ずつ大きくなる。',
      '小さいブロックで数える。四角錐の板は、上から $1,\\ 4,\\ 9$ で $14$ こ。四角柱の板は、どれも $9$ こで $27$ こ。',
      '板を $6$ 枚にふやす。階段のはみ出しが小さくなって、四角錐に近づく。',
      `$100$ 枚で約 $${num(M.blocks(100).rate, 3)}$、$1000$ 枚で約 $${num(M.blocks(1000).rate, 4)}$。$\\dfrac13=0.333\\cdots$ に近づく。<br>ちょうど $\\dfrac13$ になるわけは「3つに分ける」で。`
    ],
    draw(g, s) {
      const { st, h } = s, sc = scene(g, TH), z = -h / 2, y = half(h), full = M.prism(SQ, z, -z), pyr = M.cone(SQ, z, [-R, -R, -z]), grid = P(st, 2, .05, .45);
      /** n 枚の板。v：濃さ。6枚までは、ブロックの境目もかく */
      const pile = (n, v) => { if (v <= 0) return; const fine = n > 12 && MA.clamp(.35 + n / 180, .4, .85), w = n > 6 ? 1 : 1.7, bl = n <= 6 && st > 1 ? v * (n === 3 ? grid : 1) : 0, line = (p, q, o, c) => g.seg(sc.at(p, o), sc.at(q, o), { color: c, w: 1, op: op(bl * .8) });
        const marks = (k, a, b, o, c, lid) => { for (let i = 1; i < k; i++) { const u = -R + i * 6 / n, e = -R + k * 6 / n; line([u, -R, a], [u, -R, b], o, c); line([e, u, a], [e, u, b], o, c); if (lid) { line([u, -R, b], [u, e, b], o, c); line([-R, u, b], [e, u, b], o, c); } } };
        sc.solid(full, PRISM, { o: LEFT, v, hid: false, w: 1.8 }); for (let j = 1; j < n; j++) g.poly([[-R, -R], [R, -R], [R, R]].map(p => sc.at([...p, z + j * h / n], LEFT)), { close: false, color: fine ? hex(PRISM.line, PRISM.hi, fine) : PRISM.line, w: fine ? .6 : w, op: op(v) });
        for (let j = n; j >= 1; j--) { const S = M.stair(n, j, h, z), a = S.V[0][2], b = S.V[4][2]; sc.solid(S, COL[0], { o: RIGHT, v, hid: false, w, fine }); if (bl) { marks(n, a, b, LEFT, PRISM.line, j === 1); marks(j, a, b, RIGHT, COL[0].line, true); } } };
      const first = P(st, 1, .15, .75);
      if (first < 1) { sc.solid(full, PRISM, { o: LEFT, hid: false, w: 2.2 }); sc.solid(pyr, COL[0], { o: RIGHT, base: { 0: 1 }, hid: !first }); }
      const L = [[3, st <= 1 ? first : 1], [6, P(st, 3, .1, .8)], [12, P(st, 4, .05, .2)], [25, P(st, 4, .28, .42)], [50, P(st, 4, .5, .64)], [100, P(st, 4, .72, .88)]], k = L.reduce((q, [, u], i) => u > 0 ? i : q, -1);
      if (k >= 0) { const [n, u] = L[k]; if (u < 1 && k) { pile(n, 1); pile(L[k - 1][0], 1 - u); } else pile(n, u); if (n <= 12) g.seg(sc.at([-R, -R, -z], RIGHT), sc.at([R, -R, z], RIGHT), { color: INK, w: 3.4, op: op(u) });
        const m = u === 1 || !k ? n : L[k - 1][0], b = M.blocks(m), sum = m <= 6 ? MA.range(1, m).map(i => i * i).join('+') : `1+4+9+…+${m * m}`; if (grid === 1 && (u === 1 || u < .5)) { const t = (x, yy, v, o) => g.text(x, yy, v, { ...F, bold: true, ...o });
          t(RIGHT[0], -y - .9, m < 100 ? `${sum}=${b.step}` : `${b.step} こ`, { color: COL[0].line, size: m === 6 ? .88 : 1 }); t(LEFT[0], -y - .9, m < 100 ? `${m * m}×${m}=${b.full}` : `${b.full} こ`, { color: GREY }); t(0, y + 1.1, `${m} 枚：${ratio(m)}`, { color: RED, size: 1.05 }); } }
      if (st < 1.2) { g.text(LEFT[0], -y - .9, '四角柱', { ...F, color: GREY, bold: true }); g.text(RIGHT[0], -y - .9, '四角錐', { ...F, color: COL[0].line, bold: true }); } sc.tall(SQ, z, h, LEFT);
    }
  },
  /* ⑤ 三角柱を、体積の等しい三角錐3つに分ける。どの角錐でも 1/3 になるわけ */
  prism3: {
    name: '三角柱を分ける', ms: [0, 4200, 5200, 3600, 4400, 5600],
    view(s, w, h) { const y = half(s.h), one = box(-5.4, 5.4, -y - .9, y + .9), two = box(-9.3, 9.1, -y - 1.5, y + 1.1), d = y + .1, three = land(w, h) ? box(-14, 14.2, -y - .6, y + .6) : box(-9.6, 9.6, -2 * y - .2, 2 * y + .2);
      return s.st <= 1 ? blend(one, three, P(s.st, 1, .35, .9)) : s.st <= 3 ? blend(three, two, P(s.st, 2, .1, .3)) : s.st <= 4 ? blend(two, one, P(s.st, 4, .1, .45)) : blend(one, box(-9.8, 9.6, -y - 1.5, y + 1.1), P(s.st, 5, .2, .45)); },
    steps: () => [
      '三角柱の中に、底面も高さも同じ三角錐（青）をつくる。頂点は $\\mathrm{O}$。',
      '残りを、もう1回切ると、緑と紫の三角錐になる。三角柱は、3つの三角錐に分かれた。体積はどうだろうか。',
      '青をうすい板に切ってずらす。どの板の大きさも変わらない。だから、底面と高さが同じなら、頂点の場所がちがっても体積は同じ。',
      '青と緑は、底面が三角柱の下の面と上の面で、合同。高さも同じ $h$ だから、体積は同じ。',
      '緑の底面を、横の面のほうとみる。緑と紫の底面（濃い面）は長方形の半分ずつで合同、頂点はどちらも $\\mathrm{O}$ で高さも同じ。体積は同じ。',
      '3つとも同じ体積なので、三角錐は三角柱の $\\dfrac13$。どの多角形も三角形に分けられるから、どの角錐でも $\\dfrac13$。'
    ],
    draw(g, s) {
      const { st, h } = s, LEFT = [-4.2, 0], RIGHT = [4.2, 0], sc = scene(g, s.th), D = M.split(h), T = M.prism(M.TRI, -h / 2, h / 2), y = half(h), PC = land(g.w, g.h), O = [0, 0], sp = PC ? [[-9.6, 0], [0, 0], [9.6, 0]] : [[-4.9, -y * .93], [0, y * .93], [4.9, -y * .93]];
      const B = { S: D.blue, c: COL[0], base: { 0: 1 }, red: [[0, 3]] }, G = { S: D.green, c: COL[1], base: { 0: 1 }, red: [[2, 3]] }, V = { S: D.violet, c: COL[2], base: {}, red: [] };
      /** くっついたままの三角錐を、おくから */
      const group = (L, o) => M.order(L.map(q => q.S), sc.eye).forEach(i => sc.solid(L[i].S, L[i].c, { o: L[i].o || o, v: L[i].v ?? 1, base: L[i].base, red: L[i].red })), frame = (o, v, skip, f) => { sc.wire(T, true, { o, v }); f(); sc.wire(T, false, { o, v, skip }); };
      const hText = (p, q, o) => g.side(sc.at(p, o), sc.at(q, o), 'h', { from: sc.at([0, 0, 0], o), color: RED, bold: true, gap: 8 }), { A, C: c, F: f } = D.at;
      if (st <= 1) {
        const v = P(st, 1, .03, .3), a = P(st, 1, .4, .97), w = 1 - P(st, 1, .3, .45); sc.wire(T, true, { v: w });
        group([{ ...B, o: mix(O, sp[0], a) }, { ...G, v, o: mix(O, sp[1], a), red: [], base: {} }, { ...V, v, o: mix(O, sp[2], a) }], O); sc.wire(T, false, { v: w, skip: ['0,3'] }); sc.dotAt(D.at.O, mix(O, sp[0], a));
        if (st === 0) { sc.name(D.at.O, 'O'); hText(A, D.at.O, O); } return;
      }
      if (st <= 2) {
        const o = mix(sp[0], LEFT, P(st, 2, 0, .2)), v = 1 - P(st, 2, 0, .1), r = mix(o, RIGHT, P(st, 2, .24, .44)), cut = P(st, 2, .48, .6), u = P(st, 2, .66, .98), [qa] = M.TRI, q = mix(qa, [0, 0], u);
        sc.solid(G.S, G.c, { o: sp[1], v }); sc.solid(V.S, V.c, { o: sp[2], v }); const two = [o, ...(P(st, 2, .24, .44) ? [r] : [])];
        for (const p of two) { if (cut < 1) sc.solid(B.S, B.c, { o: p, base: B.base, red: B.red }); if (cut) for (let k = 0; k < N; k++) sc.solid(M.slab(M.TRI, p === r ? q : qa, k, h, -h / 2), COL[0], { o: p, v: cut, hid: false, w: 1.3 }); }
        if (cut === 1) { const t = [...q, h / 2], b = [...q, -h / 2], l = [D.at.O, A]; [[l, o], [[t, b], r]].forEach(([[m, n], p]) => { g.seg(sc.at(m, p), sc.at(n, p), { color: RED, w: 3, dash: true }); }); hText(A, D.at.O, o); sc.dotAt(t, r); } return sc.dotAt(D.at.O, o);
      }
      if (st <= 3) {
        const back = P(st, 3, 0, .18), w = P(st, 3, .2, .4), v = P(st, 3, .35, .65), all = { o: LEFT, base: B.base, red: B.red };
        frame(LEFT, w, ['0,3'], () => { sc.solid(B.S, B.c, all); if (back < 1) for (let k = 0; k < N; k++) sc.solid(M.slab(M.TRI, M.TRI[0], k, h, -h / 2), COL[0], { o: LEFT, v: 1 - back, hid: false, w: 1.3 }); });
        frame(RIGHT, w, v ? ['2,5'] : [], () => { if (back < 1) for (let k = 0; k < N; k++) sc.solid(M.slab(M.TRI, [0, 0], k, h, -h / 2), COL[0], { o: RIGHT, v: 1 - back, hid: false, w: 1.3 }); sc.solid(G.S, G.c, { o: RIGHT, v, base: G.base, red: G.red }); });
        [[D.at.O, A, LEFT, 1], [c, f, RIGHT, v]].forEach(([p, q, o, k]) => { if (k < 1) return; hText(p, q, o); sc.dotAt(p, o); }); return;
      }
      const foot = () => { const t = M.foot(h), p = sc.at(D.at.O), q = sc.at(t), e = P(st, 4, .78, .97); if (e) { g.seg(p, mix(p, q, e), { color: RED, w: 4 }); if (e === 1) g.angle(q, p, sc.at(D.at.E), { right: true, r: 20, color: RED }); } };
      if (st <= 4) {
        const out = 1 - P(st, 4, 0, .15), o = mix(RIGHT, O, P(st, 4, .1, .42)), v = P(st, 4, .44, .64), b = P(st, 4, .64, .76); frame(LEFT, out, ['0,3'], () => sc.solid(B.S, B.c, { o: LEFT, v: out, base: B.base, red: B.red }));
        sc.wire(T, true, { o }); group([{ ...G, base: { 0: 1 - b, 3: b }, red: b ? [] : G.red }, { ...V, v, base: { 0: b } }], o); sc.wire(T, false, { o, skip: b ? [] : ['2,5'] }); if (st > 3.45) { foot(); sc.dotAt(D.at.O, o); if (v === 1) sc.name(D.at.O, 'O'); } return;
      }
      const L5 = [-4.7, 0], R5 = [4.7, 0], o = mix(O, L5, P(st, 5, .2, .42)), v = P(st, 5, 0, .15), v5 = P(st, 5, .45, .58), gap = .55 * P(st, 5, .72, .98), w5 = v5 * (1 - P(st, 5, .66, .74)), K = M.fan(h), T5 = M.prism(M.PENTA, -h / 2, h / 2);
      sc.wire(T, true, { o }); group([{ ...B, v, red: [] }, { ...G, base: {}, red: [] }, { ...V, base: {} }], o); sc.wire(T, false, { o }); sc.dotAt(D.at.O, o);
      // 五角柱の中の五角錐 → 底面の対角線で、3つの三角錐に分けて離す
      sc.wire(T5, true, { o: R5, v: w5 }); for (const i of M.order(K.map(q => q.prism), sc.eye)) { const d = [...K[i].out.map(x => x * gap), 0], S = M.move(K[i].cone, d); sc.solid(S, COL[0], { o: R5, v: v5, base: { 0: 1 } }); if (v5 === 1 && (gap || !i)) sc.dotAt(S.V[3], R5); } sc.wire(T5, false, { o: R5, v: w5 });
      if (v5 === 1) [[L5, '三角柱', GREY], [R5, '五角錐', COL[0].line]].forEach(([p, t, color]) => g.text(p[0], -y - .8, t, { ...F, bold: true, color }));
    }
  }
};
const STEPS = s => WAYS[s.k].steps(s), last = s => STEPS(s).length - 1, isCut = s => CUT.includes(s.k), start = s => s.k === 'center6' ? 3 : 6;

const slider = (key, o) => ({ key, label: '$h$（高さ）', name: 'h', min: 3, max: 9, step: 1, init: 6, marks: [3, 6, 9], show: v => `${v}\\ \\text{cm}`, ...o });
MA.define({
  id: 'j1-pyramid-volume', subject: 'J1', unit: '空間図形',
  title: '角錐の体積が角柱の1/3になるわけ',
  lead: '角錐の体積は、なぜ底面と高さが同じ角柱の1/3になるのか。立方体や三角柱を分ける、水を移す、板を重ねるなど、5通りの説明から選んで確かめる。',
  tag: '問い',
  expr: s => { const [k, p] = s.k === 'water' && s.base === 'disk' ? SOLID.disk : ['角錐', '角柱']; return `${k}の体積は、底面と高さが同じ${p}の何倍か。${s.st >= last(s) ? '<wbr><b>$\\dfrac13$ 倍</b>' : ''}`; },
  vary: s => isCut(s) ? s.st < last(s) ? '立体を見る向き' : '$h$（四角柱と四角錐の高さ）と、見る向き' : s.k === 'water' ? '底面の形と、$h$（2つの容器の高さ）' : s.k === 'plates' ? '$h$（四角柱と四角錐の高さ）' : '$h$（三角柱の高さ）と、見る向き',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '説明', init: 'cube3', options: Object.entries(WAYS).map(([k, w]) => [k, w.name]) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => WAYS[s.k].ms[n] || 2000, steps: STEPS },
    { key: 'base', type: 'choice', label: '底面', init: 'sq', options: [['sq', '正方形'], ['tri', '三角形'], ['disk', '円']], when: s => s.k === 'water' },
    slider('h', { reset: true, when: s => !isCut(s) }), slider('H', { when: s => isCut(s) && s.st >= last(s) }),
    { key: 'th', label: '見る向き', name: '見る向き', min: TH - 180, max: TH + 180, step: 10, init: TH, marks: [[TH - 90, ''], [TH, 'はじめ'], [TH + 90, '']], show: v => v === TH ? '\\text{はじめ}' : `\\text{${v < TH ? '左' : '右'}へ }${Math.abs(v - TH)}^\\circ`, when: s => isCut(s) || s.k === 'prism3' }
  ],
  // 立方体で考えている間は、高さを変えない（H は最後の段階だけ）
  normalize: s => isCut(s) && s.st <= last(s) - 1 ? { H: start(s) } : {},
  plots: [{ ratio: 1.08, view: (s, w, h) => WAYS[s.k].view(s, w, h), draw: (g, s) => WAYS[s.k].draw(g, s) }],
  table: s => {
    if (s.k === 'plates') return s.st < last(s) ? null : { title: '四角柱をもとにした割合', rows: [3, 6, 12, 100].map(n => { const b = M.blocks(n); return [`$${n}$ 枚`, { calc: `n${n}`, label: `$\\dfrac{${b.step}}{${b.full}}$`, value: `$${num(b.rate, 3)}$` }]; }) };
    if (s.st < (isCut(s) ? last(s) - 1 : last(s))) return null;
    const h = isCut(s) ? s.H : s.h, b = s.k === 'water' ? s.base : s.k === 'prism3' ? 'tri' : 'sq', [k, p] = SOLID[b], S = { sq: '6\\times6', tri: '18', disk: '9\\pi' }[b], val = x => b === 'disk' ? `${num(x / Math.PI)}\\pi` : num(x), V = M.BASE[b].S * h;
    return { title: `体積（${b === 'tri' ? '底面積 $18$ cm²、' : b === 'disk' ? '底面の半径 $3$ cm、' : ''}$h=${h}$）`, rows: [[s.k === 'cube3' && h === 6 ? '立方体' : p, { calc: 'p', label: `$${S}\\times${h}$`, value: `$${val(V)}$ cm³` }], [`<span style="color:${C.main}">${k}</span>`, { calc: 'c', label: `$\\dfrac13\\times${S}\\times${h}$`, value: `$${val(V / 3)}$ cm³` }]] };
  },
  thumb: { k: 'cube3', st: .72 },
  points: [
    '<b>角錐の体積は、底面と高さが同じ角柱の $\\dfrac13$。</b><br>底面積を $S$、高さを $h$ とすると $V=\\dfrac13Sh$',
    '高さは、頂点から底面に<b>垂直</b>にはかる。頂点が底面の真ん中の上になくてもよい。',
    'どの多角形も三角形に分けられるので、どの角錐でも $\\dfrac13$。円錐も、円柱の $\\dfrac13$。',
    '説明のしかたは、いくつもある。どれで考えても $\\dfrac13$ になる。'
  ],
  exercises: [
    { level: '基本', q: '底面が1辺 $5$ cm の正方形で、高さが $9$ cm の正四角錐の体積を求めなさい。', hint: '底面と高さが同じ四角柱の体積の $\\dfrac13$。',
      a: '<p>四角柱の体積は $5\\times5\\times9=225$（cm³）</p><p>$\\dfrac13\\times225=75$（cm³）</p>' },
    { level: '基本', q: '底面が、底辺 $6$ cm、高さ $4$ cm の三角形で、高さが $7$ cm の三角錐の体積を求めなさい。', hint: '先に底面積を求める。底面の三角形の高さと、三角錐の高さを区別する。',
      a: '<p>底面積は $\\dfrac12\\times6\\times4=12$（cm²）</p><p>$\\dfrac13\\times12\\times7=28$（cm³）</p>' },
    { level: '標準', q: '底面が1辺 $6$ cm の正方形で、高さが $9$ cm の正四角錐の形をした容器に、水をいっぱいに入れる。この水を、底面が1辺 $6$ cm の正方形の、四角柱の形をした空の容器に移すと、水の深さは何 cm になるか。', hint: '底面が同じで高さも $9$ cm の四角柱なら、水の体積はその $\\dfrac13$。',
      a: '<p>水の体積は、底面が同じで高さ $9$ cm の四角柱の $\\dfrac13$。</p><p>底面が同じだから、深さも $9$ cm の $\\dfrac13$ で $3$ cm</p>', show: { k: 'water', h: 9, st: 1 } },
    { level: '標準', q: '「正四角錐を真横から見ると三角形で、四角柱の長方形の半分。だから、体積も四角柱の半分」と考えた人がいる。この考えが正しくないわけを、自分の分かりやすい方法で説明しなさい。', hint: '例えば、四角錐を高さの半分の所で、底面に平行に切ってみる。切り口の広さは、底面の何倍だろうか。',
      a: '<p>（例1）底面に平行に切ると、真横から見た幅が底面の半分の所では、広さは $\\dfrac14$ しかない。どの高さでも、幅の割合より広さの割合のほうが小さいので、体積は半分より小さい。</p><p>（例2）立方体は、同じ四角錐 $3$ つに分けられる。だから、四角錐1つは立方体の半分ではなく $\\dfrac13$。</p>' },
    { level: '発展', q: '1辺 $6$ cm の立方体 $\\mathrm{ABCD\\text{-}EFGH}$ から、4つの三角錐 $\\mathrm{B\\text{-}ACF}$、$\\mathrm{D\\text{-}ACH}$、$\\mathrm{E\\text{-}AFH}$、$\\mathrm{G\\text{-}CFH}$ を切り取ると、三角錐 $\\mathrm{A\\text{-}CFH}$ が残る。三角錐 $\\mathrm{A\\text{-}CFH}$ の体積は、立方体の体積の何倍か。', hint: '三角錐 $\\mathrm{B\\text{-}ACF}$ は、底面を三角形 $\\mathrm{ABC}$ とみると、高さが $\\mathrm{BF}$。',
      a: '<p>三角錐 $\\mathrm{B\\text{-}ACF}$ の体積は $\\dfrac13\\times\\Bigl(\\dfrac12\\times6\\times6\\Bigr)\\times6=36$（cm³）。ほかの3つも同じ。</p><p>残りは $216-36\\times4=72$（cm³）</p><p>$\\dfrac{72}{216}=\\dfrac13$ だから、$\\dfrac13$ 倍</p>' }
  ]
});
})();
