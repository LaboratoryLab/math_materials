import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-projection'), PI = Math.PI, { W, H, L, DP, R } = m, KEYS = Object.keys(m.SOLID), POLY = KEYS.filter(k => m.SOLID[k].V), TH = MA.range(0, 90, 5);
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
/** 別の方法：点が立体の中にあるかを、形の式だけで決める（e > 0 なら、表面から少し中） */
const IN = {
  cone: ([x, y, z], e) => z > e && z < H - e && Math.hypot(x, y) < R * (1 - z / H) - e, cyl: ([x, y, z], e) => z > e && z < H - e && Math.hypot(x, y) < R - e, ball: ([x, y, z], e) => Math.hypot(x, y, z - R) < R - e,
  pyr: ([x, y, z], e) => z > e && Math.max(Math.abs(x), Math.abs(y)) < W / 2 * (1 - z / H) - e, tent: ([x, y, z], e) => z > e && Math.abs(x) < L / 2 - e && Math.abs(y) < W / 2 * (1 - z / H) - e,
  box: ([x, y, z], e) => z > e && z < H - e && Math.abs(x) < DP / 2 - e && Math.abs(y) < W / 2 - e, post: ([x, y, z], e) => z > e && z < H - e && y > -W / 2 + e && x < DP / 2 - e && (DP / 2 - x) / DP + (y + W / 2) / W < 1 - e
};
/** 真上から見て時計まわりに th 度回した立体の中か。点のほうを逆に回して調べる */
const inside = (k, th, [x, y, z], e = 1e-4) => { const a = Math.atan2(y, x) + th * PI / 180, r = Math.hypot(x, y); return IN[k]([r * Math.cos(a), r * Math.sin(a), z], e); };
/** 点 p から見る人のほうへ進むと、立体の中を通るか（＝かくれている） */
const blocked = (k, th, p, e) => { for (let s = .004; s < 9; s += .004) if (inside(k, th, p.map((v, i) => v + s * e[i]), 1e-3)) return true; return false; };
/** 面がちょうど真横向きのとき：かくれた辺が、図の上で見える線とぴったり重なる（実線が上にかかれる）か */
const under = (S, p, az, el) => { const c = MA.cam(az, el), u = c(p); return S.vis.some(l => l.some((a, i) => { if (!i) return false; const A = c(l[i - 1]), B = c(a), d = [B[0] - A[0], B[1] - A[1]], q = d[0] ** 2 + d[1] ** 2, k = q ? MA.clamp(((u[0] - A[0]) * d[0] + (u[1] - A[1]) * d[1]) / q, 0, 1) : 0; return Math.hypot(A[0] + k * d[0] - u[0], A[1] + k * d[1] - u[1]) < 1e-6; })); };
const samples = (ls, n = 7) => ls.flatMap(l => l.length === 2 ? MA.range(1, n - 1).map(i => l[0].map((v, j) => v + (l[1][j] - v) * i / n)) : l.filter((_, i) => i % 9 === 4));
test('見える線・かくれた線：線の上の点から見る人のほうへ進み、立体の中を通るか（または見える線と重なるか）どうかと一致', () => {
  let n = 0; for (const k of KEYS) for (const th of k in { cone: 1, cyl: 1, ball: 1 } ? [0] : [0, 15, 30, 65, 85]) for (const [az, el] of [[40, 24], [40, 60], [0, 30], [20, 8]].map(a => a.map(v => v * PI / 180))) {
    const S = m.look(k, th, az, el), e = [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
    for (const p of samples(S.vis)) { assert.ok(!blocked(k, th, p, e), `${k} th=${th} 見えるはず ${p}`); n++; } for (const p of samples(S.hid)) { assert.ok(blocked(k, th, p, e) || under(S, p, az, el), `${k} th=${th} az=${az} el=${el} かくれるはず ${p}`); n++; }
  } assert.ok(n > 1500);
});
test('立面図・平面図の破線は、正面・真上から見てかくれた辺。実線は見える辺', () => {
  for (const k of POLY) for (const th of [10, 30, 40, 75]) for (const [el, e] of [[0, [1, 0, 0]], [PI / 2, [0, 0, 1]]]) { const S = m.look(k, th, 0, el); for (const p of samples(S.vis)) assert.ok(!blocked(k, th, p, e), `${k} ${th}`); for (const p of samples(S.hid)) assert.ok(blocked(k, th, p, e) || under(S, p, 0, el), `${k} ${th} 破線 ${p}`); }
});
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
test('立面図・平面図の外側の形の面積：立体を細かい点で調べ、正面・真上から重なって見える所を数えた面積と一致', () => {
  const d = .06; for (const k of KEYS) for (const th of [0, 30, 45, 90]) { let F = 0, T = 0; const g = MA.range(-3.03, 2.97, d).map(v => v + .003), z = MA.range(.03, 4.77, d);
    for (const y of g) { for (const c of z) if (g.some(x => inside(k, th, [x, y, c], 0))) F++; for (const x of g) if (z.some(c => inside(k, th, [x, y, c], 0))) T++; }
    near(F * d * d, area(m.flat(k, th, 'front').fill), .5, `${k} ${th} 立面図`); near(T * d * d, area(m.flat(k, th, 'top').fill), .5, `${k} ${th} 平面図`); }
});
/** 図を、外側の形と、中の線の数で表す */
const sign = (k, dir) => { const F = m.flat(k, 0, dir), on = p => F.fill.some((a, i) => { const b = F.fill[(i + 1) % F.fill.length]; return Math.abs(dist(a, p) + dist(p, b) - dist(a, b)) < 1e-3; }), inner = [...F.vis, ...F.hid].filter(l => !on(l[0].map((v, i) => v + (l[1][i] - v) * .37))); return { F, inner: inner.length }; };
test('組ごとに、先に見る図は3つとも同じで中に線がない。もう一方の図は全部ちがう', () => {
  for (const g in m.GROUP) { const { first, list } = m.GROUP[g], other = first === 'front' ? 'top' : 'front', S = list.map(k => sign(k, first));
    for (const s of S) { near(area(s.F.fill), area(S[0].F.fill), .02, `${g} 面積`); assert.equal(s.inner, 0, `${g} 中の線`); for (const p of s.F.fill) assert.ok(Math.min(...S[0].F.fill.map(q => dist(p, q))) < .09, `${g} 同じ形`); }
    const D = list.map(k => sign(k, other)), key = D.map(s => `${area(s.F.fill).toFixed(2)}/${s.inner}`); assert.equal(new Set(key).size, 3, `${g} ${key}`); }
  assert.equal(sign('pyr', 'top').inner, 4); assert.equal(sign('tent', 'top').inner, 1); assert.equal(sign('cone', 'top').inner, 0);
});
test('回しても平面図は合同（頂点どうしの長さが同じ）。立面図の左右の幅は、平面図の左右の幅と同じ', () => {
  for (const k of KEYS) for (const th of TH) { const V = m.SOLID[k].V; if (V) { const A = m.verts(k, th); A.forEach((p, i) => A.forEach((q, j) => near(Math.hypot(p[0] - q[0], p[1] - q[1]), Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1]), 1e-9, k))); }
    const w = (d, i) => { const y = m.flat(k, th, d).fill.map(p => p[i]); return [Math.min(...y), Math.max(...y)]; }, f = w('front', 0), u = w('top', 1), E = m.ends(k, th); near(f[0], u[0], 3e-3, '左'); near(f[1], u[1], 3e-3, '右'); near(E[0].y, f[0], 3e-3, '左のはし'); near(E[1].y, f[1], 3e-3, '右のはし'); }
});
test('時計まわり：右の点は手前へ動く。三角柱を90°回すと、正面から長方形に見える', () => { const p = m.spin([0, 1, 0], 90); near(p[0], 1, 1e-12, '手前'); near(p[1], 0, 1e-12, '右'); const F = m.flat('tent', 90, 'front').fill; near(area(F), L * H, 1e-9, '長方形'); near(area(m.flat('tent', 0, 'front').fill), W * H / 2, 1e-9, '三角形'); });
test('床を倒す間、床の上の長さは変わらない。倒し終わると、P の2本の破線は境の線に垂直な一直線', () => {
  const { D, G, half, top, deep } = m.ROOM; for (const k of KEYS) for (const th of TH) { const P = m.point(k, th), q = [0, P[1], 0], w = [0, P[1], P[2] + G];
    for (const f of MA.range(0, 1, .1)) { const b = m.tip([P[0] + D, P[1]], f * PI / 2), c = m.tip([0, P[1]], f * PI / 2); near(dist(b, c), P[0] + D, 1e-9, '長さ'); near(dist(c, q), 0, 1e-12, '境の線の点'); }
    const e = m.tip([P[0] + D, P[1]], PI / 2); near(e[0], 0, 1e-9, '平ら'); near(dist(w, q) + dist(q, e), dist(w, e), 1e-9, '一直線'); near(e[1], w[1], 1e-12, '垂直'); assert.ok(e[2] < 0 && w[2] > 0);
    for (const v of m.flat(k, th, 'front').fill) assert.ok(Math.abs(v[0]) < half && v[1] + G < top && v[1] + G > 0, '壁の中'); for (const v of m.flat(k, th, 'top').fill) assert.ok(Math.abs(v[1]) < half && v[0] + D > 0 && v[0] + D < deep, '床の中'); }
});
test('点 P は立体の表面の点で、うつすときの線のもとの点も表面の点', () => { const edge = (k, th, p) => { assert.ok(!inside(k, th, p, 1e-9), k); const c = [0, 0, m.SOLID[k].h * .4].map((v, i) => (k === 'post' ? [.45, -.6, 2][i] : v)); const s = th * PI / 180, cc = [c[0] * Math.cos(s) + c[1] * Math.sin(s), c[1] * Math.cos(s) - c[0] * Math.sin(s), c[2]]; assert.ok(inside(k, th, p.map((v, i) => v + (cc[i] - v) * .01), 1e-9), `${k} ${p}`); }; for (const k of KEYS) { for (const th of TH) edge(k, th, m.point(k, th)); for (const d of ['front', 'top']) m.rays(k, d).forEach(p => edge(k, 0, p)); } });
test('段階と選択：組を変えると段階は最初、立体を変えても段階はそのまま', () => { const s = MA.fix(t, { ...MA.initState(t), st: 7 }); assert.equal(MA.pick(t, s, t.params.find(p => p.key === 'g'), 'C').set.st, 0); assert.equal(MA.pick(t, s, t.params.find(p => p.key === 'a'), 'cone').set.st, undefined); assert.equal(MA.fix(t, { ...MA.initState(t), g: 'C', st: 7 }).st, 6); });

/** 立体の体積を、うすい板に切って数える。f(横, たて, 高さ) が中なら true */
const volume = (f, [x, y, z], n = 120) => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) if (f((i + .5) / n * x, (j + .5) / n * y, (k + .5) / n * z)) c++; return c * x * y * z / n ** 3; };
const ans = i => t.exercises[i].a;
test('練習1：円柱は長方形と円。三角錐は、真上から見ると内側の点から3本の線', () => {
  near(area(m.flat('cyl', 0, 'front').fill), W * H, 1e-9, '長方形'); near(area(m.flat('cyl', 0, 'top').fill), PI * R * R, .03, '円');
  const B = [[0, 0, 0], [6, 0, 0], [1, 5, 0]], A = [2, 2, 4]; // 三角錐：頂点の真下が底面の内側にある。3本の辺は上から見える
  const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); assert.deepEqual([0, 1, 2].map(i => s(B[i], B[(i + 1) % 3], A)), [1, 1, 1]); assert.match(ans(0), /円柱.*三角錐/s);
});
test('練習2：半径3、高さ7の円柱の横と縦', () => { const ys = MA.range(0, 360).map(d => 3 * Math.cos(d * PI / 180)); near(Math.max(...ys) - Math.min(...ys), 6, 1e-9, '横'); assert.match(ans(1), /\$6\$ cm、縦は高さの \$7\$ cm/); });
test('練習3：直角三角形の三角柱の体積', () => { near(volume((x, y) => x / 8 + y / 6 < 1, [8, 6, 5]), 120, 1.5, '体積'); assert.match(ans(2), /=120\$/); });
test('練習4：ねかせた円柱を、正面と真上から見た面積', () => { const n = 400; let F = 0, T = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const y = -2 + 4 * (i + .5) / n; if (Math.hypot(y, -2 + 4 * (j + .5) / n) < 2) F++; if (Math.hypot(y, 0) < 2) T++; } near(F * 16 / n / n, 4 * PI, .02, '円'); near(T * 28 / n / n, 28, 1e-9, '長方形'); assert.match(ans(3), /=4\\pi\$.*=28\$/s); });
test('練習5：直方体と、ねかせた円柱の体積。どちらも正面・真上からは 4×10 の長方形', () => { near(volume((x, y, z) => Math.hypot(y - 2, z - 2) < 2, [10, 4, 4]), 40 * PI, .6, '円柱'); near(volume(() => true, [10, 4, 4]), 160, 1e-6, '直方体'); assert.match(ans(4), /=160\$.*=40\\pi\$/s); });
