/* 直方体の対角線・正四角錐の高さ：計算だけ。座標は [右, おく, 上]。
   立体の中の三角形を「取り出す」動きは、立体のままの回転と平行移動だけ（長さも角も変わらない）。
   見取図の座標は [横, 縦, 手前]。取り出し終わった三角形は、紙の面にぴったりのるので、画面の長さの比と角が実際のものになる */
MA.math['j3-box-diagonal'] = (() => {
  const RAD = Math.PI / 180, EL = 30 * RAD, TH0 = k => k === 'pyr' ? 70 : 65, T = [-30, 75];
  const sub = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0), len = p => Math.sqrt(dot(p, p)), mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), unit = p => p.map(v => v / len(p));
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  /** 直方体（a 横、b 縦、c 高さ）。T1 は底面の三角形、T2 は縦の三角形。o 原点にする頂点、r 直角の頂点、e1・e2 三角形の面の上の右向き・上向き、P 面の上での頂点の位置 */
  const box = (a, b, c) => {
    const V = { A: [0, 0, c], B: [a, 0, c], C: [a, b, c], D: [0, b, c], E: [0, 0, 0], F: [a, 0, 0], G: [a, b, 0], H: [0, b, 0] }, d = Math.hypot(a, b);
    return { a, b, c, eg2: a * a + b * b, ag2: a * a + b * b + c * c, V, faces: ['ABCD', 'EFGH', 'ABFE', 'BCGF', 'CDHG', 'DAEH'], mid: [a / 2, b / 2, c / 2],
      T1: { o: 'E', r: 'F', e1: [1, 0, 0], e2: [0, 1, 0], P: { E: [0, 0], F: [a, 0], G: [a, b] } },
      T2: { o: 'E', r: 'E', e1: [a / d, b / d, 0], e2: [0, 0, 1], P: { E: [0, 0], G: [d, 0], A: [0, c] } } };
  };
  /** 正四角錐。a 底面の1辺、l 側面の辺 */
  const pyr = (a, l) => {
    const r2 = a * a / 2, r = Math.sqrt(r2), h = Math.sqrt(l * l - r2), q = Math.SQRT1_2;
    return { a, l, r2, h, ac2: 2 * a * a, vol: a * a * h / 3, V: { O: [a / 2, a / 2, h], A: [0, 0, 0], B: [a, 0, 0], C: [a, a, 0], D: [0, a, 0] }, foot: [a / 2, a / 2, 0], faces: ['ABCD', 'OAB', 'OBC', 'OCD', 'ODA'], mid: [a / 2, a / 2, h / 2], pyr: true,
      T1: { o: 'A', r: 'B', e1: [1, 0, 0], e2: [0, 1, 0], P: { A: [0, 0], B: [a, 0], C: [a, a], H: [a / 2, a / 2] } },
      T2: { o: 'A', r: 'H', e1: [q, q, 0], e2: [0, 0, 1], P: { A: [0, 0], H: [r, 0], O: [r, h] } } };
  };
  /** 直方体は [横 AB, 縦 AD, 高さ AE] */
  const SOL = { b1: box(3, 2, 6), b2: box(2, 1, 2), b3: box(4, 4, 2), pyr: pyr(12, 11) };
  for (const S of Object.values(SOL)) { // 面の向き（外向き）と、辺のとなりの面
    S.n = S.faces.map(f => { const [p, q, r] = [...f].map(x => S.V[x]), n = unit(cross(sub(q, p), sub(r, p))); return dot(n, sub(p, S.mid)) < 0 ? n.map(v => -v) : n; });
    const E = {}; S.faces.forEach((f, i) => [...f].forEach((x, j) => (E[[x, f[(j + 1) % f.length]].sort().join('')] ||= []).push(i))); S.edges = Object.entries(E).map(([e, f]) => ({ e, f }));
  }
  const pt = (S, x) => S.V[x] || S.foot;
  /** 見る向き th（度。正面が 0、右へ回ると正）。at：点→[横, 縦, 手前]（立体の真ん中が原点）、eye：見る人のほうへの向き */
  const look = (k, th) => { const S = SOL[k], az = (th - 90) * RAD, c = MA.cam(az, EL); return { c, at: p => c(sub(p, S.mid)), eye: [Math.cos(EL) * Math.cos(az), Math.cos(EL) * Math.sin(az), Math.sin(EL)] }; };
  const seen = (k, th) => { const { eye } = look(k, th); return SOL[k].n.map(n => dot(n, eye) > 1e-6); };
  /** 立体の辺が見えるか（となりの面のどちらかが見えていれば見える） */
  const shown = (k, th) => { const f = seen(k, th); return Object.fromEntries(SOL[k].edges.map(x => [x.e, x.f.some(i => f[i])])); };
  /** 見取図の上で、三角形の直角の頂点の角が何度に見えるか */
  const looks = (k, which, th) => { const S = SOL[k], t = S[which], L = look(k, th), [p, q] = Object.keys(t.P).filter(x => x !== t.r && !(S.pyr && which === 'T1' && x === 'H')).map(x => sub(L.at(pt(S, x)), L.at(pt(S, t.r))).slice(0, 2)); return Math.acos(dot(p, q) / len(p) / len(q)) / RAD; };
  /** 行列（列が3つの向き）→ 回転の軸と角 */
  const axis = ([x, y, z]) => { const a = Math.acos(MA.clamp((x[0] + y[1] + z[2] - 1) / 2, -1, 1)), v = [y[2] - z[1], z[0] - x[2], x[1] - y[0]], l = len(v); return l < 1e-9 ? { a: 0, v: [0, 0, 1] } : { a, v: v.map(t => t / l) }; };
  const spin = (p, v, a) => { const c = Math.cos(a), s = Math.sin(a), w = cross(v, p), d = dot(v, p) * (1 - c); return p.map((t, i) => t * c + w[i] * s + v[i] * d); };
  /** 三角形の面の上の、枠の真ん中 */
  const core = t => { const q = Object.values(t.P), f = i => (Math.min(...q.map(p => p[i])) + Math.max(...q.map(p => p[i]))) / 2; return [f(0), f(1)]; };
  const size = t => { const m = core(t); return m.map(v => 2 * v); };
  /** 三角形を、立体の中（u=0）から、紙の面の上の to（u=1）へ運ぶ。返すのは、三角形の面の上の座標 → [横, 縦, 手前] の写し方 */
  const carry = (k, which, th, to, u) => {
    const t = SOL[k][which], L = look(k, th), m = core(t), c0 = L.at(pt(SOL[k], t.o).map((v, i) => v + t.e1[i] * m[0] + t.e2[i] * m[1])), { a, v } = axis([t.e1, t.e2, cross(t.e1, t.e2)].map(L.c)), c = mix(c0, [...to, 0], u);
    return p => spin([p[0] - m[0], p[1] - m[1], 0], v, a * (1 - u)).map((x, i) => x + c[i]);
  };
  const memo = {};
  /** 見取図が入る枠 [左, 右, 下, 上]。all：どの見る向きでも入る枠、でなければ、はじめの向きだけ */
  const room = (k, all) => memo[k + all] ||= (() => { const b = [9, -9, 9, -9]; for (const th of all ? MA.range(T[0], T[1], 5) : [TH0(k)]) for (const p of Object.values(SOL[k].V)) { const [x, y] = look(k, th).at(p); b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); } return b; })();
  return { SOL, TH0, T, EL, pt, look, seen, shown, looks, carry, core, size, room, mix, sub, dot, len };
})();
