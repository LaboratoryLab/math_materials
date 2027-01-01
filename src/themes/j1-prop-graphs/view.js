(() => {
const { C, num, prog, clamp } = MA, M = MA.math['j1-prop-graphs'], { D, K, f, nodes } = M;
const COL = { pt: C.main, seg: C.max, gap: C.accent, x: C.gold, y: C.min };   // 点とグラフ／線分で結んだ線／ずれ／x の長さ／y の長さ
const TEX = { p: '2x', q: '-\\dfrac12x', r: '\\dfrac6x', t: '-\\dfrac6x' }, FIG = { p: 'y = 2x', q: 'y = -\\frac{1}{2}x', r: 'y = \\frac{6}{x}', t: 'y = -\\frac{6}{x}' };
const N = s => Math.ceil((s.st || 0) - 1e-6), rest = s => s.st >= N(s) - 1e-6, inv = s => K[s.k].inv, mix = (a, b, u) => a + (b - a) * u;
const cal = (k, x) => ({ p: `2\\times${x}`, q: `-\\dfrac12\\times${x}`, r: `\\dfrac{6}{${x}}`, t: `-\\dfrac{6}{${x}}` })[k];
const STEPS = s => { const k = s.k, y = `$y=${TEX[k]}$`, v = num(f(k, 1.5)), head = [`${y} のグラフは、どんな形になるか。`];
  return inv(s) ? [...head,
    '$x$ を $1$ ずつ変えて、点をとる。$x=0$ のときは、$y$ の値がない。',
    'となり合う点を線分で結ぶと、折れ線になる。間の点も、この線分の上にあるといえるか。',
    `$x=1.5$ のとき $y=${cal(k, 1.5)}=${v}$。線分の上にない。線分で結んだ線は、グラフとずれている。`,
    '間の点も通るように結びなおす。点の間かくを細かくするほど、かどが目立たなくなる。',
    '点の間かくをもっと細かくすると、<b>なめらかな曲線</b>になる。この $2$ つの曲線を<b>双曲線</b>という。',
    `$x$ を $0$ に近づけても、大きくしても、軸とは交わらない。$xy=${K[k].a}$ なので、$x$ も $y$ も $0$ にならない。`
  ] : [...head,
    '$x$ を $1$ ずつ変えて、点をとる。',
    'となり合う点を線分で結ぶと、一直線に見える。間の点も、この線分の上にあるといえるか。',
    `$x=1.5$ のとき $y=${cal(k, 1.5)}=${v}$。線分の上にある。ほかの間の点も、線分の上にある。`,
    `$x$ が $1$ ふえるごとに、$y$ はいつも $${num(Math.abs(K[k].a))}$ ${K[k].a > 0 ? 'ふえる' : 'へる'}。同じ三角形が同じ向きに並ぶので、折れ目ができない。`,
    '点の間かくをもっと細かくしても、どの点も同じ線の上。グラフは<b>原点を通る直線</b>になる。'
  ]; };

/* ---------- 見る範囲。[中心x, 中心y, 中心から端まで] の間を、縦と横を同じ割合でのばしながら動く ---------- */
const FULL = [0, 0, 6.9], WIDE = [0, 0, 13.6], ZOOM = { p: [1.75, 3.05, 3.55], q: [2.35, -1.1, 2.95], r: [1.75, 3.05, 3.55], t: [1.8, -2.95, 3.65] }; // どれも、x軸とy軸が両方見える範囲
const cam = (A, B, u) => { if (u <= 0) return A; if (u >= 1) return B; const h = A[2] * (B[2] / A[2]) ** u, v = (h - A[2]) / (B[2] - A[2]); return [mix(A[0], B[0], v), mix(A[1], B[1], v), h]; };
const view = s => { const A = ZOOM[s.k], n = N(s), out = inv(s) ? 5 : 4, [cx, cy, h] = n < 3 ? FULL : n < out ? cam(FULL, A, prog(s.st, 3, 0, .35)) : n === out ? cam(A, FULL, prog(s.st, out, 0, .32)) : inv(s) ? cam(FULL, WIDE, prog(s.st, 6, 0, .3)) : FULL;
  return { x: [cx - h, cx + h], y: [cy - h, cy + h], equal: true, pad: [13, 13, 9, 9] }; };

/* ---------- 部品 ---------- */
/** 間かくごとの点の大きさ。Z は拡大した図、R は全体の図（細かい点がつながると、ちょうど1本の線の太さになる） */
const Z = [6.6, 5.6, 4, 3.2, 2.5], R = [6.6, 5.4, 3, 2.7, 2.5], PALE = '#b4c8f5';
const put = (g, x, y, t, dx, dy, o = {}) => g.text(x, y, t, { fixed: true, dx: dx * g.fs, dy: dy * g.fs, ...o });
/** 方眼と軸。拡大した図でも、両方の軸と目もりの数字を出す */
const paper = (g, s, half) => {
  const neg = s.k === 't' || s.k === 'q', zoom = half < 5, F = g.fs, X0 = g.X(0), Y0 = g.Y(0), L = g.pad[3], Rr = g.w - g.pad[1], T = g.pad[0], B = g.h - g.pad[2], q = 7 * g.u, r = v => MA.round(v, 1);
  g.grid({ step: 1 });
  const inx = Y0 > T && Y0 < B, iny = X0 > L && X0 < Rr;
  if (inx) { g.seg([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.7 }); g.b.push(`<path d="M${r(Rr + 5)} ${r(Y0)}l${r(-q * 1.5)} ${r(-q * .6)}v${r(q * 1.2)}z" fill="${C.ink}"/>`); put(g, g.x1, 0, 'x', -.3, neg && zoom || s.k === 't' ? -.85 : .95); }
  if (iny) { g.seg([0, g.y0], [0, g.y1], { color: C.ink, w: 1.7 }); g.b.push(`<path d="M${r(X0)} ${r(T - 5)}l${r(-q * .6)} ${r(q * 1.5)}h${r(q * 1.2)}z" fill="${C.ink}"/>`); put(g, 0, g.y1, 'y', .85, .35); }
  if (inx && iny) put(g, 0, 0, 'O', s.k === 'p' ? .7 : -.65, neg && zoom ? -.75 : .8);
  const o = { size: .85, color: '#475569' }, tx = zoom ? [1, 2, 3] : half > 9 ? [-10, -5, 5, 10] : [-5, 5], ty = zoom ? s.k === 'q' ? [-2] : neg ? [-2, -4, -6] : [2, 4, 6] : tx, now = zoom && N(s) === 3 && prog(s.st, 3, .42, .72) > 0 ? f(s.k, 1.5) : null; // now: 読み取り線の先に青で出す値
  const side = (x, y) => inv(s) && (s.k === 'r' ? x + y < 0 : x ? x > 0 : y > 0); // 双曲線のある側には、目もりの数字を置かない
  if (inx) for (const v of tx) { g.seg([v, 5 * g.u / g.ky], [v, -5 * g.u / g.ky], { color: C.ink, w: 1.5 }); put(g, v, 0, num(v), 0, zoom ? neg ? -.8 : .85 : side(v, 0) ? -.8 : .85, o); }
  if (iny) for (const v of ty) if (v !== now) { g.seg([5 * g.u / g.kx, v], [-5 * g.u / g.kx, v], { color: C.ink, w: 1.5 }); put(g, 0, v, num(v), side(0, v) ? .5 : -.45, 0, { ...o, anchor: side(0, v) ? 'l' : 'r' }); }
  return { neg };
};
/** 点の列。大きい点は白いふちつき、細かい点は1本の線の部品にまとめてかく（重なると線に見える） */
const dots = (g, ps, r) => {
  if (r > 5) return ps.forEach(p => { if (p[0] >= g.x0 && p[0] <= g.x1 && p[1] >= g.y0 && p[1] <= g.y1) g.pt(p[0], p[1], { color: COL.pt, r }); });
  let d = '', q = [-99, -99]; for (const p of ps) { const x = g.X(p[0]), y = g.Y(p[1]); if (Math.hypot(x - q[0], y - q[1]) < .9) continue; q = [x, y]; d += `M${MA.round(x, 1)} ${MA.round(y, 1)}h.01`; }
  if (d) g.b.push(`<path d="${d}" fill="none" stroke="${COL.pt}" stroke-width="${MA.round(2 * r * g.u, 1)}" stroke-linecap="round"/>`);
};
/** 点を線分で結んだ線。反比例は x>0 と x<0 を別々に。to: ここまでかく。at(x): 線の高さ */
const fold = (g, ps, to, at = null) => {
  for (const side of [ps.filter(p => p[0] < 0 || ps.both), ps.both ? [] : ps.filter(p => p[0] > 0)]) { const L = []; for (const p of side) { const q = at ? [p[0], at(p[0])] : p; if (p[0] <= to + 1e-9) L.push(q); else { if (L.length) { const a = L.at(-1), u = (to - a[0]) / (q[0] - a[0]); if (u > 0) L.push([to, mix(a[1], q[1], u)]); } break; } }
    if (L.length > 1) g.poly(L, { close: false, color: COL.seg, w: 3.4 }); }
};
/** はじめに点をとる順：x=0 から右へ、そのあと左へ */
const order = k => { const L = nodes(k, 0, -6, 6, 6), P = L.filter(p => p[0] >= 0), Q = L.filter(p => p[0] < 0).reverse(); return [...P, ...Q]; };
/** 段階1で、i 番目の点がどこまでできたか */
const born = (s, i, n) => N(s) > 1 ? 1 : N(s) < 1 ? 0 : clamp((s.st * (n + 1.2) - i) / 2.2, 0, 1);

const draw = (g, s) => {
  const k = s.k, I = inv(s), n = N(s), st = s.st, still = rest(s), A = paper(g, s, (g.y1 - g.y0) / 2), a = K[k].a;
  if (n < 1) return;
  const grab = (j, lo = -6, hi = 6, H = 6) => { const p = nodes(k, j, lo, hi, H); p.both = !I; return p; }, all = j => grab(j, g.x0 - .3, g.x1 + .3, Math.max(Math.abs(g.y0), Math.abs(g.y1)) + .4);
  /** 段階 i の間に左から右へ進む境目 */
  const sw = (i, a, b) => { const u = prog(st, i, a, b); return u > 0 ? mix(g.x0, g.x1 + .3, u) : -99; }, base = grab(0);
  const curve = (color, w) => { const o = { color, w }, e = 5.4 / Math.max(Math.abs(g.y0), Math.abs(g.y1)); if (!I) g.seg([g.x0, f(k, g.x0)], [g.x1, f(k, g.x1)], o); else g.fn(x => f(k, x), { ...o, to: -e, n: 260 }).fn(x => f(k, x), { ...o, from: e, n: 260 }); };
  const label = (u = 0) => { const P = { p: [2.95, 5.9, -.6, -.1, 'r'], q: [3.4, -1.7, -.4, 1.1, 'r'], r: [mix(2.2, 5.5, u), mix(6 / 2.2, 5, u), .7, -.9, 'l'], t: [mix(2.2, 5.5, u), -mix(6 / 2.2, 5, u), .7, 1, 'l'] }[k]; put(g, P[0], P[1], FIG[k], P[2], P[3], { anchor: P[4], color: COL.pt, bold: true, size: 1.1 }); };

  // 段階1：x の位置から、対応する y の高さまで進んで点をとる
  if (n === 1) { const L = order(k); L.forEach((p, i) => { const u = born(s, i, L.length), h = clamp(u / .6, 0, 1), op = 1 - clamp((u - .7) / .3, 0, 1); if (u <= 0) return; if (op > .02 && p[1]) g.seg([p[0], 0], [p[0], p[1] * h], { color: COL.y, w: 3, op: MA.round(op, 2) }); if (h === 1) g.pt(p[0], p[1], { color: COL.pt, r: R[0] * mix(.5, 1, clamp((u - .6) / .2, 0, 1)) }); }); return; }
  if (n === 2) { fold(g, base, mix(-6, 6, prog(st, 2, 0, .9))); dots(g, base, R[0]); return; }
  // 段階3：拡大して、間の点をとる
  if (n === 3) {
    const to = sw(3, .42, .72), mid = grab(1).filter(p => p[2] % 2 && p[0] <= to), e = prog(st, 3, .78, .95), y = f(k, 1.5), c = M.chord(k, 0, 1.5);
    fold(g, base, 6);
    // x=1.5 の点から、両方の軸へ読み取り線を引く
    if (to >= 1.5) { const o = { color: COL.pt, w: 2, dash: true }, q = { color: COL.pt, bold: true, size: .95 }; g.seg([1.5, 0], [1.5, y], o).seg([0, y], [1.5, y], o); put(g, 1.5, 0, '1.5', 0, A.neg ? -.8 : .85, q); put(g, 0, y, num(y), -.45, 0, { ...q, anchor: 'r' }); }
    dots(g, base, Z[0]); dots(g, mid, Z[1]);
    if (I && e > 0) { g.seg([1.5, y], [1.5, mix(y, c, e)], { color: COL.gap, w: 5 }); if (e > .6) put(g, 1.5, (y + c) / 2, 'ずれ', .95, A.neg ? .35 : -.35, { anchor: 'l', color: COL.gap, bold: true }); }
    return;
  }
  // 段階4（反比例）：間の点を通るように線を結びなおす。線のかどが、点の所まで動く
  if (I && n === 4) {
    if (still) { const p = grab(s.d); fold(g, p, 9); dots(g, p, Z[s.d]); return; }
    const u = prog(st, 4, .02, .28), v = prog(st, 4, .64, .9), to = sw(4, .32, .58), at = x => v > 0 ? mix(M.chord(k, 1, x), f(k, x), v) : mix(M.chord(k, 0, x), f(k, x), u); fold(g, grab(v > 0 ? 2 : 1), 6, at);
    if (u < 1) g.seg([1.5, f(k, 1.5)], [1.5, at(1.5)], { color: COL.gap, w: 5 });
    dots(g, grab(2).filter(p => p[0] <= to), Z[2]); dots(g, grab(1).filter(p => p[0] > to), Z[1]); return;
  }
  // 段階6（反比例）：点 P と、両方の軸までの長さ
  if (I && n === 6) {
    curve(COL.pt, 4); label(prog(st, 6, 0, .3)); const x = s.x, y = f(k, x), e = clamp((Math.abs(y) - 6) / 4, 0, 1); if (prog(st, 6, .2, .32) < .5) return;
    g.seg([0, y], [x, y], { color: COL.x, w: 4.5 }); g.seg([x, 0], [x, y], { color: COL.y, w: 4.5 }); g.pt(x, y, { color: C.ink, r: 7.5 }); put(g, x, y, 'P', mix(.8, 1.1, e), (A.neg ? 1 : -1) * mix(.75, 0, e), { bold: true });
    return;
  }
  // 段階4（比例）：x が1ふえるごとの三角形。同じ三角形を、線にそってずらして置く
  if (n === 4) {
    const u = prog(st, 4, 0, .26), m = base.length - 1, t = clamp((st - 3.28) / .7, 0, 1) * (m - 1), i = Math.floor(t + 1e-9), q = clamp((t - i - .15) / .7, 0, 1), w = q * q * (3 - 2 * q), at = base[i][0] + w; // at: 動いている三角形の左の端。長さの文字は、この三角形だけにつける
    const tri = x => g.poly([[x, a * x], [x + 1, a * x], [x + 1, a * (x + 1)]], { color: 'none', fill: COL.pt, fop: .18 }).seg([x, a * x], [x + 1, a * x], { color: COL.x, w: 3.4 }).seg([x + 1, a * x], [x + 1, a * (x + 1)], { color: COL.y, w: 3.4 });
    if (u === 1) { (still ? base.slice(0, m) : base.slice(0, i + 1)).forEach(p => tri(p[0])); if (!still && i < m - 1 && w > 0) tri(at); }
    fold(g, base, 6); if (u < 1) dots(g, grab(1).filter(p => p[2] % 2), Z[1] * (1 - u)); dots(g, base, mix(R[0], 5.6, u));
    if (u === 1) { put(g, at + .5, a * at, '1', 0, a > 0 ? .8 : -.75, { color: COL.x, bold: true }); put(g, at + 1, a * (at + .5), num(Math.abs(a)), .45, a > 0 ? 0 : -.1, { anchor: 'l', color: COL.y, bold: true }); }
    return;
  }
  // 段階5：点を細かくすると、つながって1本の線に見える。下の薄い線がグラフ
  if (still) { fold(g, grab(s.d, g.x0, g.x1, Math.max(Math.abs(g.y0), Math.abs(g.y1))), 99); curve(PALE, 4); dots(g, all(s.d), R[s.d]); label(); return; }
  const b = I ? sw(5, .42, .9) : sw(5, .5, .92), c = I ? 99 : sw(5, .08, .42), j = I ? 2 : 0; // 比例は 1 → 0.1 → 0.01、反比例は 0.1 → 0.01
  fold(g, grab(j), 6); dots(g, all(4).filter(p => p[0] <= b), R[4]); dots(g, grab(2).filter(p => p[0] > b && p[0] <= c), I ? mix(Z[2], R[2], prog(st, 5, 0, .32)) : R[2]); if (!I) dots(g, base.filter(p => p[0] > c && p[0] > b), 5.6);
};

/* ---------- 表。点ができたところから値が入る ---------- */
const table = s => { const n = N(s), k = s.k; if (n < 1 || n > 3) return null; const c = (v, col) => `<span style="color:${col}">$${v}$</span>`;
  if (n < 3) { const L = order(k), xs = [-3, -2, -1, 0, 1, 2, 3]; return { title: '対応する値', head: ['$x$', ...xs.map(x => `$${x}$`)], rows: [['$y$', ...xs.map(x => { const y = f(k, x); if (y === null) return 'なし'; return born(s, L.findIndex(p => p[0] === x), L.length) >= .6 ? c(num(y), COL.pt) : '　'; })]] }; }
  const xs = [1, 1.5, 2, 2.5, 3], u = prog(s.st, 3, .42, .72), e = prog(s.st, 3, .78, .95);
  return { title: '間の点と、線分の上の点', head: ['$x$', ...xs.map(x => `$${x}$`)], rows: [['$y$', ...xs.map(x => x % 1 && u < 1 ? '　' : c(num(f(k, x)), COL.pt))], ['線分の上', ...xs.map(x => x % 1 && e < .5 ? '　' : c(num(M.chord(k, 0, x)), COL.seg))]] }; };

MA.define({
  id: 'j1-prop-graphs', subject: 'J1', unit: '比例と反比例',
  title: '比例と反比例のグラフのかき方',
  lead: '点の間かくを細かくしていくと、比例は一直線、反比例はなめらかな曲線になる。線分で結んでよいかを、間の点で確かめる。',
  problem: s => `$y=${TEX[s.k]}$ のグラフを、点をとってかきなさい。となり合う点は、線分で結んでよいといえるか。`,
  vary: s => inv(s) && N(s) === 6 ? '$x$（グラフ上の点 $\\mathrm{P}$ の $x$ 座標）を $0.5$ から $12$ まで' : '点の間かく（$x$ を何ずつ変えて点をとるか）を $1$ から $0.01$ まで（' + (inv(s) ? 5 : 6) + '段階目から）',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '式', init: 'p', options: Object.keys(K).map(k => [k, `$y=${TEX[k]}$`]) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => (inv(s) ? [0, 4200, 1800, 3400, 4200, 3800, 5200] : [0, 3000, 1600, 3000, s.k === 'q' ? 5600 : 4400, 3800])[n], steps: STEPS },
    { key: 'd', label: '点の間かく', name: '点の間かく', min: 0, max: 4, step: 1, init: 0, marks: D.map((v, i) => [i, num(v)]), show: v => num(D[v]), when: s => N(s) === 5 || inv(s) && N(s) === 4 },
    { key: 'x', label: '$x$', name: 'x', min: .5, max: 12, step: .1, init: 12, marks: [[.5, '0.5'], [3, '3'], [6, '6'], [12, '12']], show: v => num(v, 1), when: s => inv(s) && N(s) === 6 }
  ],
  /** 段階に入ると、その段階の間かくと P の位置になる。入ったあとはスライダーで自由に変えられる。at は直前の [段階, 式, 間かく, x]（アドレスには出ない） */
  normalize: s => { const n = N(s), lv = K[s.k].lv[n], at = s.at, go = (d, x) => ({ d, x, at: [s.st, s.k, d, x] }); if (s.st < n) return go(lv, n === 6 ? M.run(s.st - n + 1) : 12); return at && (at[1] !== s.k || at[0] !== s.st && at[2] === s.d && at[3] === s.x) ? go(lv, 12) : go(s.d, s.x); },
  plots: [{ ratio: 1, view, draw, handles: s => inv(s) && N(s) === 6 && rest(s) ? [{ x: s.x, y: f(s.k, s.x), name: '点P', move: (x, y, t) => ({ x: clamp(Math.abs(x) < 2.45 ? Math.min(12, 6 / Math.max(.5, Math.abs(y))) : x, .5, 12) }) }] : [] }],
  table,
  readout: s => { if (!inv(s) || N(s) < 6) return []; const y = f(s.k, s.x), e = Math.abs(MA.round(y, 2) - y) < 1e-9; return [['$x$', `$${num(s.x, 2)}$`, COL.x], ['$y$', `$${cal(s.k, num(s.x, 2))}$ ＝ ${e ? '' : '約 '}$${num(y, 2)}$`, COL.y]]; },
  cases: s => N(s) < 5 || !rest(s) ? { groups: [] } : { groups: [{ title: 'グラフの形', items: [['p', '比例 $y=ax$（$a>0$）', '右上がりの直線'], ['q', '比例 $y=ax$（$a<0$）', '右下がりの直線'], ['r', '反比例 $y=\\dfrac ax$（$a>0$）', '右上と左下の双曲線'], ['t', '反比例 $y=\\dfrac ax$（$a<0$）', '左上と右下の双曲線']].map(([k, when, then]) => ({ when, then, on: k === s.k })) }] },
  points: [
    '比例のグラフは<b>原点を通る直線</b>。原点ともう $1$ つの点で決まる。',
    '反比例のグラフは<b>なめらかな $2$ つの曲線（双曲線）</b>。点を線分で結ばない。',
    '反比例のグラフは、軸に近づくが、軸とは交わらない。'
  ],
  thumb: { k: 'r', st: 5, d: 0 },
  exercises: [
    { level: '基本', q: '$y=\\dfrac{12}{x}$ について、次の問いに答えなさい。<br>(1) $x$ の値が $-8,\\ -3,\\ 2,\\ 5$ のとき、$y$ の値をそれぞれ求めなさい。<br>(2) $x=0$ のときの $y$ の値はあるか。', hint: '$12$ を $x$ の値で割る。$0$ で割ることはできない。',
      a: '(1) $x=-8$ のとき $y=-1.5$、$x=-3$ のとき $y=-4$、$x=2$ のとき $y=6$、$x=5$ のとき $y=2.4$<br>(2) ない。$0$ で割ることはできないから、グラフは $y$ 軸と交わらない。' },
    { level: '基本', q: '原点と点 $(4,\\ -6)$ を通る直線が、比例のグラフになっている。<br>(1) $y$ を $x$ の式で表しなさい。<br>(2) この直線の上にある点で、$x$ 座標が $-3$ である点の $y$ 座標を求めなさい。', hint: '$y=ax$ に $x=4,\\ y=-6$ を代入する。',
      a: '(1) $-6=4a$ から $a=-\\dfrac32$。$y=-\\dfrac32x$<br>(2) $y=-\\dfrac32\\times(-3)=\\dfrac92$（$4.5$）' },
    { level: '標準', q: '$y=\\dfrac{12}{x}$ のグラフをかくのに、$2$ 点 $(2,\\ 6),\\ (6,\\ 2)$ を線分で結んだ。線分の真ん中の点 $(4,\\ 4)$ は、グラフの上にあるといえるか。理由もつけて答えなさい。', hint: '$x=4$ のときの $y$ の値を、式から求めてくらべる。',
      a: 'いえない。$x=4$ のとき $y=\\dfrac{12}{4}=3$ で、グラフは点 $(4,\\ 3)$ を通る。点 $(4,\\ 4)$ はそれより上にある。だから、線分で結ばず、間の点もとって、なめらかな曲線でかく。' },
    { level: '標準', q: '点 $(3,\\ 8)$ を通る双曲線が、反比例のグラフになっている。このグラフの上の点で、$x$ 座標も $y$ 座標も整数である点は、全部で何個あるか。', hint: '$xy$ の値はいつも同じ。負の数も考える。',
      a: '$a=3\\times8=24$ だから $xy=24$。<br>$x$ が正のとき、$x$ は $24$ の約数で $1,\\ 2,\\ 3,\\ 4,\\ 6,\\ 8,\\ 12,\\ 24$ の $8$ 個。負のときも $8$ 個。<br>全部で $16$ 個。' },
    { level: '発展', q: '$y=2x$ のグラフと、$y=\\dfrac ax$ のグラフが、点 $\\mathrm{A}$ で交わっている。$\\mathrm{A}$ の $x$ 座標は $3$ である。$y=\\dfrac ax$ のグラフの上に、$x$ 座標が $6$ の点 $\\mathrm{B}$ をとる。<br>(1) $a$ の値を求めなさい。<br>(2) 座標の $1$ 目もりを $1$ cm として、三角形 $\\mathrm{OAB}$ の面積を求めなさい。$\\mathrm{O}$ は原点である。', hint: '(2) は、$\\mathrm{O},\\ \\mathrm{A},\\ \\mathrm{B}$ をかこむ正方形から、まわりの直角三角形をひく。',
      a: '(1) $\\mathrm{A}$ は $y=2x$ の上にもあるから $\\mathrm{A}(3,\\ 6)$。$a=3\\times6=18$<br>(2) $\\mathrm{B}$ の $y$ 座標は $\\dfrac{18}{6}=3$ で、$\\mathrm{B}(6,\\ 3)$。<br>$1$ 辺 $6$ cm の正方形から、$3$ つの直角三角形をひく。<br>$36-\\dfrac12\\times3\\times6-\\dfrac12\\times3\\times3-\\dfrac12\\times6\\times3=\\dfrac{27}{2}$　よって、$\\dfrac{27}{2}$ cm²（$13.5$ cm²）' }
  ]
});
})();
