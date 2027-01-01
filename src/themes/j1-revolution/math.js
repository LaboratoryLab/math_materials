/* 回転体：計算だけ。もとの図形は「高さ z の所で、軸からのきょり inn(z) 〜 out(z)」の部分。
   立体の一部（ピース）は、回した角の範囲 f0〜f1、高さの範囲 z0〜z1、ずらす量 off=[右, 手前, 上] で表す。
   回した角 f は、もとの図形の位置が 0 で、向こう側へ回る向きが正。画面の座標は [右, 手前, 上] */
MA.math['j1-revolution'] = (() => {
  const PI = Math.PI, H = 6, EL = 17 * PI / 180, AZ = 28 * PI / 180, E = 1e-9;
  /** R いちばん太い所の半径、gap 軸からのきょり、area もとの図形の面積（半円は π の何倍か） */
  const F = {
    rect: { R: 2, gap: 0, out: () => 2, inn: () => 0, area: 12 },
    tri: { R: 3, gap: 0, out: z => (H - z) / 2, inn: () => 0, area: 9 },
    semi: { R: 3, gap: 0, out: z => Math.sqrt(Math.max(0, 9 - (z - 3) ** 2)), inn: () => 0, area: 4.5, round: true },
    far: { R: 3, gap: 1, out: () => 3, inn: () => 1, area: 12 }
  };
  const lerp = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  /** 高さの刻み。丸い図形は、軸に近い所を細かくする */
  const levels = (k, z0, z1, n = 48) => { if (!F[k].round) return [z0, z1]; const t = z => Math.acos(MA.clamp((3 - z) / 3, -1, 1)); return lerp(t(z0), t(z1), n).map((a, i) => i === 0 ? z0 : i === n ? z1 : 3 - 3 * Math.cos(a)); };
  /** 高さが1ふえると半径がどれだけふえるか */
  const slope = (k, z) => k === 'tri' ? -.5 : k === 'semi' ? -(z - 3) / Math.max(1e-9, F.semi.out(z)) : 0;
  /** 見る向き：az 立体を回す角、el 見下ろす角 */
  const cam = (az, el) => ({ az, el, c: Math.cos(el), s: Math.sin(el) });
  /** 画面に写す → [横, 縦] */
  const flat = (v, [u, w, z]) => [u, z * v.c - w * v.s];
  /** 回した角 f、軸からのきょり r、高さ z の点 */
  const at = (v, f, r, z, off = [0, 0, 0]) => { const b = PI / 2 - v.az - f; return [r * Math.sin(b) + off[0], -r * Math.cos(b) + off[1], z + off[2]]; };
  const whole = p => p.f1 - p.f0 > 2 * PI - 1e-7;
  /** ピースを右半分・左半分に分け、いちばん奥から測った角 a〜b（0〜π）の列にする。奥にあるものから順。face: b の端が、手前を向いた切り口 */
  const sides = (v, p) => {
    const hi = PI / 2 - v.az - p.f0, lo = PI / 2 - v.az - p.f1, out = []; if (hi - lo < 1e-7) return out;
    for (const sg of [-1, 1]) {
      const l = [];
      for (let n = -2; n <= 2; n++) { const c = 2 * PI * n, x = Math.max(lo, sg > 0 ? c : c - PI), y = Math.min(hi, sg > 0 ? c + PI : c); if (y - x < 1e-9) continue; const q = sg > 0 ? [x - c, y - c] : [c - y, c - x], end = sg > 0 ? y === hi : x === lo, start = sg > 0 ? x === lo : y === hi;
        l.push({ sg, a: q[0], b: q[1], face: end && !whole(p) ? (sg > 0 ? p.f0 : p.f1) : null, start: start && !whole(p), stop: end && !whole(p) }); }
      // 1回転したときは、切れ目のところで2つに分かれているだけなので、つなげる
      l.sort((m, n) => m.a - n.a); if (whole(p)) { out.push({ sg, a: 0, b: PI, face: null }); } else out.push(...l);
    }
    return out;
  };
  /** 外側の面が見えるのは、奥から測った角がこれより大きい所 */
  const limit = (v, k, z) => Math.acos(MA.clamp(-slope(k, z) * v.s / v.c, -1, 1));
  /** 見えている面を、奥から手前の順に並べる → [{ kind:'inner'|'top'|'outer'|'face', p:[点...] }]。face は回転する図形の面 */
  const faces = (v, k, p) => {
    const q = F[k], { z0, z1, off } = p, out = []; if (z1 - z0 < 1e-6) return out;
    for (const s of sides(v, p)) {
      // 右半分と左半分のつぎ目は、少しだけ重ねる（細いすき間が見えないように）
      const a = s.start || s.a > E ? s.a : -.012, b = s.stop || s.b < PI - E ? s.b : PI + .012, P = (t, r, z) => flat(v, [s.sg * r * Math.sin(t) + off[0], -r * Math.cos(t) + off[1], z + off[2]]), n = (x, y) => Math.max(2, Math.ceil(Math.abs(y - x) / .06));
      if (q.gap) { const e = Math.min(b, PI / 2); if (e > a) { const t = lerp(a, e, n(a, e)); out.push({ kind: 'inner', p: [...t.map(x => P(x, q.inn(z0), z0)), ...t.slice().reverse().map(x => P(x, q.inn(z1), z1))] }); } }
      if (q.out(z1) > 1e-6) { const t = lerp(a, b, n(a, b)), g = q.inn(z1); out.push({ kind: 'top', p: [...t.map(x => P(x, q.out(z1), z1)), ...(g ? t.slice().reverse().map(x => P(x, g, z1)) : [P(0, 0, z1)])] }); }
      const zs = levels(k, z0, z1), lo = zs.map(z => MA.clamp(limit(v, k, z), a, b));
      if (lo.some(x => x < b - E)) { const m = zs.length - 1; out.push({ kind: 'outer', p: [...lerp(b, lo[0], n(b, lo[0])).map(x => P(x, q.out(z0), z0)), ...zs.map((z, i) => P(lo[i], q.out(z), z)), ...lerp(lo[m], b, n(b, lo[m])).map(x => P(x, q.out(z1), z1)), ...zs.slice().reverse().map(z => P(b, q.out(z), z))] }); }
      if (s.face !== null) out.push({ kind: 'face', f: s.face, p: sheet(k, z0, z1).map(([r, z]) => flat(v, at(v, s.face, r, z, off))) });
    }
    return out;
  };
  /** もとの図形のふち [軸からのきょり, 高さ] */
  const sheet = (k, z0 = 0, z1 = H) => { const zs = levels(k, z0, z1); return [...zs.map(z => [F[k].inn(z), z]).filter((_, i, l) => i === 0 || i === l.length - 1), ...zs.slice().reverse().map(z => [F[k].out(z), z])]; };
  /** 点 q から見る人のほうへのばした直線 q+t·v が、ピースの中を通る長さ。外の面・内の面・上下の面・切り口とぶつかる t を方程式で求める */
  const depth = (v, k, p, q) => {
    const x = q[0] - p.off[0], w = q[1] - p.off[1], z = q[2] - p.off[2], { c } = v, s = v.s || 1e-9, { R, gap, round } = F[k];
    const root = (A, B, C) => { const d = B * B - 4 * A * C; if (d <= 0) return null; const e = Math.sqrt(d); return [(-B - e) / (2 * A), (-B + e) / (2 * A)]; };
    const out = round ? root(1, 2 * (w * c + (z - 3) * s), x * x + w * w + (z - 3) ** 2 - 9) : k === 'tri' ? root(c * c - s * s / 4, 2 * w * c + (H - z) * s / 2, x * x + w * w - (H - z) ** 2 / 4) : root(c * c, 2 * w * c, x * x + w * w - R * R);
    if (!out) return 0; const a = Math.max(0, out[0], (p.z0 - z) / s), b = Math.min(out[1], (p.z1 - z) / s); if (b <= a) return 0;
    const all = whole(p), cut = [a, b], hole = gap ? root(c * c, 2 * w * c, x * x + w * w - gap * gap) : null, side = f => { const t = PI / 2 - v.az - f; return [-Math.cos(t), -Math.sin(t)]; }, n0 = side(p.f0), n1 = side(p.f1), at0 = t => n0[0] * x + n0[1] * (w + t * c), at1 = t => -(n1[0] * x + n1[1] * (w + t * c));
    if (hole) cut.push(...hole); if (!all) for (const n of [n0, n1]) if (Math.abs(n[1]) > 1e-12) cut.push((-n[0] * x / n[1] - w) / c);
    const ts = cut.filter(t => t >= a && t <= b).sort((m, n) => m - n); let sum = 0;
    for (let i = 1; i < ts.length; i++) { const t = (ts[i - 1] + ts[i]) / 2, A = at0(t) > 0, B = at1(t) > 0; if (!(hole && t > hole[0] && t < hole[1]) && (all || (p.f1 - p.f0 <= PI ? A && B : A || B))) sum += ts[i] - ts[i - 1]; }
    return sum;
  };
  /** 点 q が、ピースのどれかにかくれているか */
  const hidden = (v, k, ps, q) => ps.some(p => depth(v, k, p, q) > .03);
  /** 線 f:[0,1]→点 を、見える所とかくれる所に分ける。境目は二分法で求める → [{ p:[点...], hid }] */
  const split = (v, k, ps, f, n = 72) => {
    const hid = t => hidden(v, k, ps, f(t)), P = t => flat(v, f(t)), out = []; let h = hid(.5 / n), run = [P(0)];
    for (let i = 1; i <= n; i++) {
      const a = (i - .5) / n, b = Math.min(1, (i + .5) / n), m = i === n ? h : hid(b); let lo = a, hi = b;
      if (m !== h) { for (let j = 0; j < 12; j++) { const c = (lo + hi) / 2; if (hid(c) === h) lo = c; else hi = c; } const q = P((lo + hi) / 2); if (hi <= i / n) { run.push(q); out.push({ p: run, hid: h }); run = [q, P(i / n)]; } else { run.push(P(i / n), q); out.push({ p: run, hid: h }); run = [q]; } h = m; } else run.push(P(i / n));
    }
    out.push({ p: run, hid: h }); return out.filter(x => x.p.length > 1);
  };
  /** ピースの線。rim 上下のふち、sil 輪郭、cut 図形の面のふち、mer 図形が通ったあとの細い線 */
  const edges = (v, k, p) => {
    const q = F[k], out = [], L = p.f1 - p.f0, put = (kind, r, z, f, o = {}) => out.push({ kind, f, r, z, ...o }); if (p.z1 - p.z0 < 1e-6) return out;
    for (const z of [p.z0, p.z1]) for (const [r, i] of [[q.out(z), 0], [q.inn(z), 1]]) if (r > 1e-6 && L > 1e-6) put('rim', r, z, t => at(v, p.f0 + L * t, r, z, p.off), { inn: i });
    const has = b => { const f = PI / 2 - v.az - b; return whole(p) || ((f - p.f0) % (2 * PI) + 2 * PI) % (2 * PI) <= L; };
    if (q.round) { // 球の輪郭は、見る向きに垂直な大円
      for (const sg of [-1, 1]) { const g = t => { const a = (t - .5) * PI; return [sg * 3 * Math.cos(a), -3 * Math.sin(a) * v.s, 3 + 3 * Math.sin(a) * v.c]; }; let run = null; for (let i = 0; i < 120; i++) { const c = g((i + .5) / 120), on = has(Math.atan2(c[0], -c[1])) && c[2] > p.z0 && c[2] < p.z1; if (on && run === null) run = i; if (run !== null && (!on || i === 119)) { const a = Math.max(0, run - 1) / 120, b = Math.min(120, i + 1) / 120; put('sil', 0, 0, t => g(a + (b - a) * t).map((x, j) => x + p.off[j])); run = null; } } }
    } else for (const sg of [-1, 1]) { const a = limit(v, k, 3), b = sg * a; if (has(b) && a > E && a < PI) put('sil', 0, 0, t => { const z = p.z0 + (p.z1 - p.z0) * t, r = q.out(z); return [r * Math.sin(b) + p.off[0], -r * Math.cos(b) + p.off[1], z + p.off[2]]; }); }
    const sh = sheet(k, p.z0, p.z1), line = f => t => { const x = t * sh.length, i = Math.min(sh.length - 1, Math.floor(x)), m = sh[i], n = sh[(i + 1) % sh.length], d = x - i; return at(v, f, m[0] + (n[0] - m[0]) * d, m[1] + (n[1] - m[1]) * d, p.off); };
    if (!whole(p)) for (const f of L > 1e-6 ? [p.f0, p.f1] : [p.f0]) put('cut', 0, 0, line(f), { at: f, n: Math.max(96, sh.length) });
    for (let i = Math.ceil(p.f0 / (PI / 6) - .5); (i + .5) * PI / 6 < p.f1; i++) { const f = (i + .5) * PI / 6, zs = levels(k, p.z0, p.z1, 36), m = zs.length - 1, al = Math.acos(Math.cos(PI / 2 - v.az - f)); if (Math.abs(al - limit(v, k, 3)) > .2) put('mer', 0, 0, t => { const x = t * m, j = Math.min(m - 1, Math.floor(x)), z = zs[j] + (zs[j + 1] - zs[j]) * (x - j); return at(v, f, q.out(z), z, p.off); }); }
    return out;
  };
  /** 上から x cm の所の、切り口②の外と内の半径 */
  const radius = (k, x) => [F[k].out(H - x), F[k].inn(H - x)];
  return { F, H, EL, AZ, cam, flat, at, faces, edges, sheet, hidden, split, radius, whole };
})();
