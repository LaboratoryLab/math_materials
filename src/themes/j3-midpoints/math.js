/* 中点連結定理と四角形：計算だけ。点は [x, y]、角は度。図形を動かすのは平行移動だけ。表示は view.js */
MA.math['j3-midpoints'] = (() => {
  const D2 = Math.PI / 180, add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], lerp = (p, q, u) => add(p, sub(q, p), u), mid = (p, q) => lerp(p, q, .5);
  const len = v => Math.hypot(v[0], v[1]), dist = (p, q) => len(sub(p, q)), dot = (u, v) => u[0] * v[0] + u[1] * v[1], cross = (u, v) => u[0] * v[1] - u[1] * v[0], ang = v => Math.atan2(v[1], v[0]) / D2, unit = a => [Math.cos(a * D2), Math.sin(a * D2)], norm = v => v.map(t => t / len(v));
  const move = (ps, v, u = 1) => ps.map(p => add(p, v, u));
  /** 四角形の4辺の中点 P(AB), Q(BC), R(CD), S(DA) */
  const mids = V => V.map((p, i) => mid(p, V[(i + 1) % 4]));

  /* ---------- 問い1：三角形。BC は動かさない ---------- */
  const BASE = 10, tri = (x, y) => { const A = [x, y], B = [0, 0], C = [BASE, 0]; return { A, B, C, M: mid(A, B), N: mid(A, C), L: mid(B, C) }; };

  /* ---------- 問い2：四角形。A→B→C→D は左回り。頂点は 12×10 の枠の中の 0.5 きざみの点 ---------- */
  const BOX = [12, 10], STEP = .5, V0 = [[1.5, 9.5], [2, 2.5], [11.5, 1], [9.5, 7.5]];
  const distSeg = (p, a, b) => { const d = sub(b, a), t = Math.min(1, Math.max(0, dot(sub(p, a), d) / dot(d, d))); return dist(p, add(a, d, t)); };
  const hit = (a, b, c, d) => cross(sub(b, a), sub(c, a)) * cross(sub(b, a), sub(d, a)) <= 0 && cross(sub(d, c), sub(a, c)) * cross(sub(d, c), sub(b, c)) <= 0;
  const area = V => V.reduce((s, p, i) => s + cross(p, V[(i + 1) % V.length]), 0) / 2;
  /** 内角（0〜360°）。180° より大きければ、そこがへこんでいる */
  const inner = (V, i) => { const a = ang(sub(V[(i + 3) % 4], V[i])) - ang(sub(V[(i + 1) % 4], V[i])); return ((a % 360) + 360) % 360; };
  const dent = V => [0, 1, 2, 3].findIndex(i => inner(V, i) > 180);
  /** 図にできる四角形か。辺が交わらない・どの角も 180° に近くない・つぶれていない・中点どうしもはなれている */
  const fits = V => { const [A, B, C, D] = V; if (V.some(p => p[0] < 0 || p[1] < 0 || p[0] > BOX[0] || p[1] > BOX[1]) || V.some((p, i) => dist(p, V[(i + 1) % 4]) < 3)) return false;
    if (hit(A, B, C, D) || hit(B, C, D, A) || area(V) < 12) return false;
    const u = sub(C, A), v = sub(D, B); if (len(u) < 4 || len(v) < 4 || Math.abs(cross(u, v)) < .35 * len(u) * len(v)) return false;
    return V.every((p, i) => { const w = inner(V, i); return w > 18 && w < 334 && Math.abs(w - 180) > 12 && Math.min(distSeg(p, V[(i + 1) % 4], V[(i + 2) % 4]), distSeg(p, V[(i + 2) % 4], V[(i + 3) % 4])) > 1; }); };
  /** i 番目の頂点を、図にできる一番近い点へ直した四角形。どこにもなければ、はじめの四角形 */
  const snap = (V, i) => { if (fits(V)) return V; let best = null, e = 1e9; for (let x = 0; x <= BOX[0]; x += STEP) for (let y = 0; y <= BOX[1]; y += STEP) { const d = (x - V[i][0]) ** 2 + (y - V[i][1]) ** 2; if (d >= e - 1e-9) continue; const W = V.map((p, j) => j === i ? [x, y] : p); if (fits(W)) { best = W; e = d; } } return best || V0; };
  /** 対角線 AC で2つの三角形に分けて、AC に垂直な向きへはなす。low：△ABC、up：△DAC を動かすベクトル。D が AC より B の側にあるとき（へこみ）は、その分よけいに上げる */
  const GAP = 2.3, split = V => { const [A, B, C, D] = V; let n = norm(sub(C, A)); n = [-n[1], n[0]]; if (dot(n, sub(B, A)) > 0) n = n.map(t => -t); const h = dot(n, sub(D, A)), up = GAP / 2 + Math.max(0, -h); return { n, h, low: n.map(t => -t * GAP / 2), up: n.map(t => t * up) }; };
  /** 1つの頂点を AC の反対側まで動かして、へこんだ四角形（はじめからへこんでいればふつうの四角形）にする通り道（u：0〜1）。
   *  ふつうは D、B がへこんでいるときは B を動かす。AC の中点を通るので、途中で辺どうしが交わらない */
  const tour = (V, u) => { const [A, B, C, D] = V, { n, h } = split(V), O = mid(A, C), i = h < 0 && dent(V) === 1 ? 1 : 3, far = Math.min(3, ...[0, 1].map(j => n[j] > 0 ? (BOX[j] - O[j]) / n[j] : n[j] < 0 ? -O[j] / n[j] : 3)), T = h > 0 ? lerp(O, B, .26) : add(O, n, far), a = dist(V[i], O), b = dist(O, T), t = u * (a + b), p = t < a ? lerp(V[i], O, t / a) : lerp(O, T, (t - a) / b); return V.map((q, j) => j === i ? p : q); };

  /* ---------- 問い3：対角線の長さと角。AC=8、交点 O は AC も BD も2等分しない ---------- */
  const AC = 8, TILT = 145, OA = 2.2, KB = .38, cut = (b, x) => { const a = unit(TILT), d = unit(TILT + 180 - x); return { O: [0, 0], V: [a.map(t => t * OA), d.map(t => t * KB * b), a.map(t => -t * (AC - OA)), d.map(t => -t * (1 - KB) * b)] }; };
  /** 中点を結んだ四角形の種類。辺の長さと角だけから決める */
  const kind = W => { const S = W.map((p, i) => dist(p, W[(i + 1) % 4])), eq = S.every(v => Math.abs(v - S[0]) < 1e-9), r = [0, 1, 2, 3].every(i => Math.abs(inner(W, i) - 90) < 1e-7); return eq && r ? 'square' : r ? 'rect' : eq ? 'rhomb' : 'para'; };
  return { add, sub, lerp, mid, len, dist, dot, cross, ang, unit, norm, move, mids, BASE, tri, BOX, STEP, V0, area, inner, dent, fits, snap, GAP, split, tour, AC, cut, kind };
})();
