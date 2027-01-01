import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-midpoints'), D = Math.PI / 180;
const near = (a, b, msg = '', e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), sub = (p, q) => [p[0] - q[0], p[1] - q[1]], dot = (u, v) => u[0] * v[0] + u[1] * v[1], cross = (u, v) => u[0] * v[1] - u[1] * v[0], dist = (p, q) => Math.hypot(...sub(p, q)), same = (p, q, msg) => near(dist(p, q), 0, msg);
const S = o => MA.fix(t, { ...MA.initState(t), ...o }), P = k => t.params.find(p => p.key === k), vals = k => MA.range(P(k).min, P(k).max, P(k).step), quad = s => ['a', 'b', 'c', 'd'].map(k => [s[k + 'x'], s[k + 'y']]);
const angle = (v, p, q) => Math.abs(Math.atan2(cross(sub(p, v), sub(q, v)), dot(sub(p, v), sub(q, v)))) / D;
/** 線分 pq をちょうど2等分する点を、二分法でさがす（教材の計算とは別の方法） */
const half = (p, q) => { const at = u => [p[0] * (1 - u) + q[0] * u, p[1] * (1 - u) + q[1] * u]; let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; if (dist(p, at(c)) < dist(at(c), q)) lo = c; else hi = c; } return at(lo); };
/** 線分どうしが交わるか（連立方程式の解で調べる） */
const meets = (a, b, c, d) => { const u = sub(b, a), v = sub(d, c), k = cross(u, v); if (Math.abs(k) < 1e-12) return false; const x = cross(sub(c, a), v) / k, y = cross(sub(c, a), u) / k; return x >= 0 && x <= 1 && y >= 0 && y <= 1; };
const simple = ([a, b, c, d]) => !meets(a, b, c, d) && !meets(b, c, d, a);
/** 図にできる四角形を、いろいろな形で集める */
const QUADS = []; for (const i of [0, 1, 2, 3]) for (let x = 0; x <= 12; x += .5) for (let y = 0; y <= 10; y += .5) { const V = m.V0.map((p, j) => j === i ? [x, y] : p); if (m.fits(V)) QUADS.push(V); }
for (const B of [[1, 2], [4, 1], [3, 5]]) for (const A of [[2, 9], [5, 10], [0, 7]]) for (const C of [[11, 1], [9, 4], [12, 5]]) for (let x = 0; x <= 12; x += 1) for (let y = 0; y <= 10; y += 1) { const V = [A, B, C, [x, y]]; if (m.fits(V)) QUADS.push(V); }
for (const V of [...QUADS]) if (m.dent(V) >= 0) for (const k of [1, 2, 3]) QUADS.push(V.map((_, i) => V[(i + k) % 4])); // へこむ頂点の名前を入れかえた形も

test('中点連結定理：A のどの位置でも MN // BC、MN は BC の半分。△AMN∽△ABC の角も合う', () => {
  for (const x of vals('tx')) for (const y of vals('ty')) { const q = m.tri(x, y), at = `${x},${y}`; same(q.M, half(q.A, q.B), at); same(q.N, half(q.A, q.C), at); near(cross(sub(q.N, q.M), sub(q.C, q.B)), 0, at); near(dist(q.M, q.N) / dist(q.B, q.C), .5, at); near(angle(q.M, q.A, q.N), angle(q.B, q.A, q.C), at);
    // △AMN を平行移動した2つは、B と C のかどにぴったり入り、MN の2つ分で BC がうまる
    const v = sub(q.B, q.M), w = sub(q.C, q.N); same([q.A[0] + v[0], q.A[1] + v[1]], q.M); same([q.A[0] + w[0], q.A[1] + w[1]], q.N); same([q.N[0] + v[0], q.N[1] + v[1]], [q.M[0] + w[0], q.M[1] + w[1]]); }
});
test('四角形：中点を結ぶと必ず平行四辺形。対角線が中点で交わること・向かいあう角で確かめる（4つの頂点がそれぞれへこむ形も）', () => {
  const dents = [0, 0, 0, 0]; assert.ok(QUADS.length > 1000, `${QUADS.length}`);
  for (const V of QUADS) { const W = m.mids(V), at = JSON.stringify(V); V.forEach((p, i) => same(W[i], half(p, V[(i + 1) % 4]), at)); assert.ok(simple(V) && m.fits(V), at);
    same(half(W[0], W[2]), half(W[1], W[3]), at); near(angle(W[0], W[1], W[3]), angle(W[2], W[1], W[3]), at, 1e-7); near(dist(W[0], W[1]) * 2, dist(V[0], V[2]), at); near(dist(W[3], W[2]) * 2, dist(V[0], V[2]), at); near(cross(sub(W[1], W[0]), sub(V[2], V[0])), 0, at, 1e-8);
    const d = m.dent(V); assert.equal(d < 0, meets(V[0], V[2], V[1], V[3]), `へこみがない ⇔ 2本の対角線が交わる ${at}`); if (d >= 0) dents[d]++; assert.ok(Math.abs(cross(sub(W[1], W[0]), sub(W[3], W[0]))) > 3, `つぶれない ${at}`); }
  dents.forEach((n, i) => assert.ok(n > 5, `頂点${i}がへこむ形がある: ${dents}`));
});
test('2つの三角形をはなしたとき、形は変わらず、AC は平行なまま、重ならない', () => {
  for (const V of QUADS) { const q = m.split(V), lo = m.move(V.slice(0, 3), q.low), up = m.move([V[0], V[2], V[3]], q.up), at = JSON.stringify(V), d = sub(up[0], lo[0]); near(dot(d, sub(V[2], V[0])), 0, at, 1e-8); near(dist(lo[1], lo[2]), dist(V[1], V[2]), at); near(dist(up[2], up[1]), dist(V[3], V[2]), at);
    const side = p => dot(sub(p, lo[0]), q.n); assert.ok(Math.max(...lo.map(side)) < 1e-9 && Math.min(...up.map(side)) > m.GAP - 1e-9, at); }
});
test('頂点を動かす動き：とちゅうで辺どうしが交わらず、ふつうの形とへこんだ形が入れかわる', () => {
  for (const V of QUADS) { const d = m.dent(V), at = JSON.stringify(V); m.tour(V, 0).forEach((p, i) => same(p, V[i], at)); const e = m.dent(m.tour(V, 1)); if (d === 1 || d === 3) assert.equal(e, -1, at); else if (d < 0) assert.equal(e, 3, at);
    const i = d === 1 ? 1 : 3, O = [(V[0][0] + V[2][0]) / 2, (V[0][1] + V[2][1]) / 2]; for (const u of MA.range(0, 1, .05)) { const W = m.tour(V, u); if (dist(W[i], O) > .01) assert.ok(simple(W), `${at} ${u}`); } }
});
test('スライダーや指で無理な位置にしても、図にできる四角形へ直る。もう一度直しても同じ', () => {
  for (const who of 'abcd') for (const x of MA.range(0, 12, 1)) for (const y of MA.range(0, 10, 1)) { const s = S({ k: 'quad', who, [who + 'x']: x, [who + 'y']: y }), V = quad(s); assert.ok(m.fits(V)); assert.equal(JSON.stringify(MA.fix(t, { ...s })), JSON.stringify(s)); [...'abcd'].forEach((k, i) => { if (k !== who) same(V[i], m.V0[i], '動かしていない頂点は動かない'); }); }
});
test('対角線と形：種類を、対角線の長さと垂直だけで決めたものと一致。ひし形は 8 cm、長方形は 90° のときだけ', () => {
  const n = {}; for (const b of vals('b')) for (const x of vals('x')) { const s = S({ k: 'cut', st: 3, b, x }), { V, O } = m.cut(b, x), W = m.mids(V), at = `${b},${x}`; near(dist(V[0], V[2]), 8, at); near(dist(V[1], V[3]), b, at); near(angle(O, V[0], V[3]), x, at, 1e-7); assert.ok(meets(V[0], V[2], V[1], V[3]) && m.dent(V) < 0, at); near(angle(W[1], W[0], W[2]), x, '∠PQR', 1e-7);
    const k = b === 8 ? x === 90 ? 'square' : 'rhomb' : x === 90 ? 'rect' : 'para'; assert.equal(m.kind(W), k, at); n[k] = (n[k] || 0) + 1; assert.equal(t.cases(s).groups[0].items.findIndex(i => i.on), ['para', 'rhomb', 'rect', 'square'].indexOf(k));
    assert.ok(MA.stepsOf(P('st'), s)[3].includes({ para: '平行四辺形', rhomb: 'ひし形', rect: '長方形', square: '正方形' }[k])); assert.ok(dist(half(V[0], V[2]), half(V[1], V[3])) > .5, 'もとの四角形は平行四辺形でない（長方形などでもない）'); }
  assert.equal(n.square, 1);
});
test('図の点がいつも枠の中。点を直接動かすと、その値になる', () => {
  for (const [w, h] of [[366, 337], [900, 490]]) { const ok = (s, ps) => { const g = new MA.Plot(w, h, { ...t.plots[0].view(s, w, h), fs: 15 }); ps.forEach(p => assert.ok(g.X(p[0]) > 12 && g.X(p[0]) < w - 12 && g.Y(p[1]) > 12 && g.Y(p[1]) < h - 12, JSON.stringify([w, s, p]))); };
    for (const V of QUADS) { const s = { k: 'quad', ...Object.fromEntries(V.flatMap((p, i) => [['abcd'[i] + 'x', p[0]], ['abcd'[i] + 'y', p[1]]])) }, q = m.split(V); ok({ ...s, st: 7 }, V); ok({ ...s, st: 7 }, m.tour(V, 1)); for (const st of [2, 4]) ok({ ...s, st }, [...m.move(V.slice(0, 3), q.low), ...m.move([V[0], V[2], V[3]], q.up)]); }
    for (const b of vals('b')) for (const x of vals('x')) ok({ k: 'cut', b, x, st: 3 }, m.cut(b, x).V); }
  for (const s of [S({ k: 'cut', b: 7, x: 100, st: 3 }), S({ k: 'quad', st: 7 }), S({ tx: 8, ty: 5 })]) for (const h of t.plots[0].handles(s)) { const n = MA.fix(t, { ...s, ...h.move(h.x, h.y) }); for (const k in s) if (typeof s[k] === 'number') near(n[k], s[k], k); }
  const [h] = t.plots[0].handles(S({ k: 'cut', st: 3 })), v = h.move(Math.cos(55 * D) * 5, Math.sin(55 * D) * 5); near(v.x, 90, 'D を右へ回すと x は大きくなる', 1e-6); near(v.b, 5 / .62, 'BD', 1e-9);
});

/* 練習：条件に合う図を座標でかいて、長さと角をはかる */
test('練習1 MN=7、∠AMN=65°', () => { for (const c of [5, 9, 20]) { const B = [0, 0], C = [14, 0], A = [c * Math.cos(65 * D), c * Math.sin(65 * D)], X = half(A, B), Y = half(A, C); near(dist(X, Y), 7); near(angle(X, A, Y), 65, '', 1e-7); } });
test('練習2 周の長さ 15', () => { const x = (100 + 144 - 64) / 24, A = [x, Math.sqrt(100 - x * x)], B = [0, 0], C = [12, 0]; near(dist(A, B), 10); near(dist(C, A), 8); const E = half(C, A), F = half(A, B), G = half(B, C); near(dist(E, F) + dist(F, G) + dist(G, E), 15); });
test('練習3 ひし形、周の長さ 20', () => { for (const w of [20, 40, 50, 70]) { const a = 10 * Math.cos(w * D), b = 10 * Math.sin(w * D), W = [[0, b], [0, 0], [a, 0], [a, b]].map((p, i, V) => half(p, V[(i + 1) % 4])), L = W.map((p, i) => dist(p, W[(i + 1) % 4])); L.forEach(v => near(v, 5)); near(L.reduce((p, q) => p + q), 20); } });
test('練習4 MN=8', () => { for (const [x, h] of [[1, 4], [-2, 7], [6, 3]]) { const A = [x, h], E = [x + 6, h], B = [0, 0], C = [10, 0], X = half(A, B), Y = half(E, C); near(dist(X, Y), 8); near(X[1], Y[1]); } });
test('練習5 ∠LMN=25°', () => { for (const [a, d] of [[6, 11], [4, 14]]) { const B = [0, 0], E = [d, 0], A = [a * Math.cos(30 * D), a * Math.sin(30 * D)], C = [d - a * Math.cos(80 * D), -a * Math.sin(80 * D)]; near(dist(A, B), dist(C, E)); near(angle(B, A, E), 30, '', 1e-7); near(angle(E, B, C), 80, '', 1e-7); assert.ok(simple([A, B, C, E])); near(angle(half(A, E), half(B, E), half(B, C)), 25, '', 1e-7); } });
