/* 図形の移動：計算だけ。平面の点は [x, y]、折り返す途中の点は [x, y, 紙からの高さ]。角は度で受け取る。
   1つの移動は { k:'shift'|'turn'|'flip', T:[A,B,C], L:頂点の文字を置く向き（度）, … } で表す */
MA.math['j1-moves'] = (() => {
  const D = Math.PI / 180, add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k], sub = (p, q) => add(p, q, -1), dot = (p, q) => p[0] * q[0] + p[1] * q[1], lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u), unit = a => [Math.cos(a * D), Math.sin(a * D)];
  const len = p => Math.hypot(...p), dist = (p, q) => len(p.map((v, i) => v - q[i])), ang = p => Math.atan2(p[1], p[0]) / D, rot = (p, a, O = [0, 0]) => { const [c, s] = unit(a), v = sub(p, O); return add(O, [v[0] * c - v[1] * s, v[0] * s + v[1] * c]); };
  /** 直線 ℓ：点 P を通り、たてから右へ t° 傾く。d は ℓ の向き、n は左側へ垂直な向き */
  const axis = t => ({ d: unit(90 - t), n: unit(180 - t) });
  /** p を ℓ から見た位置。s：ℓ にそった位置、h：ℓ からの距離（左側が正）、m：垂線が ℓ と交わる点 */
  const foot = (q, p) => { const { d, n } = axis(q.t), v = sub(p, q.P), s = dot(v, d), h = dot(v, n); return { s, h, m: add(q.P, d, s) }; };
  /** 紙を ℓ のまわりに w°（0〜180）起こしたときの点。ℓ からの距離は変わらない */
  const fold = (q, p, w) => { const { h, m } = foot(q, p), { n } = axis(q.t), [c, s] = unit(w); return [...add(m, n, h * c), h * s]; };
  /** 移動の途中（u：0〜1）の点。対称移動は上から見た位置 */
  const go = (q, p, u = 1) => q.k === 'shift' ? add(p, q.v, u) : q.k === 'turn' ? rot(p, q.a * u, q.O) : fold(q, p, 180 * u).slice(0, 2);
  /** 動いたあとの文字の向き */
  const side = (q, i, u = 1) => { const w = q.L[i]; if (q.L2) return q.L2[i]; return q.k === 'shift' ? w : q.k === 'turn' ? w + q.a * u : 2 * (90 - q.t) - w; };
  /** 線分 pq の垂直二等分線：中点と向き */
  const bisector = (p, q) => { const v = sub(q, p), l = len(v) || 1; return { m: lerp(p, q, .5), d: [-v[1] / l, v[0] / l] }; };
  /** 2つの直線の関係。'same' 重なる、'para' 平行、または交わる点 */
  const meet = (a, b) => { const c = a.d[0] * b.d[1] - a.d[1] * b.d[0], v = sub(b.m, a.m); if (Math.abs(c) < 1e-9) return Math.abs(v[0] * a.d[1] - v[1] * a.d[0]) < 1e-9 ? 'same' : 'para'; return add(a.m, a.d, (v[0] * b.d[1] - v[1] * b.d[0]) / c); };
  /** 斜めから見る向き。k=0 は真上（図のまま）、k=1 は斜め上。直線 ℓ と見る向きの間の角は、傾き t によらず同じ */
  const EL = 46, OFF = 40, cam = (q, k) => { const az = (-90 + (OFF - q.t) * k) * D, el = (90 - (90 - EL) * k) * D, c = MA.cam(az, el), o = c([...q.P, 0]); return { to: p => { const v = c([p[0], p[1], p[2] || 0]); return [v[0] - o[0] + q.P[0], v[1] - o[1] + q.P[1]]; }, eye: [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)] }; };
  /** 起こした紙の、写した面がこちらを向いているか */
  const front = (q, w, eye) => { const { n } = axis(q.t), [c, s] = unit(w); return -s * dot(n, eye) + c * eye[2] > 0; };
  /** 折る紙の半分の大きさ（ℓ にそった範囲と、ℓ からの幅） */
  const paper = q => { const f = q.T.map(p => foot(q, p)), s = f.map(x => x.s); return { s0: Math.min(...s) - .65, s1: Math.max(...s) + .65, h: Math.max(...f.map(x => x.h)) + .55 }; };
  const sheet = (q, w, u = 1) => { const { s0, s1, h } = paper(q), { d, n } = axis(q.t), at = (s, x) => fold(q, add(add(q.P, d, s), n, x), w); return [at(s0, 0), at(s1, 0), at(s1, h * u), at(s0, h * u)]; };
  const box = ps => [0, 1].map(i => [Math.min(...ps.map(p => p[i])), Math.max(...ps.map(p => p[i]))]);

  /* 教材の図。回転の三角形は、O から見た角の幅が 45° より小さい（60° 以上回せば重ならない） */
  const T = { shift: [[1, 3], [0, 1], [2, -1]], turn: [[4.6, 22], [2.3, -4], [3.9, -19]].map(([r, a]) => unit(a).map(v => v * r)), flip: [[-3, 2.2], [-2.6, -2], [-.9298, .4939]] };
  const P = [0, -1.5], CT = -25; T.flip[2] = add(P, unit(90 - CT), 2.2); // ℓ の傾きが CT のとき、ちょうど C を通る
  const shift = (p, q) => ({ k: 'shift', T: T.shift, L: [90, 245, 265], v: [p, q] });
  const turn = (a, r = 0) => ({ k: 'turn', T: T.turn.map(p => rot(p, r)), L: [65, 112, -40].map(x => x + r), O: [0, 0], a });
  const flip = t => ({ k: 'flip', T: T.flip, L: [115, 232, 264 + 26 * MA.clamp((t - CT) / 15, 0, 1)], P, t });
  /** 見分ける図 */
  const quiz = { a: { ...turn(100, 28), L: [98, 262, -20], L2: [190, 265, 85] }, i: flip(-12), u: { k: 'shift', T: T.flip, L: [105, 250, 282], L2: [90, 262, 290], v: [5.75, 1.7] }, e: turn(180, -12) };
  const make = s => s.mv === 'shift' ? shift(s.p, s.q) : s.mv === 'turn' ? turn(s.a) : s.mv === 'flip' ? flip(s.t) : quiz[s.fig];
  return { add, sub, dot, lerp, unit, len, dist, ang, rot, axis, foot, fold, go, side, bisector, meet, cam, front, paper, sheet, box, make, quiz, flip, CT };
})();
