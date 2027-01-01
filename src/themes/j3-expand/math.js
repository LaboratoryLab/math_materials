/* 乗法公式と面積：長方形・正方形を切り分けた部品と、その動き（平行移動と90°の回転だけ）。計算だけ。表示は view.js
   座標は、もとの図形の左上のかどが (0,0)。右が +、下が −。部品は [左, 下, 横, 縦] */
MA.math['j3-expand'] = (() => {
  const A = 10, X = 10, XA = 4, GAP = 1.3; // a（または x）の長さ、(x+a)(x+b) の a、切り取った長方形をもとの図形の外に置くときのすきま
  const pts = ([x, y, w, h]) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], mid = ([x, y, w, h]) => [x + w / 2, y + h / 2];
  const shift = ([x, y, w, h], dx, dy) => [x + dx, y + dy, w, h];
  /** 部品 r を、左まわりに 90° 回しながら to へ運ぶ（u：0〜1）。横と縦が入れかわる。中心は、先に横、あとから上へ動く曲線の上（bend）か、まっすぐ */
  const spin = (r, to, u, bend) => { const p = mid(r), q = mid(to), m = bend ? [q[0], p[1]] : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c = [0, 1].map(i => (1 - u) ** 2 * p[i] + 2 * u * (1 - u) * m[i] + u * u * q[i]), t = Math.PI / 2 * u;
    return pts(r).map(([x, y]) => [c[0] + (x - p[0]) * Math.cos(t) - (y - p[1]) * Math.sin(t), c[1] + (x - p[0]) * Math.sin(t) + (y - p[1]) * Math.cos(t)]); };
  /** k：公式。xab (x+a)(x+b)、plus (a+b)²、minus (a−b)²、diff (a+b)(a−b)。b：動かす長さ */
  const make = (k, b) => {
    if (k === 'xab') return { W: X + b, H: X + XA, all: [0, -X - XA, X + b, X + XA], x2: [0, -X, X, X], bx: [X, -X, b, X], ax: [0, -X - XA, X, XA], ab: [X, -X - XA, b, XA], to: [X + b, -X, XA, X] };
    if (k === 'plus') return { W: A + b, H: A + b, all: [0, -A - b, A + b, A + b], a2: [0, -A, A, A], p: [A, -A, b, A], q: [0, -A - b, A, b], b2: [A, -A - b, b, b] }; // p：右上の ab、q：左下の ab
    const d = A - b, r = { W: A, H: A, d, all: [0, -A, A, A], up: [0, -d, A, d], low: [0, -A, d, b], b2: [d, -A, b, b] };
    return k === 'minus' ? { ...r, keep: [0, -d, d, d], right: [d, -A, b, A], under: [0, -A, A, b] } : { ...r, to: [A, -d, b, d], L: [[0, -A], [d, -A], [d, -d], [A, -d], [A, 0], [0, 0]] };
  };
  /** 表の値。左：まとまりのまま計算、右：項に分けて計算 */
  const value = (k, b) => k === 'xab' ? [(X + XA) * (X + b), X * X + (XA + b) * X + XA * b] : k === 'plus' ? [(A + b) ** 2, A * A + b * b] : k === 'minus' ? [(A - b) ** 2, A * A - 2 * A * b] : [(A + b) * (A - b), A * A - b * b];
  return { A, X, XA, GAP, pts, mid, shift, spin, make, value };
})();
