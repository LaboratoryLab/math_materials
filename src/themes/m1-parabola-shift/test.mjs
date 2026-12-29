import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-parabola-shift');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const AS = [-2, -1, -.5, .5, 1, 2], R = MA.range(-3, 3, .5), U = MA.range(-1.5, 1.5, .5);
const PR = MA.range(-4, 4, .5);
/** 3点の値から係数を決める（展開を使わない） */
const fit = f => { const [l, o, r] = [f(-1), f(0), f(1)]; return [(l + r) / 2 - o, (r - l) / 2, o]; };
/** 三分探索で頂点を探す（平方完成を使わない） */
const top = (f, s) => { let l = -20, h = 20; for (let i = 0; i < 200; i++) { const a = l + (h - l) / 3, b = h - (h - l) / 3; s * f(a) < s * f(b) ? h = b : l = a; } return [(l + h) / 2, f((l + h) / 2)]; };
test('もとの点を実際に移した点が、頂点の形・展開した式の両方にのる（全目盛り）', () => {
  for (const a of AS) for (const p of PR) for (const q of R) { const [A, B, C] = m.expand(a, p, q);
    for (const u of [...U, m.pick(a), -2, 2]) { const { from, to } = m.move(a, p, q, u); near(from[1], a * u * u, 'もとの点'); near(to[0] - from[0], p, '横のずれ'); near(to[1] - from[1], q, '縦のずれ'); near(m.value(a, p, q, to[0]), to[1], '頂点の形'); near(A * to[0] ** 2 + B * to[0] + C, to[1], '展開'); } }
});
test('展開の係数が3点の値から決めた係数と一致し、探索した頂点が p, q に戻る', () => {
  for (const a of AS) for (const p of PR) for (const q of R) { const e = m.expand(a, p, q); fit(x => m.value(a, p, q, x)).forEach((v, i) => near(e[i], v, '係数')); const [x, y] = top(x => e[0] * x * x + e[1] * x + e[2], Math.sign(a)); near(x, p, 'p', 1e-5); near(y, q, 'q', 1e-8); }
});
test('練習1', () => [-2, 0, 1, 3].forEach(u => { const X = u - 3, Y = 2 * u * u + 1; near(2 * (X + 3) ** 2 + 1, Y, '頂点の形'); near(2 * X * X + 12 * X + 19, Y, '展開'); }));
test('練習2', () => { const f = x => -2 * (x + 1) ** 2 + 3; [-2, 0, 1, 3].forEach(u => near(f(u - 1), -2 * u * u + 3, '移した点')); near(top(f, -1)[0], -1, '頂点', 1e-5); near(f(0), 1, '交点'); });
test('練習3', () => [-2, 0, 1, 4].forEach(x => near((x - 3) ** 2 + 2 * (x - 3) + 5, x * x - 4 * x + 1 + 7, '移した点')));
test('練習4', () => { [-2, 0, 1, 4].forEach(u => near((u + 1) ** 2 - 4, u * u + 2 * u - 3, '移した点')); });
test('練習5', () => { assert.deepEqual([...MA.range(-10, 10, .5)].filter(k => Math.abs((1 - k) ** 2 + 2 * k - 5) < 1e-9), [-2, 2]); });
test('段階：P→Q→P の道すじ。Q をもどした点は (x-p, y-q) で、もとの曲線の上（全目盛り）', () => {
  for (const a of AS) for (const p of PR) for (const q of R) for (const u of [m.pick(a), -1.2, 0]) {
    const { P, Q, go, back } = m.trip(a, p, q, u), e = m.along(Q, back, P, 1), [A, B, D] = m.expand(a, p, q);
    near(P[1], a * u * u, 'P はもとの曲線の上'); near(A * Q[0] ** 2 + B * Q[0] + D, Q[1], 'Q は展開した式の上'); near(e[0], Q[0] - p, 'もどした x'); near(e[1], Q[1] - q, 'もどした y');
    near(go[1], P[1], '先に横'); near(go[0], Q[0], '次に縦'); near(back[1], Q[1], '先に横にもどす');
    const h = m.along(P, go, Q, .25); near(h[0], P[0] + p / 2, '横の途中'); near(h[1], P[1], '高さは同じ'); const k = m.along(P, go, Q, .75); near(k[1], P[1] + q / 2, '縦の途中');
  }
});
test('段階：P は左側（a>0 なら第2象限）から出て右へ動き続け、P も Q も枠の外まで出る。出発点の Q は枠の中', () => {
  for (const a of AS) { const u = m.pick(a); assert.ok(u < 0); near(m.run(a, 0), u, '出発点'); let x = -9; for (let i = 0; i <= 100; i++) { const v = m.run(a, i / 100); assert.ok(v > x); x = v; } assert.ok(Math.abs(a) * x * x - 3 > 9.8, '枠の外');
    for (const p of PR) for (const q of R) { const T = m.trip(a, p, q, u); assert.ok(Math.abs(T.Q[0]) < 6.4 && Math.abs(T.Q[1]) < 8.6, `枠の中 ${a} ${p} ${q}`); } }
});
test('段階×文字の全部で図がかける。式と頂点は、理由を見た段階から出る', () => {
  for (const a of AS) for (const p of PR) for (const q of R) for (const st of [0, .5, 1, 1.25, 1.75, 2, 2.4, 2.6, 3, 3.5, 4, 4.5, 5]) {
    const s = MA.fix(t, { ...MA.initState(t), a, st, p, q }), h = MA.render(t, 0, s, 366, 366, 15).svg(); assert.doesNotMatch(h, /NaN|undefined/, JSON.stringify(s)); assert.equal(h.includes('頂点'), st > 4); assert.equal(t.readout(s).length, st < 4 ? 0 : st < 5 ? 1 : 3);
  }
});
