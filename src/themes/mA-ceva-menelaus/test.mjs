import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mA-ceva-menelaus');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), vs = [1, 2, 3, 4, 5], ws = [1, 2, 3, 4], CE = m.CE, ME = m.ME;
/** 別の方法：座標で直線の交点を連立方程式から求め、長さを測る */
const meet = (p, q, r, s) => { const a = q[0] - p[0], b = q[1] - p[1], c = s[0] - r[0], d = s[1] - r[1], D = a * d - b * c; if (Math.abs(D) < 1e-9) return null; const k = ((r[0] - p[0]) * d - (r[1] - p[1]) * c) / D; return [p[0] + k * a, p[1] + k * b]; };
const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), same = (p, q, s) => { near(p[0], q[0], s); near(p[1], q[1], s); };
const on = (p, q, a, b) => [p[0] + (q[0] - p[0]) * a / (a + b), p[1] + (q[1] - p[1]) * a / (a + b)];
const area = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2;
const measured = (P, Q, R, { A, B, C }) => [len(B, P) / len(P, C), len(C, Q) / len(Q, A), len(A, R) / len(R, B)];
test('チェバ：全目盛りで、2直線の交点 O と R、測った比が一致し、積が1', () => { for (const p of vs) for (const q of vs) {
  const r = m.ceva(p, q), s = `p=${p} q=${q}`, { A, B, C } = CE, P = on(B, C, p, 6 - p), Q = on(C, A, q, 6 - q), O = meet(A, P, B, Q), R = meet(C, O, A, B);
  same(r.P, P, s); same(r.Q, Q, s); same(r.O, O, s); same(r.R, R, s); const k = measured(P, Q, R, CE); k.forEach((v, i) => near(r.ratios[i][0] / r.ratios[i][1], v, s)); near(k[0] * k[1] * k[2], 1, s);
} });
test('メネラウス：全目盛りで P・測った比が一致し積が1。平行は q+r=5 のときだけ。P は枠の中で、頂点にくっつかない', () => { let par = 0; for (const r of ws) for (const q of ws) {
  const z = m.mene(r, q), s = `r=${r} q=${q}`, { A, B, C } = ME, R = on(A, B, r, 5 - r), Q = on(C, A, q, 5 - q), P = meet(Q, R, B, C); same(z.Q, Q, s); same(z.R, R, s); assert.equal(z.none, P === null, s); assert.equal(z.none, q + r === 5, s);
  if (z.none) { par++; assert.equal(z.P, null); assert.equal(z.ratios[0], null); continue; } same(z.P, P, s); assert.ok(z.side === 'C' ? P[0] > 5 : P[0] < 0, s);
  const f = MA.fix(t, { ...MA.initState(t), mode: 'mene', r, k: q }), w = m.mene(f.r, f.k); assert.equal(f.r === r && f.k === q, !(r === q && (r === 1 || r === 4)), s); assert.ok(w.P[0] >= -4 - 1e-9 && w.P[0] <= 9 + 1e-9 && Math.min(len(w.P, B), len(w.P, C)) >= 1 - 1e-9, s);
  const k = measured(P, Q, R, ME); k.forEach((v, i) => near(z.ratios[i][0] / z.ratios[i][1], v, s)); near(k[0] * k[1] * k[2], 1, s);
} assert.equal(par, 4); });
/** たどり方の検査に使う全部の場合：[名前→点, 側, 説明] */
const cases = () => { const L = []; for (const p of vs) for (const q of vs) { const r = m.ceva(p, q); L.push([{ ...CE, ...r }, r.side, `チェバ ${p},${q}`]); } for (const r of ws) for (const q of ws) { const z = m.mene(r, q); if (!z.none) L.push([{ ...ME, ...z }, z.side, `メネラウス ${r},${q}`]); } return L; };
test('たどる順：頂点→交点→頂点…と交互に6本。どれも1つの辺（か延長）の上を進み、はじめの頂点に戻る。分子の積＝分母の積', () => { for (const [D, side, s] of cases()) { const L = m.legs(side); assert.equal(L.length, 6); assert.equal(new Set(L.map(l => l[0])).size, 6, s); let num = 1, den = 1;
  L.forEach(([u, v], i) => { assert.equal(v, L[(i + 1) % 6][0], s); assert.equal('ABC'.includes(u), i % 2 === 0, s); assert.equal('PQR'.includes(v), i % 2 === 0, s); const x = 'PQR'.includes(u) ? u : v, y = x === u ? v : u, e = { P: 'BC', Q: 'CA', R: 'AB' }[x]; assert.ok(e.includes(y), `${u}${v} は辺 ${e} の上 ${s}`); near(area(D[e[0]], D[e[1]], D[x]), 0, s, 1e-9); if (i % 2) num *= len(D[u], D[v]); else den *= len(D[u], D[v]); }); near(num / den, 1, s); } });
test('キツネの形：口は延長していない方の頂点で、Pから遠い。口・A・P が角、残りの交点が耳の間のくぼみ。4辺は三角形の辺か ℓ の上', () => { for (const [D, side, s] of cases()) { if (!side) continue; const F = m.fox(side), [o, a, x, p] = F.map(k => D[k]), far = side === 'C' ? 'B' : 'C'; assert.equal(F[0], far, s); assert.equal(F[0], m.walk(side)[0]); assert.ok(len(o, p) > len(D[side], p), s);
  near(area(D.Q, D.R, D.P), 0, s, 1e-7); near(area(o, D.B, p) + area(o, D.C, p), 0, s, 1e-7); near(area(D.A, x, D[side]), 0, s, 1e-7); near(area(o, a, x) + area(a, x, p) + area(x, p, o), area(o, a, p), 'くぼみは内側 ' + s, 1e-7); assert.ok(area(a, x, p) > .5, s); } });
test('段階の説明：チェバ8段階、メネラウス10段階。式にうまる線分の名前と、分母・分子が合う', () => { const f = t.params.find(p => p.type === 'step').steps; for (const [mode, X, n, k0] of [['ceva', vs, 8, 2], ['mene', ws, 10, 4]]) for (const a of X) for (const b of X) { const s = MA.fix(t, { ...MA.initState(t), mode, ...(mode === 'ceva' ? { p: a, q: b } : { r: a, k: b }) }), L = f(s), z = mode === 'ceva' ? m.ceva(s.p, s.q) : m.mene(s.r, s.k); assert.equal(L.length, n); if (z.none) { L.forEach(x => assert.match(x, /使えない/)); continue; }
  m.legs(z.side).forEach(([u, v], i) => { assert.ok(L[k0 + i].includes(`{${u + v}}`), L[k0 + i]); assert.match(L[k0 + i], i % 2 ? /分子/ : /分母/); }); if (mode === 'mene') assert.ok(L[2].includes(`頂点 $\\mathrm{${m.walk(z.side)[0]}}$`), L[2]); } });
test('図の下の式：1段階進むごとに、分母・分子の順に1つずつうまる', () => { for (const [st0, s0] of [[2, { mode: 'ceva', p: 4, q: 4 }], [4, { mode: 'mene', r: 2, k: 2 }], [4, { mode: 'mene', r: 3, k: 3 }]]) { const side = s0.mode === 'ceva' ? undefined : m.mene(s0.r, s0.k).side; for (let i = -1; i < 6; i++) { const g = MA.render(t, 0, MA.fix(t, { ...MA.initState(t), ...s0, st: st0 + i }), 366, 373, 15); g.svg(); const two = g.labs.filter(l => /^[A-Z]{2}$/.test(l.t)), L = m.legs(side).slice(0, i + 1).map(l => l.join('')); assert.deepEqual(two.map(l => l.t).sort(), L.sort()); const bar = 373 - 12 - 24; two.forEach(l => assert.equal(l.y + l.h / 2 > bar, 'ABC'.includes(l.t[0]), l.t + ' は頂点から始まれば分母')); assert.equal(g.labs.some(l => l.t === '= 1'), i === 5); } } });
test('表：ボタンの答えが、座標で測った比と、その3つの積に一致（平行のときはボタンなし）', () => { for (const [mode, X] of [['ceva', vs], ['mene', ws]]) for (const a of X) for (const b of X) { const s = MA.fix(t, { ...MA.initState(t), mode, ...(mode === 'ceva' ? { p: a, q: b } : { r: a, k: b }) }), T = t.table(s, () => true), z = mode === 'ceva' ? m.ceva(s.p, s.q) : m.mene(s.r, s.k);
  if (z.none) { assert.equal(T.rows.length, 1); assert.match(T.note, /parallel/); continue; } const k = measured(z.P, z.Q, z.R, mode === 'ceva' ? CE : ME), [x, y] = T.rows[1][0].value.match(/\d+/g); near(x / y, mode === 'ceva' ? k[2] : k[0], `${mode} ${a},${b}`); assert.equal(T.rows[2][0].value, '$1$');
  const D = { ...(mode === 'ceva' ? CE : ME), ...z }, w = [...T.rows[2][0].label.matchAll(/mathrm\{(\w)(\w)\}/g)].map(q => len(D[q[1]], D[q[2]])); near(w[0] * w[2] * w[4] / (w[1] * w[3] * w[5]), 1, '積'); } });
test('比は約分ずみの正の整数', () => { const ok = x => { assert.ok(x.every(v => Number.isInteger(v) && v > 0)); for (let g = 2; g <= 36; g++) assert.ok(x[0] % g || x[1] % g, String(x)); }; for (const a of vs) for (const b of vs) m.ceva(a, b).ratios.forEach(ok); for (const a of ws) for (const b of ws) m.mene(a, b).ratios.filter(Boolean).forEach(ok); });
test('代表の値', () => {
  const v = x => x[0] / x[1]; near(v(m.ceva(2, 2).ratios[2]), 4, 'a'); near(v(m.ceva(4, 2).ratios[2]), 1, 'b');
  assert.equal(m.mene(3, 2).none, true); assert.equal(m.mene(2, 2).side, 'C'); assert.equal(m.mene(3, 3).side, 'B');
  near(v(m.mene(2, 2).ratios[0]), 9 / 4, 'c'); near(v(m.ceva(4, 2).ratios[0]), 2, 'd');
});
const A = [2, 7], B = [-1, 0], C = [8, 1];
test('練習1', () => { const P = on(B, C, 3, 4), Q = on(C, A, 2, 5), R = meet(C, meet(A, P, B, Q), A, B); near(len(A, R) / len(R, B), 10 / 3, 'AR/RB'); });
test('練習2', () => { const P = [C[0] + (C[0] - B[0]) * 2 / 3, C[1] + (C[1] - B[1]) * 2 / 3], R = on(A, B, 2, 3), Q = meet(P, R, C, A); near(len(B, C) / len(C, P), 1.5, 'BC:CP'); near(len(C, Q) / len(Q, A), 3 / 5, 'CQ/QA'); });
test('練習3', () => { const R = on(A, B, 3, 2), Q = on(A, C, 2, 1), O = meet(B, Q, C, R), P = meet(A, O, B, C); near(len(B, P) / len(P, C), 4 / 3, 'BP/PC'); near(len(A, O) / len(O, P), 7 / 2, 'AO/OP'); near(area(O, B, C) / area(A, B, C), 2 / 9, '面積'); });
/** 内心を角の二等分ベクトルの交点から求める */
const bis = (v, p, q) => [0, 1].map(i => (p[i] - v[i]) / len(v, p) + (q[i] - v[i]) / len(v, q)), add = (p, u) => [p[0] + u[0], p[1] + u[1]];
const foot = (x, p, q) => { const d = [q[0] - p[0], q[1] - p[1]], k = ((x[0] - p[0]) * d[0] + (x[1] - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return [p[0] + k * d[0], p[1] + k * d[1]]; };
test('練習4 内接円の接点への3直線は1点で交わる', () => { const I = meet(A, add(A, bis(A, B, C)), B, add(B, bis(B, C, A))), P = foot(I, B, C), Q = foot(I, C, A), R = foot(I, A, B), O = meet(A, P, B, Q); near(area(C, O, R), 0, '共点', 1e-9); const k = measured(P, Q, R, { A, B, C }); near(k[0] * k[1] * k[2], 1, '積'); near(len(A, R), len(A, Q), '接線'); });
test('練習5 外角と内角の二等分線の3交点は一直線上', () => { const e = bis(A, B, C), P = meet(A, add(A, [-e[1], e[0]]), B, C), Q = meet(B, add(B, bis(B, C, A)), C, A), R = meet(C, add(C, bis(C, A, B)), A, B); assert.ok(len(A, B) !== len(A, C)); near(area(P, Q, R), 0, '共線', 1e-7); near(len(B, P) / len(P, C), len(A, B) / len(A, C), '外角'); });
