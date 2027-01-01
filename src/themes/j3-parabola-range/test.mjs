import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j3-parabola-range');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 比例定数は分数で持ち、y は分子・分母の整数の計算で出す（math.js の式を使わない） */
const A = { u1: [1, 1], u2: [1, 2], d1: [-1, 1], d2: [-1, 2] }, LIM = { u1: 3, u2: 4, d1: 3, d2: 4 };
/** 変域を 1/n きざみで全部たどり、y のいちばん小さい値と大きい値をさがす */
const scan = ([c, d], p, q, n = 60) => { let lo = Infinity, hi = -Infinity; for (let i = Math.round(p * n); i <= Math.round(q * n); i++) { const y = c * i * i / (d * n * n) + 0; if (y < lo) lo = y; if (y > hi) hi = y; } return [lo, hi]; };
const pairs = L => { const o = []; for (let p = -L; p < L; p++) for (let q = p + 1; q <= L; q++) o.push([p, q]); return o; };
const S = (k, p, q, st, more = {}) => { const [i, j] = k[1] === '1' ? ['p', 'q'] : ['u', 'v']; return MA.fix(t, { ...MA.initState(t), k, [i]: p, [j]: q, st, ...more }); };
const txt = h => String(h).replace(/<[^>]+>/g, '').replace(/[${}]/g, '').replace(/\\leqq/g, '≦').replace(/\\to/g, '→');
const all = fn => { for (const k in A) for (const [p, q] of pairs(LIM[k])) fn(k, p, q); };

test('y の変域：変域を細かく全部たどって見つけた最小・最大と一致する（全部の p, q と4つの関数）', () => all((k, p, q) => {
  const r = m.solve(k, p, q), [lo, hi] = scan(A[k], p, q), at = `${k} ${p} ${q}`; near(r.y[0], lo, 1e-12, at); near(r.y[1], hi, 1e-12, at);
  const e = [scan(A[k], p, p)[0], scan(A[k], q, q)[0]]; assert.deepEqual([...r.ends], e, at); assert.deepEqual([...r.band], [...e].sort((a, b) => a - b), at);
  let zero = false; for (let i = p * 10; i <= q * 10; i++) if (i === 0) zero = true; assert.equal(r.zero, zero, at);
}));
test('両端の値だけの範囲：グラフがはみ出すのは、変域の途中に 0 があるときだけ。ぬけている範囲と、はみ出す x の幅も合う', () => all((k, p, q) => {
  const r = m.solve(k, p, q), [c, d] = A[k], n = 50, out = []; for (let i = p * n; i <= q * n; i++) { const y = c * i * i / (d * n * n); if (y < r.band[0] - 1e-12 || y > r.band[1] + 1e-12) out.push([i / n, y]); }
  const at = `${k} ${p} ${q}`; assert.equal(out.length > 0, r.turn, at); assert.equal(!!r.miss, r.turn, at);
  if (r.turn) { for (const [x, y] of out) { assert.ok(Math.abs(x) < r.out, at); assert.ok(y >= r.miss[0] - 1e-12 && y <= r.miss[1] + 1e-12, at); } near(Math.max(...out.map(o => o[0])), r.out, 1 / n + 1e-9, at); near(r.miss[1] - r.miss[0] + r.band[1] - r.band[0], r.y[1] - r.y[0], 1e-12, 'たすと正しい変域の幅'); }
}));
test('動く点：p から q まで後もどりせずに動き、その間にぬった y の範囲は、たどって見つけた範囲と一致する', () => all((k, p, q) => {
  near(m.run(p, q, 0), p, 1e-12, '始め'); near(m.run(p, q, 1), q, 1e-12, '終わり'); let prev = p, lo = Infinity, hi = -Infinity, zero = false;
  for (let i = 0; i <= 400; i++) { const x = m.run(p, q, i / 400); assert.ok(x >= prev - 1e-12); prev = x; if (Math.abs(x) < 1e-12) zero = true; const y = A[k][0] * x * x / A[k][1]; lo = Math.min(lo, y); hi = Math.max(hi, y); const g = m.span(k, p, x); if (x <= 0 || zero) { near(g[0], lo, .1, 'ぬった下'); near(g[1], hi, .1, 'ぬった上'); } }
  assert.equal(zero, p <= 0 && q >= 0, 'x=0 を通るか'); const g = m.span(k, p, q); near(lo, g[0], 1e-9, '下'); near(hi, g[1], 1e-9, '上');
}));
test('段階の説明・結果の欄・場合分けの数と言葉が、たどって見つけた値と合う', () => all((k, p, q) => {
  const at = `${k} ${p} ${q}`, [lo, hi] = scan(A[k], p, q), e = [scan(A[k], p, p)[0], scan(A[k], q, q)[0]], W = MA.stepsOf(t.params[1], S(k, p, q, 6)).map(txt), turn = p < 0 && q > 0, zero = p <= 0 && q >= 0, up = A[k][0] > 0;
  assert.ok(W[0].includes(`x が ${p} から ${q} まで`)); assert.match(W[3], e[0] === e[1] ? /いつも/ : /≦y≦|≦ y≦/, at); if (e[0] !== e[1]) assert.ok(W[3].includes(`${Math.min(...e)}≦ y≦ ${Math.max(...e)}`), W[3]);
  assert.ok(W[4].includes(turn ? `${e[0]}→0→${e[1]}` : `${e[0]}→${e[1]}`), W[4]); assert.equal(/折り返さない/.test(W[4]), !turn); if (!turn) assert.equal(/ふえる/.test(W[4]), e[1] > e[0], W[4]);
  assert.equal(/はみ出す/.test(W[5]), turn); if (turn) assert.ok(W[5].includes(up ? `0≦ y<${Math.min(...e)}` : `${Math.max(...e)}<y≦0`), W[5]); assert.equal(/変域の端にある/.test(W[5]), zero && !turn);
  assert.ok(W[6].includes(`${lo}≦ y≦ ${hi}`), W[6]); assert.equal(/は 0。/.test(W[6]), zero, W[6]); if (zero) assert.equal(/最小/.test(W[6]), lo === 0 && hi > 0, W[6]);
  const s = S(k, p, q, 6), r = t.readout(s).map(x => txt(x[1])); assert.equal(r[0], `${p}≦ x≦ ${q}`); assert.equal(r[2], `${lo}≦ y≦ ${hi}`); const v = [...r[1].matchAll(/=(-?[\d.]+)/g)].map(x => +x[1]); assert.deepEqual(v, e, at);
  const c = t.cases(s).groups[0].items.find(x => x.on); assert.equal(/ふくまない/.test(c.when), !zero, at); if (zero) { assert.equal(/^最小は \$0\$、/.test(c.then), lo === 0, at); const far = Math.abs(p) > Math.abs(q) ? 0 : 1; assert.equal(e[far], up ? hi : lo, '0 から遠い端の値'); }
}));
test('結果の欄の代入の式：表示された式を計算すると、その右の値になる', () => all((k, p, q) => { const r = t.readout(S(k, p, q, 3))[1][1]; for (const [, l, v] of r.matchAll(/\$([^$=]+)=(-?[\d.]+)\$/g)) { const g = /^(-?)(\\dfrac12\\times)?(\(-\d\)|\d)\^2$/.exec(l); assert.ok(g, l); const x = +g[3].replace(/[()]/g, ''); near((g[1] ? -1 : 1) * (g[2] ? .5 : 1) * x * x, +v, 1e-12, l); } }));
test('答えを先に出さない：y の変域と場合分けは最後の段階だけ。両端の値は段階3から', () => { for (let st = 0; st <= 6; st++) { const s = S('u1', -2, 3, st); assert.equal(t.readout(s).length, st < 3 ? 1 : st < 6 ? 2 : 3); assert.equal(t.cases(s).groups.length, st < 6 ? 0 : 1); } });
test('スライダー：p をふやすと q がおされ、q をへらすと p がおされて、いつも p<q。段階4の点は p から q までの間だけ', () => {
  for (const [k, i, j, L] of [['u1', 'p', 'q', 3], ['d2', 'u', 'v', 4]]) { const s = S(k, -2, 1, 6), set = o => MA.fix(t, Object.assign(s, o));
    for (let v = -L; v < L; v++) { set({ [i]: v }); assert.equal(s[i], v); assert.ok(s[j] > v && s[j] <= L); } for (let v = L; v > -L; v--) { set({ [j]: v }); assert.equal(s[j], v); assert.ok(s[i] < v && s[i] >= -L); }
    set({ [j]: 2 }); set({ [i]: -1 }); set({ st: 3 }); for (let u = .1; u < 1; u += .1) { set({ st: 3 + u }); near(s.x, m.run(-1, 2, MA.round(u, 3)), .051, '段階に合わせて進む'); } set({ st: 4 }); assert.equal(s.x, 2); set({ x: 0.5 }); assert.equal(s.x, .5); set({ x: 4 }); assert.equal(s.x, 2); set({ x: -4 }); assert.equal(s.x, -1); set({ st: 5 }); set({ st: 4 }); assert.equal(s.x, 2); }
  assert.equal(S('u1', -2, 3, '4', { x: '1.5' }).x, 1.5, 'アドレスの値は残る');
});

const ans = i => t.exercises[i].a.replace(/[${}]/g, '').replace(/\\leqq /g, '≦').replace(/\\leqq/g, '≦'), has = (i, [lo, hi]) => assert.ok(ans(i).includes(`${lo}≦ y≦${hi}`) || ans(i).includes(`${lo}≦y≦${hi}`) || ans(i).replace(/ /g, '').includes(`${lo}≦y≦${hi}`), `${lo} ${hi} / ${ans(i)}`);
test('練習1 y=2x²', () => { assert.deepEqual(scan([2, 1], 1, 3), [2, 18]); assert.deepEqual(scan([2, 1], -3, 2), [0, 18]); has(0, [2, 18]); has(0, [0, 18]); });
test('練習2 y=-3x²', () => { assert.deepEqual(scan([-3, 1], -2, 1), [-12, 0]); assert.deepEqual(scan([-3, 1], -4, -1), [-48, -3]); has(1, [-12, 0]); has(1, [-48, -3]); });
test('練習3 y=x²/4：両端の値は 1 と 4 だが、変域は 0 から', () => { assert.deepEqual([(-4) ** 2 / 4, 2 ** 2 / 4], [4, 1]); assert.deepEqual(scan([1, 4], -4, 2), [0, 4]); has(2, [0, 4]); });
test('練習4 変域から a と p を総当たりで求める', () => {
  const as = []; for (let n = -60; n <= 60; n++) { const [lo, hi] = scan([n, 12], -3, 2); if (Math.abs(lo + 6) < 1e-9 && Math.abs(hi) < 1e-9) as.push(n / 12); } assert.equal(as.length, 1); near(as[0], -2 / 3, 1e-12, 'a'); assert.match(ans(3), /a=-\\dfrac23/);
  const ps = []; for (let n = -40; n < 4; n++) { const [lo, hi] = scan([2, 1], n / 4, 1); if (lo === 0 && Math.abs(hi - 32) < 1e-9) ps.push(n / 4); } assert.deepEqual(ps, [-4]); assert.match(ans(3), /p=-4/); });
test('練習5 一次関数と変域が同じ', () => { const y = scan([3, 4], -2, 4); assert.deepEqual(y, [0, 12]); const hit = []; for (let b = 1; b <= 40; b++) for (let c = -80; c <= 80; c++) if (-2 * b / 4 + c / 4 === y[0] && 4 * b / 4 + c / 4 === y[1]) hit.push([b / 4, c / 4]); assert.deepEqual(hit, [[2, 4]]); assert.match(ans(4), /b=2,\\ c=4/); });
