import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-prop-graphs');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const KS = ['p', 'q', 'r', 't'], INV = { r: 6, t: -6 }, PROP = { p: [1, 2], q: [2, -1] };   // 反比例は積、比例は「原点ともう1つの点」
/** 式を使わずに、(x,y) がグラフの上にあるかを確かめる。反比例は積、比例は原点・もう1つの点と一直線 */
const onGraph = (k, x, y) => k in INV ? x * y - INV[k] : x * PROP[k][1] - y * PROP[k][0];
const S = o => MA.fix(t, { ...MA.initState(t), ...o }), last = k => k in INV ? 6 : 5;
const txt = h => String(h).replace(/<[^>]+>/g, '').replace(/\$/g, '');

test('点の列：全部グラフの上にあり、間かくは一定で、前の間かくの点は次にも残る。反比例は x=0 がない', () => {
  for (const k of KS) { let prev = null; m.D.forEach((d, j) => { const L = [...m.nodes(k, j, -6, 6, 6)], ys = new Map(L.map(p => [Math.round(p[0] * 100), p[1]]));
    for (const [x, y] of L) near(onGraph(k, x, y), 0, 1e-9, `${k} ${d} x=${x}`);
    const w = Math.round(d * 100), want = []; for (let c = -600; c <= 600; c += w) { if (k in INV ? c !== 0 && 600 * 100 <= 600 * Math.abs(c) : Math.abs(c) * Math.abs(PROP[k][1]) <= 600 * PROP[k][0]) want.push(c); } assert.deepEqual([...ys.keys()], want, `${k} ${d}`);
    if (prev) for (const c of prev) assert.ok(ys.has(c), '前の点が残る'); prev = [...ys.keys()]; assert.equal(ys.has(0), !(k in INV)); }); }
});
test('線分で結んだ線：両どなりの点と一直線。比例は間の点がいつも線の上、反比例は必ずずれて、間かくを細かくするとずれが小さくなる', () => {
  for (const k of KS) { let before = Infinity; m.D.slice(0, 4).forEach((d, j) => { let big = 0; const L = [...m.nodes(k, j, -6, 6, 6)];
    for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; if (b[0] - a[0] > d + 1e-9) { assert.equal(m.chord(k, j, (a[0] + b[0]) / 2), null, '0 をまたいで結ばない'); continue; }
      for (const u of [.2, .5, .9]) { const x = a[0] + (b[0] - a[0]) * u, c = m.chord(k, j, x); near((b[0] - a[0]) * (c - a[1]) - (b[1] - a[1]) * (x - a[0]), 0, 1e-9, '一直線'); const g = onGraph(k, x, c); if (k in INV) { assert.ok(Math.abs(g) > 1e-9, 'ずれる'); assert.ok(Math.abs(c) > 6 / Math.abs(x), '軸から遠いほうへずれる'); big = Math.max(big, Math.abs(c) - 6 / Math.abs(x)); } else near(g, 0, 1e-9, '線の上'); } }
    if (k in INV) { assert.ok(big < before, `ずれが小さくなる ${d}`); before = big; } }); }
});
test('比例の三角形：x が1ふえるときの y の変わり方はどこでも同じで、説明の数と合う。反比例は同じでない', () => {
  for (const k of KS) { const L = [...m.nodes(k, 0, -6, 6, 6)], df = L.slice(1).map((p, i) => p[0] - L[i][0] === 1 ? MA.round(p[1] - L[i][1], 9) : null).filter(v => v !== null), n = new Set(df).size;
    if (k in INV) assert.ok(n > 3); else { assert.equal(n, 1); const q = /いつも \$([\d.]+)\$ (ふえる|へる)/.exec(MA.stepsOf(t.params[1], S({ k }))[4]); assert.equal(+q[1] * (q[2] === 'ふえる' ? 1 : -1), df[0]); } }
});
test('段階3の説明と表：x=1.5 の値と、線分の上にある・ないの判断が正しい', () => {
  for (const k of KS) { const s = S({ k, st: 3 }), c = MA.stepsOf(t.params[1], s)[3], y = +/y=[^$]*=(-?[\d.]+)\$/.exec(c)[1]; near(onGraph(k, 1.5, y), 0, 1e-9, c); assert.equal(/線分の上にない/.test(c), k in INV);
    const T = t.table(s), xs = T.head.slice(1).map(v => +txt(v)), ys = T.rows[0].slice(1).map(v => +txt(v)), ls = T.rows[1].slice(1).map(v => +txt(v)); xs.forEach((x, i) => { near(onGraph(k, x, ys[i]), 0, 1e-9, `表 ${x}`); near(ls[i], x % 1 ? (ls[i - 1] + ls[i + 1]) / 2 : ys[i], 1e-9, '線分の上は、両どなりの平均'); assert.equal(ls[i] === ys[i], !(k in INV && x % 1)); });
    const Q = t.table(S({ k, st: 1 })); Q.head.slice(1).forEach((h, i) => { const v = Q.rows[0][i + 1], x = +txt(h); if (k in INV && x === 0) assert.equal(v, 'なし'); else near(onGraph(k, x, +txt(v)), 0, 1e-9, `表 ${x}`); }); }
});
test('答えを先に出さない：点がとれる前の値は表に出ない。グラフの形は最後に出る', () => {
  for (const k of KS) { assert.equal(t.table(S({ k })), null); assert.ok(t.table(S({ k, st: .02 })).rows[0].slice(1).filter(v => v !== 'なし').every(v => !/\d/.test(txt(v)))); assert.ok(!/\d/.test(txt(t.table(S({ k, st: 2.3 })).rows[1][2])));
    for (let st = 0; st <= last(k); st++) { const g = t.cases(S({ k, st })).groups; assert.equal(g.length, st >= 5 ? 1 : 0); } }
});
test('グラフの形の現在地：点の位置から読みとった向きと合う', () => {
  for (const k of KS) { const on = t.cases(S({ k, st: 5 })).groups[0].items.find(i => i.on).then, L = [...m.nodes(k, 0, -6, 6, 6)], R = L.filter(p => p[0] > 0);
    if (k in INV) assert.equal(on, R.every(p => p[1] > 0) ? '右上と左下の双曲線' : '左上と右下の双曲線'); else assert.equal(on, L.at(-1)[1] > L[0][1] ? '右上がりの直線' : '右下がりの直線'); }
});
test('段階6：全目盛りで P はグラフの上。結果の欄の値が合い、どちらの軸にも着かない', () => {
  for (const k of ['r', 't']) for (const x of MA.range(.5, 12, .1)) { const s = S({ k, st: 6, x }), y = m.f(k, s.x); near(onGraph(k, s.x, y), 0, 1e-9, x); assert.ok(s.x > 0 && y !== 0 && Math.abs(y) <= 12 + 1e-9); const r = t.readout(s); near(+txt(r[0][1]), x, 1e-9, 'x'); const v = /(約 )?(-?[\d.]+)$/.exec(txt(r[1][1])); near(+v[2], INV[k] / x, .00501, 'y'); assert.equal(!v[1], Math.abs(+v[2] * x - INV[k]) < 1e-9, `約 のつけ方 x=${x}`); }
  near(m.run(0), 2.5, 1e-9, '始め'); near(m.run(.62), .5, 1e-9, 'いちばん小さい所'); near(m.run(1), 12, 1e-9, '終わり');
});
test('段階に入ると間かくが決まり、そのあとスライダーが効く。段階を変えるとまた決まる。アドレスの値は残る', () => {
  for (const k of KS) { const s = S({ k }), set = o => MA.fix(t, Object.assign(s, o)), lv = m.K[k].lv; assert.equal(lv.length, last(k) + 1); assert.equal(MA.stepsOf(t.params[1], s).length, last(k) + 1);
    for (let n = 1; n <= last(k); n++) { for (let u = .1; u < 1; u += .1) set({ st: n - 1 + u }); set({ st: n }); assert.equal(s.d, lv[n], `${k} ${n}`); set({ d: 1 }); assert.equal(s.d, 1); set({ st: n - 1 }); assert.equal(s.d, lv[n - 1]); set({ st: n }); assert.equal(s.d, lv[n]); }
    if (k in INV) { assert.equal(s.x, 12); set({ x: 3 }); assert.equal(s.x, 3); }
    const o = S({ k, st: '5', d: '1' }); assert.equal(o.d, 1); }
});

const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const ans = i => t.exercises[i].a.replace(/\\[,; ]/g, ' ');
test('練習1 y=12/x の値', () => { const got = [...ans(0).matchAll(/x=(-?\d+)\$ のとき \$y=(-?[\d.]+)\$/g)].map(r => [+r[1], +r[2]]); assert.deepEqual(got.map(g => g[0]), [-8, -3, 2, 5]); for (const [x, y] of got) near(x * y, 12, 1e-9, x); });
test('練習2 原点と (4,-6) を通る直線の上の、x=-3 の点', () => { assert.equal(cross([0, 0], [4, -6], [-3, 4.5]), 0); assert.equal(cross([0, 0], [4, -6], [1, -1.5]), 0); assert.match(ans(1), /4\.5/); assert.match(ans(1), /-\\dfrac32x/); });
test('練習3 線分の真ん中の点はグラフの上にない', () => { for (const p of [[2, 6], [6, 2]]) assert.equal(p[0] * p[1], 12); assert.deepEqual([(2 + 6) / 2, (6 + 2) / 2], [4, 4]); assert.notEqual(4 * 4, 12); assert.equal(4 * 3, 12); });
test('練習4 座標が整数の点を全部数える', () => { let n = 0; for (let x = -100; x <= 100; x++) for (let y = -100; y <= 100; y++) if (x * y === 3 * 8) n++; assert.equal(n, 16); assert.match(ans(3), /全部で \$16\$ 個/); });
test('練習5 交点から a を求め、三角形の面積を座標から', () => { const A = [3, 6], B = [6, 3]; assert.equal(cross([0, 0], [1, 2], A), 0); assert.equal(A[0] * A[1], 18); assert.equal(B[0] * B[1], 18); near(Math.abs(cross([0, 0], A, B)) / 2, 13.5, 1e-12, '面積'); assert.match(ans(4), /13\.5/); });
