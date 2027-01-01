import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-scale-ratio'), init = MA.initState(t), K = MA.range(1, 5), Q = ['tk', 'tr', 'ck', 'cr'], SZ = [[366, 348, 15], [900, 490, 22.14], [700, 480, 20.6]];
const near = (a, b, e = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), same = (p, q, msg) => near(len(p, q), 0, 1e-9, msg);
const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]), area = P => P.reduce((s, p, i) => s + cr([0, 0], p, P[(i + 1) % P.length]), 0) / 2;
/** ふくらんだ図形の中か（境目は null） */
const inside = (P, x) => { const v = P.map((p, i) => cr(p, P[(i + 1) % P.length], x)); return v.some(z => Math.abs(z) < 1e-9) ? null : v.every(z => z > 0) || v.every(z => z < 0); };
const val = x => x.replace(/\\dfrac\{(\d+)\}\{(\d+)\}/, '$1/$2').match(/[\d/]+/)[0].split('/').reduce((a, b) => a / b), two = x => x.match(/(\d+):(\d+)/).slice(1).map(Number);

test('しきつめ：大きい三角形の中の点は、どれもちょうど1個の部品に入る。部品は全部、平行移動と 180° の回転だけでアに重なる', () => {
  for (const k of K) { const L = m.tiles(k), R = L.map(x => m.fly(x, [3, -2], 1)), T = m.tri(k); let n = 0;
    for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) { const x = [k * (i + .37) / 90, k * m.H * (j + .41) / 90], a = inside(T, x); if (a === null) continue; const h = R.filter(r => inside(r, x)); if (R.some(r => inside(r, x) === null)) continue; assert.equal(h.length, a ? 1 : 0, `${k} ${x}`); n += a; } assert.ok(n > 3000);
    near(area(T) / area(m.T), L.length, 1e-9, '面積の比＝個数'); let c = 0; for (let i = 1; i <= k; i++) c += 2 * i - 1; assert.equal(L.length, c, '1+3+5+…');
    for (const x of L) { const e = m.fly(x, [3, -2], 1), s = m.fly(x, [3, -2], 0); s.forEach((p, i) => same(p, [m.T[i][0] + 3, m.T[i][1] - 2], 'はじめはアの上')); const d = e.map((p, i) => [p[0] - (x.up ? 1 : -1) * m.T[i][0], p[1] - (x.up ? 1 : -1) * m.T[i][1]]); same(d[0], d[1]); same(d[0], d[2]); }
    assert.deepEqual([...new Set(L.slice(0, 2 * k - 1).map(x => x.row))], [0], '底辺の段が先'); assert.ok(L.slice(0, k).every(x => x.up)); }
});
test('動いている間も、3辺の長さと向き（裏返していない）が変わらない', () => { for (const x of m.tiles(4)) for (const u of MA.range(0, 1, .05)) { const P = m.fly(x, [-2, 3], u); for (let i = 0; i < 3; i++) near(len(P[i], P[(i + 1) % 3]), len(m.T[i], m.T[(i + 1) % 3])); near(area(P), area(m.T)); } });
test('平行四辺形：イと、180° 回したイが、k×k のますめにちょうど分かれ、1ますはアの2個分', () => { for (const k of K) { const R = m.spin(m.tri(k), m.mid(k), Math.PI), P = m.para(k); near(area(R) + area(m.tri(k)), area(P)); R.forEach(p => assert.ok(P.some(q => len(p, q) < 1e-9) )); near(area(P), k * k * area(m.para(1))); near(area(m.para(1)), 2 * area(m.T)); const V = m.tiles(k).map(x => m.fly(x, [0, 0], 1)); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const c = m.Q(i + .75, j + .25), d = m.Q(i + .25, j + .75), up = V.some(v => inside(v, c)), dn = V.some(v => inside(v, d)); assert.ok(up || m.spin([c], m.mid(k), Math.PI).every(p => V.some(v => inside(v, p)))); assert.ok(dn || m.spin([d], m.mid(k), Math.PI).every(p => V.some(v => inside(v, p)))); } } });
test('立方体：部品は k³ 個で、すきまも重なりもない。かく順は、いつも手前のものが後', () => {
  for (const k of K) { const C = m.cells(k), at = new Map(C.map((c, i) => [c.join(), i])); assert.equal(at.size, C.length); let n = 0; for (let x = 0; x < k; x++) for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) { n++; const i = at.get([x, y, z].join()); assert.ok(i >= 0); for (const q of [[x + 1, y, z], [x, y - 1, z], [x, y, z + 1]]) if (at.has(q.join())) assert.ok(at.get(q.join()) > i); } assert.equal(C.length, n); near(Math.abs(area(m.hex(k))) / Math.abs(area(m.hex(1))), C.filter(c => c[1] === 0).length, 1e-9, '見える面の面積は、1つの面の個数倍'); const F = Object.values(m.faces([0, 0, 0], k)).map(f => f.map(p => m.at(p))); near(F.reduce((s, f) => s + Math.abs(area(f)), 0), Math.abs(area(m.hex(k))), 1e-9, '見える3つの面'); }
});
test('表：個数を数えた比・倍率と同じ（全部の値）', () => {
  const S = [...MA.range(2, 5).map(k => [1, k, { k }]), ...m.RATIOS.map(([a, b], r) => [a, b, { r }])];
  for (const [a, b, o] of S) for (const q of o.k ? ['tk', 'ck'] : ['tr', 'cr']) { const s = { ...init, ...o, q, st: 4 }, R = t.table(s, () => true).rows, f = q[0] === 't' ? [k => m.tiles(k).length] : [k => m.cells(k).filter(c => c[1] === 0).length, k => m.cells(k).length]; assert.equal(R.length, f.length + 1); assert.deepEqual(two(R[0][1]), [a, b]); near(val(R[0][2]), b / a);
    f.forEach((c, i) => { assert.deepEqual(two(R[i + 1][1].value), [c(a), c(b)], q); near(val(R[i + 1][2].value), c(b) / c(a)); }); const x = MA.stepsOf(t.params[1], s).join(' '); f.forEach(c => { assert.ok(x.includes(String(c(b)))); if (o.r !== undefined) assert.ok(x.includes(`{${c(a)}:${c(b)}}`)); }); if (q === 'tk') near(Function('return ' + x.match(/\$([\d+]+)=\d+\$（個）/)[1])(), b * b); }
});
test('置き場所：ア・イ・ウは重ならず、枠と文字におさまる。図は枠の7割以上を使う（初期の値）', () => {
  for (const [w, h, fs] of SZ) for (const q of Q) for (const o of q[1] === 'k' ? MA.range(2, 5).map(k => ({ k })) : [0, 1, 2, 3].map(r => ({ r }))) { const s = { ...init, q, ...o }, [a, b] = o.k ? [1, o.k] : m.RATIOS[o.r], sh = q[0] === 't' ? m.tri : m.hex;
    for (const st of [0, 4]) { const g = MA.render(t, 0, { ...s, st }, w, h, fs); g.svg(); for (const l of g.labs) assert.ok(l.x >= 1 && l.x + l.w <= w - 1 && l.y >= 0 && l.y + l.h <= h, `${q} ${JSON.stringify(o)} ${l.t}`); const ex = []; g.b.forEach(p => { for (const z of p.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) ex.push([+z[1], +z[2]]); }); const X = ex.map(p => p[0]), Y = ex.map(p => p[1]); assert.ok(Math.min(...X) > 2 && Math.max(...X) < w - 2 && Math.min(...Y) > 2 && Math.max(...Y) < h - 2, `${q} ${st} ${JSON.stringify(o)} ${w}`); if (st === 0 && (o.k === 3 || o.r === 0)) assert.ok(Math.max((Math.max(...X) - Math.min(...X)) / w, (Math.max(...Y) - Math.min(...Y)) / h) > .7, `${q} ${w}`); }
    if (o.k) continue; const P = m.place(q[0] === 't' ? 'tri' : 'cube', a, b, true, w - 12, h - 12, fs), Z = [sh(a, P.A), sh(b), sh(1, P.U)]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) for (const z of Z[i]) for (const y of Z[i]) for (const u of [0, .25, .5]) assert.notEqual(inside(Z[j], m.lerp(z, y, u)), true, '重なる'); }
});

/* 練習：条件に合う図形を座標や積み上げで作って確かめる */
const big = (P, k) => P.map(p => [p[0] * k, p[1] * k]), cone = (r, h, n = 3000) => { let s = 0; for (let i = 0; i < n; i++) s += Math.PI * (r * (i + .5) / n) ** 2 * h / n; return s; };
test('練習1 50', () => { const A = [[0, 0], [9, 0], [2, 4]]; near(area(A), 18); const D = big(A, 5 / 3); near(len(A[0], A[1]) / len(D[0], D[1]), 3 / 5); near(area(D), 50); });
test('練習2 560', () => { const v = (r, h) => Math.PI * r * r * h, r = Math.sqrt(70 / Math.PI / 6); near(v(r, 6), 70); near(v(r * 12 / 6, 12), 560); });
test('練習3 48', () => { const A = [1, 10], B = [0, 0], Cx = [15, 0], D = m.lerp(A, B, 3 / 5), E = m.lerp(A, Cx, 3 / 5); near(len(A, D) / len(D, B), 1.5); near(D[1], E[1]); near(Math.abs(area([A, D, E])), 27); near(Math.abs(area([D, B, Cx, E])), 48); });
test('練習4 250', () => { /* 直方体 2k×2k×4k を、体積 128 と表面積の比から作る */ const S = ([a, b, c]) => 2 * (a * b + b * c + c * a), V = ([a, b, c]) => a * b * c, P = [4, 4, 8]; near(V(P), 128); let lo = 1, hi = 3; for (let i = 0; i < 80; i++) { const k = (lo + hi) / 2; if (S(P.map(x => x * k)) / S(P) < 25 / 16) lo = k; else hi = k; } near(V(P.map(x => x * lo)), 250, 1e-6); });
test('練習5 190', () => { const w = cone(2, 2 * 1.7), all = cone(3, 3 * 1.7); near(80 * all / w - 80, 190, 1e-6); });
