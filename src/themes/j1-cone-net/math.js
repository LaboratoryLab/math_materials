/* 円錐を切り開く動き：計算だけ。座標は [右, 上, 見る人のほう]。頂点 O が原点で、母線の長さは L。
   側面は、いつも「半頂角 al の円錐面の一部」。al を 90° まで広げても、母線の長さと弧の長さは変わらない（のび縮みなし） */
MA.math['j1-cone-net'] = (() => {
  const L = 6, PI = Math.PI, EL = 17 * PI / 180, TURN = 58 * PI / 180;
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const lin = (...a) => [0, 1, 2].map(i => a.reduce((t, [k, v]) => t + k * v[i], 0));
  /** 中心角（度） */
  const angle = r => 360 * r / L;
  /** 向き：a 円錐の軸（O から底面へ）、e 切る母線の反対側、f = a×e。始めは立てた円錐、終わりは見る人の正面。land は横長の画面（展開図を右へのばす） */
  const ends = land => {
    const c = MA.cam(0, EL), k = land ? -1 : 1, a = c([0, 0, -1]), e = c([-Math.cos(TURN), -k * Math.sin(TURN), 0]), A = [0, 0, 1], E = land ? [1, 0, 0] : [0, -1, 0];
    return [[a, e, cross(a, e)], [A, E, cross(A, E)]];
  };
  /** 2つの向きの間を、1つの軸のまわりの回転で結ぶ */
  const turn = (P, Q, u) => {
    const R = [0, 1, 2].map(i => [0, 1, 2].map(j => P.reduce((t, p, k) => t + Q[k][i] * p[j], 0))), w = Math.acos(MA.clamp((R[0][0] + R[1][1] + R[2][2] - 1) / 2, -1, 1)), s = 2 * Math.sin(w);
    const n = [(R[2][1] - R[1][2]) / s, (R[0][2] - R[2][0]) / s, (R[1][0] - R[0][1]) / s], t = w * u;
    return P.map(p => lin([Math.cos(t), p], [Math.sin(t), cross(n, p)], [(1 - Math.cos(t)) * dot(n, p), n]));
  };
  /** 底面の半径 r、底面の開き lid（0〜1）、側面の開き u（0〜1）のときの形 */
  const shape = (r, lid, u, land) => {
    const [a, e, f] = turn(...ends(land), u), a0 = Math.asin(r / L), al = a0 + (PI / 2 - a0) * u ** 1.5, ca = u === 1 ? 0 : Math.cos(al), sa = Math.sin(al), ph = PI * r / (L * sa);
    /** 側面の点。k: 切り口から切り口まで −1〜1、t: O からの長さ */
    const side = (k, t = L) => lin([t * ca, a], [t * sa * Math.cos(k * ph), e], [t * sa * Math.sin(k * ph), f]);
    // 底面は、切る母線の反対側の点 B でつながったまま、B での接線のまわりに回る
    const g = lin([ca, a], [sa, e]), n = lin([sa, a], [-ca, e]), ga = (PI / 2) * (1 - lid) + a0 * (1 - u), d = lin([Math.cos(ga), g], [Math.sin(ga), n]), B = lin([L, g]), H = lin([1, B], [r, d]);
    const disc = (k, t = r) => lin([1, H], [-t * Math.cos(k * PI), d], [t * Math.sin(k * PI), f]);
    /** 見えているのが外側なら正 */
    const out = k => ca * (Math.cos(k * ph) * e[2] + Math.sin(k * ph) * f[2]) - sa * a[2];
    return { r, al, ph, a, e, f, g, d, B, H, side, disc, out };
  };
  /** 側面を、外側が見える部分と内側が見える部分に分ける → [{from, to, out}] */
  const faces = S => {
    const N = 96, cut = [-1]; for (let i = 0; i < N; i++) { let a = -1 + 2 * i / N, b = -1 + 2 * (i + 1) / N; if (S.out(a) > 0 === S.out(b) > 0) continue; const q = S.out(a) > 0; for (let j = 0; j < 40; j++) { const m = (a + b) / 2; if (S.out(m) > 0 === q) a = m; else b = m; } cut.push((a + b) / 2); }
    cut.push(1); return cut.slice(1).map((to, i) => ({ from: cut[i], to, out: S.out((cut[i] + to) / 2) > 0 })).filter(x => x.to - x.from > 1e-9);
  };
  const rim = (S, a, b, n = 72) => MA.range(0, n).map(i => S.side(a + (b - a) * i / n));
  /** 平面の点 p が多角形 q の内側（ふちから eps より中）にあるか */
  const inside = (p, q, eps = .004) => {
    let c = false, m = Infinity;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [x, y] = q[i], [X, Y] = q[j], dx = X - x, dy = Y - y, l = dx * dx + dy * dy, t = l ? MA.clamp(((p[0] - x) * dx + (p[1] - y) * dy) / l, 0, 1) : 0; m = Math.min(m, Math.hypot(p[0] - x - t * dx, p[1] - y - t * dy)); if (y > p[1] !== Y > p[1] && p[0] < dx * (p[1] - y) / dy + x) c = !c; }
    return c && m > eps;
  };
  /** 曲線 k→点 を、見える・かくれるに分けた折れ線にする → [{p:[点...], hid}] */
  const split = (f, a, b, hidden, n = 144) => {
    const out = []; let P = f(a);
    for (let i = 0; i < n; i++) { const Q = f(a + (b - a) * (i + 1) / n), h = hidden(f(a + (b - a) * (i + .5) / n)), l = out[out.length - 1]; if (l && l.hid === h) l.p.push(Q); else out.push({ p: [P, Q], hid: h }); P = Q; }
    return out;
  };
  /** 円周を L 等分したときの区切り（切り口 k=-1 から数える）。1つ分が弧の端をまたぐときは、そこでも分ける → [{from, to, red}]（単位は「1つ分」） */
  const parts = r => { const out = []; for (let i = 0; i < L; i++) for (const [a, b] of r > i && r < i + 1 ? [[i, r], [r, i + 1]] : [[i, i + 1]]) out.push({ from: a, to: b, red: b <= r + 1e-9 }); return out; };
  /** 図が入る枠。key 0: 見取図、1: 底面を開いた所、2: 展開図、3: 円に重ねた所 */
  const frame = (r, key, land) => {
    const S = shape(r, Math.min(key, 1), key > 1 ? 1 : 0, land), ps = [[0, 0], ...rim(S, -1, 1, 48)]; if (key) ps.push(...MA.range(-1, 1, .05).map(k => S.disc(k)));
    if (key === 3) ps.push([-L, -L], [L, L]);
    const x = ps.map(p => p[0]), y = ps.map(p => p[1]), fit = (v, m, hi) => { const a = Math.min(...v), b = Math.max(...v), e = Math.max(0, m - (b - a)); return hi ? [a - e, b] : [a - e / 2, b + e / 2]; };
    const [w, h] = [[5.6, 6.2], [6, 9], land ? [11, 8] : [9, 10], land ? [12, 12] : [12, 16.5]][key]; return { x: fit(x, w), y: fit(y, h, !land && key > 1) };
  };
  return { L, angle, shape, faces, rim, inside, split, parts, frame, dot, cross };
})();
