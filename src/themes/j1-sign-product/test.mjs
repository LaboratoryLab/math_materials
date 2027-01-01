import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-sign-product');
/** 別の方法：かけ算を使わず、道を 1 km ずつ歩いて数える。before：その時間だけ前に出発して v 方向へ歩くと O に着く地点を、総当たりでさがす */
const after = (v, h) => { let x = 0; for (let i = 0; i < h; i++) for (let k = 0; k < Math.abs(v); k++) v > 0 ? x++ : x--; return x; };
const before = (v, h) => { const w = after(v, h), hit = MA.range(-60, 60).filter(x => x + w === 0); assert.equal(hit.length, 1); return hit[0]; };
const place = (v, h) => h >= 0 ? after(v, h) : before(v, -h);
const strip = h => h.replace(/<br>/g, ' ').replace(/[${}]|<[^>]+>/g, '').replace(/\\times ?/g, '×').replace(/\\square/g, '□').replace(/\\/g, ''), N = v => v > 0 ? '+' + v : String(v), B = v => v ? `(${N(v)})` : '0';
const V = [-4, 4], T = MA.range(-3, 3), state = o => MA.fix(t, { ...MA.initState(t), ...o }), texts = s => { const g = MA.render(t, 0, s, 366, 366, 15); g.svg(); return g.labs.map(l => l.t); };

test('位置：歩いて数えた地点・さがした出発点と一致（全部の向きと時間）', () => { for (const v of V) for (const h of T) assert.ok(Object.is(m.pos(v, h), place(v, h)), `${v} ${h}`); assert.equal(m.pos(-4, -3), 12); assert.equal(m.pos(-4, 3), -12); });
test('時間の動き：もどらずに進み、1時間ごとに止まり、両端は段階の時間と一致。どの段階でも位置は 1時間に 4 km の直線の上', () => {
  for (const [a, b] of [[0, 1], [1, 3], [3, 0], [0, -1], [-1, -3], [-3, 2], [2, 2]]) { assert.equal(m.walk(a, b, 0), a); assert.equal(m.walk(a, b, 1), b); let p = a; for (const x of MA.range(0, 1, .01)) { const q = m.walk(a, b, x); assert.ok((q - p) * Math.sign(b - a) >= -1e-9 && q >= Math.min(a, b) - 1e-9 && q <= Math.max(a, b) + 1e-9); p = q; } for (let i = 1; i < Math.abs(b - a); i++) assert.ok(Math.abs(m.walk(a, b, i / Math.abs(b - a)) - (a + i * Math.sign(b - a))) < 1e-9); } });
test('段階：記録のある範囲は、いま見ている時間をふくみ、段階の動きの間はせまくならない', () => { let lo = 0, hi = 0; for (const st of MA.range(0, 6, .02)) { const n = Math.ceil(st - 1e-6), S = m.scene(st, m.STOP[n]); assert.ok(S.lo <= S.now && S.now <= S.hi && S.lo <= lo + 1e-9 && S.hi >= hi - 1e-9, String(st)); lo = S.lo; hi = S.hi; } assert.deepEqual([lo, hi], [-3, 3]); for (let n = 0; n < 7; n++) for (const h of T) { const S = m.scene(n, h); assert.equal(S.now, h); assert.ok(S.lo <= h && S.hi >= h); } });
test('段階とスライダーの組：次へ・前へ・もう一度・選択・アドレスの st だけ、のどれでも、その段階の時間になる。スライダーの値は保つ', () => {
  for (let n = 0; n < 7; n++) assert.equal(state({ st: n }).t, m.STOP[n]); const s = state({}), set = o => MA.fix(t, Object.assign(s, o));
  for (let n = 1; n < 7; n++) { set({ st: n - 1 + .01 }); assert.equal(s.t, m.STOP[n]); set({ st: n }); for (const h of T) { set({ t: h }); assert.equal(s.t, h); } } set({ st: 5 }); assert.equal(s.t, -3); set({ t: 1 }); const p = t.params.find(q => q.key === 'v'); set(MA.pick(t, s, p, 4).set); assert.deepEqual([s.st, s.v, s.t], [0, 4, 0]);
  const e = t.exercises.find(q => q.show).show; set({ ...MA.initState(t), ...e }); assert.deepEqual([s.v, s.st, s.t], [e.v, e.st, e.t]); });
test('図と表示の数が、歩いて数えた値と一致。1時間前の答えは、段階4より前に出ない', () => { for (const v of V) {
  for (const n of [1, 2, 3, 4, 5, 6]) for (const h of T) { if (n === 3 && !h) continue; const s = state({ v, st: n, t: h, n }), L = texts(s), a = N(place(v, h)); assert.ok(L.includes(B(v)) && L.includes(B(h)) && L.filter(x => x === a).length >= (h ? 2 : 1), `${v} ${n} ${h} ${L}`);
    const r = strip(t.readout(s)[0][1]); assert.equal(r, h ? `O から${place(v, h) > 0 ? '東' : '西'}へ ${Math.abs(place(v, h))} km` : 'O'); if (n === 6) { const on = t.cases(s).groups[0].items.filter(x => x.on); assert.equal(on.length, 1); assert.ok(strip(on[0].then).startsWith(h ? place(v, h) > 0 ? '正' : '負' : '0')); } }
  for (const h of T) assert.ok(texts(state({ v, st: 6, t: h, n: 6 })).filter(x => x === N(place(v, -3))).length >= 1);
  for (const st of MA.range(0, 3, .05)) assert.ok(!texts(state({ v, st })).includes(N(before(v, 1))), `答えが早い ${v} ${st}`); assert.ok(texts(state({ v, st: 3 })).filter(x => x === '？').length === 2); } });
test('段階の説明の数：きまりの増え方', () => { for (const v of V) { const L = t.params[0].steps({ v }).map(strip), up = place(v, -2) - place(v, -1); assert.ok(L[6].includes(`位置は 4 ${up > 0 ? 'ふえる' : 'へる'}`)); assert.ok(L[4].includes(`O から${before(v, 1) > 0 ? '東' : '西'}へ 4 km`)); assert.ok(L[1].endsWith(`${N(after(v, 1))}。`)); } });
test('全部の向き・時間・段階の途中で図がかける', () => { for (const v of V) for (const st of MA.range(0, 6, .05)) for (const h of T) for (const f of [undefined, -3, 3]) for (const [w, H, fs] of [[366, 366, 15], [860, 490, 22], [1200, 620, 24]]) assert.doesNotMatch(MA.render(t, 0, { ...state({ v, st }), t: h, f }, w, H, fs).svg(), /NaN|undefined|Infinity|null/); });

/** 式の中の積を、歩いて数えた値とくらべる */
const ans = i => strip(t.exercises[i].a), prods = z => [...z.matchAll(/\(([+-]\d+)\)×(?:\(([+-]\d+)\)|(0))=([+-]?\d+)/g)].map(r => [+r[1], +(r[2] ?? r[3]), +r[4]]), ok = z => { const P = prods(z); assert.ok(P.length, z); P.forEach(([a, b, c]) => assert.equal(c, place(a, b), `${a}×${b}`)); return P; };
test('要点の式', () => { assert.equal(t.points.flatMap(x => ok(strip(x))).length, 5); });
test('練習1', () => { assert.deepEqual(ok(ans(0)).map(p => p[2]), [18, -20, -14, 0]); const Q = [...strip(t.exercises[0].q).matchAll(/\(([+-]\d+)\)×(?:\(([+-]\d+)\)|(0))/g)].map(r => [+r[1], +(r[2] ?? r[3])]); assert.deepEqual(Q, ok(ans(0)).map(p => p.slice(0, 2))); });
test('練習2', () => { let h = before(-2, 5); assert.equal(h, 10); for (let i = 0; i < 5; i++) h -= 2; assert.equal(h, 0); assert.deepEqual(ok(ans(1)), [[-2, -5, 10]]); });
test('練習3', () => { assert.deepEqual([...MA.range(-9, 9).filter(h => place(-4, h) === 8)], [-2]); ok(ans(2)); assert.ok(ans(2).includes('2 時間前')); });
test('練習4', () => { ok(strip(t.exercises[3].q)); let y = 0; y += 3; y += 3; assert.equal(y, place(-3, -2)); assert.equal(ok(ans(3)).at(-1)[2], y); });
test('練習5', () => { const a = before(-5, 2), b = before(3, 2); let d = 0; for (let x = b; x < a; x++) d++; assert.deepEqual([a, b, d], [10, -6, 16]); assert.deepEqual(ok(ans(4)).map(p => p[2]), [a, b]); assert.ok(ans(4).includes('東へ 16 km')); });
