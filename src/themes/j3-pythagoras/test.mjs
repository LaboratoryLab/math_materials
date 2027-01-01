import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t: T0, MA } = load('j3-pythagoras');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const shoe = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;
/** 点が凸多角形の中にあるか（e>0：周もふくむ、e<0：周から |e| より内側だけ） */
const inside = (p, q, e = 1e-9) => { const s = q.map((u, i) => { const v = q[(i + 1) % q.length]; return ((v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0])) / dist(u, v); }); return s.every(v => v >= -e) || s.every(v => v <= e); };
/** 2つの凸多角形が重なっていないか：どれかの辺に垂直な向きにうつすと、影が離れる（接するのはよい） */
const apart = (P, Q) => [P, Q].some(R => R.some((u, i) => { const v = R[(i + 1) % R.length], L = dist(u, v), nx = (u[1] - v[1]) / L, ny = (v[0] - u[0]) / L, h = X => X.map(p => p[0] * nx + p[1] * ny), a = h(P), b = h(Q); return Math.max(...a) <= Math.min(...b) + 1e-9 || Math.max(...b) <= Math.min(...a) + 1e-9; }));
const A = MA.range(2, 6, .5), all = fn => A.forEach(a => fn(m.make(a), a, 4, `a=${a}`));
const same = (p, q, at) => { assert.equal(p.length, q.length); p.forEach(x => assert.ok(q.some(y => dist(x, y) < 1e-9), at)); };
const grid = (S, fn) => { for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) fn([(i + .487) * S / 40, (j + .519) * S / 40]); };
/** 画面と同じ順（段階3・4で進み、段階6の右の図で逆にたどる）の、進み具合の組 */
const PATH = MA.range(0, 3, .02).map(v => m.turn(v));

test('はじめの図：直角三角形の3辺の上の正方形。1辺は三角形の辺と同じで、三角形の外側。c² は座標の面積が a²+b² と一致', () => all((r, a, b, at) => {
  const [O, P, L] = r.T[0]; near(dist(O, P), a, 1e-12, at); near(dist(O, L), b, 1e-12, at); near((P[0] - O[0]) * (L[0] - O[0]) + (P[1] - O[1]) * (L[1] - O[1]), 0, 1e-12, at);
  for (const [q, u, v] of [[r.a2, O, P], [r.b2, O, L], [r.c2, P, L]]) { const d = dist(u, v); q.forEach((x, i) => near(dist(x, q[(i + 1) % 4]), d, 1e-9, at)); near(dist(q[0], q[2]), d * Math.SQRT2, 1e-9, at); near(dist(q[1], q[3]), d * Math.SQRT2, 1e-9, at); [u, v].forEach(x => assert.ok(q.some(y => dist(x, y) < 1e-12), at)); assert.ok(apart(q, r.T[0]), at); }
  near(shoe(r.c2), shoe(r.a2) + shoe(r.b2), 1e-9, at);
}));
test('三角形を写して運ぶ：形と大きさが変わらず、次の辺にぴったりつく', () => all((r, a, b, at) => { for (let k = 0; k < 3; k++) { same(m.copy(r, k, 0), r.T[k], at); m.copy(r, k, 1).forEach((p, i) => near(dist(p, r.T[k + 1][i]), 0, 1e-9, at)); for (const u of MA.range(0, 1, .05)) { const p = m.copy(r, k, u); near(dist(p[0], p[1]), a, 1e-9, at); near(dist(p[0], p[2]), b, 1e-9, at); near(dist(p[1], p[2]), Math.sqrt(shoe(r.c2)), 1e-9, at); } } }));
test('4つの三角形と c² で、1辺 a+b の正方形をすきまも重なりもなくうめる', () => all((r, a, b, at) => { near(shoe(r.big), (a + b) ** 2, 1e-9, at); near(r.T.reduce((s, p) => s + shoe(p), 0) + shoe(r.c2), shoe(r.big), 1e-9, at); grid(r.s, p => assert.equal([...r.T, r.c2].filter(q => inside(p, q)).length, 1, at)); }));
test('並べかえ：平行移動だけで、途中でも三角形どうしが重ならず、大きな正方形からはみ出さない（だから残りの面積はいつも c²）', () => all((r, a, b, at) => { assert.deepEqual([...PATH[0]], [0, 0, 0, 0]); assert.deepEqual([...PATH.at(-1)], [0, 1, 1, 1]); for (const u of PATH) { const T = m.slide(r, u), w = `${at} u=${u}`;
  T.forEach((p, k) => { const d = [p[0][0] - r.T[k][0][0], p[0][1] - r.T[k][0][1]]; p.forEach((q, i) => { near(q[0] - r.T[k][i][0], d[0], 1e-12, w); near(q[1] - r.T[k][i][1], d[1], 1e-12, w); assert.ok(inside(q, r.big), w); }); for (let j = 0; j < k; j++) assert.ok(apart(p, T[j]), `重なる ${j},${k} ${w}`); }); } }));
test('順番を守らないと重なる：右上より先に左上を動かす途中は重なる（上の検査が重なりを見つけられることの確かめ）', () => { const r = m.make(3); assert.ok(MA.range(.1, .9, .1).some(v => { const T = m.slide(r, [0, 0, 0, v]); return !apart(T[2], T[3]); })); });
test('並べかえたあと：残りは1辺 a と1辺 b の正方形だけ。はじめの図の a² と b² を、まっすぐ移すとちょうど重なる', () => all((r, a, b, at) => { const T = m.slide(r, [0, 1, 1, 1]), H = m.holes(r), A2 = m.move(r.a2, r.up), B2 = m.move(r.b2, r.right); same(A2, H.a, at); same(B2, H.b, at); grid(r.s, p => assert.equal([...T, A2, B2].filter(q => inside(p, q)).length, 1, at)); near(shoe(A2) + shoe(B2), shoe(r.c2), 1e-9, at); near(shoe(A2), a * a, 1e-9, at); near(shoe(B2), b * b, 1e-9, at); }));
test('表：最後の段階で出す。2つの残りは、別々に求めて同じ値。座標で測った面積とも一致', () => { for (const a of A) { assert.equal(T0.table({ a, st: 5 }, () => true), null); const r = m.make(a), R = T0.table({ a, st: 6 }, () => true).rows, v = s => +s.replace(/\$/g, '').split('=').pop(); near(v(R[0][1]), shoe(r.big), 1e-9); near(v(R[1][1]), r.T.reduce((s, p) => s + shoe(p), 0), 1e-9); near(v(R[2][1].value), shoe(r.c2), 1e-9); near(v(R[3][1].value), shoe(r.a2) + shoe(r.b2), 1e-9); } });
test('画面に入る範囲：段階5までは3つの正方形、最後は大きな正方形2つが、全部入る', () => { for (const a of A) for (const [w, h] of [[366, 358], [860, 560]]) { const r = m.make(a), V = st => T0.plots[0].view({ a, st }, w, h), ok = (v, P) => P.forEach(p => assert.ok(p[0] >= v.x[0] && p[0] <= v.x[1] && p[1] >= v.y[0] && p[1] <= v.y[1])); for (const st of MA.range(0, 5, .5)) ok(V(st), [...r.big, ...r.a2, ...r.b2]); ok(V(6), [...r.big, ...m.move(r.big, [r.s * 1.22, 0])]); } });

/** 長さだけから三角形の面積を求める（ヘロンの公式） */
const heron = (x, y, z) => { const s = (x + y + z) / 2; return Math.sqrt(s * (s - x) * (s - y) * (s - z)); };
test('練習1 13cm', () => { near(heron(5, 12, 13), 5 * 12 / 2, 1e-9); /* 3辺 5,12,13 の三角形の面積が「5と12が直角」のときと同じ */ });
test('練習2 7cm', () => { near(heron(3, 7, Math.sqrt(58)), 3 * 7 / 2, 1e-9); });
test('練習3 29cm²、√29cm', () => { const E = [2, 0], F = [7, 2], G = [5, 7], H = [0, 5]; near(shoe([E, F, G, H]), 29, 1e-12); near(dist(E, F), Math.sqrt(29), 1e-12); near(dist(F, G), dist(E, F), 1e-12); near(dist(E, G), dist(F, H), 1e-12); });
test('練習4 18√2cm²', () => near(heron(9, 9, 6), 18 * Math.SQRT2, 1e-9));
test('練習5 4cm と 7cm：面積の和（外側＝三角形4つ＋すきま）で、整数でない場合もふくめて1通り', () => { let hit = []; for (let i = 1; i <= 2000; i++) { const x = i / 200, y = x + 3; if (Math.abs(4 * x * y / 2 + 9 - 65) < 1e-9) hit.push([x, y]); } assert.deepEqual(hit, [[4, 7]]); near(heron(4, 7, Math.sqrt(65)), 14, 1e-9); });
