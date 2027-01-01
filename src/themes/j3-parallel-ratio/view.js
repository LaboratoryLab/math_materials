(() => {
const { C, num, prog } = MA, M = MA.math['j3-parallel-ratio'], { add, sub, lerp, ang } = M, INK = C.ink, D2 = Math.PI / 180;
// 色の意味：青＝AB の辺と対応する辺、緑＝AC の辺と対応する辺、だいだい＝平行な辺。角は 紫の1本の弧／赤紫の2本の弧
const COL = { l: C.main, r: C.min, b: C.max }, T1 = '#d9e2ef', T2 = '#f6e7c8', R = t => `\\mathrm{${t}}`, seg = t => `$${R(t)}$`, N = s => Math.ceil(s.st - 1e-6), PAR = ['DE', 'BC'].map(R).join('\\,/\\!/\\,');

/* ---------- 部品 ---------- */
const px = (g, v) => v * g.fs / g.kx;
const put = (g, p, t, a, gap = 1, o = {}) => g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: Math.cos(a * D2) * gap * g.fs, dy: -Math.sin(a * D2) * gap * g.fs, ...o });
/** 角 p-O-q の印。n：弧の本数。op：濃さ */
const sector = (O, p, q) => { const a0 = ang(sub(p, O)); let w = ang(sub(q, O)) - a0; while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; return { O, a0, w }; };
const arc = (S, r) => MA.range(0, 1, .05).map(t => [S.O[0] + r * Math.cos(S.a0 + S.w * t), S.O[1] + r * Math.sin(S.a0 + S.w * t)]);
const mark = (g, S, n, r, o = {}) => { const c = n === 1 ? C.sub : C.accent, op = o.op ?? 1; if (op <= 0) return; g.poly([S.O, ...arc(S, r)], { color: 'none', fill: c, fop: .24 * op }); for (let i = 0; i < n; i++) g.poly(arc(S, r - i * px(g, .24)), { close: false, color: c, w: 2.6, op }); if (o.edge) { const e = a => [S.O[0] + 1.5 * r * Math.cos(a), S.O[1] + 1.5 * r * Math.sin(a)]; g.poly([e(S.a0), S.O, e(S.a0 + S.w)], { close: false, color: c, w: 3.6, op }); } };
/** 平行の印。k 本 */
const chev = (g, p, a, k = 1, op = 1, color = C.gray) => { if (op <= 0) return; const z = px(g, .34), d = [Math.cos(a), Math.sin(a)], e = [-d[1], d[0]]; for (let i = 0; i < k; i++) { const c = add(p, d, (i - (k - 1) / 2) * z * 1.3), b = add(c, d, -z); g.poly([add(b, e, z), add(c, d, z * .4), add(b, e, -z)], { close: false, color, w: 2.8, op }); } };
/** 三角形 [頂点, 左下, 右下] の3つの辺を、対応の色でかく */
const sides = (g, [a, l, r], op = 1, w = 5) => { if (op > 0) g.seg(a, l, { color: COL.l, w, op }).seg(a, r, { color: COL.r, w, op }).seg(l, r, { color: COL.b, w, op }); };
const piece = (g, t, fill, op = 1) => g.poly(t, { fill: '#fff', fop: op, color: 'none' }).poly(t, { fill, fop: op, color: INK, w: 2.6, op });
/** 比の数。丸で囲んで、線分の外側（from と反対の側）に置く */
const rat = (g, p, q, t, from, color) => { const m = lerp(p, q, .5), d = sub(q, p), L = Math.hypot(...d); let n = [d[1] / L, -d[0] / L]; if (n[0] * (from[0] - m[0]) + n[1] * (from[1] - m[1]) > 0) n = [-n[0], -n[1]]; const c = add(m, n, px(g, 1.12)); g.circle(c, px(g, .72), { color, w: 2, fill: '#fff', fop: 1 }); g.text(c[0], c[1], String(t), { fixed: true, anchor: 'm', color, bold: true, size: .95 }); };
/** 部品を線分 pq の上にならべる */
const bar = (g, p, q, list, color) => { const L = M.dist(p, q), e = px(g, .3) / L, end = Math.max(...list.map(x => x[1])), at = z => lerp(p, q, z); g.seg(at(0), at(end), { color: '#fff', w: 9 }); list.forEach(([a, b, cut]) => { const i = a ? a + e : 0, j = b < end ? b - e : b; if (j > i) g.seg(at(i), at(j), { color, w: 7.5, op: cut ? .4 : 1 }); }); };
const rad = (g, w) => Math.min(px(g, 1.5), .29 * w);

/* ---------- 問い1：三角形の中 ---------- */
const drawIn = (g, s) => {
  const st = s.st, n = N(s), q = M.tri(s.d), { A, B, C: c, D, E, F } = q, L = M.low(q), G = [7.5, 2], ade = [A, D, E], dbf = [D, B, F], rA = rad(g, q.DE), rB = rad(g, n >= 4 ? q.BF : 18), full = (a, b) => 1 - prog(st, a, 0, b);
  const u2 = prog(st, 2, .3, .95), u4 = prog(st, 4, .35, .9), back = prog(st, 5, 0, .25), k2 = prog(st, 2, 0, .2) * full(3, .15), k4 = prog(st, 4, .1, .3) * (1 - back), ang1 = st > 0 ? full(3, .1) : 0, f3 = prog(st, 3, .15, .8), x = 12 / s.d, cnt = Math.ceil(x - 1e-9) - 1;
  const mk = (t, r, op, O = [0, 0]) => { const [a, l, e] = M.move(t, O); mark(g, sector(l, e, a), 1, r, { op }); mark(g, sector(e, a, l), 2, r, { op }); };
  // 塗り
  if (n >= 2 && back < 1) g.poly(ade, { fill: T1, fop: prog(st, 2, 0, .2) * (1 - back), color: 'none' });
  if (n >= 4 && back < 1) g.poly(dbf, { fill: T2, fop: prog(st, 4, 0, .2) * (1 - back), color: 'none' });
  // 角
  if (n === 1) { const S = sector(D, E, A), T = sector(E, A, D), a = prog(st, 1, .05, .45), b = prog(st, 1, .5, .92); mark(g, S, 1, rA); mark(g, T, 2, rA); mark(g, { ...S, O: lerp(D, B, a) }, 1, rA, { edge: a < 1 }); if (b > 0) mark(g, { ...T, O: lerp(E, c, b) }, 2, rA, { edge: b < 1 }); }
  else if (n === 2 || n === 3) { mk(ade, rA, ang1); mk([A, B, c], rA, ang1); }
  if (k4 > 0) { mk(ade, rA, k4); mk(dbf, rB, k4); }
  // 線
  g.poly([A, B, c], { color: INK, w: 3.2 }).seg(D, E, { color: INK, w: 3.2 });
  const ch = Math.max(n < 2 ? 1 : 0, 1 - prog(st, 2, 0, .2), prog(st, 3, .1, .3) * full(4, .2)); chev(g, lerp(D, E, .55), 0, 1, ch); chev(g, lerp(B, c, n >= 3 ? 1 - q.k * .42 : .55), 0, 1, ch);
  sides(g, [A, B, c], k2);
  if (n >= 3 && back < 1) { const o = 1 - back; g.seg(E, c, { color: COL.r, w: 5, op: prog(st, 3, 0, .12) * o }); if (f3 > 0) g.seg(lerp(E, D, f3), lerp(c, F, f3), { color: COL.r, w: 5, op: o }); if (f3 === 1) { chev(g, lerp(D, F, .55), ang(sub(c, A)), 2, full(4, .2), INK); chev(g, lerp(E, c, .55), ang(sub(c, A)), 2, full(4, .2), INK); } }
  if (k4 > 0) { const o = { w: 5, op: k4 }; g.seg(A, B, { ...o, color: COL.l }).seg(A, E, { ...o, color: COL.r }).seg(D, E, { ...o, color: COL.b }).seg(B, F, { ...o, color: COL.b }); }
  // 取り出した三角形
  const name = (t, z, O) => { const p = M.move(t, O); put(g, p[0], z[0], 90, .95); put(g, p[1], z[1], 235, .95); put(g, p[2], z[2], 305, .95); };
  if (n >= 2 && back < 1) { const v = L.ade.map(z => z * u2 * (1 - back)); if (u2 > 0) { piece(g, M.move(ade, v), T1); mk(ade, rA, Math.max(ang1, k4), v); sides(g, M.move(ade, v), 1, 5.5); if (u2 === 1 && !back) name(ade, ['A', 'D', 'E'], v); } }
  if (n >= 4 && u4 > 0 && back < 1) { const v = L.dbf.map(z => z * u4 * (1 - back)); piece(g, M.move(dbf, v), T2); mk(dbf, rB, k4, v); sides(g, M.move(dbf, v), 1, 5.5); if (u4 === 1 && !back) name(dbf, ['D', 'B', 'F'], v); }
  // ならべる
  if (n === 5) { const a = prog(st, 5, .32, .58), b = prog(st, 5, .6, .76), e = prog(st, 5, .76, 1); if (back === 1) { bar(g, A, B, M.tiles(s.d, 12, a * cnt), COL.l); const O = sub(lerp(D, B, b), B), p = M.move([B, c], O); if (b < 1) bar(g, D, E, [[0, 1]], COL.b); bar(g, ...p, M.tiles(q.DE, 18, e * cnt), COL.b); if (b === 1) bar(g, D, E, [[0, 1]], COL.b); } }
  // 点と文字
  [D, E].forEach(p => g.pt(...p, { r: 4.4 })); if (n >= 3 && f3 === 1 && back < 1) { g.pt(...F, { r: 4.4 }); put(g, F, 'F', 270, .95); }
  put(g, A, 'A', 90, .95); put(g, B, 'B', 225, .95); put(g, c, 'C', 315, .95); put(g, D, 'D', 146, 1.05); put(g, E, 'E', 40, 1.05);
  if (st >= 4 && back === 0) { const [a, b] = M.ratio(s.d, 12 - s.d); rat(g, A, D, a, G, COL.l); rat(g, D, B, b, G, COL.l); rat(g, A, E, a, G, COL.r); rat(g, E, c, b, G, COL.r); }
};

/* ---------- 問い2：砂時計の形 ---------- */
const drawOut = (g, s) => {
  const st = s.st, n = N(s), q = M.tri(s.d, -1), { A, B, C: c, D, E } = q, ade = [A, D, E], r = rad(g, q.DE), w = prog(st, 2, .2, .95), cp = ade.map(p => M.turn(p, A, Math.PI * w)), k2 = prog(st, 2, 0, .2), k3 = prog(st, 3, 0, .2), x = 12 / s.d, cnt = Math.ceil(x - 1e-9) - 1;
  const mk = ([a, l, e], op) => { mark(g, sector(l, e, a), 1, r, { op }); mark(g, sector(e, a, l), 2, r, { op }); };
  g.poly(ade, { fill: T1, fop: k2, color: 'none' });
  if (n === 1) { const S = sector(D, E, A), T = sector(E, A, D), w1 = i => prog(st, 1, i, i + .14), go = (S, to, i) => { const a = w1(i), v = w1(i + .15), b = w1(i + .3); mark(g, { O: lerp(lerp(S.O, A, a), to, b), a0: S.a0 + Math.PI * v, w: S.w }, to === B ? 1 : 2, r, { edge: b < 1 }); return b === 1; }; mark(g, S, 1, r); mark(g, T, 2, r); if (go(S, B, .03)) go(T, c, .52); } // D（E）から A へ移し、A で半回転（対頂角）、B（C）へ移す
  else if (n >= 2) { mk(ade, 1 - k3); mk([A, B, c], 1 - k3); }
  g.poly([A, B, c], { color: INK, w: 3.2 }).poly(ade, { color: INK, w: 3.2 }); const ch = n < 2 ? 1 : 1 - k2; chev(g, lerp(E, D, .55), 0, 1, ch); chev(g, lerp(B, c, .55), 0, 1, ch);
  if (n === 2 || n === 3 && k3 < 1) sides(g, [A, B, c], k2 * (1 - k3));
  sides(g, ade, k2, 5);
  if (n >= 2 && w > 0) { piece(g, cp, T1); mk(cp, 1 - k3); sides(g, cp, 1, 5.5); }
  if (n === 3 && k3 === 1) { const a = prog(st, 3, .25, .55), b = prog(st, 3, .57, .75), e = prog(st, 3, .75, 1); bar(g, cp[1], cp[2], [[0, 1]], COL.b); bar(g, A, B, M.tiles(s.d, 12, a * cnt), COL.l); const p = M.move([B, c], sub(lerp(cp[1], B, b), B)); bar(g, ...p, M.tiles(q.DE, 18, e * cnt), COL.b); }
  [A, D, E].forEach(p => g.pt(...p, { r: 4.4 })); if (w === 1) [cp[1], cp[2]].forEach(p => g.pt(...p, { r: 4.4 }));
  put(g, A, 'A', 7, 1.15); put(g, B, 'B', 225, .95); put(g, c, 'C', 315, .95); put(g, D, 'D', 35, 1); put(g, E, 'E', 145, 1);
  if (n >= 2 && w === 1) { put(g, cp[1], 'D', 146, 1.05); put(g, cp[2], 'E', 40, 1.05); }
};

/* ---------- 問い3：3本の平行線 ---------- */
const swing = s => { const x = s.st; if (s.k !== 'three' || x <= 3 || x >= 4) return s.th; return s.th + ((s.th > 75 ? 65 : 90) - s.th) * (prog(x, 4, .05, .42) - prog(x, 4, .58, .95)); };
const drawThree = (g, s) => {
  const st = s.st, n = N(s), q = M.three(s.m, swing(s)), { A, B, C: c, P, Q, R: r, Q1, R1, go } = q, u = prog(st, 1, .05, .95), v = prog(st, 3, .35, .9), X = [-.4, 19.6], t2 = prog(st, 2, .1, .5), ext = (p, z, k) => lerp(p, z, k), e = .075, y = [M.h, Q[1], 0];
  if (n >= 2) { g.poly([A, c, R1], { fill: T1, fop: t2 * .6, color: 'none' }).poly([A, B, Q1], { fill: '#b9c9e0', fop: t2, color: 'none' }); }
  ['ℓ', 'm', 'n'].forEach((t, i) => { g.seg([X[0], y[i]], [X[1], y[i]], { color: INK, w: 3 }); chev(g, [18.4, y[i]], 0); put(g, [X[1], y[i]], t, 0, .7); });
  g.seg(ext(A, c, -e), ext(A, c, 1 + e), { color: COL.l, w: 4 }).seg(ext(P, r, -e), ext(P, r, 1 + e), { color: COL.r, w: 4 });
  if (n >= 1) { const o = M.move([P, r], go, u); g.seg(ext(...o, -e), ext(...o, 1 + e), { color: COL.r, w: 4 }); if (u < 1) M.move([P, Q, r], go, u).forEach(p => g.pt(...p, { r: 4.2, color: COL.r })); }
  if (n >= 2) g.seg(B, Q1, { color: COL.b, w: 5.5, op: t2 }).seg(c, R1, { color: COL.b, w: 5.5, op: t2 });
  const bare = M.ratio(s.m, 12 - s.m), L = [-5, 5], num2 = (p, z, w, col, from) => { rat(g, p, z, bare[0], from, col); rat(g, z, w, bare[1], from, col); };
  if (n >= 3) { const a = prog(st, 3, 0, .1); if (a > 0) { num2(A, B, c, COL.l, [30, 6]); if (v > 0 && v < 1) { const o = M.move([A, Q1, R1], go, -v); g.seg(o[0], o[2], { color: COL.r, w: 6 }); } if (n === 3 || st < 4) num2(...M.move([A, Q1, R1], go, -v), COL.r, L); else num2(P, Q, r, COL.r, L); } }
  [A, B, c, P, Q, r].forEach(p => g.pt(...p, { r: 4.6 })); if (n >= 1 && u === 1) [Q1, R1].forEach(p => g.pt(...p, { r: 4.6 }));
  [[A, 'A'], [B, 'B'], [c, 'C']].forEach(([p, t]) => put(g, p, t, 142, 1.05)); [[P, 'P'], [Q, 'Q'], [r, 'R'], ...(n >= 1 && u === 1 ? [[Q1, "Q'"], [R1, "R'"]] : [])].forEach(([p, t]) => put(g, p, t, 38, 1.05));
};

/* ---------- 枠。余白は文字の大きさで決める ---------- */
const view = (s, w, h) => {
  const f = MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), P = 6, u = s.k === 'in' ? prog(s.st, 2, 0, .3) - prog(s.st, 5, .05, .3) : 0;
  const [b, m] = { in: [M.lerp([0, 18], [-M.LOW.gap / 2, 18 + M.LOW.gap / 2], u).concat(M.lerp([0, M.H], [M.yb, M.H], u)), [1.5, 1.5, 1.6, 1.6]], out: [[-1.7, 18, 0, 1.75 * M.H], [1.3, 1.4, 1.5, 1.6]], three: [[-.4, 19.6, 0, M.h], [.5, 1.3, 1.9, 1.9]] }[s.k], [l, r, t, d] = m.map(x => x * f);
  const k = Math.min((w - l - r) / (b[1] - b[0]), (h - t - d) / (b[3] - b[2]));
  return { x: [b[0] - (l - P) / k, b[1] + (r - P) / k], y: [b[2] - (d - P) / k, b[3] + (t - P) / k], equal: true, pad: [P, P, P, P] };
};
const draw = (g, s) => ({ in: drawIn, out: drawOut, three: drawThree })[s.k](g, s);

/* ---------- 文 ---------- */
const tr = t => `\\triangle${R(t)}`, SIM = (a, b) => `$${tr(a)}$∽$${tr(b)}$`, AN = t => `\\angle${R(t)}`, rt = (...a) => `{${a.map(R).join(':')}}`, box = t => `{${t}}`;
const ALL = `$${box(`${rt('AD', 'AB')}=${rt('AE', 'AC')}=${rt('DE', 'BC')}`)}$`, times = s => { const [a, b] = M.ratio(12, s.d); return b === 1 ? `$${a}$` : `$\\dfrac{${a}}{${b}}$`; };
const STEPS = {
  in: s => [
    `$${PAR}$ のとき、$${R('AD')}$ の長さから、$${R('AE')}$ と $${R('DE')}$ の長さが決まる。`,
    `$${PAR}$ の同位角は等しいから $${box(AN('ADE') + '=' + AN('ABC'))}$、$${box(AN('AED') + '=' + AN('ACB'))}$<br>2組の角がそれぞれ等しいから ${SIM('ADE', 'ABC')}`,
    `$${tr('ADE')}$ を取り出す。同じ色の辺が、対応する辺。<br>${ALL}`,
    `次は $${R('DB')}$ と $${R('EC')}$。$${R('EC')}$ を $${R('D')}$ まで平行移動して $${R('DF')}$ とする。四角形 $${R('DFCE')}$ は平行四辺形で $${box(R('DF') + '=' + R('EC'))}$`,
    `2組の角が等しいから ${SIM('ADE', 'DBF')}。$${box(R('DF') + '=' + R('EC'))}$ なので<br>$${box(`${rt('AD', 'DB')}=${rt('AE', 'DF')}=${rt('AE', 'EC')}`)}$`,
    `$${R('AB')}$ は $${R('AD')}$ の${times(s)}倍、$${R('BC')}$ も $${R('DE')}$ の${times(s)}倍。<br>$${box(rt('DE', 'BC') + '=' + rt('AD', 'AB'))}$。$${rt('AD', 'DB')}$ とは等しくない。`],
  out: s => [
    `$${R('D')}$ と $${R('E')}$ が、$${R('A')}$ をこえた所にある。$${PAR}$ は同じ。`,
    `$${PAR}$ の錯角は等しいから $${box(AN('ADE') + '=' + AN('ABC'))}$、$${box(AN('AED') + '=' + AN('ACB'))}$<br>2組の角がそれぞれ等しいから ${SIM('ADE', 'ABC')}`,
    `$${tr('ADE')}$ を、$${R('A')}$ を中心に $180^\\circ$ 回すと、向きがそろう。<br>${ALL}`,
    `$${R('AB')}$ は $${R('AD')}$ の${times(s)}倍。$${R('BC')}$ も $${R('DE')}$ の${times(s)}倍。<br>「三角形の中」の図と同じ考えが使える。`],
  three: () => [
    `$\\ell,\\ m,\\ n$ は平行。$${R('AC')}$ と $${R('PR')}$ は、はなれていて傾きもちがう。`,
    `直線 $${R('PR')}$ を、$${R('P')}$ が $${R('A')}$ に重なるまで平行移動する。<br>平行四辺形ができるから $${box(`${R('AQ')}'=${R('PQ')}`)}$、$${box(`${R("Q'R'")}=${R('QR')}`)}$`,
    `$${tr("ACR'")}$ ができた。$${box(`${R("BQ'")}\\,/\\!/\\,${R("CR'")}`)}$ だから、「三角形の中」の図と同じ形。`,
    `$${box(`${rt('AB', 'BC')}=${rt("AQ'", "Q'R'")}`)}$。右へもどすと<br>$${box(`${rt('AB', 'BC')}=${rt('PQ', 'QR')}`)}$`,
    `$${R('PR')}$ の傾きを変えると、長さは変わるが、比は変わらない。比は $m$ の位置だけで決まる。`]
};
const MS = { in: [0, 4200, 3200, 2800, 3400, 6000], out: [0, 6000, 3400, 5000], three: [0, 2400, 1400, 3200, 5200] }, only = (...k) => s => k.includes(s.k);
const cm = v => `${num(v, 2)}\\,${R('cm')}`, fr = (a, b, [p, q]) => `$\\dfrac{${num(a, 2)}}{${num(b, 2)}}${+p === a && +q === b ? '' : `=${q === 1 ? p : `\\dfrac{${p}}{${q}}`}`}$`, cell = (k, a, b, v) => ({ calc: k, label: `$\\dfrac{${R(a)}}{${R(b)}}$`, value: v });

/** 短い式を、前後のかっこ・句読点・単位とひとまとまりにして、その途中で行が折れないようにする */
const nz = x => x.replace(/（?\$[^$]+\$(?: ?(?:cm[²³]?|個|匹))?[、。）]*/g, m => m.replace(/\\(?:mathrm|,|!)|[{}\\$]/g, '').length > 18 ? m : `<span style="white-space:nowrap">${m}</span>`);
MA.define({
  id: 'j3-parallel-ratio', subject: 'J3', unit: '相似な図形',
  title: '三角形と比・平行線と比',
  lead: '平行線があると相似な三角形ができる。取り出して向きをそろえ、対応する辺を見つけて比の式をつくる。',
  problem: s => nz(({
    in: `$${tr('ABC')}$ は $${box(R('AB') + '=12')}$、$${box(R('AC') + '=15')}$、<span style="white-space:nowrap">$${box(R('BC') + '=18')}$（$${R('cm')}$）。</span>点 $${R('D')}$、$${R('E')}$ は辺 $${R('AB')}$、$${R('AC')}$ 上の点で、$${PAR}$ である。$${R('AD')}$ の長さから $${R('AE')}$、$${R('DE')}$ を求めなさい。`,
    out: `$${tr('ABC')}$ は $${box(R('AB') + '=12')}$、$${box(R('AC') + '=15')}$、<span style="white-space:nowrap">$${box(R('BC') + '=18')}$（$${R('cm')}$）。</span>点 $${R('D')}$、$${R('E')}$ は $${R('BA')}$、$${R('CA')}$ の延長上の点で、$${PAR}$ である。$${R('AD')}$ の長さから $${R('AE')}$、$${R('DE')}$ を求めなさい。`,
    three: `平行な3直線 $\\ell,\\ m,\\ n$ に、2直線がそれぞれ点 $${box([..."ABC"].map(R).join(',\\ '))}$ と点 $${box([..."PQR"].map(R).join(',\\ '))}$ で交わっている。$${box(rt('AB', 'BC') + '=' + rt('PQ', 'QR'))}$ といえるか。`
  })[s.k]),
  vary: s => s.k === 'three' ? `直線 $m$ の位置（$${rt('AB', 'BC')}$）と、直線 $${R('PR')}$ の傾き` : `$${R('AD')}$ の長さ（$${R('D')}$ の位置）を $3\\,${R('cm')}$ から $9\\,${R('cm')}$ まで`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '問い', init: 'in', options: [['in', '三角形の中'], ['out', '砂時計の形'], ['three', '3本の平行線']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => MS[s.k][n], steps: s => STEPS[s.k](s) },
    { key: 'd', label: `$${R('AD')}$`, name: 'ADの長さ', min: 3, max: 9, step: 1, init: 4, marks: [3, 4, 6, 8, 9], show: cm, when: only('in', 'out') },
    { key: 'm', label: '$m$ の位置', name: '直線mの位置', min: 3, max: 9, step: 1, init: 4, marks: [[4, '1:2'], [6, '1:1'], [8, '2:1']], show: v => M.ratio(v, 12 - v).join(':'), when: only('three') },
    { key: 'th', label: `$${R('PR')}$ の傾き`, name: '直線PRの傾き', min: 65, max: 90, step: 5, init: 70, marks: [65, 80, 90], show: v => `${v}^\\circ`, when: only('three') }
  ],
  plots: [{ ratio: 1.02, view, draw, handles: s => {
    if (s.k === 'three') { const q = M.three(s.m, s.th); return [{ x: q.B[0], y: q.B[1], name: '直線mを動かす', move: (x, y) => ({ m: 12 * (1 - y / M.h) }) }, { x: q.R[0], y: 0, name: '点Rを動かす', move: x => ({ th: Math.atan2(M.h, x - q.P[0]) / D2 }) }]; }
    const o = s.k === 'in' ? 1 : -1, D = M.tri(s.d, o).D; return [{ x: D[0], y: D[1], name: '点Dを動かす', move: (x, y) => ({ d: 12 * (1 - y / M.H) * o }) }]; } }],
  readout: s => {
    if (s.k === 'three') { const r = M.ratio(s.m, 12 - s.m).join(':'); return s.st < 3 ? [] : [[`$${rt('AB', 'BC')}$`, `$${r}$`, COL.l], [`$${rt('PQ', 'QR')}$`, `$${r}$`, COL.r]]; }
    if (s.st < 2) return []; const q = M.tri(s.d), k = `\\dfrac{${s.d}}{12}`, tall = '\\rule[-1.1em]{0em}{2.9em}'; /* 見えない縦線。上下の行の分数がくっつかないように、行を高くする */ return [[`$${R('AE')}${tall}$`, `$15\\times${k}=${cm(q.AE)}$`, COL.r], [`$${R('DE')}${tall}$`, `$18\\times${k}=${cm(q.DE)}$`, COL.b]]; },
  table: (s, on) => {
    const q = M.tri(s.d), a = M.ratio(s.d, 12), b = M.ratio(s.d, 12 - s.d), c1 = cell('ab', 'AD', 'AB', fr(s.d, 12, a)), c3 = cell('bc', 'DE', 'BC', fr(q.DE, 18, a));
    if (s.k === 'in' && s.st >= 5) return { head: ['分けた2つの部分', '対応する辺'], rows: [[cell('db', 'AD', 'DB', fr(s.d, 12 - s.d, b)), c1], [cell('ec', 'AE', 'EC', fr(q.AE, q.EC, b)), c3]], note: ['db', 'ec', 'ab', 'bc'].every(on) ? `$${box(rt('AD', 'DB') + '=' + rt('AE', 'EC'))}$、$${box(rt('DE', 'BC') + '=' + rt('AD', 'AB'))}$` : '' };
    if (s.k === 'out' && s.st >= 3) return { rows: [[`$${R('AB')}$ の線`, c1], [`$${R('AC')}$ の線`, cell('ac', 'AE', 'AC', fr(q.AE, 15, a))], ['平行な辺', c3]] };
    return null; },
  points: [
    `$${PAR}$ ならば ${SIM('ADE', 'ABC')}（2組の角がそれぞれ等しい）。${ALL}`,
    `$${PAR}$ ならば $${box(rt('AD', 'DB') + '=' + rt('AE', 'EC'))}$。逆に、この比が等しければ $${PAR}$`,
    `$${rt('DE', 'BC')}$ は、$${rt('AD', 'DB')}$ ではなく $${rt('AD', 'AB')}$ と等しい。`,
    `平行な3直線に2直線が交わるとき $${box(rt('AB', 'BC') + '=' + rt('PQ', 'QR'))}$`
  ],
  exercises: [
    { level: '基本', q: `$${tr('ABC')}$ の辺 $${R('AB')}$、$${R('AC')}$ 上に点 $${R('D')}$、$${R('E')}$ があり、$${PAR}$ である。$${box(R('AD') + '=6\\,' + R('cm'))}$、$${box(R('DB') + '=3\\,' + R('cm'))}$、$${box(R('AE') + '=10\\,' + R('cm'))}$、$${box(R('DE') + '=8\\,' + R('cm'))}$ のとき、$${R('EC')}$ と $${R('BC')}$ の長さを求めなさい。`, hint: `$${R('BC')}$ を求めるときは、$${R('DE')}$ と $${R('BC')}$ を辺にもつ2つの三角形をくらべる。`,
      a: `<p>$${rt('AD', 'DB')}=${rt('AE', 'EC')}$ だから $6:3=10:${R('EC')}$。$${R('EC')}=5\\,${R('cm')}$</p><p>$${rt('AD', 'AB')}=${rt('DE', 'BC')}$ で、$${R('AB')}=6+3=9$ だから $6:9=8:${R('BC')}$。$${R('BC')}=12\\,${R('cm')}$</p>`, show: { k: 'in', st: 5, d: 8 } },
    { level: '基本', q: `線分 $${R('AB')}$ と線分 $${R('CD')}$ が点 $${R('O')}$ で交わり、$${box(R('AC') + '\\,/\\!/\\,' + R('DB'))}$ である。$${box(R('OA') + '=6\\,' + R('cm'))}$、$${box(R('OB') + '=9\\,' + R('cm'))}$、$${box(R('OD') + '=12\\,' + R('cm'))}$、$${box(R('AC') + '=10\\,' + R('cm'))}$ のとき、$${R('OC')}$ と $${R('DB')}$ の長さを求めなさい。`, hint: `平行線の錯角から、$${R('A')}$ に対応する点は $${R('B')}$、$${R('C')}$ に対応する点は $${R('D')}$。`,
      a: `<p>2組の角がそれぞれ等しいから ${SIM('OAC', 'OBD')}</p><p>$${rt('OA', 'OB')}=6:9=2:3$ だから $${R('OC')}:12=2:3$。$${R('OC')}=8\\,${R('cm')}$</p><p>$10:${R('DB')}=2:3$。$${R('DB')}=15\\,${R('cm')}$</p>`, show: { k: 'out', st: 2, d: 8 } },
    { level: '標準', q: `平行な3直線 $\\ell,\\ m,\\ n$ に、2直線がそれぞれ点 $${box([..."ABC"].map(R).join(',\\ '))}$ と点 $${box([..."PQR"].map(R).join(',\\ '))}$ で交わっている。線分 $${R('AC')}$ と線分 $${R('PR')}$ は交わらない。$${box(R('AB') + '=6')}$、$${box(R('PQ') + '=8')}$、$${box(R('QR') + '=12')}$、$${box(R('AP') + '=4')}$、$${box(R('CR') + '=14')}$（単位は $${R('cm')}$）のとき、$${R('BC')}$ と $${R('BQ')}$ の長さを求めなさい。`, hint: `$${R('BQ')}$ は、$${R('A')}$ を通り $${R('PR')}$ に平行な直線をひいて、2つの部分に分ける。`,
      a: `<p>$${rt('AB', 'BC')}=${rt('PQ', 'QR')}=8:12=2:3$ だから $6:${R('BC')}=2:3$。$${R('BC')}=9\\,${R('cm')}$</p><p>$${R('A')}$ を通り $${R('PR')}$ に平行な直線と $m,\\ n$ の交点を $${R("Q'")},\\ ${R("R'")}$ とすると、$${R("Q'Q")}=${R("R'R")}=4$、$${R("CR'")}=14-4=10$</p><p>$${R("BQ'")}:10=6:15$ から $${R("BQ'")}=4$。$${R('BQ')}=4+4=8\\,${R('cm')}$</p>`, show: { k: 'three', st: 2 } },
    { level: '標準', q: `平行四辺形 $${R('ABCD')}$ の辺 $${R('AD')}$ 上に、$${box(rt('AE', 'ED') + '=2:3')}$ となる点 $${R('E')}$ をとり、$${R('AC')}$ と $${R('BE')}$ の交点を $${R('F')}$ とする。$${rt('AF', 'FC')}$ を求めなさい。また、$${box(R('BE') + '=14\\,' + R('cm'))}$ のとき、$${R('BF')}$ の長さを求めなさい。`, hint: `$${box(R('AD') + '\\,/\\!/\\,' + R('BC'))}$ だから、$${R('F')}$ を中心に砂時計の形がある。`,
      a: `<p>$${box(R('AE') + '\\,/\\!/\\,' + R('BC'))}$ だから ${SIM('AFE', 'CFB')}</p><p>$${R('BC')}=${R('AD')}$ で、$${rt('AE', 'AD')}=2:5$ だから $${rt('AF', 'FC')}=${rt('AE', 'CB')}=2:5$</p><p>$${rt('EF', 'FB')}=2:5$ だから $${R('BF')}=14\\times\\dfrac{5}{7}=10\\,(${R('cm')})$</p>` },
    { level: '発展', q: `$${box(R('AB') + '=10\\,' + R('cm'))}$、$${box(R('DC') + '=15\\,' + R('cm'))}$、$${box(R('AB') + '\\,/\\!/\\,' + R('DC'))}$ の台形 $${R('ABCD')}$ がある。対角線 $${R('AC')}$ と $${R('BD')}$ の交点 $${R('E')}$ を通り、$${R('AB')}$ に平行な直線をひき、辺 $${R('BC')}$ との交点を $${R('F')}$ とする。$${R('EF')}$ の長さを求めなさい。`, hint: `まず砂時計の形から $${rt('BE', 'ED')}$ を求める。次に $${tr('BCD')}$ の中で $${R('EF')}$ を見る。`,
      a: `<p>$${tr('ABE')}$∽$${tr('CDE')}$ だから $${rt('BE', 'ED')}=${rt('AB', 'CD')}=10:15=2:3$</p><p>$${tr('BCD')}$ で $${box(R('EF') + '\\,/\\!/\\,' + R('DC'))}$ だから $${rt('EF', 'DC')}=${rt('BE', 'BD')}=2:5$</p><p>$${R('EF')}=15\\times\\dfrac{2}{5}=6\\,(${R('cm')})$</p>` }
  ].map(e => ({ ...e, q: nz(e.q) })),
  thumb: { st: 2, d: 6 }
});
})();
