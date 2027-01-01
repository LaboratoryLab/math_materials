import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-box-diagonal'), KS = ['b1', 'b2', 'b3', 'pyr'], BOX = ['b1', 'b2', 'b3'], TH = MA.range(-30, 75, 5), init = MA.initState(t);
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), sub = (p, q) => p.map((v, i) => v - q[i]), dist = (p, q) => Math.hypot(...sub(p, q)), dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0), ang = (p, v, q) => { const a = sub(p, v), b = sub(q, v); return Math.acos(dot(a, b) / Math.hypot(...a) / Math.hypot(...b)) * 180 / Math.PI; };
/** 問題文に書いてある長さだけから作った、三角形の本当の3辺 { 辺: 長さ } と、直角の頂点 */
const real = k => { if (k === 'pyr') { const [a, l] = [...t.problem({ k }).matchAll(/\$(\d+)\$ cm/g)].map(x => +x[1]); return { T1: { r: 'B', L: { AB: a, BC: a, AC: Math.sqrt(2 * a * a) } }, T2: { r: 'H', L: { AH: Math.sqrt(2 * a * a) / 2, AO: l, HO: 7 } } }; }
  const d = Object.fromEntries([...t.problem({ k }).matchAll(/\\mathrm\{(A[BDE])\}=(\d+)\$ cm/g)].map(x => [x[1], +x[2]])), eg = Math.sqrt(d.AB ** 2 + d.AD ** 2); return { T1: { r: 'F', L: { EF: d.AB, FG: d.AD, EG: eg } }, T2: { r: 'E', L: { AE: d.AE, EG: eg, AG: { b1: 7, b2: 3, b3: 6 }[k] } } }; };
const names = (k, w) => Object.keys(m.SOL[k][w].P).filter(x => !(k === 'pyr' && w === 'T1' && x === 'H')).sort();

test('立体：座標で測った長さが問題文の長さと一致。対角線は 7, 3, 6。四角錐は側面の辺が4つとも 11、高さ 7', () => {
  for (const k of KS) { const R = real(k), V = { ...m.SOL[k].V, ...(k === 'pyr' ? { H: m.SOL[k].foot } : {}) }; for (const w of ['T1', 'T2']) for (const [e, l] of Object.entries(R[w].L)) near(dist(V[e[0]], V[e[1]]), l, 1e-9, `${k} ${e}`); }
  for (const x of 'ABCD') near(dist(m.SOL.pyr.V.O, m.SOL.pyr.V[x]), 11, 1e-9, x);
});
test('四角錐の高さの足：底面を細かく調べて、O にいちばん近い点が対角線の交点。体積は、うすい板の和と一致', () => {
  const { V, foot, a, h, vol } = m.SOL.pyr; let best = [1e9]; for (let i = 0; i <= 120; i++) for (let j = 0; j <= 120; j++) { const p = [i * a / 120, j * a / 120, 0], d = dist(p, V.O); if (d < best[0]) best = [d, p]; } near(dist(best[1], foot), 0, 1e-9); near(best[0], h, 1e-9); near(dist(foot, V.A), dist(foot, V.C), 1e-12); near(dist(foot, V.B), dist(foot, V.D), 1e-12);
  let s = 0; const n = 20000; for (let i = 0; i < n; i++) s += (a * (i + .5) / n) ** 2 * h / n; near(s, 336, 1e-4); near(vol, 336, 1e-9);
});
test('取り出す動き：始めは立体の中の三角形とぴったり同じ所。途中もずっと、立体としての3辺の長さが変わらない', () => {
  for (const k of KS) for (const w of ['T1', 'T2']) for (const th of TH) { const S = m.SOL[k], R = real(k)[w], L = m.look(k, th); for (const u of MA.range(0, 1, .1)) { const f = m.carry(k, w, th, [5, -3], u), at = `${k} ${w} ${th} ${u}`; for (const [e, l] of Object.entries(R.L)) near(dist(f(S[w].P[e[0]]), f(S[w].P[e[1]])), l, 1e-9, at); if (!u) for (const x in S[w].P) near(dist(f(S[w].P[x]), L.at(m.pt(S, x))), 0, 1e-9, at); } }
});
test('取り出し終わった三角形：紙の面にのり、辺の比は本当の比、直角は本当に 90°。見る向きによらない', () => {
  for (const k of KS) for (const w of ['T1', 'T2']) { const P = m.SOL[k][w].P, R = real(k)[w], [p, q] = names(k, w).filter(x => x !== R.r), base = m.carry(k, w, 0, [5, -3], 1); for (const th of TH) { const f = m.carry(k, w, th, [5, -3], 1), g = x => f(P[x]), at = `${k} ${w} ${th}`; for (const x in P) { near(g(x)[2], 0, 1e-9, at); near(dist(g(x), base(P[x])), 0, 1e-9, at); } for (const [e, l] of Object.entries(R.L)) near(dist(g(e[0]).slice(0, 2), g(e[1]).slice(0, 2)), l, 1e-9, at); near(ang(g(p).slice(0, 2), g(R.r).slice(0, 2), g(q).slice(0, 2)), 90, 1e-6, at); } }
});
/** 画面にかかれた図（SVG）から、色 fill の三角形の頂点（px）を読む。後ろのものが取り出した三角形 */
const FILL = { T1: '#8fd3c4', T2: '#c9b6f5' }, drawn = (s, w, W = 366, H = 446, f = 15) => [...MA.render(t, 0, MA.fix(t, { ...init, ...s }), W, H, f).svg().matchAll(/<path d="([^"]+)Z" fill="(#\w+)"/g)].filter(x => x[2] === FILL[w]).map(x => [...x[1].matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(y => [+y[1], +y[2]]));
const inner = { b: { T1: ['E', 'F', 'G'], T2: ['E', 'G', 'A'] }, p: { T1: ['A', 'B', 'C'], T2: ['A', 'H', 'O'] } };
test('画面の図そのものを測る：取り出した三角形の辺の比と直角が本当の値。2つの三角形は同じ縮尺で、向きを変えても 0.1px も動かない', () => {
  for (const k of KS) for (const [W, H, f] of [[366, 446, 15], [900, 490, 24]]) { const R = real(k), st = k === 'pyr' ? 6 : 7, N = inner[k === 'pyr' ? 'p' : 'b']; let scale = null;
    for (const w of ['T1', 'T2']) { let first = null; for (const th of TH) { const ps = drawn({ k, st, th }, w, W, H, f), q = ps.at(-1), at = `${k} ${w} ${th} ${W}`, V = Object.fromEntries(N[w].map((x, i) => [x, q[i]])); assert.equal(ps.length, 2, at); first ||= q; assert.deepEqual(q, first, at);
      for (const [e, l] of Object.entries(R[w].L)) { const px = dist(V[e[0]], V[e[1]]); scale ||= px / l; near(px, l * scale, .6, `${at} ${e}`); } const [a, b] = N[w].filter(x => x !== R[w].r); near(ang(V[a], V[R[w].r], V[b]), 90, .15, at); assert.ok(q.every(p => p[0] > 6 && p[0] < W - 6 && p[1] > 6 && p[1] < H - 6), `${at} 枠の中`); } } }
});
test('表の「見取図で見える大きさ」は、画面の図を測った角と一致。向きを変えると、小さくも大きくも見える', () => {
  for (const k of KS) { const st = k === 'pyr' ? 6 : 7, N = inner[k === 'pyr' ? 'p' : 'b'], R = real(k), all = { T1: [], T2: [] };
    for (const th of TH) { const rows = t.table({ k, st, th }).rows; ['T1', 'T2'].forEach((w, i) => { const q = drawn({ k, st, th }, w, 2400, 2000, 24)[0], j = N[w].indexOf(R[w].r), v = ang(q[(j + 1) % 3], q[j], q[(j + 2) % 3]); near(+rows[i][1].match(/\d+/)[0], v, .6, `${k} ${w} ${th}`); all[w].push(v); }); }
    for (const w in all) assert.ok(Math.min(...all[w]) < 75 && Math.max(...all[w]) > 104, `${k} ${w} ${Math.min(...all[w])} ${Math.max(...all[w])}`); }
});
test('見えない辺：辺の真ん中から見る人のほうへ進んで、立体の中を通るときだけ破線', () => {
  for (const k of KS) for (const th of TH) { const S = m.SOL[k], { eye } = m.look(k, th), vis = m.shown(k, th); for (const { e } of S.edges) { const c = S.V[e[0]].map((v, i) => (v + S.V[e[1]][i]) / 2); let hid = false; for (let d = 1e-3; d < 30 && !hid; d = d * 1.02 + .002) { const p = c.map((v, i) => v + d * eye[i]); hid = S.n.every((n, i) => dot(n, sub(p, S.V[S.faces[i][0]])) < -1e-7); } if (th !== 0) assert.equal(!vis[e], hid, `${k} ${th} ${e}`); } }
  for (const k of KS) assert.equal(m.SOL[k].edges.length, k === 'pyr' ? 8 : 12);
});
test('段階の説明の数：EG²、AG²、AC²、OH²、体積が、座標から求めた値と一致', () => {
  const S = k => t.params.find(p => p.type === 'step').steps({ ...init, k }).join(' ');
  for (const k of BOX) { const V = m.SOL[k].V; assert.match(S(k), new RegExp(`=${Math.round(dist(V.E, V.G) ** 2)}\\$`)); assert.match(S(k), new RegExp(`=${Math.round(dist(V.A, V.G) ** 2)}\\$`)); assert.ok(S(k).includes(`\\mathrm{AG}=${Math.round(dist(V.A, V.G))}$`)); }
  for (const x of ['=288$', '=12\\sqrt{2}$', '\\mathrm{AH}=6\\sqrt{2}$', '=121-72=49$', '\\mathrm{OH}=7$', '=336$']) assert.ok(S('pyr').includes(x), x);
  for (const [k, e] of [['b1', 13], ['b2', 5], ['b3', 32]]) near(dist(m.SOL[k].V.E, m.SOL[k].V.G) ** 2, e, 1e-9);
});

test('練習1 13cm', () => near(dist([0, 0, 0], [3, 4, 12]), 13, 1e-12));
test('練習2 5√3cm', () => near(dist([0, 0, 0], [5, 5, 5]), 5 * Math.sqrt(3), 1e-12));
test('練習3 9cm：高さを少しずつ変えて、対角線が 11 になるのは1通り', () => { const h = MA.range(.1, 20, .1).filter(x => Math.abs(dist([0, 0, 0], [2, 6, x]) - 11) < 1e-9); assert.deepEqual([...h], [9]); });
test('練習4 高さ3√2cm、体積36√2cm³：座標で、側面の辺が 6 になる高さ', () => { let a = 0, b = 6; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (dist([3, 3, c], [0, 0, 0]) < 6) a = c; else b = c; } near(a, 3 * Math.SQRT2, 1e-9); near(36 * a / 3, 36 * Math.SQRT2, 1e-8); });
test('練習5 △BDE は18√3cm²、垂線は2√3cm：座標で、平面の上の点までのきょりの最小値', () => {
  const A = [0, 0, 6], B = [6, 0, 6], D = [0, 6, 6], E = [0, 0, 0], u = sub(D, B), v = sub(E, B), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; near(Math.hypot(...c) / 2, 18 * Math.sqrt(3), 1e-9);
  let best = 1e9; for (let i = 0; i <= 300; i++) for (let j = 0; i + j <= 300; j++) best = Math.min(best, dist(A, B.map((x, n) => x + u[n] * i / 300 + v[n] * j / 300))); near(best, 2 * Math.sqrt(3), 1e-9); });
