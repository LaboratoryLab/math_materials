import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-boxplot');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${msg}: ${a} ≠ ${b}`), eq = (a, b, msg) => assert.deepEqual([...a], [...b], msg), J = x => JSON.parse(JSON.stringify(x));
/** 別の方法：外側から1個ずつ取り除いていき、最後に残った1個か2個の平均を中央値とする */
const peel = a => { const b = [...a]; while (b.length > 2) { b.splice(b.indexOf(Math.min(...b)), 1); b.splice(b.indexOf(Math.max(...b)), 1); } return b.reduce((u, v) => u + v, 0) / b.length; };
const five = a => { const h = a.length >> 1, take = f => { const b = [...a], r = []; for (let i = 0; i < h; i++) r.push(b.splice(b.indexOf(f(...b)), 1)[0]); return r; }; return [Math.min(...a), peel(take(Math.min)), peel(a), peel(take(Math.max)), Math.max(...a)]; };
const cnt = (a, f) => { let n = 0; for (const v of a) if (f(v)) n++; return n; }, sum = a => a.reduce((u, v) => u + v, 0), strip = h => h.replace(/\$|<[^>]+>/g, '');
const steps = s => J(t.params.find(p => p.type === 'step').steps({ ...MA.initState(t), ...s })).map(strip), K = ['A', 'B', 'C'];
/** 五数が F になる n 人（整数、n は4の倍数）のデータを、四分位数を決める2人ずつの値の組で全部分ける。ほかの人は [下限, 上限] を自由に動ける */
function families(F, n) {
  const pairs = i => { const r = []; for (let e = F[i] % 1; F[i] - e >= F[0] && F[i] + e <= F[4]; e++) r.push([F[i] - e, F[i] + e]); return r; }, out = [], k = n / 4 - 2;
  for (const a of pairs(1)) for (const b of pairs(2)) if (a[1] <= b[0]) for (const c of pairs(3)) if (b[1] <= c[0]) out.push([[F[0], ...a, ...b, ...c, F[4]], [[F[0], a[0], k], [a[1], b[0], k], [b[1], c[0], k], [c[1], F[4], k]]]);
  return out;
}
/** 条件に合う人数の、あり得る最小と最大 */
const extent = (F, n, f) => { let lo = 1e9, hi = -1; for (const [pin, free] of families(F, n)) { let a = cnt(pin, f), b = a; for (const [l, h, k] of free) { let any = false, all = true; for (let v = l; v <= h; v++) f(v) ? any = true : all = false; if (all) a += k; if (any) b += k; } lo = Math.min(lo, a); hi = Math.max(hi, b); } return [lo, hi]; };

/* ---- かき方 ---- */
const line = (v, f) => f.slice(1, 4).findIndex(u => Math.abs(u - v) < 1e-9), sec = (v, f) => f.slice(1, 4).filter(u => v > u).length;
test('かき方のデータ：12〜15人とも整数で小さい順。四分位数は別の数え方と一致し、4つとも同じ箱ひげ図', () => {
  eq(m.SETS.map(a => a.length), [12, 13, 14, 15]); for (const a of m.SETS) { a.forEach((v, i) => assert.ok(Number.isInteger(v) && (!i || v > a[i - 1]))); const s = m.summary(a); eq(s.five, five(a)); eq(five(a), [3, 21, 33, 39, 57]); assert.equal(s.iqr, 18); }
  eq(m.SETS.map(a => { const s = m.seats(a.length); return `${s.q2.length}${s.q1.length}`; }), ['22', '12', '21', '11'], '四分位数の取り方は4通り');
  for (let n = 4; n <= 40; n++) { const a = Array.from({ length: n }, (_, i) => i * i + i), f = five(a); m.summary(a).five.forEach((v, i) => near(v, f[i], n)); } });
test('4つの区切り：値を四分位数と比べて数えると3人ずつ。線の上は 0, 1, 2, 3 人。箱の中は約半分', () => m.SETS.forEach((a, r) => {
  const f = five(a), k = [0, 0, 0, 0], to = m.place(a.length); let on = 0; a.forEach((v, i) => { const l = line(v, f); if (l >= 0) { on++; assert.equal(to[i].line, l + 1); } else { k[sec(v, f)]++; assert.equal(to[i].part, sec(v, f)); } });
  eq(k, [3, 3, 3, 3]); assert.equal(on, r); const inside = cnt(a, v => v >= f[1] && v <= f[3]) / a.length; assert.ok(inside >= .5 && inside <= .6, `箱の中 ${inside}`); }));
test('かき方の図：線は五数の所に下り、ボールは自分の区切りの中（四分位数と同じ値は線の上）で重ならない', () => {
  for (const [w, h, fs] of [[366, 311, 15], [890, 490, 22], [1200, 760, 24]]) m.SETS.forEach((a, r) => { for (const st of [6, 7]) { const f = five(a), n = a.length, s = MA.fix(t, { ...MA.initState(t), r, st }), i = t.plots.findIndex(d => d.when(s)), g = MA.render(t, i, s, w, h, fs), at = `${w} r=${r}`;
    const V = [...g.b.join('').matchAll(/<path d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/g)].map(u => u.slice(1).map(Number)).filter(u => u[0] === u[2] && Math.abs(u[1] - u[3]) > h * .15).map(u => u[0]).sort((x, y) => x - y);
    assert.equal(V.length, 5, `縦線は5本 ${at}`); V.forEach((x, k) => near(x, g.X(f[k]), `縦線 ${at}`, .06));
    const B = [...g.top.join('').matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].map(u => u.slice(1).map(Number)); assert.equal(B.length, n);
    B.forEach(([x, y, u], k) => { const l = line(a[k], f); if (l >= 0) return near(x, V[l + 1], `線の上 ${at}`, .06); const j = sec(a[k], f); assert.ok(x - u > V[j] && x + u < V[j + 1], `${a[k]} がはみ出す ${at}`); assert.ok(Math.abs(x - g.X(a[k])) <= u + 5 * g.u, `${a[k]} が値の位置から遠い ${at}`); });
    for (let p = 0; p < n; p++) for (let u = p + 1; u < n; u++) assert.ok(Math.hypot(B[p][0] - B[u][0], B[p][1] - B[u][1]) > B[p][2] + B[u][2] - .3, `重なる ${a[p]} ${a[u]} ${at}`); } }); });
test('かき方の説明と結果の欄：何番目・四分位数・人数は、並べて数えた値と同じ', () => m.SETS.forEach((a, r) => {
  const L = steps({ m: 'make', r }), f = five(a), n = a.length; assert.equal(L.length, 8); assert.ok(L[0].includes(` ${n} 人`)); assert.ok(L[1].includes(n % 2 ? `${a.indexOf(f[2]) + 1}番目。` : `${n / 2}番目と${n / 2 + 1}番目の間`) && L[1].includes(` ${f[2]} 分。`), L[1]);
  if (n % 2 === 0) { const b = [...a]; for (let i = 1; i < n / 2; i++) { b.pop(); b.shift(); } assert.ok(L[1].includes(`${b[0]} と ${b[1]} の平均`)); } assert.equal(L[2].includes('1人を除いて'), n % 2 === 1); assert.equal(L[5].includes('線の上にのる'), r > 0); assert.ok(L[7].includes(`${f[3]}-${f[1]}=${f[3] - f[1]}`));
  const R = t.readout({ m: 'make', r, st: 2 }).map(x => strip(x[1])); [0, 1, 2].forEach(i => { assert.ok(R[i].startsWith(`${f[i + 1]} 分`), R[i]); const u = R[i].match(/(\d+)番目/); if (u) assert.equal(a[u[1] - 1], f[i + 1]); const w = R[i].match(/（(\d+) と (\d+) の平均/); if (w) { assert.equal((+w[1] + +w[2]) / 2, f[i + 1]); assert.equal(a.indexOf(+w[2]) - a.indexOf(+w[1]), 1); } }); }));

/* ---- 3つを比べる ---- */
test('例1・例2：20日の整数で小さい順。五数は箱ひげ図の値と一致し、動かす途中でも変わらない', () => {
  m.EX.forEach((e, i) => eq(Object.keys(e), i ? ['A', 'B'] : K)); for (const e of m.EX) for (const k in e) { assert.equal(e[k].length, 20); e[k].forEach((v, i) => assert.ok(Number.isInteger(v) && (!i || v >= e[k][i - 1]))); eq(five(e[k]), m.FIVE[k], k); }
  for (const k of ['A', 'B']) for (let u = 0; u <= 50; u++) five(m.blend(k, u / 50)).forEach((v, i) => near(v, m.FIVE[k][i], `${k} ${u}`)); });
test('間に合うといえる日数：同じ箱ひげ図になるデータを全部調べた最小の日数と比べる（全目盛り）', () => {
  for (const k of K) for (let x = 12; x <= 46; x++) { const lo = extent(m.FIVE[k], 20, v => v <= x)[0], n = m.atLeast(k, x); assert.ok(n <= lo, `${k} x=${x}：${n}日以上はいいすぎ（最小 ${lo}）`);
    for (const d of [10, 15, 20]) assert.equal(n >= d, lo >= d, `${k} x=${x} ${d}日以上といえるか`); for (const e of m.EX) if (e[k]) assert.ok(cnt(e[k], v => v <= x) >= n); } });
test('何分前に出るか：表の値は、10日・15日以上が必ずいえる最小の x。短い道は基準で入れかわる', () => {
  const first = (k, d) => { for (let x = 0; x < 60; x++) if (extent(m.FIVE[k], 20, v => v <= x)[0] >= d) return x; }, W = K.map(k => [first(k, 10), first(k, 15)]);
  assert.deepEqual(W, [[24, 27], [20, 37], [31, 33]]); const T = t.table({ m: 'comp', x: 29 }, () => true); T.rows.forEach((r, i) => { eq(r.slice(1).map(c => +strip(c.value).match(/\d+/)[0]), W[i]); });
  const note = strip(T.note); assert.ok(note.includes('半分以上なら B') && note.includes('以上なら A'), note); assert.equal(t.table({ m: 'comp', x: 29 }, () => false).note, ''); });
test('比べる説明：15日以上の道と例の日数は数え直した値と同じ（全目盛り）', () => { for (let x = 12; x <= 46; x++) { const L = steps({ m: 'comp', x }), g = K.filter(k => extent(m.FIVE[k], 20, v => v <= x)[0] >= 15); assert.ok(L[4].endsWith(g.length ? `ときは${g.join('と')}。` : '1つもない。'), L[4]); for (const k of K) assert.ok(L[5].includes(`${k} ${cnt(m.EX[0][k], v => v <= x)}日`), L[5]); } });
test('比べる図：点は20個ずつ3つの道で、値の所にあり、重ならない。色のついた点の数は間に合う日数', () => { for (const [w, h, fs] of [[366, 359, 15], [890, 490, 22]]) for (const x of [12, 20, 27, 29, 37, 46]) { const s = MA.fix(t, { ...MA.initState(t), m: 'comp', x, st: 5 }), g = MA.render(t, t.plots.findIndex(d => d.when(s)), s, w, h, fs), B = [...g.svg().matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"([^>]*)/g)].filter(u => !/fill="none"/.test(u[4]));
  assert.equal(B.length, 60); const P = B.map(u => u.slice(1, 4).map(Number)), want = K.flatMap(k => m.EX[0][k]); P.forEach((p, i) => near(p[0], g.X(want[i]), '値の所', .1)); for (let i = 0; i < 60; i++) for (let j = i + 1; j < 60; j++) assert.ok(Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) > P[i][2] + P[j][2] - .2, `重なる ${i} ${j}`);
  assert.equal(B.filter(u => u[4].includes(MA.C.main)).length, cnt(want, v => v <= x)); } });

/* ---- 平均値 ---- */
test('平均値：例1はBが、例2はAが小さい。説明の値と同じ。あり得る平均の範囲も重なる', () => {
  const A = m.EX.map(e => [sum(e.A) / 20, sum(e.B) / 20]); assert.deepEqual(J([...A]), [[26, 24], [25, 27]]); const L = steps({ m: 'mean' }); assert.ok(L[2].includes('Aが26 分、Bが24 分。Bのほう')); assert.ok(L[3].includes('Aが25 分、Bが27 分。Aのほう'));
  const R = k => { let lo = 1e9, hi = -1; for (const [pin, free] of families(m.FIVE[k], 20)) { lo = Math.min(lo, sum(pin) + sum(free.map(([l, , n]) => l * n))); hi = Math.max(hi, sum(pin) + sum(free.map(([, h, n]) => h * n))); } return [lo / 20, hi / 20]; }, a = R('A'), b = R('B'); assert.ok(a[0] < b[1] && b[0] < a[1]); });
test('平均値の図：例1から例2へ動く間、箱ひげ図の線は1本も動かない', () => { const draw = st => MA.render(t, 2, MA.fix(t, { ...MA.initState(t), m: 'mean', st }), 860, 560, 22).b.filter(x => /stroke="#22304d"/.test(x)).join(), a = draw(2); assert.ok(a.length > 500); for (const st of [2.1, 2.5, 2.9, 3]) assert.equal(draw(st), a); });
test('全部の問いの段階の途中とスライダーの全目盛りで、図と表が描ける', () => { let n = 0; const go = (o, end) => { for (const v of MA.range(0, end, .1)) { const s = MA.fix(t, { ...MA.initState(t), ...o, st: v }); t.plots.forEach((d, i) => { if (d.when(s)) { assert.doesNotMatch(MA.render(t, i, s, 366, 330, 15).svg(), /NaN|undefined|Infinity/); n++; } }); } assert.doesNotMatch(MA.panel(t, MA.fix(t, { ...MA.initState(t), ...o }), true), /katex-error|NaN|undefined/); }; for (let r = 0; r < 4; r++) go({ m: 'make', r }, 7); for (let x = 12; x <= 46; x++) go({ m: 'comp', x }, 5); go({ m: 'mean' }, 3); assert.ok(n > 2000); });

/* ---- 練習 ---- */
test('練習1', () => { const f = five([14, 9, 21, 17, 6, 25, 12, 19, 30, 11, 16]); eq(f, [6, 11, 16, 21, 30]); assert.equal(f[3] - f[1], 10); });
test('練習2', () => eq(five([13, 17, 18, 22, 26, 27, 31, 34]).slice(1, 4), [17.5, 24, 29]));
test('練習3', () => { const p = [2, 5, 9, 14, 25], r = [4, 7, 8, 10, 18]; eq([p[3] - p[1], r[3] - r[1]], [9, 3]); assert.ok(extent(r, 28, v => v <= 10)[0] >= 21, 'Q店は必ず21日以上'); assert.ok(extent(p, 28, v => v <= 10)[0] < 21, 'P店は21日に足りない場合がある'); });
test('練習4', () => { const sol = []; for (let a = 10; a <= 16; a++) for (let b = 17; b <= 23; b++) { const f = five([3, 5, 8, 10, a, 16, 17, b, 23, 27]); if (f[2] === 14 && f[3] - f[1] === 13) sol.push([a, b]); } assert.deepEqual(sol, [[12, 21]]); });
test('練習5', () => { const d = [4, 6, 7, 9, 10, 12, 13, 15, 16, 19], sol = []; d.forEach((v, i) => { for (let w = 0; w <= 60; w++) { const b = [...d]; b[i] = w; const f = five(b); if (Math.abs(sum(b) / 10 - sum(d) / 10 - .5) < 1e-9 && f[2] === 12) sol.push([v, w, f[1]]); } }); assert.deepEqual(sol, [[7, 12, 9]]);
  const b = [...d]; for (const i of [5, 6, 7, 8, 9]) { const c = [...b]; c[i] += 5; c.sort((x, y) => x - y); assert.equal(c[4], 10); assert.ok(c[5] < 14); } });
