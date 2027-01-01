/* 多角形の内角と外角：計算だけ。頂点は左回りに並べた [x, y]。角は度。表示は view.js
   w：'in' 1つの頂点からの対角線で分ける、'mid' 中の点 P で分ける、'out' 外角 */
MA.math['j2-polygon-angles'] = (() => {
  const D = Math.PI / 180, NMIN = 3, NMAX = 9, P = [.07, -.05], O = [0, 0]; // P：中の点、O：外角を集める点
  const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k], sub = (p, q) => add(p, q, -1), len = p => Math.hypot(p[0], p[1]), unit = a => [Math.cos(a * D), Math.sin(a * D)], lerp = (p, q, u) => add(p, sub(q, p), u);
  const ang = p => Math.atan2(p[1], p[0]) / D, pos = a => ((a % 360) + 360) % 360, mean = ps => ps.reduce((u, p) => add(u, p, 1 / ps.length), [0, 0]);
  /* 9個の頂点の候補（向きと、中心からの長さ）。n をふやすと、前の形を残したまま頂点が1つふえる */
  const SPOT = [[96, 1.02], [135, 1], [173, 1.05], [215, 1.01], [254, 1.01], [294, .99], [335, 1.05], [376, 1.03], [416, 1]], ORDER = [0, 3, 6, 7, 2, 5, 8, 1, 4];
  const verts = n => ORDER.slice(0, n).sort((a, b) => a - b).map(i => unit(SPOT[i][0]).map((v, k) => v * SPOT[i][1] * (k ? .98 : 1.06)));
  /** 分けた三角形。どれも [集まる点, 辺の始まり, 辺の終わり]。side：のっている辺の番号（頂点 side と side+1 を結ぶ辺） */
  const tris = (w, n) => { const V = verts(n); return w === 'mid' ? V.map((p, i) => ({ side: i, T: [P, p, V[(i + 1) % n]] })) : Array.from({ length: n - 2 }, (_, i) => ({ side: i + 1, T: [V[0], V[i + 1], V[i + 2]] })); };
  /** 角 k（0〜2）：頂点、始まりの向き、大きさ。左回りに測る */
  const corner = (T, k) => { const v = T[k], a0 = ang(sub(T[(k + 1) % T.length], v)); return { v, a0, w: pos(ang(sub(T[(k + T.length - 1) % T.length], v)) - a0) }; };
  const inner = n => { const V = verts(n); return V.map((_, k) => corner(V, k)); };
  /** はなすときの、三角形ごとの平行移動。となりどうしのすきまが、どこも同じ幅になる */
  const apart = (w, n) => { const R = tris(w, n); if (w === 'mid') return R.map(({ T }) => { const a = corner(T, 0); return unit(a.a0 + a.w / 2).map(v => v * Math.min(.2, .1 / Math.sin(a.w / 2 * D))); });
    const gap = n > 3 ? Math.min(.24, .78 / (n - 3)) : 0, S = [[0, 0]]; for (let i = 1; i < R.length; i++) { const d = sub(R[i].T[1], R[i].T[0]), l = len(d); S.push(add(S[i - 1], [-d[1] / l, d[0] / l], gap)); } const m = mean(S); return S.map(p => sub(p, m)); };
  /** 外角 i：頂点 i で、前の辺をのばした向き a0 から、次の辺の向きまで。a0 は前の外角の終わりから続く値 */
  const outer = n => { const V = verts(n); let a = ang(sub(V[0], V[n - 1])); return V.map((v, i) => { const w = pos(ang(sub(V[(i + 1) % n], v)) - a), r = { v, a0: a, w }; a += w; return r; }); };
  /** 角の印の半径。辺が短くても、となりの角の印と重ならない */
  const radius = n => { const V = verts(n); return Math.min(.34, .49 * Math.min(...V.map((v, i) => len(sub(v, V[(i + 1) % n]))))); };
  /** 辺にそって1周する矢印（u：0〜1）。最後の辺の途中から出て、同じ所へもどる。p 位置、a 向き、t これまでに回った角 */
  const walk = (n, u) => { const V = verts(n), E = outer(n), TURN = 5.2, AT = .66, HOME = lerp(V[n - 1], V[0], AT), L = V.map((v, i) => len(sub(v, V[(i + 1) % n]))), all = L.reduce((x, y) => x + y, 0) + TURN; let r = u * all, a = E[0].a0, p = HOME;
    const go = (q, l) => { const k = Math.min(1, r / l); r -= l; p = lerp(p, q, Math.max(0, k)); return r > 0; };
    if (go(V[0], L[n - 1] * (1 - AT))) for (let i = 0; i < n; i++) { const c = TURN * E[i].w / 360, k = Math.min(1, r / c); a += E[i].w * k; r -= c; if (r <= 0) break; if (!go(i === n - 1 ? HOME : V[i + 1], i === n - 1 ? L[i] * AT : L[i])) break; }
    return { p, a, t: a - E[0].a0 }; };
  const count = (w, n) => w === 'mid' ? n : n - 2, innerSum = n => 180 * (n - 2);
  /** 図が入る範囲。スライダーを動かしても、図の大きさが変わらないように、全部の n で決める */
  const box = w => { const ps = []; for (let n = NMIN; n <= NMAX; n++) { if (w === 'out') outer(n).forEach(e => { for (let k = 0; k <= 4; k++) ps.push(add(e.v, unit(e.a0 + e.w * k / 4), radius(n) * (k ? 1 : 1.35))); }); else { const S = apart(w, n); tris(w, n).forEach(({ T }, i) => T.forEach(p => ps.push(p, add(p, S[i])))); } } return [0, 1].map(i => [Math.min(...ps.map(p => p[i])), Math.max(...ps.map(p => p[i]))]); };
  return { NMIN, NMAX, P, O, add, sub, len, unit, lerp, ang, mean, verts, tris, corner, inner, apart, outer, radius, walk, count, innerSum, box };
})();
