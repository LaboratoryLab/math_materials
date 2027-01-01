import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-congruence');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i])), D = Math.PI / 180;
/** 測った角（度）。内積で */
const angle = (v, p, q) => { const a = [p[0] - v[0], p[1] - v[1]], b = [q[0] - v[0], q[1] - v[1]]; return Math.acos((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)) / D; };
/** 曲線 at(x)（a≦x≦b）の上を細かく歩き、f の符号が変わる所を二分法でさがす（ふれるだけの点は数えない） */
const roots = (at, f, x0, x1, N) => { const o = []; for (let i = 0; i < N; i++) { let a = x0 + (x1 - x0) * i / N, b = x0 + (x1 - x0) * (i + 1) / N; if (f(at(a)) * f(at(b)) > 0) continue; for (let j = 0; j < 60; j++) { const x = (a + b) / 2; if (f(at(a)) * f(at(x)) <= 0) b = x; else a = x; } o.push(at((a + b) / 2)); } return o; };
/** A から u° の半直線の上を歩く／中心 c、半径 r の円を1周する */
const walk = (u, f) => roots(x => [x * Math.cos(u * D), x * Math.sin(u * D)], f, 1e-7, 30, 60000), round = (r, f) => roots(x => [r * Math.cos(x), r * Math.sin(x)], f, .003, .003 + 2 * Math.PI, 36000);
const R = MA.range(2, 6.5, .5), CS = MA.range(2, 8), A = [0, 0], Bof = c => [c, 0];
const same = (P, Q, at) => { assert.equal(P.length, Q.length, `${at} ${JSON.stringify(P)} ${JSON.stringify(Q)}`); P.forEach((p, i) => near(dist([...p], [...Q[i]]), 0, 1e-6, at)); };

test('3辺：A を中心とする円の上を1周歩いて、B から 4cm の点をさがすと、上下に1つずつ。上の点が C', () => {
  const o = round(5, p => dist(p, Bof(6)) - 4); assert.equal(o.length, 2); near(o[0][1] + o[1][1], 0, 1e-9); near(o[0][0], o[1][0], 1e-9);
  const q = m.make({ k: 'sss' }); same(q.Cs, [o[0]], 'sss'); assert.equal(q.n, 1);
});
test('2辺とその間の角・1辺とその両端の角：半直線の上を歩いてさがすと、条件に合う点は1つだけ', () => {
  same(m.make({ k: 'sas' }).Cs, walk(30, p => dist(p, A) - 4), 'sas'); same(m.make({ k: 'asa' }).Cs, walk(50, p => angle(Bof(6), A, p) - 60), 'asa'); for (const k of ['sas', 'asa']) assert.equal(m.make({ k }).n, 1);
});
test('2辺と間でない角：半直線の上を歩いてさがした点の数と位置が、r の全部の目盛りで一致。r=3 は1点でふれる', () => {
  const n = []; for (const r of R) { const q = m.make({ k: 'ssa', r }); n.push(q.n);
    if (r === 3) { let b = 9, x0 = 0; for (let x = 0; x < 12; x += .0005) { const d = dist([x * Math.cos(30 * D), x * Math.sin(30 * D)], Bof(6)); if (d < b) { b = d; x0 = x; } } near(b, 3, 1e-6); near(dist(q.Cs[0], A), x0, 1e-3); near(angle(q.Cs[0], A, Bof(6)), 90, 1e-9); continue; }
    same(q.Cs, walk(30, p => dist(p, Bof(6)) - r).filter(p => dist(p, A) > 1e-4), `r=${r}`); }
  assert.deepEqual(n, [0, 0, 1, 2, 2, 2, 2, 2, 1, 1]);
});
test('2つできるとき：どちらも AB、BC、∠A が同じなのに、AC がちがう。C と Cダッシュ での角の和は 180°', () => { for (const r of R) { const q = m.make({ k: 'ssa', r }); for (const c of q.Cs) { near(dist(c, q.B), r, 1e-9); near(angle(A, q.B, c), 30, 1e-9); } if (q.n === 2) { assert.ok(dist(q.Cs[0], q.Cs[1]) > 1); near(angle(q.Cs[0], A, q.B) + angle(q.Cs[1], A, q.B), 180, 1e-7); } } });
test('3つの角：c の全部の目盛りで角は 50°、60°、70°。大きさだけが変わり、BC は平行', () => { let prev = 0; for (const c of CS) { const q = m.make({ k: 'aaa', c }), C = q.Cs[0]; near(angle(A, q.B, C), 50, 1e-9); near(angle(q.B, A, C), 60, 1e-9); near(angle(C, A, q.B), 70, 1e-9); assert.equal(q.n, Infinity); near(dist(A, q.B), c, 0); near(Math.atan2(C[1], C[0] - c) / D, 120, 1e-9); assert.ok(dist(A, C) > prev + .5); prev = dist(A, C); } });
test('重ねる動き：途中でも3辺の長さが変わらず、裏返らない。終わりで △ABC にぴったり重なる', () => { for (const k of ['sss', 'sas', 'asa']) { const q = m.make({ k }), T = [q.A, q.B, q.Cs[0]], G = m.mid(T), area = S => (S[1][0] - S[0][0]) * (S[2][1] - S[0][1]) - (S[2][0] - S[0][0]) * (S[1][1] - S[0][1]);
  for (const u of MA.range(0, 1, .1)) { const F = m.place(T, m.lerp([3, -3], G, u), -170 * (1 - u)); for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) near(dist(F[i], F[j]), dist(T[i], T[j]), 1e-9); near(area(F), area(T), 1e-8); if (u === 1) F.forEach((p, i) => near(dist(p, T[i]), 0, 1e-9)); } } });
test('折り返す動き：途中でも A、B までの長さが変わらず（立体の距離）、半回転で C に重なる', () => { for (const k of ['sss', 'sas', 'asa']) { const q = m.make({ k }), c = q.Cs[0]; for (const w of MA.range(0, 180, 15)) { const p = m.fold(c, w); near(dist(p, [0, 0, 0]), dist(c, q.A), 1e-9); near(dist(p, [q.c, 0, 0]), dist(c, q.B), 1e-9); assert.ok(p[2] > -1e-9); } near(dist(m.fold(c, 180), [...c, 0]), 0, 1e-9); near(dist(m.fold(c, 0), [c[0], -c[1], 0]), 0, 1e-9); } });
test('段階の終わりでは、図の文字が全部、枠の中にある（スマホとPC）', () => {
  const sp = t.params.find(p => p.type === 'step'), cases = [{ k: 'sss' }, { k: 'sas' }, { k: 'asa' }, ...R.map(r => ({ k: 'ssa', r })), ...CS.map(c => ({ k: 'aaa', c }))];
  for (const o of cases) { const b = MA.fix(t, { ...MA.initState(t), ...o }); for (let st = 0; st < MA.stepsOf(sp, b).length; st++) for (const [w, h, f] of [[366, 388, 15], [900, 490, 22]]) { const g = MA.render(t, 0, { ...b, st }, w, h, f); g.svg(); for (const l of g.labs) assert.ok(l.px > 4 && l.px < w - 4 && l.py > 4 && l.py < h - 4, `${JSON.stringify(o)} st=${st} ${w} ${l.t}`); } }
});
test('画面の「できる三角形」の数と現在地が、歩いて数えた数と合う', () => { for (const r of R) { const s = MA.fix(t, { ...MA.initState(t), k: 'ssa', r, st: 5 }), n = r === 3 ? 1 : walk(30, p => dist(p, Bof(6)) - r).filter(p => dist(p, A) > 1e-4).length; assert.equal(t.readout(s)[0][1], n ? '$' + n + '$つ' : 'できない'); assert.ok(t.cases(s).groups[0].items.find(x => x.on).then.includes(n ? n + 'つ' : 'できない'), `r=${r}`); } });

/** 練習用：AB=c、BC=a、∠A=u° で、できる三角形の数 */
const ssa = (c, a, u) => walk(u, p => dist(p, Bof(c)) - a).filter(p => dist(p, A) > 1e-3).length;
test('練習1 ア・ウ（エは2つできる）', () => { assert.equal(round(4, p => dist(p, Bof(7)) - 5).length, 2); assert.equal(40 + 60 + 80, 180); assert.equal(walk(70, p => dist(p, A) - 7).length, 1); assert.equal(ssa(8, 5, 35), 2); });
test('練習2 イだけが合同といえない', () => { let two = 0; for (const u of [25, 40, 55]) for (const c of [5, 8]) for (const b of [3, 6, 9]) { const B = Bof(c), C = [b * Math.cos(u * D), b * Math.sin(u * D)], beta = angle(B, A, C), gam = angle(C, A, B); assert.equal(walk(u, p => dist(p, A) - b).length, 1); assert.equal(walk(u, p => angle(B, A, p) - beta).length, 1); assert.equal(walk(u, p => angle(p, A, B) - gam).length, 1); if (ssa(c, dist(B, C), u) === 2) two++; } assert.ok(two > 0); });
test('練習3 5<x<10', () => { for (const x of MA.range(3, 12, .25)) if (x !== 5) assert.equal(ssa(10, x, 30) === 2, x > 5 && x < 10, `x=${x}`); });
test('練習4 65°', () => { for (const u of [20, 35, 50]) { const B = Bof(8), C = walk(u, p => angle(p, A, B) - 115)[0], L = walk(u, p => dist(p, B) - dist(C, B)); assert.equal(L.length, 2); near(dist(L[0], C), 0, 1e-5); near(angle(L[1], A, B), 65, 1e-4); } });
test('練習5 3種類', () => { const S = new Set(), g = [50, 60, 70]; for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) { const B = Bof(5), C = walk(g[i], p => angle(B, A, p) - g[j]); assert.equal(C.length, 1); S.add([5, dist(C[0], A), dist(C[0], B)].sort((a, b) => a - b).map(v => v.toFixed(4)).join()); } assert.equal(S.size, 3); });
