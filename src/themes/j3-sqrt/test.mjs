import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t: T0, MA } = load('j3-sqrt');
const near = (a, b, e = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const shoe = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;
/** 点が凸多角形の中（周はのぞく）にあるか */
const inside = (p, q) => { const s = q.map((u, i) => { const v = q[(i + 1) % q.length]; return (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]); }); return s.every(v => v > 1e-9) || s.every(v => v < -1e-9); };
const grid = (S, fn, x0 = 0, y0 = 0) => { for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) fn([x0 + (i + .487) * S / 40, y0 + (j + .519) * S / 40]); };
const box = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], rng = MA.range;

test('中の正方形：頂点は各辺の真ん中。4つの三角形を回すと、すきまも重なりもなくうまるので、面積は外の半分の2', () => {
  m.IN.forEach((p, i) => { const a = m.OUT[i], b = m.OUT[(i + 1) % 4]; near(p[0], (a[0] + b[0]) / 2); near(p[1], (a[1] + b[1]) / 2); });
  const T = [0, 1, 2, 3].map(i => m.corner(i, 1)), T0 = [0, 1, 2, 3].map(i => m.corner(i, 0));
  grid(2, p => { assert.equal([m.IN, ...T0].filter(q => inside(p, q)).length, 1); assert.equal(T.filter(q => inside(p, q)).length, inside(p, m.IN) ? 1 : 0); }, -1, 0);
  near(shoe(m.IN), 2); near(shoe(m.OUT), 4); near(T.reduce((s, p) => s + shoe(p), 0), 2);
});
test('回す動き：三角形も正方形も、途中で形と大きさが変わらない。正方形の1辺は数直線の上にのる', () => {
  for (const u of rng(0, 1, .05)) { for (let i = 0; i < 4; i++) { const p = m.corner(i, u), q = m.corner(i, 0); for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) near(dist(p[a], p[b]), dist(q[a], q[b])); } const L = m.lay(u); near(shoe(L), 2); near(dist(L[0], L[1]), dist(m.IN[0], m.IN[1])); }
  const L = m.lay(1); near(L[1][1], 0); near(L[1][0] ** 2, 2); near(L[3][0], 0);
});
test('はさむ数：整数の計算だけでさがした値が、Math.sqrt と、1つずつ数えた値の両方に合う', () => {
  for (const a of rng(1, 15)) for (const d of [0, 1, 2, 3]) { const r = m.between(a, d), e = 10 ** d; let k = 0; while ((k + 1) ** 2 <= a * e * e) k++; near(r.lo, k / e, 1e-12); near(r.hi, (k + 1) / e, 1e-12); assert.ok(r.lo <= Math.sqrt(a) + 1e-12 && Math.sqrt(a) < r.hi); assert.ok(r.lo2 <= a && a < r.hi2); assert.equal(r.exact, [1, 4, 9].includes(a)); }
  assert.equal(JSON.stringify([m.between(2, 1).lo, m.between(2, 1).hi, m.between(2, 2).lo, m.between(2, 2).hi]), '[1.4,1.5,1.41,1.42]');
  /* 1.41421356：2乗を整数で計算（切り捨てで正しい） */ const p = 141421356n, N = 2n * 10n ** 16n; assert.ok(p * p < N && (p + 1n) * (p + 1n) > N);
});
test('くらべる正方形：動いている間も、小さい方の2乗は2より小さく、大きい方の2乗は2より大きい。段階の終わりは説明の数と同じ', () => {
  for (const n of [4, 5, 6]) for (const u of rng(0, 1, .005)) { const r = m.probe(n, u); assert.ok(r.lo ** 2 < 2 && 2 < r.hi ** 2, `${n} ${u}`); }
  for (const d of [1, 2]) { const r = m.probe(4 + d, 1), q = m.between(2, d); near(r.lo, q.lo, 1e-12); near(r.hi, q.hi, 1e-12); }
  for (const d of [1, 2]) { const a = m.probe(3 + d, 1), b = m.probe(4 + d, 0); near(a.lo, b.lo, 1e-12); near(a.hi, b.hi, 1e-12); }
});
test('正方形を並べる：すきまも重なりもなく大きい正方形をうめる。1辺の2乗が n²m', () => {
  for (const n of [2, 3, 4]) for (const k of rng(2, 6)) { const r = m.tiles(n, k, 1), Q = r.o.map(p => box(p[0], p[1], r.t)); assert.equal(Q.length, n * n); grid(r.S, p => assert.equal(Q.filter(q => inside(p, q)).length, 1)); near(Q.reduce((s, q) => s + shoe(q), 0), r.area); near(r.S ** 2, n * n * k); near(shoe(Q[0]), k); near(r.W, r.S);
    for (const u of rng(0, 1, .1)) { const g = m.tiles(n, k, u); near(g.o[0][0], 0); for (let i = 1; i < n; i++) assert.ok(g.o[i][0] - g.o[i - 1][0] >= g.t - 1e-9); } }
});
test('√a+√b：外側の正方形は a、b と長方形2つでちょうどうまり、面積 a+b の正方形より大きい。差は長方形2つ分', () => {
  for (const a of rng(1, 16)) for (const b of rng(1, 16)) { const r = m.pair(a, b), A = box(0, 0, r.p), Q = box(r.p, r.p, r.q), R = r.rest.map(v => box(...v)); near(shoe(A), a); near(shoe(Q), b); near(shoe(box(0, 0, r.R)), a + b); near(r.T ** 2 - r.R ** 2, shoe(R[0]) + shoe(R[1]), 1e-9); assert.ok(r.R < r.T - .5); if (a % 5 === 1 && b % 5 === 1) grid(r.T, p => assert.equal([A, Q, ...R].filter(q => inside(p, q)).length, 1)); }
});
test('表と段階の説明の数が、計算と合う', () => {
  const v = (a, b) => T0.table({ k: 'sum', a, b }, () => true).rows.map(r => r[1].value); assert.equal(v(9, 16).join(), '$3+4=7$,$\\sqrt{25}=5$'); assert.equal(v(2, 3).join(), '約 $3.15$,約 $2.24$');
  const st = T0.params[0].steps; assert.match(st({ k: 'two', c: 7 })[7], /2\^2<7<3\^2/); assert.match(st({ k: 'two', c: 9 })[7], /9=3\^2/); assert.match(st({ k: 'tile', n: 3, m: 5 })[5], /sqrt\{45\}=3\\sqrt\{5\}/); assert.match(st({ k: 'tile', n: 2, m: 2 })[5], /sqrt\{8\}=2\\sqrt\{2\}/);
});
test('画面に入る範囲：どの段階・どの値でも、図の全体（拡大中は、はさむ2つの数）が枠に入る', () => {
  const ok = (s, P) => { for (const [w, h] of [[366, 366], [366, 300], [900, 490], [560, 480]]) { const v = T0.plots[0].view(s, w, h); for (const p of P) assert.ok(p[0] > v.x[0] && p[0] < v.x[1] && p[1] > v.y[0] && p[1] < v.y[1], `${JSON.stringify(s)} ${p} ${w}`); near((v.x[1] - v.x[0]) / (w - 12), (v.y[1] - v.y[0]) / (h - 12), 1e-9); } };
  for (const st of [0, 1, 1.5, 2]) ok({ k: 'two', c: 2, st }, m.OUT); for (const st of [3, 4]) ok({ k: 'two', c: 2, st }, box(0, 0, 2)); for (const u of rng(0, 1, .05)) for (const n of [5, 6]) { const r = m.probe(n, u); ok({ k: 'two', c: 2, st: n - 1 + u }, [[r.lo, 0], [Math.SQRT2, 0]]); if (u === 1) ok({ k: 'two', c: 2, st: n }, [[r.hi, 0]]); } ok({ k: 'two', c: 15, st: 7 }, box(0, 0, 4));
  for (const n of [2, 3, 4]) for (const k of [2, 6]) for (const u of rng(0, 5, .25)) { const r = m.tiles(n, k, MA.prog(u, 2, .1, .7)); ok({ k: 'tile', n, m: k, st: u }, box(0, 0, r.W)); }
  for (const a of [1, 9, 16]) for (const b of [1, 16]) { const r = m.pair(a, b); ok({ k: 'sum', a, b, st: 0 }, box(r.p + r.gap, 0, r.q)); ok({ k: 'sum', a, b, st: 1 }, [[r.T, 0]]); for (const st of [2, 3, 4]) ok({ k: 'sum', a, b, st }, box(0, 0, r.T)); }
});

test('練習1 5と6の間', () => { const k = rng(1, 40).filter(k => k * k < 30 && 30 < (k + 1) ** 2); assert.deepEqual([...k], [5]); });
test('練習2 √48=4√3', () => { assert.equal(3 * 4 * 4, 48); near(Math.sqrt(3) * 4, Math.sqrt(48)); });
test('練習3 6個', () => { assert.equal(rng(1, 100).filter(n => Math.sqrt(n) > 3 && Math.sqrt(n) < 4).length, 6); });
test('練習4 3√3cm、下の辺全体の方が長い', () => { near(Math.sqrt(3) + Math.sqrt(12), 3 * Math.sqrt(3)); assert.ok(Math.sqrt(3) + Math.sqrt(12) > Math.sqrt(15)); });
test('練習5 a=2、3', () => { const a = Math.floor(Math.sqrt(7)), b = Math.sqrt(7) - a; assert.equal(a, 2); near(b * b + 4 * b, 3); });
