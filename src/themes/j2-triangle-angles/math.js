/* 三角形の内角の和：計算だけ。角は { O:頂点, a0:はじめの向き（度、左回り）, w:大きさ（度） }。動かすのは平行移動と回転だけ */
MA.math['j2-triangle-angles'] = (() => {
  const D = Math.PI / 180, unit = a => [Math.cos(a * D), Math.sin(a * D)], add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k], lerp = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], ang = p => Math.atan2(p[1], p[0]) / D, dist = (p, q) => Math.hypot(...sub(p, q));
  /** 角 S を、頂点が T に来るまで平行移動し（u：0〜1）、そこで 180° 回す（v：0〜1） */
  const carry = (S, T, u, v = 0) => ({ O: lerp(S.O, T, u), a0: S.a0 + 180 * v, w: S.w });

  /** C が原点、AC の長さは 4、BC は水平。∠B=b°、∠C=c°。a, b, c は内角、e は BA の向き */
  const AC = 4, AMIN = 30, tri = (b, c) => {
    const a = 180 - b - c, C = [0, 0], A = unit(180 - c).map(v => v * AC), B = [-AC * Math.sin(a * D) / Math.sin(b * D), 0];
    return { A, B, C, e: unit(b), a: { O: A, a0: 180 + b, w: a }, b: { O: B, a0: 0, w: b }, c: { O: C, a0: 180 - c, w: c } };
  };
  /** 3つの角を点 O に集めたときの置き場所（右から b, a, c） */
  const gather = (q, O) => ({ b: { O, a0: 0, w: q.b.w }, a: { O, a0: q.b.w, w: q.a.w }, c: { O, a0: q.a.w + q.b.w, w: q.c.w } });

  /** 鉛筆（長さ L）。i：段階、r：頂点で回した割合、m：辺にそってずらした割合。tail：おしりの位置、dir：先の向き */
  const pencil = (q, L, i, r, m) => {
    const { A, B, C } = q, b = q.b.w, a = q.a.w, c = q.c.w, at = (tail, dir) => ({ tail, dir, turned: dir });
    if (i === 1) return at(add(B, unit(b), (dist(A, B) - L) * m), b * r);
    if (i === 2) { const d = b + a * r; return at(add(A, unit(d), -L - (AC - L) * m), d); }
    return i < 1 ? at(B, 0) : at(C, a + b + c * r);
  };
  /** 1周する矢印。BC の真ん中を出て C, A, B で曲がり、もとの所へもどる。p：進み具合（0〜3。1 ごとに「頂点まで進んで、曲がる」。3〜4 は、もとの所まで進む） */
  const walk = (q, p) => {
    const M = lerp(q.B, q.C, .5), P = [M, q.C, q.A, q.B, M], ex = [q.c, q.a, q.b].map(k => 180 - k.w), i = Math.min(3, Math.floor(p)), f = p - i, go = i < 3 ? Math.min(1, f / .55) : f, tn = i < 3 ? Math.max(0, (f - .55) / .45) : 0;
    const before = ex.slice(0, i).reduce((u, v) => u + v, 0); return { p: lerp(P[i], P[i + 1], go), dir: before + (ex[i] || 0) * tn };
  };
  /** 外角（曲がる角）：前の辺をのばした向きから、次の辺の向きまで */
  const outer = q => ({ c: { O: q.C, a0: 0, w: 180 - q.c.w }, a: { O: q.A, a0: 180 - q.c.w, w: 180 - q.a.w }, b: { O: q.B, a0: 180 + q.b.w, w: 180 - q.b.w } });

  /** 長方形の半分：いちばん大きい角の頂点 T を上、向かいの辺 LR を水平に置く（向きを変えるだけ）。T からの垂線の足が原点。side：長方形をかく側（広いほう。-1 左、1 右） */
  const NEXT = { a: 'b', b: 'c', c: 'a' }, half = (b, c, W, H) => {
    const w = { a: 180 - b - c, b, c }, t = 'abc'.split('').reduce((u, k) => w[k] > w[u] ? k : u), l = NEXT[t], r = NEXT[l], cl = 1 / Math.tan(w[l] * D), cr = 1 / Math.tan(w[r] * D), h = Math.min(H, W / (cl + cr));
    const T = [0, h], L = [-h * cl, 0], R = [h * cr, 0], F = [0, 0];
    /** 半分の直角三角形：s=-1 左、1 右。3つの角（端、上、直角） */
    const part = s => { const k = s < 0 ? l : r; return { P: s < 0 ? L : R, end: { O: s < 0 ? L : R, a0: s < 0 ? 0 : 180 - w[k], w: w[k] }, top: { O: T, a0: s < 0 ? 180 + w[l] : 270, w: 90 - w[k] }, sq: { O: F, a0: s < 0 ? 90 : 0, w: 90 } }; };
    return { t, l, r, T, L, R, F, h, side: cl >= cr ? -1 : 1, left: part(-1), right: part(1) };
  };
  return { D, unit, add, sub, lerp, ang, dist, carry, tri, gather, pencil, walk, outer, half, AC, AMIN };
})();
