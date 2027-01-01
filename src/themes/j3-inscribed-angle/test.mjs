import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t: T, MA } = load('j3-inscribed-angle');
const near = (a, b, e = 1e-7, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), RAD = Math.PI / 180;
const crs = (p, q, v) => (p[0] - v[0]) * (q[1] - v[1]) - (p[1] - v[1]) * (q[0] - v[0]);
/** 角 p-v-q を、3辺の長さだけから求める（math.js は向きの差で求めている） */
const deg = (p, v, q) => { const a = dist(v, p), b = dist(v, q), c = dist(p, q); return Math.acos(MA.clamp((a * a + b * b - c * c) / (2 * a * b), -1, 1)) / RAD; };
const P = k => T.params.find(p => p.key === k), vals = k => MA.range(P(k).min, P(k).max, P(k).step), O = [0, 0], U = (a, r = 1) => [Math.cos(a * RAD) * r, Math.sin(a * RAD) * r];
/** 交点 pq と uv */
const meet = (p, q, u, v) => { const d = m.sub(q, p), e = m.sub(v, u), w = m.sub(u, p), z = d[0] * e[1] - d[1] * e[0], t = (w[0] * e[1] - w[1] * e[0]) / z; return m.lerp(p, q, t); };
const all = f => { for (const c of [...new Set([...vals('c'), ...vals('e')])]) for (const d of vals('p')) f(m.make(c, d), c, `c=${c} d=${d}`); };

test('円周角は中心角の半分：座標の長さから測る。P はいつも弧 AB の上になく、A, B から 20° 以上はなれる', () => all((r, c, at) => {
  for (const p of [r.A, r.B, r.P, r.C]) near(dist(p, O), 1, 1e-12, at); near(deg(r.A, O, r.B), c, 1e-5, at); near(deg(r.A, r.P, r.B), c / 2, 1e-5, at); near(r.atP.w, c / 2, 1e-7, at); near(r.atO.w, c, 1e-9, at);
  assert.ok(crs(r.B, r.P, r.A) > 0, at); assert.ok(deg(r.P, O, r.A) >= 20 - 1e-6 && deg(r.P, O, r.B) >= 20 - 1e-6, at); near(dist(r.P, r.C), 2, 1e-12, at);
}));
test('2つの二等辺三角形：底角が等しく、外角は底角の2倍。たし算・ひき算で元の角になる', () => all((r, c, at) => {
  const [a, b] = [r.a, r.b]; for (const h of [a, b]) { if (h.a < 1e-6) continue; near(deg(O, r.P, h.Z), h.a, 1e-4, at); near(deg(O, h.Z, r.P), h.a, 1e-4, at); near(deg(h.Z, O, r.C), 2 * h.a, 1e-4, at); }
  const inside = crs(r.C, r.A, r.P) * crs(r.C, r.B, r.P), k = Math.abs(inside) < 1e-9 ? 'on' : inside < 0 ? 'in' : 'out'; assert.equal(r.kind, k, at); // O が角の内側 ⇔ A, B が直径の両側
  const big = Math.max(a.a, b.a), small = Math.min(a.a, b.a), sg = k === 'out' ? -1 : 1; near(big + sg * small, c / 2, 1e-7, at); near(2 * big + sg * 2 * small, c, 1e-7, at); if (k === 'on') near(small, 0, 1e-9, at);
}));
/** 角の印の2つの辺の向き */
const sides = z => [z.a0, z.a0 + z.w].map(a => U(a)), same = (v, p, d, at) => { const u = m.sub(p, v), l = Math.hypot(...u); near(u[0] / l, d[0], 1e-7, at); near(u[1] / l, d[1], 1e-7, at); }, pair = (z, v, ps, at) => { near(dist(z.v, v), 0, 1e-9, at); const s = sides(z), ok = o => ps.every((p, i) => { const u = m.sub(p, v), l = Math.hypot(...u); return dist([u[0] / l, u[1] / l], s[o[i]]) < 1e-6; }); assert.ok(ok([0, 1]) || ok([1, 0]), at); };
test('角の印は、ほんとうの辺の上にある。底角を平行移動・180°の回転で O に運ぶと、外角にぴったりはまる', () => all((r, c, at) => {
  pair(r.atP, r.P, [r.A, r.B], at); pair(r.atO, O, [r.A, r.B], at);
  for (const h of [r.a, r.b]) { if (h.a < 1e-6) continue; pair(h.atP, r.P, [O, h.Z], at); pair(h.atZ, h.Z, [O, r.P], at); pair(h.all, O, [r.C, h.Z], at);
    for (const [z, turn, to] of [[h.atP, 0, h.one], [h.atZ, 180, h.two]]) { const e = m.carry(z, O, turn, 1); near(dist(e.v, O), 0, 1e-12, at); near(e.w, to.w, 1e-9, at); near(Math.cos((e.a0 - to.a0) * RAD), 1, 1e-12, at); for (const u of [.2, .5, .8]) near(m.carry(z, O, turn, u).w, z.w, 1e-12, at); }
    near(h.one.w + h.two.w, h.all.w, 1e-9, at); }
}));
test('段階の P の位置：1・2 は PB が中心を通る、3・4 は内側、5・6 は外側で PC が水平。最初と最後はスライダーの位置', () => { for (const c of vals('c')) for (const p of vals('p')) { const k = st => m.make(c, m.place(c, p, st)), at = `c=${c} p=${p}`; for (const st of [1, 2]) { near(crs(k(st).P, k(st).B, O), 0, 1e-9, at); assert.equal(k(st).kind, 'on', at); } for (const st of [3, 4]) { assert.equal(k(st).kind, 'in', at); assert.ok(Math.min(k(st).a.a, k(st).b.a) > 12, at); } for (const st of [5, 6]) { assert.equal(k(st).kind, 'out', at); near(k(st).P[1], 0, 1e-9, at); near(k(st).b.a, 45 - c / 4, 1e-9, at); } near(m.place(c, p, 0), p); near(m.place(c, p, 7), p); } });
test('切りはなし：平行移動だけで、2つの半円は重ならず、枠に入る', () => { for (const c of vals('c')) for (const st of [3, 5]) { const r = m.make(c, m.place(c, 0, st)), s = m.apart(r, st), n = m.unit(r.tC + 90), h = (z, v) => MA.range(0, 180, 5).map(a => m.add(m.unit(r.tC + z.s * a), v)), a = h(r.a, s.va), b = h(r.b, s.vb), q = L => L.map(p => p[0] * n[0] + p[1] * n[1]), [x, y] = [q(a), q(b)]; near(s.u, 1); near(Math.max(Math.min(...x) - Math.max(...y), Math.min(...y) - Math.max(...x)), m.GAP, 1e-9, `${c} ${st}`); for (const p of [...a, ...b]) assert.ok(Math.abs(p[1]) <= 1 + m.GAP / 2 + 1e-9 && Math.abs(p[0]) <= 1 + m.GAP / 2 + 1e-9, `${c} ${st} ${p}`); } for (const st of [0, 1, 2, 4, 6, 7]) near(m.apart(m.make(100, 0), st).u, 0); });
test('角の印の半径：P の印と A, B の印が重ならない', () => all((r, c, at) => { for (const z of [r.A, r.B]) assert.ok(2 * m.radius(r) <= dist(r.P, z) + 1e-9, at); }));

const inv = f => { for (const k of vals('k')) for (const d of vals('f')) f(m.inverse(k, d), k, `k=${k} f=${d}`); };
test('逆：内側なら大きい、円周上なら等しい、外側なら小さい。差はちょうど ∠PBR', () => inv((r, k, at) => {
  const o = dist(r.P, O), side = Math.abs(o - 1) < 1e-9 ? 'on' : o < 1 ? 'in' : 'out', a = deg(r.A, r.P, r.B), q = deg(r.A, r.Q, r.B), b = side === 'on' ? 0 : deg(r.P, r.B, r.R); assert.equal(r.side, side, at);
  near(q, m.AC / 2, 1e-5, at); near(deg(r.A, r.R, r.B), q, 1e-5, at); near(a, r.atP.w, 1e-5, at); near(b, r.atB.w, 1e-5, at); near(a, side === 'in' ? q + b : q - b, 1e-4, at); assert.ok(side === 'in' ? a > q + .5 : side === 'out' ? a < q - .5 : Math.abs(a - q) < 1e-6, at);
  for (const z of [r.P, r.R]) assert.ok(crs(r.B, z, r.A) * crs(r.B, r.Q, r.A) > 0, at); near(crs(r.A, r.P, r.R), 0, 1e-12, at);
}));
test('逆：2つの内角を運ぶと、外角にすきまなくはまる', () => inv((r, k, at) => { if (r.side === 'on') return; const V = r.side === 'in' ? r.P : r.R, W = r.side === 'in' ? r.atR : r.atP, E = r.side === 'in' ? r.atP : r.atR, x = m.carry(W, V, 0, 1), y = m.carry(r.atB, V, 180, 1), ab = (p, q) => Math.abs(m.wrap(p - q)) < 1e-6; near(x.w + y.w, E.w, 1e-7, at); assert.ok(ab(x.a0, E.a0) && ab(x.a0 + x.w, y.a0) && ab(y.a0 + y.w, E.a0 + E.w) || ab(y.a0, E.a0) && ab(y.a0 + y.w, x.a0) && ab(x.a0 + x.w, E.a0 + E.w), at); }));
test('逆の段階：1・2 は内側、3 は外側', () => { for (const k of vals('k')) { for (const st of [1, 2]) near(m.placeK(k, st), m.K1); near(m.placeK(k, 3), m.K2); near(m.placeK(k, 0), k); near(m.placeK(k, 4), k); } assert.ok(m.K1 < 1 && m.K2 > 1); });
/* スライダーが段階で出入りするので、共通の検査が通らない組を、ここで全部かく */
test('どの問い・段階・スライダーの組でも図と表示がかけて、文字が枠の中で重ならない', () => {
  const run = (s, still) => { const st = MA.fix(T, { ...MA.initState(T), ...s }), at = JSON.stringify(s); for (const [w, h, fs] of [[366, 351, 15], [900, 490, 22]]) { const g = MA.render(T, 0, st, w, h, fs), v = g.svg(); assert.doesNotMatch(v, /NaN|undefined|Infinity/, at);
    if (still) { g.labs.forEach((l, i) => { assert.ok(l.x >= 1.9 && l.y >= 0 && l.x + l.w <= w - 1.9 && l.y + l.h <= h, `${at} ${l.t} が枠の外`); for (const o of g.labs.slice(i + 1)) assert.ok(Math.min(l.x + l.w, o.x + o.w) - Math.max(l.x, o.x) < 2 || Math.min(l.y + l.h, o.y + o.h) - Math.max(l.y, o.y) < 4, `${at} ${l.t} と ${o.t} が重なる ${w}`); }); } }
    assert.doesNotMatch(MA.panel(T, st, true) + MA.stepsOf(T.params[1], st).map(MA.html).join(''), /NaN|undefined|katex-error/, at); };
  for (const c of vals('c')) { for (const st of MA.range(0, 7, .25)) run({ w: 'why', st, c }, st % 1 === 0); for (const p of vals('p')) for (const st of [0, 7]) run({ w: 'why', st, c, p }, true); }
  for (const e of vals('e')) for (const p of vals('p')) for (const st of [0, .5, 1, 1.5, 2]) run({ w: 'same', st, e, p }, st % 1 === 0);
  for (const f of vals('f')) { for (const st of MA.range(0, 4, .25)) run({ w: 'inv', st, f }, st % 1 === 0); for (const k of vals('k')) for (const st of [0, 4]) run({ w: 'inv', st, f, k }, true); }
});
test('P を直接動かしても、その位置に対応する値になる', () => { const h = s => { const st = MA.fix(T, { ...MA.initState(T), ...s }), q = T.plots[0].handles(st)[0]; return MA.fix(T, { ...st, ...q.move(q.x, q.y) }); }; for (const p of vals('p')) { assert.equal(h({ w: 'why', p }).p, p); } for (const k of vals('k')) for (const f of vals('f')) { const s = h({ w: 'inv', k, f }); assert.equal(s.f, f); near(s.k, k); } });
test('測った値：∠APB は中心角の半分', () => { for (const c of vals('c')) assert.match(T.table({ ...MA.initState(T), c }).rows[0][1].value, new RegExp(`^\\$${c / 2}\\^`)); });

/* ---------- 練習問題：条件どおりの図を座標でつくって測る ---------- */
test('練習1 110°：角 OPA=24°、OPB=31° となる A, B を円周上にさがす', () => { const p = U(90), find = (a, s) => { let lo = 1, hi = 179; for (let i = 0; i < 60; i++) { const k = (lo + hi) / 2; deg(O, p, U(90 + s * k)) > a ? lo = k : hi = k; } return U(90 + s * lo); }, A = find(24, 1), B = find(31, -1); near(deg(O, p, A), 24, 1e-5); near(deg(O, p, B), 31, 1e-5); near(360 - 2 * 180 + deg(A, O, U(270)) + deg(B, O, U(270)), 110, 1e-4); near(deg(A, O, B), 110, 1e-4); });
test('練習2 53°：直径 AB と、角 PAB=37° の半直線が円と交わる点', () => { const A = [-1, 0], B = [1, 0], d = U(37), k = 2 * d[0], p = [A[0] + k * d[0], k * d[1]]; near(dist(p, O), 1); near(deg(p, A, B), 37, 1e-5); near(deg(p, B, A), 53, 1e-5); });
test('練習3 63°：弧の大きさを決めて4点をとり、交点で測る', () => { for (const bc of [84]) for (const ab of [60, 80, 100]) { const ad = 126, a = U(0), b = U(ab), c = U(ab + bc), d = U(360 - ad), e = meet(a, c, b, d); near(deg(b, a, c), 42, 1e-5); near(deg(a, e, d), 105, 1e-4); near(deg(a, c, d), 63, 1e-5); } });
test('練習4 85°：条件を満たす四角形をつくって測る（D の向きを変えても同じ）', () => { const B = [0, 0], A = [1, 0], far = U(180 - 52, 9), s = U(95); let C = null, lo = .01, hi = 20; for (let i = 0; i < 80; i++) { const k = (lo + hi) / 2; deg(A, U(95, k), B) > 33 ? lo = k : hi = k; } C = U(95, lo); near(deg(B, A, C), 52, 1e-4); near(deg(A, C, B), 33, 1e-4); for (const a of [20, 35, 50]) { lo = .01; hi = 20; const ray = U(a); for (let i = 0; i < 80; i++) { const k = (lo + hi) / 2, D = [ray[0] * k, ray[1] * k]; deg(B, D, C) > 52 ? lo = k : hi = k; } const D = [ray[0] * lo, ray[1] * lo]; near(deg(B, D, C), 52, 1e-4); near(deg(A, D, C), 85, 1e-3); } });
test('練習5 4点は同じ円周上、角 DME=40°：三角形の形を変えても同じ', () => { for (const b of [45, 55, 75]) { const B = [0, 0], C = [4, 0], A = meet(B, U(b), C, [4 + Math.cos((180 - 110 + b) * RAD), Math.sin((180 - 110 + b) * RAD)]); near(deg(B, A, C), 70, 1e-5); const foot = (p, q, r) => { const d = m.sub(r, q), k = ((p[0] - q[0]) * d[0] + (p[1] - q[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return m.lerp(q, r, k); }, D = foot(B, A, C), E = foot(C, A, B), M = [2, 0]; for (const q of [D, E]) near(dist(q, M), 2); near(deg(D, M, E), 40, 1e-5); near(deg(D, B, E), 20, 1e-5); } });
