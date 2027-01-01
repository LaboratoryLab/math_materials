import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-matchsticks');
const W = ['a', 'b', 'c'], N = MA.range(1, 6), all = f => W.forEach(w => N.forEach(n => f(w, n, `${w} n=${n}`)));
/** 別の方法：図形を1つずつ頂点の座標でかき、辺を「両はしの点の組」で登録する。同じ所の辺は1本にまとまる */
const key = (p, q) => [p, q].map(v => v.map(x => (Math.round(x * 1e6) / 1e6 || 0).toFixed(4)).join()).sort().join('|');
const count = polys => { const E = new Set(); let sum = 0; for (const P of polys) P.forEach((p, i) => { E.add(key(p, P[(i + 1) % P.length])); sum++; }); return { one: E.size, sum, E }; };
const sq = (x, y = 0) => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], row = n => Array.from({ length: n }, (_, i) => sq(i));
const at = (s, d = [0, 0]) => key(...m.seg(s).map(p => [p[0] + d[0], p[1] + d[1]]));
/** 式（TeX）に n を入れて計算する */
const val = (e, n) => { const js = e.replace(/\\times/g, '*').replace(/(\d)\s*n/g, '$1*n').replace(/(\d)\(/g, '$1*(').replace(/[{}\s]/g, ''); assert.match(js, /^[\dn+\-*()]+$/, e); return new Function('n', 'return ' + js)(n); };
const maths = h => [...h.matchAll(/\$([^$]+)\$/g)].map(r => r[1]), isN = q => q.includes('n') && /[+-]/.test(q);

test('もとの図の棒：正方形を1個ずつかいて重なる辺をまとめた集まりと同じ。本数は 3n+1', () => N.forEach(n => {
  const c = count(row(n)); assert.deepEqual([...m.shape(n)].map(s => at(s)).sort(), [...c.E].sort()); assert.equal(m.total(n), c.one);
}));
test('数え方：a と c は1本ずつもれなく1回。b は4本ずつで、多い分はさかい目の数だけ', () => all((w, n, x) => {
  const A = [...m.sticks(w, n)], c = count(row(n)), K = A.filter(s => !s.extra).map(s => at(s)), ex = A.filter(s => s.extra);
  assert.equal(new Set(K).size, K.length, x); assert.deepEqual([...K].sort(), [...c.E].sort(), x);
  assert.equal(ex.length, w === 'b' ? c.sum - c.one : 0, x); ex.forEach(s => assert.ok(K.includes(at(s)), x)); if (w === 'b') assert.equal(A.length, c.sum, x);
}));
test('式の部分ごとの本数が、色ごとに数えた棒の本数と一致。合計は図形をかいて数えた本数', () => all((w, n, x) => {
  const A = [...m.sticks(w, n)], h = f => A.filter(f).length, T = [...m.terms(w, n)];
  assert.deepEqual(T, w === 'a' ? [h(s => s.g === 0), h(s => s.g > 0)] : w === 'b' ? [h(() => true), -h(s => s.extra) || 0] : [h(s => s.k !== 'V'), h(s => s.k === 'V')], x);
  assert.equal(T[0] + T[1], count(row(n)).one, x);
  for (let g = 0; g < n; g++) { if (w === 'a') assert.equal(h(s => s.g === g + 1), 3, x); if (w === 'b') assert.equal(h(s => s.g === g), 4, x); }
}));
test('はなした所：同じまとまりは同じだけずれる（平行移動）。棒どうしは重ならない。b はくっつけると、さかい目だけで2本ずつ重なる', () => all((w, n, x) => {
  const A = [...m.sticks(w, n)], K = q => A.map(s => at(s, m.off(w, s, q))), G = {};
  for (const s of A) { const k = w === 'c' ? s.k : s.g, d = m.off(w, s).join(); if (!(k in G)) G[k] = d; assert.equal(G[k], d, x); }
  assert.equal(new Set(K({})).size, A.length, x);
  if (w === 'b') { const J = K({ join: 1 }), twice = [...new Set(J)].filter(k => J.filter(y => y === k).length === 2); assert.equal(twice.length, n - 1, x); assert.equal(new Set(J).size, A.length - (n - 1), x); assert.equal(new Set(K({ join: 1, drop: 1 })).size, A.length, x); }
  if (w === 'c') assert.equal(new Set(K({ one: 1 })).size, A.length, x);
}));
test('くらべる：組みかえたあとは、3つとも同じ並び。つながった棒をたどると、3本の組が n 組と1本', () => N.forEach(n => {
  const R = W.map(w => [...m.sticks(w, n)].filter(s => !s.extra).map(s => { const d = m.off(w, s, { one: 1, set: 1 }); return m.seg(s).map(p => [p[0] + d[0], p[1] + d[1]]); })), K = R.map(L => L.map(l => key(...l)).sort());
  assert.deepEqual(K[1], K[0]); assert.deepEqual(K[2], K[0]);
  const L = R[2], seen = new Set(), size = [], near = (a, b) => a.some(p => b.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9));
  L.forEach((_, i) => { if (seen.has(i)) return; const Q = [i]; seen.add(i); for (const a of Q) L.forEach((l, j) => { if (!seen.has(j) && near(L[a], l)) { seen.add(j); Q.push(j); } }); size.push(Q.length); });
  assert.deepEqual(size.sort(), [1, ...Array(n).fill(3)]);
}));
test('文の中の式：全部の段階と個数で、数えた本数と一致。文字の式は n=1〜40 でも一致', () => {
  const same = (q, lim = 40) => q.split('=').forEach(e => { for (let k = 1; k <= lim; k++) assert.equal(val(e, k), count(row(k)).one, `${q} n=${k}`); });
  all((w, n, x) => { const s = { ...MA.initState(t), w, n }, L = [...MA.stepsOf(t.params[1], s)], c = count(row(n)), e = maths(L.at(-1)).filter(isN); assert.equal(e.length, 2, x); e.forEach(q => same(q));
    const r = maths([...t.readout({ ...s, st: L.length - 1 })][0][1])[0].split('='); assert.equal(val(r[0]), c.one, x); assert.equal(+r[1], c.one, x);
    if (w === 'a') assert.equal(val(maths(L[2]).at(-1)), c.one, x); if (w === 'b') assert.equal(val(maths(L[1]).at(-1)), c.sum, x); });
  for (const n of N) { const T = t.table({ w: 'd', n }, () => true); for (const r of T.rows) [r[1].label, r[1].value].forEach(q => same(maths(q)[0])); assert.ok(T.note.includes(`$${count(row(n)).one}$ 本`)); assert.equal(t.table({ w: 'd', n }, k => k !== 'b').note, ''); }
  for (const x of t.points) maths(x).filter(isN).forEach(q => same(q));
});
test('図：個数や段階を変えても棒の長さは同じ。全部の途中で、棒も文字も枠の中', () => {
  for (const [w, h, fs] of [[366, 293, 15], [366, 300, 15], [860, 560, 24], [900, 490, 24], [560, 480, 19]]) for (const k of [...W, 'd']) { let U = 0;
    for (const n of N) for (const st of MA.range(0, MA.stepsOf(t.params[1], { w: k, n }).length - 1, .125)) {
      const g = MA.render(t, 0, { w: k, n, st }, w, h, fs), v = g.svg(), x = `${k} n=${n} st=${st} ${w}x${h}`; assert.doesNotMatch(v, /NaN|undefined|Infinity/, x); if (!U) U = g.kx; assert.equal(g.kx, U, x);
      for (const [, a, b, c, d] of v.matchAll(/<path d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)"/g)) for (const [p, q] of [[+a, w], [+c, w], [+b, h], [+d, h]]) assert.ok(p >= 1 && p <= q - 1, `${x} 棒が外 ${p}`);
      for (const l of g.labs) assert.ok(l.x >= 1 && l.x + l.w <= w - 1 && l.y >= 0 && l.y + l.h <= h, `${x} 文字が外 ${l.t}`); } }
});

/** 練習：図形をかいて、重なる辺を1本にまとめて数える */
const ans = i => t.exercises[i].a, R3 = Math.sqrt(3), K = MA.range(1, 30), seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const tri = n => seq(n, i => i % 2 ? [[i / 2, R3 / 2], [i / 2 + 1, R3 / 2], [(i + 1) / 2, 0]] : [[i / 2, 0], [i / 2 + 1, 0], [(i + 1) / 2, R3 / 2]]);
const hex = n => seq(n, i => seq(6, k => [i * R3 + Math.cos(Math.PI * (k / 3 + 1 / 6)), Math.sin(Math.PI * (k / 3 + 1 / 6))]));
const two = n => seq(n, i => [sq(i), sq(i, 1)]).flat();
const agree = (q, want) => q.split('=').forEach(e => K.forEach(n => assert.equal(val(e, n), want(n), `${e} n=${n}`)));
test('練習1', () => { for (const n of [8, 30]) { const c = count(row(n)).one; assert.ok(ans(0).includes(`\\times${n}+1=${c}$`) && ans(0).includes(`答え：$${c}$ 本`)); } });
test('練習2', () => { const q = maths(ans(1)).filter(isN), p = maths(ans(1)).filter(e => /^(1\+2\\times n|2n\+1)$/.test(e)); assert.ok(q.length && p.length === 2); p.forEach(e => agree(e, n => count(tri(n)).one)); });
test('練習3', () => { K.forEach(n => assert.equal(4 + seq(n - 1, () => 3).reduce((u, v) => u + v, 0), count(row(n)).one)); const q = maths(ans(2).split('(2)')[1]); assert.equal(q.length, 1); agree(q[0], n => count(row(n)).one); });
test('練習4', () => { K.forEach(n => assert.equal(count(hex(n)).sum - count(hex(n)).one, n - 1)); const q = maths(ans(3)).filter(e => e.includes('5n+1')); assert.equal(q.length, 1); agree(q[0], n => count(hex(n)).one); assert.equal(count(hex(12)).one, 61); assert.ok(ans(3).includes('答え：$61$ 本')); });
test('練習5', () => { const q = maths(ans(4)).filter(e => e.includes('5n+2')); assert.equal(q.length, 1); agree(q[0], n => count(two(n)).one); assert.deepEqual([...K].filter(n => count(two(n)).one === 72), [14]); assert.ok(ans(4).includes('答え：$14$ 個')); });
