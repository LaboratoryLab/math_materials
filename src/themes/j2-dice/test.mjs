import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-dice');
const D = [1, 2, 3, 4, 5, 6], fix = o => MA.fix(t, { ...MA.initState(t), ...o }), near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：全部の場合を1つずつ書き出して数える */
const two = f => D.flatMap(a => D.map(b => [a, b])).filter(([a, b]) => f(a, b)).length;
/** n 本から2人が続けて引く全部の順番。win は当たりの本数 */
const draw = (n, f) => { let c = 0; for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) if (a !== b && f(a, b)) c++; return c; };
/** 表の1列（1つのことがら）ごとに [ますの数, 確率]。空けてある列は除く */
const open = s => { const d = t.table(s, () => true); assert.equal(d.rows.length, 2); return d.head.map((h, j) => d.rows.map(r => r[j])).filter((c, j) => { assert.equal(!!d.head[j], typeof c[0] === 'object', '見出しと中身がそろう'); return d.head[j]; }).map(c => c.map(x => x.value)); };
const val = v => { const q = [...v.matchAll(/\\dfrac\{(\d+)\}\{(\d+)\}/g)].map(x => x[1] / x[2]); q.forEach(x => near(x, q[0], '約分')); return q[0]; };

test('さいころ：ますの数と確率が、36通りを書き出した数と一致（k は2〜12）', () => {
  for (const k of MA.range(2, 12)) { const e = two((a, b) => a + b === k), l = two((a, b) => a + b <= k); assert.equal(m.eq(k), e); assert.equal(m.le(k), l); assert.equal(m.CELLS.filter(c => c.s === k).length, e);
    const r = open(fix({ k, st: 6 })); assert.equal(r[0][0], `$${e}$`); assert.equal(r[1][0], `$${l}$`); near(val(r[0][1]), e / 36, 'k'); near(val(r[1][1]), l / 36, 'k以下'); if (k === 12) assert.ok(r[1][1].endsWith('=1$')); }
  assert.equal(m.CELLS.length, 36); near(MA.range(2, 12).reduce((u, k) => u + m.eq(k) / 36, 0), 1, '全部で1'); assert.deepEqual([...MA.range(2, 12)].filter(k => m.eq(k) === 6), [7]);
});
test('積み方：どの列も下から 0,1,2… とすきまなく、落ちる順は表を回したときの上下と同じ', () => {
  for (const k of MA.range(2, 12)) { const c = m.CELLS.filter(c => c.s === k).sort((x, y) => x.k - y.k); assert.deepEqual(c.map(x => x.k), c.map((_, i) => i)); const y = c.map(x => m.spin(x.a, x.b, Math.PI / 4)[1]); for (let i = 1; i < y.length; i++) near(y[i] - y[i - 1], Math.SQRT2, '間'); }
});
test('表を45°回すと、和が同じますは同じたての列、和が1ちがうと列が1つとなり。回しても間の長さは変わらない', () => {
  for (const c of m.CELLS) near(m.spin(c.a, c.b, Math.PI / 4)[0], (c.s - 7) / Math.SQRT2, `${c.a},${c.b}`);
  for (const th of [0, .3, .6, Math.PI / 4]) for (const c of m.CELLS) for (const d of m.CELLS) { const p = m.spin(c.a, c.b, th), q = m.spin(d.a, d.b, th); near(Math.hypot(p[0] - q[0], p[1] - q[1]), Math.hypot(c.a - d.a, c.b - d.b), '長さ'); }
});
test('くじ：A・Bが当たるますの数が、全部の引き方を書き出した数と一致し、いつも同じ（w は1〜4）', () => {
  assert.equal(m.NL, draw(5, () => true));
  for (const w of [1, 2, 3, 4]) { const a = draw(5, x => x <= w), b = draw(5, (x, y) => y <= w); assert.equal(a, b); assert.equal(m.winA(w), a); assert.equal(m.winB(w), b); near(a / 20, w / 5, 'はじめに1本引くときの確率'); const r = open(fix({ m: 'lot', w, st: 6 })); for (const q of r) { assert.equal(q[0], `$${a}$`); near(val(q[1]), w / 5, '確率'); } assert.match(t.table(fix({ m: 'lot', w, st: 6 }), () => true).note, /同じ/); }
});
test('くじ：段階5の文の数（Aが当たった行・はずれた行での、Bの当たりのます）', () => {
  const sp = t.params.find(p => p.type === 'step'); for (const w of [1, 2, 3, 4]) { const n = [...sp.steps(fix({ m: 'lot', w }))[5].matchAll(/\$(\d)\$/g)].map(x => +x[1]); for (let a = 1; a <= 5; a++) assert.equal(draw(5, (x, y) => x === a && y <= w), a <= w ? n[0] : n[1]); }
});
test('くじ：当たりの行を空いたますのまわりに90°回すと、当たりの列のますと1つずつ重なる', () => {
  for (let i = 1; i <= 5; i++) { const to = m.LOT.filter(c => c.a === i).map(c => m.turn(i, c.b, Math.PI / 2).map(v => Math.round(v * 1e6) / 1e6).join()).sort(), col = m.LOT.filter(c => c.b === i).map(c => [i, c.a].join()).sort(); assert.deepEqual(to, col); for (const c of m.LOT.filter(c => c.a === i)) for (const th of [.4, 1, 1.5]) { const p = m.turn(i, c.b, th); near(Math.hypot(p[0] - i, p[1] - i), Math.abs(c.b - i), '中心からの長さ'); } }
});
test('答えを先に出さない：表は数える段階から。ますの数は、ボタンを押すまで見えない', () => {
  assert.equal(t.table(fix({ st: 4 }), () => true), null); assert.equal(t.table(fix({ m: 'lot', st: 2 }), () => true), null); assert.equal(t.table(fix({ m: 'lot', st: 6 }), () => false).note, ''); for (const s of [fix({ st: 6 }), fix({ m: 'lot', st: 6 })]) for (const r of t.table(s, () => false).rows) for (const c of r) assert.doesNotMatch(c.label, /\d/);
});

test('練習1 差が2', () => { assert.equal(two((a, b) => Math.abs(a - b) === 2), 8); near(8 / 36, 2 / 9, ''); });
test('練習2 硬貨', () => { const c = [0, 1].flatMap(a => [0, 1].map(b => a + b)); assert.equal(c.length, 4); assert.equal(c.filter(v => v === 2).length, 1); assert.equal(c.filter(v => v === 1).length, 2); });
test('練習3 少なくとも一方は5以上', () => { const n = two((a, b) => a >= 5 || b >= 5); assert.equal(n, 20); near(n / 36, 5 / 9, ''); });
test('練習4 6本のくじ', () => { const T = draw(6, () => true); assert.equal(T, 30); near(draw(6, (a, b) => b <= 2) / T, 1 / 3, '1'); near(draw(6, (a, b) => a <= 2 && b <= 2) / T, 1 / 15, '2'); near(draw(6, (a, b) => a <= 2 || b <= 2) / T, 3 / 5, '3'); });
test('練習5 正方形のこま', () => { const n = [0, 0, 0, 0]; for (const a of D) for (const b of D) { let p = 0; for (let i = 0; i < a + b; i++) p = p === 3 ? 0 : p + 1; n[p]++; } assert.deepEqual(n, [9, 8, 9, 10]); near(10 / 36, 5 / 18, ''); });
