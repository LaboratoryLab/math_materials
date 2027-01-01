import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-frequency');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const KS = ['cap', 'die'], ES = [1, 2, 3, 4, 5, 6], GS = [0, 1, 2], TRUE = { cap: .4, die: 1 / 6 };
/** 別の方法：もとの結果の列を切り取って、1つずつ数える（たしていく表 c は使わない） */
const cnt = (k, e, g, n) => m.run(k, e, g).v.slice(0, n).filter(v => v === 1).length;
const fix = o => MA.fix(t, { ...MA.initState(t), ...o });
const ps = t.params.find(p => p.type === 'step');
/** ちょうど j 回出る確率の列（1回ずつふやして、全部の場合をたす） */
const dist = (n, p) => { let P = [1]; for (let i = 0; i < n; i++) { const Q = Array(P.length + 1).fill(0); P.forEach((v, j) => { Q[j] += v * (1 - p); Q[j + 1] += v * p; }); P = Q; } return P; };
const mean = P => P.reduce((a, v, j) => a + v * j, 0);

test('相対度数と差が、結果の列から数え直した値と一致（全部の実験・班・1〜1000回）', () => {
  for (const k of KS) for (const e of ES) {
    const R = GS.map(g => { const v = m.run(k, e, g).v; assert.equal(v.length, 1000); let c = 0; return v.map((x, i) => { assert.ok(k === 'cap' ? x === 0 || x === 1 : Number.isInteger(x) && x >= 1 && x <= 6); if (x === 1) c++; near(m.rel(k, e, g, i + 1), c / (i + 1), 1e-12); return c / (i + 1); }); });
    for (const n of m.NS) { const a = R.map(r => r[n - 1]).sort((x, y) => x - y); near(m.gap(k, e, n), a[2] - a[0], 1e-12); }
  }
});
test('いつ開いても同じ結果で、班・実験ごとにちがう結果', () => {
  const o = load('j1-frequency').m, seen = new Set();
  for (const k of KS) for (const e of ES) for (const g of GS) { const a = m.run(k, e, g).v.join(''); assert.equal(a, o.run(k, e, g).v.join('')); seen.add(a); }
  assert.equal(seen.size, 36);
});
test('段階の説明が、6つの実験のどれでも正しい：10回は差が0.2以上、100回は10回より小さい、1000回は0.05以下で読み取る値に近い', () => {
  for (const k of KS) for (const e of ES) {
    const r = n => GS.map(g => cnt(k, e, g, n) / n), d = n => Math.max(...r(n)) - Math.min(...r(n)), at = `${k} ${e}`;
    assert.ok(d(10) > .199, at); assert.ok(d(100) < d(10) - 1e-9, at); assert.ok(d(1000) < d(100) - 1e-9 && d(1000) <= .05, at); for (const x of r(1000)) near(x, m.K[k].p, .03, at);
  }
});
test('結果がかたよっていない：1万8千回の合計、さいころの6つの目、出なかった次の回', () => {
  for (const k of KS) {
    const all = ES.flatMap(e => GS.map(g => [...m.run(k, e, g).v])), f = all.flat(), N = f.length, p = TRUE[k]; assert.equal(N, 18000);
    near(f.filter(v => v === 1).length / N, p, 3 * Math.sqrt(p * (1 - p) / N), k); if (k === 'die') for (let a = 1; a <= 6; a++) near(f.filter(v => v === a).length / N, 1 / 6, .0085, `目 ${a}`);
    let a = 0, b = 0; for (const v of all) for (let i = 1; i < v.length; i++) if (v[i - 1] !== 1) { b++; if (v[i] === 1) a++; } near(a / b, p, .015, '出なかった次の回');
  }
});
test('ほかの種でも同じことが起こる：300組で、10回・100回・1000回の差の平均がだんだん小さくなる', () => {
  for (const k of KS) {
    const S = [0, 0, 0];
    for (let q = 0; q < 300; q++) { const R = GS.map(g => m.toss(k, 7000 + q, 1, g)); [10, 100, 1000].forEach((n, i) => { const r = R.map(v => v.slice(0, n).filter(x => x === 1).length / n); S[i] += (Math.max(...r) - Math.min(...r)) / 300; }); }
    assert.ok(S[0] > 2.5 * S[1] && S[1] > 2.5 * S[2], S.join());
  }
});
test('確率の計算でも：相対度数が確率から0.05以内に入る割合は、回数をふやすと大きくなる', () => {
  for (const k of KS) { const q = [10, 100, 1000].map(n => dist(n, TRUE[k]).reduce((a, v, j) => a + (Math.abs(j / n - TRUE[k]) <= .05 + 1e-12 ? v : 0), 0)); assert.ok(q[0] < .35 && q[1] > .6 && q[2] > .99, q.join()); }
});
test('表・差・確率の欄：数え直した値と一致（全部の目盛り）', () => {
  for (const k of KS) for (const e of ES) m.NS.forEach((n, i) => {
    const s = fix({ k, e, n: i, st: 5 }), r = GS.map(g => cnt(k, e, g, n)), val = h => +h.replace(/\$/g, '');
    t.table(s).rows.forEach((w, g) => { assert.equal(w[1], `$${r[g]}$ 回`); assert.equal(w[2].label, `$\\dfrac{${r[g]}}{${n}}$`); near(val(w[2].value), r[g] / n, 1e-12, '割り切れる値'); });
    const o = t.readout(s); near(val(o[0][1]), (Math.max(...r) - Math.min(...r)) / n, 1e-9); assert.match(o[1][1], k === 'cap' ? /0\.4\$/ : /0\.17\$/);
  });
});
test('段階ごとの投げた回数：10、100、1000、最後の段階はいつも1000。とちゅうでへらない', () => {
  const at = (st, n = 6) => +/^\$(\d+)\$/.exec(t.table(fix({ st, n })).title)[1];
  assert.deepEqual([2, 3, 4].map(v => at(v)), [10, 100, 1000]); assert.equal(at(4, 1), 20); assert.equal(at(6, 1), 1000); assert.equal(t.table(fix({ st: 1 })), null); for (const n of [4, 6]) assert.equal(m.NS[ps.enter(n).n], 1000);
  let prev = 10; for (let u = 2; u <= 4; u += .02) { const n = at(u); assert.ok(n >= prev, `${u}`); prev = n; }
});
test('2000回の目安：グラフの直線の x=2000 と、文の計算が一致', () => {
  for (const [k, a] of [['cap', 800], ['die', 340]]) { assert.equal(m.guess(k, 2000), a); let y = 0; for (let i = 0; i < 2000; i++) y += m.K[k].p; near(y, a, 1e-6); assert.ok(ps.steps(fix({ k }))[6].includes(`=${a}$`)); }
  near(2000 / 6, 340, 10, 'さいころは、6つの目が同じ出やすさとした値とも近い');
});
test('答えを先に出さない：確率の欄と目盛りは段階5から', () => {
  for (const k of KS) for (let st = 0; st <= 6; st++) { const s = fix({ k, st }); assert.equal(t.readout(s).some(r => /確率/.test(r[0])), st >= 5); if (k === 'die') { const g = MA.render(t, 0, s, 366, 366, 15); g.svg(); assert.equal(g.labs.some(l => l.t === '0.17'), st === 5); } }
});

test('練習1 画びょう', () => { const r = [[55, 100], [296, 500], [578, 1000], [1162, 2000]].map(([a, n]) => a / n); assert.deepEqual(r, [.55, .592, .578, .581]); assert.equal(r[2].toFixed(2), '0.58'); assert.equal(r[3].toFixed(2), '0.58'); });
test('練習2 表350回・裏650回', () => { const E = mean(dist(1000, .35)); near(E, 350, 1e-6); near(1000 - E, 650, 1e-6); });
test('練習3 正しいのはイとエ', () => {
  const P = dist(10, .4); assert.ok(P[4] < .3 && P[1] > 0 && P[6] > 0, 'ア：4回とはかぎらない'); near(mean(dist(3000, .4)), 1200, 1e-5, 'イ');
  let a = 0, b = 0; for (let w = 0; w < 64; w++) { const x = [0, 1, 2, 3, 4, 5].map(i => Math.floor(w / 2 ** i) % 2), q = x.reduce((u, v) => u * (v ? .4 : .6), 1); if (x.slice(0, 5).every(v => !v)) { b += q; if (x[5]) a += q; } } near(a / b, .4, 1e-12, 'ウ：5回裏のあとも同じ'); assert.ok(1 - .4 > .4, 'エ');
});
test('練習4 Aのほうが出やすい', () => { assert.ok(304 * 1500 > 540 * 800); assert.equal(304 / 800, .38); assert.equal(540 / 1500, .36); });
test('練習5 不良品', () => { assert.equal(24 * 1000, 3000 * 8); assert.deepEqual([...MA.range(6000, 6500, 1)].filter(x => x * 992 === 6200 * 1000), [6250]); });
