/* 円周角の定理とその逆：計算だけ。円の中心 O は原点、半径は1、角は度。A は左下、B は右下、弧 AB は下側。
   P は「真上から右へ d°」の所。C は P の反対側（直径 PC の端）。角の印は { v:頂点, a0:はじめの向き, w:大きさ }（左回り） */
MA.math['j3-inscribed-angle'] = (() => {
  const D = Math.PI / 180, unit = (t, r = 1) => [Math.cos(t * D) * r, Math.sin(t * D) * r], add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k], sub = (p, q) => add(p, q, -1), lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u), mix = (a, b, u) => a + (b - a) * u;
  const dir = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / D, wrap = a => { const b = ((a + 180) % 360 + 360) % 360 - 180; return b === -180 ? 180 : b; }, O = [0, 0];
  /** 頂点 v、向き t0 から s（＋は左回り、−は右回り）だけ開いた角の印 */
  const sec = (v, t0, s) => ({ v, a0: s < 0 ? t0 + s : t0, w: Math.abs(s) });
  /** 角 p-v-q の印（180°より小さいほう） */
  const corner = (v, p, q) => sec(v, dir(v, p), wrap(dir(v, q) - dir(v, p)));
  /** 印を、頂点 to へ平行移動しながら turn° 回す途中（u は 0〜1） */
  const carry = (z, to, turn, u) => ({ v: lerp(z.v, to, u), a0: z.a0 + turn * u, w: z.w });

  /* ---------- 円周角と中心角 ---------- */
  const PMAX = 95, limit = c => Math.min(PMAX, PMAX - .7 * (c - 130)); // P の動く範囲。A, B から 20° 以上はなす（半円のときは 30°）
  /** 直径 PC で分けた、片方の図（Z は A か B）。a：円周角 CPZ、s：C から見た Z の側（＋は左回り） */
  const half = (tC, tZ, P, Z) => { const g = wrap(tZ - tC), s = g < 0 ? -1 : 1, a = Math.abs(g) / 2; return { Z, tZ, s, a, atP: sec(P, tC, s * a), atZ: sec(Z, tC + s * a + 180, s * a), one: sec(O, tC, s * a), two: sec(O, tC + s * a, s * a), all: sec(O, tC, 2 * s * a) }; };
  const make = (c, d0) => {
    const L = limit(c), d = MA.clamp(d0, -L, L), tA = 270 - c / 2, tB = 270 + c / 2, tP = 90 - d, tC = tP + 180, A = unit(tA), B = unit(tB), P = unit(tP), e = Math.abs(d) - c / 2;
    return { c, d, tA, tB, tP, tC, A, B, P, C: unit(tC), a: half(tC, tA, P, A), b: half(tC, tB, P, B), kind: Math.abs(e) < 1e-6 ? 'on' : e < 0 ? 'in' : 'out', atP: corner(P, A, B), atO: sec(O, tA, c) };
  };
  /** 角の印の半径。弦 PA, PB の半分をこえないので、P の印と A, B の印は重ならない */
  const radius = r => Math.min(.34, .5 * Math.min(...[r.A, r.B].map(z => Math.hypot(...sub(r.P, z)))));
  const TILT = .13, GAP = .4; // 2番目の場合の傾き、切りはなすすきま
  /** 段階 st での P の位置（d）。はじめと最後はスライダーの値、とちゅうは3つの場合の位置 */
  const place = (c, p, st) => { const q = (i, b) => MA.prog(st, i, 0, b); return mix(mix(mix(mix(p, -c / 2, q(1, .3)), -TILT * c, q(3, .28)), -90, q(5, .28)), p, q(7, .6)); };
  /** 切りはなしの度合い（0〜1）と、2つの図を動かす向きと長さ。動かす向きは直径 PC に垂直 */
  const apart = (r, st) => {
    const u = MA.prog(st, 3, .4, .6) * (1 - MA.prog(st, 4, 0, .45)), w = MA.prog(st, 5, .4, .64) * (1 - MA.prog(st, 6, 0, .5)), nA = unit(r.tC + r.a.s * 90), nB = unit(r.tC + r.b.s * 90);
    if (w > 0) return { u: w, va: nA.map(v => v * GAP / 2 * w), vb: nB.map(v => -v * (1 + GAP / 2) * w) };
    return { u, va: nA.map(v => v * GAP / 2 * u), vb: nB.map(v => v * GAP / 2 * u) };
  };

  /* ---------- 逆：P が円の内側・円周上・外側 ---------- */
  const AC = 110, Q0 = 160, K1 = .6, K2 = 1.28; // 弧 AB の中心角、Q の向き、段階で使う P の位置
  /** k：AP が AR の何倍か。f：R の位置（真上から右へ f°） */
  const inverse = (k, f) => {
    const tA = 270 - AC / 2, tB = 270 + AC / 2, tR = 90 - f, A = unit(tA), B = unit(tB), R = unit(tR), Q = unit(Q0), P = lerp(A, R, k), side = Math.abs(k - 1) < 1e-6 ? 'on' : k < 1 ? 'in' : 'out';
    return { k, f, tA, tB, tR, A, B, R, Q, P, side, ray: dir(A, R), atP: corner(P, A, B), atR: corner(R, A, B), atQ: corner(Q, A, B), atB: side === 'on' ? sec(B, dir(B, R), 0) : corner(B, P, R) };
  };
  const placeK = (k, st) => { const q = (i, b) => MA.prog(st, i, 0, b); return mix(mix(mix(k, K1, q(1, .2)), K2, q(3, .32)), k, q(4, .6)); };
  return { O, PMAX, unit, add, sub, lerp, mix, dir, wrap, sec, corner, carry, limit, make, radius, place, apart, inverse, placeK, GAP, AC, K1, K2, Q0 };
})();
