(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j2-parallelogram'], { add, sub, lerp, unit, rot } = M;
// 色の意味：紫＝中点で交わる（平行四辺形の性質）、だいだい＝「長さが等しい」とそこから出る直角、緑＝「垂直」とそこから出る等しい辺。同じ色の三角形は合同
const SIDE = C.main, DIAG = '#475569', MID = C.sub, LEN = C.max, PERP = C.min, GAPC = C.accent, F1 = '#c9d9f8', F2 = '#fbe7ae', BACK = '#c3cfe2', PALE = '#f4f7fb', NAME = ['A', 'B', 'C', 'D'];
const N = s => Math.ceil(s.st - 1e-6), R = t => `\\mathrm{${t}}`, r$ = t => `$${R(t)}$`, px = (g, v) => v * g.fs / g.kx, O0 = [0, 0], LIM = 1.5, BMAX = 10;

/* ---------- 部品 ---------- */
const at = (g, p, a, t, color, gap = 1, o = {}) => { const v = unit(a); g.text(p[0], p[1], t, { fixed: true, anchor: 'm', dx: v[0] * gap * g.fs, dy: -v[1] * gap * g.fs, color, bold: true, ...o }); };
/** 持ち手の輪（半径18px）の外に名前を置く間 */
const HD = g => Math.max(1, .5 + 19 / g.fs);
/** 頂点の名前。交点 O から離れる向きに置く。hd：D が持ち手のとき */
const names = (g, V, O, hd) => V.forEach((p, i) => at(g, p, M.ang(sub(p, O)), NAME[i], SIDE, hd && i === 3 ? HD(g) : 1));
const cross = (g, O, a = -90, gap = 1.2) => { g.pt(...O, { r: 4.6, color: C.ink }); at(g, O, a, 'O', C.ink, gap); };
/** 等しい長さの印（n 本）。線分 pq の上、k の位置 */
const tick = (g, p, q, n, color, k = .5, op = 1) => { if (!n || op <= 0) return; const l = M.dist(p, q), d = sub(q, p).map(v => v / l), e = [-d[1], d[0]], h = px(g, .36), c = lerp(p, q, k); for (let i = 0; i < n; i++) { const m = add(c, d, px(g, .34) * (i - (n - 1) / 2)); g.seg(add(m, e, h), add(m, e, -h), { color, w: 3, op }); } };
const halves = (g, V, O, a, b, color, op) => [a, b, a, b].forEach((n, i) => tick(g, O, V[i], n, color, .5, op));
const quad = (g, V, o = {}) => g.poly(V, { color: SIDE, w: 3.8, ...o });
const tri = (g, O, V, i, fill, fop = 1, o = {}) => g.poly([O, V[i], V[(i + 1) % 4]], { fill, fop, color: 'none', ...o });
const diags = (g, V, color = DIAG, o = {}) => [[0, 2], [1, 3]].forEach(([i, j]) => g.seg(V[i], V[j], { color, w: 3, ...o }));
const right = (g, v, p, q, color, r = 24) => g.angle(v, p, q, { right: true, color, w: 2.8, r });
/** 頂点 v の角のうち、向き a から w° の分のおうぎ形。t：印（○か×）を弧のすぐ外に書く */
const sector = (g, v, a, w, r, fill, color, t, op = 1) => { const arc = MA.range(0, 1, 1 / 24).map(k => add(v, unit(a + w * k), r)); g.poly([v, ...arc], { fill, fop: op, color: 'none' }); g.poly(arc, { close: false, color, w: 2.8, op }); if (t && op === 1) at(g, v, a + w / 2, t, color, r * g.kx / g.fs + .62); };
/** O から出る線分 OP を、O のまわりに a° 回すところ。arc：はしの点が通ったあと */
const swing = (g, O, P, a, color, arc = true) => { const Q = rot(P, a, O), r = M.dist(P, O), t = M.ang(sub(P, O)) * Math.PI / 180; if (arc && a) g.arc(O, r, t, t + a * Math.PI / 180, { color, w: 1.8, dash: true, op: .55 }); g.seg(O, Q, { color, w: 6 }); g.pt(...Q, { r: 4.6, color }); };
/** 「それぞれの中点で交わる」：OA を半回転すると OC に、OB を半回転すると OD に重なる */
const midpoint = (g, V, O, u, v) => { if (u < 1 && u > 0) swing(g, O, V[0], 180 * u, MID); if (u === 1) { tick(g, O, V[0], 1, MID); tick(g, O, V[2], 1, MID); } if (v < 1 && v > 0) swing(g, O, V[1], 180 * v, MID); if (v === 1) { tick(g, O, V[1], 2, MID); tick(g, O, V[3], 2, MID); } };

/* ---------- 対角線の長さが等しい ---------- */
const drawEq = (g, s) => {
  const n = N(s), st = s.st, { O, V } = M.make(s), { o, k } = M.base(s.x), r = 1.2, i4 = [0, 1, 2, 3], col = i => i % 2 ? F2 : F1;
  const t3 = [prog(st, 3, 0, .4), prog(st, 3, .5, .9)], turn = [prog(st, 4, .03, .48), prog(st, 4, .52, .97)], go = i => n === 5 ? prog(st, 5, .06 + i * .22, .25 + i * .22) : n > 5 ? 1 - prog(st, 6, 0, .5) : 0, dim = n < 5 ? 1 : n === 5 ? 1 - .75 * prog(st, 5, 0, .08) : .25 + .75 * prog(st, 6, .3, .6);
  quad(g, V, { fill: PALE, fop: 1, color: 'none' });
  i4.forEach(i => { const op = i < 2 ? t3[i] : turn[i - 2] === 1 ? 1 : 0; if (op) tri(g, O, V, i, col(i), op * dim); });
  const mv = [0, 1].filter(i => turn[i] > 0 && turn[i] < 1); // 三角形を O のまわりに半回転
  diags(g, V, LEN, { op: dim });
  /** 三角形 i の2つの底角（i 番目と i+1 番目の頂点） */
  const pair = (i, f = p => p, op = 1) => { const c = i % 2 ? C.gold : SIDE, w = i % 2 ? k : o, P = V.map(f), q = f(O); [[i, (i + 1) % 4], [(i + 1) % 4, i]].forEach(([a, b]) => { let a0 = M.ang(sub(P[b], P[a])), d = M.ang(sub(q, P[a])) - a0; d = ((d + 540) % 360) - 180; sector(g, P[a], a0, Math.sign(d) * w, r, col(i), c, i % 2 ? '×' : '○', op); }); };
  if (n >= 3 && n < 5) { [0, 1].forEach(i => t3[i] === 1 && pair(i)); [2, 3].forEach(i => turn[i - 2] === 1 && pair(i)); }
  if (n < 5) quad(g, V);
  mv.forEach(i => { const f = p => rot(p, 180 * turn[i], O), P = [O, V[i], V[i + 1]].map(f); g.poly(P, { fill: col(i), fop: .85, color: i ? C.gold : SIDE, w: 3.6 }); pair(i, f); });
  if (n >= 5) [...i4.filter(i => !go(i)), -1, ...i4.filter(i => go(i))].forEach(i => { // 角を、向きを変えずに O へ集める
    if (i < 0) return quad(g, V);
    const u = go(i), see = u % 1 === 0, mark = t => see ? t : '', to = V[i], p = lerp(to, O, u), j = (i + 1) % 4, h = (i + 3) % 4, a1 = M.ang(sub(V[j], to)), w1 = i % 2 ? k : o, w2 = 90 - w1, c = z => z ? [F2, C.gold, '×'] : [F1, SIDE, '○'];
    if (u) g.arc(to, r, a1 * Math.PI / 180, (a1 + 90) * Math.PI / 180, { color: C.gray, w: 1.8, dash: true });
    const [f1, c1, x1] = c(i % 2), [f2, c2, x2] = c(!(i % 2)); sector(g, p, a1, w1, r, f1, c1, mark(x1)); sector(g, p, a1 + w1, w2, r, f2, c2, mark(x2));
    if (u) { g.seg(p, add(p, sub(V[j], to).map(v => v / M.dist(V[j], to)), r), { color: SIDE, w: 3 }); g.seg(p, add(p, sub(V[h], to).map(v => v / M.dist(V[h], to)), r), { color: SIDE, w: 3 }); }
    if (n === 6 && prog(st, 6, .55, .75) === 1) right(g, to, V[j], V[h], LEN, 26);
  });
  if (n === 1) midpoint(g, V, O, prog(st, 1, 0, .48), prog(st, 1, .52, 1));
  if (n === 2) { const u = prog(st, 2, .05, .85); if (u < 1) { halves(g, V, O, 1, 2, MID, 1); swing(g, O, V[0], s.x * u, LEN); } else halves(g, V, O, 1, 1, LEN, 1); } // OA を回すと OB にぴったり重なる
  if (n > 2 && n !== 5) halves(g, V, O, 1, 1, LEN, n === 6 ? prog(st, 6, .6, .8) : 1);
  names(g, V, O); if (n !== 5 && !(n === 6 && go(0) > 0)) cross(g, O); else g.pt(...O, { r: 4, color: C.ink });
};

/* ---------- 対角線が垂直に交わる ---------- */
const drawPerp = (g, s) => {
  const n = N(s), st = s.st, { O, V } = M.make(s), [A, B, , D] = V;
  const f = n === 2 ? { k: prog(st, 2, 0, .2) - prog(st, 2, .84, 1), w: 180 * prog(st, 2, .2, .84) } : n === 3 ? { k: prog(st, 3, 0, .12) - prog(st, 3, .5, .62), w: 180 * (1 - prog(st, 3, .12, .5)) } : { k: 0, w: 0 };
  const { to, eye } = M.cam(f.k), up = p => to(M.fold(p, f.w)), W = V.map(to), q = px(g, .62), sq = F => g.poly([[0, q], [-q, q], [-q, 0]].map(F), { close: false, color: PERP, w: 2.8 }), low = p => to([p[0], -p[1]]);
  const same = n > 3 ? 1 : prog(st, 3, .64, .8), flap = f.w > 0;
  quad(g, W, { fill: PALE, fop: 1, color: 'none' });
  if (same) [0, 1, 2, 3].forEach(i => tri(g, O, V, i, F1, same));
  // 下の半分
  g.poly([B, V[2], D].map(to), { close: false, color: SIDE, w: 3.8 }); g.seg(O, to(V[2]), { color: DIAG, w: 3 }); sq(low);
  if (n > 1 && (n === 2 || flap)) tick(g, O, to(V[2]), 1, MID);
  if (flap) { g.poly([B, A, D].map(to), { close: false, color: C.gray, w: 2, dash: true }); const sh = [B, D, [0, M.fold(A, f.w)[1]]].map(to); g.poly(sh, { fill: '#0f172a', fop: .12 * Math.sin(f.w * Math.PI / 180), color: 'none' }); }
  // 上の半分（折る紙）
  const P = [B, D, A].map(up); if (n === 2 || flap) g.poly(P, { fill: M.front(f.w, eye) ? F1 : BACK, fop: flap ? .88 : prog(st, 2, 0, .15), color: 'none' });
  g.poly([P[0], P[2], P[1]], { close: false, color: SIDE, w: 3.8 }); g.seg(O, P[2], { color: DIAG, w: 3 }); sq(up); g.seg(to(B), to(D), { color: DIAG, w: 3 });
  if (n === 1) midpoint(g, V, O, prog(st, 1, 0, .48), prog(st, 1, .52, 1));
  if (n === 2 || flap) tick(g, O, P[2], 1, MID); else if (n > 1) halves(g, W, to(O), 1, 2, MID, 1);
  // 等しい辺。折って重なった AB と CB、AD と CD。次に AB を平行移動すると DC に重なる
  const a = n === 3 ? prog(st, 3, .78, .86) : 0, b = n === 3 ? prog(st, 3, .9, .98) : 0, u = prog(st, 4, .05, .75);
  if (n === 3 || n === 4 && u < 1) { const k = n === 4 ? 1 : 0; if (a || k) [0, 1].forEach(i => tick(g, V[i], V[(i + 1) % 4], 1, PERP, .5, a || 1)); if (b || k) [2, 3].forEach(i => tick(g, V[i], V[(i + 1) % 4], 2, PERP, .5, b || 1)); }
  if (n === 4 && u > 0 && u < 1) { const v = sub(D, A).map(t => t * u), p = add(A, v), z = add(B, v); g.seg(p, z, { color: PERP, w: 6 }); tick(g, p, z, 1, PERP); }
  if (n === 4 && u === 1) V.forEach((p, i) => tick(g, p, V[(i + 1) % 4], 1, PERP));
  const z = prog(f.w / 180, 0 + 1, .7, 1); // 重なったとき、A と C の文字を横に並べる
  W.forEach((p, i) => i && at(g, p, i === 2 ? -90 : M.ang(p), NAME[i], SIDE, i === 3 ? 1 + (HD(g) - 1) * prog(st, 4, 0, .1) : 1, i === 2 ? { dx: -.65 * z * g.fs } : {}));
  const t = P[2], d = lerp([0, 1], [0, -1], prog(f.w / 180, 1, .3, .8)); g.text(...t, 'A', { fixed: true, anchor: 'm', dx: .65 * z * g.fs + .9 * g.fs * Math.sin(f.w * Math.PI / 180), dy: -d[1] * g.fs, color: SIDE, bold: true });
  cross(g, O, -42, 1.15);
};

/* ---------- 長さと角度を変える ---------- */
const drawBoth = (g, s) => {
  const { O, V } = M.make(s), eq = s.b === M.AC, pe = s.y === 90;
  [0, 1, 2, 3].forEach(i => tri(g, O, V, i, i % 2 && !pe ? F2 : F1));
  diags(g, V, eq ? LEN : DIAG); quad(g, V);
  halves(g, V, O, 1, eq ? 1 : 2, eq ? LEN : MID);
  if (pe) { right(g, O, V[0], V[1], PERP, 26); V.forEach((p, i) => tick(g, p, V[(i + 1) % 4], 1, PERP)); } else g.angle(O, V[0], V[1], { label: 'x', color: PERP, r: 20, w: 2.8 });
  if (eq) V.forEach((p, i) => right(g, p, V[(i + 1) % 4], V[(i + 3) % 4], LEN));
  names(g, V, O); cross(g, O, M.ang(add(unit(M.ang(V[1])), unit(M.ang(V[2])))), 1.25);
};

/* ---------- 反例をさがす ---------- */
const drawJudge = (g, s) => {
  const n = N(s), st = s.st, pe = s.c === 'perp', { O, V } = M.make(s, prog(st, 2, 0, .9)), L = V.map(p => M.dist(p, O)), still = st === n;
  if (n >= 1) { const u = prog(st, 1) * 4; if (u === 4) quad(g, V, { fill: F1, fop: .55 }); else V.forEach((p, i) => u > i && g.seg(p, lerp(p, V[(i + 1) % 4], Math.min(1, u - i)), { color: SIDE, w: 3.8 })); }
  if (n === 2 && !still) { const Z = M.make(s, 0).V; g.seg(Z[1], Z[3], { color: C.gray, w: 2, dash: true }); }
  diags(g, V, pe ? DIAG : LEN, { w: n < 1 ? 4 : 3 });
  if (pe) right(g, O, V[0], V[1], PERP);
  if (n >= 1 && still) { if (pe) M.marks(V).forEach((k, i) => tick(g, V[i], V[(i + 1) % 4], k, PERP)); else V.forEach((p, i) => Math.abs(M.corner(V, i) - 90) < 1e-6 && right(g, p, V[(i + 1) % 4], V[(i + 3) % 4], LEN)); }
  if (n < 2 || n === 3) { const u = [prog(st, 3, 0, .46), prog(st, 3, .5, .96)];
    if (n < 2) halves(g, V, O, 1, 2, MID);
    else [0, 1].forEach(i => { // 短い方の半分を O のまわりに半回転して、長い方とくらべる
      if (!u[i]) return; const j = i + 2, a = L[i] <= L[j] ? i : j, z = a === i ? j : i; if (u[i] === 1 && Math.abs(L[i] - L[j]) < 1e-9) return [i, j].forEach(k => tick(g, O, V[k], i + 1, MID));
      const way = [1, -1].map(k => [k, M.len(rot(V[a], 90 * k, O))]).sort((p, q) => p[1] - q[1] || q[0] - p[0])[0][0]; if (u[i] === 1) { g.seg(O, V[a], { color: MID, w: 6 }); g.seg(rot(V[a], 180, O), V[z], { color: GAPC, w: 6, dash: '3 9' }); } else g.seg(O, V[a], { color: MID, w: 4, op: .5 });
      swing(g, O, V[a], 180 * u[i] * way, MID, u[i] < 1); }); }
  names(g, V, n < 1 ? O0 : O, n > 1); cross(g, O, pe ? -42 : -90, pe ? 1.15 : 1.3);
};

/* ---------- 枠 ---------- */
/** 図形の半分の大きさ（スライダーの全範囲が入る。動かしても図の大きさが変わらない） */
const BOX = (() => { const half = L => [0, 1].map(i => Math.max(...L.flat().map(p => Math.abs(p[i])))), lim = [-LIM, LIM];
  return { eq: half(MA.range(50, 100, 10).map(x => M.para(M.AC, x))), perp: half([M.stand(BMAX)]), both: half(MA.range(5, BMAX).flatMap(b => MA.range(60, 120, 10).map(y => M.para(b, y)))), ...Object.fromEntries(['perp', 'eq'].map(c => ['j' + c, half(lim.flatMap(p => lim.map(q => M.shifted(c, p, q).V)))])) }; })();
/** O のまわりに回す線分・三角形の、はしがとどく長さ。文字の外まで使ってよい */
const REACH = { eq: M.AC / 2, perp: BMAX / 2, both: 0, judge: M.AC / 2 };
const view = (s, w, h) => { const b = BOX[s.m === 'judge' ? 'j' + s.c : s.m], f = clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), L = 3.4 * f, P = 8, k = Math.min((w - L) / 2 / b[0], (h - L) / 2 / b[1], (Math.min(w, h) / 2 - P - 3) / (REACH[s.m] || 1e-9)), X = (w - 2 * P) / 2 / k, Y = (h - 2 * P) / 2 / k; return { x: [-X, X], y: [-Y, Y], equal: true, pad: [P, P, P, P] }; };

/* ---------- 文 ---------- */
const Q4 = '四角形 $\\mathrm{ABCD}$', EQ = `$${R('AC=BD')}$`, PE = `$${R('AC')}\\perp${R('BD')}$`, sq = s => s.m === 'eq' ? s.x === 90 : s.b === M.AC, tr = t => `$\\triangle\\mathrm{${t}}$`, MIDT = `平行四辺形の対角線は、それぞれの中点で交わる。<br>$${R('OA=OC')}$、$${R('OB=OD')}$`;
const STEPS = {
  eq: s => [`平行四辺形 $${R('ABCD')}$ の対角線は、長さが等しい。${EQ}`, MIDT, `${EQ} だから、その半分どうしも等しい。<br>$${R('OA=OB=OC=OD')}$`, `${tr('OAB')} と ${tr('OBC')} は二等辺三角形。底角は等しいので、○どうし、×どうしは等しい。`,
    `2つの三角形を $${R('O')}$ のまわりに $180^\\circ$ 回すと、向かいの三角形にぴったり重なる（合同）。だから、○と×はここにもできる。`, `どの角も ○＋× だから、4つの角は等しい。1点に集めると、ちょうど $360^\\circ$ になる。`, `1つの角は $90^\\circ$。<br>4つの角が等しいので、${Q4} は<b style="white-space:nowrap">長方形</b>${s.x === 90 ? '（このときは正方形）' : ''}。`],
  perp: s => [`平行四辺形 $${R('ABCD')}$ の対角線は、垂直に交わる。${PE}`, MIDT, `$${R('BD')}$ で折る。$${R('O')}$ の角は $90^\\circ$、$${R('OA=OC')}$ だから$${R('A')}$ は $${R('C')}$ に重なる。`, `ひらくと、重なった辺は等しい。<br>$${R('AB=CB')}$、$${R('AD=CD')}$`, `平行四辺形だから $${R('AB=DC')}$。<br>4つの辺が等しいので、${Q4} は<b style="white-space:nowrap">ひし形</b>${s.b === M.AC ? '（このときは正方形）' : ''}。`],
  both: () => ['対角線の長さと、交わる角を変える。'],
  judge: s => { const pe = s.c === 'perp', nm = pe ? 'ひし形' : '長方形', co = pe ? '垂直に交わる' : '長さの等しい', ok = !s.p && !s.q, seg = s.p ? ['OA', 'OC'] : ['OB', 'OD']; if ((s.p || s.q) < 0) seg.reverse();
    return [`${co}2本の対角線を、それぞれの中点で交わるように置く。`, `はしの4点を結ぶと、${Q4} は${nm}になる。`, ok ? `$p=0,\\ q=0$ なら、それぞれの中点で交わり、${nm}になる。` : `$${R('BD')}$ を平行移動する。対角線は${pe ? '垂直' : '同じ長さ'}のままなのに、${Q4} は${nm}ではない（反例）。`,
      ok ? `$${R('OA')}$ は $${R('OC')}$ に、$${R('OB')}$ は $${R('OD')}$ に重なる。中点で交わるので、${nm}になる。` : `短い $${R(seg[0])}$ を半回転しても、$${R(seg[1])}$ の途中まで。足りない条件は「それぞれの中点で交わる」こと。`]; }
};
const is = (...m) => s => m.includes(s.m), MS = { eq: [0, 3800, 2400, 2600, 4200, 6200, 2600], perp: [0, 3800, 5600, 5200, 3000], both: [0], judge: [0, 2200, 2400, 4200] };
const yes = v => v ? '成り立つ' : '成り立たない';
MA.define({
  id: 'j2-parallelogram', subject: 'J2', unit: '三角形と四角形',
  title: '平行四辺形と特別な平行四辺形',
  lead: '平行四辺形の対角線に「長さが等しい」「垂直に交わる」を加えると、長方形、ひし形、正方形になる。そのわけを、対角線で分かれた4つの三角形で見る。',
  problem: s => ({
    eq: `平行四辺形 $${R('ABCD')}$ の対角線の交点を $${R('O')}$ とする。${EQ} のとき、${Q4} はどんな四角形になるか。そのわけも答えなさい。`,
    perp: `平行四辺形 $${R('ABCD')}$ の対角線の交点を $${R('O')}$ とする。${PE} のとき、${Q4} はどんな四角形になるか。そのわけも答えなさい。`,
    both: `対角線の交点が $${R('O')}$ の平行四辺形 $${R('ABCD')}$ で、$${R('AC=8')}$ cm、$\\angle\\mathrm{AOB}=x$ とする。長方形、ひし形、正方形になるのは、それぞれどんなときか。`,
    judge: s.c === 'perp' ? '「対角線が垂直に交わる四角形は、ひし形である」といえるか。いえないときは、反例を1つかきなさい。' : '「対角線の長さが等しい四角形は、長方形である」といえるか。いえないときは、反例を1つかきなさい。'
  })[s.m],
  vary: s => ({ eq: '$x$（$\\angle\\mathrm{AOB}$ の大きさ）を $50^\\circ$ から $100^\\circ$ まで', perp: `対角線 $${R('BD')}$ の長さ（$${R('AC')}$ は $8$ cm のまま）`, both: `対角線 $${R('BD')}$ の長さと、$x$（$\\angle\\mathrm{AOB}$ の大きさ）`, judge: `$${R('BD')}$ を平行移動する長さ。$p$ は $${R('A')}$ の側へ、$q$ は $${R('D')}$ の側へ` })[s.m],
  params: [
    { key: 'm', type: 'choice', pick: true, label: '対角線', init: 'eq', options: [['eq', '長さが等しい'], ['perp', '垂直に交わる'], ['both', '両方を変える'], ['judge', '反例をさがす']] },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => MS[s.m][n], steps: s => STEPS[s.m](s), when: s => s.m !== 'both' },
    { key: 'c', type: 'choice', label: '調べること', init: 'perp', options: [['perp', '垂直 → ひし形？'], ['eq', '等しい → 長方形？']], onset: v => ({ p: 1, q: v === 'eq' ? -1 : 0 }), when: is('judge') },
    { key: 'x', label: '$x$', name: '角AOBの大きさ', min: 50, max: 100, step: 10, init: 70, marks: [50, 70, 90, 100], show: v => `${v}^\\circ`, when: is('eq') },
    { key: 'b', label: `$${R('BD')}$`, name: 'BDの長さ', min: 5, max: BMAX, step: 1, init: 6, marks: [5, [8, '8＝AC'], BMAX], show: v => `${v}\\ \\mathrm{cm}`, when: is('perp', 'both') },
    { key: 'y', label: '$x$', name: '角AOBの大きさ', min: 60, max: 120, step: 10, init: 70, marks: [60, 90, 120], show: v => `${v}^\\circ`, when: is('both') },
    { key: 'p', label: '$p$', name: 'BDをAの側へずらす長さ', min: -LIM, max: LIM, step: .5, init: 1, marks: [-LIM, [0, '0（中点）'], LIM], when: s => s.m === 'judge' && s.st > 1 },
    { key: 'q', label: '$q$', name: 'BDをDの側へずらす長さ', min: -LIM, max: LIM, step: .5, init: 0, marks: [-LIM, [0, '0（中点）'], LIM], when: s => s.m === 'judge' && s.st > 1 }
  ],
  plots: [{ ratio: .9, view, draw: (g, s) => ({ eq: drawEq, perp: drawPerp, both: drawBoth, judge: drawJudge })[s.m](g, s), handles: s => {
    if (s.m === 'perp' && s.st === 4) return [{ x: s.b / 2, y: 0, name: 'Dを動かす', move: x => ({ b: 2 * x }) }];
    if (s.m === 'judge' && s.st > 1) { const { V, a, e } = M.make(s), Z = M.make({ ...s, p: 0, q: 0 }).V[3], k = M.dot(a, e), d = 1 - k * k; return [{ x: V[3][0], y: V[3][1], name: '対角線BDを動かす', move: (x, y) => { const v = sub([x, y], Z), i = M.dot(v, a), j = M.dot(v, e); return { p: (i - k * j) / d, q: (j - k * i) / d }; } }]; }
    return []; } }],
  readout: s => {
    const n = s.st;
    if (s.m === 'eq') { const { o, k } = M.base(s.x); return n < 6 ? [] : [['○', `$${num(o)}^\\circ$`, SIDE], ['×', `$${num(k)}^\\circ$`, C.gold], ['○＋×', `$${num(o + k)}^\\circ$`, LEN]]; }
    if (s.m === 'judge' && n >= 2) { const pe = s.c === 'perp', ok = !s.p && !s.q; return [[pe ? PE : EQ, yes(true), pe ? PERP : LEN], ['中点で交わる', `$${R('OA=OC')}$ は${yes(!s.p)}<br>$${R('OB=OD')}$ は${yes(!s.q)}`, MID], [Q4, `${pe ? 'ひし形' : '長方形'}${ok ? '' : 'ではない'}`, SIDE]]; }
    return []; },
  cases: s => { if (s.m !== 'both') return { groups: [] }; const e = s.b === M.AC, p = s.y === 90; return { groups: [{ title: '平行四辺形の対角線の条件', items: [{ when: 'どちらもない', then: '平行四辺形', on: !e && !p }, { when: EQ, then: '長方形（4つの角が等しい）', on: e && !p }, { when: PE, then: 'ひし形（4つの辺が等しい）', on: !e && p }, { when: '両方', then: '正方形（角も辺も等しい）', on: e && p }] }] }; },
  points: [
    '平行四辺形の対角線は、それぞれの中点で交わる。',
    `それに ${EQ} を加えると<b>長方形</b>、${PE} を加えると<b>ひし形</b>になる。`,
    '両方を加えると<b>正方形</b>。正方形は、長方形でもあり、ひし形でもある。',
    '中点で交わらない四角形では、垂直でもひし形、長さが等しくても長方形とは<b>いえない</b>。'
  ],
  exercises: [
    { level: '基本', q: `平行四辺形 $${R('ABCD')}$ に次の条件を加えると、長方形、ひし形、正方形のどれになるか答えなさい。<br>(1) ${PE}　(2) $\\angle\\mathrm{A}=90^\\circ$　(3) $${R('AB=BC')}$　(4) ${EQ} と ${PE}`, hint: '平行四辺形では、向かいあう辺も、向かいあう角も等しい。4つの辺や4つの角が等しくなるかを考える。',
      a: '<p>(1) ひし形</p><p>(2) 向かいの角も $90^\\circ$、残りの2つの角も $90^\\circ$ になるので、長方形</p><p>(3) となりあう辺が等しいと、4つの辺が等しくなるので、ひし形</p><p>(4) 長方形でもひし形でもあるので、正方形</p>', show: { m: 'both', b: 8, y: 90 } },
    { level: '基本', q: `長方形 $${R('ABCD')}$ の対角線の交点を $${R('O')}$ とする。$\\angle\\mathrm{AOB}=64^\\circ$ のとき、$\\angle\\mathrm{OAB}$ と $\\angle\\mathrm{OBC}$ の大きさを求めなさい。`, hint: `$${R('OA=OB')}$ だから、${tr('OAB')} は二等辺三角形。`,
      a: `<p>${tr('OAB')} の底角は等しいので $\\angle\\mathrm{OAB}=\\dfrac{180^\\circ-64^\\circ}{2}=58^\\circ$</p><p>$\\angle\\mathrm{OBA}$ も $58^\\circ$ だから $\\angle\\mathrm{OBC}=90^\\circ-58^\\circ=32^\\circ$</p>` },
    { level: '標準', q: `ひし形 $${R('ABCD')}$ の対角線の交点を $${R('O')}$ とする。$\\angle\\mathrm{OBA}=28^\\circ$ のとき、$\\angle\\mathrm{OAB}$ と $\\angle\\mathrm{BCD}$ の大きさを求めなさい。`, hint: 'ひし形の対角線は垂直に交わり、4つの直角三角形は合同になる。',
      a: `<p>$\\angle\\mathrm{AOB}=90^\\circ$ だから $\\angle\\mathrm{OAB}=180^\\circ-90^\\circ-28^\\circ=62^\\circ$</p><p>${tr('OAB')} と合同な三角形だから、$\\angle\\mathrm{OCB}$ も $\\angle\\mathrm{OCD}$ も $62^\\circ$。$\\angle\\mathrm{BCD}=62^\\circ\\times2=124^\\circ$</p>` },
    { level: '標準', q: '次のことがらは正しいか。正しくないときは、反例がどんな四角形かを答えなさい。<br>(1) 対角線の長さが等しい平行四辺形は、長方形である。<br>(2) 対角線の長さが等しく、垂直に交わる四角形は、正方形である。', hint: '「平行四辺形」と「四角形」のちがいに注意する。対角線の交わる点は、いつも中点か。',
      a: '<p>(1) 正しい。平行四辺形なので、対角線はそれぞれの中点で交わる。</p><p>(2) 正しくない。反例は、等しい長さの対角線が垂直に交わり、交点がどちらかの対角線の中点でない四角形（たとえば、一方の対角線だけが中点で交わる、たこの形の四角形）。</p>' },
    { level: '発展', q: `平行四辺形 $${R('ABCD')}$ の辺 $${R('BC')}$ の中点を $${R('M')}$ とする。$${R('AM=DM')}$ のとき、${Q4} は長方形であることを証明しなさい。`, hint: `${tr('ABM')} と ${tr('DCM')} に注目する。$\\angle\\mathrm{B}$ と $\\angle\\mathrm{C}$ の和は何度か。`,
      a: `<p>${tr('ABM')} と ${tr('DCM')} で、$${R('AB=DC')}$（平行四辺形の向かいあう辺）、$${R('BM=CM')}$（$${R('M')}$ は中点）、$${R('AM=DM')}$（仮定）</p><p>3組の辺がそれぞれ等しいので $\\triangle\\mathrm{ABM}\\equiv\\triangle\\mathrm{DCM}$。よって $\\angle\\mathrm{B}=\\angle\\mathrm{C}$</p><p>$${R('AB')}\\,/\\!/\\,${R('DC')}$ より $\\angle\\mathrm{B}+\\angle\\mathrm{C}=180^\\circ$ だから、どちらも $90^\\circ$。向かいあう角も等しいので、4つの角が $90^\\circ$ になり、長方形である。</p>` }
  ],
  thumb: { m: 'both', b: 10, y: 90 }
});
})();
