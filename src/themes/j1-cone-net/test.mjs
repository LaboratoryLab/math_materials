import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-cone-net'), PI = Math.PI;
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i])), sub = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0);
const R = MA.range(1, 5, .5), U = MA.range(0, 1, .1), LAND = [false, true];
/** 折れ線の長さ */
const len = (f, a, b, n) => { let L = 0, p = f(a); for (let i = 1; i <= n; i++) { const q = f(a + (b - a) * i / n); L += dist(p, q); p = q; } return L; };
test('開く途中も、赤いふちの長さは底面の円周と同じ、母線は 6 cm（細かい折れ線で測る。半径は全目盛り）', () => {
  for (const d of LAND) for (const r of R) for (const u of U) {
    const S = m.shape(r, 1, u, d), at = `r=${r} u=${u}`;
    near(len(k => S.side(k), -1, 1, 4000), 2 * PI * r, 2e-5, `弧 ${at}`); near(len(k => S.disc(k), -1, 1, 4000), 2 * PI * r, 2e-5, `底面の円周 ${at}`);
    for (const k of MA.range(-1, 1, .25)) { near(dist(S.side(k), [0, 0, 0]), 6, 1e-9, `母線 ${at}`); near(len(x => S.side(k, 6 * x), 0, 1, 7), 6, 1e-9, `まっすぐ ${at}`); }
  }
});
test('のび縮みなし：展開図の上にかいた線分は、開く途中のどの形の上でも長さが同じ', () => {
  const P = [[-.9, 1.2, .3, 5.8], [-.2, 6, .7, 2.5], [.1, 3, .95, 6], [-1, 4, -.4, .8]]; let n = 0;
  for (const r of [1, 2, 3, 4.5]) for (const [k0, t0, k1, t1] of P) {
    const h = PI * r / 6, a = [t0 * Math.cos(k0 * h), t0 * Math.sin(k0 * h)], b = [t1 * Math.cos(k1 * h), t1 * Math.sin(k1 * h)]; if (Math.max(Math.abs(k0), Math.abs(k1)) * h > 3 || Math.abs(k1 - k0) * h > 3) continue;
    for (const u of U) { const S = m.shape(r, 1, u, false), f = x => { const q = [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x]; return S.side(Math.atan2(q[1], q[0]) / h, Math.hypot(...q)); }; near(len(f, 0, 1, 6000), dist(a, b), 2e-4, `r=${r} u=${u}`); n++; }
  }
  assert.ok(n > 100);
});
test('始めの形：底面が半径 r の円の円錐。切り口は重なり、ふちと底面の円周も重なる', () => {
  for (const d of LAND) for (const r of R) {
    const S = m.shape(r, 0, 0, d); near(dist(S.side(-1), S.side(1)), 0, 1e-9, '切り口'); near(dot(S.H, S.H), 36 - r * r, 1e-9, '高さの2乗');
    for (const k of MA.range(-1, 1, .1)) { near(dist(S.side(k), S.disc(k)), 0, 1e-9, 'ふち'); near(dist(S.side(k), S.H), r, 1e-9, '半径'); near(dot(sub(S.side(k), S.H), S.H), 0, 1e-9, '軸に垂直'); }
    assert.ok(S.side(1)[2] > S.B[2], '切る母線は手前'); assert.ok(S.out(1) > 0, '切る母線が見えている');
  }
});
test('終わりの形：正面から見た平らな展開図。中心角は、角を少しずつ測った和と一致', () => {
  for (const d of LAND) for (const r of R) {
    const S = m.shape(r, 1, 1, d); for (const k of MA.range(-1, 1, .05)) { near(S.side(k)[2], 0, 1e-9, '平ら'); near(S.disc(k)[2], 0, 1e-9, '底面も平ら'); }
    let a = 0; for (let i = 0; i < 1000; i++) { const p = S.side(-1 + i / 500), q = S.side(-1 + (i + 1) / 500); a += 2 * Math.asin(dist(p, q) / 12); }
    near(a * 180 / PI, m.angle(r), 1e-6, '中心角');
    near(dist(S.H, [0, 0, 0]), 6 + r, 1e-9, '底面の円は弧に外から接する'); near(dist(S.side(0), S.disc(0)), 0, 1e-9, '接点'); near(dist(S.side(0), d ? [6, 0, 0] : [0, -6, 0]), 0, 1e-9, 'のばす向き'); near(S.side(1)[d ? 0 : 1], S.side(-1)[d ? 0 : 1], 1e-9, '左右対称');
  }
});
test('底面は形を変えずに、点 B でつながったまま動く', () => {
  for (const d of LAND) for (const r of [1, 3, 5]) for (const u of U) for (const l of u ? [1] : U) {
    const S = m.shape(r, l, u, d), q = MA.range(-1, 1, .25).map(k => S.disc(k)), n = m.cross(sub(q[2], S.H), sub(q[4], S.H)); near(dist(S.side(0), S.disc(0)), 0, 1e-9, 'B');
    q.forEach(p => { near(dist(p, S.H), r, 1e-9, '円'); near(dot(sub(p, S.H), n), 0, 1e-8, '同じ平面'); });
  }
});
/** 別の方法：側面を細い三角形に分け、見る人へ向かう直線と交わる所の奥行きを求める */
const tri = S => MA.range(0, 239).map(i => [[0, 0, 0], S.side(-1 + i / 120), S.side(-1 + (i + 1) / 120)]);
const hit = (p, [a, b, c]) => { const D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(D) < 1e-9) return null; const u = ((p[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (p[1] - a[1])) / D, v = ((b[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (b[1] - a[1])) / D; return u < 0 || v < 0 || u + v > 1 ? null : a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]); };
test('線のかくれ方と重なりの順：三角形に分けて奥行きを比べた結果と一致（底面は側面のうしろ、外側は内側の手前）', () => {
  let hid = 0, vis = 0, over = 0;
  for (const d of LAND) for (const r of [1, 2, 3.5, 5]) for (const u of U) for (const l of u ? [1] : [0, .3, .6, 1]) {
    const S = m.shape(r, l, u, d), T = tri(S), fc = m.faces(S), outer = fc.filter(x => x.out).map(x => [[0, 0, 0], ...m.rim(S, x.from, x.to)]), at = `r=${r} u=${u} l=${l} ${d}`;
    near(fc[0].from, -1, 1e-9, at); near(fc[fc.length - 1].to, 1, 1e-9, at);
    for (let i = 0; i < 60; i++) {
      const k = -1 + (i + .37) / 30, p = S.side(k), z = Math.max(-1e9, ...T.map(x => hit(p, x)).filter(v => v !== null)), edge = Math.min(99, ...outer.flatMap(q => q.map(w => Math.hypot(w[0] - p[0], w[1] - p[1])))); if (edge < .15) continue;
      const h = z > p[2] + .05, q = S.out(k) < 0 && outer.some(w => m.inside(p, w)); assert.equal(q, h, `ふち k=${k} ${at}`); if (h) hid++; else vis++;
    }
    for (let i = 0; i < 40; i++) { const w = (i * .37) % 1, p = S.disc(-1 + i / 20).map((v, j) => S.H[j] + (v - S.H[j]) * w); for (const x of T) { const z = hit(p, x); if (z !== null) { over++; assert.ok(z > p[2] - .03, `底面が側面より手前 ${at} ${z - p[2]}`); } } }
  }
  assert.ok(hid > 300 && vis > 1000 && over > 300, `${hid} ${vis} ${over}`);
});
test('動いている途中も、図は枠の中', () => {
  for (const [w, h] of [[366, 439], [900, 490], [700, 520]]) for (const r of R) for (const st of MA.range(0, 5, .05)) {
    const v = t.plots[0].view({ st, r }, w, h), g = new MA.Plot(w, h, { ...v, fs: 15 }), S = m.shape(r, MA.prog(st, 1, .25, 1), MA.prog(st, 2, .12, 1), w > h * 1.25);
    for (const q of MA.range(-1, 1, .1)) for (const p of [S.side(q), S.disc(q)]) assert.ok(p[0] > g.x0 - .06 && p[0] < g.x1 + .06 && p[1] > g.y0 - .06 && p[1] < g.y1 + .06, `${w} r=${r} st=${st}`);
  }
});
test('6等分：赤い部分の合計は r 個分、全部で 6 個分。弧の割合と中心角の割合が同じ', () => {
  for (const r of R) { const P = m.parts(r), sum = q => q.reduce((a, p) => a + (p.to - p.from) * 2 * PI, 0), L = sum(P), red = sum(P.filter(p => p.red)); near(L, 12 * PI, 1e-9, '円周'); near(red, 2 * PI * r, 1e-9, '弧'); near(red / L * 360, m.angle(r), 1e-9, '中心角'); P.forEach(p => assert.ok([1, .5].includes(p.to - p.from))); }
});
test('段階の説明と表の数値が、円周の比から求めた値と一致', () => {
  const f = t.params.find(p => p.type === 'step').steps;
  for (const r of R) {
    const s = { ...MA.initState(t), st: 5, r }, L = f(s), c = `${2 * r}\\pi`; for (const i of [1, 2, 4]) assert.ok(L[i].includes(`$${c}$`) || L[i].includes(`=${c}$`), `${r} ${L[i]}`);
    assert.ok(L[5].includes(`\\dfrac{${r}}{6}`)); assert.equal(t.table(s).rows[2][1].value, `$${Math.round(2 * PI * r / (12 * PI) * 360)}$（度）`); assert.equal(t.table({ ...s, st: 4 }), null, '途中では答えを出さない');
  }
});
/** 円錐を細い二等辺三角形の集まりとみて測った側面積と、その頂角の和 */
const N = 20000, area = (r, l) => { const c = 2 * r * Math.sin(PI / N), h = Math.sqrt(l * l - c * c / 4); return N * c * h / 2; }, net = (r, l) => 2 * Math.asin(Math.sin(PI / N) * r / l) * N * 180 / PI;
const find = (a, b, f) => [...MA.range(a, b, .5).filter(x => Math.abs(f(x)) < 1e-3)];
test('練習1 弧 6π、中心角 135°', () => { near(net(3, 8), 135, 1e-4, '角'); near(135 / 360 * 2 * PI * 8, 6 * PI, 1e-9, '弧'); });
test('練習2 側面積 40π', () => { near(area(4, 10), 40 * PI, 1e-3, '側面積'); });
test('練習3 底面の半径 4', () => { assert.deepEqual(find(.5, 8.5, x => net(x, 9) - 160), [4]); });
test('練習4 表面積 75π', () => { assert.deepEqual(find(.5, 9.5, x => net(x, 10) - 180), [5]); near(area(5, 10) + PI * 25, 75 * PI, 1e-3, '表面積'); });
test('練習5 母線 12、表面積 45π', () => { assert.deepEqual(find(3.5, 30, x => net(3, x) * 4 - 360), [12]); near(area(3, 12) + 9 * PI, 45 * PI, 1e-3, '表面積'); });
