import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-moving-point');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法1：角から角へ、1秒に v 進む点を、時刻の表から直線でつないで求める。route は通る頂点 */
const walk = (route, v, x) => { let d = v * x; for (let i = 0; i + 1 < route.length; i++) { const [a, b] = [route[i], route[i + 1]], l = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); if (d <= l + 1e-12) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return route.at(-1); };
/** 別の方法2：面積は、頂点の座標だけから（底辺・高さを使わない） */
const area = ps => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
const rect = (ab, bc) => ({ A: [0, ab], B: [0, 0], C: [bc, 0], D: [bc, ab] });
const Q = rect(4, 6), ROUTE = { ab: [Q.B, Q.C, Q.D, Q.A], ad: [Q.B, Q.C, Q.D] }, TRI = { ab: p => [Q.A, Q.B, p], ad: p => [Q.A, p, Q.D] }, LEN = { ab: 16, ad: 10 };
const ev = (T, x) => Function('x', 'return ' + T.replace(/\\times/g, '*').replace(/\\dfrac12/g, '(1/2)').replace(/(\d)x/g, '$1*x'))(x);

for (const k of ['ab', 'ad']) test(`点の位置と面積が、頂点の座標から求めた値と一致 ${k}（全目盛りと角）`, () => {
  for (const x of MA.range(0, LEN[k], .1)) { const r = m.at(k, x), p = walk(ROUTE[k], 1, x); near(r.p[0], p[0], 1e-9, `位置 x=${x}`); near(r.p[1], p[1], 1e-9, `位置 x=${x}`); near(r.y, area(TRI[k](p)), 1e-9, `面積 x=${x}`); near(area(r.tri), r.y, 1e-9, '図の三角形');
    near(Math.hypot(r.p[0] - r.foot[0], r.p[1] - r.foot[1]), r.h, 1e-9, '高さの線の長さ'); const b = k === 'ab' ? [Q.B, Q.A] : [Q.A, Q.D]; near((b[1][0] - b[0][0]) * (r.p[0] - r.foot[0]) + (b[1][1] - b[0][1]) * (r.p[1] - r.foot[1]), 0, 1e-9, '底辺と垂直'); near((b[1][0] - b[0][0]) * (r.foot[1] - b[0][1]) - (b[1][1] - b[0][1]) * (r.foot[0] - b[0][0]), 0, 1e-9, '足は底辺の上'); }
});
test('画面の式（段階・場合・図の高さ）と変域が、座標から求めた面積と一致。辺ごとにちょうど1つ', () => {
  const ps = t.params.find(p => p.type === 'step');
  for (const k of ['ab', 'ad']) { const L = ps.steps({ k }), S = MA.fix(t, { ...MA.initState(t), k, st: L.length - 1 }), key = k === 'ab' ? 'x' : 'z', C = x => t.cases({ ...S, [key]: x }).groups[0].items, f = x => area(TRI[k](walk(ROUTE[k], 1, x))); assert.equal(L.length, k === 'ab' ? 7 : 6);
    C(1).forEach((c, i) => { const [, lo, hi] = /\$(\d+)\\leqq x\\leqq(\d+)\$/.exec(c.when), y = /y=(.*)\$/.exec(c.then)[1], [, a, b] = /y=(\\dfrac12.*?)=([^$=]*)\$/.exec(L[3 + i]); assert.equal(b, y); assert.ok(L[3 + i].startsWith(c.when.split(' ')[0]));
      for (const x of MA.range(+lo, +hi, .1)) { near(ev(y, x), f(x), 1e-9, `${y} x=${x}`); near(ev(a, x), f(x), 1e-9, `${a} x=${x}`); if (x > +lo) assert.equal(C(x).findIndex(z => z.on), i, `現在地 x=${x}`); } });
    for (const x of MA.range(0, LEN[k], .1)) { const o = t.readout({ ...S, [key]: x }), h = /^\$(?:(.*)=)?([\d.]+)\$/.exec(o[0][1]); if (h[1]) near(ev(h[1], x), +h[2], 1e-9, '高さの式'); near(ev(/^\$(.*)=/.exec(o[1][1])[1], x), f(x), 1e-9, '結果の欄の式'); near(+/=([\d.]+)\$/.exec(o[1][1])[1], f(x), 1e-9, '結果の欄の値'); } }
});
test('折れる点：面積のふえ方が変わる x を細かい差から探すと、ちょうど角の x', () => { for (const [k, want] of [['ab', [6, 10]], ['ad', [6]]]) { const f = x => m.at(k, x).y, h = .1, got = MA.range(h, LEN[k] - h, h).filter(x => Math.abs(f(x + h) - 2 * f(x) + f(x - h)) > 1e-6); assert.deepEqual([...got], want); } });
test('通り道をのばす途中：長さは変わらず、始めは長方形の辺、終わりは横軸の上', () => {
  const ds = MA.range(0, 16, .5), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const [a1, a2] of [[0, 0], [.3, 0], [.7, 0], [1, 0], [1, .4], [1, .8], [1, 1]]) { const u = m.unroll(a1, a2); for (const [lo, hi] of [[0, 6], [6, 10], [10, 16]]) for (const a of ds) for (const b of ds) if (a >= lo && b <= hi && a < b) near(D(u.at(a), u.at(b)), b - a, 1e-9, '辺の長さ'); for (const d of ds) { if (!a1 && !a2) near(D(u.at(d), walk(ROUTE.ab, 1, d)), 0, 1e-9, '始め'); if (a1 + a2 === 2) near(D(u.at(d), [d, 0]), 0, 1e-9, '終わり'); } }
});
test('段階とスライダーは同じ x を動かす：動きの終わりで止まる所に合い、止まったあとはスライダーが効き、段階を変えるとまた合う', () => {
  for (const k of ['ab', 'ad']) { const key = k === 'ab' ? 'x' : 'z', s = MA.fix(t, { ...MA.initState(t), k }), set = o => MA.fix(t, Object.assign(s, o)), S = m.K[k].stop, n = S.length;
    assert.equal(s[key], S[0]); set({ [key]: 5 }); assert.equal(s[key], 5, 'スライダー');
    for (let i = 1; i < n; i++) { set({ st: i - 1 }); let prev = null; for (let u = .02; u < 1; u += .02) { set({ st: i - 1 + u }); if (prev !== null && !(i === 3 && u < .2)) assert.ok(s[key] >= prev - 1e-9, `前へ進むだけ ${k} ${i}`); prev = s[key]; } set({ st: i }); near(s[key], S[i], 1e-9, '止まる所'); near(prev, S[i], .05, '止まる前と続いている'); set({ [key]: 2 }); assert.equal(s[key], 2); set({ st: i, [key]: 3 }); assert.equal(s[key], 3); set({ st: i - 1 }); near(s[key], S[i - 1], 1e-9, '前へ'); set({ st: i }); near(s[key], S[i], 1e-9, '動きなしで次へ'); }
    set(MA.pick(t, s, t.params[0], k === 'ab' ? 'ad' : 'ab').set); assert.equal(s.st, 0); }
  const w = MA.fix(t, { ...MA.initState(t) }); MA.fix(t, Object.assign(w, { st: 5, x: 11 })); assert.equal(w.x, 11, '段階と x をいっしょに決めたときは、その x');
  const o = MA.fix(t, { ...MA.initState(t), st: '4', x: '9.3' }); assert.equal(o.x, 9.3, 'アドレスで開いた値は残す');
});
test('図の点を引っぱる：通り道のいちばん近い所へ動く', () => { for (const k of ['ab', 'ad']) for (const x of MA.range(0, LEN[k], .5)) for (const d of [-1, 0, 1]) { const w = Math.min(LEN[k], Math.max(0, x + d)), p = walk(ROUTE[k], 1, w); near(m.pull(k, p[0], p[1], x), w, 1e-9, `${x}→${w}`); } });
test('答えを先に出さない：式は、その辺の段階まで図・場合に出ない', () => { for (const k of ['ab', 'ad']) { const s = MA.fix(t, { ...MA.initState(t), k }), n = m.K[k].stop.length; for (let st = 0; st < n; st++) { const v = MA.fix(t, { ...s, st, at: undefined }), c = t.cases(v).groups.flatMap(g => [...g.items]).filter(i => /y=/.test(i.then)).length; assert.equal(c, Math.min(Math.max(0, st - 2), n - 4)); if (st > 1) { const L = MA.render(t, 1, v, 366, 234, 15); L.svg(); assert.equal(L.labs.filter(l => /^y=/.test(l.t)).length, c); } } } });

const scan = (f, v, L, h = .01) => MA.range(0, L, h).filter(x => Math.abs(f(x) - v) < 1e-9);
const tri = (q, route, v, pick) => x => area(pick(q, walk(route, v, x)));
const sq = rect(6, 6), f1 = tri(sq, [sq.B, sq.C, sq.D, sq.A], 1, (q, p) => [q.A, q.B, p]);
test('練習1 正方形の式', () => { for (const x of MA.range(0, 18, .1)) near(x <= 6 ? 3 * x : x <= 12 ? 18 : -3 * x + 54, f1(x), 1e-9, x); });
test('練習2 面積が12になる時刻は4秒後と14秒後だけ', () => assert.deepEqual([...scan(f1, 12, 18)], [4, 14]));
test('練習3 毎秒2cm', () => { const q = rect(6, 8), f = tri(q, [q.A, q.B, q.C, q.D], 2, (q, p) => [q.A, p, q.D]); for (const x of MA.range(0, 10, .05)) near(x <= 3 ? 8 * x : x <= 7 ? 24 : -8 * x + 80, f(x), 1e-9, x); for (const [x, c] of [[3, 'B'], [7, 'C'], [10, 'D']]) assert.deepEqual([...walk([q.A, q.B, q.C, q.D], 2, x)], q[c]); });
test('練習4 グラフから辺の長さ：条件に合う長方形は1つだけ', () => { const pts = [[0, 0], [5, 15], [11, 15], [16, 0]], g = x => { for (let i = 0; i < 3; i++) { const [a, b] = [pts[i], pts[i + 1]]; if (x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } }, ok = []; for (let ab = .5; ab <= 15; ab += .5) for (let bc = .5; bc <= 15; bc += .5) { if (ab + 2 * bc !== 16) continue; const q = rect(ab, bc), f = tri(q, [q.B, q.C, q.D, q.A], 1, (q, p) => [q.A, q.B, p]); if (MA.range(0, 16, .5).every(x => Math.abs(f(x) - g(x)) < 1e-9)) ok.push([ab, bc]); } assert.deepEqual(ok, [[6, 5]]); });
test('練習5 D をふくむ方が18になるのは9.5秒後だけ', () => { const q = rect(6, 8), f = x => { const p = walk([q.B, q.C, q.D], 1, x); return area(x <= 8 ? [q.A, p, q.C, q.D] : [q.A, p, q.D]); }; assert.deepEqual([...scan(f, 18, 14)], [9.5]); for (const x of MA.range(0, 14, .1)) near(x <= 8 ? 48 - 3 * x : 56 - 4 * x, f(x), 1e-9, x); });
