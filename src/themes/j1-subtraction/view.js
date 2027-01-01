(() => {
const { C, prog: P } = MA, M = MA.math['j1-subtraction'];
const INK = '#22304d', GREY = '#8a97ab', F = { fixed: true };
const CA = C.main, CB = C.min, CO = C.sub, CX = C.max;                     // ひかれる数、ひく数、符号を変えた数、答え
const PLUS = C.main, MINUS = C.accent;                                    // カード・お金・気球での、プラスのものとマイナスのもの
const N = v => v > 0 ? `+${v}` : `${v}`, B = v => v ? `(${N(v)})` : '0';    // 図と文の数。正の数にも + をつける
const way = v => v > 0 ? `右へ $${v}$` : `左へ $${-v}$`, mix = (p, q, u) => p + (q - p) * u;
/** 数の組。「数の並び」だけは、ひかれる数を正の数にしぼるので別のスライダー c を使う */
const V = s => { const a = s.k === 'seq' ? s.c : s.a, { b } = s; return { a, b, d: M.diff(a, b), m: M.flip(b), q: `${B(a)}-${B(b)}`, n: Math.abs(b) }; };
const LAW = ({ a, m, q }) => `$\{${q}=${B(a)}+${B(m)}\}$`;

/* ---------- 共通の部品 ---------- */
/** 色分けした式。k: [[文字, 色], ...]。文字が null なら □。右はし right か、真ん中にそろえる */
function eq(g, y, k, size = 1.2) {
  const f = size * g.fs, wd = t => t === null ? 1.1 : [...t].reduce((u, c) => u + (/\d/.test(c) ? .52 : /[(){}]/.test(c) ? .34 : .62), 0), gap = .2;
  const all = k.reduce((u, [t]) => u + wd(t) + gap, -gap); let x = g.w / 2 - all * f / 2;
  k.forEach(([t, c]) => { const w = wd(t) * f; if (t === null) square(g, x + w / 2, g.Y(y) - .07 * f, f, c); else g.text(g.ux(x + w / 2), y, t, { ...F, size, bold: true, color: c || INK }); x += w + gap * f; });
}
const square = (g, px, py, f, c) => { const r = .44 * f; box(g, px - r, py - r, 2 * r, 2 * r, { color: c, w: 2.6, fill: '#ffffff', fop: 1 }); };
/** 画面の位置（px）でかく長方形・線 */
const box = (g, x, y, w, h, o) => g.rect(g.ux(x), g.uy(y + h), w / g.kx, h / g.ky, o), line = (g, x, y, X, Y, o) => g.seg([g.ux(x), g.uy(y)], [g.ux(X), g.uy(Y)], o), put = (g, x, y, t, o) => g.text(g.ux(x), g.uy(y), t, { ...F, ...o });
/** 白とまぜて薄くした色（重なった所がまだらにならない） */
const pale = (c, op = 1) => '#' + [1, 3, 5].map(i => Math.round(255 + (parseInt(c.slice(i, i + 2), 16) - 255) * MA.clamp(op, 0, 1)).toString(16).padStart(2, '0')).join('');
/** 矢印（端は px）。1目盛りごとの切れ目で、長さを数えられる */
function bar(g, p, q, n, color, op = 1) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1) return;
  const col = pale(color, op), R = v => MA.round(v, 1), H = Math.min(.85 * L, 19 * g.u), ex = (q[0] - p[0]) / L, ey = (q[1] - p[1]) / L, bx = q[0] - ex * H, by = q[1] - ey * H; // 1目盛りの短い矢印でも、先の三角がつぶれない
  line(g, p[0], p[1], q[0] - ex * H * .7, q[1] - ey * H * .7, { color: col, w: 5.5 });
  g.b.push(`<path d="M${R(q[0])} ${R(q[1])}L${R(bx - ey * H * .46)} ${R(by + ex * H * .46)}L${R(bx + ey * H * .46)} ${R(by - ex * H * .46)}Z" fill="${col}"/>`);
  const one = L / n, k = 3.4 * g.u;
  for (let i = 1; i < n - 1e-6; i++) { const x = p[0] + ex * one * i, y = p[1] + ey * one * i; if (L - one * i < 15 * g.u) continue; g.b.push(`<path d="M${R(x - ey * k)} ${R(y + ex * k)}L${R(x + ey * k)} ${R(y - ex * k)}" stroke="#fff" stroke-width="${R(1.8 * g.u)}"/>`); }
}
const AX = 4.85, BIG = 1.22; // 数直線の高さ、気球の大きさ
/** 数直線の場面。num：{ 数: 色 }、pts：[[数, 色, 半径]]、rows：矢印 { y, v:[根もと, 先], c:色, u:のび具合, t:文字（null は □）, op:うすさ }、ties：[数, y0, y1, 色]。plain：正の数に + をつけない */
function scene(g, { y = AX, num, pts = [], rows = [], ties = [], plain }) {
  const fs = g.fs, R = rows.map(r => ({ u: 1, op: 1, ...r })).filter(r => r.u > 0);
  const lab = R.filter(r => r.t !== undefined && r.t !== '' && r.u > .5).map(r => { const up = r.y > y; return { ...r, px: g.X(mix(r.v[0], r.v[1], r.u / 2)), py: g.Y(r.y) + (up ? -1 : 1) * 1.02 * fs, hw: (r.t === null ? .55 : .36 * r.t.length) * fs + 3 }; });
  const low = y - 1.75 * fs / g.ky, o = { color: INK, w: 2.4 }, h = 5 * g.u / g.ky, q = 10 * g.u;
  ties.forEach(([x, y0, y1, color = '#94a3b8']) => { // 矢印の端をつなぐ縦の破線。数直線の数と、矢印の文字の所では切る
    const cut = lab.map(l => [l.py - .62 * fs, l.py + .62 * fs, Math.abs(l.px - g.X(x)) < l.hw]).filter(c => c[2]).concat(Math.min(y0, y1) < y ? [[g.Y(y), g.Y(low)]] : []).sort((i, j) => i[0] - j[0]);
    let t = Math.min(g.Y(y0), g.Y(y1)); const e = Math.max(g.Y(y0), g.Y(y1)), k = { color, w: 2, dash: true };
    cut.forEach(([u, v]) => { if (v <= t || u >= e) return; if (u > t + 2) g.seg([x, g.uy(t)], [x, g.uy(u)], k); t = v; }); if (e > t + 2) g.seg([x, g.uy(t)], [x, g.uy(e)], k);
  });
  g.seg([g.x0, y], [g.x1, y], o); [[g.x0, 1], [g.x1, -1]].forEach(([x, k]) => g.seg([x, y], [g.ux(g.X(x) + k * q), y + .6 * q / g.ky], o).seg([x, y], [g.ux(g.X(x) + k * q), y - .6 * q / g.ky], o));
  for (let v = Math.ceil(g.x0); v <= g.x1; v++) { const k = v ? v % 5 ? 1 : 1.7 : 2; g.seg([v, y - k * h], [v, y + k * h], { color: INK, w: v ? 1.8 : 2.8 }); }
  const all = { 0: INK, ...num }; for (const v of [-10, -5, 5, 10]) if (!all[v] && ![v - 1, v + 1].some(k => all[k])) all[v] = GREY;
  Object.entries(all).forEach(([v, color]) => g.text(+v, y, plain ? `${+v}` : N(+v), { ...F, dy: 1.05 * fs, size: .9, bold: color !== GREY, color }));
  pts.forEach(([x, color, r = 7]) => g.pt(x, y, { color, r }));
  R.forEach(r => { const w = r.v[1] - r.v[0], py = g.Y(r.y), x = g.X(r.v[0]); if (!w) return r.op === 1 && g.pt(r.v[0], r.y, { color: r.c, r: 6.5 }); bar(g, [x, py], [x + w * r.u * g.kx, py], Math.abs(w * r.u), r.c, r.op); });
  lab.forEach(l => l.t === null ? square(g, l.px, l.py, fs, l.c) : put(g, l.px, l.py, l.t, { bold: true, size: 1.1, color: l.c }));
}
/** 同じ場所に来た2つの点は、大きさを変えて両方見せる */
const two = (x, cx, y, cy) => x === y ? [[x, cx, 9.5], [y, cy, 5]] : [[x, cx], [y, cy]];
const Q = v => [v.a, v.b].map((x, i) => [B(x), [CA, CB][i]]), MI = ['-'], PL = ['+'], EQ = ['='], p5 = (x, y, z) => [[`${x}`, CA], MI, [`${y}`, CB], EQ, [`${z}`, CX]];
const top = (g, v, done) => eq(g, 9.4, [Q(v)[0], MI, Q(v)[1], ...(done ? [EQ, [N(v.d), CX]] : [])]), sumA = v => [[B(v.a), CA], PL, [B(v.m), CO]];
const LINE = { x: [-10.7, 10.7], y: [-.1, 9.9], pad: [8, 12, 8, 12] };

/* ---------- 説明ごとの、段階の文と図 ---------- */
const WAYS = {
  /* ① 距離：ひく数から、ひかれる数まで進む */
  dist: {
    name: '距離', view: LINE, ms: [0, 2600, 2600, 2400],
    steps: v => [
      '$5-3=2$ は、$5$ が $3$ より $2$ 大きいこと。数直線では、$3$ から $5$ まで、右へ $2$。',
      `$${v.q}$ も、ひく数 $${N(v.b)}$ から、ひかれる数 $${N(v.a)}$ まで進む。${v.d ? `${way(v.d)}${v.d < 0 ? '（負の向き）' : ''} なので、答えは $${N(v.d)}$。` : '動かないので、答えは $0$。'}`,
      v.a && v.b ? `$0$ を通っても、着く所は同じ。$${N(v.b)}$ から $0$ までは、${way(v.m)} なので $${N(v.m)}$。$0$ からは $${N(v.a)}$。` : v.b ? `$${N(v.b)}$ から $0$ までは、${way(v.m)} なので $${N(v.m)}$。` : v.a ? `ひく数が $0$ なので、$0$ から $${N(v.a)}$ へ進むだけ。` : '始まりも終わりも $0$ なので、動かない。',
      `たす順を変えても、答えは同じ。<br>だから ${LAW(v)}`
    ],
    draw(g, v, st) {
      const { a, b, d, m } = v, p = (k, f = 0, t = 1) => P(st, k, f, t), u = p(1, .05, .75), lo = mix(3, b, u), hi = mix(5, a, u), still = u === 0 || u === 1, go = p(3, .1, .85), end = go === 1, r = MA.round, old = p(3, 0, .1);
      const rows = [{ y: 6.9, v: [r(lo), r(hi)], c: CX, t: u === 0 ? '2' : u === 1 ? N(d) : '' }, { y: 1.65, v: [b, 0], c: CO, op: .2, u: old && go < 1 ? 1 : 0 }, { y: 1.65, v: [r(b + d * go), r(d * go)], c: CO, u: p(2, .1, .5), t: N(m) }, { y: 3.2, v: [0, a], c: CA, u: p(2, .55, .95), t: N(a) }];
      const ties = [[lo, 6.9, AX], [hi, 6.9, AX]]; if (p(2, 0, .1) === 1 && !old) { ties.push([b, AX, 1.65]); if (p(2, .5, .55) === 1) ties.push([0, 1.65, 3.2]); if (p(2, .95, 1) === 1) ties.push([a, AX, 3.2]); } if (end) ties.push([0, AX, 3.2], [a, 3.2, 1.65], [d, AX, 1.65, CX]);
      scene(g, { plain: u < 1, num: u === 0 ? { 3: CB, 5: CA } : u === 1 ? { [b]: CB, [a]: CA, ...(end ? { [d]: CX } : {}) } : {}, pts: [...two(r(lo), CB, r(hi), CA), ...(end ? [[d, CX, d === a || d === b ? 4.5 : 7]] : [])], rows, ties });
      if (u === 0) eq(g, 9.4, p5(5, 3, 2)); else top(g, v, u === 1);
      if (end) eq(g, .3, [...sumA(v), EQ, [N(d), CX]]); else if (p(2, .95, 1) === 1 && !old) eq(g, .3, [[B(m), CO], PL, [B(a), CA]]);
    }
  },
  /* ② 数の並び：知っているひき算から、きまりをつづける */
  seq: {
    name: '数の並び', view: LINE, ms: (n, v) => n === 2 ? Math.max(1200, 700 * (M.rows(v.a, v.b).subs.length - M.rows(v.a, v.b).known)) : 1400,
    steps: v => { const R = M.rows(v.a, v.b), down = v.b < 0, more = R.known < R.subs.length; return [
      '知っているひき算を、ひく数の順にならべる。',
      down ? 'ひく数が $1$ へると、答えは $1$ ふえる。' : 'ひく数が $1$ ふえると、答えは $1$ へる。',
      more ? `このきまりを、${down ? 'ひく数が負の数になっても' : '答えが負の数になっても'}つづける。` : 'この計算は、もう表の中にある。',
      v.b ? `ひく数 $0$ の行とくらべる。ひく数が $${v.n}$ ${down ? 'へった' : 'ふえた'}ので、答えは $${v.n}$ ${down ? 'ふえる' : 'へる'}。<br>だから ${LAW(v)}` : `$0$ をひいても、変わらない。<br>だから ${LAW(v)}`
    ]; },
    draw(g, v, st) {
      const R = M.rows(v.a, v.b), { subs, known, zero, goal } = R, n = subs.length, f = Math.min(1.25 * g.fs, (g.h - 20) / n / 1.75), D = Math.min(2.5 * f, (g.h - 24) / n), y = i => g.h / 2 + (i - (n - 1) / 2) * D, X = k => g.w / 2 + k * f, sz = f / g.fs, dir = v.b < 0 ? -1 : 1;
      const hop = P(st, 1, .1, .8), more = n - known, u = i => i < known ? 1 : P(st, 2, (i - known) / more, (i - known + .7) / more), fin = P(st, 3, .05, .35), big = P(st, 3, .4, .9);
      if (fin > 0) box(g, X(-5.4), y(goal) - D * .46, 10.8 * f, D * .92, { color: 'none', fill: C.band, fop: .55 * fin });
      subs.forEach((w, i) => { if (u(i) <= .3) return; const ok = u(i) > .75, t = (x, s, c) => put(g, X(x), y(i), s, { size: sz, bold: true, color: c });
        t(-4, `${v.a}`, CA); t(-2.7, '-', INK); t(-.9, w < 0 ? `(${w})` : `${w}`, CB); t(1.1, '=', INK); if (ok) t(2.9, `${v.a - w}`, CX); });
      const jump = (x, i, k, c, op) => { const s = y(i) + D * .2, e = y(i + 1) - D * .12; line(g, X(x), s, X(x), e - 4 * g.u, { color: pale(c, op), w: 2.2 }); g.b.push(`<path d="M${MA.round(X(x), 1)} ${MA.round(e, 1)}l${-4.5 * g.u} ${-7 * g.u}h${9 * g.u}Z" fill="${pale(c, op)}"/>`); if (op > .5) put(g, X(x) + (x < 0 ? -1.15 : 1.15) * f, (s + e) / 2, N(k), { size: sz * .82, bold: true, color: c }); };
      if (big === 0) for (let i = 0; i < n - 1; i++) { const op = i + 1 < known ? hop : u(i + 1); if (op > .05) { jump(-5.9, i, dir, CB, op); jump(4.9, i, -dir, CX, op); } }
      else if (goal !== zero) [[-5.9, v.b, CB], [4.9, v.m, CO]].forEach(([x, k, c]) => { const Y0 = y(zero), Y1 = mix(Y0, y(goal), big); bar(g, [X(x), Y0], [X(x), Y1], v.n * big, c); if (big === 1) put(g, X(x) + (x < 0 ? -1.3 : 1.3) * f, (Y0 + Y1) / 2, N(k), { size: sz, bold: true, color: c }); });
    }
  },
  /* ③ ずらす：両方に同じ数をたしても、差は変わらない */
  slide: {
    name: '両方ずらす', view: LINE, ms: [0, 2000, 1400, 2400, 1400],
    steps: v => [
      '$5-3=2$。$5$ さいと $3$ さいの、年の差は $2$。',
      '$2$ 年たって、両方に $2$ をたしても、年の差は $2$ のまま。<br>$7-5=2$',
      `$${v.q}$ も、両方に同じ数をたして、分かりやすいひき算に変える。`,
      v.b ? `ひく数を $0$ にしたいので、両方に $${B(v.m)}$ をたす。矢印の長さも向きも、変わらない。` : 'ひく数は、もう $0$ なので、ずらさなくてよい。',
      `$0$ をひくので、答えは、ひかれる数のほう。<br>だから ${LAW(v)}`
    ],
    draw(g, v, st) {
      const { a, b, d, m } = v, r = MA.round;
      if (st < 1.05) { const u = P(st, 1, .1, .85), x = 2 * u, e = u === 1;
        scene(g, { plain: true, num: u === 0 ? { 3: CB, 5: CA } : e ? { 5: CB, 7: CA } : {}, pts: [[r(3 + x), CB], [r(5 + x), CA]], rows: [{ y: 6.9, v: [3, 5], c: CX, op: .2, u: u ? 1 : 0 }, { y: 6.9, v: [r(3 + x), r(5 + x)], c: CX, t: '2' }, { y: 3.2, v: [5, 7], c: CO, u, t: '+2' }, { y: 1.65, v: [3, 5], c: CO, u, t: '+2' }], ties: [[r(3 + x), 6.9, AX], [r(5 + x), 6.9, AX], ...(e ? [[7, AX, 3.2, CO], [5, AX, 1.65, CO]] : [])] });
        eq(g, 9.4, e ? p5(7, 5, 2) : p5(5, 3, 2)); return; }
      const u = P(st, 3, .1, .85), x = r(m * u), e = st >= 3 - 1e-9 || u === 1, w = P(st, 2, .3, .9), fin = st > 3.5;
      const on = u > 0 && b !== 0;
      scene(g, { num: u === 0 ? { [b]: CB, [a]: CA } : e ? { 0: CB, [a + m]: CA } : {}, pts: two(r(b + x), CB, r(a + x), CA), rows: [{ y: 6.9, v: [b, a], c: CX, op: .2, u: on ? 1 : 0 }, { y: 6.9, v: [r(b + x), r(a + x)], c: CX, u: w, t: fin ? N(d) : '' }, { y: 3.2, v: [a, a + m], c: CO, u: on ? u : 0, t: N(m) }, { y: 1.65, v: [b, 0], c: CO, u: on ? u : 0, t: N(m) }], ties: w === 1 ? [[r(b + x), 6.9, AX], [r(a + x), 6.9, AX], ...(on && e ? [[a + m, AX, 3.2, CO], [0, AX, 1.65, CO]] : [])] : [] });
      top(g, v, fin); if (e) eq(g, .3, fin ? [[B(a + m), CA], MI, ['0', CB], EQ, [N(d), CX]] : b ? [['{'], ...sumA(v), ['}'], MI, ['{'], [B(b), CB], PL, [B(m), CO], ['}']] : [[B(a), CA], MI, ['0', CB]], fin ? 1.2 : 1.05);
    }
  },
  /* ④ カード：ひくことは、取りのぞくこと。足りなければ 0 の組を入れる */
  card: {
    name: 'カード', view: LINE, ms: [0, 1000, 2400, 2400, 1400],
    steps: v => { const K = M.cards(v.a, v.b), neg = v.b < 0, one = neg ? '-1' : '+1', oth = neg ? '+1' : '-1', has = neg ? K.q : K.p; return [
      '$5-3$ は、$+1$ のカード $5$ 枚から、$3$ 枚を取りのぞくこと。残りは $2$ 枚。',
      `${v.a ? `$${v.a > 0 ? '+1' : '-1'}$ のカードが $${Math.abs(v.a)}$ 枚で $${N(v.a)}$。` : 'カードは $0$ 枚で、$0$。'}${v.b ? `ここから $${one}$ を $${v.n}$ 枚取りのぞきたい${K.n ? `が、${has ? `$${K.n}$ 枚足りない` : '1枚もない'}` : ''}。` : '取りのぞくカードはない。'}`,
      K.n ? `$+1$ と $-1$ の組は、合わせて $0$。$${K.n}$ 組入れても、全体は $${N(v.a)}$ のまま。` : v.b ? `$${one}$ のカードは足りているので、このまま取りのぞける。` : '$0$ をひくので、何も変わらない。',
      v.b ? `$${one}$ を $${v.n}$ 枚取りのぞく。残りは${v.d ? `、$${v.d > 0 ? '+1' : '-1'}$ が $${Math.abs(v.d)}$ 枚` : ` $0$ 枚`}。` : `残りは $${N(v.a)}$ のまま。`,
      !v.b ? `だから ${LAW(v)}` : has ? `$${one}$ を取りのぞくかわりに、$${oth}$ を $${v.n}$ 枚たしても、残りは同じ。<br>だから ${LAW(v)}` : `${v.a ? `はじめの $${N(v.a)}$ に` : ''}$${oth}$ が $${v.n}$ 枚ふえたのと同じ。<br>だから ${LAW(v)}`
    ]; },
    draw(g, v, st) {
      const fs = g.fs, W = 1.72 * fs, G = .3 * fs, H = 2.1 * fs, yA = g.h * .31, yB = yA + H + .5 * fs, yT = g.h * .78;
      const card = (x, y, k, op = 1) => { const c = k > 0 ? PLUS : MINUS; box(g, x - W / 2, y - H / 2, W, H, { color: pale(c, op), w: 2.2, fill: pale(c, .14 * op), fop: 1 }); put(g, x, y, k > 0 ? '+1' : '-1', { bold: true, size: 1, color: pale(c, op) }); };
      const first = st < .05, n0 = first ? 5 : 0, K = first ? null : M.cards(v.a, v.b), cols = first ? 5 : Math.max(Math.abs(v.a) + K.n, 1), X = i => g.w / 2 + (i - (cols - 1) / 2) * (W + G), L = X(0) - W / 2 - .35 * fs, T = X(cols - 1) + W / 2 + .35 * fs;
      const tray = (on, c) => { const w = Math.max(T - L, 7 * fs); box(g, g.w / 2 - w / 2, yT - H / 2 - .35 * fs, w, H + .7 * fs, { color: pale(c, .5), w: 1.8, dash: true }); put(g, g.w / 2, yT + H / 2 + 1.15 * fs, '取りのぞいたカード', { size: .9, color: C.gray }); };
      if (first) { tray(1, PLUS); for (let i = 0; i < n0; i++) i < 2 ? card(X(i), yA, 1) : (box(g, X(i) - W / 2, yA - H / 2, W, H, { color: C.light, w: 1.6, dash: true }), card(X(i), yT, 1, .55)); return eq(g, 9.4, p5(5, 3, 2)); }
      if (st > 3.15 && v.b && v.a * v.b > 0) { // 同じ符号の数をひくとき：取りのぞくかわりに、反対の符号のカードをたして 0 の組をつくる
        const A = Math.abs(v.a), sg = Math.sign(v.a), k = Math.max(A, v.n), z = Math.min(A, v.n), u = P(st, 4, .2, .7), X = i => g.w / 2 + (i - (k - 1) / 2) * (W + G), yy = s => s > 0 ? yA : yB;
        for (let i = 0; i < A; i++) card(X(i), yy(sg), sg); if (u > 0) for (let i = 0; i < v.n; i++) card(X(i) + (1 - u) * (g.w - W / 2 - 4 - X(v.n - 1)), yy(-sg), -sg);
        if (u === 1) for (let i = 0; i < z; i++) { box(g, X(i) - W / 2 - .07 * fs, yA - H / 2 - .14 * fs, W + .14 * fs, yB - yA + H + .28 * fs, { color: C.gold, w: 1.8 }); put(g, X(i), yB + H / 2 + .95 * fs, '0', { bold: true, size: 1.1, color: C.gold }); }
        if (u === 1 && v.d) { const s0 = v.d > 0 ? -1 : 1, e = yy(-s0) + s0 * (H / 2 + .45 * fs), x0 = X(z) - W / 2, x1 = X(k - 1) + W / 2; line(g, x0, e, x1, e, { color: CX, w: 2.2 }); put(g, (x0 + x1) / 2, e + s0 * .75 * fs, N(v.d), { bold: true, size: 1.1, color: CX }); }
        return eq(g, 9.4, [Q(v)[0], MI, Q(v)[1], EQ, ...(u === 1 ? [...sumA(v), EQ] : []), [N(v.d), CX]]); }
      const neg = v.b < 0, out = P(st, 3, .05, .85), inn = P(st, 2, .05, .8), sg = Math.sign(v.a), A = Math.abs(v.a), fade = P(st, 1, .1, .6), fin = st > 3.9;
      if (v.b && st > 1.95) tray(1, neg ? MINUS : PLUS);
      const all = []; for (let i = 0; i < A; i++) all.push([i, sg, 0]); for (let i = 0; i < K.n; i++) all.push([A + i, 1, 1], [A + i, -1, 1]);
      let left = K.take; const go = new Set(); all.forEach((c, i) => { if (left && c[1] === (neg ? -1 : 1)) { go.add(i); left--; } });
      if (K.n && inn > 0 && out === 0) for (let i = 0; i < K.n; i++) { const x = X(A + i) + (1 - inn) * (g.w - W / 2 - 4 - X(A + K.n - 1)); box(g, x - W / 2 - .07 * fs, yA - H / 2 - .14 * fs, W + .14 * fs, yB - yA + H + .28 * fs, { color: C.gold, w: 1.8 }); if (inn === 1) put(g, x, yB + H / 2 + .95 * fs, '0', { bold: true, size: 1.1, color: C.gold }); }
      all.forEach(([c, k, add], i) => { if (add && inn === 0) return; const y0 = k > 0 ? yA : yB, mv = go.has(i) ? out : 0, x = X(c) + (add ? (1 - inn) * (g.w - W / 2 - 4 - X(A + K.n - 1)) : 0); if (mv) box(g, x - W / 2, y0 - H / 2, W, H, { color: C.light, w: 1.6, dash: true }); card(x, mix(y0, yT, mv), k, (add ? 1 : fade) * (1 - .45 * mv)); });
      const brace = (i, j, y, t, c) => { const k = y === yB ? 1 : -1, x0 = X(i) - W / 2, x1 = X(j) + W / 2, yy = y + k * (H / 2 + .45 * fs); line(g, x0, yy, x1, yy, { color: c, w: 2.2 }); [x0, x1].forEach(x => line(g, x, yy, x, yy - k * .3 * fs, { color: c, w: 2.2 })); put(g, (x0 + x1) / 2, yy + k * .75 * fs, t, { bold: true, size: 1.1, color: c }); };
      if (A && out === 0) brace(0, A - 1, sg > 0 ? yA : yB, N(v.a), CA);
      if (fin && v.b) { const mine = all.map((c, i) => [c, i]).filter(([, i]) => !go.has(i)).map(([c]) => c), o = mine.filter(c => !c[2]), ad = mine.filter(c => c[2]); if (o.length === A && ad.length) { if (A) brace(0, A - 1, sg > 0 ? yA : yB, N(v.a), CA); brace(A, A + K.n - 1, neg ? yA : yB, N(v.m), CO); } else if (mine.length) brace(mine[0][0], mine[mine.length - 1][0], v.d > 0 ? yA : yB, N(v.d), CX); }
      top(g, v, out === 1);
    }
  },
  /* ⑤ 反対向き：ひくときは、たすときと反対の向きに進む */
  turn: {
    name: '反対向き', view: (s, w) => ({ ...LINE, x: w > 600 ? [-16.5, 16.5] : LINE.x }), ms: [0, 1600, 2200, 1600],
    steps: v => [
      '$5$ から、$3$ をたすと右へ $3$、$3$ をひくと左へ $3$。ひくときは、たすときと<b>反対の向き</b>に進む。',
      v.b ? `まず、$${B(v.b)}$ をたすなら、$${N(v.a)}$ から、${way(v.b)}。` : `$0$ をたすなら、$${N(v.a)}$ から動かない。`,
      v.b ? `ひくときは、反対の向きなので、${way(v.m)}。<br>着いた所の $${N(v.d)}$ が、答え。` : '$0$ をひくときも、動かない。',
      v.b ? `$${B(v.b)}$ をひくと、$${B(v.m)}$ をたすのと同じ所に着く。<br>だから ${LAW(v)}` : `だから ${LAW(v)}`
    ],
    draw(g, v, st) {
      const { a, b, d, m } = v;
      if (st < .05) { scene(g, { plain: true, num: { 2: CX, 5: CA, 8: INK }, pts: [[8, GREY], [5, CA], [2, CX]], rows: [{ y: 6.9, v: [5, 8], c: CB, t: '3 をたす' }, { y: 2.9, v: [5, 2], c: CO, t: '3 をひく' }], ties: [[5, 6.9, 2.9], [8, 6.9, AX], [2, AX, 2.9]] }); eq(g, 9.4, [['5', CA], PL, ['3', CB], EQ, ['8']]); return eq(g, .3, p5(5, 3, 2)); }
      const t = P(st, 2, .1, .8), done = t === 1, go = P(st, 1, .15, .8), law = P(st, 3, .15, .8), mid = t > 0 && t < 1;
      scene(g, { num: done ? { [a]: CA, [d]: CX } : go === 1 && !mid ? { [a]: CA, [a + b]: INK } : { [a]: CA }, pts: done ? two(d, CX, a, CA).reverse().sort((i, j) => (j[2] || 7) - (i[2] || 7)) : [...(go === 1 && !mid && b ? [[a + b, GREY]] : []), [a, CA]],
        rows: [{ y: 6.6, v: [a, a + b], c: CB, op: .2, u: t > 0 && b ? 1 : 0 }, ...(mid && b ? [] : [done ? { y: 6.6, v: [a, d], c: CO, t: b ? way(m).replace(/\$/g, '') : '' } : { y: 6.6, v: [a, a + b], c: CB, u: go, t: b ? N(b) : '' }]), { y: 3, v: [a, d], c: CO, u: law, t: N(m) }],
        ties: [[a, 6.6, AX], ...(done ? [[d, 6.6, AX]] : go === 1 && !mid ? [[a + b, 6.6, AX]] : []), ...(law === 1 ? [[a, AX, 3], [d, AX, 3]] : [])] });
      if (mid && b) { const c = [g.X(a), g.Y(6.6)], w = -Math.PI * t, l = b * g.kx; bar(g, c, [c[0] + l * Math.cos(w), c[1] + Math.abs(l) * Math.sin(w)], v.n, t < .5 ? CB : CO); }
      if (done) top(g, v, true); else if (mid) top(g, v); else eq(g, 9.4, [[B(a), CA], PL, [B(b), CB]]);
      if (law === 1) eq(g, .3, [...sumA(v), EQ, [N(d), CX]]);
    }
  },
  /* ⑥ たし算の逆：確かめ算から、□ を求める */
  inv: {
    name: 'たし算の逆', view: LINE, ms: [0, 1000, 1800, 1800, 2600],
    steps: v => [
      '$5-3=2$ の答えは、$3+2=5$ で確かめられる。ひいた数に答えをたすと、もとにもどる。',
      'だから、$5-3$ の答えは、「$3$ に何をたすと $5$ になるか」と考えても分かる。',
      `$${v.q}$ の答えは、「$${B(v.b)}$ に何をたすと $${B(v.a)}$ になるか」で求める。`,
      v.d ? `$${N(v.b)}$ から $${N(v.a)}$ までは、${way(v.d)}。たす数は $${N(v.d)}$。` : `もう $${N(v.a)}$ なので、たす数は $0$。`,
      v.b ? `$${N(v.b)}$ に $${N(v.m)}$ をたすと $0$。${v.a ? `さらに $${N(v.a)}$ をたすと $${N(v.a)}$。` : ''}<br>だから ${LAW(v)}` : `だから ${LAW(v)}`
    ],
    draw(g, v, st) {
      const { a, b, d, m } = v;
      if (st < 1.05) { const q = st > .5; scene(g, { plain: true, num: { 3: CB, 5: CA }, pts: [[3, CB], [5, CA]], rows: [{ y: 7.6, v: [0, 3], c: CB, t: '3' }, { y: 6.1, v: [3, 5], c: CX, t: q ? null : '2' }], ties: [[0, 7.6, AX], [3, 7.6, AX], [5, 6.1, AX]] });
        eq(g, 9.4, q ? p5(5, 3, 2).slice(0, 3) : p5(5, 3, 2)); return eq(g, .6, [['3', CB], PL, q ? [null, CX] : ['2', CX], EQ, ['5', CA]]); }
      const s1 = P(st, 2, .2, .8), x = P(st, 3, .1, .8), ok = x === 1, z = P(st, 4, .05, .45), w = P(st, 4, .5, .9);
      scene(g, { num: { [b]: CB, [a]: CA }, pts: two(b, CB, a, CA), rows: [{ y: 7.6, v: [0, b], c: CB, u: s1, t: N(b) }, { y: 6.1, v: [b, a], c: CX, u: x, t: ok ? N(d) : undefined }, { y: 1.9, v: [b, 0], c: CO, u: z, t: N(m) }, { y: 3.3, v: [0, a], c: CA, u: w, t: N(a) }],
        ties: [...(s1 > 0 ? [[0, 7.6, AX]] : []), ...(s1 === 1 ? [[b, 7.6, AX]] : []), ...(ok ? [[a, 6.1, AX]] : []), ...(z > 0 ? [[b, AX, 1.9]] : []), ...(z === 1 ? [[0, 1.9, 3.3]] : []), ...(w === 1 ? [[a, AX, 3.3]] : [])] });
      top(g, v, ok); eq(g, .3, [[B(b), CB], PL, ...(w === 1 && b ? [[B(m), CO], PL, [B(a), CA]] : [ok ? [B(d), CX] : [null, CX]]), EQ, [B(a), CA]]);
    }
  },
  /* ⑦ お金と借り：借りがなくなるのは、もらうのと同じ */
  debt: {
    name: 'お金', view: LINE, ms: [0, 2400, 2200],
    steps: v => { const K = M.stock(v.a, v.b), has = [K.p ? `お金が $${K.p}$ 円` : '', K.q ? `借りが $${K.q}$ 円` : ''].filter(Boolean).join('、'), neg = v.b < 0; return [
      `お金 $1$ 円を $+1$、借り $1$ 円を $-1$ とする。${has ? `${has}なら、` : '何もなければ、'}合わせて $${N(v.a)}$。`,
      v.b ? `$${B(v.b)}$ をひくのは、${neg ? `借り $${v.n}$ 円を、なしにしてもらうこと` : `お金 $${v.n}$ 円を、わたすこと`}。残りは、合わせて $${N(v.d)}$。` : '$0$ をひくので、何も変わらない。',
      v.b ? `そのかわりに、${neg ? 'お金' : '借り'}が $${v.n}$ 円ふえても、合わせて $${N(v.d)}$。<br>だから ${LAW(v)}` : `だから ${LAW(v)}`
    ]; },
    draw(g, v, st) {
      const fs = g.fs, { p, q } = M.stock(v.a, v.b), neg = v.b < 0, u = P(st, 1, .1, .85), two2 = P(st, 2, 0, .2), add = P(st, 2, .3, .85), more = Math.max(p + (neg ? v.n : 0), q + (neg ? 0 : v.n), 1);
      const nameW = 3.1 * fs, U = Math.min(1.55 * fs, (g.w - nameW - 1.6 * fs) / Math.max(more, 9)), H = 1.5 * fs, x0 = (g.w - nameW - U * Math.max(more, 9)) / 2 + nameW;
      /** 1組の、お金と借りの帯。y：上の帯の真ん中、n：[お金, 借り]、del：取りのぞく側と進み具合、plus：ふやす側と進み具合 */
      const pair = (y, del, plus, total) => {
        [[p, PLUS, 'お金', 1], [q, MINUS, '借り', -1]].forEach(([n, c, name, k], r) => { const yy = y + r * (H + .35 * fs); put(g, x0 - .5 * fs, yy, name, { anchor: 'r', bold: true, size: 1, color: c });
          const cut = del && del.k === k ? v.n : 0; for (let i = 0; i < n; i++) { const off = cut && i >= n - cut; if (off) { box(g, x0 + i * U, yy - H / 2, U, H, { color: C.light, w: 1.4, dash: true }); if (del.u >= 1) continue; } const dx = off ? del.u * (g.w - x0) * .5 : 0, op = off ? 1 - del.u : 1; box(g, x0 + i * U + dx + 1, yy - H / 2, U - 2, H, { color: 'none', fill: pale(c, .75 * op), fop: 1 }); }
          if (plus && plus.k === k) for (let i = 0; i < v.n; i++) box(g, x0 + (n + i) * U + 1 + (1 - plus.u) * (g.w - x0) * .5, yy - H / 2, U - 2, H, { color: pale(CO, plus.u), w: 2.4, fill: pale(c, .75 * plus.u), fop: 1 }); });
        if (total) { const k = total > 0 ? 0 : 1, lo = Math.min(p - (del && !neg ? v.n : 0), q - (del && neg ? v.n : 0)), yy = y + k * (H + .35 * fs); box(g, x0 + lo * U - 1, yy - H / 2 - 3, Math.abs(total) * U + 2, H + 6, { color: del ? CX : INK, w: 2.4 }); }
        if (total !== null) put(g, x0, y + 2 * H + 1.15 * fs, `合わせて ${N(total)}`, { anchor: 'l', bold: true, size: 1.1, color: del ? CX : INK });
      };
      const y1 = mix(g.h * .38, g.h * .235, two2); pair(y1, u > 0 && v.b ? { k: neg ? -1 : 1, u } : null, null, u === 0 ? v.a : u === 1 ? v.d : null);
      if (two2 === 1) { const y2 = g.h * .66; line(g, 12, g.h * .535, g.w - 12, g.h * .535, { color: C.light, w: 1.6, dash: true }); pair(y2, null, v.b ? { k: neg ? 1 : -1, u: add } : null, null); if (add === 1) put(g, x0, y2 + 2 * H + 1.15 * fs, `合わせて ${N(v.d)}`, { anchor: 'l', bold: true, size: 1.1, color: CX }); eq(g, 9.4, [Q(v)[0], MI, Q(v)[1], ...(add === 1 ? [EQ, ...sumA(v)] : [])]); } else top(g, v, u === 1);
    }
  },
  /* ⑧ 気球：おもりを取りのぞくと、上がる */
  ball: {
    name: '気球', ms: [0, 3000, 2600],
    view: (s, w, h) => { const v = V(s), fs = MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), K = M.stock(v.a, v.b), neg = v.b < 0, rw = n => Math.ceil(n / 5), T = (rw(K.p + (neg ? v.n : 0)) * 1.12 + 1.5) * fs * BIG, D = (rw(K.q + (neg ? 0 : v.n)) * 1 + 1.3) * fs * BIG, hi = Math.max(v.a, v.d, 2), lo = Math.min(v.a, v.d, 0), ky = (h - 16 - 2.2 * fs - T - D) / Math.max(hi - lo, 4); return { x: [0, 10], y: [lo - D / ky, lo + (h - 16 - D) / ky], pad: [8, 8, 8, 8] }; },
    steps: v => { const neg = v.b < 0; return [
      `風船 $1$ つ（$+1$）で $1$ 上がり、おもり $1$ つ（$-1$）で $1$ 下がる気球がある。いまの高さは $${N(v.a)}$。`,
      v.b ? `$${B(v.b)}$ をひくのは、${neg ? `おもり $${v.n}$ つを取りのぞく` : `風船 $${v.n}$ つを取りのぞく`}こと。$${v.n}$ ${neg ? '上がって' : '下がって'}、高さは $${N(v.d)}$。` : '$0$ をひくので、高さは変わらない。',
      v.b ? `${neg ? '風船' : 'おもり'} $${v.n}$ つをつけても、同じ高さになる。<br>だから ${LAW(v)}` : `だから ${LAW(v)}`
    ]; },
    draw(g, v, st) {
      const fs = g.fs, { a, b, d, m, n } = v, K = M.stock(a, b), neg = b < 0, t1 = P(st, 1, .08, .9), k = st <= 1 ? MA.clamp((st - .08) / .82, 0, 1) * n : n, gone = Math.floor(k + 1e-9), fr = k - gone, h1 = a + Math.sign(m) * (gone + fr * fr * (3 - 2 * fr)), pair = P(st, 2, 0, .15) > 0, k2 = MA.clamp((st - 1.2) / .65, 0, 1) * n, h2 = a + Math.sign(m) * k2;
      const ax = 3.4 * fs, yv = y => g.Y(y), lo = Math.ceil(g.y0 + .2), hi = Math.floor(g.y1 - 2.2 * fs / g.ky);
      line(g, ax, 8 + 2.4 * fs, ax, g.h - 8, { color: INK, w: 2.4 }); for (let i = lo; i <= hi; i++) { const w = (i % 5 ? 4 : 7) * g.u; line(g, ax - w, yv(i), ax + w, yv(i), { color: INK, w: i ? 1.8 : 2.8 }); }
      const end = st >= 1 || t1 === 1, lab = { 0: INK, [a]: CA, ...(end ? { [d]: CX } : {}) }; for (const i of [-10, -5, 5, 10]) if (i >= lo && i <= hi && !lab[i] && ![i - 1, i + 1].some(j => lab[j] && g.ky < 1.2 * fs)) lab[i] = GREY;
      Object.entries(lab).forEach(([i, c]) => put(g, ax - 1.75 * fs, yv(+i), N(+i), { bold: c !== GREY, size: c === GREY ? .85 : 1, color: c }));
      const craft = (x, y, P0, Q0, drop, add, c) => { const fs = g.fs * BIG, X = ax + (g.w - ax) * x, py = yv(y), bw = 2.6 * fs, bh = 1.1 * fs, r = .5 * fs; if (c) line(g, ax, py, X - bw / 2, py, { color: c, w: 2, dash: true });
        const spot = (i, s) => [X + (i % 5 - 2) * 1.06 * fs, s > 0 ? py - bh / 2 - 1.35 * fs - Math.floor(i / 5) * 1.12 * fs : py + bh / 2 + .85 * fs + Math.floor(i / 5) * fs];
        const item = (i, s, op, dy, ring) => { const [u, w] = spot(i, s), y0 = w + dy, col = pale(s > 0 ? PLUS : MINUS, .8 * op); if (!dy) line(g, u, s > 0 ? y0 + r : y0 - r * .8, X + (i % 5 - 2) * .35 * fs, s > 0 ? py - bh / 2 : py + bh / 2, { color: pale(GREY, .8 * op), w: 1.2 }); if (s > 0) g.pt(g.ux(u), g.uy(y0), { color: col, r: r / g.u }); else box(g, u - r * .82, y0 - r * .75, r * 1.64, r * 1.5, { color: 'none', fill: col, fop: 1 }); if (ring) s > 0 ? g.b.push(`<circle cx="${MA.round(u, 1)}" cy="${MA.round(y0, 1)}" r="${MA.round(r + 2.5 * g.u, 1)}" fill="${CO}"/>`) : box(g, u - r * .82, y0 - r * .75, r * 1.64, r * 1.5, { color: CO, w: 2.6 }); };
        [[P0, 1], [Q0, -1]].forEach(([c0, s]) => { const cut = drop && drop.s === s ? drop.k : 0, full = Math.floor(cut + 1e-9), f = cut - full; for (let i = 0; i < c0 - full; i++) { const last = i === c0 - full - 1 && f > 0; item(i, s, last ? 1 - f : 1, last ? -s * f * 3.2 * fs : 0); } if (add && add.s === s) for (let i = 0; i < n; i++) { const q = MA.clamp(add.k - i, 0, 1); if (q > 0) item(c0 + i, s, q, 0, q === 1); } });
        box(g, X - bw / 2, py - bh / 2, bw, bh, { color: '#7c4a12', w: 2.2, fill: '#f3e1c3', fop: 1 }); };
      if (pair) line(g, ax, yv(d), g.w - 10, yv(d), { color: pale(CX, .6), w: 2, dash: true });
      craft(pair ? .28 : .52, h1, K.p, K.q, b ? { s: neg ? -1 : 1, k: pair ? n : k } : null, null, end ? CX : CA); if (pair) craft(.74, h2, K.p, K.q, null, b ? { s: neg ? 1 : -1, k: k2 } : null, k2 === n ? null : CA);
      const yt = g.uy(8 + 1.1 * fs); eq(g, yt, [Q(v)[0], MI, Q(v)[1], ...(pair && k2 === n ? [EQ, ...sumA(v)] : end ? [EQ, [N(d), CX]] : [])]);
    }
  }
};
const STEPS = s => WAYS[s.k].steps(V(s));
const last = s => STEPS(s).length - 1;

const slider = (key, label, o) => ({ key, label, name: label, min: -5, max: 5, step: 1, reset: true, marks: [[-5, '−5'], [0, '0'], [5, '+5']], show: N, ...o });
MA.define({
  id: 'j1-subtraction', subject: 'J1', unit: '正の数・負の数',
  title: '負の数をひく計算',
  lead: '負の数をひくと、なぜ「符号を変えてたす」ことになるのかを、8通りの説明から選んで確かめる。',
  expr: s => { const v = V(s); return `$${v.q}$${s.st >= last(s) ? `<wbr>$\{\{\}=${B(v.a)}+${B(v.m)}\}$<wbr>$\{\{\}=${N(v.d)}\}$` : ''}`; },
  vary: s => s.k === 'seq' ? 'ひかれる数（$+1$ から $+5$）、ひく数（$-5$ から $+5$）' : 'ひかれる数、ひく数（$-5$ から $+5$）',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '説明', init: 'dist', options: Object.entries(WAYS).map(([k, w]) => [k, w.name]), onset: (v, s) => v === 'seq' && s.k !== 'seq' ? { c: MA.clamp(s.a, 1, 5) } : v !== 'seq' && s.k === 'seq' ? { a: s.c } : {} },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => { const m = WAYS[s.k].ms; return (typeof m === 'function' ? m(n, V(s)) : m[n]) || 1600; }, steps: STEPS },
    slider('a', 'ひかれる数', { init: 2, when: s => s.k !== 'seq' }), slider('c', 'ひかれる数', { init: 2, min: 1, marks: [[1, '+1'], [3, '+3'], [5, '+5']], when: s => s.k === 'seq' }), slider('b', 'ひく数', { init: -3 })
  ],
  plots: [{ ratio: .98, view: (s, w, h) => { const v = WAYS[s.k].view; return typeof v === 'function' ? v(s, w, h) : v; }, draw: (g, s) => WAYS[s.k].draw(g, V(s), s.st) }],
  cases: s => s.st < last(s) ? { groups: [] } : { groups: [{ title: '答えは、ひかれる数とくらべて', items: [['負の数をひく', '大きくなる'], ['$0$ をひく', '変わらない'], ['正の数をひく', '小さくなる']].map(([when, then], i) => ({ when, then, on: M.zone(s.b) === i })) }] },
  thumb: { k: 'dist', st: 3 },
  points: [
    '<b>ひく数の符号を変えて、たす。</b><br>$(+2)-(-3)=(+2)+(+3)$<br>$(+2)-(+3)=(+2)+(-3)$',
    '負の数をひくと、答えは、ひかれる数より大きくなる。',
    '説明のしかたは、いくつもある。どれで考えても、答えは同じ。'
  ],
  exercises: [
    { level: '基本', q: '次の計算をしなさい。<br>(1) $(+7)-(-2)$　(2) $(-6)-(+3)$<br>(3) $(-4)-(-9)$　(4) $0-(-8)$', hint: 'ひく数の符号を変えて、たす。',
      a: '(1) $(+7)+(+2)=+9$<br>(2) $(-6)+(-3)=-9$<br>(3) $(-4)+(+9)=+5$<br>(4) $0+(+8)=+8$' },
    { level: '基本', q: '(1) 数直線で、$-5$ から $-1$ まで進むには、どちらへいくつ進めばよいか。<br>(2) (1)の矢印が答えになるひき算の式と、その答えを書きなさい。', hint: '(2) 矢印は、ひく数から、ひかれる数まで進む。',
      a: '(1) 右へ $4$ 進む。<br>(2) ひく数が $-5$、ひかれる数が $-1$ なので、<br>$(-1)-(-5)=+4$', show: { k: 'dist', a: -1, b: -5, st: 1 } },
    { level: '標準', q: 'ある日の気温は、朝が $-6$ ℃、昼が $+5$ ℃、夜が $-9$ ℃だった。<br>(1) 昼の気温は、朝より何℃高いか。<br>(2) 夜の気温から朝の気温をひいた差を求めなさい。', hint: '(1)も(2)も、朝の気温 $-6$ をひく。',
      a: '(1) $(+5)-(-6)=(+5)+(+6)=+11$　よって、$11$ ℃高い。<br>(2) $(-9)-(-6)=(-9)+(+6)=-3$　よって、$-3$ ℃。（朝より $3$ ℃低い。）' },
    { level: '標準', q: '$(-8)-(-3)$ を計算して、$-11$ と答えた人がいる。この答えが正しくないわけを、自分の分かりやすい方法で説明しなさい。', hint: '例えば、$-1$ のカード $8$ 枚から、$3$ 枚を取りのぞく。',
      a: '（例1）$-1$ のカード $8$ 枚から $3$ 枚を取りのぞくと、$5$ 枚残るので、答えは $-5$。<br>（例2）ひく数 $-3$ から、ひかれる数 $-8$ までは、左へ $5$ なので、答えは $-5$。<br>$-11$ は、ひく数の符号を変えずにたした $(-8)+(-3)$ の答え。' },
    { level: '発展', q: '$-6,\\ -2,\\ 0,\\ +3,\\ +5$ の $5$ つの数から、ちがう $2$ つを選んで、ひき算の式をつくる。<br>(1) 答えがいちばん大きくなる式と、その答えを書きなさい。<br>(2) 答えが $+5$ になる式を、すべて書きなさい。', hint: '数直線で、ひく数から、ひかれる数まで進む矢印を考える。(1)は、右へいちばん長い矢印。(2)は、右へ $5$ 進む矢印。',
      a: '(1) いちばん左の $-6$ から、いちばん右の $+5$ への矢印なので、$(+5)-(-6)=+11$。<br>(2) 右へ $5$ 進む矢印は、$-2$ から $+3$ と、$0$ から $+5$。<br>よって、$(+3)-(-2)$ と $(+5)-0$。' }
  ]
});
})();
