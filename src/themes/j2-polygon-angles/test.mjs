import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-polygon-angles');
const N = MA.range(3, 9), W = ['in', 'mid'], D = 180 / Math.PI, close = (a, b, e = 1e-6, x = '') => assert.ok(Math.abs(a - b) < e, `${x} ${a} ≠ ${b}`);
/** 別の方法：3点の座標から、内積で角を測る。0〜180° */
const meas = (v, p, q) => { const a = [p[0] - v[0], p[1] - v[1]], b = [q[0] - v[0], q[1] - v[1]]; return Math.acos((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)) * D; };
const at = (L, i) => L[(i + L.length) % L.length], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), sum = L => [...L].reduce((u, v) => u + v, 0);
const area = T => T.reduce((u, p, i) => { const q = at(T, i + 1); return u + (p[0] * q[1] - p[1] * q[0]) / 2; }, 0), V = n => [...m.verts(n)].map(p => [...p]);
const measured = P => P.map((v, i) => meas(v, at(P, i - 1), at(P, i + 1)));
/** 乱数でつくった、へこみのない多角形（だ円の上の点）。図の形だけの話でないことを確かめる */
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, TAU = 2 * Math.PI;
const any = n => { for (;;) { const a = Array.from({ length: n }, () => rnd() * TAU).sort((x, y) => x - y); if (a.every((x, i) => ((at(a, i + 1) - x) % TAU + TAU) % TAU > .03)) return a.map(x => [3 * Math.cos(x), 2 * Math.sin(x)]); } };
const maths = h => [...h.matchAll(/\$([^$]+)\$/g)].map(r => r[1]);

test('多角形：へこみがなく、左回り。頂点を1つふやしても、前の頂点は動かない', () => N.forEach(n => {
  const P = V(n); assert.equal(P.length, n); P.forEach((_, i) => assert.ok(area([at(P, i - 1), P[i], at(P, i + 1)]) > .01, `n=${n} 頂点${i}`));
  if (n > 3) V(n - 1).forEach(p => assert.ok(P.some(q => dist(p, q) < 1e-9)));
  const l = P.map((p, i) => dist(p, at(P, i + 1))); assert.ok(Math.max(...l) - Math.min(...l) > .05, '少し不規則');
}));
test('内角の和：座標で測った角の和＝180(n-2)。乱数の多角形でも同じ', () => N.forEach(n => {
  const a = measured(V(n)); [...m.inner(n)].forEach((c, i) => close(c.w, a[i])); close(sum(a), m.innerSum(n)); for (let k = 0; k < 20; k++) close(sum(measured(any(n))), m.innerSum(n), 1e-5);
}));
test('三角形：個数、面積の和が多角形と同じ。角が集まると、ちょうど内角になる', () => W.forEach(w => N.forEach(n => {
  const P = V(n), R = [...m.tris(w, n)], x = `${w} n=${n}`, A = measured(P), got = P.map(() => 0); let around = 0; assert.equal(R.length, m.count(w, n), x); close(sum(R.map(r => area([...r.T]))), area(P), 1e-9, x);
  for (const r of R) { const T = [...r.T], c = [0, 1, 2].map(k => m.corner(T, k)); assert.ok(area(T) > .01, x); close(sum(c.map(q => q.w)), 180, 1e-6, x);
    c.forEach((q, k) => { close(q.w, meas(T[k], at(T, k + 1), at(T, k - 1)), 1e-6, x); const i = P.findIndex(p => dist(p, T[k]) < 1e-9); if (i < 0) around += q.w; else got[i] += q.w; });
    [1, 2].forEach(k => close(dist(T[k], at(P, r.side + k - 1)), 0, 1e-9, x)); }
  got.forEach((v, i) => close(v, A[i], 1e-6, x)); close(around, w === 'mid' ? 360 : 0, 1e-6, x); close(180 * R.length - around, m.innerSum(n), 1e-6, x);
  assert.equal(new Set(R.map(r => r.side)).size, R.length, '1つの辺に三角形は1つ'); if (w === 'in') assert.ok(R.every(r => r.side !== 0 && r.side !== n - 1), 'A を通る辺にはのらない');
})));
test('はなした三角形：平行移動だけで、どれも重ならない（間に直線がひける）', () => W.forEach(w => N.forEach(n => {
  const S = [...m.apart(w, n)], Q = [...m.tris(w, n)].map((r, i) => [...r.T].map(p => [p[0] + S[i][0], p[1] + S[i][1]]));
  for (let i = 0; i < Q.length; i++) for (let j = 0; j < i; j++) { let g = -9; for (let a = 0; a < 360; a++) { const u = [Math.cos(a / D), Math.sin(a / D)], f = T => T.map(p => p[0] * u[0] + p[1] * u[1]); g = Math.max(g, Math.min(...f(Q[i])) - Math.max(...f(Q[j]))); } assert.ok(g > .07, `${w} n=${n} ${i},${j} すきま ${g}`); }
})));
test('外角：180°−内角と一致、和は360°。前の辺の向きから次の辺の向きまでで、すきまなくつながる', () => N.forEach(n => {
  const P = V(n), E = [...m.outer(n)], A = measured(P), r = m.radius(n); close(sum(E.map(e => e.w)), 360);
  E.forEach((e, i) => { close(e.w, 180 - A[i]); if (i) close(e.a0, E[i - 1].a0 + E[i - 1].w);
    for (const [a, p, q] of [[e.a0, at(P, i - 1), P[i]], [e.a0 + e.w, P[i], at(P, i + 1)]]) { const l = dist(p, q); close(Math.cos(a / D), (q[0] - p[0]) / l); close(Math.sin(a / D), (q[1] - p[1]) / l); } });
  for (let k = 0; k < 20; k++) close(sum(measured(any(n)).map(a => 180 - a)), 360, 1e-5);
  P.forEach((p, i) => assert.ok(2 * r <= dist(p, at(P, i + 1)) + 1e-9, 'となりの角の印と重なる'));
}));
test('1周する矢印：辺の上を進み、向きはいつも進む方向。はじめの所と向きにもどり、360°回る', () => N.forEach(n => {
  const P = V(n), a = m.walk(n, 0), b = m.walk(n, 1); close(b.t, 360); close(a.t, 0); close(dist(a.p, b.p), 0); let q = a, go = 0;
  for (let k = 1; k <= 2000; k++) { const c = m.walk(n, k / 2000), l = dist(c.p, q.p); go += l; assert.ok(c.t >= q.t - 1e-9);
    assert.ok(Math.min(...P.map((p, i) => dist(c.p, p) + dist(c.p, at(P, i + 1)) - dist(p, at(P, i + 1)))) < 1e-9, '辺の上');
    if (l > 1e-9 && c.t === q.t) { close((c.p[0] - q.p[0]) / l, Math.cos(c.a / D)); close((c.p[1] - q.p[1]) / l, Math.sin(c.a / D)); } q = c; }
  close(go, sum(P.map((p, i) => dist(p, at(P, i + 1)))), .02);
}));
test('文の中の数：段階の式、結果の値が、座標で測った値と合う', () => N.forEach(n => {
  const S = MA.initState(t), sp = t.params.find(p => p.type === 'step'), total = Math.round(sum(measured(V(n)))), st = w => [...MA.stepsOf(sp, { ...S, w, n })], out = (w, k) => [...t.readout({ ...S, w, n, st: k })].map(r => maths(r[1])[0]), I = m.tris('in', n).length, J = m.tris('mid', n).length;
  assert.deepEqual(out('in', 5), [`${n}-2=${I}`, `${total}^\\circ`]); assert.deepEqual(out('mid', 4), [`${J}`, `${total}^\\circ`]); assert.deepEqual(out('out', 2), ['360^\\circ']); assert.equal(out('out', 1).length, 0);
  assert.ok(st('in')[2].includes(`$${n}-2=${I}$`)); assert.ok(st('in')[5].includes(`$${I}$ 個分`)); assert.ok(st('mid')[1].includes(`$${J}$ 個`)); assert.ok(st('out')[3].includes(`$${n}$ つ分`));
}));
test('図：問い・段階の途中・頂点の数を変えても、線も文字も枠の中。同じ問いの中では図の大きさが変わらない', () => {
  for (const [w, h, fs] of [[366, 307, 15], [366, 300, 15], [860, 560, 24], [900, 490, 24], [560, 480, 19]]) for (const k of ['in', 'mid', 'out']) { let U = 0; const last = MA.stepsOf(t.params[1], { w: k, n: 6 }).length - 1;
    for (const n of N) for (const st of MA.range(0, last, .125)) { const g = MA.render(t, 0, { w: k, n, st }, w, h, fs), v = g.svg(), x = `${k} n=${n} st=${st} ${w}x${h}`; assert.doesNotMatch(v, /NaN|undefined|Infinity/, x); if (!U) U = g.kx; assert.equal(g.kx, U, x);
      for (const [, d] of v.matchAll(/<path d="([^"]+)"/g)) for (const [, a, b] of d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)) assert.ok(+a >= 0 && +a <= w && +b >= 0 && +b <= h, `${x} 線が外 ${a},${b}`);
      for (const l of g.labs) assert.ok(l.x >= 1 && l.x + l.w <= w - 1 && l.y >= 0 && l.y + l.h <= h, `${x} 文字が外 ${l.t}`); } }
});

/** 練習：頂点の座標をつくって角を測る */
const ans = i => t.exercises[i].a, reg = n => Array.from({ length: n }, (_, i) => [Math.cos(TAU * i / n), Math.sin(TAU * i / n)]), R = v => Math.round(v), total = n => R(sum(measured(reg(n))));
test('練習1', () => { for (const n of [10, 15]) assert.ok(ans(0).includes(`(${n}-2)=${total(n)}^\\circ`)); });
test('練習2', () => { // 与えられた4つの角で曲がりながら五角形をかき、残りの角を測る。最後の辺の長さは、4つ目の角が合うように二分法で決める
  const q = [95, 110, 120, 88], P = [[0, 0]]; let a = 0; [3, 2, 2].forEach((l, i) => { const p = P.at(-1); P.push([p[0] + l * Math.cos(a / D), p[1] + l * Math.sin(a / D)]); a += 180 - q[i]; });
  const p = P.at(-1), end = l => [p[0] + l * Math.cos(a / D), p[1] + l * Math.sin(a / D)]; let lo = .01, hi = 30; const g = l => meas(end(l), p, P[0]) - q[3]; assert.ok(g(lo) * g(hi) < 0);
  for (let k = 0; k < 80; k++) { const c = (lo + hi) / 2; if (g(lo) * g(c) <= 0) hi = c; else lo = c; } P.push(end(lo));
  const A = measured(P); assert.ok(P.every((_, i) => area([at(P, i - 1), P[i], at(P, i + 1)]) > 0)); q.forEach((v, i) => close(A[i + 1], v)); assert.equal(R(A[0]), 127); assert.ok(ans(1).includes('答え：$127^\\circ$')); });
test('練習3', () => { const hit = [...MA.range(3, 60)].filter(n => Math.abs(180 - measured(reg(n))[0] - 24) < 1e-6); assert.deepEqual(hit, [15]); assert.equal(R(measured(reg(15))[0]), 156); assert.ok(ans(2).includes('正十五角形') && ans(2).includes('答え：$156^\\circ$')); });
test('練習4', () => { assert.deepEqual([...MA.range(3, 40)].filter(n => total(n) === 1260), [9]); assert.ok(ans(3).includes('答え：九角形')); });
test('練習5', () => N.forEach(n => { const P = V(n), Q = [.4 * P[0][0] + .6 * P[1][0], .4 * P[0][1] + .6 * P[1][1]], T = P.map((p, i) => [Q, p, at(P, i + 1)]).filter(q => area(q) > 1e-9);
  assert.equal(T.length, n - 1); close(sum(T.map(area)), area(P), 1e-9); close(sum(T.map(q => meas(Q, q[1], q[2]))), 180); close(180 * (n - 1) - 180, sum(measured(P)), 1e-5); assert.ok(ans(4).includes('答え：$(n-1)$ 個')); }));
