import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-sector'), PI = Math.PI, A = MA.range(30, 270, 30), N = [4, 8, 16, 32], O = [3, -5];
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** 点の列から測る面積（座標から）と折れ線の長さ */
const area = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2), len = p => p.slice(1).reduce((s, q, i) => s + dist(q, p[i]), 0);
const fine = 4000, home = { c: [0, 0], t: PI / 2 };
test('弧の長さと面積：細かい折れ線で測った値と一致（中心角の全目盛り）', () => {
  for (const a of A) { const w = m.wedge(home, a * PI / 180, fine); near(len(w.slice(1)), m.arcPi(a) * PI, 1e-4, `弧 ${a}`); near(area(w), m.areaPi(a) * PI, 1e-3, `面積 ${a}`); near(dist(w[1], m.at(m.ends(a).left)), 0, 1e-9, '左はし'); near(dist(w[w.length - 1], m.at(m.ends(a).right)), 0, 1e-9, '右はし'); near(Math.min(...w.map(p => p[1])), m.ends(a).low, 1e-5, 'いちばん下'); }
});
test('30°のおうぎ形を回すと12個でちょうど1周し、おうぎ形はその a/30 個分', () => {
  const one = m.wedge(home, PI / 6, fine); near(area(one) * 12, 36 * PI, 2e-3, '円'); near(len(one.slice(1)) * 12, 12 * PI, 1e-3, '円周');
  for (const a of A) { assert.ok(Number.isInteger(m.parts(a))); near(area(one) * m.parts(a), m.areaPi(a) * PI, 2e-3, `面積 ${a}`); near(len(one.slice(1)) * m.parts(a), m.arcPi(a) * PI, 1e-3, `弧 ${a}`); }
});
test('並べる動きは回転と平行移動だけ：途中でも、細いおうぎ形の点どうしの距離と向きが変わらない', () => {
  for (const a of A) for (const n of N) for (let i = 0; i < n; i++) {
    const th = a * PI / 180 / n, P = m.wedge(m.pose(a, n, i, 0, O), th, 6), turn = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    for (const u of [.2, .5, .8, 1]) { const Q = m.wedge(m.pose(a, n, i, u, O), th, 6); for (let j = 0; j < P.length; j++) for (let k = 0; k < j; k++) near(dist(Q[j], Q[k]), dist(P[j], P[k]), 1e-9, `a=${a} n=${n} i=${i}`); near(turn(Q[0], Q[1], Q[7]), turn(P[0], P[1], P[7]), 1e-9, '裏返していない'); }
  }
});
test('動かす前は、すきまなく並んでもとのおうぎ形になる', () => {
  for (const a of A) for (const n of N) { const th = a * PI / 180 / n, W = MA.range(0, n - 1).map(i => m.wedge(m.pose(a, n, i, 0, O), th, 6)); near(dist(W[0][1], m.at(m.ends(a).left)), 0, 1e-9, '左'); near(dist(W[n - 1][7], m.at(m.ends(a).right)), 0, 1e-9, '右'); W.forEach((w, i) => { near(dist(w[0], [0, 0]), 0, 1e-9, '中心'); if (i) near(dist(w[1], W[i - 1][7]), 0, 1e-9, 'となり'); }); }
});
test('並べた後は、となりどうしの半径がぴったり重なる。弧は上と下に半分ずつ', () => {
  for (const a of A) for (const n of N) {
    const th = a * PI / 180 / n, P = MA.range(0, n - 1).map(i => m.pose(a, n, i, 1, O)), W = P.map(p => m.wedge(p, th, 400)), e = 401; let up = 0, dn = 0;
    W.forEach((w, i) => { near(Math.abs(Math.sin(P[i].t)), 1, 1e-9, 'まっすぐ'); assert.equal(Math.sin(P[i].t) > 0, i % 2 === 0); (i % 2 ? dn += len(w.slice(1)) : up += len(w.slice(1)));
      if (i) { const v = W[i - 1], [p, q] = i % 2 ? [v[e], w[e]] : [v[1], w[1]]; near(dist(p, w[0]), 0, 1e-9, `弧のはしと中心 a=${a} n=${n} i=${i}`); near(dist(q, v[0]), 0, 1e-9, `中心と弧のはし a=${a} n=${n} i=${i}`); } });
    near(up, m.arcPi(a) * PI / 2, 1e-4, '上の弧'); near(dn, m.arcPi(a) * PI / 2, 1e-4, '下の弧');
    const xs = W.flat().map(p => p[0]), ys = W.flat().map(p => p[1]), z = m.row(a, n); near(Math.max(...xs) - Math.min(...xs), z.w, 1e-9, '横はば'); near(Math.max(...ys) - Math.min(...ys), z.tall, 1e-9, '縦'); near((Math.max(...xs) + Math.min(...xs)) / 2, O[0], 1e-9, '真ん中'); near((Math.max(...ys) + Math.min(...ys)) / 2, O[1], 1e-9, '真ん中');
  }
});
test('分ける数をふやすと、縦 r・横 ℓ/2 の長方形に近づく。長方形の面積はおうぎ形と同じ', () => {
  for (const a of A) {
    const r = m.rect(a, O), w = r[1][0] - r[0][0], h = r[2][1] - r[1][1]; near(h, 6, 1e-9, '縦'); near(area(r), area(m.wedge(home, a * PI / 180, fine)), 1e-3, '面積');
    // はみ出し・たりない部分：上下の線で切り、横の線ごとに長方形とのちがいを数える
    const gap = n => { const th = a * PI / 180 / n, W = MA.range(0, n - 1).map(i => m.pose(a, n, i, 1, O)), K = 60, x0 = O[0] - 9, y0 = O[1] - 5; let c = 0; for (let i = 0; i < 18 * K; i += 2) for (let j = 0; j < 10 * K; j += 2) { const x = x0 + (i + .5) / K, y = y0 + (j + .5) / K, R = Math.abs(x - O[0]) < w / 2 && Math.abs(y - O[1]) < 3, S = W.some(p => { const X = x - p.c[0], Y = (y - p.c[1]) * (p.up ? 1 : -1); return X * X + Y * Y < 36 && Math.abs(Math.atan2(X, Y)) < th / 2; }); if (R !== S) c++; } return c * 4 / K / K; };
    if (a % 90 === 0) { const g = N.map(gap); for (let i = 1; i < 4; i++) assert.ok(g[i] < g[i - 1] * .7, `a=${a} ${g}`); assert.ok(g[3] < area(r) * .05 + .2, `a=${a} ${g}`); }
  }
});
test('段階の説明と表の値が、測った値と一致', () => {
  const f = t.params.find(p => p.type === 'step').steps, tx = k => `${k === 1 ? '' : k}\\pi`;
  for (const a of A) { const w = m.wedge(home, a * PI / 180, fine), l = Math.round(len(w.slice(1)) / PI * 1000) / 1000, S = Math.round(area(w) / PI * 1000) / 1000, s = { ...MA.initState(t), st: 7, a }, L = f(s), T = t.table(s, () => true); assert.ok(L[2].includes(`=${tx(l)}$（cm）`), L[2]); assert.ok(L[3].includes(`=${tx(S)}$（cm²）`), L[3]); assert.equal(T.rows[0][1], `$${tx(l)}$（cm）`); assert.equal(T.rows[1][1].value, `$${tx(S)}$`); assert.equal(T.rows[2][1].value, `$${tx(S)}$`); near(l * 6 / 2, S, 1e-3, '1/2 ℓ r'); assert.equal(t.table({ ...s, st: 6 }), null); }
});
test('止まっているとき、図は枠の中に入る', () => {
  for (const [w, h] of [[366, 446], [900, 490], [700, 520], [390, 380]]) for (const a of A) for (const n of [2, 3, 4, 5]) for (const st of MA.range(0, 7)) {
    const s = { a, n, st }, v = t.plots[0].view(s, w, h), g = new MA.Plot(w, h, { ...v, fs: 15 }); t.plots[0].draw(g, s); g.svg(); for (const b of g.boxes) assert.ok(b[0] >= -.5 && b[1] >= -.5 && b[2] <= w + .5 && b[3] <= h + .5, `${w}x${h} ${JSON.stringify(s)}`);
    for (const [x, y] of g.obst) assert.ok(x >= 3 && x <= w - 3 && y >= 3 && y <= h - 3, `線が枠の外 ${w}x${h} ${JSON.stringify(s)} ${x},${y}`);
  }
});
/** 別の方法：半径 r、中心角 a の図形を細かい三角形に分けて測る */
const cut = (r, a) => { const k = 20000, h = a * PI / 180 / k; return { S: k * r * r * Math.sin(h) / 2, l: k * 2 * r * Math.sin(h / 2) }; };
const find = (a, b, d, f) => [...MA.range(a, b, d).filter(x => Math.abs(f(x)) < 1e-4)];
test('練習1 弧 2π、面積 8π', () => { const q = cut(8, 45); near(q.l, 2 * PI, 1e-5, '弧'); near(q.S, 8 * PI, 1e-4, '面積'); });
test('練習2 面積 10π', () => { const a = find(1, 359, 1, x => cut(5, x).l - 4 * PI); assert.deepEqual(a, [144]); near(cut(5, 144).S, 10 * PI, 1e-4, '面積'); });
test('練習3 中心角 120°、弧 6π', () => { const a = find(1, 359, 1, x => cut(9, x).S - 27 * PI); assert.deepEqual(a, [120]); near(cut(9, 120).l, 6 * PI, 1e-5, '弧'); });
test('練習4 面積 15π、まわり 6π+10', () => { const p = cut(10, 72), q = cut(5, 72); near(p.S - q.S, 15 * PI, 1e-4, '面積'); near(p.l + q.l + 2 * (10 - 5), 6 * PI + 10, 1e-4, 'まわり'); });
test('練習5 面積 32π（建物をよけた最短の道のりが 6 m 以下の所を、細かいます目で数える）', () => {
  // 結んだ角が原点、建物は 0<x<4, 0<y<2
  const block = (p, q) => { let lo = 0, hi = 1; for (const [d, k, w] of [[q[0] - p[0], p[0], 4], [q[1] - p[1], p[1], 2]]) { if (Math.abs(d) < 1e-12) { if (k <= 1e-9 || k >= w - 1e-9) return false; continue; } let u = -k / d, v = (w - k) / d; if (u > v) [u, v] = [v, u]; lo = Math.max(lo, u); hi = Math.min(hi, v); } return hi - lo > 1e-9; };
  const C = [[0, 0], [0, 2], [4, 0], [4, 2]], D = [0, 2, 4, 6], h = .02; let c = 0;
  for (let x = -6.5 + h / 2; x < 6.5; x += h) for (let y = -6.5 + h / 2; y < 6.5; y += h) { if (x > 0 && x < 4 && y > 0 && y < 2) continue; if (C.some((k, i) => D[i] < 6 && D[i] + dist(k, [x, y]) <= 6 && !block(k, [x, y]))) c++; }
  near(c * h * h, 32 * PI, .1, '面積');
});
