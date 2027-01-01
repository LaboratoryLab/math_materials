import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-factor');
const F = Object.entries(m.FORM).map(([k, v]) => [k, ...v]), near = (a, b, s, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${s}: ${a} と ${b}`), R = MA.range;
/** 全部の式と分け方（右に a 本、下に b 本） */
const all = f => F.forEach(([k, p, q]) => R(1, p - 1).forEach(a => f(k, p, q, a, p - a, `${k} a=${a}`)));
/** 別の方法：展開した式の値を、x に数を代入して比べる（2次式は3点で決まる） */
const same = (a, b, p, q) => [0, 1, 2, 5].every(x => (x + a) * (x + b) === x * x + p * x + q);
const inside = (c, x, y) => { let n = 0; c.forEach((p, i) => { const r = c[(i + 1) % 4]; n += Math.sign((r[0] - p[0]) * (y - p[1]) - (r[1] - p[1]) * (x - p[0])); }); return Math.abs(n) === 4; };
const placed = (p, q, a) => { const z = m.judge(a, p - a, q); return [m.sq, ...R(0, p - 1).map(i => m.bar1(i, a)), ...Array.from({ length: z.put }, (_, j) => m.cell(j, a)), ...Array.from({ length: z.left }, (_, i) => m.side(i, p))].map(x => m.corners(x)); };
const maths = h => [...String(h).matchAll(/\$([^$]+)\$/g)].map(r => r[1]);
/** TeX の式に x を入れて計算する */
const val = (e, x) => { const js = e.replace(/\\times/g, '*').replace(/\^\{?2\}?/g, '**2').replace(/(\d)x/g, '$1*x').replace(/\)\(/g, ')*(').replace(/[{}\s]/g, ''); assert.match(js, /^[\dx+\-*()]+$/, e); return new Function('x', 'return ' + js)(x); };
const eqs = (e, k = [0, 1, 2, 3, 7]) => { const [l, ...r] = e.split('='); assert.ok(r.length, e); for (const q of r) for (const x of k) assert.ok(val(q, x) === val(l, x), `${e} x=${x}`); };

test('ちょうどになるのは、展開するともとの式にもどる分け方だけ。できない式は、整数（負もふくむ）のどの組でも合わない', () => {
  all((k, p, q, a, b, at) => assert.equal(m.judge(a, b, q).fit, same(a, b, p, q), at));
  for (const [k, p, q] of F) { const hit = R(-60, 60).filter(a => R(-60, 60).some(b => same(a, b, p, q))), ans = m.answer(p, q); assert.deepEqual(ans ? [...new Set([...ans])] : [], [...hit], k); }
  assert.equal(m.answer(4, 5), null); assert.equal(F.filter(([, p, q]) => m.answer(p, q)).length, 3);
});
test('タイルを置いた所：重ならない。長方形の中のすき間は「たりない枚数」、外は「あまる枚数」と同じ面積', () => all((k, p, q, a, b, at) => {
  const T = [...placed(p, q, a)], z = m.judge(a, b, q), W = m.X + a, H = m.X + b, d = .1; let gap = 0, out = 0;
  for (let x = d / 2; x < m.X + p + 4; x += d) for (let y = d / 2; y < m.X + p + 4; y += d) { const n = T.filter(c => inside(c, x, -y)).length; assert.ok(n <= 1, `${at} (${x},${y}) が重なる`); if (x < W && y < H) gap += n ? 0 : d * d; else out += n ? d * d : 0; }
  near(gap, z.lack, at, 1e-6); near(out, z.left, at, 1e-6); near(m.X ** 2 + p * m.X + q - z.left + z.lack, W * H, `${at} 面積`);
}));
test('動きは平行移動と回転だけ（4つの辺と対角線の長さが、途中でも変わらない）', () => all((k, p, q, a, b, at) => {
  const shape = c => [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]].map(([i, j]) => Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]));
  const go = [...R(0, p - 1).map(i => [m.bar0(i), m.bar1(i, a)]), ...R(0, q - 1).map(i => [m.one0(i), m.side(i, p)]), ...R(0, m.judge(a, b, q).put - 1).map(j => [m.side(q - 1 - j, p), m.cell(j, a)])];
  for (const [s, e] of go) { const L = shape(m.corners(s)); for (const u of R(0, 1, .125)) shape(m.corners(m.mix(s, e, u))).forEach((v, i) => near(v, L[i], `${at} u=${u}`)); }
}));
test('はじめのタイルの枚数と面積が式のとおり。どれも重ならない', () => { for (const [k, p, q] of F) { const T = [m.sq, ...R(0, p - 1).map(i => m.bar0(i)), ...R(0, q - 1).map(i => m.one0(i))], area = T.reduce((u, x) => u + x.w * x.h, 0); near(area, m.X ** 2 + p * m.X + q, k);
  T.forEach((x, i) => T.slice(i + 1).forEach(y => assert.ok(Math.abs(x.c[0] - y.c[0]) >= (x.w + y.w) / 2 || Math.abs(x.c[1] - y.c[1]) >= (x.h + y.h) / 2, k))); } });
test('全部の分け方：和が p の組をもれなく1回ずつ。並べた図は重ならない', () => { for (const [k, p] of F) { const A = [...m.pairs(p)], want = new Set(R(1, p - 1).map(a => [a, p - a].sort((x, y) => x - y).join())); assert.deepEqual(A.map(x => [...x].join()), [...want], k);
  A.forEach(([a], i) => { if (i) near(m.slot(i) - m.slot(i - 1), m.X + A[i - 1][0] + m.GAP, k); }); near(m.span(p), m.slot(A.length - 1) + m.X + A.at(-1)[0], k); } });
test('文の中の数と式：全部の式・分け方・段階で、タイルを数えた数と一致', () => all((k, p, q, a, b, at) => {
  const s = MA.fix(t, { ...MA.initState(t), f: k, ['a' + p]: a }), L = [...MA.stepsOf(t.params[1], s)], ok = same(a, b, p, q), can = F.find(x => x[0] === k) && R(1, p - 1).some(x => same(x, p - x, p, q)); assert.equal(L.length, can ? 6 : 5, at);
  maths(t.problem(s)).filter(e => e.includes('+')).forEach(e => [0, 1, 4].forEach(x => assert.equal(val(e, x), x * x + p * x + q, at)));
  const cells = placed(p, 99, a).length - 1 - p - Math.max(0, 99 - a * b); maths(L[2]).filter(e => e.includes('=')).forEach(e => { eqs(e); assert.equal(+e.match(/=(\d+)/)[1], cells, at); });
  const diff = q - cells, say = diff > 0 ? `$${diff}$ 枚あまる` : diff < 0 ? `$${-diff}$ 枚たりない` : 'ちょうど'; assert.ok(L[3].includes(say), `${at} ${L[3]}`);
  if (can) { if (ok) { const e = maths(L[4]).at(-1); eqs(e); [0, 1, 4].forEach(x => assert.equal(val(e.split('=')[0], x), x * x + p * x + q, at)); } else assert.ok(L[4].includes(`$${Math.abs(diff)}$ 枚`), at); }
  const r = [...t.readout({ ...s, st: 3 })].map(x => maths(x[1])[0]); r.forEach(e => eqs(e)); assert.equal(+r[0].split('=')[1], p); assert.equal(+r[1].split('=')[1], cells);
}));
test('次へ：4つ目からは、因数分解できる分け方に合わせる', () => { const sp = t.params[1]; for (const [k, p, q] of F) for (const a of R(1, p - 1)) { const s = { ...MA.initState(t), f: k, ['a' + p]: a }, n = { ...s, ...sp.enter(4, s) }; assert.ok(!m.answer(p, q) || same(n['a' + p], p - n['a' + p], p, q), `${k} ${a}`); const e = { ...s, ...sp.enter(m.answer(p, q) ? 5 : 4, s) }; assert.ok(e['a' + p] <= p / 2); } });
test('図：途中もふくめて、タイルも文字も枠の中。文字どうしは重ならない', () => {
  for (const [w, h, fs] of [[366, 329, 15], [366, 300, 15], [860, 560, 24], [900, 490, 22], [560, 480, 19]]) all((k, p, q, a, b, at) => { const n = m.answer(p, q) ? 5 : 4;
    for (const st of R(0, n, .125)) { const g = MA.render(t, 0, MA.fix(t, { ...MA.initState(t), f: k, ['a' + p]: a, st }), w, h, fs), v = g.svg(), x = `${at} st=${st} ${w}x${h}`; assert.doesNotMatch(v, /NaN|undefined/, x);
      for (const [, d] of v.matchAll(/<path d="(M[^"]+)"/g)) for (const [, X, Y] of d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)) assert.ok(+X >= 1 && +X <= w - 1 && +Y >= 1 && +Y <= h - 1, `${x} 図が外 ${X},${Y}`);
      g.labs.forEach((l, i) => { assert.ok(l.x >= 1 && l.x + l.w <= w - 1 && l.y >= 0 && l.y + l.h <= h, `${x} 文字が外 ${l.t}`); for (const o of g.labs.slice(i + 1)) assert.ok(Math.min(l.x + l.w, o.x + o.w) - Math.max(l.x, o.x) < 3 || Math.min(l.y + l.h, o.y + o.h) - Math.max(l.y, o.y) < 3, `${x} 「${l.t}」と「${o.t}」`); }); } });
});

/** 練習：整数の総当たりと、数の代入で確かめる */
const ans = i => t.exercises[i].a, find = (p, q) => { const r = []; for (let a = -50; a <= 50; a++) for (let b = a; b <= 50; b++) if (same(a, b, p, q)) r.push([a, b]); return r; }, T = a => a < 0 ? `(x-${-a})` : `(x+${a})`;
const factor = (i, L) => { const E = maths(ans(i)).filter(e => /^x\^2.*=/.test(e)); assert.equal(E.length, L.length); E.forEach((e, k) => { const r = find(...L[k]); assert.equal(r.length, 1); [0, 1, 4].forEach(x => assert.equal(val(e.split('=')[0], x), x * x + L[k][0] * x + L[k][1])); eqs(e); const [a, b] = r[0]; assert.ok(e.endsWith(T(a) + T(b)) || e.endsWith(T(b) + T(a)), e); }); };
test('練習1', () => factor(0, [[8, 15], [9, 8]]));
test('練習2', () => factor(1, [[-7, 12], [2, -15]]));
test('練習3', () => { const [[a, b]] = find(10, 16); assert.deepEqual([a, b], [2, 8]); for (const x of [1, 2, 3.5, 9]) { const A = x * x + 10 * x + 16; near((x + a) * (x + b), A, '面積'); assert.equal(2 * (x + a) + 2 * (x + b), val('4x+20', x)); } assert.ok(ans(2).endsWith('=4x+20$')); });
test('練習4', () => { const S = R(1, 200).filter(p => R(1, p).some(a => a * (p - a) === 12 && p - a >= 1)); assert.deepEqual([...S].reverse(), [13, 8, 7]); assert.ok(ans(3).endsWith('$13,\\ 8,\\ 7$')); });
test('練習5', () => { const prime = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; }; for (let n = 1; n <= 500; n++) { const v = n * n + 12 * n + 20; assert.ok(!prime(v)); assert.equal((n + 2) * (n + 10), v); } assert.ok(ans(4).includes('(n+2)(n+10)')); });
