import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-construction');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
const RA = MA.range(2, 5, .5), R1 = MA.range(1.5, 5, .5), RQ = MA.range(1.5, 4.5, .5);
const all = fn => { for (const r of R1) fn({ k: 'mid', r, a: 4, q: 3.5 }, `mid r=${r}`); for (const k of ['ang', 'perp']) for (const a of RA) for (const q of RQ) fn({ k, a, q, r: 4 }, `${k} a=${a} r=${q}`); };
/** 別の方法：中心 c、半径 r の円の上を細かく歩き、関数 f の符号が変わる所を二分法でさがす（ふれるだけの点は数えない） */
const cross = (c, r, f) => { const g = x => f([c[0] + r * Math.cos(x), c[1] + r * Math.sin(x)]), N = 3600, o = []; for (let i = 0; i < N; i++) { let a = (i + .37) * 2 * Math.PI / N, b = (i + 1.37) * 2 * Math.PI / N; if (g(a) * g(b) >= 0) continue; for (let j = 0; j < 60; j++) { const x = (a + b) / 2; g(a) * g(x) <= 0 ? b = x : a = x; } o.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return o; };
const has = (L, p, at) => assert.ok(L.some(q => dist(p, q) < 1e-7), `${at} ${p} が ${JSON.stringify(L)} にない`);
/** 直線 pq について点 x を反対側へ移す（距離の式でなく、行列の回転と反転で） */
const flip = (x, p, q) => { const w = 2 * Math.atan2(q[1] - p[1], q[0] - p[0]), a = x[0] - p[0], b = x[1] - p[1]; return [p[0] + a * Math.cos(w) + b * Math.sin(w), p[1] + a * Math.sin(w) - b * Math.cos(w)]; };
const angle = (v, p, q) => { const a = Math.atan2(p[1] - v[1], p[0] - v[0]) - Math.atan2(q[1] - v[1], q[0] - v[0]); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI; };
/** 角 XOY の辺 OX、OY の向き（画面の図と同じ） */
const ray = s => [Math.cos(m.TILT + s * m.OPEN / 2), Math.sin(m.TILT + s * m.OPEN / 2)];

test('はじめの弧：A、B は、円の上を歩いてさがした辺（直線 ℓ）との交点と一致。a が距離 3 以下なら2点はない', () => all((s, at) => {
  const o = m.make(s); if (s.k === 'mid') { near(dist(o.A, o.B), 6, 1e-12, at); return; }
  if (s.k === 'perp') { const L = cross([0, 3], s.a, p => p[1]); assert.equal(L.length, s.a > 3 ? 2 : 0, at); assert.equal(o.meet === 0, L.length === 0, at); if (o.A) { has(L, o.A, at); has(L, o.B, at); } return; }
  for (const [P, e] of [[o.A, -1], [o.B, 1]]) { const d = ray(e), L = cross([0, 0], s.a, p => d[0] * p[1] - d[1] * p[0]).filter(p => p[0] * d[0] + p[1] * d[1] > 0); assert.equal(L.length, 1, at); has(L, P, at); } }));
test('A、B からの弧：交点の数（0、1、2）と位置が、円の上を歩いてさがした交点と一致（境目の r＝AB の半分もふくむ）', () => { const seen = new Set(); all((s, at) => {
  const o = m.make(s); if (!o.A) return; const L = cross(o.A, o.r, p => dist(p, o.B) - o.r), half = dist(o.A, o.B) / 2; seen.add(o.meet);
  assert.equal(o.meet, Math.abs(o.r - half) < 1e-9 ? 2 : L.length === 2 ? 3 : 1, at); if (o.meet === 2) { assert.ok(L.length < 2 || dist(L[0], L[1]) < 1e-3, at); near(dist(o.A, o.M), o.r, 1e-9, at); near(dist(o.B, o.M), o.r, 1e-9, at); }
  assert.equal(!!o.T, o.ok, at); if (o.ok) { has(L, o.T, at); if (s.k === 'mid') { has(L, o.S, at); assert.ok(o.S[1] > 0 && o.T[1] < 0, at); } } }); assert.deepEqual([...seen].sort(), [1, 2, 3]); });
test('ひいた直線は、半径によらず1本：垂直二等分線は両端から等距離の点、角は半分、垂線は 90°。四角形の辺は半径と同じ', () => all((s, at) => { const o = m.make(s); if (!o.ok) return;
  for (const [p, q] of [[o.A, o.T], [o.B, o.T]]) near(dist(p, q), o.r, 1e-9, at); for (const p of [o.A, o.B]) near(dist(p, o.S), s.k === 'mid' ? o.r : s.a, 1e-9, at);
  const g = m.go(o.S, o.u, 7.3), q = m.go(o.S, [o.T[0] - o.S[0], o.T[1] - o.S[1]], 7.3 / dist(o.S, o.T)); near(dist(g, q), 0, 1e-9, at);
  if (s.k === 'mid') { near(o.S[0], 0, 1e-9, at); near(o.T[0], 0, 1e-9, at); near(angle(o.M, o.A, o.S), 90, 1e-9, at); near(dist(o.A, o.M), 3, 1e-12, at); }
  if (s.k === 'ang') { near(angle(o.S, o.A, o.T), 30, 1e-9, at); near(angle(o.S, o.T, o.B), 30, 1e-9, at); near(angle(o.S, ray(-1), ray(1)), 60, 1e-9, at); }
  if (s.k === 'perp') { near(o.T[0], 0, 1e-9, at); near(angle([0, 0], [1, 0], o.T), 90, 1e-9, at); } }));
test('折る：途中でも3辺の長さが変わらず（立体の距離）、半回転すると、A は直線について反対の点＝B に重なる', () => all((s, at) => { const o = m.make(s); if (!o.ok) return; near(dist(flip(o.A, o.S, o.T), o.B), 0, 1e-9, at);
  for (const w of MA.range(0, 1, .1)) { const p = m.fold(o, o.A, w * Math.PI), z = q => [...q, 0]; near(dist(p, z(o.S)), dist(o.A, o.S), 1e-9, at); near(dist(p, z(o.T)), dist(o.A, o.T), 1e-9, at); assert.ok(p[2] >= -1e-9, at); } near(dist(m.fold(o, o.A, 0), [...o.A, 0]), 0, 1e-9, at); near(dist(m.fold(o, o.A, Math.PI), [...o.B, 0]), 0, 1e-9, at); }));
test('コンパス：針は弧の中心、開きは弧の半径のまま。かけた弧の先にペンがあり、B へ移す間も開きは同じで、とばない', () => all((s, at) => { const o = m.make(s), L = m.arcs(o); let prev = null; for (const st of MA.range(.01, 1.99, .005)) { const H = m.hand(o, st), D = m.done(o, st), w = `${at} st=${st}`; if (!H) { prev = null; continue; }
  const q = L[H.key]; near(H.rad, q.rad, 0, w); if (st > 1.45) near(H.rad, L.A.rad, 0, w); const pen = m.at(H.c, H.rad, H.ang); if (!H.carry) { near(dist(H.c, q.c), 0, 1e-9, w); near(dist(pen, m.at(q.c, q.rad, q.t0 + (q.t1 - q.t0) * D[H.key])), 0, 1e-9, w); } else assert.ok(D.A === 1 && D.B === 0, w);
  if (prev && prev.rad === H.rad && !(st > 1.055 && st < 1.065)) assert.ok(dist(pen, prev.pen) < .6, `${w} ペンがとぶ ${dist(pen, prev.pen)}`); prev = { pen, rad: H.rad }; } assert.equal(m.hand(o, 2), null); assert.equal(m.hand(o, 0), null); }));
test('かいた弧が、辺や相手の弧との交点を通りすぎている（交点が弧の上にある）。B の弧は、A の弧を直線について反対にしたもの', () => all((s, at) => { const o = m.make(s), L = m.arcs(o), on = (a, p) => { near(dist(a.c, p), a.rad, 1e-9, at); const d = Math.abs(a.t1 - a.t0) / 2, w = Math.atan2(p[1] - a.c[1], p[0] - a.c[0]) - (a.t0 + a.t1) / 2; assert.ok(Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < d - .05, `${at} 弧の外`); };
  if (L.first && o.A) { on(L.first, o.A); on(L.first, o.B); } if (!L.A) return; if (o.ok) for (const a of [L.A, L.B]) { on(a, o.T); if (s.k === 'mid') on(a, o.S); } const g = m.go(o.M, o.u, 1); near(dist(flip(m.at(L.A.c, o.r, L.A.t0), o.M, g), m.at(L.B.c, o.r, L.B.t1)), 0, 1e-9, at); near(dist(flip(m.at(L.A.c, o.r, L.A.t1), o.M, g), m.at(L.B.c, o.r, L.B.t0)), 0, 1e-9, at); }));
test('画面に入る範囲：交点と弧の端が、スマホでもPCでも全部入る', () => all((s, at) => { const o = m.make(s), L = m.arcs(o); for (const [w, h] of [[366, 395], [900, 490]]) { const g = MA.render(t, 0, { ...MA.initState(t), ...s, st: 7 }, w, h, 15); for (const p of [o.A, o.B, o.S, o.T, ...Object.values(L).flatMap(a => [m.at(a.c, a.rad, a.t0), m.at(a.c, a.rad, a.t1)])]) if (p) assert.ok(g.X(p[0]) > 4 && g.X(p[0]) < w - 4 && g.Y(p[1]) > 4 && g.Y(p[1]) < h - 4, `${at} ${w} ${p}`); } }));
test('交わらないまま先へ進むと、交わる半径に直る。説明文と現在地は、交点の数と合う', () => { const sp = t.params.find(p => p.type === 'step'); all((s, at) => { const b = MA.fix(t, { ...MA.initState(t), ...s }); for (const n of [2, 3, 7]) { const e = sp.enter(n, b), o = m.make({ ...b, ...e }); if (n > 2) assert.ok(o.ok, at); else assert.ok(o.A, at); if (m.make(b).ok) assert.deepEqual(Object.keys(e), [], at); }
  const o = m.make(b), c = t.cases({ ...b, st: 7 }).groups[0].items.findIndex(x => x.on), x = MA.stepsOf(sp, b)[7]; assert.equal(c, s.k === 'perp' ? [0, 1, 1, 2][o.meet] : o.meet - 1, at); assert.equal(/ひけない/.test(x), !o.ok, at); assert.equal(/ふれるだけ/.test(x), o.meet === 2 || !!o.touch, at); }); });

test('練習1 4.5cm より長いとき', () => { const n = r => cross([0, 0], r, p => dist(p, [9, 0]) - r).length; assert.deepEqual(MA.range(3, 6, .1).filter(r => n(r) === 2), MA.range(4.6, 6, .1)); assert.equal(n(4.49), 0); assert.equal(n(4.51), 2); });
test('練習2 まわりの長さ 28cm、90°（AB の長さがちがっても同じ）', () => { for (const d of [5, 8, 12]) { const A = [0, 0], B = [d * .6, d * .8], [P, Q] = cross(A, 7, p => dist(p, B) - 7); near(dist(P, A) + dist(A, Q) + dist(Q, B) + dist(B, P), 28, 1e-7); near((P[0] - Q[0]) * B[0] + (P[1] - Q[1]) * B[1], 0, 1e-6); } });
test('練習3 25°：座標で、角 OAP が 120° になる P をさがして測る', () => { const d = x => [Math.cos(x * Math.PI / 180), Math.sin(x * Math.PI / 180)], O = [0, 0], A = [5, 0], B = [5 * d(70)[0], 5 * d(70)[1]], at = k => [k * d(35)[0], k * d(35)[1]]; let a = .1, b = 60; for (let i = 0; i < 80; i++) { const x = (a + b) / 2; angle(A, O, at(x)) < 120 ? a = x : b = x; } const P = at(a); near(angle(A, O, P), 120, 1e-9); near(dist(P, A), dist(P, B), 1e-9); near(angle(P, O, A), 25, 1e-9); });
test('練習4 手順のとおりにかくと 90°', () => { const P = [1, 2], e = [.8, .6], A = [P[0] - 3 * e[0], P[1] - 3 * e[1]], B = [P[0] + 3 * e[0], P[1] + 3 * e[1]]; for (const Q of cross(A, 5, p => dist(p, B) - 5)) near(angle(P, A, Q), 90, 1e-7); });
test('練習5 AE の垂直二等分線で折ると、A は E に重なる（長方形を変えても同じ）', () => { for (const [w, h, x] of [[8, 5, 3], [6, 4, 2.5], [5, 5, 4]]) { const A = [0, h], E = [x, 0], r = dist(A, E) * .7, [P, Q] = cross(A, r, p => dist(p, E) - r); near(dist(flip(A, P, Q), E), 0, 1e-6); assert.ok(x < w); } });
