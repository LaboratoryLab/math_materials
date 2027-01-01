import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-rate');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const S = o => MA.fix(t, { ...MA.initState(t), ...o }), step = t.params.find(p => p.type === 'step'), caps = s => MA.stepsOf(step, s), last = s => caps(s).length - 1;
const txt = h => String(h).replace(/<[^>]+>/g, '').replace(/\$/g, '');
/** TeX の式（数・分数・かけ算・かっこ・p, q・x^2）を、画面の文字のまま計算する。math.js は使わない */
const ev = (T, v = {}) => { let e = T.replace(/\\dfrac12/g, '(1/2)').replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\times/g, '*').replace(/(\d|\))x/g, '$1*x').replace(/\)\(/g, ')*(').replace(/-x\^2/g, '-1*x*x').replace(/x\^2/g, 'x*x').replace(/(\d+)\^2/g, '$1*$1'); assert.match(e, /^[-+*/().\dxpq]+$/, T); return Function('x', 'p', 'q', 'return ' + e)(v.x, v.p, v.q); };
/** 問題文の式 */
const fx = s => { const r = /\$y=([^$]*x\^2)\$/.exec(t.problem(s)); return x => ev(r[1], { x }); };
const MODES = [['r', 'u', 'p', 'q', -3, 3], ['r', 'v', 'p4', 'q4', -4, 4], ['r', 'w', 'p', 'q', -3, 3], ['b', 'u', 't1', 't2', 0, 4]];
const pairs = f => { for (const [M, F, P, Q, lo, hi] of MODES) for (let p = lo; p < hi; p++) for (let q = p + 1; q <= hi; q++) { const s0 = S({ m: M, f: F, [P]: p, [Q]: q }), s = S({ ...s0, st: last(s0) }); assert.ok(s[P] === p && s[Q] === q); f(s, p, q, `${M} ${F} ${p}→${q}`); } };

test('変化の割合・平均の速さ：問題文の式に代入した値の差から求めた割合が、表の割り算・a(p+q)・説明の式と全部の p, q で合う', () => {
  let n = 0; pairs((s, p, q, at) => { const Y = fx(s), d = Y(q) - Y(p), r = d / (q - p), R = t.table(s, () => true).rows; n++;
    near(parseFloat(txt(R[0][1])), q - p, at); near(parseFloat(txt(R[1][1])), d, at); near(ev(txt(R[2][1].label)), r, at); near(ev(txt(R[2][1].value).replace(/毎秒 | m/g, '')), r, at); near(ev(txt(R[3][1].label)), r, at); near(ev(txt(R[3][1].value)), r, at);
    near(m.rate(s.m === 'b' ? m.B : m.F[s.f].a, p, q), r, at); const c = caps(s).at(-1); if (s.m === 'r') { near(ev(/変化の割合は \$([^$]+)\$/.exec(c)[1], { p, q }), r, c); assert.equal(/高さが同じ/.test(c), d === 0); } else { const v = [...c.matchAll(/\$(\d+)\$/g)].map(x => +x[1]); assert.deepEqual(v, [q - p, d]); } });
  assert.equal(n, 21 + 36 + 21 + 10);
});
test('測る場所で割合が変わる（一次関数のように1通りにならない）。1ずつの増加量は説明の数と合い、同じ数ずつ変わる', () => {
  for (const f of 'uvw') { const s = S({ f }), Y = fx(s), R = m.F[f].R, d = [...MA.range(0, R - 1)].map(x => Y(x + 1) - Y(x)), got = /増加量は \$([^$]+)\$ と/.exec(caps(s)[1])[1].split(',\\ ').map(Number); assert.deepEqual(got, d); assert.equal(new Set(d).size, d.length); for (let i = 2; i < d.length; i++) near(d[i] - d[i - 1], d[1] - d[0], '差の差'); const T = t.table(s, () => false); [...T.head].slice(1).forEach((h, i) => near(+txt(T.rows[0][i + 1]), Y(+txt(h)), '表')); }
  const Y = fx(S({ m: 'b' })), got = /道のりは \$([^$]+)\$ m/.exec(caps(S({ m: 'b' }))[1])[1].split(',\\ ').map(Number); assert.deepEqual(got, [0, 1, 2, 3].map(x => Y(x + 1) - Y(x)));
});
test('階段：よせた横と縦をつなぐと、p から q までの三角形の横と縦にぴったり重なる。途中も長さが変わらない', () => {
  for (const f of 'uvw') { const { a, p, q } = m.F[f], Y = fx(S({ f })), T = m.tri(a, p, q); [[p, Y(p)], [q, Y(p)], [q, Y(q)]].forEach((c, i) => { near(T[i][0], c[0], '角'); near(T[i][1], c[1], '角'); });
    for (const [u, v] of [[0, 0], [.4, 0], [1, 0], [1, .6], [1, 1]]) m.stairs(a, p, q, u, v).forEach((k, i) => { near(k.h[1][0] - k.h[0][0], 1, '横'); near(k.h[0][1], k.h[1][1], '水平'); near(k.v[0][0], k.v[1][0], '垂直'); near(k.v[1][1] - k.v[0][1], Y(p + i + 1) - Y(p + i), '縦'); });
    const E = m.stairs(a, p, q, 1, 1); E.forEach((k, i) => { near(k.h[0][1], Y(p), '横'); near(k.v[0][0], q, '縦'); if (i) { near(k.h[0][0], E[i - 1].h[1][0], 'つながる'); near(k.v[0][1], E[i - 1].v[1][1], 'つながる'); } }); near(E[0].v[0][1], Y(p), '始め'); near(E.at(-1).v[1][1], Y(q), '終わり'); }
});
/** 回して運ぶ長方形の4つの角 */
const quad = (p, q, k) => { const g = m.move(p, q, k), d = q - p; return [[-p / 2, -d / 2], [p / 2, -d / 2], [p / 2, d / 2], [-p / 2, d / 2]].map(([u, v]) => g(u, v)); }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
test('正方形のます：2つの部分で p² をとった残りをちょうどおおい、運ぶ途中は形が変わらず重ならず、着くと横 q-p・縦 q+p の長方形になる', () => {
  for (const [p, q] of [[1, 3], [2, 4]]) { const d = q - p, box = Q => [Math.min(...Q.map(c => c[0])), Math.min(...Q.map(c => c[1])), Math.max(...Q.map(c => c[0])), Math.max(...Q.map(c => c[1]))], eq = (A, B) => A.forEach((v, i) => near(v, B[i], `${p} ${q}`));
    eq([...m.stay(p, q)], [p, 0, d, q]); eq(box(quad(p, q, 0)), [0, p, p, q]); eq(box(quad(p, q, 1)), [p, q, q, q + p]);
    let n = 0; for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) { const A = i >= p, B = i < p && j >= p; assert.equal(A || B, !(i < p && j < p)); if (A || B) n++; } assert.equal(n, q * q - p * p); assert.equal(d * (q + p), n);
    for (const k of MA.range(0, 1, .01)) { const Q = quad(p, q, k); [p, d, p, d].forEach((L, i) => near(dist(Q[i], Q[(i + 1) % 4]), L, '辺')); near(dist(Q[0], Q[2]), Math.hypot(p, d), '対角線');
      for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const [X, Y] = m.move(p, q, k)((i / 12 - .5) * p, (j / 12 - .5) * d); assert.ok(!(X > p + 1e-9 && X < q - 1e-9 && Y > 1e-9 && Y < q - 1e-9), `重なる ${p} ${q} ${k}`); } } }
});
test('1列ずつずらすと、列の対角線が直線 PQ の上にのる。列のますの合計は y の増加量。説明の数も合う', () => {
  for (const f of 'uvw') { const { a, p, q } = m.F[f], Y = fx(S({ f })), L = x => Y(p) + (Y(q) - Y(p)) * (x - p) / (q - p); let sum = 0;
    for (let i = 0; i < q - p; i++) { const A = m.col(a, p, q, i, 0), B = m.col(a, p, q, i, 1); near(A[1], 0, '始め'); near(B[1], L(B[0]), '左'); near(B[1] + B[3], L(B[0] + B[2]), '右'); near(A[3], B[3], '縦'); sum += A[2] * A[3]; } near(sum, Y(q) - Y(p), f);
    const c = caps(S({ f })), e = /平均して ([^ ]+) ずつ/.exec(txt(c.find(x => /平均して/.test(x))))[1].split('='); near(ev(e[0], { p, q }), (Y(q) - Y(p)) / (q - p), e[0]); near(ev(e[1]), (Y(q) - Y(p)) / (q - p), e[1]);
    const z = / ([^ ]+\^2-[^ ]+\^2)=(\d+) ます/.exec(txt(c[3])); assert.equal(ev(z[1]), +z[2]); near(+z[2] * a, Y(q) - Y(p), c[3]); near(+/増加量は (-?\d+)$/.exec(txt(c[2]))[1], Y(q) - Y(p), c[2]); }
  assert.match(txt(caps(S({ f: 'v' }))[5]), /した 6 ます/);
});
test('一定の速さの球：同じ時刻に出て同じ時刻に着き、1秒ごとの間はどこも平均の速さと同じ', () => { for (let p = 0; p < 4; p++) for (let q = p + 1; q <= 4; q++) { const Y = fx(S({ m: 'b', t1: p, t2: q })), r = m.rate(m.B, p, q); let y = Y(p), sum = 0; for (let x = p; x < q; x++) { y += r; sum += Y(x + 1) - Y(x); } near(y, Y(q), '着く所'); near(sum / (q - p), r, '1秒ごとの平均'); } });
test('p と q は、どちらを動かしても、いつも p<q。動かした方の値は目もりどおりで、もう一方がずれる', () => {
  for (const [M, f, P, Q, lo, hi] of MODES) for (let p = lo; p < hi; p++) for (let q = p + 1; q <= hi; q++) { const s0 = S({ m: M, f, [P]: p, [Q]: q }); for (let v = lo; v < hi; v++) { const s = S({ ...s0, [P]: v }); assert.equal(s[P], v); assert.equal(s[Q], Math.max(q, v + 1)); } for (let v = lo + 1; v <= hi; v++) { const s = S({ ...s0, [Q]: v }); assert.equal(s[Q], v); assert.equal(s[P], Math.min(p, v - 1)); } }
  const s = S({ st: 6 }); assert.equal(t.plots[0].handles(s).length, 2); t.plots[0].handles(s).forEach((h, i) => { assert.equal(S({ ...s, ...h.move(h.x, h.y, s) })[i ? 'q' : 'p'], h.x); near(h.y, h.x * h.x, h.name); });
});
test('全部の p, q・途中の段階で、図の文字が枠の中にあり、文字どうしが重ならない', () => {
  const look = (s, at) => { for (const [w, h, fs] of [[366, 366, 15], [900, 490, 22]]) { const g = MA.render(t, 0, s, w, h, fs); g.svg(); g.labs.forEach((l, i) => { assert.ok(l.x >= 1 && l.x + l.w <= w - 1 && l.y >= 0 && l.y + l.h <= h, `枠の外「${l.t}」${at}`); for (const o of g.labs.slice(i + 1)) { const a = Math.min(l.x + l.w, o.x + o.w) - Math.max(l.x, o.x), b = Math.min(l.y + l.h, o.y + o.h) - Math.max(l.y, o.y); assert.ok(!(a > 3 && b > 5), `重なる「${l.t}」「${o.t}」${at} ${w}`); } }); } };
  pairs((s, p, q, at) => look(s, at)); for (const [M, f] of MODES) { const s = S({ m: M, f }); for (const st of MA.range(0, last(s), .05)) look(S({ ...s, st }), `${M} ${f} st=${st}`); }
});
test('計算の結果は、ボタンを押すまで出ない', () => { for (const [M, f] of MODES) { const s0 = S({ m: M, f }), s = S({ ...s0, st: last(s0) }), T = t.table(s, () => false); assert.equal(T.note, ''); assert.ok(T.rows.slice(2).every(r => typeof r[1] === 'object')); assert.ok(t.table(s, () => true).note); } });

const ans = i => t.exercises[i].a, dif = (Y, p, q) => (Y(q) - Y(p)) / (q - p);
test('練習1 1ずつの増加量をたして求める', () => { const Y = x => 3 * x * x; let d = 0; for (let x = 1; x < 4; x++) d += Y(x + 1) - Y(x); assert.equal(d, 45); assert.equal(d / 3, 15); assert.match(ans(0), /48-3=45\$/); assert.match(ans(0), /=15\$/); });
test('練習2 代入した値の差から', () => { const Y = x => -x * x / 2; assert.equal(dif(Y, -6, -2), 4); assert.match(ans(1), /\{16\}\{4\}=4\$/); });
test('練習3 a を総当たりでさがす', () => { const line = x => -4 * x + 7, hit = [...MA.range(-5, 5, .25)].filter(a => a && dif(x => a * x * x, 2, 6) === dif(line, 2, 6)); assert.deepEqual(hit, [-.5]); assert.match(ans(2), /a=-\\dfrac12\$/); });
test('練習4 代入した値の差と、t の総当たり', () => { const Y = x => 3 * x * x; assert.equal(dif(Y, 2, 5), 21); assert.deepEqual([...MA.range(0, 20, .5)].filter(v => dif(Y, v, v + 1) === 27), [4]); assert.match(ans(3), /毎秒 \$21\$ m/); assert.match(ans(3), /t=4\$/); });
test('練習5 B を総当たりでさがし、直線の式が2点を通るか', () => { const Y = x => x * x / 2, hit = [...MA.range(-20, 20, .5)].filter(v => v !== -4 && dif(Y, -4, v) === 1); assert.deepEqual(hit, [6]); for (const x of [-4, 6]) assert.equal(x + 12, Y(x)); assert.match(ans(4), /\(6,\\ 18\)/); assert.match(ans(4), /y=x\+12\$/); });
