/* 立体の面を通るひも：計算だけ。立体の座標は [右, 上, 見る人のほう]。
   直方体は B が原点。展開図も B が原点で、面 BCGF の B→C が右、B→F が下。円錐は頂点 O が原点で、展開図は O から下にのびる */
MA.math['j3-shortest-path'] = (() => {
  const PI = Math.PI, BOX = { a: 2, b: 6, c: 4 }, L = 12, RAD = PI / 180;
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const lin = (...a) => [0, 1, 2].map(i => a.reduce((t, [k, v]) => t + k * v[i], 0)), dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
  /** 2つの向き（3本の軸）の間を、1つの軸のまわりの回転で結ぶ。u は 0〜1 */
  const turn = (P, Q, u) => {
    const R = [0, 1, 2].map(i => [0, 1, 2].map(j => P.reduce((t, p, k) => t + Q[k][i] * p[j], 0))), w = Math.acos(MA.clamp((R[0][0] + R[1][1] + R[2][2] - 1) / 2, -1, 1)), s = 2 * Math.sin(w);
    const n = [(R[2][1] - R[1][2]) / s, (R[0][2] - R[2][0]) / s, (R[1][0] - R[0][1]) / s], t = w * u;
    return P.map(p => lin([Math.cos(t), p], [Math.sin(t), cross(n, p)], [(1 - Math.cos(t)) * dot(n, p), n]));
  };

  /* ---------- 直方体 ---------- */
  const AL = 30 * RAD, EL = 27 * RAD; // 辺 BC が画面のおくへ向かう角、見下ろす角
  const X = [Math.cos(AL), Math.sin(AL) * Math.sin(EL), -Math.sin(AL) * Math.cos(EL)], Y = [-Math.sin(AL), Math.cos(AL) * Math.sin(EL), -Math.cos(AL) * Math.cos(EL)], Z = [0, Math.cos(EL), Math.sin(EL)];
  /** 見取図：B から C・A・上 の向きへ x, y, z 進んだ点 */
  const at = (x, y, z) => lin([x, X], [y, Y], [z, Z]), { a, b, c } = BOX;
  const V = { A: at(0, a, 0), B: at(0, 0, 0), C: at(b, 0, 0), D: at(b, a, 0), E: at(0, a, -c), F: at(0, 0, -c), G: at(b, 0, -c), H: at(b, a, -c) };
  const neg = p => p.map(v => -v), H2 = Math.SQRT1_2;
  /** 折り目の向き h、面1・面2が折り目からのびる向き d1, d2（はじめの向き） */
  const HINGE = { bc: [X, Y, neg(Z)], bf: [neg(Z), Y, X] }, FLAT = { bc: [[1, 0, 0], [0, 1, 0], [0, 0, -1]], bf: [[0, -1, 0], [-1, 0, 0], [0, 0, -1]] };
  /** 2つの面を、折り目でつないだまま u（0：直方体の形、1：平ら）まで開く。返すのは 展開図の点 (x,y) → 立体の点。B は動かない */
  const fold = (k, u) => {
    const [h, d1, d2] = HINGE[k], [e, n, m] = turn([h, lin([H2, d1], [-H2, d2]), lin([H2, d1], [H2, d2])], FLAT[k], u), t = PI / 4 * (1 - u), q = u === 1 ? 0 : Math.sin(t), p = u === 1 ? 1 : Math.cos(t);
    const f1 = lin([p, n], [q, m]), f2 = lin([-p, n], [q, m]);
    const f = k === 'bc' ? (x, y) => lin([x, e], [Math.abs(y), y > 0 ? f1 : f2]) : (x, y) => lin([-y, e], [Math.abs(x), x < 0 ? f1 : f2]);
    f.out = k === 'bc' ? [cross(e, f1), cross(f2, e)] : [cross(f1, e), cross(e, f2)]; return f;
  };
  /** 上の面だけを、向きを変えながら展開図の位置（辺 BC の上）へ運ぶ */
  const lid = u => { const [e, d] = turn([X, Y, Z], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], u); return (x, y) => lin([x, e], [y, d]); };
  /** ひも。v は BP。net：展開図での A, P, G。best：一直線になる v（A と G から折り目までの長さの比で分ける） */
  const rope = (k, v) => k === 'bc' ? { A: [0, a], P: [v, 0], G: [b, -c] } : { A: [-a, 0], P: [0, -v], G: [b, -c] };
  const best = { bc: b * a / (a + c), bf: c * a / (a + b) };
  const len = q => dist(q.A, q.P) + dist(q.P, q.G), sq = { bc: (a + c) ** 2 + b * b, bf: (a + b) ** 2 + c * c };

  /* ---------- 円錐（母線 12 cm） ---------- */
  const CE = 15 * RAD, CT = 90 * RAD, angle = r => 360 * r / L, half = r => PI * r / L;
  const cs = (() => { const q = MA.cam(0, CE), A = q([0, 0, -1]), e = q([-Math.cos(CT), Math.sin(CT), 0]); return [[A, e, cross(A, e)], [[0, 0, -1], [0, -1, 0], [-1, 0, 0]]]; })();
  /** 側面を u（0：円錐、1：平ら）まで開いた形。いつも円錐面の一部なので、母線も弧も長さは変わらない */
  const cone = (r, u) => {
    const [n, e, f] = turn(...cs, u), a0 = Math.asin(r / L), al = a0 + (PI / 2 - a0) * u ** 1.5, ca = u === 1 ? 0 : Math.cos(al), sa = Math.sin(al), ph = PI * r / (L * sa);
    const side = (k, t = L) => lin([t * ca, n], [t * sa * Math.cos(k * ph), e], [t * sa * Math.sin(k * ph), f]), out = k => ca * (Math.cos(k * ph) * e[2] + Math.sin(k * ph) * f[2]) - sa * n[2];
    /** 展開図の点 (x, y) → 立体の点。k は OB から測った向き（切り口が ±1） */
    const key = (x, y) => Math.atan2(-x, -y) / half(r), on = (x, y) => side(key(x, y), Math.hypot(x, y));
    const Hc = lin([L * ca, n]), disc = (k, t = r) => lin([1, Hc], [t * Math.cos(k * PI), e], [t * Math.sin(k * PI), f]);
    return { r, u, side, out, key, on, Hc, disc };
  };
  /** 側面を、外側が見える部分と内側が見える部分に分ける → [{from, to, out}] */
  const faces = S => {
    const N = 96, cut = [-1]; for (let i = 0; i < N; i++) { let p = -1 + 2 * i / N, q = -1 + 2 * (i + 1) / N; if (S.out(p) > 0 === S.out(q) > 0) continue; const s = S.out(p) > 0; for (let j = 0; j < 40; j++) { const m = (p + q) / 2; if (S.out(m) > 0 === s) p = m; else q = m; } cut.push((p + q) / 2); }
    cut.push(1); return cut.slice(1).map((to, i) => ({ from: cut[i], to, out: S.out((cut[i] + to) / 2) > 0 })).filter(x => x.to - x.from > 1e-9);
  };
  const rim = (S, p, q, n = 72) => MA.range(0, n).map(i => S.side(p + (q - p) * i / n));
  /** 平面の点 p が多角形 q の内側（ふちから eps より中）にあるか */
  const inside = (p, q, eps = .01) => {
    let c = false, m = Infinity;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [x, y] = q[i], [X, Y] = q[j], dx = X - x, dy = Y - y, l = dx * dx + dy * dy, t = l ? MA.clamp(((p[0] - x) * dx + (p[1] - y) * dy) / l, 0, 1) : 0; m = Math.min(m, Math.hypot(p[0] - x - t * dx, p[1] - y - t * dy)); if (y > p[1] !== Y > p[1] && p[0] < dx * (p[1] - y) / dy + x) c = !c; }
    return c && m > eps;
  };
  /** 曲線 k→点 を、見える・かくれるに分けた折れ線にする → [{p:[点...], hid}] */
  const split = (f, p, q, hidden, n = 120) => {
    const out = []; let P = f(p);
    for (let i = 0; i < n; i++) { const Q = f(p + (q - p) * (i + 1) / n), h = hidden(f(p + (q - p) * (i + .5) / n), p + (q - p) * (i + .5) / n), l = out[out.length - 1]; if (l && l.hid === h) l.p.push(Q); else out.push({ p: [P, Q], hid: h }); P = Q; }
    return out;
  };
  /** 円錐のひも。t は OQ。展開図での A, P（＝Q）, G（＝A'） */
  const loop = (r, t) => { const h = half(r), x = L * Math.sin(h), y = -L * Math.cos(h); return { A: [-x, y], P: [0, -t], G: [x, y] }; };
  const mid = r => L * Math.cos(half(r));
  /** 目盛りが一直線の位置のすぐ近くなら、ちょうどその位置とみなす（12cos の値は目盛りに乗らないため） */
  const snap = (r, t) => Math.abs(t - mid(r)) <= .25 + 1e-9 ? mid(r) : t;
  const ANS = { 2: '12', 3: '12\\sqrt{2}', 4: '12\\sqrt{3}' }, MID = { 2: '6\\sqrt{3}', 3: '6\\sqrt{2}', 4: '6' };

  /** 線分 p→q を、長さを変えずに P→Q へ運ぶ途中（まん中を平行移動しながら回す） */
  const carry = ([p, q], [P, Q], u) => { const l = dist(p, q) / 2, a0 = Math.atan2(q[1] - p[1], q[0] - p[0]); let d = Math.atan2(Q[1] - P[1], Q[0] - P[0]) - a0; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; const t = a0 + d * u, m = [0, 1].map(i => (p[i] + q[i]) / 2 * (1 - u) + (P[i] + Q[i]) / 2 * u); return [[m[0] - l * Math.cos(t), m[1] - l * Math.sin(t)], [m[0] + l * Math.cos(t), m[1] + l * Math.sin(t)]]; };
  /** 大きさ（1 cm が何 px か）と置き場所。見取図・展開図・下にならべた長さは、いつも同じ縮尺。y は上向きの px */
  const layout = (k, r, w, h, f) => {
    const land = w > h * 1.25, con = k === 'cone', S = con ? cone(r, 0) : null, ps = con ? [[0, 0], ...rim(S, -1, 1)] : Object.values(V), lo = i => Math.min(...ps.map(p => p[i])), hi = i => Math.max(...ps.map(p => p[i]));
    const sk = [lo(0), hi(0), lo(1), hi(1)], q = half(r), net = con ? [-L * Math.sin(q), L * Math.sin(q), -L, 0] : [k === 'bf' ? -a : 0, b, -c, a], bar = con ? (r === 4 ? 24 : 21.5) : 10.5;
    const sw = sk[1] - sk[0], sh = sk[3] - sk[2], nw = net[1] - net[0], nh = net[3] - net[2], bars = f * (land ? 3.7 : 3.9), m = { l: f * (con ? 2.2 : 2.6), r: f * 1.7, t: f * 1.6, b: f * 1.7 };
    const u0 = Math.min((w - m.l - m.r - f * 2) / sw, (h - m.t - m.b - f) / sh), out = { land, bar, sk, net, u0, S0: [(w + m.l - m.r) / 2 - u0 * (sk[0] + sk[1]) / 2, (h + m.b - m.t) / 2 - u0 * (sk[2] + sk[3]) / 2] };
    if (land) {
      const gap = f * 4.2, H = h - bars - m.t - m.b, u = Math.min((w - m.l - m.r - gap) / (sw + nw), H / Math.max(sh, nh), (w - 3 * f) / bar), x0 = (w - (m.l + m.r + gap + u * (sw + nw))) / 2 + m.l, cy = bars + m.b + H / 2;
      return { ...out, u, S: [x0 - u * sk[0], cy - u * (sk[2] + sk[3]) / 2], N: [x0 + u * sw + gap - u * net[0], cy - u * (net[2] + net[3]) / 2], bx: (w - u * bar) / 2, y1: bars - f * 1.55, y2: bars - f * 2.75 };
    }
    const ov = con ? .2 : 1.25, u = Math.min((w - 2.2 * f) / bar, (h - bars - m.t - m.b - f * 2.4) / (sh + nh - ov * (con ? 12 : 1))), nx = con ? Math.min(w - f * 1.4 - u * net[1], w * .62) : w - m.r - u * net[1];
    return { ...out, u, S: [m.l - u * sk[0], h - m.t - u * sk[3]], N: [nx, bars + m.b - u * net[2]], bx: (w - u * bar) / 2, y1: bars - f * 1.6, y2: bars - f * 2.85 };
  };
  return { BOX, L, V, at, fold, lid, rope, best, len, sq, cone, faces, rim, inside, split, loop, mid, snap, angle, half, ANS, MID, carry, layout, dot, cross, dist };
})();
