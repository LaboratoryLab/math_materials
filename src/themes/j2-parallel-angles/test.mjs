import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-parallel-angles'), D = Math.PI / 180;
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), sub = (p, q) => [p[0] - q[0], p[1] - q[1]], len = v => Math.hypot(...v), dot = (u, v) => u[0] * v[0] + u[1] * v[1], cr = (u, v) => u[0] * v[1] - u[1] * v[0];
/** 3点の座標から測った角 POQ の大きさ（内積で求める。教材の計算では使っていない） */
const meas = (p, o, q) => Math.acos(MA.clamp(dot(sub(p, o), sub(q, o)) / len(sub(p, o)) / len(sub(q, o)), -1, 1)) / D;
/** 角 S の2つの辺の上の点 */
const arms = S => [S.a0, S.a0 + S.w].map(a => [S.O[0] + Math.cos(a * D), S.O[1] + Math.sin(a * D)]);
/** 2つの角がぴったり重なるか（頂点と2つの辺を座標で比べる） */
const same = (S, T, msg) => { near(len(sub(S.O, T.O)), 0, 1e-9, msg); arms(S).forEach((p, i) => near(len(sub(p, arms(T)[i])), 0, 1e-9, msg)); };
/** 角 S の1つ目の辺が点 p、2つ目の辺が点 q の向きで、大きさも座標で測った値と一致するか */
const along = (S, p, q, msg) => { near(S.w, meas(p, S.O, q), 1e-6, msg); arms(S).forEach((x, i) => { const v = sub([p, q][i], S.O), u = sub(x, S.O); near(cr(u, v) / len(v), 0, 1e-9, msg); assert.ok(dot(u, v) > 0, msg); }); };
const rg = k => { const p = t.params.find(q => q.key === k); return MA.range(p.min, p.max, p.step); }, init = MA.initState(t), steps = s => MA.stepsOf(t.params.find(p => p.key === 'st'), s);
const TR = rg('b').flatMap(b => rg('c').map(c => MA.fix(t, { ...init, k: 'tri', b, c }))).map(s => [s.b, s.c]), BD = rg('a').flatMap(a => rg('e').map(e => [a, e]));

test('問い1：∠a を平行移動すると ∠b（同位角）に、さらに半回転すると ∠c（錯角）に重なるのは、平行なときだけ。対頂角はいつも等しい', () => {
  for (const d of MA.range(-15, 15, 1)) {
    const q = m.par(d), { P, Q } = q, on = x => [x, Q[1] + (x - Q[0]) * Math.tan(d * D)], mL = on(-3), mR = on(3), low = [2 * Q[0] - P[0], 2 * Q[1] - P[1]], ell = [-3, P[1]];
    along(q.a, ell, Q, `a ${d}`); along(q.b, mL, low, `b ${d}`); along(q.c, mR, P, `c ${d}`);
    near(meas(mL, Q, low), meas(mR, Q, P), 1e-6, '対頂角'); same(m.carry(q.b, Q, 1, 1), q.c, '∠b の半回転');
    const A = m.carry(q.a, Q, 1), B = m.carry(q.a, Q, 1, 1), gap = (S, T) => len(sub(arms(S)[0], arms(T)[0]));
    if (d === 0) { same(A, q.b, '同位角'); same(B, q.c, '錯角'); } else { assert.ok(gap(A, q.b) > .01 && gap(B, q.c) > .01, `ずれる ${d}`); near(meas(ell, P, Q) - meas(mL, Q, low), d, 1e-6, 'ずれは m の傾き'); }
  }
});
test('問い1：結果の欄・説明・場合分けが、座標で測った角と合う', () => {
  for (const d of rg('d')) for (const st of MA.range(0, 4, .25)) {
    const s = { ...init, d, st }, R = t.readout(s).map(r => +r[1].replace(/\D/g, '')), e = st > 3 && st < 4 ? null : d; if (st < 1 || e === null) continue;
    const q = m.par(d), P = q.P, Q = q.Q, c = meas([3, Q[1] + (3 - Q[0]) * Math.tan(d * D)], Q, P); near(R[0], meas([-3, P[1]], P, Q), 1e-6); R.slice(1).forEach(v => near(v, c, 1e-6));
    if (st === 4) assert.equal(t.cases(s).groups[0].items[0].on, R[0] === R[1]);
    const L = steps(s); assert.equal(/等しくない/.test(L[1]), R[0] !== R[1]); assert.equal(/ずれる/.test(L[3]), R[0] !== R[1]);
  }
});
test('運ぶ途中：角の大きさは変わらず、頂点はまっすぐ動く。平行移動の間は向きも変わらない', () => {
  const list = [...[-15, 0, 10].map(d => m.par(d)).map(q => [q.a, q.Q]), ...TR.map(([b, c]) => m.tri(b, c)).flatMap(q => [[q.a, q.C], [q.b, q.C]]), ...BD.map(([a, e]) => m.bend(a, e)).flatMap(q => [[q.a, q.P], [q.b, q.P], [q.a, q.G]])];
  for (const [S, T] of list) for (const x of MA.range(0, 2, .1)) { const K = m.carry(S, T, Math.min(1, x), Math.max(0, x - 1)), A = arms(K), B = arms(S); near(meas(A[0], K.O, A[1]), meas(B[0], S.O, B[1]), 1e-6, '大きさ'); near(cr(sub(K.O, S.O), sub(T, S.O)), 0, 1e-9, '道すじ'); if (x <= 1) A.forEach((p, i) => near(len(sub(sub(p, K.O), sub(B[i], S.O))), 0, 1e-9, '向き')); }
});
test('問い2：∠b は ∠ECD に、∠a は ∠ACE に重なり、3つの角ですきまなく一直線になる（全目盛り）', () => {
  for (const [b, c] of TR) {
    const q = m.tri(b, c), { A, B, C, D: X } = q, at = `b=${b} c=${c}`, E = [C[0] + A[0] - B[0], C[1] + A[1] - B[1]], a = meas(B, A, C); // E：BA を C まで平行移動
    near(meas(A, B, C), b, 1e-6, at); near(meas(A, C, B), c, 1e-6, at); assert.ok(a >= 30 - 1e-6, at); near(cr(q.e, sub(E, C)), 0, 1e-9, at);
    along(q.a, B, C, `a ${at}`); along(q.b, C, A, `b ${at}`); along(q.c, A, B, `c ${at}`);
    const a1 = m.carry(q.a, C, 1, 1), b1 = m.carry(q.b, C, 1); along(b1, X, E, `∠ECD ${at}`); along(a1, E, A, `∠ACE ${at}`);
    near(len(sub(arms(b1)[1], arms(a1)[0])), 0, 1e-9, at); near(len(sub(arms(a1)[1], arms(q.c)[0])), 0, 1e-9, at); near(meas(arms(q.c)[1], C, X), 180, 1e-5, '一直線'); near(meas(A, C, X), a + meas(A, B, C), 1e-6, '外角');
    const R = t.readout({ k: 'tri', b, c, st: 5 }).map(r => r[1].match(/\d+/g).map(Number)); near(R[0][0], a, 1e-6, at); assert.equal(R[0][0] + R[0][1] + R[0][2], R[0][3]); near(R[1][2], meas(A, C, X), 1e-6, at); assert.equal(R[1][0] + R[1][1], R[1][2]);
  }
});
test('問い3：移した2つの角で ∠APB がちょうどうまる。AP をのばした三角形の外角としても同じ（全目盛り）', () => {
  for (const [a, e] of BD) {
    const q = m.bend(a, e), { A, B, P, G } = q, at = `a=${a} b=${e}`, r = X => [X[0] + 1, X[1]], left = [-1, 0], x = meas(A, P, B);
    near(A[1], q.h, 1e-12); near(B[1], -q.h, 1e-12); near(cr(sub(P, A), sub(G, A)), 0, 1e-9, 'G は AP の延長上'); near(G[1], B[1], 1e-9);
    along(q.a, P, r(A), at); along(q.b, r(B), P, at); along(q.x, A, B, at);
    along(m.carry(q.a, P, 1, 1), A, left, at); along(m.carry(q.b, P, 1, 1), left, B, at); along(m.carry(q.a, G, 1, 1), P, B, at);
    near(x, meas(r(A), A, P) + meas(r(B), B, P), 1e-6, at); near(x, meas(P, B, G) + meas(P, G, B), 1e-6, `外角 ${at}`); near(+t.readout({ k: 'bend', a, e, st: 3 })[0][1].match(/=(\d+)/)[1], x, 1e-6, at);
    assert.ok(2 * q.r < G[0] - B[0], `三角形の中で2つの角がぶつからない ${at}`);
  }
});
test('図：スライダーの全部の組で、頂点と移した角が枠に入る', () => {
  const S = [...rg('d').map(d => ({ k: 'par', d })), ...TR.map(([b, c]) => ({ k: 'tri', b, c })), ...BD.map(([a, e]) => ({ k: 'bend', a, e }))];
  for (const s of S) for (const [w, h] of [[366, 293], [900, 490]]) { const g = new MA.Plot(w, h, { ...t.plots[0].view(s), fs: 15 }), q = s.k === 'par' ? m.par(s.d) : s.k === 'tri' ? m.tri(s.b, s.c) : m.bend(s.a, s.e); [q.A, q.B, q.C, q.D, q.G, q.P, q.Q].filter(Boolean).forEach(p => assert.ok(g.X(p[0]) > 15 && g.X(p[0]) < w - 15 && g.Y(p[1]) > 15 && g.Y(p[1]) < h - 15, JSON.stringify(s))); }
});

/* 練習：座標の上に図をかいて、角を測る */
const ray = (p, a, y) => [p[0] + (y - p[1]) / Math.tan(a * D), y]; // p から a° の向きに進んで、高さ y に着く点
test('練習1 72°、72°、108°', () => { const P = [0, 2], Q = ray(P, 72, 0), low = ray(P, 72, -2), up = [-5, 2]; near(meas(up, P, Q), 72, 1e-9); near(meas([-5, 0], Q, low), 72, 1e-9, '同位角'); near(meas([5, 0], Q, P), 72, 1e-9, '錯角'); near(meas([5, 0], Q, low), 108, 1e-9, 'となり'); });
test('練習2 57°、123°', () => { const B = [0, 0], A = [Math.cos(75 * D), Math.sin(75 * D)], hit = []; for (let i = 1; i < 4000; i++) { const C = [i / 1000, 0]; if (Math.abs(meas(B, A, C) - 48) < .03) hit.push(C); } assert.ok(hit.length); hit.forEach(C => { near(meas(A, C, B), 57, .05); near(meas(A, C, [C[0] + 1, 0]), 123, .05); }); });
test('練習3 57°（P の高さを変えても1通り）', () => { for (const y of [.5, 1, 1.6]) { const A = [0, 2], P = ray(A, -38, y), ok = []; for (let i = 1; i < 1800; i++) { const B = ray(P, i / 10, 0); if (Math.abs(meas(A, P, B) - 95) < 1e-6) ok.push(meas([B[0] + 1, 0], B, P)); } assert.equal(ok.length, 1); near(ok[0], 57, 1e-6); } });
test('練習4 128°（∠B を変えても同じ。内心を辺の長さから求める）', () => { for (const b of [20, 50, 90]) { const B = [0, 0], A = [Math.cos(b * D), Math.sin(b * D)], C = [Math.sin(76 * D) / Math.sin((104 - b) * D), 0], x = len(sub(B, C)), y = len(sub(C, A)), z = len(sub(A, B)), I = [0, 1].map(i => (x * A[i] + y * B[i] + z * C[i]) / (x + y + z)); near(meas(B, A, C), 76, 1e-6); near(meas(B, I, C), 128, 1e-6); } });
test('練習5 35°', () => { for (const [y1, y2] of [[2, 1], [2.5, .7]]) { const A = [0, 3], P = ray(A, -30, y1), find = (U, V, w, lo, hi, y) => { let a = lo, b = hi; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (meas(U, V, ray(V, c, y)) < w) a = c; else b = c; } return ray(V, a, y); }; const Q = find(A, P, 75, 180.001, 269, y2), B = find(P, Q, 80, 359.999, 271, 0); assert.ok(Q[0] < P[0] && B[0] > Q[0], '右下、左下、右下'); near(meas(A, P, Q), 75, 1e-6); near(meas(P, Q, B), 80, 1e-6); near(meas([B[0] - 1, 0], B, Q), 35, 1e-6); } });
