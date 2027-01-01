import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-sampling');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const ES = [1, 2, 3, 4, 5], SIZES = [10, 40, 100], fix = o => MA.fix(t, { ...MA.initState(t), ...o }), ps = t.params.find(p => p.type === 'step'), svg = (s, w = 366, h = 366, fs = 15) => MA.render(t, s.m === 'size' ? 0 : 1, s, w, h, fs).svg();
/** 0.35以上0.45未満 */
const close = x => x > .35 - 1e-9 && x < .45 - 1e-9;
/** 500個（黒200個）から n 個取り出すとき、黒が k 個になる確率。1個ずつ取り出す場合を全部たして求める */
const exact = n => { let P = [1]; for (let i = 0; i < n; i++) { const Q = Array(P.length + 1).fill(0); P.forEach((v, j) => { const b = (200 - j) / (500 - i); Q[j + 1] += v * b; Q[j] += v * (1 - b); }); P = Q; } return P; };

test('箱は黒200・白300。取り出した玉は重ならず、黒玉の数は数え直した値と一致（全部の n・実験・回）', () => {
  assert.equal(m.box.length, 500); assert.equal(m.box.filter(Boolean).length, 200);
  for (const n of SIZES) for (const e of ES) { const d = m.draws(n, e); assert.equal(d.pick.length, 50); d.pick.forEach((v, i) => { assert.equal(new Set(v).size, n); let c = 0; for (const b of v) { assert.ok(Number.isInteger(b) && b >= 0 && b < 500); if (m.box[b]) c++; } assert.equal(d.k[i], c); }); }
});
test('いつ開いても同じ結果。実験の番号と n がちがえば、ちがう結果', () => {
  const o = load('j3-sampling').m, seen = new Set(); for (const n of SIZES) for (const e of ES) { const a = JSON.stringify(m.draws(n, e).pick); assert.equal(a, JSON.stringify(o.draws(n, e).pick)); seen.add(a); } assert.equal(seen.size, 15);
  for (const k of [4, 6, 8]) assert.equal(JSON.stringify(m.lake(k)), JSON.stringify(o.lake(k)));
});
test('段階の説明が、5つの実験のどれでも正しい：範囲はせまくなり、0.35以上0.45未満の回数はふえ、0.4のまわりに積もる', () => {
  for (const e of ES) {
    const r = SIZES.map(n => m.draws(n, e).k.map(k => k / n)), w = r.map(v => Math.max(...v) - Math.min(...v)), c = r.map(v => v.filter(close).length);
    assert.ok(w[0] > w[1] + .1 && w[1] > w[2] + .05, `範囲 ${e}: ${w}`); assert.ok(c[0] < c[1] && c[1] < c[2], `回数 ${e}: ${c}`);
    r.forEach((v, i) => { near(v.reduce((a, x) => a + x, 0) / 50, .4, [.08, .04, .025][i], `平均 ${e}`); assert.ok(new Set(v.slice(0, 5)).size >= 3, '5回目までに、割合が変わる'); assert.ok(Math.min(...v) >= 0 && Math.max(...v) <= .8, '数直線の中'); });
  }
});
test('確率の計算でも：標本が大きいほど、0.35以上0.45未満になりやすい。250回の結果とも大きくずれない', () => {
  const q = SIZES.map(n => exact(n).reduce((a, v, k) => a + (close(k / n) ? v : 0), 0)); assert.ok(q[0] + .15 < q[1] && q[1] + .15 < q[2], q.join());
  SIZES.forEach((n, i) => near(ES.reduce((a, e) => a + m.draws(n, e).near, 0) / 250, q[i], .06, `n=${n}`));
});
test('選び方にかたよりがない：ほかの種の2000組で、黒玉の数の分布が確率の計算と合い、どの玉も同じくらい選ばれる', () => {
  for (const n of [10, 40]) { const P = exact(n), num = Array(n + 1).fill(0), hit = Array(500).fill(0); for (let s = 1; s <= 40; s++) { const d = m.draws(n, 1, 90000 + s); d.k.forEach(k => num[k]++); d.pick.flat().forEach(b => hit[b]++); } num.forEach((c, k) => near(c / 2000, P[k], .035, `n=${n} k=${k}`)); const mid = 2000 * n / 500; for (const c of hit) near(c, mid, 5 * Math.sqrt(mid), '選ばれた回数'); }
});
test('ボールの積み方：50個が重ならず、列のまん中は割合の値（n=100は2つの値のまん中）', () => {
  for (const n of SIZES) for (const e of ES) { const d = m.draws(n, e), seen = new Set(d.at.map(a => a.join('/'))); assert.equal(seen.size, 50); assert.ok(d.rows <= m.rowsOf(n)); d.at.forEach(([x, row, c], i) => { near(x, d.k[i] / n, n === 100 ? .00501 : 1e-9, `n=${n}`); if (row) assert.ok(d.at.some(a => a[0] === x && a[1] === row - 1), '下のボールがある'); assert.ok(c < (n === 10 ? 4 : 1)); }); }
});
/** 図の中の、色 c でぬった丸の数（まとめてかいた線の中の円を数える） */
const count = (v, c) => [...v.matchAll(new RegExp(`<path fill="${c}"[^>]* d="([^"]*)"`, 'g'))].reduce((a, q) => a + (q[1].match(/M/g) || []).length, 0);
test('図のボールの数：1回目は1個、5回目まで5個、50回で50個、3つ並べて150個。色をつけた数は、数え直した回数の合計', () => {
  const R = MA.C.max; for (const n of SIZES) for (const e of [1, 3, 5]) { const f = st => count(svg(fix({ n, e, st })), R); assert.deepEqual([0, 1, 2, 3, 4, 5].map(f), [0, 0, 1, 5, 50, 150]); assert.equal(f(6), SIZES.reduce((a, z) => a + m.draws(z, e).k.filter(k => close(k / z)).length, 0)); }
});
test('図の玉の数：動きの途中も、黒200個・白300個（箱と標本の合計。段階0は、右の見本が1個ずつ加わる）', () => {
  for (const n of SIZES) for (const st of [0, .3, .7, 1, 1.15, 2, 2.05, 2.1, 2.6, 3, 3.5, 4]) { const v = svg(fix({ n, st })), a = +(st === 0); assert.equal(count(v, MA.C.ink), 200 + a, `黒 n=${n} st=${st}`); assert.equal(count(v, '#fff'), 300 + a, `白 n=${n} st=${st}`); }
});
test('表：範囲と回数が、数え直した値と一致', () => {
  for (const e of ES) t.table(fix({ st: 6, e }), () => true).rows.forEach((r, i) => { const n = SIZES[i], v = m.draws(n, e).k.map(k => k / n).sort((a, b) => a - b), q = t.table(fix({ st: 5, e }), () => true).rows[i][1]; near(+q.value.slice(1, -1), v[49] - v[0], 1e-9); assert.equal(r[1], q.value, '段階6には、段階5で計算した範囲をそのまま出す'); assert.equal(r[2].value, `$${v.filter(close).length}$ 回`); });
});
test('池の魚の数：比の式に合う整数を順にさがした値と一致', () => { for (const k of [4, 6, 8]) { const x = []; for (let i = 24; i < 1000; i++) if (k * i === 20 * 24) x.push(i); assert.deepEqual([m.fish(k).x], x); assert.ok(ps.steps(fix({ m: 'fish', k }))[6].includes(`=${x[0]}}$`)); } });
/** 図の魚 [x, y, 印があるか] */
const fishes = v => [...v.matchAll(/<g transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\([^)]*\)"><path [^>]*stroke="([^"]+)"/g)].map(q => [+q[1], +q[2], q[3] === MA.C.max]);
test('池の図：魚の数はいつも x 匹、印は24匹。標本は20匹で、印は k 匹。同じ場所に2匹いない', () => {
  for (const k of [4, 6, 8]) {
    const { a, b, got } = m.lake(k), { x } = m.fish(k); for (const L of [a, b]) { assert.equal(L.length, x); assert.equal(new Set(L.map(String)).size, x); for (const p of L) assert.ok(p.every(v => v > 0 && v < 1)); } assert.equal(new Set(got).size, 20); assert.equal(got.filter(i => i < 24).length, k);
    for (let st = 0; st <= 6; st += .25) { const F = fishes(svg(fix({ m: 'fish', k, st }))); assert.equal(F.length, x); if (st >= 1) assert.equal(F.filter(f => f[2]).length, 24); }
  }
});
test('並べた図：標本でも全体でも、印の魚だけが同じ境目の左にある', () => {
  for (const k of [4, 6, 8]) for (const [w, h, fs] of [[366, 366, 15], [900, 490, 22]]) {
    const F = fishes(svg(fix({ m: 'fish', k, st: 6 }), w, h, fs)), ys = [...new Set(F.map(f => f[1]))].sort((a, b) => a - b), edge = Math.max(...F.filter(f => f[2]).map(f => f[0])); assert.equal(ys.length, 20 * 24 / k / 10);
    for (const y of ys) { const r = F.filter(f => f[1] === y); assert.equal(r.length, 10); for (const f of r) assert.equal(f[0] <= edge, f[2]); } const top = F.filter(f => f[1] <= ys[1]); assert.equal(top.length, 20); assert.equal(top.filter(f => f[2]).length, k);
  }
});
test('答えを先に出さない：推定した数は最後の段階から、表は3つを並べてから', () => { for (let st = 0; st <= 6; st++) { assert.equal(t.readout(fix({ m: 'fish', st })).some(r => /推定/.test(r[0])), st === 6); assert.equal(!!t.table(fix({ st }), () => false), st >= 5); } });

test('練習1 無作為に選ぶのはウ', () => { assert.match(t.exercises[0].q, /ウ　全員に番号をつけ、乱数/); assert.match(t.exercises[0].a, /答え　ウ/); });
test('練習2 赤玉160個', () => { const x = []; for (let r = 0; r <= 400; r++) if (r * 30 === 12 * 400) x.push(r); assert.deepEqual(x, [160]); });
test('練習3 675匹、およそ700匹', () => { const x = []; for (let i = 90; i < 5000; i++) if (8 * i === 60 * 90) x.push(i); assert.deepEqual(x, [675]); assert.equal(Math.round(675 / 100) * 100, 700); });
test('練習4 白玉480個', () => { const x = []; for (let w = 1; w < 5000; w++) if (5 * (w + 60) === 45 * 60) x.push(w); assert.deepEqual(x, [480]); assert.equal(5 * 480, 40 * 60); });
test('練習5 差300個、およそ300個', () => { const v = [3, 5, 2, 6, 4], e = v.map(k => k * 75); assert.equal(Math.max(...e) - Math.min(...e), 300); assert.equal(v.reduce((a, b) => a + b) * 750 / 50, 300); });
