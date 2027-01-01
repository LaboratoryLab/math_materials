import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-linear-function');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const S = o => MA.fix(t, { ...MA.initState(t), ...o }), step = t.params.find(p => p.type === 'step'), cap = s => MA.stepsOf(step, s)[Math.ceil(s.st)];
const txt = h => String(h).replace(/<[^>]+>/g, '').replace(/\$/g, '');
/** TeX の数（整数・小数・分数）を読む */
const val = q => { const r = /^(-?)\\dfrac\{(-?[\d.]+)\}\{([\d.]+)\}$/.exec(q); return r ? (r[1] ? -1 : 1) * r[2] / r[3] : /^-?[\d.]+$/.test(q) ? +q : NaN; };
/** 式の文字列 y=ax+b を、画面に出る文字から読んで計算する（math.js は使わない） */
const read = q => { const r = /^y=(?:(-?)((?:\\dfrac\{\d+\}\{\d+\})|[\d.]*)x)?([+-]?[\d.]+)?$/.exec(q); assert.ok(r, q); const a = /x/.test(q) ? (r[1] ? -1 : 1) * (r[2] === '' ? 1 : val(r[2])) : 0; return x => a * x + +(r[3] || 0); };
const eqs = h => [...h.matchAll(/\$(y=[^$]*)\$/g)].map(r => r[1]);
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

test('変化の割合：問題文の式に代入して求めた y の差と、三角形の縦が合う。どこから・どれだけでも割合は1通り', () => {
  for (const f of Object.keys(m.F)) { const Y = read(eqs(t.problem(S({ f })))[0]), R = new Set();
    for (const p of MA.range(-2, 1, .5)) for (const h of MA.range(.5, 3, .5)) { const s = S({ f, st: 5, p, h }), T = m.tri(m.F[f], s.p, s.h), dy = Y(p + h) - Y(p); near(T[0][1], Y(p), 'P'); near(T[2][1], Y(p + h), 'Q'); near(T[2][1] - T[1][1], dy, '縦'); assert.equal(T[1][0], p + h); assert.equal(T[1][1], T[0][1]); R.add(MA.round(dy / h, 9));
      const row = t.table(s, () => true).rows[2]; near(+txt(row[0]), h, 'x の増加量'); near(+txt(row[1]), dy, 'y の増加量'); near(val(txt(row[2].label)), dy / h, '割合の式'); near(val(txt(row[2].value)), dy / h, '割合'); }
    assert.equal(R.size, 1); }
});
test('階段：三角形は全部同じ形で、よせた線分をつなぐと大きい三角形の横と縦にぴったり重なる。途中も長さと向きが変わらない', () => {
  for (const f of Object.keys(m.F)) { const o = m.F[f], T = m.tri(o, m.P0, m.H0), len = q => [q[1][0] - q[0][0], q[1][1] - q[0][1]];
    for (const [u, v] of [[0, 0], [.3, 0], [1, 0], [1, .6], [1, 1]]) { const Q = m.stairs(o, m.P0, m.H0, u, v); assert.equal(Q.length, 3); for (const q of Q) { near(len(q.h)[0], 1, '横'); near(len(q.h)[1], 0, '横'); near(len(q.v)[0], 0, '縦'); near(len(q.v)[1], len(Q[0].v)[1], '同じ高さ'); } }
    const A = m.stairs(o, m.P0, m.H0, 0, 0), B = m.stairs(o, m.P0, m.H0, 1, 1); A.forEach((q, i) => { near(q.h[1][0], q.v[0][0], 'かど'); near(q.h[1][1], q.v[0][1], 'かど'); if (i) { near(q.h[0][0], A[i - 1].v[1][0], '次の段'); near(q.h[0][1], A[i - 1].v[1][1], '次の段'); } });
    near(B[0].h[0][0], T[0][0], '左'); near(B[2].h[1][0], T[1][0], '右'); B.forEach(q => { near(q.h[0][1], T[0][1], '横の高さ'); near(q.v[0][0], T[1][0], '縦の位置'); }); near(B[0].v[0][1], T[1][1], '始め'); near(B[2].v[1][1], T[2][1], '終わり'); near(B.reduce((n, q) => n + len(q.v)[1], 0), T[2][1] - T[1][1], '縦の合計'); }
});
test('変化の割合は、ボタンを押すまで出ない。全部そろうと結論が出る。段階1の説明の数と、表の値が合う', () => {
  for (const f of Object.keys(m.F)) { const Y = read(eqs(t.problem(S({ f })))[0]), d = Y(1) - Y(0); for (const st of [3, 4, 5]) { const s = S({ f, st }), T = t.table(s, () => false); assert.equal(T.note, ''); assert.equal(T.rows.length, st === 5 ? 3 : 2); assert.ok(T.rows.every(r => typeof r[2] === 'object')); near(val(/どれも \$([^$]+)\$/.exec(t.table(s, () => true).note)[1]), d, '結論'); }
    const q = /どこでも \$([^$]+)\$ (ふえる|へる)/.exec(cap(S({ f, st: 1 }))); near(val(q[1]) * (q[2] === 'ふえる' ? 1 : -1), d, '説明'); const T = t.table(S({ f, st: 1 })), xs = T.head.slice(1).map(h => +txt(h)); xs.forEach((x, i) => { near(+txt(T.rows[1][i + 1]), Y(x), 'y'); near(+txt(T.rows[1][i + 1]) - +txt(T.rows[0][i + 1]), Y(0), '定数の部分'); }); }
});
test('グラフをかく：全部の a, b で、進む量は整数で最小。着いた点は図の中にあり、式に代入した値と合う。説明・式・向きも合う', () => {
  for (const a of MA.range(-2, 2, .5)) for (const b of MA.range(-3, 3)) { const s = S({ q: 'g', st: 5, a, b }), Y = x => b + [...Array(8)].reduce(n => n + a * x / 8, 0), [x, r] = m.go(a); assert.ok(s.a === a && s.b === b && Math.abs(b + r) <= 6); assert.ok(Number.isInteger(x) && Number.isInteger(r) && x >= 1); near(b + r, Y(x), '着いた点'); for (let k = 1; k < x; k++) assert.ok(Math.abs(Y(k) % 1) > 1e-9, '最小'); near(cross([0, b], [x, b + r], [-4, Y(-4)]), 0, '一直線');
    const F = read(txt(t.readout(s)[0][1])); for (const v of [-3, 0, 2]) near(F(v), Y(v), `式 ${a} ${b}`); const on = t.cases(s).groups[0].items.find(i => i.on).then, d = Y(5) - Y(-5); assert.match(on, d > 0 ? /右上がり/ : d < 0 ? /右下がり/ : /平行/);
    const g = cap(S({ q: 'g', st: 4, a, b })); if (a) { const q = /右へ \$(\d+)\$、(上|下)へ \$(\d+)\$/.exec(g); near(b + (q[2] === '上' ? 1 : -1) * q[3], Y(+q[1]), g); } else assert.match(g, /変わらない/);
    const e = cap(S({ q: 'g', st: 1, a, b })); if (b) { const E = eqs(e).map(read), q = /いつも \$(\d+)\$ だけ(大きい|小さい)/.exec(e); for (const v of [-2, 0, 3]) near(E[0](v) - E[1](v), (q[2] === '大きい' ? 1 : -1) * q[1], e); } else assert.match(e, /等しい/); assert.match(cap(S({ q: 'g', st: 3, a, b })), new RegExp(`\\(0,\\\\ ${b}\\)`)); }
});
test('式を読む：方眼の角を通るかどうかを整数の点の総当たりで確かめる。読んだ式は、切片とその点を通る', () => {
  const pk = t.params.find(p => p.key === 'k');
  for (const k of Object.keys(m.L)) { const o = m.L[k], f = eqs(cap(S({ q: 'e', k, st: 3, w: o.m })))[0], Y = read(f), pts = []; for (let x = 1; x <= 4; x++) for (let y = -12; y <= 12; y++) if (Math.abs(Y(x) - y) < 1e-9) pts.push(x);
    assert.equal(pts[0], o.m, 'はじめに通る所'); near(Y(0), o.b, '切片'); near(Y(10) - Y(0), 10 * o.a, '傾き');
    for (let w = 1; w <= 4; w++) { const s = S({ q: 'e', k, st: 3, w }), c = cap(s), r = t.readout(s)[1][1]; if (pts.includes(w)) { const q = /、(上|下)へ \$(\d+)\$/.exec(c), d = (q[1] === '上' ? 1 : -1) * q[2]; near(d, Y(w) - Y(0), c); near(+txt(r), d, '結果'); const A = /傾きは \$([^$]+)\$/.exec(c)[1].split('='); A.forEach(v => near(val(v), d / w, c)); assert.equal(new Set(A).size, A.length, '同じ分数を2回書かない'); } else { assert.match(c, /読みとれない/); assert.match(r, /読みとれない/); } }
    for (const j of Object.keys(m.L)) if (j !== k) assert.equal(MA.pick(t, S({ q: 'e', k: j, st: 3 }), pk, k).set.w, o.m); assert.doesNotMatch(t.problem(S({ q: 'e', k })).replace('y=ax+b', ''), /=/, '答えの式を問題に出さない'); assert.equal(t.readout(S({ q: 'e', k })).length, 0); }
  assert.equal(S({}).w, m.L[S({}).k].m);
});
test('点を持って動かしても、点は直線の上にあり、スライダーの目もりに乗る', () => {
  for (const o of [{ st: 5 }, { f: 'w', st: 5 }, { q: 'g', st: 5 }, { q: 'g', st: 5, a: 0 }, { q: 'e', st: 3 }]) { const s = S(o); t.plots[0].handles(s).forEach((h, i) => { const same = S({ ...s, ...h.move(h.x, h.y, s) }), q = t.plots[0].handles(same)[i]; near(q.x, h.x, h.name); near(q.y, h.y, h.name); }); }
  const g = S({ q: 'g', st: 5, a: .5, b: 1 }); assert.equal(S({ ...g, ...t.plots[0].handles(g)[1].move(1, 3, g) }).a, 2); assert.equal(S({ ...g, ...t.plots[0].handles(g)[0].move(0, -2.2, g) }).b, -2);
});

const ans = i => t.exercises[i].a;
test('練習1 増加量は代入した値の差', () => { const Y = read(eqs(t.exercises[0].q)[0]); assert.equal(Y(3) - Y(-1), -12); assert.equal((Y(3) - Y(-1)) / 4, -3); assert.match(ans(0), /=-12\$/); assert.match(ans(0), /=-3\$/); });
test('練習2 右へ3進んだ点は、式に代入した値と合う', () => { near(-2 * 3 / 3 + 4, 2, 'y'); assert.equal(cross([0, 4], [3, 2], [6, 0]), 0); near(-2 * 6 / 3 + 4, 0, 'x=6'); assert.match(ans(1), /\(3,\\ 2\)/); });
test('練習3 2点を通る直線を、係数の総当たりでさがす', () => { const hit = []; for (let p = -12; p <= 12; p++) for (let b = -6; b <= 6; b++) { const Y = x => p * x / 4 + b; if (Y(0) === -3 && Y(4) === 3) hit.push([p / 4, b]); } assert.deepEqual(hit, [[1.5, -3]]); assert.match(ans(2), /y=\\dfrac32x-3/); });
test('練習4 条件に合う a, b を総当たりでさがす', () => { const hit = []; for (let p = -30; p <= 30; p++) for (let b = -10; b <= 10; b++) { const Y = x => p * x / 3 + b; if (Math.abs(Y(8) - Y(2) + 4) < 1e-9 && Math.abs(Y(3) - 1) < 1e-9) hit.push([p, b]); } assert.deepEqual(hit, [[-2, 3]]); assert.match(ans(3), /y=-\\dfrac23x\+3/); });
test('練習5 変域の端の値から、総当たりでさがす', () => { const hit = []; for (let p = -20; p < 0; p++) for (let b = -10; b <= 10; b++) { const v = MA.range(-2, 4, .5).map(x => p * x / 2 + b); if (Math.max(...v) === 8 && Math.min(...v) === -1) hit.push([p / 2, b]); } assert.deepEqual(hit, [[-1.5, 5]]); assert.match(ans(4), /-\\dfrac32/); assert.match(ans(4), /b=5/); });
