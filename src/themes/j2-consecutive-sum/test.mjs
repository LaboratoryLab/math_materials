import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m: M, t, MA } = load('j2-consecutive-sum');
const R = (a, b) => [...MA.range(a, b)], CASES = [...['3', '5'].flatMap(w => R(2, 6).map(n => [w, n, 2])), ...R(1, 5).flatMap(m => R(1, 5).map(r => ['o', r, m]))], all = f => CASES.forEach(([w, n, m]) => f(w, n, m, `${w} n=${n} m=${m}`));
const state = (w, n, m) => MA.fix(t, { ...MA.initState(t), w, ...(w === 'o' ? { r: n, m } : { n }) });
/** 1つずつのブロックの位置。u：移すまとまりの進み */
const cells = (r, u = []) => { const L = []; r.base.forEach((k, c) => { for (let y = 0; y < k; y++) L.push([c, y]); }); r.moves.forEach((q, j) => { const p = M.at(r, q, u[j] ?? 0); for (let y = 0; y < q.k; y++) L.push([p[0], p[1] + y]); }); return L; };
const maths = h => [...h.matchAll(/\$([^$]+)\$/g)].map(r => r[1]);
/** 式（TeX）に n, m を入れて計算する */
const val = (e, n = 0, m = 0) => { const js = e.replace(/\\times/g, '*').replace(/([\dnm)])\s*(?=[nm(])/g, '$1*').replace(/\s/g, ''); assert.match(js, /^[\dnm+\-*()]+$/, e); return new Function('n', 'm', 'return ' + js)(n, m); };
const same = (q, want) => { const E = q.split('='); assert.ok(E.length > 1, q); for (const n of R(-20, 20)) for (const m of [-7, 0, 1, 6]) for (const e of E) assert.equal(val(e, n, m), want(n, m), `${e} n=${n} m=${m}`); };

test('ブロックの個数：列ごとに1つずつ数えると、問題の数になる', () => all((w, n, m, x) => {
  const r = M.make(w, n, m), L = cells(r), c = R(0, r.cols - 1).map(i => L.filter(p => p[0] === i).length), got = w === 'o' ? [c[0] + c[1], c[2] + c[3]] : c, N = [...M.nums(w, n, m)];
  assert.deepEqual(got, N, x); if (w === 'o') N.forEach(v => assert.equal(v % 2, 1, x)); else { assert.equal(N.length, +w, x); N.forEach((v, i) => { if (i) assert.equal(v - N[i - 1], 1, x); assert.ok(v >= 0, x); }); assert.equal(N[(w - 1) / 2], n, x); }
}));
test('移したあと：すきまも重なりもなく、続いた整数はどの段も同じ個数、奇数は全部2個ずつの組', () => all((w, n, m, x) => {
  const r = M.make(w, n, m), L = cells(r, [1, 1]), K = new Set(L.map(String)); assert.equal(K.size, L.length, x); assert.equal(L.length, cells(r).length, x);
  const rows = {}; for (const [c, y] of L) { assert.ok(Number.isInteger(c) && Number.isInteger(y) && (y === 0 || K.has(String([c, y - 1]))), x); const k = w === 'o' ? `${c < 2 ? 'a' : 'b'}${y}` : y; rows[k] = (rows[k] || 0) + 1; }
  const [one, cnt] = M.group(w, n, m); assert.deepEqual([...new Set(Object.values(rows))], [one], x); assert.equal(Object.keys(rows).length, cnt, x); assert.equal(one * cnt, L.length, x); assert.equal(M.sum(w, n, m), L.length, x);
}));
test('動き：1つずつ移す途中で、ほかのブロックに重ならず、図の上の端もこえない', () => all((w, n, m, x) => {
  const r = M.make(w, n, m), top = M.rows(w, w === 'o' ? 5 : 6);
  const run = (u, v) => { const L = cells(r, [u, v]); L.forEach((p, i) => { assert.ok(p[1] + 1 <= top + 1e-9, `${x} 上の端`); for (let j = 0; j < i; j++) assert.ok(Math.abs(p[0] - L[j][0]) > 1 - 1e-6 || Math.abs(p[1] - L[j][1]) > 1 - 1e-6, `${x} u=${u},${v}`); }); };
  for (const u of MA.range(0, 1, .02)) { run(u, 0); run(1, u); }
}));
test('文字の式：文・要点・表の等式が、0や負の整数でも、1つずつたした和と一致する', () => {
  const add = k => n => R(0, k - 1).reduce((a, i) => a + n - (k - 1) / 2 + i, 0), odd = (n, m) => (2 * m + 1) + (2 * n + 1), steps = t.params.find(p => p.type === 'step');
  same(maths(t.points[0]).at(-1), add(3)); same(maths(t.points[2]).at(-1), odd);
  const neg = maths(t.points[3]).at(-1).split('='); assert.equal(neg.length, 2); neg.forEach(e => assert.equal(val(e), add(3)(-2)));
  same(maths(MA.stepsOf(steps, state('o', 4, 2))[4]).at(-1), odd); R(-20, 20).forEach(n => { assert.equal(add(5)(n), 5 * n); assert.equal(odd(n, 3), 2 * (3 + n + 1)); });
  all((w, n, m, x) => { const s = { ...state(w, n, m), st: 5 }, T = t.table(s, () => true), c = cells(M.make(w, n, m)).length, q = [T.rows[0][1], T.rows[1][1]].map(k => [val(maths(k.label)[0]), +maths(k.value)[0]]);
    assert.deepEqual(q, [[c, c], [c, c]], x); assert.ok(T.note.includes(`$${c}$`)); assert.equal(t.table(s, k => k === 'a').note, ''); assert.equal(t.table({ ...s, st: 1 }, () => true), null); });
});
test('図の式：段階ごとに、図にかいた式の値がブロックの個数と一致する', () => all((w, n, m, x) => {
  for (const st of R(0, 5)) { const g = MA.render(t, 0, { ...state(w, n, m), st }, 900, 490, 24); g.svg(); const by = new Map(); for (const l of g.labs) if (l.py > 490 - 4.3 * 24) { const k = Math.round(l.py); by.set(k, [...(by.get(k) || []), l]); }
    const L = [...by.keys()].sort((a, b) => a - b).map(k => by.get(k).sort((a, b) => a.px - b.px).map(l => l.t).join('').replace(/×/g, '\\times').replace(/^=/, ''));
    assert.equal(L.length, st === 2 || st === 5 ? 2 : 1, `${x} st=${st} ${L}`); for (const e of L) { assert.equal(val(e, n, m), cells(M.make(w, n, m)).length, `${x} st=${st} ${e}`); if (st >= 3) assert.match(e, /n/); } }
}));
test('図：全部の段階と途中で、文字も線も枠の中', () => {
  for (const [W, H, f] of [[366, 358, 15], [366, 300, 15], [860, 560, 24], [900, 490, 24], [560, 480, 19]]) all((w, n, m, x) => { for (const st of MA.range(0, 5, .125)) { const g = MA.render(t, 0, { ...state(w, n, m), st }, W, H, f), v = g.svg(), at = `${x} st=${st} ${W}x${H}`; assert.doesNotMatch(v, /NaN|undefined|Infinity/);
    for (const l of g.labs) assert.ok(l.x >= 1 && l.x + l.w <= W - 1 && l.y >= 0 && l.y + l.h <= H, `${at} 文字が外 ${l.t}`);
    for (const [, d] of v.matchAll(/<path d="(M[^"]*)"/g)) for (const [, p, q] of d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)) assert.ok(+p >= 0 && +p <= W && +q >= 0 && +q <= H, `${at} 線が外`); } });
});
test('図の文字：止まった段階では、文字どうしが重ならない', () => {
  for (const [W, H, f] of [[366, 358, 15], [900, 490, 24]]) all((w, n, m, x) => { for (const st of R(0, 5)) { const g = MA.render(t, 0, { ...state(w, n, m), st }, W, H, f); g.svg();
    g.labs.forEach((a, i) => g.labs.slice(0, i).forEach(b => { const o = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), q = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); assert.ok(o < .15 * f || q < .3 * f, `${x} st=${st} ${a.t}/${b.t} ${o} ${q}`); })); } });
});

const ans = i => t.exercises[i].a, Z = R(-60, 60), eq = i => maths(ans(i)).find(e => e.includes('=') && e.includes('n'));
test('練習1', () => { const S = Z.filter(a => a + a + 1 + a + 2 === 54); assert.deepEqual(S, [17]); assert.ok(ans(0).includes(`答え：$${S[0]},\\ ${S[0] + 1},\\ ${S[0] + 2}$`)); });
test('練習2', () => same(eq(1), n => [0, 1, 2].reduce((a, i) => a + n + i, 0)));
test('練習3', () => { same(eq(2), (n, m) => m + m + n + n + 1); for (const a of Z) for (const b of Z) if (a % 2 === 0 && b % 2) assert.equal(Math.abs((a + b) % 2), 1); });
test('練習4', () => { same(eq(3), n => [0, 1, 2, 3].reduce((a, i) => a + n + i, 0)); for (const a of Z) assert.equal((((4 * a + 1 + 2 + 3) % 4) + 4) % 4, 2); assert.ok(ans(3).includes('いえない')); });
test('練習5', () => { // カレンダー（1日の曜日を全部ためす）で、十字に囲める所を全部調べる
  const big = new Set(); for (let w = 0; w < 7; w++) for (let d = 1; d <= 31; d++) { const c = (d + w - 1) % 7, L = [d - 7, d - 1, d, d + 1, d + 7]; if (c === 0 || c === 6 || L[0] < 1 || L[4] > 31) continue; const s = L.reduce((a, b) => a + b); assert.equal(s % 5, 0); if (s === 85) big.add(Math.max(...L)); }
  assert.deepEqual([...big], [24]); assert.ok(ans(4).endsWith('答え：$24$')); same(maths(ans(4)).find(e => e.startsWith('(n-7)')), n => 5 * n);
});
