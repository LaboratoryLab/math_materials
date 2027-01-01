/* 平方根と正方形の1辺：計算だけ。表示は view.js。三平方の定理は使わない（面積と、2乗の大小だけ） */
MA.math['j3-sqrt'] = (() => {
  const lerp = (a, b, u) => a + (b - a) * u, ease = x => { const v = MA.clamp(x, 0, 1); return v * v * (3 - 2 * v); };
  const turn = (p, c, w) => { const x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(w) - y * Math.sin(w), c[1] + x * Math.sin(w) + y * Math.cos(w)]; };

  /* ---------- 1：√2 の大きさ。原点は、外の正方形の下の辺の真ん中（中の正方形のいちばん下の頂点） ---------- */
  const OUT = [[-1, 0], [1, 0], [1, 2], [-1, 2]], IN = [[0, 0], [1, 1], [0, 2], [-1, 1]];
  /** 四すみの三角形（直角の頂点が先）と、回す中心（中の正方形の辺の真ん中） */
  const CORNER = OUT.map((v, i) => { const q = [IN[0], IN[1], IN[2], IN[3]], a = q[(i + 3) % 4], b = q[i]; return { p: [v, a, b], c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; });
  /** i 番目の三角形を、辺の真ん中のまわりに 180°×u だけ回す */
  const corner = (i, u) => CORNER[i].p.map(p => turn(p, CORNER[i].c, Math.PI * u));
  /** 中の正方形を、いちばん下の頂点のまわりに 45°×u だけ回して、1辺を数直線に重ねる */
  const lay = u => IN.map(p => turn(p, [0, 0], -Math.PI / 4 * u));
  /** 面積 a の正方形の1辺を、10^-d きざみの数ではさむ。p²≦a·100^d となる最大の整数 p を、かけ算だけでさがす */
  const between = (a, d) => { const N = a * 100 ** d, e = 10 ** d; let p = 0; for (let b = 4 * e; b >= 1; b = Math.floor(b / 2)) while ((p + b) ** 2 <= N) p += b; return { lo: p / e, hi: (p + 1) / e, lo2: p * p / 100 ** d, hi2: (p + 1) ** 2 / 100 ** d, exact: p * p === N }; };
  /** くらべる正方形の1辺。段階 n の進み具合 u での、下の数・上の数・きざみの細かさ */
  const probe = (n, u) => {
    if (n < 5) return { lo: 1, hi: 2, d: 0 };
    if (n === 5) { const k = Math.min(4, Math.max(0, Math.floor((u - .04) / .09) + 1)); return { lo: 1 + k / 10, hi: u < .46 ? 2 : 1.5, d: 1 }; }
    const k = u < .2 ? 0 : 1; return { lo: 1.4 + k / 100, hi: u < .32 ? 1.5 : 1.42, d: 2 };
  };

  /* ---------- カメラ：k は 1 の長さ(px)、x は 0 の点の左はしからの px、y は 0 の高さの下はしからの px ---------- */
  const fit = (w, h, [x0, x1, y0, y1], [l, r, t, b], f = 1) => { const k = Math.min((w - l - r) / (x1 - x0), (h - t - b) / (y1 - y0)) * f; return { k, x: l + (w - l - r - k * (x1 - x0)) / 2 - k * x0, y: b + (h - t - b - k * (y1 - y0)) / 2 - k * y0 }; };
  /** 2つのカメラの間。同じ割合で拡大していき、動かない1点を目がけて近づく */
  const between2 = (A, B, u) => { if (u <= 0) return A; if (u >= 1) return B; const k = A.k * (B.k / A.k) ** u, v = Math.abs(B.k / A.k - 1) < 1e-3 ? u : (k - A.k) / (B.k - A.k); return { k, x: lerp(A.x, B.x, v), y: lerp(A.y, B.y, v) }; };

  /* ---------- 2：面積 m の正方形を、たてと横に n 枚ずつ ---------- */
  const tiles = (n, m, u) => { const t = Math.sqrt(m), g = .26 * t * n / (n - 1) * (1 - u), o = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) o.push([i * (t + g), j * (t + g)]); return { t, S: n * t, area: n * n * m, W: n * t + (n - 1) * g, o }; };

  /* ---------- 3：面積 a, b の正方形と、面積 a+b の正方形 ---------- */
  const pair = (a, b) => { const p = Math.sqrt(a), q = Math.sqrt(b); return { p, q, T: p + q, R: Math.sqrt(a + b), gap: .13 * (p + q), rest: [[p, 0, q, p], [0, p, p, q]] }; };
  return { lerp, ease, turn, OUT, IN, CORNER, corner, lay, between, probe, fit, cam: between2, tiles, pair };
})();
