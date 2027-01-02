/* 三平方の定理の6通りの説明で使う、図形の位置と動き。計算だけ。表示は view.js。
   もとの直角三角形は、直角の頂点が (0,0)、横の辺が a、たての辺が b。動きは平行移動と回転だけ（例外：sim の折り返しと、shear のずらし） */
MA.math['j3-pythagoras'] = (() => {
  const B0 = 4, add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], mul = (p, k) => [p[0] * k, p[1] * k], lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  const rot = (p, w) => [p[0] * Math.cos(w) - p[1] * Math.sin(w), p[0] * Math.sin(w) + p[1] * Math.cos(w)], ctr = p => mul(p.reduce(add), 1 / p.length);
  const box = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], move = (p, v, u = 1) => p.map(q => add(q, mul(v, u)));
  /** 図形 p を、点 o のまわりに角 w だけ回す */
  const turnAt = (p, o, w) => p.map(q => add(o, rot(sub(q, o), w)));
  /** 図形 p を、合同で同じ向き（裏返しでない）の図形 q へ運ぶ途中。真ん中の点をまっすぐ動かしながら回す（大きさも形も変わらない） */
  const carry = (p, q, u) => { const o = ctr(p), e = ctr(q), d = f => Math.atan2(f[1][1] - f[0][1], f[1][0] - f[0][0]); let w = d(q) - d(p); while (w > Math.PI + 1e-9) w -= 2 * Math.PI; while (w < -Math.PI + 1e-9) w += 2 * Math.PI; return move(turnAt(p, o, w * u), sub(e, o), u); };

  /* ---------- 並べかえ・式で計算：1辺 a+b の正方形の中に、c² と三角形4つ ---------- */
  /** T：三角形4つ（直角の頂点、a の端、b の端の順）。0 がもとの三角形で、中心のまわりに 90° ずつ回した位置（右下、右上、左上） */
  const make = (a, b = B0) => {
    const s = a + b, T = [[[0, 0], [a, 0], [0, b]], [[s, 0], [s, a], [a, 0]], [[s, s], [b, s], [s, a]], [[0, s], [0, b], [b, s]]];
    return { a, b, s, T, c2: [[a, 0], [s, a], [b, s], [0, b]], a2: box(0, -a, a), b2: box(-b, 0, b), big: box(0, 0, s),
      go: [[0, 0], [0, b], [-b, -a], [a, 0]], // 並べかえの平行移動（0 は動かない）
      up: [0, s], right: [s, 0] }; // a² は上へ、b² は右へ、大きな正方形の1辺の分だけ移すと、残りの2か所に入る
  };
  /** 並べかえの途中。u[k]：三角形 k がどこまで動いたか（0〜1）。平行移動だけ。turn の順に動かすと、途中でも重ならない */
  const slide = (r, u) => r.T.map((p, k) => move(p, r.go[k], u[k]));
  /** 並べかえを1つずつ進める。v：0〜3（1 で右上、2 で左上、3 で右下の三角形まで動かし終わる）。逆にたどると、もとの並べ方にもどる */
  const turn = v => { const e = i => { const x = Math.min(1, Math.max(0, v - i)); return x * x * (3 - 2 * x); }; return [0, e(2), e(0), e(1)]; };
  /** 残りの2か所（1辺 a と1辺 b の正方形）と、そのほかの長方形2つ（たてと横が a と b） */
  const holes = r => ({ a: box(0, r.b, r.a), b: box(r.a, 0, r.b), ab: [box(0, 0, r.a, r.b), box(r.a, r.b, r.b, r.a)] });

  /* ---------- 内側に並べる：1辺 c の正方形の内側に、斜辺を外にして4つ ---------- */
  /** T：下、右、上、左の順。hole：まん中のすきま（1辺 |a−b|）。long：下の三角形の長い方の辺（すみ → 直角の頂点）、cutAt：その上で、短い辺と同じ長さの所 */
  const inner = (a, b = B0) => {
    const c = Math.sqrt(a * a + b * b), o = [c / 2, c / 2], T0 = [[a * a / c, a * b / c], [0, 0], [c, 0]], T = [0, 1, 2, 3].map(k => turnAt(T0, o, Math.PI / 2 * k)), hole = T.map(t => t[0]);
    return { a, b, c, sq: box(0, 0, c), T, hole, long: [a < b ? [c, 0] : [0, 0], hole[0]], cutAt: a < b ? hole[1] : hole[3] };
  };
  /** 三角形を写して、k 番目の位置から k+1 番目へ運ぶ途中。90° 回しながら、正方形の真ん中の方を通って運ぶ（外へはみ出さない） */
  const around = (r, k, u) => { const o = [r.c / 2, r.c / 2], h = mul(add(ctr(r.T[k]), ctr(r.T[k + 1])), .5); return move(carry(r.T[k], r.T[k + 1], u), sub(o, h), Math.sin(Math.PI * u)); };

  /* ---------- 切って移す：b²（左）と a²（右）を横に並べ、2つの三角形を切って 90° 回す ---------- */
  /** 凸多角形 p の、直線 x=k より左（または右）の部分。なければ null */
  const clip = (p, k, left) => { const out = [], ok = q => left ? q[0] <= k + 1e-12 : q[0] >= k - 1e-12; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; if (ok(q)) out.push(q); if (ok(q) !== ok(r)) out.push(lerp(q, r, (k - q[0]) / (r[0] - q[0]))); }); return out.length > 2 && Math.max(...out.map(q => Math.abs(q[0] - k))) > 1e-9 ? out : null; };
  /** T：切りとる三角形（直角の頂点、a の端、b の端）。parts：それを、もとの正方形（a か b）ごとに分けたもの。keep：動かない部分。pivot, ang：回す中心と角。orig：くらべるために空いた所に置く、もとの三角形（gap だけはなす） */
  const cut = (a, b = B0, gap = 1) => {
    const s = a + b, P = [a, 0], L = [0, b], R = [s, a], top = [b, s], g = gap, T = [[[0, 0], P, L], [[s, 0], R, P]], split = p => [['b', clip(p, b, true)], ['a', clip(p, b, false)]].filter(x => x[1]);
    const K = a <= b ? [b, a * (b - a) / b] : [b, b - b * b / a], U = [b, b], V = [b, a]; // K：切る線と、2つの正方形のさかい目がまじわる点
    return { a, b, s, P, L, R, top, a2: box(b, 0, a), b2: box(0, 0, b), T, parts: T.map(split), keep: a <= b ? { b: [P, K, U, L], a: [K, R, V] } : { b: [L, K, U], a: [P, R, V, K] }, pivot: [L, R], ang: [Math.PI / 2, -Math.PI / 2], c2: [P, R, top, L],
      orig: a <= b ? [[b + g, a + g], [s + g, a + g], [b + g, s + g]] : [[b - g, b + g], [b - g, s + g], [-g, b + g]], box: a <= b ? [0, s + g, 0, s + g] : [-g, s, 0, s + g] };
  };

  /* ---------- 相似を使う：斜辺を下にして、直角の頂点から垂線をひく ---------- */
  /** B（○の角）が (0,0)、A（×の角）が (c,0)、C が直角の頂点、D が垂線の足。x=BD、y=DA */
  const sim = (a, b = B0) => { const c = Math.sqrt(a * a + b * b), x = a * a / c, h = a * b / c; return { a, b, c, x, y: b * b / c, h, A: [c, 0], B: [0, 0], C: [x, h], D: [x, 0] }; };
  /** 小さい三角形 k（左が a、右が b）を写し、斜辺を折り目に、紙のように下へ裏返す途中。順は、直角の頂点、左の端、右の端。途中は、手前に起き上がった分だけ上にずれて見える */
  const flip = (r, k, u) => { const v = [r.x, r.h * (Math.cos(Math.PI * u) + .35 * Math.sin(Math.PI * u))]; return k === 'a' ? [r.D, r.B, v] : [r.D, v, r.A]; };
  /** もとの三角形と同じ向きで、斜辺の長さが L の三角形（直角の頂点、左の端、右の端）。左の端が o */
  const same = (r, L, o) => [r.C, r.B, r.A].map(p => add(o, mul(p, L / r.c)));

  /* ---------- 等積変形：底辺をとめたまま、平行にずらす ---------- */
  /** 1つの正方形について、ずらし2回と回転1回。P,Q：底辺、e：底辺から向かいの辺へ垂直に進む分（高さ）、d：向かいの辺のずれ。first：正方形 → 平行四辺形、last：平行四辺形 → c² の中の長方形 rect。間に、o を中心に w だけ回す */
  const shear = (a, b = B0) => {
    const C = [0, 0], B = [a, 0], A = [0, b], n = [b, a], D = add(B, mul(sub(A, B), a * a / (a * a + b * b)));
    const one = (o, w, Q, e, d) => ({ o, w, first: { P: o, Q, e, d }, last: { P: o, Q: add(o, n), e: sub(D, o), d: sub(C, D) }, rect: [o, add(o, n), add(D, n), D] });
    return { D, n, a: one(B, -Math.PI / 2, [a, -a], [-a, 0], [0, b]), b: one(A, Math.PI / 2, [-b, b], [0, -b], [a, 0]) };
  };
  /** ずらした形。u：ずれの割合 */
  const para = ({ P, Q, e, d }, u) => { const v = add(e, mul(d, u)); return [P, Q, add(Q, v), add(P, v)]; };
  /** うすい紙 n 枚のたば。1枚1枚は同じ大きさの長方形で、平行移動しただけ */
  const sheets = ({ P, Q, e, d }, u, n) => MA.range(0, n - 1).map(i => { const v = add(mul(e, i / n), mul(d, u * (i + .5) / n)), t = mul(e, 1 / n), p = add(P, v), q = add(Q, v); return [p, q, add(q, t), add(p, t)]; });

  return { make, slide, turn, holes, inner, around, cut, sim, flip, same, shear, para, sheets, move, lerp, carry, turnAt, box, ctr, b: B0 };
})();
