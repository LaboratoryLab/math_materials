/* 角錐の体積：どの説明でも使う計算だけ。座標は [右, おく, 上]。立体は { V:点の列, F:面（点の番号）の列 } で表す。
   動きは平行移動と回転だけ。うすい板も、切ったあとは平行移動しかしない */
MA.math['j1-pyramid-volume'] = (() => {
  const A = 6, R = A / 2, N = 12, EL = 24 * Math.PI / 180, RAD = Math.PI / 180, TH = 36;
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], sub = (p, q) => p.map((v, i) => v - q[i]), cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  /** 見る向き th（度）。at：点→図の座標、eye：見る人のほうへの向き */
  const look = th => { const az = (th - 90) * RAD, c = MA.cam(az, EL); return { at: p => c(p).slice(0, 2), eye: [Math.cos(EL) * Math.cos(az), Math.cos(EL) * Math.sin(az), Math.sin(EL)] }; };

  /* ---------- 立体（どれも、へこみのない立体） ---------- */
  const cyc = n => MA.range(0, n - 1);
  /** 底面の多角形 B（[x,y] の列）を、高さ z0 から z1 までのばした柱。面の順は、下、上、側面 */
  const prism = (B, z0, z1) => { const n = B.length; return { V: [...B.map(p => [...p, z0]), ...B.map(p => [...p, z1])], F: [cyc(n), cyc(n).map(i => n + i), ...cyc(n).map(i => [i, (i + 1) % n, n + (i + 1) % n, n + i])] }; };
  /** 底面が B（高さ z0）、頂点が top の錐。点の順は、底面の点、頂点。面の先頭が底面 */
  const cone = (B, z0, top) => { const n = B.length; return { V: [...B.map(p => [...p, z0]), top], F: [cyc(n), ...cyc(n).map(i => [i, (i + 1) % n, n])] }; };
  /** 4つの点の三角錐。面の先頭は、はじめの3点 */
  const tetra = (...V) => ({ V, F: [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]] });
  /** 面の外向きの法線（立体の真ん中から見て外） */
  const normals = ({ V, F }) => { const c = [0, 1, 2].map(k => V.reduce((s, p) => s + p[k], 0) / V.length); return F.map(f => { const n = cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])), l = Math.sqrt(dot(n, n)) * (dot(n, sub(V[f[0]], c)) < 0 ? -1 : 1); return n.map(v => v / l); }); };
  /** 辺：となりあう2つの面の番号つき */
  const edges = F => { const m = new Map(); F.forEach((f, i) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], k = a < b ? `${a},${b}` : `${b},${a}`; m.has(k) ? m.get(k).f.push(i) : m.set(k, { a, b, f: [i] }); })); return [...m.values()]; };
  /** くっついている立体を、おくから手前へならべる。i の面のうち、むこう向きの面の外に j が全部あれば、j は i の後ろ（手前向きの面の外なら、前） */
  const order = (S, eye) => {
    const ns = S.map(normals), out = (i, j, k) => S[i].F.some((f, q) => k * dot(ns[i][q], eye) > 1e-9 && S[j].V.every(p => dot(ns[i][q], sub(p, S[i].V[f[0]])) > -1e-6)), back = (j, i) => out(i, j, -1) || out(j, i, 1), behind = (j, i) => back(j, i) && !back(i, j); // 両方いえる2つは、見た目が重ならない
    const left = S.map((_, i) => i), L = []; while (left.length) { const q = left.findIndex(i => left.every(j => i === j || !behind(j, i))); L.push(...left.splice(Math.max(q, 0), 1)); } return L;
  };

  /* ---------- 底面 ---------- */
  const SQ = [[-R, -R], [R, -R], [R, R], [-R, R]], DISK = MA.range(0, 47).map(i => [R * Math.cos(i * Math.PI / 24), R * Math.sin(i * Math.PI / 24)]);
  const area = B => Math.abs(B.reduce((s, p, i) => { const q = B[(i + 1) % B.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
  /** ふつうの三角形（どの辺も角もちがう）。はじめの向きで見て [右, 手前] の座標で決め、面積が 18、重心が原点になるように置く */
  const TRI = (() => { const P = [[-3.4, -2.8], [-1.6, 2.6], [3.6, -1]], g = [0, 1].map(k => (P[0][k] + P[1][k] + P[2][k]) / 3), k = Math.sqrt(18 / area(P)), az = (TH - 90) * RAD; return P.map(p => { const r = (p[0] - g[0]) * k, d = (p[1] - g[1]) * k; return [-Math.sin(az) * r + Math.cos(az) * d, Math.cos(az) * r + Math.sin(az) * d]; }); })();
  const PENTA = [[-3.1, -1.1], [-.4, -3], [2.9, -1.5], [2.4, 1.9], [-1.7, 2.6]];
  const BASE = { sq: { B: SQ, S: 36 }, tri: { B: TRI, S: 18 }, disk: { B: DISK, S: 9 * Math.PI } };

  /* ---------- うすい板 ---------- */
  /** 底面 B を、点 q（頂点の真下）のほうへ s 倍にちぢめた形 */
  const shrink = (B, q, s) => B.map(p => [q[0] + (p[0] - q[0]) * s, q[1] + (p[1] - q[1]) * s]);
  /** 錐の、下から k 枚目の板（N 枚に切る）。底の高さ z0、全体の高さ h、頂点の真下 q。q を動かすと、大きさはそのままで、板が平行移動する */
  const slab = (B, q, k, h, z0) => prism(shrink(B, q, 1 - (k + .5) / N), z0 + k * h / N, z0 + (k + 1) * h / N);
  const plate = (B, k, h, z0) => prism(B, z0 + k * h / N, z0 + (k + 1) * h / N);
  /** 板 n 枚の階段の形の、上から j 枚目。1辺は底面の j/n。かど [-R,-R] にそろえて重ねる */
  const stair = (n, j, h, z0) => prism(shrink(SQ, [-R, -R], j / n), z0 + h * (1 - j / n), z0 + h * (1 - (j - 1) / n));
  /** ブロックの数：階段の形（1×1 から n×n まで）と、四角柱（n×n が n 段） */
  const blocks = n => { let s = 0; for (let j = 1; j <= n; j++) s += j * j; return { step: s, full: n * n * n, rate: s / (n * n * n) }; };

  /* ---------- 立方体を分ける（原点は立方体の真ん中） ---------- */
  /** back：おくの面が下に来る向きにたおす、right：右の面が下に来る向きにたおす、up：上から見て左回りに回す */
  const rot = {
    back: ([x, y, z], a) => [x, y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)],
    right: ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)],
    up: ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]
  };
  /** 3つに分ける：頂点は、上の面の左手前の O。底面は 0：下、1：おく、2：右の面。たおす tip → 向きをそろえる turn（0〜1 で、1 のとき 90°） */
  const THREE = [{ tip: null, turn: 0 }, { tip: 'back', turn: 1 }, { tip: 'right', turn: -1 }], P0 = cone(SQ, -R, [-R, -R, R]);
  const inCube = THREE.map(h => P0.V.map(p => { let q = h.turn ? rot.up(p, -h.turn * Math.PI / 2) : p; if (h.tip) q = rot[h.tip](q, -Math.PI / 2); return q.map(v => MA.round(v, 9)); }));
  const third = (i, tip = 0, turn = 0) => ({ F: P0.F, V: inCube[i].map(p => { const h = THREE[i], q = h.tip ? rot[h.tip](p, tip * Math.PI / 2) : p; return h.turn ? rot.up(q, h.turn * turn * Math.PI / 2) : q; }) });
  /** 6つに分ける：頂点は真ん中の点 P。底面は、下・上・おく・右・左・手前の面。[回す向き, 角, 底面のある向き]。t：0 は立方体の中の向き、1 は底面が下。自分の真ん中のまわりに回る。mid：立方体の中での、その真ん中 */
  const SIX = [['back', 0, [0, 0, -1]], ['back', 180, [0, 0, 1]], ['back', -90, [0, 1, 0]], ['right', -90, [1, 0, 0]], ['right', 90, [-1, 0, 0]], ['back', 90, [0, -1, 0]]], Q0 = cone(SQ, -R / 2, [0, 0, R / 2]);
  const sixth = (i, t = 0) => ({ F: Q0.F, V: Q0.V.map(p => rot[SIX[i][0]](p, SIX[i][1] * (1 - t) * RAD)) }), mid = i => SIX[i][2].map(v => v * R / 2), move = (S, d) => ({ F: S.F, V: S.V.map(p => p.map((v, k) => v + d[k])) });

  /* ---------- 三角柱を3つの三角錐に分ける（原点は三角柱の真ん中） ---------- */
  /** O は A の真上の点。青：O と下の面。緑：上の面と C。紫：O と、長方形 BCFE の下の半分 */
  const split = h => { const z = h / 2, p = (i, s) => [...TRI[i], s * z], A = p(0, -1), B = p(1, -1), C = p(2, -1), O = p(0, 1), E = p(1, 1), F = p(2, 1); return { at: { A, B, C, O, E, F }, blue: tetra(A, B, C, O), green: tetra(O, E, F, C), violet: tetra(B, C, E, O) }; };
  /** O から長方形 BCFE にひいた垂線の足（辺 EF の上にある） */
  const foot = h => { const { O, E, F } = split(h).at, d = sub(F, E), k = dot(sub(O, E), d) / dot(d, d); return E.map((v, i) => v + d[i] * k); };
  /** 五角柱と五角錐を、底面の対角線で3つずつに分ける。頂点の真下は [0,0]。out：離す向き */
  const fan = h => [1, 2, 3].map(i => { const B = [PENTA[0], PENTA[i], PENTA[i + 1]]; return { B, out: [0, 1].map(k => (B[0][k] + B[1][k] + B[2][k]) / 3), prism: prism(B, -h / 2, h / 2), cone: cone(B, -h / 2, [0, 0, h / 2]) }; });

  /** 角錐の容器に残っている水：いっぱいのときの rest 倍の体積なら、深さは何倍か（深さの割合の3乗が、体積の割合） */
  const depth = rest => Math.cbrt(MA.clamp(rest, 0, 1));
  return { A, R, N, EL, TH, SQ, TRI, PENTA, BASE, SIX, P0, dot, sub, look, prism, cone, tetra, normals, edges, order, area, shrink, slab, plate, stair, blocks, third, sixth, mid, move, split, foot, fan, depth };
})();
