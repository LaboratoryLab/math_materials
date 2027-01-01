import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-moves'), D = Math.PI / 180;
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i])), sub = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0), same = (p, q, msg, e = 1e-9) => p.forEach((v, i) => near(v, q[i], e, msg));
/** たすき掛けの面積（符号つき）。表裏が入れかわると符号が変わる */
const area = ([a, b, c]) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
const Q = [...MA.range(4, 7).flatMap(p => MA.range(-2, 2).map(q => ({ mv: 'shift', p, q }))), ...MA.range(60, 180, 15).map(a => ({ mv: 'turn', a })), ...MA.range(-25, 20, 5).map(t => ({ mv: 'flip', t })), ...['a', 'i', 'u', 'e'].map(fig => ({ mv: 'which', fig }))].map(s => [s, m.make(s)]);
const img = (q, u = 1) => q.T.map(p => m.go(q, p, u)), pairs = [[0, 1], [1, 2], [2, 0]];
/** 直線 ℓ の上の2点。傾き t° は「たてに 1 進むと右へ tan t」として、式を使わずに作る */
const onL = q => [q.P, [q.P[0] + Math.tan(q.t * D), q.P[1] + 1]];

test('どの移動でも、3辺の長さは変わらない。平行移動と回転は表のまま、対称移動だけ裏返る（全目盛り）', () => {
  for (const [s, q] of Q) { const I = img(q), at = JSON.stringify(s); for (const [i, j] of pairs) near(dist(I[i], I[j]), dist(q.T[i], q.T[j]), 1e-9, at); near(area(I), (q.k === 'flip' ? -1 : 1) * area(q.T), 1e-9, `向き ${at}`); assert.ok(Math.abs(area(q.T)) > 1.5); }
});
test('平行移動：3つの線分は平行で長さが等しい（方眼の数え方で調べる）', () => {
  for (const [s, q] of Q.filter(x => x[0].mv === 'shift')) img(q).forEach((p, i) => assert.deepEqual([...sub(p, q.T[i])].map(v => Math.round(v * 1e6) / 1e6), [s.p, s.q]));
});
test('回転移動：中心からの距離が等しく、回した角は3つとも a（複素数のかけ算で求めた点と一致）', () => {
  for (const [s, q] of Q.filter(x => x[1].k === 'turn')) img(q).forEach((p, i) => { const [x, y] = q.T[i], r = q.a * D, n = 3600; let z = [x, y]; const c = Math.cos(r / n), d = Math.sin(r / n); for (let k = 0; k < n; k++) z = [z[0] * c - z[1] * d, z[0] * d + z[1] * c]; same(p, z, `${q.a}`, 1e-8); near(dist(p, q.O), dist(q.T[i], q.O), 1e-9, '距離'); near(Math.acos(MA.clamp(dot(p, q.T[i]) / dist(p, q.O) ** 2, -1, 1)) / D, q.a, 1e-5, '角'); });
});
test('対称移動：ℓ は線分の垂直二等分線。ℓ 上のどの点からも A と A′ は同じ距離', () => {
  for (const [s, q] of Q.filter(x => x[1].k === 'flip')) { const [a, b] = onL(q), v = sub(b, a); img(q).forEach((p, i) => { const M = [(p[0] + q.T[i][0]) / 2, (p[1] + q.T[i][1]) / 2], w = sub(M, a); near(v[0] * w[1] - v[1] * w[0], 0, 1e-9, '中点は ℓ の上'); near(dot(v, sub(p, q.T[i])), 0, 1e-9, '垂直'); same(M, m.foot(q, q.T[i]).m, 'M'); for (const k of [-3, 0, 2]) { const z = [a[0] + v[0] * k, a[1] + v[1] * k]; near(dist(z, p), dist(z, q.T[i]), 1e-9, '距離'); } }); }
});
test('折り返す途中：三角形はのび縮みせず、ℓ からの距離も変わらない立体の半回転。終わりは対称移動の位置', () => {
  for (const [s, q] of Q.filter(x => x[1].k === 'flip')) { const [a, b] = onL(q).map(p => [...p, 0]), v = sub(b, a), l = Math.hypot(...v), cross = (p, r) => [p[1] * r[2] - p[2] * r[1], p[2] * r[0] - p[0] * r[2], p[0] * r[1] - p[1] * r[0]];
    for (const w of MA.range(0, 180, 5)) { const F = q.T.map(p => m.fold(q, p, w)); for (const [i, j] of pairs) near(dist(F[i], F[j]), dist(q.T[i], q.T[j]), 1e-9, `辺 w=${w}`);
      F.forEach((p, i) => { const h = x => Math.hypot(...cross(sub(x, a), v)) / l; near(h(p), h([...q.T[i], 0]), 1e-9, '距離'); near(dot(sub(p, [...q.T[i], 0]), v), 0, 1e-9, 'ℓ にそっては動かない'); assert.ok(p[2] >= -1e-9, '紙の上側を通る'); }); }
    q.T.forEach((p, i) => { same(m.fold(q, p, 0), [...p, 0], '始め'); same(m.fold(q, p, 180), [...img(q)[i], 0], '終わり'); }); }
});
test('斜めの見え方：真上から見ると図のまま。写した面の表裏は、画面での向き（面積の符号）と一致し、つぶれて見えるのは一瞬だけ', () => {
  for (const [s, q] of Q.filter(x => x[1].k === 'flip')) {
    const top = m.cam(q, 0); q.T.forEach(p => same(top.to(p), p, '真上')); let thin = 0;
    for (const w of MA.range(0, 180, 2)) { const c = m.cam(q, 1), A = area(q.T.map(p => c.to(m.fold(q, p, w)))), S = m.sheet(q, w).map(c.to), a = area(q.T); if (Math.abs(A / a) < .12) { thin++; continue; } assert.equal(m.front(q, w, c.eye), A * a > 0, `w=${w} t=${s.t}`); assert.equal(area([S[0], S[1], S[2]]) * area(m.sheet(q, 0).map(c.to)) > 0, A * a > 0); }
    assert.ok(thin <= 10, `つぶれて見える角度の幅 ${thin * 2}°`);
    const c = m.cam(q, 1), W = MA.range(0, 180, 4).map(w => m.front(q, w, c.eye)); assert.equal(W.filter((v, i) => i && v !== W[i - 1]).length, 1, '裏に変わるのは1回だけ');
  }
});
test('ℓ の傾き −25° では ちょうど C を通り、C は動かない。ほかの傾きでは三角形は ℓ の左側だけにある', () => {
  const q = m.make({ mv: 'flip', t: -25 }); same(m.go(q, q.T[2]), q.T[2], 'C');
  for (const [s, q] of Q.filter(x => x[1].k === 'flip')) { const [a, b] = onL(q), v = sub(b, a); q.T.forEach((p, i) => { const k = v[0] * (p[1] - a[1]) - v[1] * (p[0] - a[0]); assert.ok(s.t === -25 && i === 2 ? Math.abs(k) < 1e-9 : k > .1, `${s.t} ${i}`); }); }
});
/** 点が三角形の内側にあるか */
const inside = (p, [a, b, c]) => { const f = (u, v) => (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]), x = [f(a, b), f(b, c), f(c, a)]; return x.every(v => v > 0) || x.every(v => v < 0); };
test('もとの図形と移動した図形は、どの目盛りでも重ならない', () => {
  for (const [s, q] of Q) { const I = img(q), fill = T => MA.range(0, 20).flatMap(i => MA.range(0, 20 - i).map(j => { const a = (i + .3) / 21, b = (j + .3) / 21; return [0, 1].map(k => T[0][k] + (T[1][k] - T[0][k]) * a + (T[2][k] - T[0][k]) * b); })); assert.ok(!fill(q.T).some(p => inside(p, I)) && !fill(I).some(p => inside(p, q.T)), JSON.stringify(s)); }
});
test('見分ける：3本の垂直二等分線は、平行移動で平行、回転移動で中心の1点、対称移動で1本に重なる（連立方程式で交点を求めて比べる）', () => {
  for (const [s, q] of Q) {
    const I = img(q), on = (i, z) => dist(z, q.T[i]) - dist(z, I[i]), B = q.T.map((p, i) => m.bisector(p, I[i])); if (s.t === -25) continue;
    B.forEach((b, i) => { for (const k of [-4, 0, 3]) near(on(i, [b.m[0] + b.d[0] * k, b.m[1] + b.d[1] * k]), 0, 1e-9, '2点から等しい距離'); });
    for (const [i, j] of pairs) { // 2(A'-A)・z = |A'|²-|A|²
      const e = k => [...sub(I[k], q.T[k]).map(v => 2 * v), dot(I[k], I[k]) - dot(q.T[k], q.T[k])], [a, b, c] = e(i), [f, g, h] = e(j), det = a * g - b * f, r = m.meet(B[i], B[j]);
      if (q.k === 'turn') same(r, [(c * g - b * h) / det, (a * h - c * f) / det], '交点', 1e-7), same(r, q.O, '中心', 1e-7);
      else { near(det, 0, 1e-9, '交わらない'); const z = m.add(B[i].m, [0, 0]); assert.equal(r, Math.abs(on(j, z)) < 1e-9 ? 'same' : 'para'); if (q.k === 'flip' || s.mv === 'which') assert.equal(r, q.k === 'flip' ? 'same' : 'para'); } }
    if (q.k === 'shift') assert.ok(pairs.some(([i, j]) => m.meet(B[i], B[j]) === 'para'), '平行移動では、3本が全部重なることはない');
    if (s.mv === 'which') assert.equal(t.cases({ ...s, st: 3 }).groups[0].items.findIndex(x => x.on), { shift: 0, turn: 1, flip: 2 }[q.k]);
  }
  assert.equal(t.cases({ mv: 'which', fig: 'a', st: 2 }).groups.length, 0, '調べおわるまで答えを出さない');
});
test('動いている途中も、三角形と紙は枠の中', () => {
  for (const [w, h] of [[366, 315], [900, 490]]) for (const [s0, q] of Q) for (const st of MA.range(0, s0.mv === 'flip' ? 4 : 3, .05)) {
    const s = MA.fix(t, { ...MA.initState(t), ...s0, st }), g = new MA.Plot(w, h, { ...t.plots[0].view(s, w, h), fs: 15 }), n = Math.ceil(st - 1e-6), ok = (p, x) => assert.ok(p[0] > g.x0 - .01 && p[0] < g.x1 + .01 && p[1] > g.y0 - .01 && p[1] < g.y1 + .01, `${x} ${w} ${JSON.stringify(s)}`);
    const F = q.k === 'flip' && (n === (s.mv === 'flip' ? 1 : 3) || s.mv === 'flip' && n === 2), k = F ? MA.prog(st, n, 0, .2) - MA.prog(st, n, .84, 1) : 0, a = F ? 180 * MA.prog(st, n, .2, .82) : 0, to = q.k === 'flip' ? m.cam(q, k).to : p => p;
    [...q.T, ...img(q), ...(F ? [...q.T.map(p => m.fold(q, p, a)), ...(k > .5 ? m.sheet(q, a) : [])] : [])].forEach(p => ok(to(p), 'はみ出し'));
  }
});
test('段階の説明に出る数が、動かした値と合う', () => {
  const f = t.params.find(p => p.type === 'step').steps;
  for (const [s0] of Q) { const L = f({ ...MA.initState(t), ...s0 }).join(''); if (s0.mv === 'shift') assert.ok(L.includes(s0.q === 0 ? `右へ $${s0.p}$ だけ` : `右へ $${s0.p}$、${s0.q < 0 ? `下へ $${-s0.q}$` : `上へ $${s0.q}$`}`)); if (s0.mv === 'turn') assert.ok(L.includes(`${s0.a}^\\circ`) && L.includes('点対称移動') === (s0.a === 180)); if (s0.mv === 'flip') assert.equal(L.includes('折っても動かない'), s0.t === -25); }
});

/* 練習：座標の上で実際に動かして、条件に合う移動を総当たりで探す */
const R4 = (p, k) => { let [x, y] = p; for (let i = 0; i < k; i++) [x, y] = [-y, x]; return [x + 0, y + 0]; }, eq = (P, S) => P.every((p, i) => dist(p, S[i]) < 1e-9);
test('練習1 平行移動で BE=7、平行なのは BE と CF', () => { const T = [[0, 0], [2, 5], [4, 1]]; for (let a = 0; a < 360; a += 15) { const v = [7 * Math.cos(a * D), 7 * Math.sin(a * D)], F = T.map(p => [p[0] + v[0], p[1] + v[1]]); [1, 2].forEach(i => { const w = sub(F[i], T[i]); near(Math.hypot(...w), 7, 1e-9, '長さ'); near(w[0] * v[1] - w[1] * v[0], 0, 1e-9, '平行'); }); } });
test("練習2 AA'=9 cm、90°", () => { for (const a of [0, 33, 70]) { const P = [0, 0], d = [Math.cos(a * D), Math.sin(a * D)], A = [-4.5 * d[1] + 2 * d[0], 4.5 * d[0] + 2 * d[1]], B = [4.5 * d[1] + 2 * d[0], -4.5 * d[0] + 2 * d[1]]; for (const k of [-5, 1, 6]) near(dist(A, [d[0] * k, d[1] * k]), dist(B, [d[0] * k, d[1] * k]), 1e-9, 'ℓ 上の点から等しい'); near(dist(A, B), 9, 1e-9, '長さ'); near(dot(sub(B, A), d), 0, 1e-9, '垂直'); } });
test('練習3 正方形：(1) 左回り 90°、(2) 180°、(3) BD を軸とする対称移動', () => {
  const O = [0, 0], A = [1, 1], B = [-1, 1], C = [-1, -1], E = [1, -1], T = [O, A, B], find = S => [1, 2, 3].filter(k => eq(T.map(p => R4(p, k)), S)); assert.ok(area([A, B, C]) > 0, '左回り');
  assert.deepEqual(find([O, B, C]), [1]); assert.deepEqual(find([O, C, E]), [2]); assert.deepEqual(find([O, C, B]), []); // OCB は回転では重ならない
  const refl = (p, d) => { const k = 2 * dot(p, d) / dot(d, d); return [k * d[0] - p[0], k * d[1] - p[1]]; }; assert.deepEqual([[1, 0], [0, 1], A, B].map(d => eq(T.map(p => refl(p, d)), [O, C, B])), [false, false, false, true], '軸は直線 BD');
});
test('練習4 平行移動（右へ5、下へ3）、y 軸について対称、原点のまわりに 180°', () => {
  const T = [[-4, 1], [-1, 2], [-3, 5]], S = [[[1, -2], [4, -1], [2, 2]], [[4, 1], [1, 2], [3, 5]], [[4, -1], [1, -2], [3, -5]]], kinds = { '右5下3': p => [p[0] + 5, p[1] - 3], x軸: p => [p[0], -p[1]], y軸: p => [-p[0], p[1]], 'y=x': p => [p[1], p[0]], 90: p => R4(p, 1), 180: p => R4(p, 2), 270: p => R4(p, 3) };
  assert.deepEqual(S.map(x => Object.keys(kinds).filter(k => eq(T.map(kinds[k]), x))), [['右5下3'], ['y軸'], ['180']]);
  const q = t.exercises[3].q; S.flat().forEach(([x, y]) => assert.ok(q.includes(`$(${x},\\ ${y})$`)));
});
test('練習5 AP=6 cm、ℓ に垂直な平行移動', () => { const T = [[-.5, 0], [-2.9, 1.3], [-1.7, 4]], G = T.map(([x, y]) => [-x, y]).map(([x, y]) => [6 - x, y]); T.forEach((p, i) => { assert.ok(-p[0] < 3); same(sub(G[i], p), [6, 0], '移動'); }); });
