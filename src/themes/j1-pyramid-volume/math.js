/* 立方体を3つの四角錐に分ける：計算だけ。座標は [右, おく, 上]、原点は立方体の真ん中。
   頂点 O は、上の面の左手前の頂点。四角錐は 0：下の面、1：おくの面、2：右の面 を底面とする。
   動きは回転だけで表す（たおす tip → 向きをそろえる turn。どちらも 0〜1 で、1 のとき 90°）。形は変えない */
MA.math['j1-pyramid-volume'] = (() => {
  const A = 6, R = A / 2, N = 12, EL = 24 * Math.PI / 180, RAD = Math.PI / 180;
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], sub = (p, q) => p.map((v, i) => v - q[i]), cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  /** back：おくの面が下に来る向きにたおす、right：右の面が下に来る向きにたおす、up：上から見て左回りに回す */
  const rot = {
    back: ([x, y, z], a) => [x, y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)],
    right: ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)],
    up: ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]
  };
  /** 四角錐ごとの回し方と、底面のある向き */
  const HOW = [{ tip: null, turn: 0, out: [0, 0, -1] }, { tip: 'back', turn: 1, out: [0, 1, 0] }, { tip: 'right', turn: -1, out: [1, 0, 0] }];
  /** もとになる四角錐の頂点：O（頂点）、F（O の真下）、残りの底面の点。FACES の先頭が底面 */
  const P0 = [[-R, -R, R], [-R, -R, -R], [R, -R, -R], [R, R, -R], [-R, R, -R]], FACES = [[1, 4, 3, 2], [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1]], EDGES = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]];
  /** 立方体の中での四角錐 i（点の順は P0 と同じ役目）。[1→4] の順は、そろえたときに P0 と重なる順 */
  const inCube = HOW.map(h => P0.map(p => { let q = h.turn ? rot.up(p, -h.turn * Math.PI / 2) : p; if (h.tip) q = rot[h.tip](q, -Math.PI / 2); return q.map(v => MA.round(v, 9)); }));
  const pyr = (i, tip = 0, turn = 0) => inCube[i].map(p => { const h = HOW[i], q = h.tip ? rot[h.tip](p, tip * Math.PI / 2) : p; return h.turn ? rot.up(q, h.turn * turn * Math.PI / 2) : q; });
  /** 面の外向きの法線 */
  const normal = (V, f) => { const n = cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])), l = Math.sqrt(dot(n, n)); return n.map(v => v / l); };
  /** 見る向き th（度）。at：点→図の座標、eye：見る人のほうへの向き */
  const look = th => { const az = (th - 90) * RAD, c = MA.cam(az, EL); return { at: p => c(p).slice(0, 2), eye: [Math.cos(EL) * Math.cos(az), Math.cos(EL) * Math.sin(az), Math.sin(EL)] }; };
  /** 立方体の中での、おくから手前への順。2つの境の平面はどれも O を通り、法線が out の差なので、out と eye の内積で並ぶ */
  const order = eye => [0, 1, 2].sort((i, j) => dot(HOW[i].out, eye) - dot(HOW[j].out, eye));
  /** 直方体（x0〜x1, y0〜y1, z0〜z1）の点と面。角柱・うすい板に使う */
  const box = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  const BF = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], BE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  /** 下から k 枚目の板。高さ h、ずらし具合 m（0：O の真下の角にそろえる、1：真ん中にそろえる）。大きさは m で変わらない */
  const slab = (k, h, m) => { const a = A * (1 - (k + .5) / N), d = (A - a) / 2 * m, z = k * h / N - R; return box(d - R, d - R + a, d - R, d - R + a, z, z + h / N); };
  const plate = (k, h) => box(-R, R, -R, R, k * h / N - R, (k + 1) * h / N - R);
  const prism = h => A * A * h, cone = h => prism(h) / 3;
  return { A, R, N, EL, HOW, FACES, EDGES, BF, BE, P0, inCube, pyr, normal, look, order, box, slab, plate, prism, cone, dot, sub };
})();
