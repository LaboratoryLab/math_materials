/* 相似比と面積比・体積比：計算だけ。長さの単位は、しきつめる部品（アまたはウ）の1辺。
   三角形の部品は平行移動と 180° の回転だけ、立方体の部品は平行移動だけで動かす。大きさも形も変えない */
MA.math['j3-scale-ratio'] = (() => {
  const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  const gcd = (a, b) => b ? gcd(b, a % b) : a, RATIOS = [[2, 3], [3, 4], [2, 5], [3, 5]];

  /* ---------- 三角形。左下の頂点が原点 ---------- */
  const P = .68, H = .8, T = [[0, 0], [1, 0], [P, H]], G = [(1 + P) / 2, H / 2], L = (i, j) => [i + j * P, j * H];
  const tri = (k, o = [0, 0]) => T.map(p => add(o, p, k));
  /** 1辺 k の三角形をうめる k² 個。下の段から、上向き→下向きの順。d：部品を動かす向きと長さ（下向きは、G を中心に 180° 回してから） */
  const tiles = k => { const r = []; for (let j = 0; j < k; j++) { for (let i = 0; i < k - j; i++) r.push({ row: j, up: true, d: L(i, j) }); for (let i = 0; i < k - 1 - j; i++) r.push({ row: j, up: false, d: sub(L(i + 1, j + 1), add(G, G)) }); } return r; };
  const spin = (ps, O, w) => { const c = Math.cos(w), s = Math.sin(w); return ps.map(p => { const [x, y] = sub(p, O); return [O[0] + x * c - y * s, O[1] + x * s + y * c]; }); };
  /** 部品を、from にある T と同じ三角形から、行き先まで動かす途中（u：0〜1）。回すのは始めの方 */
  const ease = x => { x = MA.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const fly = (t, from, u) => { const v = lerp(from, t.d, ease((u - .1) / .9)); return spin(T, G, t.up ? 0 : Math.PI * ease(u / .6)).map(p => add(p, v)); };
  /** 三角形 k を、左の辺のまん中を中心に 180° 回してならべた平行四辺形と、そのますめ */
  const mid = k => [P * k / 2, H * k / 2], Q = (i, j) => [i + j * (P - 1), j * H], para = (k, o = [0, 0]) => [Q(0, 0), Q(k, 0), Q(k, k), Q(0, k)].map(p => add(o, p));

  /* ---------- 立方体。[右, おく, 上]、手前の左下が原点 ---------- */
  const TH = 30 * Math.PI / 180, EL = 21 * Math.PI / 180, cam = MA.cam(TH - Math.PI / 2, EL), at = (p, o = [0, 0]) => { const q = cam(p); return [q[0] + o[0], q[1] + o[1]]; };
  /** 見える3つの面（手前・右・上）。c：部品の左下手前、a：1辺 */
  const faces = ([x, y, z], a = 1) => ({ f: [[x, y, z], [x + a, y, z], [x + a, y, z + a], [x, y, z + a]], r: [[x + a, y, z], [x + a, y + a, z], [x + a, y + a, z + a], [x + a, y, z + a]], t: [[x, y, z + a], [x + a, y, z + a], [x + a, y + a, z + a], [x, y + a, z + a]] });
  const hex = (k, o = [0, 0]) => [[0, 0, 0], [k, 0, 0], [k, k, 0], [k, k, k], [0, k, k], [0, 0, k]].map(p => at(p, o));
  /** おくから手前へ、左から右へ、下から上へ（この順にかくと、手前のものが上に重なる） */
  const cells = k => { const r = []; for (let y = k - 1; y >= 0; y--) for (let x = 0; x < k; x++) for (let z = 0; z < k; z++) r.push([x, y, z]); return r; };

  /* ---------- 図の中の置き場所。イの左下を原点とし、ア（とウ）を、重ならず、いちばん大きくかける所に置く ---------- */
  const box = (c, a, b = a) => [[c[0] - a, c[1] - b], [c[0] + a, c[1] - b], [c[0] + a, c[1] + b], [c[0] - a, c[1] + b]];
  /** 底辺・右の辺と、形の内側の点。数と名前は、内側と反対の側に置く */
  const marks = (kind, k) => kind === 'cube' ? { base: [at([0, 0, 0]), at([k, 0, 0])], right: [at([k, k, 0]), at([k, k, k])], inn: at([k / 2, k / 2, k / 2]) } : { base: [[0, 0], [k, 0]], right: [[k, 0], [k * P, k * H]], inn: [k * (1 + P) / 3, k * H / 3] };
  const out = ([p, q], inn, d) => { const m = lerp(p, q, .5), e = sub(q, p), l = Math.hypot(...e); let n = [e[1] / l, -e[0] / l]; if (n[0] * (inn[0] - m[0]) + n[1] * (inn[1] - m[1]) > 0) n = [-n[0], -n[1]]; return add(m, n, d); };
  const shape = { tri, para, cube: hex }, NUM = 1.1, NAME = .95, LIFT = .6;
  /** 形と、その数・名前が使う所。f：文字の大きさ（図の単位）。LIFT：列・段がおりてくる高さ */
  const parts = (kind, k, f, num) => { const m = marks(kind, k); return [shape[kind](k), box(out(m.right, m.inn, NAME * f), .55 * f), ...(num ? [box(out(m.base, m.inn, NUM * f), .75 * f)] : [])]; };
  const gapOf = (A, B) => { let best = -Infinity; for (const S of [A, B]) S.forEach((p, i) => { const q = S[(i + 1) % S.length], e = sub(q, p), l = Math.hypot(...e), n = [e[1] / l, -e[0] / l], h = Z => Z.map(z => z[0] * n[0] + z[1] * n[1]), a = h(A), b = h(B); best = Math.max(best, Math.min(...b) - Math.max(...a), Math.min(...a) - Math.max(...b)); }); return best; };
  const bbox = l => { const a = l.flat(), x = a.map(p => p[0]), y = a.map(p => p[1]); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; };
  const memo = new Map();
  /** kind, 大きさ a（ア）・b（イ）、unit：ウも置くか。W,H：枠の px、fs：文字の px → { A, U, box, k } */
  const place = (kind, a, b, unit, W, H0, fs) => {
    const key = [kind, a, b, unit, W, H0, fs].join(); if (memo.has(key)) return memo.get(key); let k = Math.min(W / (1.5 * (a + b)), H0 / (1.3 * b)), res;
    for (let it = 0; it < 4; it++) {
      const f = fs / k, I = parts(kind, b, f, true), A0 = parts(kind, a, f, true), U0 = parts(kind, 1, f, false), top = b => { if (kind === 'cube') b[3] += .55 * LIFT; return b; }, bi = top(bbox(I)), ba = top(bbox(A0)), bu = bbox(U0), mv = (S, v) => S.map(s => s.map(p => add(p, v))), ok = (S, R) => S.every(s => R.every(r => gapOf(s, r) > .5 * f)), N = 26;
      const fit = bs => { const x = [0, 2].map(i => Math.min(...bs.map(q => q[i]))), y = [1, 3].map(i => Math.max(...bs.map(q => q[i]))), z = [x[0], y[0], x[1], y[1]]; return { z, k: Math.min(W / (z[1] - z[0]), H0 / (z[3] - z[2])) }; }, sh = (q, v) => [q[0] + v[0], q[1] + v[0], q[2] + v[1], q[3] + v[1]];
      const scan = (S, bs, R, base, keep) => { const c = [], x0 = bi[0] - (bs[1] - bs[0]) - f, x1 = bi[1], y1 = bi[3] + f; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const v = [x0 - bs[0] + (x1 - x0) * i / N, j === 0 ? 0 : (y1 - bs[2]) * j / N], q = fit([...base, sh(bs, v)]); if (keep(v)) c.push({ v, ...q, score: q.k * (1 - .004 * j / N - .004 * i / N) }); } return c.sort((m, n) => n.score - m.score).find(z => ok(mv(S, z.v), R)); };
      // ウは、アとイを置いたあとに残った所へ。入りにくければ、アの場所をイから離していく
      const left = lim => scan(A0, ba, I, [bi], v => v[0] + (ba[0] + ba[1]) / 2 < (bi[0] + bi[1]) / 2 - lim); const all = unit ? [0, .5, 1, 1.5, 2].map(lim => { const p = left(lim); if (!p) return null; const q = scan(U0, bu, [...I, ...mv(A0, p.v)], [bi, sh(ba, p.v)], () => true); return q && { A: p.v, U: q.v, z: q.z, k: q.k }; }).filter(Boolean).sort((m, n) => n.k - m.k) : [(p => ({ A: p.v, U: null, z: p.z, k: p.k }))(left(0))];
      res = all[0]; k = res.k;
    }
    const r = { A: res.A, U: res.U, box: res.z, k: res.k }; memo.set(key, r); return r;
  };

  /* ---------- 比と倍率 ---------- */
  const ratio = (m, n, e) => { const a = m ** e, b = n ** e, g = gcd(a, b); return [a / g, b / g]; };
  return { add, sub, lerp, RATIOS, P, H, T, G, L, tri, tiles, spin, ease, fly, mid, Q, para, at, faces, hex, cells, marks, out, place, ratio, NUM, NAME, LIFT };
})();
