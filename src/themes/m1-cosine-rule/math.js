/* 余弦定理：三角形の3辺の上に正方形をかき、垂線を正方形の中までのばして切る。1つの頂点の両どなりの長方形は面積が等しい。計算だけ。表示は view.js */
MA.math['m1-cosine-rule'] = (() => {
  const RAD = Math.PI / 180, EPS = 1e-9, B0 = 5, C0 = 6;
  /** 60°・90°・120° は正確な値にする */
  const cosd = t => ({ 60: .5, 90: 0, 120: -.5 })[t] ?? Math.cos(t * RAD), sind = t => Math.sin(t * RAD);
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]], mul = (p, k) => [p[0] * k, p[1] * k], dot = (p, q) => p[0] * q[0] + p[1] * q[1], lerp = (p, q, u) => add(p, mul(sub(q, p), u));
  const rot = (p, w) => [p[0] * Math.cos(w) - p[1] * Math.sin(w), p[0] * Math.sin(w) + p[1] * Math.cos(w)];
  /** 点 P から直線 QR へ下ろした垂線の足 */
  const foot = (P, Q, R) => { const d = sub(R, Q); return add(Q, mul(d, dot(sub(P, Q), d) / dot(d, d))); };
  /** t=∠A（度）, b=CA, c=AB。∠B, ∠C が鋭角になる範囲（55°≦A≦125°, 4≦b,c≦6）で使う。
      BC は x 軸の上。D：A から BC、E：B から CA、F：C から AB へ下ろした垂線の足（鈍角なら E, F は辺の延長の上） */
  const tri = (t, b = B0, c = C0) => {
    const k = cosd(t), a = Math.hypot(c - b * k, b * sind(t)), h = b * c * sind(t) / a, bd = (c * c - b * c * k) / a, A = [0, h], B = [-bd, 0], C = [a - bd, 0];
    return { t, a, b, c, a2: a * a, S: b * b + c * c, d: 2 * b * c * k, A, B, C, D: [0, 0], E: foot(B, C, A), F: foot(C, A, B), kind: Math.abs(k) < EPS ? 'right' : k > 0 ? 'acute' : 'obtuse' };
  };
  const ENDS = { a: ['C', 'B'], b: ['A', 'C'], c: ['B', 'A'] }, FOOT = { a: 'D', b: 'E', c: 'F' };
  /** 辺 k の外側へ向かう、長さがその辺と同じベクトル（正方形のもう1つの辺） */
  const out = (r, k) => { const [P, Q] = ENDS[k].map(v => r[v]), d = sub(Q, P); return [-d[1], d[0]]; };
  const square = (r, k) => { const [P, Q] = ENDS[k].map(v => r[v]), n = out(r, k); return [P, Q, add(Q, n), add(P, n)]; };
  /** 頂点 V の側にある、辺 k の上の長方形：V と垂線の足が1辺。もう1辺は正方形の1辺 */
  const part = (r, V, k) => { const n = out(r, k), f = r[FOOT[k]]; return [r[V], f, add(f, n), add(r[V], n)]; };
  /** 頂点 V の両どなりの辺。from の長方形を to の長方形へ移す */
  const PAIR = { B: ['c', 'a'], C: ['b', 'a'], A: ['c', 'b'] };
  const clamp = u => Math.min(1, Math.max(0, u)), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, unit = v => mul(v, 1 / Math.hypot(...v));
  /** 角 (0,0) にそろえて置いた幅 w・高さ h の長方形を、同じ面積の幅 W・高さ H に組みかえる。3つに切り、2つを平行移動するだけ（変形も回転もしない）。
      切り口は (0,h) と (W,0) を結ぶ線。u：0〜.5 は大きい三角形を切り口にそってずらす、.5〜1 は小さい三角形をすきまへ移す。W/w が 1/2〜2 のとき */
  const slide = (w, h, W, H, u) => {
    if (Math.abs(w - W) < EPS) return [[[0, 0], [w, 0], [w, h], [0, h]]];
    if (w > W) return slide(h, w, H, W, u).map(p => p.map(([x, y]) => [y, x]));
    const x = W - w, y = h - H, a = ease(u * 2), b = ease(u * 2 - 1), go = (p, i, j) => p.map(q => [q[0] + i, q[1] + j]);
    return [[[0, 0], [w, 0], [w, y], [x, H], [0, H]], go([[0, h], [w, h], [w, y]], x * a, -y * a), go([[0, H], [x, H], [0, h]], w * b, -H * b)];
  };
  /** 図の中で、頂点 V の両どなりの長方形の一方をもう一方へ移す。形は変えない。返り値は図形の列。
      u：0〜.25 は V を中心に、辺を辺に重ねるように回す。.25〜.45 は正方形の中へ平行移動。.55〜1 は切ってずらす */
  const move = (r, V, u) => {
    const [i, j] = PAIR[V], o = r[V], p = sub(r[FOOT[i]], o), q = sub(r[FOOT[j]], o), ex = unit(q), ey = unit(out(r, j)), h = r[i];
    if (u <= .5) { const w = Math.atan2(p[0] * q[1] - p[1] * q[0], dot(p, q)) * ease(u / .25), t = mul(ey, h * ease((u - .25) / .2)); return [part(r, V, i).map(v => add(add(o, rot(sub(v, o), w)), t))]; }
    return slide(Math.hypot(...p), h, Math.hypot(...q), r[j], (u - .55) / .45).map(P => P.map(([x, y]) => add(o, add(mul(ex, x), mul(ey, y)))));
  };
  /** 図の外へ取り出した図形の置き場所（左上が原点、下が負）。上の段：c² ＋ b²、下の段：＝ a² ＋ 赤 ＋ 赤。
      c² と b² は、B, C を下の角にしてまっすぐ立てる。鈍角の赤（つけ足し）は上につく */
  const work = r => {
    const obt = r.kind === 'obtuse', x = Math.abs(r.b * cosd(r.t)), y = Math.abs(r.c * cosd(r.t)), H = Math.max(r.c + (obt ? x : 0), r.b + (obt ? y : 0)), L = 1.3, G = 1.5, y2 = -H - 1.9, xr = L + r.a + G, reds = r.kind === 'acute', yr = y2 - Math.max(0, (r.a - x - y - .6) / 2);
    return { H, y2, B: [L + r.c, -H], C: [L + r.c + G, -H], B2: [L, y2], C2: [L + r.a, y2], plus: [L + r.c + G / 2, -H + Math.min(r.b, r.c) / 2], eq: [L / 2 - .1, y2 - r.a / 2], plus2: [L + r.a + G / 2, y2 - r.a / 2],
      red: { c: [xr, yr - x], b: [xr, yr - x - .6 - y] }, w: Math.max(L + r.c + G + r.b, L + r.a + (reds ? G + Math.max(r.b, r.c) : 0)), h: H + 1.9 + Math.max(r.a, reds ? x + y + .6 : 0) + 1.1 };
  };
  /** 取り出しの向き：辺 BA, CA を真上に向ける回転の角 */
  const turn = (r, V) => { const d = sub(r.A, r[V]); return Math.PI / 2 - Math.atan2(d[1], d[0]); };
  /** 点 p を、頂点 V を中心に w 回して V を q へ運ぶ */
  const pose = (r, V, p, w, q) => add(rot(sub(p, r[V]), w), q);
  /** 取り出した図形。O：置き場所の原点。fly：頂点 V（B か C）のついた図形 pts を u だけ運ぶ（形は変わらない） */
  const fly = (r, V, pts, u, O) => { const W = work(r); return pts.map(p => pose(r, V, p, turn(r, V) * u, lerp(r[V], add(O, W[V]), u))); };
  /** a² の枠の中で、青（V=B）・緑（V=C）が入る長方形。red：そのうち赤い部分（鈍角のとき） */
  const slot = (r, V, O) => {
    const o = add(O, work(r)[V + '2']), s = V === 'B' ? 1 : -1, W = Math.hypot(...sub(r.D, r[V])), z = share(r, V) * W, box4 = (a, b) => [[a, 0], [b, 0], [b, r.a], [a, r.a]].map(([x, y]) => [o[0] + s * x, o[1] - y]);
    return { all: box4(0, W), red: z < W - EPS ? box4(z, W) : null };
  };
  /** 移す長方形のうち、青・緑（もとの正方形の分）の割合。鈍角では残りが赤 */
  const share = (r, V) => { const k = PAIR[V][0]; return r.kind === 'obtuse' ? r[k] / Math.hypot(...sub(r[FOOT[k]], r[V])) : 1; };
  /** 青・緑を、置き場所の c²・b² から a² の枠へ、形を変えずに移す。返り値は { p: 図形, red } の列。
      u：0〜.2 はその場で 90° 回す、.2〜.5 は枠へ平行移動、.55〜1 は切ってずらす（鈍角では青・緑、赤の順） */
  const fit = (r, V, u, O) => {
    const W = work(r), k = PAIR[V][0], s = V === 'B' ? 1 : -1, z = share(r, V), w = Math.hypot(...sub(r[FOOT[k]], r[V])), w2 = Math.hypot(...sub(r.D, r[V])), h = r[k], o = add(O, W[V + '2']);
    if (u <= .5) {
      const q = fly(r, V, part(r, V, k), 1, O), c = lerp(q[0], q[2], .5), t = mul(sub(add(o, [s * w / 2, -h / 2]), c), ease((u - .2) / .3)), g = p => p.map(v => add(add(c, rot(sub(v, c), -s * Math.PI / 2 * ease(u / .2))), t)), l = [lerp(q[0], q[1], z), lerp(q[3], q[2], z)];
      return z < 1 ? [{ p: g([q[0], l[0], l[1], q[3]]) }, { p: g([l[0], q[1], q[2], l[1]]), red: true }] : [{ p: g(q) }];
    }
    const v = clamp((u - .55) / .45), put = (P, x0) => P.map(([x, y]) => [o[0] + s * (x + x0), o[1] - y]);
    if (z === 1) return slide(w, h, w2, r.a, v).map(P => ({ p: put(P, 0) }));
    const v2 = clamp(v * 2 - 1); return [...slide(w * z, h, w2 * z, r.a, clamp(v * 2)).map(P => ({ p: put(P, 0) })), ...slide(w * (1 - z), h, w2 * (1 - z), r.a, v2).map(P => ({ p: put(P, z * (w + (w2 - w) * ease(v2 * 2))), red: true }))];
  };
  /** 図の枠：3つの正方形（鈍角なら、はみ出した長方形も）が入る範囲 */
  const box = r => { const p = [...'abc'].flatMap(k => square(r, k)); for (const V of 'ABC') for (const k of PAIR[V]) p.push(...part(r, V, k)); const x = p.map(q => q[0]), y = p.map(q => q[1]); return { x: [Math.min(...x), Math.max(...x)], y: [Math.min(...y), Math.max(...y)] }; };
  /** 画面に入れる範囲と、置き場所の原点。land：横長の画面なら図の右、縦長なら図の下に置く。u：0 は図だけ、1 は両方 */
  const stage = (r, land, u) => {
    const f = box(r), W = work(r), my = (f.y[0] + f.y[1]) / 2, O = land ? [f.x[1] + 2.2, my + W.h / 2 - .3] : [(f.x[0] + f.x[1] - W.w) / 2, f.y[0] - 3.8];
    const x = [Math.min(f.x[0], O[0]), Math.max(f.x[1], O[0] + W.w)], y = [Math.min(f.y[0], O[1] - W.h), Math.max(f.y[1], O[1])], g = (p, q) => p.map((v, i) => v + (q[i] - v) * u);
    return { O, x: g(f.x, x), y: g(f.y, y) };
  };
  /** A を直線 AD の上で動かしたときの ∠A（度） */
  const angleOf = (h, b = B0, c = C0) => { const k = v => Math.acos(Math.min(1, Math.max(0, v))) / RAD; return k(h / b) + k(h / c); };
  return { tri, square, part, move, out, box, stage, work, fly, fit, slot, slide, angleOf, cosd, PAIR, FOOT, ENDS, b: B0, c: C0 };
})();
