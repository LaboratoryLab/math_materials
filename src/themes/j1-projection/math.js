/* 投影図：計算だけ。座標は [手前, 右, 上]。立体は、底が高さ0、真ん中の軸が原点を通る。壁は「手前=0」、床は「上=0」の面 */
MA.math['j1-projection'] = (() => {
  const W = 3.6, H = 4.8, R = W / 2, L = 4.2, DP = 2.8, PI = Math.PI;
  /** 部屋の大きさ。D: 壁から立体の軸まで、G: 床から立体の底まで、half: 壁と床の幅の半分、top: 壁の高さ、deep: 床のおくゆき */
  const ROOM = { D: 4.4, G: 1, half: 3.1, top: 6.9, deep: 7.4 };
  const sub = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0), cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const a = W / 2, l = L / 2, b = DP / 2;
  const prism = base => ({ V: [...base.map(p => [...p, 0]), ...base.map(p => [...p, H])], F: [base.map((_, i) => i), base.map((_, i) => i + base.length), ...base.map((_, i) => { const n = base.length, j = (i + 1) % n; return [i, j, j + n, i + n]; })] });
  const SOLID = {
    cone: { h: H }, cyl: { h: H }, ball: { h: W },
    pyr: { h: H, V: [[a, -a, 0], [a, a, 0], [-a, a, 0], [-a, -a, 0], [0, 0, H]], F: [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], P: 4 },
    // ねかせた三角柱：三角形の面が正面を向く
    tent: { h: H, V: [[l, -a, 0], [l, a, 0], [l, 0, H], [-l, -a, 0], [-l, a, 0], [-l, 0, H]], F: [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]], P: 2 },
    // 立てた三角柱：底面は直角三角形。直角は左おくで、おくの辺は左の辺と重なって見える
    post: { h: H, ...prism([[b, -a], [b, a], [-b, -a]]), P: 4 },
    box: { h: H, ...prism([[b, -a], [b, a], [-b, a], [-b, -a]]), P: 5 }
  };
  /** くらべる立体の組。first: 先に見る向き（3つとも同じに見える向き） */
  const GROUP = { A: { first: 'front', list: ['cone', 'pyr', 'tent'] }, B: { first: 'front', list: ['cyl', 'post', 'box'] }, C: { first: 'top', list: ['cyl', 'cone', 'ball'] } };
  /** 真上から見て時計まわりに th 度回す */
  const spin = (p, th) => { const t = th * PI / 180, c = Math.cos(t), s = Math.sin(t); return [p[0] * c + p[1] * s, p[1] * c - p[0] * s, p[2]]; };
  const verts = (k, th = 0) => SOLID[k].V.map(p => spin(p, th)), mid = k => [0, 0, SOLID[k].h / 2];
  /** 見る人のほうを向く長さ1の向き */
  const eye = (az, el) => [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
  /** 面の外向きの向き */
  const normal = (V, f, c) => { const n = cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])), q = Math.hypot(...n), s = dot(n, sub(V[f[0]], c)) < 0 ? -1 : 1; return n.map(v => s * v / q); };
  const EPS = 1e-9, ring = (r, z, from, to, n = 72) => MA.range(0, n).map(i => { const t = from + (to - from) * i / n; return [r * Math.cos(t), r * Math.sin(t), z]; });
  /** 向き (az, el) から見た立体。el は 0〜90°。face: 見えている面 {p, n}、vis: 見える線、hid: かくれた線、belt: 球の真ん中の輪（見えるほう、かくれるほう） */
  const look = (k, th, az, el) => {
    const S = SOLID[k], e = eye(az, el), up = [0, 0, 1], out = { face: [], vis: [], hid: [], belt: null };
    if (S.V) {
      const V = verts(k, th), c = V.reduce((t, p) => t.map((v, i) => v + p[i] / V.length), [0, 0, 0]), on = S.F.map(f => dot(normal(V, f, c), e) > EPS), E = {};
      S.F.forEach((f, i) => { if (on[i]) out.face.push({ p: f.map(j => V[j]), n: normal(V, f, c) }); f.forEach((p, j) => { const q = f[(j + 1) % f.length], key = Math.min(p, q) + '-' + Math.max(p, q); (E[key] ||= { s: [V[p], V[q]], on: false }).on ||= on[i]; }); });
      for (const q of Object.values(E)) (q.on ? out.vis : out.hid).push(q.s); return out;
    }
    if (k === 'ball') {
      const u = [-Math.sin(az), Math.cos(az), 0], v = cross(e, u), c = mid(k), C = MA.range(0, 96).map(i => c.map((x, j) => x + R * (Math.cos(2 * PI * i / 96) * u[j] + Math.sin(2 * PI * i / 96) * v[j])));
      out.face.push({ p: C, n: e }); out.vis.push(C); out.belt = [ring(R, R, az - PI / 2, az + PI / 2), ring(R, R, az + PI / 2, az + 3 * PI / 2)]; return out;
    }
    // 円柱・円錐：見えるのは、側面が見る人のほうを向く所。その境が輪郭の線。輪郭が線にならない（真上に近い）ときは、全部が見えている
    const t = k === 'cyl' ? 0 : -R * Math.sin(el) / (S.h * Math.max(Math.cos(el), 1e-12)), q = t <= -1 ? PI : Math.acos(t), A = az - q, B = az + q, all = q === PI, tip = [0, 0, S.h], low = ring(R, 0, A, B);
    if (k === 'cyl') { const top = ring(R, S.h, A, B); out.face.push({ p: [...low, ...top.slice().reverse()], n: eye(az, 0) }, { p: ring(R, S.h, 0, 2 * PI), n: up }); out.vis.push(ring(R, S.h, 0, 2 * PI), low); if (Math.cos(el) > 1e-9) out.vis.push([low[0], top[0]], [low[72], top[72]]); }
    else { out.face.push({ p: all ? low : [tip, ...low], n: eye(az, .4) }); out.vis.push(low); if (!all) out.vis.push([tip, low[0]], [tip, low[72]]); }
    if (!all) out.hid.push(ring(R, 0, B, A + 2 * PI)); return out;
  };
  /** 平面の点を囲むいちばん小さい多角形 */
  const hull = ps => { const s = [...ps].sort((p, q) => p[0] - q[0] || p[1] - q[1]), half = z => { const o = []; for (const p of z) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 1e-9) o.pop(); o.push(p); } return o.slice(0, -1); }; return [...half(s), ...half(s.reverse())]; };
  /** 立面図（正面から。[右, 上]）と平面図（真上から。[手前, 右]）。fill: 全体の形、vis: 実線、hid: 破線 */
  const flat = (k, th, dir) => {
    const S = look(k, th, 0, dir === 'front' ? 0 : PI / 2), f = dir === 'front' ? p => [p[1], p[2]] : p => [p[0], p[1]], m = x => x.map(s => s.map(f));
    return { fill: hull(S.face.flatMap(x => x.p).map(f)), vis: m(S.vis), hid: SOLID[k].V ? m(S.hid) : [] };
  };
  /** 注目する点 P。丸い立体では、右のはし（円錐は頂点） */
  const point = (k, th = 0) => SOLID[k].V ? spin(SOLID[k].V[SOLID[k].P], th) : k === 'cone' ? [0, 0, H] : k === 'cyl' ? [0, R, H] : [0, R, R];
  /** 左のはしと右のはしの点。立面図でいちばん下、平面図でいちばんおくのもの */
  const ends = (k, th = 0) => { const V = SOLID[k].V ? verts(k, th) : [[0, -R, k === 'ball' ? R : 0], [0, R, k === 'ball' ? R : 0]]; return [-1, 1].map(s => { const m = Math.max(...V.map(p => s * p[1])), c = V.filter(p => s * p[1] > m - 1e-9); return { y: s * m, z: Math.min(...c.map(p => p[2])), x: Math.min(...c.map(p => p[0])) }; }); };
  /** うつすときに線を引く点 */
  const rays = (k, dir) => { const S = SOLID[k]; if (S.V) return dir === 'front' ? S.V.filter(p => !S.V.some(q => q[1] === p[1] && q[2] === p[2] && q[0] < p[0])) : S.V.filter(p => !S.V.some(q => q[0] === p[0] && q[1] === p[1] && q[2] < p[2]));
    if (k === 'ball') return dir === 'front' ? [[0, -R, R], [0, R, R], [0, 0, W], [0, 0, 0]] : [[0, -R, R], [0, R, R], [R, 0, R], [-R, 0, R]];
    return dir === 'front' ? (k === 'cone' ? [[0, -R, 0], [0, R, 0], [0, 0, H]] : [[0, -R, 0], [0, R, 0], [0, -R, H], [0, R, H]]) : [[0, -R, 0], [0, R, 0], [R, 0, 0], [-R, 0, 0], ...(k === 'cone' ? [[0, 0, H]] : [])]; };
  /** 床の点を、壁との境の線のまわりに f ラジアン倒す */
  const tip = ([x, y], f) => [x * Math.cos(f), y, -x * Math.sin(f)];
  return { W, H, R, L, DP, ROOM, SOLID, GROUP, spin, verts, mid, eye, look, hull, flat, point, ends, rays, tip };
})();
