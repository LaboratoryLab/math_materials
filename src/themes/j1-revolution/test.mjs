import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('j1-revolution'), PI = Math.PI, K = ['rect', 'tri', 'semi', 'far'], V = m.cam(m.AZ, m.EL);
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`), dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i])), D0 = PI / 180;
/** 多角形の面積（座標から）と、点が中にあるか */
const shoelace = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const cover = (p, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > p[1] !== q[j][1] > p[1] && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
const edgeGap = (p, q) => Math.min(...q.map((a, i) => { const b = q[(i + 1) % q.length], x = b[0] - a[0], y = b[1] - a[1], l = x * x + y * y, u = l ? MA.clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / l, 0, 1) : 0; return Math.hypot(p[0] - a[0] - u * x, p[1] - a[1] - u * y); }));
/** 問題文の数から、もとの図形の中かどうかを決める（r 軸からのきょり、z 高さ） */
const FIG = { rect: (r, z) => r < 2, tri: (r, z) => z / 6 + r / 3 < 1, semi: (r, z) => r * r + (z - 3) ** 2 < 9, far: (r, z) => r > 1 && r < 3 };
/** 立体の中かどうかを、定義から決める：軸のまわりに f だけ回して、もとの図形の平面にもどす */
const solid = (k, p, q) => { const x = q[0] - p.off[0], w = q[1] - p.off[1], z = q[2] - p.off[2]; if (z <= p.z0 || z >= p.z1 || z <= 0 || z >= 6) return false; if (!FIG[k](Math.hypot(x, w), z)) return false; const a0 = m.at(V, 0, 1, 0), back = Math.atan2(a0[1] * x - a0[0] * w, a0[0] * x + a0[1] * w), f = p.f0 + (((back - p.f0) % (2 * PI)) + 2 * PI) % (2 * PI); return f < p.f1; };
const O = [0, 0, 0], full = { f0: 0, f1: 2 * PI, z0: 0, z1: 6, off: O };
test('切り口①：立体を軸をふくむ平面で切った所の面積（ます目を数える）は、もとの図形の2つ分。平面の向きによらない', () => {
  for (const k of K) for (const a of [0, .4, 1.1, 2.3]) { let n = 0; const h = .02; for (let x = -3.99; x < 4; x += h) for (let z = .01; z < 6; z += h) { const q = [x * Math.cos(a), x * Math.sin(a), z]; if (solid(k, full, q)) n++; }
    const want = { rect: 24, tri: 18, semi: 9 * PI, far: 24 }[k]; near(n * h * h, want, .2, `${k} ${a}`); near(shoelace(m.sheet(k)) * 2, want, .06, k); near(m.F[k].area * (k === 'semi' ? PI : 1) * 2, want, 1e-9, k); }
});
test('切り口②：軸に垂直な平面で切った所の面積（ます目を数える）と、表に出る値が一致', () => {
  for (const k of K) for (const x of [1, 2, 3, 4, 5]) { let n = 0; const h = .02; for (let u = -3.99; u < 4; u += h) for (let w = -3.99; w < 4; w += h) if (solid(k, full, [u, w, 6 - x + 1e-9])) n++; const [R, r] = m.radius(k, x); near(n * h * h, PI * (R * R - r * r), .15, `${k} ${x}`);
    const rows = t.table({ ...MA.initState(t), f: k, x, st: 7 }).rows, c = rows[3][1]; assert.equal(rows.length, 4); if (typeof c === 'string') { assert.equal(k, 'semi'); assert.notEqual(x, 3); assert.ok(R < 3 - .1); } else near(parseFloat(c.value.match(/^\$([\d.]*)\\pi/)[1] || '1'), R * R - r * r, 1e-9, `${k} ${x}`); }
  assert.equal(m.radius('tri', 4)[0], 2);
});
/** 別の方法：見る人のほうへ進みながら中かどうかを調べ、いちばん手前の点を見つけて、どの面かを決める */
const front = (k, ps, [u, y]) => {
  let best = null; const s = V.s, c = V.c;
  for (const [i, p] of ps.entries()) { // 画面の点 (u,y) を通る直線：[u, -y s + t c, y c + t s]
    for (let T = 45; T > -12; T -= .01) { const q = [u, -y * s + T * c, y * c + T * s]; if (!solid(k, p, q)) continue; if (!best || T > best.T) best = { T, i, q }; break; } }
  if (!best) return 'none'; const p = ps[best.i], q = best.q, x = q[0] - p.off[0], w = q[1] - p.off[1], z = q[2] - p.off[2], r = Math.hypot(x, w), d = [[Math.abs(z - Math.min(6, p.z1)), 'top'], [k === 'rect' ? 2 - r : k === 'far' ? 3 - r : k === 'tri' ? (3 - r - z / 2) * .894 : 3 - Math.hypot(r, z - 3), 'outer']]; if (k === 'far') d.push([r - 1, 'inner']);
  if (p.f1 - p.f0 < 2 * PI - 1e-6) for (const f of [p.f0, p.f1]) { const e = m.at(V, f, 1, 0); if (e[0] * x + e[1] * w > 0) d.push([Math.abs(e[0] * w - e[1] * x), 'face']); }
  return d.sort((a, b) => a[0] - b[0])[0][1];
};
test('面のかくれ方：回す途中・2つに切った所・上を持ち上げた所で、いちばん上にかかれる面が、本当にいちばん手前の面と同じ', () => {
  let n = 0; const seen = {};
  const one = (k, ps, msg) => { const L = ps.flatMap(p => m.faces(V, k, p)), lo = Math.min(0, ...ps.map(p => m.flat(V, p.off)[1])) - 1.2; for (let i = 0; i < 90; i++) { const q = [-3.3 + 6.6 * ((i * .6180339) % 1), lo + (9.5 - lo) * ((i + .5) / 90)]; if (L.some(x => edgeGap(q, x.p) < .05)) continue; const top = L.filter(x => cover(q, x.p)).pop(); assert.equal(top ? top.kind : 'none', front(k, ps, q), `${k} ${msg} ${q}`); if (top) { n++; seen[top.kind] = (seen[top.kind] || 0) + 1; } } };
  for (const k of K) {
    for (let a = 15; a <= 360; a += 23) one(k, [{ ...full, f1: a * D0 }], `回転 ${a}`); one(k, [full], '完成');
    for (const d of [0, 30, 60, 90]) { const b = { ...full, f0: -d * D0, f1: PI - d * D0 }; one(k, [b], `半分 ${d}`); for (const u of [.15, .6, 1]) one(k, [b, { ...full, f0: PI - d * D0, f1: 2 * PI - d * D0, off: [0, 26 * u, 2 * u] }], `どける ${d} ${u}`); }
    for (const x of [1, 3, 5]) for (const u of [0, .5, 2.1]) one(k, [{ ...full, z1: 6 - x }, { ...full, z0: 6 - x, off: [0, 0, u] }], `持ち上げる ${x} ${u}`);
  }
  assert.ok(n > 3000 && ['top', 'outer', 'inner', 'face'].every(x => seen[x] > 60), JSON.stringify([n, seen]));
});
test('線のかくれ方：見える・かくれるの境目が、細かく進んで調べた結果と一致', () => {
  let v = 0, h = 0; for (const k of K) for (const a of [70, 160, 250, 330, 360]) { const p = { ...full, f1: a * D0 }; for (const e of m.edges(V, k, p)) for (const u of [.07, .23, .41, .58, .76, .93]) { const q = e.f(u); let b = false, deep = 0; for (let T = .02; T < 20; T += .004) if (solid(k, p, [q[0], q[1] + T * V.c, q[2] + T * V.s])) deep++; b = deep > 0; if (deep && deep < 15 || !deep && e.kind === 'sil') continue; assert.equal(m.hidden(V, k, [p], q), b, `${k} ${a} ${e.kind} ${u}`); b ? h++ : v++; } }
  assert.ok(v > 150 && h > 100, `${v} ${h}`);
});
test('図形は形を変えずに回る：半回転で軸の反対側（線対称の位置）、1回転でもとの位置', () => {
  for (const k of K) { const S = m.sheet(k); for (const a of MA.range(0, 2 * PI, PI / 8)) { const P = S.map(([r, z]) => m.at(V, a, r, z)); for (let i = 0; i < S.length; i += 5) for (let j = 0; j < S.length; j += 7) near(dist(P[i], P[j]), dist(S[i], S[j]), 1e-9, '長さ'); }
    S.forEach(([r, z]) => { const a = m.at(V, 0, r, z), b = m.at(V, PI, r, z), c = m.at(V, 2 * PI, r, z); near(dist(a, c), 0, 1e-9, 'もとの位置'); near(dist(a.map((x, i) => (x + b[i]) / 2), [0, 0, z]), 0, 1e-9, '真ん中が軸の上'); }); }
});
test('どの段階でも、かいた線と面は全部、枠の中', () => {
  for (const [w, h] of [[366, 472], [900, 490]]) for (const f of K) for (const x of [1, 3, 5]) for (const d of [0, 45, 90]) for (const st of MA.range(0, 7, 1)) { const g = MA.render(t, 0, { ...MA.initState(t), f, x, d, st }, w, h, w > 500 ? 22 : 15); const q = g.b.flatMap(b => [...b.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)]), px = q.map(o => +o[1]), py = q.map(o => +o[2]); assert.ok(Math.min(...px) > 1 && Math.max(...px) < w - 1 && Math.min(...py) > 1 && Math.max(...py) < h - 1, `${f} x=${x} d=${d} st=${st} ${w}: ${[Math.min(...px), Math.max(...px), Math.min(...py), Math.max(...py)]}`); }
});
/** 台形（上の半径 a、下の半径 b、高さ h、内側の半径 c）を回した立体を、うすい板に切って求める */
const axial = (a, b, h, c = 0, n = 2e4) => { let s = 0; for (let i = 0; i < n; i++) s += 2 * (a + (b - a) * (i + .5) / n - c) * h / n; return s; };
const ring = (R, r = 0, n = 2e5) => { let s = 0; for (let i = 0; i < n; i++) { const x = r + (R - r) * (i + .5) / n; s += 2 * PI * x * (R - r) / n; } return s; };
test('練習1 円柱、40、16π', () => { near(axial(4, 4, 5), 40, 1e-6, '①'); near(ring(4), 16 * PI, 1e-6, '②'); });
test('練習2 底辺10の二等辺三角形、60', () => { near(axial(0, 5, 12), 60, 1e-6, '①'); near(Math.hypot(5, 12), 13, 1e-9, '残りの辺は両側で同じ'); });
test('練習3 底面の半径 5', () => { assert.deepEqual([...MA.range(.5, 12, .5).filter(x => Math.abs(axial(0, x, 6) - 30) < 1e-6)], [5]); });
test('練習4 18、16π', () => { near(axial(2, 4, 3), 18, 1e-6, '①'); near(Math.max(...MA.range(0, 1, .01).map(u => ring(2 + 2 * u, 0, 2000))), 16 * PI, 1e-4, '最大'); });
test('練習5 21π、154π', () => { near(ring(5, 2), 21 * PI, 1e-6, '②'); const wall = r => { let s = 0; for (let i = 0; i < 20000; i++) s += 8 * 2 * r * Math.sin(PI / 20000); return s; }; near(wall(5) + wall(2) + 2 * ring(5, 2), 154 * PI, 1e-4, '表面積'); });
