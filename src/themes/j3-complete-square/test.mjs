import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t: T0, MA } = load('j3-complete-square');
const near = (a, b, e = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const shoe = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;
const inside = (p, q) => { const s = q.map((u, i) => { const v = q[(i + 1) % q.length]; return (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]); }); return s.every(v => v > 0) || s.every(v => v < 0); };
const same = (p, q, at) => p.forEach(x => assert.ok(q.some(y => dist(x, y) < 1e-9), at));
const ST = T0.params.find(p => p.key === 'st'), QP = T0.params.find(p => p.key === 'q'), PP = T0.params.find(p => p.key === 'p');
const all = fn => { for (const [p] of PP.options) for (const q of MA.range(QP.min, QP.max, QP.step)) fn(p, q, m.make(p, q), `p=${p} q=${q}`); };
/** 解の公式も平方の形も使わず、符号が変わる所を半分ずつせばめて解を求める */
const bisect = (f, a, b) => { const s = Math.sign(f(a)); assert.ok(s * f(b) < 0); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const roots = (b, c) => { const f = x => x * x + b * x + c, v = -b / 2; return [bisect(f, v - 100, v), bisect(f, v, v + 100)]; };
/** 画面の式（TeX）を数にもどす */
const val = s => { let t = s.replace(/\\textcolor\{[^{}]*\}/g, ''); for (let i = 0; i < 6; i++) t = t.replace(/\\sqrt\{([^{}]*)\}/g, '§($1)').replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); t = t.replace(/\\left|\\right/g, '').replace(/[{}]/g, '').replace(/([\d)])(?=[§(])/g, '$1*').replace(/§/g, 'Math.sqrt').replace(/\^/g, '**'); assert.match(t, /^[\d+\-*/().Mathsqr ]+$/, `読めない式 ${s} → ${t}`); return Function(`return ${t}`)(); };
const sides = e => e.split('=').map(val), tex = s => [...s.matchAll(/\$([^$]+)\$/g)].map(x => x[1]);

test('2つの解：もとの方程式の解を半分ずつせばめて求めた値と一致。図の正の解は正、もう一方は負', () => all((p, q, r, at) => { const [lo, hi] = roots(p, -q); near(r.neg, lo, 1e-9, at); near(r.x, hi, 1e-9, at); assert.ok(r.x > 0 && r.neg < 0, at); }));
test('面積：正方形と長方形を合わせると右辺の数。切って移しても同じ。角をたすと、できた正方形の面積', () => all((p, q, r, at) => {
  near(shoe(r.x2) + shoe(r.bar), q, 1e-9, at); near(shoe(r.bar), p * r.x, 1e-9, at); near(shoe(r.left) + shoe(r.right), shoe(r.bar), 1e-9, at); near(shoe(r.left), shoe(r.right), 1e-9, at); near(shoe(r.x2) + shoe(r.right) + shoe(r.top), q, 1e-9, at);
  near(shoe(r.corner), p * p / 4, 1e-9, at); near(shoe(r.big), q + shoe(r.corner), 1e-9, at); for (let i = 0; i < 4; i++) near(dist(r.big[i], r.big[(i + 1) % 4]), r.x + p / 2, 1e-9, at);
}));
test('4つの部品で、大きな正方形をすきまも重なりもなくうめる。角をのぞくと、角の所だけが空く', () => all((p, q, r, at) => { for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { const P = [-p / 2 + (i + .487) * r.r / 24, (j + .519) * r.r / 24], n = [r.x2, r.right, r.top].filter(b => inside(P, b)).length; assert.equal(n, inside(P, r.corner) ? 0 : 1, at); } }));
test('移す動き：形も大きさも変わらず、左の半分から始まって、正方形の上にぴったりのる', () => all((p, q, r, at) => { same(m.carry(r, 0), r.left, at); same(m.carry(r, 1), r.top, at); for (const u of MA.range(0, 1, .1)) { const c = m.carry(r, u); for (let i = 0; i < 4; i++) { near(dist(c[i], c[(i + 1) % 4]), dist(r.left[i], r.left[(i + 1) % 4]), 1e-9, at); } near(dist(c[0], c[2]), dist(r.left[0], r.left[2]), 1e-9, at); } }));
test('欠けた角の大きさは、右辺の数（x の長さ）を変えても変わらない', () => { for (const [p] of PP.options) { const A = MA.range(QP.min, QP.max).map(q => shoe(m.make(p, q).corner)); A.forEach(a => near(a, A[0])); } });
test('数直線：正方形の下の辺は −p/2 から正の解まで。2つの解は −p/2 から左右へ、1辺と同じだけ離れる', () => all((p, q, r, at) => { near(r.big[0][0], -p / 2, 1e-12, at); near(r.big[1][0], r.x, 1e-9, at); near(r.x + p / 2, r.r, 1e-9, at); near(-p / 2 - r.neg, r.r, 1e-9, at); near((r.x + r.neg) / 2, -p / 2, 1e-9, at); }));
test('段階の説明の式：全部の等式で左右が等しく、解は数で求めた値と一致。√ は簡単な形', () => all((p, q, r, at) => {
  const L = ST.steps({ p, q }), eq = (s, x) => tex(s).filter(e => e.includes('=')).map(e => e.replace(/x/g, '')).length; assert.equal(L.length, 8); assert.ok(eq(L[4]) >= 2 && eq(L[5]) >= 3);
  for (const [i, x] of [[1, r.x], [4, r.x], [5, r.x], [7, r.neg]]) for (const e of tex(L[i])) if (e.includes('=')) { const v = sides(e.replace(/\\textcolor\{[^{}]*\}/g, '').replace(/(\d)x/g, `$1*(${x})`).replace(/x/g, `(${x})`).replace(/^\{(.*)\}$/, '$1')); v.forEach(a => near(a, v[0], 1e-9, `${at} ${e}`)); }
  const last = s => val(tex(s).filter(e => e.startsWith('x=')).pop().split('=').pop()); near(last(L[5]), r.x, 1e-9, at); near(last(L[7]), r.neg, 1e-9, at);
  for (const x of L.join('').matchAll(/\\sqrt\{(\d+)\}/g)) for (let k = 2; k * k <= +x[1]; k++) assert.ok(x[1] % (k * k), `${at} √${x[1]} は簡単にできる`);
}));
test('確かめの表：代入した計算のとちゅうも結果も右辺の数。最後の段階だけで出す', () => all((p, q, r, at) => { assert.equal(T0.table({ p, q, st: 6 }), null); const R = T0.table({ p, q, st: 7 }).rows; [[r.x, R[0]], [r.neg, R[1]]].forEach(([x, [a, b]]) => { near(val(a.replace(/\$|x=/g, '')), x, 1e-9, at); near(val(b.label.replace(/\$/g, '')), q, 1e-9, at); near(+b.value.replace(/\$/g, ''), q, 0, at); assert.ok(!b.label.includes('='), '結果は押すまで見せない'); }); }));
test('図の文字：辺・面積・2つの解の文字が、図の長さと一致', () => all((p, q, r, at) => { const L = st => MA.render(T0, 0, { p, q, st }, 366, 329, 15).labels.concat(MA.render(T0, 0, { p, q, st }, 366, 329, 15).fixedLab).map(l => l.t), has = (A, v) => assert.ok(A.some(x => /^[-+\d\\]/.test(x) && !x.includes('x') && Math.abs(val(x) - v) < 1e-9), `${at} ${v} がない: ${A}`); has(L(4), p * p / 4); has(L(4), p / 2); has(L(5), r.r); has(L(5), r.R); for (const v of [r.x, r.neg, r.r, -r.r, -p / 2]) has(L(7), v); }));
test('画面に入る範囲：どの段階・途中でも、正方形・長方形・移している紙・数直線の点が全部入る', () => all((p, q, r, at) => { for (const [w, h] of [[366, 329], [860, 490], [560, 480]]) for (const st of MA.range(0, 7, .125)) { const v = T0.plots[0].view({ p, q, st }, w, h), P = [...(st <= 1 ? r.bar : []), ...(st > 1 && st <= 2 ? [...r.right, ...m.carry(r, MA.prog(st, 2, .2, .95))] : []), ...(st >= 2 ? r.big : []), ...(st > 6 ? [[r.neg, 0]] : []), ...r.x2]; P.forEach(c => assert.ok(c[0] >= v.x[0] && c[0] <= v.x[1] && c[1] >= v.y[0] && c[1] <= v.y[1], `${at} st=${st} ${w} ${c}`)); } }));

/** 2つの式が、いくつもの x で等しい（恒等式） */
const ident = (f, g) => MA.range(-6, 6, .7).forEach(x => near(f(x), g(x), 1e-9));
const sol = (b, c, A) => roots(b, c).forEach((x, i) => near(x, [...A].sort((u, v) => u - v)[i], 1e-9));
test('練習1 25, 5 と 49, 7', () => { ident(x => x * x + 10 * x + 25, x => (x + 5) ** 2); ident(x => x * x - 14 * x + 49, x => (x - 7) ** 2); });
test('練習2 2, -10', () => { sol(8, -20, [2, -10]); ident(x => x * x + 8 * x - 20, x => (x + 4) ** 2 - 36); });
test('練習3 3±√11', () => { sol(-6, -2, [3 + Math.sqrt(11), 3 - Math.sqrt(11)]); ident(x => x * x - 6 * x - 2, x => (x - 3) ** 2 - 11); });
test('練習4 (-5±√29)/2', () => { sol(5, -1, [(-5 + Math.sqrt(29)) / 2, (-5 - Math.sqrt(29)) / 2]); ident(x => x * x + 5 * x - 1, x => (x + 2.5) ** 2 - 29 / 4); });
test('練習5 a=10, b=-22：2つの解から連立方程式で求める', () => { const u = -5 + Math.sqrt(3), v = -5 - Math.sqrt(3), a = -(u * u - v * v) / (u - v), b = u * u + a * u; near(a, 10, 1e-9); near(b, -22, 1e-9); sol(10, 22, [u, v]); });
