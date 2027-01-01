/* 三平方の定理：直角三角形の斜辺の正方形 c² のまわりに合同な直角三角形を4つ置くと、1辺 a+b の正方形になる。
   三角形を3つ、平行移動するだけで、残りが c² から a² と b² に変わる。計算だけ。表示は view.js */
MA.math['j3-pythagoras'] = (() => {
  const B0 = 4, add = (p, q) => [p[0] + q[0], p[1] + q[1]], lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  const rot = (p, w) => [p[0] * Math.cos(w) - p[1] * Math.sin(w), p[0] * Math.sin(w) + p[1] * Math.cos(w)];
  const box = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], move = (p, v, u = 1) => p.map(q => [q[0] + v[0] * u, q[1] + v[1] * u]);
  /** a：横の辺、b：たての辺。もとの三角形は直角の頂点が (0,0)。大きな正方形は (0,0) から (s,s)。
      T：三角形4つ（直角の頂点、もとの a の端、もとの b の端の順）。0 がもとの三角形で、中心のまわりに 90° ずつ回した位置（右下、右上、左上） */
  const make = (a, b = B0) => {
    const s = a + b, T = [[[0, 0], [a, 0], [0, b]], [[s, 0], [s, a], [a, 0]], [[s, s], [b, s], [s, a]], [[0, s], [0, b], [b, s]]];
    return { a, b, s, T, c2: [[a, 0], [s, a], [b, s], [0, b]], a2: box(0, -a, a), b2: box(-b, 0, b), big: box(0, 0, s),
      go: [[0, 0], [0, b], [-b, -a], [a, 0]], // 並べかえの平行移動（0 は動かない）
      up: [0, s], right: [s, 0] }; // a² は上へ、b² は右へ、大きな正方形の1辺の分だけ移すと、残りの2か所に入る
  };
  /** 三角形を写して c² の次の辺へ運ぶ。k 番目の位置から k+1 番目へ。重心をまっすぐ動かしながら 90° 回す（大きさも形も変わらない） */
  const copy = (r, k, u) => { const g = t => [0, 1].map(i => (t[0][i] + t[1][i] + t[2][i]) / 3), p = r.T[k], o = g(p), c = lerp(o, g(r.T[k + 1]), u); return p.map(q => add(c, rot([q[0] - o[0], q[1] - o[1]], Math.PI / 2 * u))); };
  /** 並べかえの途中。u[k]：三角形 k がどこまで動いたか（0〜1）。平行移動だけ。turn の順に動かすと、途中でも重ならない */
  const slide = (r, u) => r.T.map((p, k) => move(p, r.go[k], u[k]));
  /** 並べかえを1つずつ進める。v：0〜3（1 で右上、2 で左上、3 で右下の三角形まで動かし終わる）。逆にたどると、もとの並べ方にもどる */
  const turn = v => { const e = i => { const x = Math.min(1, Math.max(0, v - i)); return x * x * (3 - 2 * x); }; return [0, e(2), e(0), e(1)]; };
  /** 残りの2か所（1辺 a と1辺 b の正方形） */
  const holes = r => ({ a: box(0, r.b, r.a), b: box(r.a, 0, r.b) });
  return { make, copy, slide, turn, holes, move, lerp, b: B0 };
})();
