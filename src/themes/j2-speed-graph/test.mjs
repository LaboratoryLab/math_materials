import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j2-speed-graph');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：式を使わず、0.5 分ごとに1歩ずつ進める。出る時刻までは止まり、着いたら止まる。from → to へ毎分 v m */
const H = .5, walk = (from, to, v, out, end) => { const r = [from]; let y = from; for (let i = 0; i * H < end; i++) { if (i * H >= out - 1e-9) y += Math.sign(to - from) * Math.min(v * H, Math.abs(to - y)); r.push(y); } return r; };
const KS = [['ch', MA.range(2, 14, 1)], ['me', MA.range(2, 14, 3)]], key = k => k === 'ch' ? 'a' : 'b', bro = walk(0, 1200, 60, 0, 30), old = (k, a) => k === 'ch' ? walk(0, 1200, 120, a, 30) : walk(1200, 0, 120, a, 30);
/** 2つの記録の前後が入れかわる（または同じになる）最初の時刻。兄が出る前と、弟が駅に着いたあとは数えない */
const meet = (k, a) => { const o = old(k, a), g = i => o[i] - bro[i], s = Math.sign(g(a / H)); for (let i = a / H; i * H <= 20; i++) if (Math.sign(g(i)) !== s) return i * H; return null; };
const st = o => MA.fix(t, { ...MA.initState(t), ...o }), ev = (T, x) => Function('x', 'return ' + T.replace(/\\times/g, '*').replace(/(\d)\(/g, '$1*(').replace(/(\d)x/g, '$1*x'))(x);

test('2人の位置が、1歩ずつ進めた記録と一致（全部の出発時刻、0〜30分）', () => { for (const [k, as] of KS) for (const a of as) { const o = old(k, a); for (let i = 0; i <= 60; i++) { near(m.pos1(i * H), bro[i], 1e-9, '弟'); near(m.pos2(k, a, i * H), o[i], 1e-9, `兄 ${k} a=${a} x=${i * H}`); } } });
test('追いつく・出会う時刻と場所が、記録で前後が入れかわる所と一致。追いつけない境目は10分後', () => {
  for (const [k, as] of KS) for (const a of as) { const c = m.cross(k, a), w = meet(k, a); if (w === null) { assert.equal(c, null); assert.ok(k === 'ch' && a > 10); } else { near(c.x, w, 1e-9, `${k} a=${a}`); near(c.y, bro[w / H], 1e-9, '場所'); near(c.y, old(k, a)[w / H], 1e-9, '場所'); } }
  const last = MA.range(2, 14, 1).filter(a => meet('ch', a) !== null).at(-1); assert.equal(last, m.limit); assert.equal(meet('ch', last), 20);
  for (const a of MA.range(2, 14, 1)) assert.deepEqual([...t.cases(st({ st: 7, a })).groups[0].items].map(i => i.on), [a < last, a === last, a > last]);
});
test('同じ場所を通る時刻と横の差が、記録でその場所に初めて着く時刻と一致', () => { for (const a of MA.range(2, 14, 1)) for (const p of MA.range(0, 1200, 120)) { const o = old('ch', a), f = r => r.findIndex(y => y >= p - 1e-9) * H, want = [f(bro), p ? f(o) : a]; assert.deepEqual([...m.pass(a, p)], want); const r = t.readout(st({ st: 6, a, p })).map(x => +/\$([\d.]+)\$/.exec(x[1])[1]); assert.deepEqual([...r], [...want, Math.abs(want[0] - want[1])]); } });
test('段階の説明にある式と答えが、記録と一致', () => { const ps = t.params.find(p => p.type === 'step');
  for (const [k, as] of KS) for (const a of as) { const L = ps.steps(st({ k, [key(k)]: a })), o = old(k, a), e1 = /y=(60x)\$/.exec(L[2])[1], e2 = /y=([^$]*\(x-\d+\))\$/.exec(L[3])[1], w = meet(k, a); assert.equal(L.length, k === 'ch' ? 8 : 7);
    for (let x = a; x <= Math.min(20, a + 10); x += H) { near(ev(e1, x), bro[x / H], 1e-9, e1); near(ev(e2, x), o[x / H], 1e-9, e2); }
    const q = /\$(60x)=([^$]*)\$ から \$x=(\d+)\$/.exec(L[5]); if (w === null) assert.ok(!q && L[5].includes(`$${1200 - o[40]}$ m`)); else { assert.equal(+q[3], w); near(ev(q[1], w), ev(q[2], w), 1e-9, L[5]); }
    assert.ok(L[0].includes(`$${bro[a / H]}$ m`)); if (k === 'me') { const z = /\$(60x\+[^=]*)=1200\$ からも \$x=(\d+)\$/.exec(L[6]); assert.equal(+z[2], w); near(ev(z[1], w), 1200, 1e-9, L[6]); near(bro[w / H] + (1200 - o[w / H]), 1200, 1e-9, '和'); } } });
test('結果の欄の式と値が、どの段階・時刻でも記録と一致', () => { for (const [k, as] of KS) for (const a of as) for (const n of [2, 3, 4, 5]) for (const x of MA.range(0, 20, .5)) { const s = st({ k, [key(k)]: a }); MA.fix(t, Object.assign(s, { st: n })); MA.fix(t, Object.assign(s, { x })); assert.equal(s.x, x); const R = t.readout(s), v = i => /^\$([^$]*)\$/.exec(R[i][1])[1], chk = (e, w) => { for (const p of e.split('=')) near(ev(p, x), w, 1e-9, e); }; chk(v(0), bro[x / H]); if (n > 2) chk(v(1), old(k, a)[x / H]); if (n > 3) chk(v(2), Math.abs(bro[x / H] - old(k, a)[x / H])); } });
test('段階を進めると、時刻はその段階で見る所に止まり、止まったあとはスライダーが効く。兄の出発を変えると見る時刻も合う', () => {
  for (const [k, as] of KS) for (const a of as) { const s = st({ k, [key(k)]: a }), set = o => MA.fix(t, Object.assign(s, o)), S = n => m.stop(k, n, a, s.p), far = k === 'ch' ? 8 : 7; near(s.x, a, 1e-9, '始め');
    for (let n = 1; n < far; n++) { let prev; for (let u = .02; u < 1; u += .02) { set({ st: n - 1 + u }); assert.ok(s.x >= 0 && s.x <= 24); if (prev !== undefined && u > .32) assert.ok(s.x >= prev - 1e-9 || n === 6 || n === 7 || n === 4 || n === 5 && S(5) < S(4), `前へ ${k} ${n}`); prev = s.x; } near(prev, S(n), .05, '止まる前と続いている'); set({ st: n }); near(s.x, S(n), 1e-9, `止まる所 ${k} ${n}`); if (n !== 6) { set({ x: 3.5 }); assert.equal(s.x, 3.5); set({ x: S(n) }); } }
    set({ st: 5 }); const b = as[(as.indexOf(a) + 1) % as.length]; set({ [key(k)]: b }); near(s.x, meet(k, b) ?? 20, 1e-9, '交点へ合わせる'); set(MA.pick(t, s, t.params[0], k === 'ch' ? 'me' : 'ch').set); assert.equal(s.st, 0); near(s.x, s.k === 'ch' ? s.a : s.b, 1e-9, '場面を変えたあと'); }
  for (let n = 0; n < 8; n++) near(st({ st: n }).x, m.stop('ch', n, 6, 240), 1e-9, 'アドレスで段階だけ');
});
test('図：道の上の2人とグラフの点が同じ高さ、道の長さとグラフの縦の長さが同じ', () => { for (const [w, h, fs] of [[366, 358, 15], [900, 490, 22]]) for (const [k, as] of KS) for (const a of as) { const s = st({ k, [key(k)]: a }); MA.fix(t, Object.assign(s, { st: 4 })); const g = MA.render(t, 0, s, w, h, fs); g.svg(); const at = n => g.labs.find(l => l.t === n && l.px < 6.5 * fs); near(at('弟').py, g.Y(bro[s.x / H]), .2, '弟の高さ'); near(at('兄').py, g.Y(old(k, a)[s.x / H]), .2, '兄の高さ'); } });

const first = (f, g, end, h = .25) => { for (let x = h; x <= end; x += h) if (Math.abs(f(x) - g(x)) < 1e-9) return x; }, go = (v, out) => x => x <= out ? 0 : v * (x - out);
test('練習1 妹と姉', () => { const a = go(50, 0), b = go(80, 6); assert.equal(first(a, b, 60), 16); assert.equal(a(16), 800); for (let x = 6; x < 40; x++) near(80 * x - 480, b(x), 1e-9, x); });
test('練習2 向かい合う', () => { let p = 0, q = 1800, n = 0, at10; while (p < q) { p += 70; q -= 50; n++; if (n === 10) at10 = q - p; } assert.equal(at10, 600); assert.equal(n, 15); assert.equal(p, q); });
test('練習3 橋を通る時間の差、兄が着いたときの弟', () => { const r = (v, d) => { let y = 0, n = 0; while (y < d) { y += v; n++; } assert.equal(y, d); return n; }; assert.equal(r(60, 900) - r(90, 900), 5); assert.equal(1800 - 60 * r(90, 1800), 600); });
test('練習4 学校までに追いつく境目', () => { const ok = MA.range(1, 24, .5).filter(a => { const f = go(60, 0), g = go(150, a); return MA.range(a, 25, .05).some(x => g(x) >= f(x) - 1e-6); }); assert.equal(ok.at(-1), 15); });
test('練習5 買い物をしてもどる姉と妹', () => { const sis = x => x <= 15 ? 80 * x : x <= 20 ? 1200 : 1200 - 80 * (x - 20), yo = go(40, 14), hit = MA.range(.25, 34.75, .25).filter(x => Math.abs(sis(x) - yo(x)) < 1e-9); assert.deepEqual([...hit], [28]); assert.equal(yo(28), 560); });
