import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-subtraction');
/** 別の方法：数直線の上を1目盛りずつ歩いて数える（右へ1歩で +1、左へ1歩で −1）。ひき算もたし算も使わない */
const walk = (from, to) => { let n = 0, x = from; while (x < to) { x++; n++; } while (x > to) { x--; n--; } return n; };
const go = (from, n) => { let x = from; for (let i = 0; i < Math.abs(n); i++) n > 0 ? x++ : x--; return x; };
const all = f => { for (const a of MA.range(-5, 5)) for (const b of MA.range(-5, 5)) f(a, b, `a=${a} b=${b}`); };
const strip = h => h.replace(/[$\\{}]/g, '').replace(/,\s*/g, ','), N = v => v > 0 ? '+' + v : String(v), B = v => v ? `(${N(v)})` : '0';
const KEYS = t.params.find(p => p.key === 'k').options.map(o => o[0]), SP = t.params.find(p => p.type === 'step'), LINES = ['dist', 'slide', 'turn', 'inv'];
/** 説明 k の、数の組 a, b の状態。「数の並び」は、ひかれる数が正のときだけ */
const S = (k, a, b, st = 0) => MA.fix(t, { ...MA.initState(t), k, a, b, c: Math.max(a, 1), st }), ok = (k, a) => k !== 'seq' || a >= 1;
const steps = s => MA.stepsOf(SP, s).map(strip), each = f => all((a, b, at) => KEYS.forEach(k => ok(k, a) && f(k, a, b, `${k} ${at}`)));
const SIZES = [[366, 358, 15], [860, 490, 22]];

test('答え：ひく数から、ひかれる数まで歩いた歩数と一致。符号を変えた数だけ、ひかれる数から歩いても同じ所に着く（121通り）', () => all((a, b, at) => {
  const w = walk(b, a); assert.equal(m.diff(a, b), w, at); assert.ok(Object.is(m.flip(b), walk(b, 0)), at); assert.equal(go(a, m.flip(b)), w, at); assert.equal(m.zone(b), w > a ? 0 : w === a ? 1 : 2, at); }));
test('8通りの説明が、どれも同じ式と答えで終わる。答えは、上の式には最後の段階だけ出る', () => { assert.equal(KEYS.length, 8); each((k, a, b, at) => {
  const w = walk(b, a), o = walk(b, 0), L = steps(S(k, a, b)), q = `${B(a)}-${B(b)}`; assert.ok(L.length >= 3 && L.length <= 5, at); assert.ok(L.at(-1).endsWith(`${q}=${B(a)}+${B(o)}`), `${at} ${L.at(-1)}`);
  for (let i = 0; i < L.length; i++) { const e = strip(t.expr(S(k, a, b, i)).replaceAll("<wbr>", "")); assert.equal(e, i < L.length - 1 ? q : `${q}=${B(a)}+${B(o)}=${N(w)}`, at); assert.doesNotMatch(L[i], /\+-|--|\(0\)| -\d+ 枚/, `${at} ${L[i]}`); } }); });
test('はじめの例：知っている正の数のひき算から始まり、計算が正しい', () => { const X = k => steps(S(k, 2, -3)); for (const k of ['dist', 'slide', 'card', 'inv']) assert.ok(X(k)[0].includes('5-3'), k); assert.equal(walk(3, 5), 2); assert.equal(walk(5, 7), 2); assert.ok(X('slide')[1].includes('7-5=2')); assert.equal(go(3, 2), 5); assert.ok(X('inv')[0].includes('3+2=5')); assert.equal(go(5, -3), 2); assert.ok(X('turn')[0].includes('左へ 3')); });
test('距離・反対向き・たし算の逆：向きと歩数と着く所', () => all((a, b, at) => {
  const w = walk(b, a), o = walk(b, 0), D = steps(S('dist', a, b)), T = steps(S('turn', a, b)), I = steps(S('inv', a, b)), side = v => `${v > 0 ? '右' : '左'}へ ${Math.abs(v)}`;
  if (w) { assert.ok(D[1].includes(side(w)) && D[1].includes(`答えは ${N(w)}。`), at); assert.ok(I[3].includes(side(w)) && I[3].includes(`たす数は ${N(w)}。`), at); } else assert.ok(D[1].includes('答えは 0。') && I[3].includes('たす数は 0。'), at);
  assert.equal(go(b, w), a, 'たし算の逆'); if (b) { assert.ok(D[2].includes(side(o)) && D[2].includes(N(o)), at); assert.ok(T[1].includes(side(b)), at); assert.ok(T[2].includes(side(o)) && T[2].includes(`${N(w)} が、答え`), at); assert.equal(go(a, o), w); assert.ok(I[2].includes(`「${B(b)} に何をたすと ${B(a)} になるか」`), at); } }));
test('数の並び：どの行も正しく、となりの行と 1 ずつちがう。知っている行は、0 以上の数だけのひき算', () => { for (const a of MA.range(1, 5)) for (const b of MA.range(-5, 5)) { const R = m.rows(a, b), at = `a=${a} b=${b}`, L = steps(S('seq', a, b));
  assert.ok(R.known >= 2, at); assert.equal(R.subs[R.goal], b); assert.equal(R.subs[R.zero], 0); R.subs.forEach((v, i) => { if (i) assert.equal(Math.abs(walk(R.subs[i - 1], v)), 1, at); const d = walk(v, a); assert.equal(i < R.known, v >= 0 && d >= 0, at); if (i) assert.equal(walk(walk(R.subs[i - 1], a), d), -walk(R.subs[i - 1], v), at); });
  assert.ok(L[1].includes(b < 0 ? '1 へると、答えは 1 ふえる' : '1 ふえると、答えは 1 へる')); if (b) assert.equal(walk(0, go(a, walk(b, 0))), walk(b, a), at);
  const g = MA.render(t, 0, S('seq', a, b, 2), 366, 358, 15), ys = [...new Set((g.fixedLab || []).filter(l => l.t === '=').map(l => Math.round(l.py)))]; assert.equal(ys.length, R.subs.length, at); } });
test('カード：1枚ずつ取りのぞいて数えた残りが、答えと同じ。0 の組は、足りない分だけ', () => all((a, b, at) => { const K = m.cards(a, b), H = [...Array(K.p).fill(1), ...Array(K.q).fill(-1)], sum = l => l.reduce((u, v) => go(u, v), 0), one = b < 0 ? -1 : 1; assert.equal(sum(H), a, at); const had = H.filter(v => v === one).length;
  for (let i = 0; i < K.n; i++) H.push(1, -1); assert.equal(sum(H), a, '0 の組を入れても変わらない'); for (let i = 0; i < K.take; i++) { const j = H.indexOf(one); assert.ok(j >= 0, `取るカードがない ${at}`); H.splice(j, 1); } assert.equal(sum(H), walk(b, a), at); assert.equal(Math.abs(sum(H)), H.length, '残りは1種類だけ'); assert.equal(K.n, Math.max(0, Math.abs(b) - had), at);
  const L = steps(S('card', a, b)); if (b) assert.ok(L[3].includes(walk(b, a) ? ` ${H.length} 枚` : ' 0 枚'), `${at} ${L[3]}`); if (K.n) assert.ok(L[2].includes(`${K.n} 組`), at); }));
test('お金・気球：取りのぞくときも、反対のものをふやすときも、同じ答え', () => all((a, b, at) => { const { p, q } = m.stock(a, b), n = Math.abs(b); assert.ok(p >= 0 && q >= 0 && p <= 10 && q <= 10, at); assert.equal(walk(q, p), a, at); assert.ok((b < 0 ? q : p) >= n || !b, `取りのぞく分が足りない ${at}`);
  const A = b < 0 ? walk(q - n, p) : walk(q, p - n), Z = b < 0 ? walk(q, p + n) : walk(q + n, p); assert.equal(A, walk(b, a), at); assert.equal(Z, walk(b, a), at); const L = steps(S('debt', a, b)), G = steps(S('ball', a, b)); assert.ok(L[0].endsWith(`合わせて ${N(a)}。`), at); if (b) { assert.ok(L[1].endsWith(`合わせて ${N(A)}。`), at); assert.ok(G[1].endsWith(`高さは ${N(A)}。`) && G[1].includes(A > a ? '上がって' : '下がって'), at); } }));
test('ずらす：両方に同じ数をたすと、差は同じで、ひく数が 0 になる', () => all((a, b, at) => { const o = walk(b, 0), A = go(a, o), Z = go(b, o); assert.equal(Z, 0); assert.equal(walk(Z, A), walk(b, a), at); assert.ok(Math.abs(A) <= 10); if (b) assert.ok(steps(S('slide', a, b))[3].includes(`両方に ${B(o)} をたす`), at); }));
test('全部の説明・数の組・段階の途中で図がかけて、枠の中に収まる', () => { let n = 0; each((k, a, b, at) => { const L = steps(S(k, a, b)).length - 1; for (let st = 0; st <= L; st += .25) for (const [w, h, f] of SIZES) { const s = S(k, a, b, st), g = MA.render(t, 0, s, w, h, f), v = g.svg(); assert.doesNotMatch(v, /NaN|undefined|Infinity|null/, `${at} ${st}`); n++;
  for (const l of g.fixedLab || []) { const W = [...String(l.t)].reduce((u, c) => u + (/[ -~]/.test(c) ? .5 : 1), 0) * f * (l.o.size || 1) / 2, c = l.o.anchor === 'l' ? l.px + W : l.o.anchor === 'r' ? l.px - W : l.px; assert.ok(c - W > -2 && c + W < w + 2 && l.py > 4 && l.py < h - 3, `文字「${l.t}」が枠の外 ${at} st=${st} ${w}`); } } }); assert.ok(n > 10000); });
test('答えの数は、答えを出す段階より前の図には出ない', () => { const first = { dist: 1, card: 3, turn: 2, inv: 3, debt: 1, ball: 1, slide: 4 }; for (const [k, i] of Object.entries(first)) all((a, b, at) => { const w = walk(b, a), g = MA.render(t, 0, S(k, a, b, i - 1), 366, 358, 15), hit = (g.fixedLab || []).some(l => l.t === N(w)); if (Math.abs(w) > 5 && w !== a && w !== b && Math.abs(w) !== 10 && !(k === 'turn' && w === go(a, b)) && !(k === 'slide')) assert.ok(!hit, `${k} ${at}`); }); });
test('スライダーを動かすと段階は最初に戻る。説明を切り替えても、数はそのまま', () => { const P = k => t.params.find(p => p.key === k); for (const k of KEYS) { const s = S(k, 2, -3, 2), q = MA.slide(t, s, P('b'), -4), n = MA.fix(t, { ...s, ...q.set }); assert.equal(n.st, 0); assert.equal(n.b, -4); }
  for (const x of KEYS) for (const y of KEYS) { const s = S(x, 4, -2, 2), n = MA.fix(t, { ...s, ...MA.pick(t, s, P('k'), y).set }), v = n.k === 'seq' ? n.c : n.a; assert.deepEqual([v, n.b], [4, -2], `${x}→${y}`); if (x !== y) assert.equal(n.st, 0); } });

/** 解答の文から「式=値」を全部ひろい、式の数を1つずつ歩いて足しひきした値とくらべる */
const ans = i => strip(t.exercises[i].a), calc = q => { const k = q.match(/^(?:\(([+-]\d+)\)|(0))([+-])(?:\(([+-]\d+)\)|(0))$/); const x = +(k[1] ?? 0), y = +(k[4] ?? 0); return k[3] === '+' ? go(x, y) : walk(y, x); };
const eqs = i => [...ans(i).matchAll(/((?:\([+-]\d+\)|0)[+-](?:\([+-]\d+\)|0))(?==)/g)].map(r => r[1]), vals = i => [...ans(i).matchAll(/=([+-]\d+)/g)].map(r => +r[1]);
test('練習1', () => { const Q = [...strip(t.exercises[0].q).matchAll(/\(\d\) (\S+?)(?=　|<br>|$)/g)].map(r => calc(r[1])); assert.deepEqual(Q, [9, -9, 5, 8]); assert.deepEqual(eqs(0).map(calc), Q); assert.deepEqual(vals(0), Q); });
test('練習2', () => { const w = walk(-5, -1); assert.equal(w, 4); assert.ok(ans(1).includes('右へ 4 進む') && ans(1).includes('(-1)-(-5)=+4')); assert.equal(calc('(-1)-(-5)'), 4); const o = t.exercises[1].show; assert.deepEqual([o.a, o.b], [-1, -5]); });
test('練習3', () => { assert.equal(walk(-6, 5), 11); assert.equal(walk(-6, -9), -3); assert.deepEqual(eqs(2).map(calc), [11, 11, -3, -3]); assert.deepEqual(vals(2), [11, -3]); });
test('練習4', () => { assert.equal(walk(-3, -8), -5); assert.equal(go(-8, -3), -11); assert.ok(ans(3).includes('左へ 5 ') && ans(3).split('答えは -5').length === 3 && ans(3).includes('5 枚残る')); });
test('練習5 20通りの総当たり', () => { const K = [-6, -2, 0, 3, 5], R = K.flatMap(a => K.filter(b => b !== a).map(b => [a, b, walk(b, a)])); assert.equal(R.length, 20); const mx = Math.max(...R.map(r => r[2])); assert.deepEqual(R.filter(r => r[2] === mx), [[5, -6, 11]]); assert.deepEqual(R.filter(r => r[2] === 5), [[3, -2, 5], [5, 0, 5]]); });
