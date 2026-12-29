import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-axis-vertex');
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const AS = [-2, -1, -.5, .5, 1, 2], R = MA.range(-3, 3, .5);
/** 3点の値から係数を決める（展開を使わない） */
const fit = f => { const [l, o, r] = [f(-1), f(0), f(1)]; return [(l + r) / 2 - o, (r - l) / 2, o]; };
/** 三分探索で頂点を探す（平方完成を使わない） */
const top = (f, s) => { let l = -20, h = 20; for (let i = 0; i < 200; i++) { const a = l + (h - l) / 3, b = h - (h - l) / 3; s * f(a) < s * f(b) ? h = b : l = a; } return [(l + h) / 2, f((l + h) / 2)]; };
test('b, c を動かしたときの頂点が探索と一致し、y=-ax²+c の上にある', () => {
  for (const a of AS) for (const b of R) for (const c of R) { const f = x => a * x * x + b * x + c, [x, y] = top(f, Math.sign(a)), v = m.vertex(a, b, c); near(v.p, x, '頂点x', 1e-5); near(v.q, y, '頂点y', 1e-8); near(m.path(a, c)(x), y, '通り道', 1e-4); near(f(x - 1), f(x + 1), '軸で対称', 1e-4); }
});
test('c を動かすと上下だけ、b を動かしても (0, c) は動かない', () => { for (const a of AS) for (const b of R) { const v = m.vertex(a, b, 0); for (const c of R) { const w = m.vertex(a, b, c); near(w.p, v.p, '横'); near(w.q - v.q, c, '縦'); near(m.value(a, b, c, 0), c, 'y切片'); } } });
test('段階：高さが c の2点を刻みで探すと、その真ん中が探索した頂点の x になる', () => {
  for (const a of AS) for (const b of R) { const f = x => a * x * x + b * x, zs = []; for (let i = -64 * 7; i <= 64 * 7; i++) if (Math.abs(f(i / 64)) < 1e-12) zs.push(i / 64); const L = [...new Set(m.level(a, b))].sort((x, y) => x - y); assert.deepEqual(zs.map(v => v + 0), [...L].map(v => v + 0), `a=${a} b=${b}`); near((L[0] + L[L.length - 1]) / 2, top(f, Math.sign(a))[0], '真ん中', 1e-5); }
});
test('段階：y=ax² をすべらせると、出発は原点が頂点、最後は3点の値から決めた係数が a, b, c に一致。途中も形は同じ', () => {
  for (const a of AS) for (const b of R) for (const c of R) { fit(m.slide(a, b, c, 1)).forEach((v, i) => near(v, [a, b, c][i], '最後')); fit(m.slide(a, b, c, 0)).forEach((v, i) => near(v, [a, 0, 0][i], '最初')); near(fit(m.slide(a, b, c, .37))[0], a, '開き方'); }
});
/** 表示の TeX を数に直して、平方完成の式がもとの式と同じ値になるか */
const val = (tex, x) => { let q = tex.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\^\{?2\}?/g, '**2').replace(/([\d)])(?=[x(])/g, '$1*').replace(/^-/, '-1*').replace(/x/g, `(${x})`); return Function('return ' + q)(); };
test('平方完成の表示が、もとの式と同じ値（全目盛り）', () => { for (const a of AS) for (const b of R) for (const c of R) { const [, l, r] = t.readout(MA.fix(t, { ...MA.initState(t), a, b, c, st: 4 }))[0][1].replace(/\$/g, '').split('='); for (const x of [-2, 0, 1, 3]) { near(val(l, x), a * x * x + b * x + c, `${l} (${x})`); near(val(r, x), a * x * x + b * x + c, `${r} (${x})`); } } });
test('段階×文字の全部で図がかける。軸・頂点・平方完成は、理由を見た段階から出る', () => {
  for (const a of AS) for (const b of R) for (const c of R) for (const st of [0, .5, 1, 1.5, 2, 2.5, 3, 3.3, 3.7, 4]) for (const path of st === 4 ? [false, true] : [false]) {
    const s = MA.fix(t, { ...MA.initState(t), a, b, c, st, path }), h = MA.render(t, 0, s, 366, 366, 15).svg(); assert.doesNotMatch(h, /NaN|undefined/, JSON.stringify(s)); assert.equal(h.includes('頂点'), st > 2.5, `頂点 ${st}`); assert.equal(t.readout(s).length, st < 2 ? 0 : st < 3 ? 1 : st < 4 ? 2 : 3);
  }
});
test('練習1', () => { const f = x => -x * x + 6 * x - 5, [x, y] = top(f, -1); near(x, 3, '軸', 1e-5); near(y, 4, '頂点'); near(f(1), 0, '共有点'); near(f(5), 0, '共有点'); });
test('練習2', () => { const f = x => 2 * x * x + 8 * x + 3, [x, y] = top(f, 1); near(x, -2, '軸', 1e-5); near(y, -5, '頂点'); });
test('練習3', () => { const f = x => x * x - 5 * x + 4, [x, y] = top(f, 1); assert.deepEqual([...MA.range(-10, 10, .5)].filter(v => Math.abs(f(v) - 4) < 1e-9), [0, 5]); near(x, 5 / 2, '軸', 1e-5); near(y, -9 / 4, '頂点'); });
test('練習4', () => { const h = []; for (const b of MA.range(-10, 10, 1)) for (const c of MA.range(-10, 10, 1)) { const f = x => x * x + b * x + c; if (Math.abs(f(1) - 3) < 1e-9 && Math.abs(top(f, 1)[0] - 2) < 1e-4) h.push([b, c]); } assert.deepEqual(h, [[-4, 6]]); near(top(x => x * x - 4 * x + 6, 1)[1], 2, '頂点'); });
test('練習5', () => { const d = k => { const [x, y] = top(t => t * t + 2 * k * t + 3, 1); return y - 2 * x; }; assert.deepEqual([...MA.range(-10, 10, .5)].filter(k => Math.abs(d(k)) < 1e-4), [-1, 3]); for (const k of [-2, -1, 0, 3]) { const [x, y] = top(t => t * t + 2 * k * t + 3, 1); near(y, -x * x + 3, '曲線', 1e-4); } });
