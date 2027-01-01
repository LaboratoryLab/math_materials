import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-parallelogram'), D = Math.PI / 180;
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), sub = (p, q) => [p[0] - q[0], p[1] - q[1]], dot = (p, q) => p[0] * q[0] + p[1] * q[1], cross = (p, q) => p[0] * q[1] - p[1] * q[0], dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i])), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const S = o => MA.fix(t, { ...MA.initState(t), ...o }), P = k => t.params.find(p => p.key === k), vals = k => MA.range(P(k).min, P(k).max, P(k).step), steps = P('st').steps;
/** 角の大きさ。余弦定理ではなく、外積と内積の向きから */
const angle = (v, p, q) => Math.abs(Math.atan2(cross(sub(p, v), sub(q, v)), dot(sub(p, v), sub(q, v)))) / D;
/** 種類を、対角線の条件だけで決める（math.js の kind は辺と角だけで決めるので、別の方法になる） */
const byDiag = ([a, b, c, d]) => { if (dist(mid(a, c), mid(b, d)) > 1e-9) return 'other'; const e = Math.abs(dist(a, c) - dist(b, d)) < 1e-9, p = Math.abs(dot(sub(c, a), sub(d, b))) < 1e-9; return e && p ? 'square' : e ? 'rect' : p ? 'rhomb' : 'para'; };
/** 2直線 AC, BD の交点（連立方程式） */
const meet = ([a, b, c, d]) => { const u = sub(c, a), v = sub(d, b), k = cross(sub(b, a), v) / cross(u, v); return [a[0] + u[0] * k, a[1] + u[1] * k]; };
const ALL = [...vals('x').map(x => S({ m: 'eq', x })), ...vals('b').map(b => S({ m: 'perp', b })), ...vals('b').flatMap(b => vals('y').map(y => S({ m: 'both', b, y }))), ...['perp', 'eq'].flatMap(c => vals('p').flatMap(p => vals('q').map(q => S({ m: 'judge', c, p, q }))))];

test('どの目盛りでも、対角線の長さ・交わる角・交点が、動かす値のとおり', () => {
  for (const s of ALL) { const { V, O } = m.make(s), at = JSON.stringify(s), o = meet(V); near(dist(o, O), 0, at); near(dist(V[0], V[2]), 8, 'AC');
    const len = { eq: 8, perp: s.b, both: s.b, judge: s.c === 'eq' ? 8 : 6 }[s.m], x = { eq: s.x, perp: 90, both: s.y, judge: s.c === 'eq' ? 80 : 90 }[s.m]; near(dist(V[1], V[3]), len, 'BD'); near(angle(O, V[0], V[1]), x, 'x', 1e-7);
    const turn = V.map((p, i) => cross(sub(V[(i + 1) % 4], p), sub(V[(i + 2) % 4], V[(i + 1) % 4]))); assert.ok(turn.every(v => v > .5), `へこまない・左回り ${at}`);
    if (s.m !== 'judge') near(dist(mid(V[0], V[2]), mid(V[1], V[3])), 0, '中点で交わる'); if (s.m === 'eq' || s.m === 'both') { near(V[1][1], V[2][1], 'BC は水平'); assert.ok(V[0][1] > V[1][1] && V[2][0] > V[1][0]); } }
});
test('四角形の種類：辺と角で決めたものと、対角線の条件で決めたものが一致する。長方形などになる値は 8 と 90° だけ', () => {
  const n = {}; for (const s of ALL) { const { V } = m.make(s), k = m.kind(V); assert.equal(k, byDiag(V), JSON.stringify(s)); n[s.m + k] = (n[s.m + k] || 0) + 1;
    if (s.m === 'eq') assert.ok(['rect', 'square'].includes(k)); if (s.m === 'perp') assert.ok(['rhomb', 'square'].includes(k)); if (s.m === 'both') { assert.equal(k, s.b === 8 ? s.y === 90 ? 'square' : 'rect' : s.y === 90 ? 'rhomb' : 'para'); assert.equal(t.cases(s).groups[0].items.findIndex(x => x.on), ['para', 'rect', 'rhomb', 'square'].indexOf(k)); }
    if (s.m === 'judge') assert.equal(k, s.p || s.q ? 'other' : s.c === 'eq' ? 'rect' : 'rhomb'); }
  assert.equal(n.bothsquare, 1); assert.equal(n.judgerhomb, 1); assert.equal(n.judgerect, 1);
});
test('長さが等しい：○と× は図の角と一致し、4つの角はどれも ○＋×。集めると重ならずに 360°', () => {
  for (const x of vals('x')) { const { V, O } = m.make(S({ m: 'eq', x })), { o, k } = m.base(x); let sum = 0;
    for (const i of [0, 1, 2, 3]) { const a = V[i], n = V[(i + 1) % 4], p = V[(i + 3) % 4], w = [angle(a, n, O), angle(a, O, p)]; near(w[i % 2 ? 1 : 0], o, '○', 1e-7); near(w[i % 2 ? 0 : 1], k, '×', 1e-7); sum += angle(a, n, p);
      const q = V[(i + 2) % 4]; near(cross(sub(p, a), sub(q, n)), 0, '平行な辺なので、平行移動するととなりの角とぴったりつながる', 1e-7); }
    near(sum, 360, '和', 1e-7); near(o + k, 90, '○＋×'); const r = t.readout(S({ m: 'eq', x, st: 6 })); assert.equal(r[0][1], `$${o}^\\circ$`); assert.equal(r[2][1], '$90^\\circ$'); }
});
test('向かいの三角形は、O のまわりに 180° 回すとぴったり重なる', () => { for (const s of ALL.filter(s => s.m !== 'judge')) { const { V } = m.make(s); [0, 1].forEach(i => near(dist(m.rot(V[i], 180), V[i + 2]), 0, '半回転')); } });
test('垂直：BD で折ると A は C に重なる。折る途中で辺の長さも折り目からの距離も変わらない', () => {
  for (const b of vals('b')) { const [A, B, C, E] = m.make(S({ m: 'perp', b })).V; near(dist(m.fold(A, 180), [...C, 0]), 0, '重なる');
    for (const w of MA.range(0, 180, 5)) { const a = m.fold(A, w); near(dist(a, [...B, 0]), dist(C, B), 'AB=CB'); near(dist(a, [...E, 0]), dist(C, E), 'AD=CD'); near(Math.hypot(a[1], a[2]), 4, '距離'); assert.ok(a[2] >= -1e-9); } }
  const c = m.cam(0); near(dist(c.to([1.3, -2.1]), [1.3, -2.1]), 0, '真上から見ると図のまま');
  let v = MA.range(0, 180, 2).map(w => m.front(w, m.cam(1).eye)); assert.ok(v[0] && !v.at(-1)); assert.equal(v.filter((x, i) => i && x !== v[i - 1]).length, 1);
  for (const w of MA.range(0, 180, 2)) { const q = [[-3, 0], [3, 0], [0, 4]].map(p => m.cam(1).to(m.fold(p, w))), ar = cross(sub(q[1], q[0]), sub(q[2], q[0])); if (Math.abs(ar) > .5) assert.equal(m.front(w, m.cam(1).eye), ar > 0, `表裏 ${w}`); }
});
test('反例：等しい辺の印は、実際に長さが等しい辺だけにつく。短い方の名前が説明文と合う', () => {
  for (const s of ALL.filter(s => s.m === 'judge')) { const { V, O } = m.make(s), k = m.marks(V), L = m.sides(V); for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) assert.equal(k[i] > 0 && k[i] === k[j], Math.abs(L[i] - L[j]) < 1e-9);
    const d = V.map(p => dist(p, O)), x = steps({ ...s, st: 3 })[3], N = ['OA', 'OB', 'OC', 'OD']; if (s.p || s.q) { const [a, b] = s.p ? [0, 2] : [1, 3], sh = d[a] < d[b] ? a : b, lo = a + b - sh; assert.ok(x.includes(`短い $\\mathrm{${N[sh]}}$`) && x.includes(`$\\mathrm{${N[lo]}}$ の途中`), x); } else assert.ok(!x.includes('短い')); }
  const k = (c, p, q) => { const { V } = m.make(S({ m: 'judge', c, p, q })); return m.marks(V); }; assert.deepEqual([...k('perp', 1, 0)], [1, 2, 2, 1]); // たこの形
  const { V } = m.make(S({ m: 'judge', c: 'eq', p: 1, q: -1 })); near(cross(sub(V[3], V[0]), sub(V[2], V[1])), 0, '等しい→ AD と BC が平行な台形'); assert.ok(Math.abs(cross(sub(V[1], V[0]), sub(V[2], V[3]))) > 1);
});
test('図の点も、回す線分のはしも、枠の中。点を直接動かすと、その値になる', () => {
  for (const [w, h] of [[366, 329], [900, 490]]) for (const s of ALL) { const v = t.plots[0].view(s, w, h), g = new MA.Plot(w, h, { ...v, fs: 15 }), { V, O } = m.make(s), ok = (p, e) => { const x = g.X(p[0]), y = g.Y(p[1]); assert.ok(x > e && x < w - e && y > e && y < h - e, `${w} ${JSON.stringify(s)} ${x} ${y}`); }; V.forEach(p => ok(p, 14));
    if (s.m === 'eq' || s.m === 'perp') for (let a = 0; a <= 180; a += 10) [0, 1].forEach(i => ok(m.rot(V[i], a), 8)); }
  for (const s of ALL.filter(s => s.m === 'judge')) { const q = { ...s, st: 3 }, [d] = t.plots[0].handles(q), n = d.move(d.x, d.y); near(n.p, s.p, 'p', 1e-9); near(n.q, s.q, 'q', 1e-9); }
});

/* 練習：条件に合う図を座標で作って、角や長さをはかる */
test('練習1 (1) ひし形 (2) 長方形 (3) ひし形 (4) 正方形', () => {
  const par = (a, b, w) => [[0, 0], [a, 0], [a + b * Math.cos(w * D), b * Math.sin(w * D)], [b * Math.cos(w * D), b * Math.sin(w * D)]], c = [{}, {}, {}, {}], deg = MA.range(30, 150, 15);
  for (const a of [3, 4, 5]) for (const b of [3, 4, 5]) for (const w of deg) { const V = par(a, b, w), k = m.kind(V), pe = Math.abs(dot(sub(V[2], V[0]), sub(V[3], V[1]))) < 1e-9, eq = Math.abs(dist(V[0], V[2]) - dist(V[1], V[3])) < 1e-9; [pe, w === 90, a === b, pe && eq].forEach((ok, i) => { if (ok) c[i][k] = 1; }); }
  assert.deepEqual(c.map(x => Object.keys(x).sort().join()), ['rhomb,square', 'rect,square', 'rhomb,square', 'square']);
});
test('練習2 58° と 32°', () => { const h = Math.tan(32 * D), V = [[-1, h], [-1, -h], [1, -h], [1, h]]; near(angle([0, 0], V[0], V[1]), 64, '条件', 1e-7); near(angle(V[0], [0, 0], V[1]), 58, 'OAB', 1e-7); near(angle(V[1], [0, 0], V[2]), 32, 'OBC', 1e-7); });
test('練習3 62° と 124°', () => { const h = Math.tan(28 * D), V = [[0, h], [-1, 0], [0, -h], [1, 0]]; assert.equal(m.kind(V), 'rhomb'); near(angle(V[1], [0, 0], V[0]), 28, '条件', 1e-7); near(angle(V[0], [0, 0], V[1]), 62, 'OAB', 1e-7); near(angle(V[2], V[1], V[3]), 124, 'BCD', 1e-7); });
test('練習4 (1) 正しい (2) たこの形が反例', () => { for (const x of MA.range(20, 160, 10)) assert.ok(['rect', 'square'].includes(m.kind(m.para(8, x)))); const V = [[0, 2], [-4, 0], [0, -6], [4, 0]]; near(dist(V[0], V[2]), dist(V[1], V[3]), '長さ'); near(dot(sub(V[0], V[2]), sub(V[1], V[3])), 0, '垂直'); assert.equal(m.kind(V), 'other'); });
test('練習5 AM=DM となる平行四辺形は長方形だけ', () => { for (const a of [4, 7]) for (const h of [2, 5]) for (const e of MA.range(-3, 3, .5)) { const V = [[e, h], [0, 0], [a, 0], [a + e, h]], M = [a / 2, 0]; assert.equal(Math.abs(dist(V[0], M) - dist(V[3], M)) < 1e-9, e === 0); assert.equal(['rect', 'square'].includes(m.kind(V)), e === 0); } });
