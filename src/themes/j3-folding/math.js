/* 長方形の紙を折る：計算だけ。表示は view.js
   紙は平らな面 z=0 にあり、B が (0,0)、C が (w,0)、D が (w,h)、A が (0,h)。平面の点は [x, y]、折る途中の点は [x, y, 高さ]。
   折る部分は、折り目の直線のまわりに回すだけ（長さも角も変わらない） */
MA.math['j3-folding'] = (() => {
  const RAD = Math.PI / 180, add = (p, q, k = 1) => p.map((v, i) => v + q[i] * k), sub = (p, q) => add(p, q, -1), dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0), lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  const dist = (p, q) => Math.hypot(...sub(p, q)), unit = a => [Math.cos(a * RAD), Math.sin(a * RAD)], ang = v => Math.atan2(v[1], v[0]) / RAD;
  const rot = (p, a, O) => { const [c, s] = unit(a), v = sub(p, O); return add(O, [v[0] * c - v[1] * s, v[0] * s + v[1] * c]); };
  /** 紙の大きさ [縦, 横]。どれも BF、EC（AF）が整数か簡単な分数になる */
  const SIZE = { F: [[8, 10], [9, 15], [12, 13]], BD: [[12, 18], [4, 8], [6, 8]] };
  /** 折り目を変えるときの EC の刻み（k は答えの位置からの目盛りの数） */
  const UNIT = { 8: .5, 9: .5, 12: 2 / 3 }, K = [-3, 4];

  /** 頂点 D を辺 BC 上の点 F に重ねる。折り目は AE。ex を渡すと、EC=ex の位置で折ったとき（D は T に移る） */
  const toF = (h, w, ex) => {
    const A = [0, h], B = [0, 0], C = [w, 0], D = [w, h], bf = Math.sqrt(w * w - h * h), fc = w - bf, x = (h * h - fc * fc) / (2 * h), e = ex ?? x, E = [w, e];
    const r = { q: 'F', h, w, A, B, C, D, F: [bf, 0], bf, fc, x, y: h - x, ex: e, E, crease: [A, E], flap: [A, D, E], base: [A, B, C, E], tip: D };
    return { ...r, T: ex === undefined || ex === x ? r.F : fold(r, D, 180).slice(0, 2) };
  };
  /** 対角線 BD で △BCD を折り返す。C は T（C'）に移り、BC' と AD の交点が F */
  const onBD = (h, w) => {
    const A = [0, h], B = [0, 0], C = [w, 0], D = [w, h], x = (w * w - h * h) / (2 * w), r = { q: 'BD', h, w, A, B, C, D, F: [x, h], x, y: w - x, th: ang(D), crease: [B, D], flap: [B, C, D], base: [A, B, D], tip: C };
    return { ...r, T: fold(r, C, 180).slice(0, 2) };
  };
  const make = s => { const [h, w] = SIZE[s.q][s.q === 'F' ? s.a : s.b]; return s.q === 'F' ? toF(h, w, s.st > 6 && s.k ? toF(h, w).x + s.k * UNIT[h] : undefined) : onBD(h, w); };

  /** 点 p から折り目にひいた垂線の足 m と、折り目から p の側への向き n、距離 d */
  const foot = (r, p) => { const [P, Q] = r.crease, L = dist(P, Q), e = sub(Q, P).map(v => v / L), m = add(P, e, dot(sub(p, P), e)); let n = [-e[1], e[0]]; if (dot(sub(r.tip, P), n) < 0) n = n.map(v => -v); return { m, n, d: dot(sub(p, m), n) }; };
  /** 折る部分を w°（0〜180）起こしたときの点 */
  const fold = (r, p, w) => { const { m, n, d } = foot(r, p), [c, s] = unit(w); return [...add(m, n, d * c), d * s]; };

  /** B にある角の形を D へ運ぶ途中（u：0〜1）。BD にそってまっすぐずらしながら 180° 回す */
  const carry = (r, p, u) => add(rot(p, 180 * u, r.B), lerp(r.B, r.D, u));

  /** 斜めから見る。k=0 は真上（図のまま）、k=1 は斜め上。to：画面の位置、eye：見る人の向き */
  const TILT = { F: -14, BD: 12 }, EL = 47, cam = (r, k) => { const az = (-90 + TILT[r.q] * k) * RAD, el = (90 - (90 - EL) * k) * RAD, c = MA.cam(az, el); return { to: p => c([p[0], p[1], p[2] || 0]).slice(0, 2), eye: [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)] }; };
  /** 起こした部分の、紙の表がこちらを向いているか */
  const front = (r, w, eye) => { const { n } = foot(r, r.tip), [c, s] = unit(w); return -s * dot(n, eye.slice(0, 2)) + c * eye[2] > 0; };
  const box = ps => [0, 1].map(i => [Math.min(...ps.map(p => p[i])), Math.max(...ps.map(p => p[i]))]);
  /** 角の形（おうぎ形）。頂点 V、a0° から th° ひらく */
  const sector = (V, R, a0, th) => [V, ...MA.range(0, 1, 1 / 24).map(t => add(V, unit(a0 + th * t), R))];
  return { add, sub, dot, lerp, dist, unit, ang, rot, SIZE, UNIT, K, toF, onBD, make, foot, fold, carry, cam, front, box, sector };
})();
