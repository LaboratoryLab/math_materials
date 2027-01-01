import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-histogram');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), J = x => JSON.parse(JSON.stringify(x)), sum = a => a.reduce((x, y) => x + y, 0);
/** 別の方法：1人ずつ、0から幅ずつ進めて階級をさがし、正の字のように数える */
const tally = (vs, w, end) => { const r = []; for (let lo = 0; lo < end; lo += w) { let n = 0; for (const v of vs) if (lo <= v && v < lo + w) n++; r.push(n); } return r; };
const V = J(m.DATA).map(d => d.v), SP = t.params.find(p => p.type === 'step'), last = s => MA.stepsOf(SP, s).length - 1, S = o => MA.fix(t, { ...MA.initState(t), ...o });

test('度数：階級の端の値は右の階級に入る。どの幅でも合計40人で、山の数は 1・2・たくさん', () => {
  assert.equal(V.length, 40); assert.ok(V.every((v, i) => v >= 0 && v < 40 && Number.isInteger(v) && (!i || V[i - 1] <= v)));
  for (const w of [10, 5, 2]) { const f = J(m.freq(w)); assert.deepEqual(f, tally(V, w, 40)); assert.equal(sum(f), 40); }
  const hills = f => { let n = 0, up = true, h = 0; for (const v of [...f, 0]) { if (v > h) up = true; if (v < h && up) { n++; up = false; } h = v; } return n; };
  for (const [w, n] of [[10, 1], [5, 2], [2, 7]]) { assert.equal(m.peaks(m.freq(w)), n); assert.equal(hills(m.freq(w)), n, `山の数 幅${w}`); }
});
test('問題1の答え：幅10では 20〜30 が最大。それでも 20〜25 は 15〜20 より少ない', () => {
  const a = V.filter(v => v >= 15 && v < 20).length, b = V.filter(v => v >= 20 && v < 25).length; assert.deepEqual([a, b], [10, 3]); assert.equal(m.count(15, 20), a); assert.equal(m.count(20, 25), b);
  for (const w of [10, 5, 2]) { const f = tally(V, w, 40), h = Math.max(...f), T = m.top(w); assert.equal(f.filter(v => v === h).length, 1, '最大の階級は1つ'); assert.deepEqual([T.lo, T.n], [f.indexOf(h) * w, h]); } assert.equal(m.top(10).lo, 20);
  const g = k => J(m.DATA).filter(d => d.g === k).map(d => d.v), f1 = tally(g(1), 5, 40), f3 = tally(g(3), 5, 40); assert.equal(g(1).length, 20); assert.equal(g(3).length, 20); assert.equal(f1.indexOf(Math.max(...f1)), 3); assert.equal(f3.indexOf(Math.max(...f3)), 5); // 2つの山が、それぞれ1年生・3年生の山
});
/** 図のボールの中心と半径を、かかれた SVG から読む */
const balls = (g, svg) => [...svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"[^>]*opacity/g)].map(c => ({ x: g.ux(+c[1]), y: g.uy(+c[2]), r: +c[3] }));
test('図のボール：40個が重ならず、自分の階級の長方形の中にすきまなく積もる。横の位置は記録からほとんどずれない', () => {
  for (const [w, h, fs] of [[366, 329, 15], [900, 490, 24]]) for (const [o, wd] of [[{ st: 1 }, 10], [{ st: 3 }, 5], [{ st: 4 }, 2], [{ st: 5, w: 10 }, 10], [{ st: 5 }, 5], [{ st: 5, w: 2 }, 2], [{ st: 0 }, 0]]) {
    const g = MA.render(t, 0, S(o), w, h, fs), b = balls(g, g.svg()); assert.equal(b.length, 40);
    b.forEach((p, i) => { assert.ok(Math.abs(p.x - V[i] - .5) < 1, `横の位置 ${V[i]} ${p.x}`); for (const q of b.slice(0, i)) assert.ok(Math.hypot((p.x - q.x) * g.kx, (p.y - q.y) * g.ky) > p.r * 2 - .3, `重なり ${JSON.stringify(o)}`); });
    if (wd) tally(V, wd, 40).forEach((n, c) => { const q = b.filter(p => p.x - p.r / g.kx > c * wd - .05 && p.x + p.r / g.kx < (c + 1) * wd + .05); assert.equal(q.length, n, `階級 ${c * wd}`); assert.deepEqual(q.map(p => Math.floor(p.y)).sort((x, y) => x - y), [...Array(n).keys()]); });
  }
});
const A = [8, 16, 13, 8, 4, 1], B = [16, 34, 44, 56, 36, 14];
test('問題2：度数ではB校がどこでも上、人数をそろえるとA校が上の階級が出る。相対度数は4校ぶん集めた割合と同じ', () => {
  assert.deepEqual(J(m.A), A); assert.deepEqual(J(m.B), B); assert.equal(sum(A), 50); assert.equal(sum(B), 200); assert.equal(m.K, 4); A.forEach((a, i) => assert.ok(a < B[i]));
  J(m.rel(A)).forEach((r, i) => near(r, (A[i] + A[i] + A[i] + A[i]) / 200, 1e-12, '4校ぶん')); near(sum(m.rel(A)), 1, 1e-12, '合計'); near(sum(m.rel(B)), 1, 1e-12, '合計');
  assert.deepEqual(A.map((a, i) => Math.sign(4 * a - B[i])), [1, 1, 1, -1, -1, -1]);
  for (const f of [A, B]) for (const v of m.rel(f)) near(v * 100, Math.round(v * 100), 1e-9, '小数第2位まで');
});
test('t 分未満の割合：1人ずつ並べて数えた値と、表・帯の長さ・説明が一致。60分より前はいつもA校が大きい', () => {
  const list = f => f.flatMap((n, i) => Array(n).fill(i * 10 + 5)), la = list(A), lb = list(B), val = c => +/\$([\d.]+)\$/.exec(c.value)[1];
  for (const T of [10, 20, 30, 40, 50, 60]) { const a = la.filter(v => v < T).length / 50, b = lb.filter(v => v < T).length / 200, s = S({ m: 'two', st: 4, t: T }), R = t.table(s, () => true).rows.map(r => r[1]);
    assert.equal(R.length, 2); near(val(R[0]), a, 1e-9, 'A'); near(val(R[1]), b, 1e-9, 'B'); const c = MA.stepsOf(SP, s)[4]; if (T < 60) { assert.ok(a > b); assert.match(c, /A校のほうが長い/); } else { assert.equal(a, b); assert.match(c, /どちらも全体/); }
    const g = MA.render(t, 1, s, 366, 359, 15), svg = g.svg(), W = [...svg.matchAll(/<path d="M([\d.-]+) [\d.-]+L([\d.-]+) [^"]*Z" fill="[^"]*" fill-opacity="0.42" stroke="none"/g)].map(q => q[2] - q[1]).slice(-2), L = (g.x1 - g.x0) * g.kx; near(W[0] / L, a, .002, '帯A'); near(W[1] / L, b, .002, '帯B'); }
  const r = t.table(S({ m: 'two', st: 3 }), () => true).rows; assert.equal(r.length, 2); assert.equal(r[0][1].value, '$0.32$'); assert.equal(r[1][1].value, '$0.17$');
});
test('折れ線：点は長方形の上の辺の真ん中。両端は度数0', () => {
  for (const [f, k] of [[A, 1], [A, 4], [B, 1]]) { const p = J(m.line(f, k)); assert.deepEqual(p[0], [-5, 0]); assert.deepEqual(p.at(-1), [65, 0]); p.slice(1, -1).forEach((q, i) => assert.deepEqual(q, [(i * 10 + (i + 1) * 10) / 2, f[i] * k])); }
  assert.equal(A.indexOf(Math.max(...A)), 1); assert.equal(B.indexOf(Math.max(...B)), 3); // 山の頂上 10〜20分、30〜40分
});
test('答えを先に出さない：人数は幅5の段階まで、割合の表は相対度数の段階まで出ない', () => {
  for (let st = 0; st <= last(S({})); st++) assert.equal(!!t.table(S({ st }), () => false), st >= 3);
  for (let st = 0; st <= last(S({ m: 'two' })); st++) { const d = t.table(S({ m: 'two', st }), () => false); assert.equal(!!d, st >= 3); if (d) assert.equal(d.note, ''); }
  assert.equal(t.table(S({ st: 3 }), () => false).note, '');
  for (const w of [10, 5, 2]) assert.equal(t.readout(S({ st: 5, w }))[0][1], `$${w}$ m`);
  for (const [st, w] of [[1, 10], [2, 10], [3, 5], [4, 2]]) assert.equal(t.readout(S({ st, w: 10 }))[0][1], `$${w}$ m`);
});

const ex = i => t.exercises[i - 1];
test('練習1 相対度数', () => { const r = [...Array(101).keys()].filter(k => k * 80 === 2800); assert.deepEqual(r, [35]); assert.match(ex(1).a, /0\.35/); });
test('練習2 相対度数から人数', () => { const n = [...Array(121).keys()].filter(k => Math.abs(k / 120 - .15) < 1e-9); assert.deepEqual(n, [18]); assert.match(ex(2).a, /18人/); });
test('練習3 割合の比べ方', () => { assert.ok(14 > 10); assert.ok(14 * 25 < 10 * 40); near(14 / 40, .35, 1e-12, '1組'); near(10 / 25, .4, 1e-12, '2組'); });
test('練習4 階級の幅といちばん多い階級', () => { const d = ex(4).q.split('<br>')[1].split('$').join('').split(',\\ ').map(Number), a = tally(d, 10, 40), b = tally(d, 5, 35); assert.equal(d.length, 14); assert.deepEqual(a, [2, 5, 6, 1]); assert.deepEqual(b, [1, 1, 5, 0, 3, 3, 1]); assert.equal(a.indexOf(Math.max(...a)) * 10, 20); assert.equal(b.indexOf(Math.max(...b)) * 5, 10); });
test('練習5 相対度数の表：人数にもどして確かめる', () => { const n = [12, 0, 32, 16]; n[1] = 80 - sum(n); assert.deepEqual(n.map(v => v / 80), [.15, .25, .4, .2]); const l = n.flatMap((k, i) => Array(k).fill(i)); assert.equal(l[39], 2); assert.equal(l[40], 2); assert.equal(n[0] + n[1], 32); assert.equal(n[0] + n[1] + n[2], 64); near(51 / 150, .34, 1e-12, 'B校'); assert.ok(32 / 80 > 51 / 150); });
