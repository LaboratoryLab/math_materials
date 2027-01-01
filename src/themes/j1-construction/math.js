/* 作図のしくみ：同じ半径の弧がつくる、線対称な四角形（ひし形・たこ形）と、その対称の軸。
   k：'mid' 線分の垂直二等分線、'ang' 角の二等分線、'perp' 直線上にない点を通る垂線。計算だけ。表示は view.js */
MA.math['j1-construction'] = (() => {
  const PI = Math.PI, HALF = 3, FAR = 3, TILT = 45 * PI / 180, OPEN = PI / 3; // 線分 AB の半分、点 P と直線の距離、角の二等分線の向き、角 XOY
  const at = (c, r, t) => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], dir = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  const go = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k], cl = v => Math.min(1, Math.max(0, v)), ease = (v, f, t) => { const x = cl((v - f) / (t - f)); return x * x * (3 - 2 * x); };
  /** S, T：直線がとおる2点。A, B：弧の中心（直線について対称な2点）。M：AB の真ん中。u：S から T への向き、n：直線から A の側への向き。
      a：はじめの弧の半径（mid にはない）、r：A, B を中心とする弧の半径。
      meet：0 A, B が決まらない、1 2つの弧がとどかない、2 1点でふれる、3 2点で交わる */
  const make = ({ k, a, r, q }) => {
    const beta = k === 'mid' ? -PI / 2 : k === 'ang' ? TILT : -PI / 2, u = [Math.cos(beta), Math.sin(beta)], n = [u[1], -u[0]], R = k === 'mid' ? r : q, o = { k, a, r: R, beta, u, n };
    if (k === 'mid') Object.assign(o, { u: [0, -1], n: [-1, 0], h: HALF, M: [0, 0] });
    if (k === 'ang') Object.assign(o, { S: [0, 0], h: a / 2, M: go([0, 0], u, a * Math.cos(OPEN / 2)) }); // ∠XOY=60° なので、OA=OB=AB
    if (k === 'perp') Object.assign(o, { u: [0, -1], n: [-1, 0], S: [0, FAR], h: a > FAR ? Math.sqrt(a * a - FAR * FAR) : 0, M: [0, 0] });
    if (!o.h) return { ...o, meet: 0, touch: a === FAR, ok: false };
    o.A = go(o.M, o.n, o.h); o.B = go(o.M, o.n, -o.h);
    o.meet = Math.abs(R - o.h) < 1e-9 ? 2 : R < o.h ? 1 : 3; o.ok = o.meet === 3; o.phi = o.ok ? Math.acos(o.h / R) : 0;
    if (o.ok) { const t = Math.sqrt(R * R - o.h * o.h); o.T = go(o.M, o.u, t); if (k === 'mid') o.S = go(o.M, o.u, -t); }
    return o;
  };
  /** かく弧 { c：針の位置, rad：半径, t0→t1：ペンの回る角 }。first：はじめの弧、A・B：同じ半径の2つの弧（B は A の弧を直線について反対にしたもの） */
  const arcs = m => {
    const L = {}; if (m.k === 'ang') L.first = { c: m.S, rad: m.a, t0: m.beta + OPEN / 2 + .15, t1: m.beta - OPEN / 2 - .15 };
    if (m.k === 'perp') { const w = Math.max(.75, (m.a > FAR ? Math.acos(FAR / m.a) : 0) + .2); L.first = { c: m.S, rad: m.a, t0: -PI / 2 - w, t1: -PI / 2 + w }; }
    if (!m.A) return L; const mu = dir(m.A, m.M); let t0, t1;
    if (m.k === 'mid') { const w = Math.max(.75, m.phi + .28); t0 = mu - w; t1 = mu + w; }
    else { const sg = Math.sign(Math.cos(mu) * m.u[1] - Math.sin(mu) * m.u[0]), w = .36 + .5 * cl(1 - m.phi / .6); t0 = mu + sg * (m.phi - w); t1 = mu + sg * (m.phi + w * .8); }
    L.A = { c: m.A, rad: m.r, t0, t1 }; L.B = { c: m.B, rad: m.r, t0: 2 * m.beta - t1, t1: 2 * m.beta - t0 }; return L;
  };
  /** 段階 st での弧のかけ具合（0〜1） */
  const done = (m, st) => m.k === 'mid' ? { A: ease(st, .1, .96), B: ease(st, 1.36, 1.9) } : { first: ease(st, .1, .96), A: ease(st, 1.14, 1.42), B: ease(st, 1.62, 1.92) };
  /** 段階 st でのコンパス { c, rad, ang, key, op }。A から B へは、開きを変えずに移す。出ていないときは null */
  const hand = (m, st) => {
    const L = arcs(m), D = done(m, st), on = (key, op) => { const q = L[key]; return q && op > 0 ? { c: q.c, rad: q.rad, ang: q.t0 + (q.t1 - q.t0) * D[key], key, op } : null; };
    const mid = m.k === 'mid', e = mid ? [1.02, 1.32] : [1.44, 1.6]; if (st <= 0 || st >= 2) return null;
    if (st <= 1) return on(mid ? 'A' : 'first', cl(st / .08)); if (!mid && st < 1.06) return on('first', 1 - (st - 1) / .06);
    if (!L.A) return null; if (!mid && st < e[0]) return on('A', cl((st - 1.06) / .06)); if (st >= e[1]) return on('B', cl((2 - st) / .07));
    const v = ease(st, ...e), d = Math.atan2(Math.sin(L.B.t0 - L.A.t1), Math.cos(L.B.t0 - L.A.t1)); return { c: go(m.A, [m.B[0] - m.A[0], m.B[1] - m.A[1]], v), rad: m.r, ang: L.A.t1 + d * v, key: 'B', op: 1, carry: true };
  };
  /** 直線 ST を折り目にして、A の側の点 p を角 w（0〜π）だけ折った位置。[平面の x, 平面の y, 紙からの高さ] */
  const fold = (m, p, w) => { const x = (p[0] - m.M[0]) * m.n[0] + (p[1] - m.M[1]) * m.n[1], y = (p[0] - m.M[0]) * m.u[0] + (p[1] - m.M[1]) * m.u[1], f = go(m.M, m.u, y); return [...go(f, m.n, x * Math.cos(w)), x * Math.sin(w)]; };
  return { make, arcs, done, hand, fold, at, go, ease, HALF, FAR, OPEN, TILT };
})();
