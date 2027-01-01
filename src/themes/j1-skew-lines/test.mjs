import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-skew-lines'), KS = ['box', 'tri', 'trap'], TH = MA.range(-75, 10, 5);
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), sub = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0), dist = (p, q) => Math.hypot(...sub(p, q)), mix = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
const all = f => { for (const k of KS) for (const e of m.SOL[k].edges) f(k, e, m.rel(k, e), `${k} ${e}`); };
/** 見取図の上での2直線の交点（AB の上の位置 s）。平行なら null */
const cut = (k, e, th) => { const c = m.look(th), [a, b] = m.base(k).map(c.at), [p, q] = m.ends(k, e).map(c.at), u = sub(b, a), w = sub(q, p), d = u[0] * w[1] - u[1] * w[0], r = sub(p, a); return Math.abs(d) < 1e-9 ? null : (r[0] * w[1] - r[1] * w[0]) / d; };
/** 2直線の最も近い2点の間の長さ（少しずつ近づける） */
const closest = ([a, b], [p, q]) => { let x = 0, y = 0; const u = sub(b, a), w = sub(q, p); for (let i = 0; i < 4000; i++) { const Y = mix(p, q, y); x = dot(sub(Y, a), u) / dot(u, u); const X = mix(a, b, x); y = dot(sub(X, p), w) / dot(w, w); } return [dist(mix(a, b, x), mix(p, q, y)), mix(a, b, x)]; };

test('位置関係：いろいろな向きの見取図だけから決めた結果と一致（平行はいつも平行、交わる点はいつも同じ所、ねじれは所が変わる）', () => {
  all((k, e, r, at) => { const S = TH.map(x => cut(k, e, m.SOL[k].th0 + x + .3)), kind = S.every(v => v === null) ? 'par' : S.every(v => v !== null && Math.abs(v - S[0]) < 1e-7) ? 'meet' : 'skew'; assert.equal(r.kind, kind, at); if (kind === 'meet') near(dist(r.at, mix(...m.base(k), S[0])), 0, 1e-6, at); });
});
test('位置関係：2直線のいちばん近い所の長さが 0 なら交わる、そうでなければ交わらない', () => { all((k, e, r, at) => { const [d, X] = closest(m.base(k), m.ends(k, e)); assert.equal(d < 1e-6, r.kind === 'meet', `${at} ${d}`); if (r.at) near(dist(X, r.at), 0, 1e-5, at); }); });
test('辺の一覧と本数が、手で数えた表と一致', () => {
  const W = { box: [['CD', 'EF', 'GH'], ['AD', 'AE', 'BC', 'BF'], ['CG', 'DH', 'EH', 'FG']], tri: [['DE'], ['AC', 'AD', 'BC', 'BE'], ['CF', 'DF', 'EF']], trap: [['EF'], ['AD', 'AE', 'BC', 'BF', 'CD'], ['CG', 'DH', 'EH', 'FG', 'GH']] };
  for (const k of KS) { const c = m.count(k); ['par', 'meet', 'skew'].forEach((d, i) => assert.deepEqual([...c[d]].sort(), W[k][i], `${k} ${d}`)); const E = new Set(['AB', ...m.SOL[k].edges]); assert.equal(E.size, k === 'tri' ? 9 : 12); const side = new Set(m.SOL[k].faces.flatMap(f => [...f].map((a, i) => [a, f[(i + 1) % f.length]].sort().join('')))); assert.deepEqual([...E].sort(), [...side].sort(), '面のふちと同じ'); }
});
test('はじめの見取図で、2つの点はちょうど重なる。向きを変えると、はなれる', () => {
  all((k, e, r, at) => { const z = m.seem(k, e); if (r.kind === 'par') return assert.equal(z, null); const c = m.look(m.SOL[k].th0); near(dist(c.at(z.P), c.at(z.Q)), 0, 1e-9, at); near(z.P[1], 0, 1e-12, at); near(z.P[2], 0, 1e-12, at); const [p, q] = m.ends(k, e); near(dist(z.Q, p) * (z.t < 0 ? -1 : 1), z.t * dist(p, q), 1e-9, at);
    if (r.kind === 'meet') near(dist(z.P, z.Q), 0, 1e-9, at); else for (const x of TH) { const c2 = m.look(m.SOL[k].th0 + x), d = dist(c2.at(z.P), c2.at(z.Q)); if (x) assert.ok(d > .02 * Math.abs(x), `${at} ${x} ${d}`); } });
  for (const [k, e] of [['box', 'DH'], ['tri', 'CF'], ['trap', 'DH']]) assert.ok(m.seem(k, e).on, '始めに選ばれている辺は、辺どうしが交わって見える');
});
test('平面は形を変えずに AB を軸に回り、終わりに相手の点を通る。ねじれの位置だけ、のらない点が残る', () => {
  all((k, e, r, at) => {
    const D = u => { const b = m.sheet(k, e, u).box; return [0, 1, 2, 3].flatMap(i => [1, 2, 3].map(j => dist(b[i], b[(i + j) % 4]))); }, off = (p, u) => { const [a, b, c] = m.sheet(k, e, u).box, n = m.cross(sub(b, a), sub(c, a)); return Math.abs(dot(sub(p, a), n)) / Math.hypot(...n); }, [p, q] = m.ends(k, e), [A, B] = m.base(k), F = D(0);
    for (const u of MA.range(0, 1, .1)) { D(u).forEach((d, i) => near(d, F[i], 1e-9, `${at} 形`)); near(off(A, u), 0, 1e-9, at); near(off(B, u), 0, 1e-9, at); const x = m.pierce(k, e, m.sheet(k, e, u)); if (r.kind === 'skew') { near(off(x, u), 0, 1e-9, at); near(dist(p, x) + dist(x, q), dist(p, q), 1e-9, `${at} ぶつかる点は辺の上を動く`); } }
    if (r.kind === 'skew') { const h = m.hinge(k, e), V = m.SOL[k].V; near(off(V[h.first], 0), 0, 1e-9, at); near(off(V[h.last], 1), 0, 1e-9, at); assert.ok(off(V[h.last], 0) > .8 && off(V[h.first], 1) > .8, at); for (let g = 0; g < 180; g++) { const n = [0, -Math.sin(g * Math.PI / 180), Math.cos(g * Math.PI / 180)]; assert.ok(Math.max(Math.abs(dot(n, p)), Math.abs(dot(n, q))) > .5, `${at} どの向きの平面にものらない`); } }
    else { near(off(p, 1), 0, 1e-9, at); near(off(q, 1), 0, 1e-9, at); assert.ok(Math.max(off(p, 0), off(q, 0)) > .5 * Math.max(...[p, q].map(X => Math.hypot(X[1], X[2]))), `${at} 始めは30°より大きくずれている`); const b = m.sheet(k, e, 1).box, inside = X => { const u = sub(b[1], b[0]), w = sub(b[3], b[0]), x = dot(sub(X, b[0]), u) / dot(u, u), y = dot(sub(X, b[0]), w) / dot(w, w); return x > -1e-9 && x < 1 + 1e-9 && y > -1e-9 && y < 1 + 1e-9; }; for (const X of [p, q, r.at || p]) assert.ok(inside(X), `${at} 紙の中にのる`); }
  });
});
test('かくれた線：辺の上の点から見る人のほうへ細かく進み、立体の中に入るかを調べた結果と一致', () => {
  const inPoly = (k, [x, y, z]) => { if (z > -1e-3 || z < -m.H + 1e-3) return false; const P = [...m.SOL[k].faces[0]].map(c => m.SOL[k].V[c]); return P.every((p, i) => { const q = P[(i + 1) % P.length]; return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) > 2e-3; }); };
  let hid = 0, vis = 0; for (const k of KS) for (const x of [-75, -60, -42, 3, 10]) { const v = m.look(m.SOL[k].th0 + x).eye; for (const e of ['AB', ...m.SOL[k].edges]) for (const u of [-.25, -.1, .2, .55, .9, 1.15, 1.4]) { const p = mix(...m.ends(k, e), u); let w = 0; for (let i = 1; i < 3000; i++) if (inPoly(k, p.map((a, j) => a + v[j] * i * .006))) w++; if (w && w < 4) continue; assert.equal(m.hidden(k, p, v), w > 0, `${k} ${e} ${x} ${u} ${w}`); w ? hid++ : vis++; } }
  assert.ok(hid > 150 && vis > 300, `${hid} ${vis}`);
});
test('線を分けても、つなぐともとの線。平面の手前・おくは、奥行きを比べた結果と一致', () => {
  for (const k of KS) for (const x of [-60, 0, 20]) for (const e of m.SOL[k].edges) for (const u of [0, .5, 1]) { const c = m.look(m.SOL[k].th0 + x), pl = m.sheet(k, e, u); for (const f of m.SOL[k].edges) { const [p, q] = m.ends(k, f), R = m.pieces(k, p, q, c.eye, pl); near(R.reduce((s, r) => s + dist(r.a, r.b), 0), dist(p, q), 1e-4, 'つなぐ'); for (const r of R) { const X = mix(r.a, r.b, .5), s = -dot(pl.n, X) / dot(pl.n, c.eye); if (Math.abs(s) > 1e-5) assert.equal(r.back, s > 0, `${k} ${e} ${f}`); } } }
});
test('図は、どの段階・どの向きでも枠の中', () => {
  for (const [w, h] of [[366, 329], [900, 490]]) for (const k of KS) for (const [i, e] of m.SOL[k].edges.entries()) for (const st of [0, 1, 2, 3, 3.5, 4, 5, 6]) for (const x of [-75, -60, 0, 10]) { const g = MA.render(t, 0, MA.fix(t, { ...MA.initState(t), k, e: i + 1, f: i + 1, st, t: x }), w, h, 15); g.svg(); for (const l of g.labs) assert.ok(l.x >= 1.9 && l.x + l.w <= w - 1.9 && l.y > 0 && l.y + l.h < h, `${k} ${e} ${st} ${x} ${l.t}`); const th = m.SOL[k].th0 + (st >= 2 ? x : 0), c = m.look(th), o = c.at(m.mid(k)), P = [...Object.values(m.SOL[k].V), ...(st >= 1 && st <= 2 ? [...m.span(k, e, 'A', 1), ...m.span(k, e, 'e', 1)] : []), ...(st >= 3 && st <= 4 ? m.sheet(k, e, st - 3).box : [])]; for (const p of P) { const q = sub(c.at(p), o); assert.ok(q[0] > g.x0 - .01 && q[0] < g.x1 + .01 && q[1] > g.y0 - .01 && q[1] < g.y1 + .01, `${k} ${e} ${st} ${x}`); } }
});
test('段階の説明と表が、位置関係と合っている', () => {
  const f = t.params.find(p => p.type === 'step').steps, W = { par: '平行', meet: '交わる', skew: 'ねじれの位置' };
  for (const k of KS) for (const [i, e] of m.SOL[k].edges.entries()) { const s = { ...MA.initState(t), k, e: i + 1, f: i + 1 }, L = f(s), r = m.rel(k, e).kind; assert.ok(L[4].includes(`<b>${W[r]}</b>`), L[4]); assert.ok(L[0].includes(e)); assert.equal(L[0].includes('交わって見える'), r === 'skew' && m.seem(k, e).on); for (const st of [0, 1, 2, 3]) assert.equal(t.table({ ...s, st }), null, '途中では答えを出さない'); const T = JSON.stringify(t.table({ ...s, st: 4 })); assert.equal((T.match(/background/g) || []).length, 1); assert.match(T, new RegExp(`color:#fff[^>]*>${W[r]}<`)); assert.match(f({ ...s, t: 0 })[2], /はじめの向き/); }
});
/** 練習の立体：点の座標と辺から、整数の計算だけで位置関係を調べる */
const sort = (V, E, b) => { const P = e => [...e].map(c => V[c]), [a, z] = P(b), u = sub(z, a), o = { par: [], meet: [], skew: [] }; for (const e of E) { if (e === b) continue; const [p, q] = P(e), n = m.cross(u, sub(q, p)); o[n.every(v => v === 0) ? 'par' : dot(n, sub(p, a)) === 0 ? 'meet' : 'skew'].push(e); } return o; };
const BOX = { A: [0, 0, 0], B: [5, 0, 0], C: [5, 3, 0], D: [0, 3, 0], E: [0, 0, 4], F: [5, 0, 4], G: [5, 3, 4], H: [0, 3, 4] }, BE = ['AB', 'BC', 'CD', 'AD', 'AE', 'BF', 'CG', 'DH', 'EF', 'FG', 'GH', 'EH'], eq = (a, b) => assert.deepEqual([...a].sort(), [...b].sort());
test('練習1 CG：平行3本、ねじれ4本', () => { const o = sort(BOX, BE, 'CG'); eq(o.par, ['AE', 'BF', 'DH']); eq(o.meet, ['BC', 'CD', 'FG', 'GH']); eq(o.skew, ['AB', 'AD', 'EF', 'EH']); });
test('練習2 三角柱の AD：ねじれは BC, EF', () => { const V = { A: [0, 0, 0], B: [4, 1, 0], C: [1, 3, 0], D: [0, 0, 5], E: [4, 1, 5], F: [1, 3, 5] }, o = sort(V, ['AB', 'BC', 'AC', 'AD', 'BE', 'CF', 'DE', 'EF', 'DF'], 'AD'); eq(o.par, ['BE', 'CF']); eq(o.meet, ['AB', 'AC', 'DE', 'DF']); eq(o.skew, ['BC', 'EF']); });
test('練習3 四角錐の OA：平行0本、ねじれ2本', () => { const o = sort({ O: [1, 1, 3], A: [0, 0, 0], B: [2, 0, 0], C: [2, 2, 0], D: [0, 2, 0] }, ['OA', 'OB', 'OC', 'OD', 'AB', 'BC', 'CD', 'AD'], 'OA'); assert.equal(o.par.length, 0); eq(o.meet, ['OB', 'OC', 'OD', 'AB', 'AD']); eq(o.skew, ['BC', 'CD']); });
test('練習4 (1) AB と CG は交わらず平行でもない (2) AB と BC は BF に垂直だが平行でない', () => { assert.ok(sort(BOX, BE, 'AB').skew.includes('CG')); const v = e => sub(BOX[e[1]], BOX[e[0]]); assert.equal(dot(v('AB'), v('BF')), 0); assert.equal(dot(v('BC'), v('BF')), 0); assert.ok(sort(BOX, BE, 'AB').meet.includes('BC')); });
test('練習5 正六角柱の AB：平行3、交わる6、ねじれ8', () => { // 斜めの座標にすると、正六角形の頂点が整数になる（平行・交わるは変わらない）
  const H = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], V = {}, U = 'ABCDEF', L = 'GHIJKL'; H.forEach(([x, y], i) => { V[U[i]] = [x, y, 0]; V[L[i]] = [x, y, 3]; });
  const E = [0, 1, 2, 3, 4, 5].flatMap(i => [U[i] + U[(i + 1) % 6], L[i] + L[(i + 1) % 6], U[i] + L[i]]), o = sort(V, E, 'AB'); assert.equal(E.length, 18); eq(o.par, ['DE', 'GH', 'JK']); eq(o.meet, ['BC', 'CD', 'EF', 'FA', 'AG', 'BH']); assert.equal(o.skew.length, 8); });
