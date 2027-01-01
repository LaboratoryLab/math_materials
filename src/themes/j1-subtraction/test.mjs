import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-subtraction');
/** 別の方法：数直線の上を1目盛りずつ歩いて数える（右へ1歩で +1、左へ1歩で −1）。ひき算もたし算も使わない */
const walk = (from, to) => { let n = 0, x = from; while (x < to) { x++; n++; } while (x > to) { x--; n--; } return n; };
const go = (from, n) => { let x = from; for (let i = 0; i < Math.abs(n); i++) n > 0 ? x++ : x--; return x; };
const all = f => { for (const a of MA.range(-5, 5)) for (const b of MA.range(-5, 5)) f(a, b, `a=${a} b=${b}`); };
const strip = h => h.replace(/[$\\{}]/g, '').replace(/,\s*/g, ','), N = v => v > 0 ? '+' + v : String(v), B = v => v ? `(${N(v)})` : '0';

test('答え：ひく数から、ひかれる数まで歩いた歩数と一致。符号を変えた数だけ、ひかれる数から歩いても同じ所に着く（121通り）', () => all((a, b, at) => {
  const w = walk(b, a); assert.equal(m.diff(a, b), w, at); assert.equal(go(b, w), a, 'たし算の逆 ' + at); assert.ok(Object.is(m.flip(b), walk(b, 0)), at); assert.equal(go(a, m.flip(b)), w, at); }));
test('場合：答えとひかれる数の大小を、数直線の左右で確かめる', () => all((a, b, at) => { const w = walk(b, a); assert.equal(m.zone(b), w > a ? 0 : w === a ? 1 : 2, at); }));
test('矢印：動いている間も、長さと向きは変わらない。始めは b→a と b→0、終わりは 0 から始まり、先がそろう', () => all((a, b, at) => {
  for (const st of MA.range(0, 6, .05)) { const A = m.arrows(a, b, st), d = k => A[k][1] - A[k][0]; [['sub', b], ['add', a], ['box', walk(b, a)], ['opp', walk(b, 0)]].forEach(([k, v]) => assert.ok(Math.abs(d(k) - v) < 1e-9, `${k} ${st} ${at}`)); for (const k in A) A[k].forEach(x => assert.ok(x >= -10 && x <= 10, at)); }
  const A = m.arrows(a, b, 4), Z = m.arrows(a, b, 6), eq = (x, y) => x.forEach((v, i) => assert.ok(Math.abs(v - y[i]) < 1e-9, at));
  eq(A.box, [b, a]); eq(A.opp, [b, 0]); assert.equal(A.opp[1], A.add[0]); assert.equal(A.sub[1], A.box[0]); assert.equal(A.add[1], A.box[1]);
  eq(Z.box, [0, walk(b, a)]); assert.equal(Z.opp[0], Z.add[1]); assert.equal(Z.opp[1], Z.box[1]); eq(m.arrows(a, b, 5).box, [b, a]); }));
test('段階4：0→b の矢印を真ん中のまわりに半回転すると b→0', () => { assert.deepEqual([m.copy(3).down, m.copy(3).turn, m.copy(4).down], [0, 0, 1]); assert.ok(Math.abs(m.copy(4).turn - Math.PI) < 1e-12); for (const st of MA.range(3, 4, .05)) if (m.copy(st).turn > 0) assert.equal(m.copy(st).down, 1, '下りてから回る');
  for (const b of MA.range(-5, 5)) { const c = b / 2, r = x => c + (x - c) * Math.cos(m.copy(4).turn); assert.ok(Math.abs(r(0) - b) < 1e-9 && Math.abs(r(b)) < 1e-9); } });
test('文章と表示の数が、歩いて数えた値と一致（121通り）', () => all((a, b, at) => {
  const s = MA.fix(t, { ...MA.initState(t), a, b, st: 6 }), w = walk(b, a), o = walk(b, 0), L = MA.stepsOf(t.params[0], s).map(strip); assert.equal(L.length, 7);
  assert.ok(strip(t.problem(s)).startsWith(`${B(a)}-${B(b)} を計算`), at); assert.ok(L[1].includes(`${B(b)}+square=${B(a)}`), L[1]); assert.ok(L[2].includes(`square=${N(w)}`), L[2]); if (w) assert.ok(L[2].includes(`${w > 0 ? '右' : '左'}へ ${Math.abs(w)} `), L[2]);
  if (b) assert.ok(L[4].endsWith(`だから ${N(o)}。`), L[4]); assert.ok(L[6].includes(`${B(a)}-${B(b)}=${B(a)}+${B(o)}`), L[6]);
  const R = t.readout(s); assert.deepEqual([...R.map(r => strip(r[1]))], [N(w), N(w)]); assert.equal(strip(R[1][0]), `${B(a)}+${B(o)}`); assert.equal(t.readout({ ...s, st: 1 }).length, 0); }));
test('全部の数の組と段階の途中で図がかける。答えの数は、段階2より前には出ない', () => { let n = 0; all((a, b, at) => { for (const st of MA.range(0, 6, .125)) for (const [w, h, f] of [[366, 358, 15], [860, 490, 22]]) { const s = MA.fix(t, { ...MA.initState(t), a, b, st }), g = MA.render(t, 0, s, w, h, f), v = g.svg(); assert.doesNotMatch(v, /NaN|undefined|Infinity|null/, `${at} ${st}`); n++; const w0 = walk(b, a), seen = g.labs.some(l => l.t === N(w0) || l.t === B(w0)); if (st <= 1.75 && ![0, 5, -5, 10, -10, a, b].includes(w0)) assert.ok(!seen, `答えが早く出ている ${at} ${st}`); if (st >= 2) assert.ok(seen, `答えがない ${at} ${st}`); } }); assert.equal(n, 121 * 49 * 2); });

/** 解答の文から「式=値」を全部ひろい、式の数を1つずつ歩いて足しひきした値とくらべる */
const ans = i => strip(t.exercises[i].a), calc = q => { const k = q.match(/^(?:\(([+-]\d+)\)|(0))([+-])(?:\(([+-]\d+)\)|(0))$/); const x = +(k[1] ?? 0), y = +(k[4] ?? 0); return k[3] === '+' ? go(x, y) : walk(y, x); };
const eqs = i => [...ans(i).matchAll(/((?:\([+-]\d+\)|0)[+-](?:\([+-]\d+\)|0))(?==)/g)].map(r => r[1]), vals = i => [...ans(i).matchAll(/=([+-]\d+)/g)].map(r => +r[1]);
test('練習1', () => { const Q = [...strip(t.exercises[0].q).matchAll(/\(\d\) (\S+?)(?=　|<br>|$)/g)].map(r => calc(r[1])); assert.deepEqual(Q, [9, -9, 5, 8]); assert.deepEqual(eqs(0).map(calc), Q); assert.deepEqual(vals(0), Q); });
test('練習2', () => { const w = walk(-5, -1); assert.equal(w, 4); assert.equal(go(-5, w), -1); assert.ok(ans(1).includes('square=+4') && ans(1).includes('(-1)-(-5)=+4')); assert.equal(calc('(-1)-(-5)'), 4); });
test('練習3', () => { assert.equal(walk(-6, 5), 11); assert.equal(walk(-6, -9), -3); assert.deepEqual(eqs(2).map(calc), [11, 11, -3, -3]); assert.deepEqual(vals(2), [11, -3]); });
test('練習4', () => { assert.equal(walk(-3, -8), -5); assert.equal(go(-8, -3), -11); assert.ok(ans(3).includes('左へ 5 ') && ans(3).includes('答えは -5')); });
test('練習5 20通りの総当たり', () => { const K = [-6, -2, 0, 3, 5], R = K.flatMap(a => K.filter(b => b !== a).map(b => [a, b, walk(b, a)])); assert.equal(R.length, 20); const mx = Math.max(...R.map(r => r[2])); assert.deepEqual(R.filter(r => r[2] === mx), [[5, -6, 11]]); assert.deepEqual(R.filter(r => r[2] === 5), [[3, -2, 5], [5, 0, 5]]); });
