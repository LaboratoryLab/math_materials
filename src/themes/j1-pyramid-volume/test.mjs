import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-pyramid-volume'), I = [0, 1, 2], TH = MA.range(-144, 216, 10);
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), sub = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0), dist = (p, q) => Math.hypot(...sub(p, q)), det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
/** 点の座標だけから求める：四角錐を、底面の対角線で2つの三角錐に分けた体積 */
const vol = V => (Math.abs(det(sub(V[1], V[0]), sub(V[2], V[0]), sub(V[3], V[0]))) + Math.abs(det(sub(V[1], V[0]), sub(V[3], V[0]), sub(V[4], V[0])))) / 6;
/** 立方体の中の点が、どの四角錐に入るか（定義から：O から見て、いちばん遠い面が底面） */
const owner = ([x, y, z]) => { const d = [3 - z, y + 3, x + 3], k = Math.max(...d); return d.indexOf(k); };
/** 四角錐の中か（O から点へのばした直線が底面の正方形の中を通り、底面より手前か） */
const inside = (V, p) => { const d = sub(p, V[0]), a = sub(V[2], V[1]), b = sub(V[4], V[1]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], k = dot(n, sub(V[1], V[0])) / dot(n, d); if (k < 1) return false; const q = sub(V[0].map((v, i) => v + d[i] * k), V[1]), x = dot(q, a) / 36, y = dot(q, b) / 36; return x > 0 && x < 1 && y > 0 && y < 1; };

test('分け方：立方体の中の小さな立方体を全部調べると、どれもちょうど1つの四角錐に入り、3つの体積はどれも 1/3（72）', () => {
  const n = 41, c = [0, 0, 0], V = I.map(i => m.pyr(i)); let tie = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { const p = [i, j, k].map(v => -3 + 6 * (v + .5) / n), d = [3 - p[2], p[1] + 3, p[0] + 3].sort((a, b) => b - a); if (d[0] - d[1] < 1e-9) { tie++; continue; } const w = I.filter(q => inside(V[q], p)); assert.deepEqual(w, [owner(p)], `${p}`); c[w[0]]++; }
  assert.equal(c[0], c[1]); assert.equal(c[1], c[2]); near(c[0] * 216 / (n ** 3 - tie), 72, .01, '体積');
  for (const i of I) { near(vol(V[i]), 72, 1e-9, '座標から'); near(dist(V[i][0], [-3, -3, 3]), 0, 1e-9, '頂点は共通の O'); near(dist(V[i][0], V[i][1]), 6, 1e-9, '高さ'); for (const j of [2, 4]) near(dot(sub(V[i][0], V[i][1]), sub(V[i][j], V[i][1])), 0, 1e-9, '高さは底面に垂直'); assert.ok([1, 2, 3, 4].every(j => Math.abs(V[i][j][[2, 1, 0][i]] - [-3, 3, 3][i]) < 1e-9), '底面は、下・おく・右の面'); }
});
test('動き：形を変えず、裏返さずに回り（向きの符号が同じ）、3つの頂点がぴったり一致する', () => {
  for (const i of I) { const A = m.pyr(i), s0 = Math.sign(det(sub(A[1], A[0]), sub(A[2], A[0]), sub(A[3], A[0])));
    for (const [a, b] of [...MA.range(0, 1, .05).map(v => [v, 0]), ...MA.range(0, 1, .05).map(v => [1, v])]) { const V = m.pyr(i, a, b); for (let j = 0; j < 5; j++) for (let k = 0; k < j; k++) near(dist(V[j], V[k]), dist(A[j], A[k]), 1e-9, `長さ ${i}`); near(det(sub(V[1], V[0]), sub(V[2], V[0]), sub(V[3], V[0])), s0 * 216, 1e-6, '裏返っていない'); }
    assert.ok(m.pyr(i, 1, 0).slice(1).every(p => Math.abs(p[2] + 3) < 1e-9), 'たおすと底面が下'); m.pyr(i, 1, 1).forEach((p, j) => near(dist(p, m.P0[j]), 0, 1e-9, `重なる ${i} ${j}`)); near(vol(m.pyr(i, .4, 0)), 72, 1e-9, '途中の体積'); }
});
test('面の向き：法線はどれも立体の外を向く', () => { for (const [V, FS] of [...I.map(i => [m.pyr(i), m.FACES]), [m.plate(3, 6), m.BF], [m.slab(4, 9, .5), m.BF]]) { const c = V.reduce((s, p) => s.map((v, i) => v + p[i] / V.length), [0, 0, 0]); for (const f of FS) { const n = m.normal(V, f); assert.ok(dot(n, sub(V[f[0]], c)) > .1); for (const j of f) near(dot(n, sub(V[j], V[f[0]])), 0, 1e-9, '平面'); } } });
test('おくから手前への順：見る人のほうから光線をのばして、最初に当たる四角錐と一致（どの向きでも）', () => {
  let n = 0; for (const th of TH) { const { eye } = m.look(th), O = m.order(eye); for (let q = 0; q < 60; q++) { const p = [.123, .567, .891].map((v, i) => -3 + 6 * ((v + q * [.6180339, .7548777, .5698403][i]) % 1)), hit = []; for (let s = 0; s < 12; s += .02) { const x = p.map((v, i) => v + eye[i] * s); if (x.some(v => Math.abs(v) > 3)) break; const d = [3 - x[2], x[1] + 3, x[0] + 3].sort((a, b) => b - a); if (d[0] - d[1] > .02) hit.push(owner(x)); } for (let i = 1; i < hit.length; i++) if (hit[i] !== hit[i - 1]) { n++; assert.ok(O.indexOf(hit[i]) > O.indexOf(hit[i - 1]), `${th} ${hit[i - 1]}→${hit[i]} ${O}`); } } } assert.ok(n > 300, n);
});
test('うすい板：ずらしても大きさは同じ。板を細かくすると、体積は角柱の 1/3 に近づく。どの高さでも割合は同じ', () => {
  const size = V => [V[1][0] - V[0][0], V[3][1] - V[0][1], V[4][2] - V[0][2]], sum = h => MA.range(0, m.N - 1).reduce((s, k) => s + size(m.slab(k, h, 0)).reduce((a, b) => a * b), 0), full = h => MA.range(0, m.N - 1).reduce((s, k) => s + size(m.plate(k, h)).reduce((a, b) => a * b), 0), r6 = sum(6) / full(6);
  for (const h of MA.range(3, 9)) { near(full(h), m.prism(h), 1e-9, '角柱'); near(sum(h) / full(h), r6, 1e-12, '割合'); near(sum(h) / m.cone(h), 1, .003, '板の合計'); for (let k = 0; k < m.N; k++) { const a = size(m.slab(k, h, 0)); for (const u of [.3, .7, 1]) size(m.slab(k, h, u)).forEach((v, i) => near(v, a[i], 1e-9, '大きさ')); const c = m.slab(k, h, 1); near(c[0][0] + c[1][0], 0, 1e-9, '真ん中'); near(m.slab(k, h, 0)[0][0], -3, 1e-9, 'はじめは O の真下の角にそろう'); near(size(m.plate(k, h))[2], a[2], 1e-9, '同じ厚さ'); near(a[2] / (6 / m.N), h / 6, 1e-9, '厚さは h/6 倍'); } }
  for (const n of [10, 100, 1000]) { let s = 0; for (let k = 0; k < n; k++) s += (6 * (1 - (k + .5) / n)) ** 2 * 7 / n; near(s, m.cone(7), 30 / n / n, '細かい板'); }
});
/** 図の座標で、2つのふくらんだ図形が重ならないか */
const hull = ps => { const s = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const h = []; for (const p of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }; return [...half(s), ...half(s.reverse())]; };
const apart = (P, Q) => [P, Q].some(H => H.some((a, i) => { const b = H[(i + 1) % H.length], n = [b[1] - a[1], a[0] - b[0]], f = K => K.map(p => p[0] * n[0] + p[1] * n[1]), x = f(P), y = f(Q); return Math.max(...x) < Math.min(...y) || Math.max(...y) < Math.min(...x); }));
test('どの段階・向き・高さでも図は枠の中。離して回している間、3つは重ならない', () => {
  for (const [w, h, fs] of [[366, 395, 15], [900, 490, 22]]) for (const th of TH) for (const st of MA.range(0, 7, .25)) for (const H of st === 7 ? [3, 6, 9] : [6]) { const g = MA.render(t, 0, { ...MA.initState(t), st, th, h: H }, w, h, fs); g.svg(); const q = g.b.flatMap(b => [...b.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)]), px = q.map(o => +o[1]), py = q.map(o => +o[2]); assert.ok(Math.min(...px) > 2 && Math.max(...px) < w - 2 && Math.min(...py) > 2 && Math.max(...py) < h - 2, `st=${st} th=${th} ${w}: ${[Math.min(...px), Math.max(...px), Math.min(...py), Math.max(...py)]}`);
    if (st >= 3 && st <= 5) { const poly = { '#1e40af': [], '#0a5f5b': [], '#5b21b6': [] }; g.b.forEach(b => { const c = b.match(/stroke="(#\w+)"/)?.[1]; if (poly[c]) poly[c].push(...[...b.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(o => [+o[1], +o[2]])); }); const [A, B, D] = Object.values(poly).map(hull); assert.ok(apart(A, B) && apart(A, D) && apart(B, D), `重なる st=${st} th=${th} ${w}`); } }
});
test('段階の説明と表の値', () => {
  const f = t.params.find(p => p.type === 'step').steps, b = MA.initState(t); assert.equal(t.table({ ...b, st: 5 }), null, '途中では答えを出さない');
  for (const h of MA.range(3, 9)) { const r = t.table({ ...b, st: 7, h }).rows, v = r.map(x => +x[1].value.match(/\$([\d.]+)\$/)[1]); let box = 0; for (let i = 0; i < h; i++) box += 36; assert.equal(v[0], box); near(v[1], vol([[-3, -3, h], [-3, -3, 0], [3, -3, 0], [3, 3, 0], [-3, 3, 0]]), 1e-9, '頂点が角の上'); near(v[1], vol([[0, 0, h], [-3, -3, 0], [3, -3, 0], [3, 3, 0], [-3, 3, 0]]), 1e-9, '頂点が真ん中の上'); assert.match(f({ ...b, h })[7], h === 6 ? /ずらして/ : /厚さも/); }
});
/** 練習の三角錐：座標から */
const tet = (a, b, c, d) => Math.abs(det(sub(b, a), sub(c, a), sub(d, a))) / 6;
/** 底面積 S、高さ h の角錐を、うすい板に切って求める */
const thin = (S, h, n = 4000) => { let s = 0; for (let i = 0; i < n; i++) s += S * (1 - (i + .5) / n) ** 2 * h / n; return s; };
test('練習1 75', () => near(thin(25, 9), 75, 1e-4, ''));
test('練習2 28', () => near(tet([1, 2, 7], [0, 0, 0], [6, 0, 0], [2, 4, 0]), 28, 1e-9, ''));
test('練習3 3 cm', () => near(thin(64, 9) / 64, 3, 1e-5, ''));
test('練習4 80', () => { const E = [0, 0, 0], F = [5, 0, 0], G = [5, 4, 0], H = [0, 4, 0], A = [0, 0, 6]; near(5 * 4 * 6 - vol([A, E, F, G, H]), 80, 1e-9, ''); });
test('練習5 1/3 倍', () => { const A = [0, 0, 6], B = [6, 0, 6], Cc = [6, 6, 6], D = [0, 6, 6], E = [0, 0, 0], F = [6, 0, 0], G = [6, 6, 0], H = [0, 6, 0]; for (const q of [[B, A, Cc, F], [D, A, Cc, H], [E, A, F, H], [G, Cc, F, H]]) near(tet(...q), 36, 1e-9, '切り取る三角錐'); near(tet(A, Cc, F, H), 72, 1e-9, '残り'); near(tet(A, Cc, F, H) / 216, 1 / 3, 1e-12, '割合'); });
