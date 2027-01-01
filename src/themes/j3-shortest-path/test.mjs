import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-shortest-path'), PI = Math.PI;
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i])), sub = (p, q) => p.map((v, i) => v - q[i]);
const U = MA.range(0, 1, .05), KS = ['bc', 'bf'], R = [2, 3, 4], init = MA.initState(t), st = o => MA.fix(t, { ...init, ...o });
/** 曲線の長さ（細かい折れ線で測る） */
const curve = (f, n = 4000) => { let L = 0, p = f(0); for (let i = 1; i <= n; i++) { const q = f(i / n); L += dist(p, q); p = q; } return L; };
/** 関数の最小の位置を、刻みを細かくしながら総当たりで探す */
const argmin = (f, a, b) => { for (let j = 0; j < 12; j++) { const d = (b - a) / 40; let k = a; for (let i = 0; i <= 40; i++) if (f(a + d * i) < f(k)) k = a + d * i; [a, b] = [Math.max(a, k - d), Math.min(b, k + d)]; } return (a + b) / 2; };
/** TeX の a\sqrt{n} を数にする */
const val = s => { const q = s.match(/^(\d*)(?:\\sqrt\{(\d+)\})?$/); return (q[1] ? +q[1] : 1) * (q[2] ? Math.sqrt(+q[2]) : 1); };

test('見取図：辺の長さと直角が、直方体のとおり（画面の座標で測る）', () => {
  const V = m.V, E = { AB: 2, CD: 2, EF: 2, BC: 6, FG: 6, AD: 6, EH: 6, AE: 4, BF: 4, CG: 4, DH: 4 }; for (const e in E) near(dist(V[e[0]], V[e[1]]), E[e], 1e-9, e);
  near(dist(V.A, V.G), Math.sqrt(4 + 36 + 16), 1e-9, '対角線'); near(dist(V.A, V.C), Math.sqrt(40), 1e-9, 'AC'); near(dist(V.B, V.G), Math.sqrt(52), 1e-9, 'BG');
  for (const k in V) if (k !== 'B') assert.ok(V[k][2] < 0, `B がいちばん手前 ${k}`);
});
test('開くとき：始めは見取図の面と重なり、途中も面の形は変わらず、いつも表が見え、終わりは平らな展開図', () => {
  const V = m.V, Q = { bc: { A: [0, 2], D: [6, 2], B: [0, 0], C: [6, 0], F: [0, -4], G: [6, -4] }, bf: { A: [-2, 0], E: [-2, -4], B: [0, 0], F: [0, -4], C: [6, 0], G: [6, -4] } }, side = { bc: ['ABCD', 'BCGF'], bf: ['ABFE', 'BCGF'] };
  for (const k of KS) for (const u of U) {
    const f = m.fold(k, u); for (const n in Q[k]) { const p = f(...Q[k][n]); if (u === 0) near(dist(p, V[n]), 0, 1e-9, `始め ${k} ${n}`); if (u === 1) near(dist(p, [...Q[k][n], 0]), 0, 1e-9, `終わり ${k} ${n}`); }
    for (const s of side[k]) for (const a of s) for (const b of s) near(dist(f(...Q[k][a]), f(...Q[k][b])), dist(V[a], V[b]), 1e-9, `形 ${k} ${u} ${a}${b}`);
    for (const s of side[k]) { const [a, b, c] = [...s].map(n => f(...Q[k][n])), n = m.cross(sub(b, a), sub(c, b)); assert.ok(Math.abs(n[2]) > .5, `面がつぶれない ${k} ${u}`); }
    f.out.forEach(n => assert.ok(n[2] > .2, `表が見える ${k} ${u} ${n[2]}`));
    for (const v of MA.range(0, k === 'bc' ? 6 : 4, .5)) { const r = m.rope(k, v); near(dist(f(...r.A), f(...r.P)) + dist(f(...r.P), f(...r.G)), dist(V.A, k === 'bc' ? m.at(v, 0, 0) : m.at(0, 0, -v)) + dist(k === 'bc' ? m.at(v, 0, 0) : m.at(0, 0, -v), V.G), 1e-9, 'ひもの長さ'); }
  }
  for (const u of U) { const f = m.lid(u); near(dist(f(0, 2), f(6, 0)), Math.sqrt(40), 1e-9, '上の面の形'); } near(dist(m.lid(0)(6, 2), V.D), 0, 1e-9, '上の面の始め'); near(dist(m.lid(1)(6, 2), [6, 2, 0]), 0, 1e-9, '上の面の終わり');
});
test('最短の位置：見取図の上の長さを総当たりでくらべた結果と一致。2乗は 72 と 80', () => {
  const V = m.V; for (const k of KS) { const f = v => { const P = k === 'bc' ? m.at(v, 0, 0) : m.at(0, 0, -v); return dist(V.A, P) + dist(P, V.G); }, v = argmin(f, 0, k === 'bc' ? 6 : 4); near(v, m.best[k], 1e-5, k); near(f(v) ** 2, m.sq[k], 1e-6, `${k} の2乗`); near(val(MA.sqrtTex(m.sq[k])), f(v), 1e-6, '根号'); assert.ok(Number.isInteger(m.best[k]), '目盛りに乗る'); }
  assert.deepEqual([m.sq.bc, m.sq.bf], [72, 80]);
});
test('円錐：開く途中も、母線・弧・ひもの長さは変わらない。始めは閉じた円錐、終わりは平らな展開図', () => {
  for (const r of R) for (const u of MA.range(0, 1, .1)) {
    const S = m.cone(r, u), at = `r=${r} u=${u}`; near(curve(x => S.side(2 * x - 1)), 2 * PI * r, 2e-5, `弧 ${at}`); for (const k of [-1, -.3, 0, .6, 1]) near(dist(S.side(k), [0, 0, 0]), 12, 1e-9, `母線 ${at}`);
    if (u === 0) { near(dist(S.side(1), S.side(-1)), 0, 1e-9, '切り口が重なる'); for (const k of [-1, -.4, .2, .9]) { near(dist(S.side(k), S.Hc), r, 1e-9, '底面の半径'); near(dist(S.side(k), S.disc(k)), 0, 1e-9, '底面のふち'); } }
    for (const v of [4, 7.5, 12]) { const q = m.loop(r, v), seg = (a, b) => curve(x => { const c = Math.min(1 - 1e-7, Math.max(1e-7, x)); return S.on(a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c); }); near(seg(q.A, q.P) + seg(q.P, q.G), m.len(q), 1e-3, `ひも ${at}`); }
    if (u === 1) for (const p of [[-3, -7], [0, -5], [2, -9]]) near(dist(S.on(...p), [...p, 0]), 0, 1e-9, '平ら');
  }
});
test('円錐：見える・かくれるの判定が、面の傾きを差から求めた結果と一致。見取図では A と B がほぼ両はしにある', () => {
  for (const r of R) for (const u of U) { const S = m.cone(r, u), h = 1e-5; for (const k of MA.range(-.95, .95, .1)) { const p = S.side(k, 8), n = m.cross(sub(S.side(k, 8 + h), p), sub(S.side(k + h, 8), p)), g = -n[2] * 1e9; if (Math.abs(S.out(k)) > .02) assert.equal(Math.sign(S.out(k)), Math.sign(g), `r=${r} u=${u} k=${k}`); } }
  for (const r of R) { const S = m.cone(r, 0), x = MA.range(-1, 1, .005).map(k => S.side(k)[0]); near(S.side(1)[0], Math.min(...x), .02, 'A'); near(S.side(0)[0], Math.max(...x), .02, 'B'); assert.ok(S.out(1) > 0, 'A は見える'); }
});
test('円錐：中心角と最短の長さ。円錐の上で測った長さを総当たりでくらべた結果と一致', () => {
  for (const r of R) {
    let a = 0; const S1 = m.cone(r, 1); for (let i = 0; i < 1000; i++) a += 2 * Math.asin(dist(S1.side(-1 + i / 500), S1.side(-1 + (i + 1) / 500)) / 24); near(a * 180 / PI, m.angle(r), 1e-6, '中心角');
    const S = m.cone(r, 0), q = m.loop(r, 7), half = v => curve(x => { const c = Math.min(1 - 1e-7, x + 1e-7); return S.on(q.A[0] * (1 - c), q.A[1] * (1 - c) - v * c); }, 400), v = argmin(half, 2, 12); near(v, m.mid(r), .02, '位置'); near(2 * half(v), val(m.ANS[r]), 2e-3, '長さ'); near(val(m.MID[r]), m.mid(r), 1e-9, 'OQ');
    const best = MA.range(4, 12, .5).filter(x => m.snap(r, x) !== x || Math.abs(x - m.mid(r)) < 1e-9); assert.equal(best.length, 1, '一直線とみなす目盛りは1つだけ');
  }
});
test('下にならべる動き：長さを変えずに、平行移動と回転だけで運ぶ', () => { for (const u of U) for (const [p, q] of [[[10, 200], [90, 120]], [[40, 30], [20, 300]]]) { const l = dist(p, q), v = m.carry([p, q], [[5, 9], [5 + l, 9]], u); near(dist(...v), l, 1e-9, '長さ'); if (u === 0) near(dist(v[0], p), 0, 1e-9, '始め'); if (u === 1) near(dist(v[1], [5 + l, 9]), 0, 1e-9, '終わり'); } });
test('見取図・展開図・下の長さが、どの画面の大きさでも枠の中で、展開図と下の長さは重ならない', () => {
  for (const [w, h, f] of [[366, 457, 15], [340, 425, 15], [900, 490, 24], [980, 430, 22], [700, 520, 20], [300, 190, 15]]) for (const [k, r] of [['bc', 0], ['bf', 0], ['cone', 2], ['cone', 3], ['cone', 4]]) {
    const L = m.layout(k, r, w, h, f), at = `${w}x${h} ${k} ${r}`, box = (b, u, q) => [b[0] + u * q[0], b[0] + u * q[1], b[1] + u * q[2], b[1] + u * q[3]]; assert.ok(L.u > 0 && L.u <= L.u0 + 1e-9, at);
    for (const [b, u, q] of [[L.S0, L.u0, L.sk], [L.S, L.u, L.sk], [L.N, L.u, L.net]]) { const [a, c, d, e] = box(b, u, q); assert.ok(a > f * .9 && c < w - f * .9 && d > f && e < h - f, `${at} ${[a, c, d, e]}`); }
    assert.ok(box(L.N, L.u, L.net)[2] > L.y1 + f * 1.2, `${at} 下の長さの文字`); assert.ok(L.y2 > f * .5 && L.bx > f * .5 && L.bx + L.u * L.bar < w - f * .5, at);
    const V = k === 'cone' ? [4, 12].map(v => m.len(m.loop(r, v))) : MA.range(0, k === 'bc' ? 6 : 4, .5).map(v => m.len(m.rope(k, v))); assert.ok(Math.max(...V) <= L.bar + 1e-9, `${at} いちばん長いひも`);
  }
});
test('点を図の上で動かすと、スライダーの値と一致する', () => {
  for (const o of [{}, { st: 3 }, { k: 'bf' }, { k: 'bf', st: 2 }, { k: 'cone', t: 7 }, { k: 'cone', st: 4, r: 4, t: 11 }]) { const s = st(o), g = MA.render(t, 0, s, 366, 457, 15), h = t.plots[0].handles(s, g)[0], key = { bc: 'p', bf: 'q', cone: 't' }[s.k]; near(h.move(h.x, h.y, s)[key], s[key], 1e-6, JSON.stringify(o)); }
  assert.equal(t.plots[0].handles(st({ k: 'bf', st: 6 }), { w: 366, h: 457, fs: 15 }).length, 0);
});
test('「線分の上に動かす」段階では、値が一直線の位置へ進み、終わったあとは自由に動かせる。説明は位置に合う', () => {
  const sp = t.params.find(p => p.type === 'step');
  for (const [o, n, key, v] of [[{}, 4, 'p', 2], [{ k: 'bf' }, 4, 'q', 1], [{ k: 'cone', r: 3 }, 5, 't', 8.5], [{ k: 'cone', r: 2 }, 5, 't', 10.5], [{ k: 'cone', r: 4, t: 11 }, 5, 't', 6]]) {
    let s = st({ ...o, st: n - 1 }); s = MA.fix(t, { ...s, ...sp.enter(n, s), st: n - .5 }); assert.equal(s[key], v); s = MA.fix(t, { ...s, st: n }); assert.equal(s[key], v, '終わりも一直線'); assert.match(sp.steps(s)[n], /一直線/); const w = MA.fix(t, { ...s, [key]: v + 1 }); assert.equal(w[key], v + 1); assert.match(sp.steps(w)[n], /上にない/);
  }
});
test('段階の説明と表の数値', () => {
  const sp = t.params.find(p => p.type === 'step'); for (const r of R) { const s = st({ k: 'cone', r, st: 6 }), a = Math.round(2 * PI * r / (24 * PI) * 360); assert.ok(sp.steps(s)[2].includes(`=${a}$`)); assert.ok(t.table(s, () => true).rows[0][1].includes(`=${a}$`)); near(val(t.table(s, () => true).rows[1][1].value.match(/^\$(.*)\$/)[1]), 2 * 12 * Math.sin(r * PI / 12), 1e-9, `弦 ${r}`); }
  assert.equal(t.table(st({ st: 4 }), () => false), null, '途中では答えを出さない'); const b = t.table(st({ k: 'bf', st: 6 }), () => true); assert.ok(b.rows[0][1].value.includes('4\\sqrt{5}') && b.rows[1][1].value.includes('6\\sqrt{2}')); assert.equal(t.table(st({ k: 'bf', st: 6 }), () => false).note, '');
});
/** 立体の上の点を通る折れ線の、最短の長さを総当たりで */
const via = (A, G, P, b) => { const f = x => dist(A, P(x)) + dist(P(x), G), x = argmin(f, 0, b); return [f(x), x]; };
const abc = (a, b, c) => ({ A: [0, a, 0], G: [b, 0, -c], BC: x => [x, 0, 0], BF: x => [0, 0, -x], CD: x => [b, x, 0] });
/** 円錐の側面を細い三角形に分けて平らにならべ、2点の間を測る */
const roll = (r, l, t0, t1) => { const N = 20000, h = 2 * Math.asin(Math.sin(PI / N) * r / l) * N; return dist([t0, 0], [t1 * Math.cos(h), t1 * Math.sin(h)]); };
test('練習1 15 cm', () => { const q = abc(4, 12, 5); near(via(q.A, q.G, q.BC, 12)[0], 15, 1e-9, '長さ'); });
test('練習2 8√2 cm', () => near(roll(2, 8, 8, 8), 8 * Math.SQRT2, 1e-5, '長さ'));
test('練習3 BP=6、5√5 cm', () => { const q = abc(3, 10, 2), [l, x] = via(q.A, q.G, q.BC, 10); near(l, 5 * Math.sqrt(5), 1e-9, '長さ'); near(x, 6, 1e-5, 'BP'); });
test('練習4 13 cm', () => near(roll(3, 12, 12, 5), 13, 1e-5, '長さ'));
test('練習5 √74 cm（6つの辺の横切り方を全部しらべる）', () => {
  const q = abc(5, 4, 3), EF = x => [0, x, -3], ways = [[q.BC, 4], [q.BF, 3], [q.CD, 5], [EF, 5], [x => [4, 5, -x], 3], [x => [x, 5, -3], 4]].map(([P, b]) => via(q.A, q.G, P, b)[0] ** 2);
  near(Math.min(...ways), 74, 1e-6, '最小'); for (const w of ways) assert.ok([74, 80, 90].some(v => Math.abs(v - w) < 1e-6), `${w}`); near(ways[0], 80, 1e-6, 'BC'); near(ways[1], 90, 1e-6, 'BF'); near(ways[2], 74, 1e-6, 'CD');
});
