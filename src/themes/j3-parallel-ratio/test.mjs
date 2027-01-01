import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-parallel-ratio'), init = MA.initState(t), Dg = MA.range(3, 9, 1);
const near = (a, b, e = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), sub = (p, q) => [p[0] - q[0], p[1] - q[1]], len = (p, q) => Math.hypot(...sub(p, q)), cr = (u, v) => u[0] * v[1] - u[1] * v[0], same = (p, q, msg) => near(len(p, q), 0, 1e-9, msg);
/** 2直線 pq と rs の交点（教材の計算では使っていない） */
const meet = (p, q, r, s) => { const u = sub(q, p), v = sub(s, r), k = cr(sub(r, p), v) / cr(u, v); return [p[0] + u[0] * k, p[1] + u[1] * k]; };
const right = p => [p[0] + 1, p[1]];
/** 角 POQ（度）。余弦を使わず、面積と内積から */
const meas = (p, o, q) => Math.atan2(Math.abs(cr(sub(p, o), sub(q, o))), sub(p, o)[0] * sub(q, o)[0] + sub(p, o)[1] * sub(q, o)[1]) * 180 / Math.PI;
/** 表示の TeX の分数・かけ算を数にする */
const val = x => { const z = x.replace(/\$|\\,|\\mathrm\{cm\}/g, '').split('=').map(y => Function('return ' + y.replace(/\\dfrac\{([\d.]+)\}\{([\d.]+)\}/g, '($1/$2)').replace(/\\times/g, '*'))()); z.forEach(v => near(v, z[0], 1e-9, x)); return z[0]; };

test('△ABC：座標で測った3辺が 12, 15, 18', () => { near(len(m.A, m.B), 12); near(len(m.A, m.C), 15); near(len(m.B, m.C), 18); });
test('D から BC に平行にひいた直線と AC の交点が E。長さと比が、座標で測った値と合う（三角形の中・砂時計、全目盛り）', () => {
  for (const side of [1, -1]) for (const d of Dg) {
    const q = m.tri(d, side), { A, B, C, D, E } = q, at = `side=${side} d=${d}`; near(len(A, D), d, 1e-9, at); near(len(D, B), side > 0 ? 12 - d : 12 + d, 1e-9, at); same(E, meet(D, right(D), A, C), at);
    near(len(A, E), q.AE, 1e-9, at); near(len(D, E), q.DE, 1e-9, at); near(len(A, D) / 12, len(A, E) / 15, 1e-9, at); near(len(A, D) / 12, len(D, E) / 18, 1e-9, at); near(len(A, D) / len(D, B), len(A, E) / len(E, C), 1e-9, at);
    near(meas(A, D, E), meas(A, B, C), 1e-9, at); near(meas(A, E, D), meas(A, C, B), 1e-9, at); assert.ok(Math.abs(len(D, E) / 18 - len(A, D) / len(D, B)) > .04, 'DE:BC は AD:DB と等しくない');
    const s = { ...init, k: side > 0 ? 'in' : 'out', d, st: 5 }, R = t.readout(s); near(val(R[0][1].split('=').slice(0, 2).join('=')), len(A, E), 1e-9); near(val(R[1][1]), len(D, E), 1e-9);
    const V = Object.fromEntries(t.table(s, () => true).rows.flat().filter(c => c.calc).map(c => [c.calc, val(c.value)])); near(V.ab, d / 12); near(V.bc, len(D, E) / 18); if (side > 0) { near(V.db, len(A, D) / len(D, B)); near(V.ec, len(A, E) / len(E, C)); } else near(V.ac, len(A, E) / 15);
  }
});
test('EC を D まで平行移動した DF：F は BC 上、DF // AC、DF=EC。△DBF の角は △ADE と同じ', () => { for (const d of Dg) { const { A, B, C, D, E, F } = m.tri(d); same(F, meet(D, [D[0] + C[0] - A[0], D[1] + C[1] - A[1]], B, C)); near(len(D, F), len(E, C)); near(meas(D, B, F), meas(A, D, E)); near(meas(D, F, B), meas(A, E, D)); near(len(D, E) / len(B, F), len(A, D) / len(D, B)); } });
test('取り出した2つの三角形：形を変えず、△ABC とも互いにも重ならない', () => { for (const d of Dg) { const q = m.tri(d), L = m.low(q), a = m.move([q.A, q.D, q.E], L.ade), b = m.move([q.D, q.B, q.F], L.dbf); near(len(a[0], a[1]), d); near(len(b[0], b[2]), len(q.E, q.C)); near(a[1][1], b[1][1]); assert.ok(a[2][0] + 2 < b[1][0]); assert.ok(Math.max(a[0][1], b[0][1]) < -2.5); } });
test('砂時計：A を中心に半回転すると、「三角形の中」の △ADE にぴったり重なる', () => { for (const d of Dg) { const o = m.tri(d, -1), i = m.tri(d, 1); same(m.turn(o.D, o.A, Math.PI), i.D); same(m.turn(o.E, o.A, Math.PI), i.E); for (const w of [.3, 1, 2]) near(len(m.turn(o.D, o.A, w), m.turn(o.E, o.A, w)), o.DE); } });
test('ならべた部品：すきまなく全体をうめ、AB と BC で同じ個数。説明の倍率とも合う', () => { for (const d of Dg) { const q = m.tri(d), a = m.tiles(d, 12), b = m.tiles(q.DE, 18); assert.equal(a.length, b.length); for (const r of [a, b]) { near(r[0][0], 0); near(r.at(-1)[1], 1); r.forEach((x, i) => { if (i) near(x[0], r[i - 1][1]); if (!x[2]) near(x[1] - x[0], d / 12); else assert.equal(i, r.length - 1); }); } for (const [k, st] of [['in', 5], ['out', 3]]) { const x = MA.stepsOf(t.params[1], { ...init, k, d })[st].match(/の\$([^$]+)\$倍/g).map(z => val(z.slice(1, -1))); assert.equal(x.length, 2); x.forEach(v => near(v, 12 / d)); } } });
test('3本の平行線：交点を直線の式から求めて、比が等しい。移した直線は A を通り、平行四辺形になる（全目盛り）', () => {
  for (const k of MA.range(3, 9, 1)) for (const th of MA.range(65, 90, 5)) { const q = m.three(k, th), y = q.B[1]; same(q.B, meet([0, y], [1, y], q.A, q.C)); same(q.Q, meet([0, y], [1, y], q.P, q.R)); near(meas(q.P, q.R, [-99, 0]), th, 1e-9);
    near(len(q.A, q.B) / len(q.B, q.C), len(q.P, q.Q) / len(q.Q, q.R)); near(len(q.A, q.Q1), len(q.P, q.Q)); near(len(q.Q1, q.R1), len(q.Q, q.R)); near(cr(sub(q.R1, q.A), sub(q.R, q.P)), 0); same(q.R1, [q.R[0] - q.P[0] + q.A[0], 0]); near(len(q.B, q.Q1) / len(q.C, q.R1), len(q.A, q.B) / len(q.A, q.C)); assert.ok(q.R1[0] - q.C[0] > 1 && q.C[0] < q.R[0], '三角形がつぶれない');
    const r = t.readout({ ...init, k: 'three', m: k, th, st: 4 })[1][1].match(/\d+/g).map(Number); near(r[0] / r[1], len(q.P, q.Q) / len(q.Q, q.R)); }
});
test('図：どの値でも頂点が枠に入る', () => { for (const [w, h] of [[366, 373], [900, 490]]) { const ok = (s, P) => { const g = new MA.Plot(w, h, { ...t.plots[0].view(s, w, h), fs: 15 }); P.forEach(p => assert.ok(g.X(p[0]) > 8 && g.X(p[0]) < w - 8 && g.Y(p[1]) > 12 && g.Y(p[1]) < h - 12, JSON.stringify([s, p]))); };
  for (const d of Dg) { const q = m.tri(d), L = m.low(q), o = m.tri(d, -1); for (const st of [2, 3, 4]) ok({ k: 'in', d, st }, [q.A, q.B, q.C, ...m.move([q.A, q.D, q.E], L.ade), ...m.move([q.D, q.B, q.F], L.dbf)]); ok({ k: 'in', d, st: 5 }, [q.A, q.B, q.C]); ok({ k: 'out', d, st: 2 }, [o.B, o.C, o.D, o.E]); } for (const th of MA.range(65, 90, 5)) { const q = m.three(4, th); ok({ k: 'three', st: 4, th, m: 4 }, [q.A, q.C, q.P, q.R]); } } });

/* 練習：条件に合う図を座標でかき、長さを測る */
test('練習1 EC=5、BC=12（角 A を変えても同じ）', () => { for (const a of [.7, 1, 1.3]) { const A = [0, 0], r = (k, w) => [k * Math.cos(w), k * Math.sin(w)], D = r(6, 0), E = r(10, a), B = r(9, 0), u = sub(E, D), C = meet(B, [B[0] + u[0], B[1] + u[1]], A, E); near(len(E, C), 5); near(len(B, C) / len(D, E) * 8, 12); } });
test('練習2 OC=8、DB=15', () => { let lo = 0, hi = Math.PI; const O = [0, 0], A = [-6, 0], B = [9, 0], D = w => [12 * Math.cos(w), 12 * Math.sin(w)], C = w => meet(A, [A[0] + D(w)[0] - B[0], A[1] + D(w)[1]], O, D(w)); /* AC=10 となる角をさがす */ for (let i = 0; i < 80; i++) { const c = (lo + hi) / 2; if (len(A, C(c)) < 10) lo = c; else hi = c; } near(len(A, C(lo)), 10, 1e-6); near(len(O, C(lo)), 8, 1e-6); near(len(D(lo), B), 15, 1e-6); });
test('練習3 BC=9、BQ=8', () => { /* n の高さを h にして、PQ=8, QR=12, AP=4, CR=14 の図をかく。A(0,h), P(4,h) */ for (const h of [12, 14, 14.5]) { const R = [4 + Math.sqrt(400 - h * h), 0], C = [R[0] - 14, 0], A = [0, h], P = [4, h], k = 8 / 20, y = h * (1 - k), L = [[0, y], [1, y]], B = meet(...L, A, C), Q = meet(...L, P, R); near(len(P, Q), 8); near(len(Q, R), 12); near(len(B, Q), 8); near(6 * len(B, C) / len(A, B), 9); } });
test('練習4 AF:FC=2:5、BF=10', () => { for (const x of [0, 1.3]) { const B = [0, 0], C = [5, 0], A = [x, 3], D = [x + 5, 3], E = [x + 2, 3], F = meet(A, C, B, E); near(len(A, E) / len(E, D), 2 / 3); near(len(A, F) / len(F, C), 2 / 5); near(14 * len(B, F) / len(B, E), 10); } });
test('練習5 EF=6', () => { for (const [x, h] of [[2, 7], [-1, 4]]) { const D = [0, 0], C = [15, 0], A = [x, h], B = [x + 10, h], E = meet(A, C, B, D), F = meet(E, right(E), B, C); near(len(E, F), 6); } });
