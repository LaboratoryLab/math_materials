(() => {
const { C, prog: P } = MA, M = MA.math['j1-sign-product'];
const INK = '#22304d', GREY = '#8a97ab', SOFT = '#94a3b8', F = { fixed: true };
const CA = C.main, CB = C.min, CX = C.max;                                  // かけられる数（速さ・変化・矢印）、かける数（時間・回数）、答え
const PLUS = C.main, MINUS = C.accent;                                      // +1 と −1 のカード
const N = v => v > 0 ? `+${v}` : `${v}`, B = v => v ? `(${N(v)})` : '0', T = v => `$${N(v)}$`; // 図と文の数。正の数にも + をつける
const mix = (p, q, u) => p + (q - p) * u, X = '\\times';
/** 数の組。A, n：絶対値、d：積、K：道すじの種類 */
const V = s => { const { a, b } = s; return { a, b, A: Math.abs(a), n: Math.abs(b), d: M.prod(a, b), K: M.kind(a, b) }; };
const mul = (p, q, r) => `$\{${B(p)}${X}${B(q)}${r === undefined ? '' : `=${N(r)}`}\}$`, LAW = v => `<br>だから ${mul(v.a, v.b, v.d)}`;
/** 「−3 を 2 回たして −6」 */
const sum = (p, n) => n > 1 ? `${T(p)} を $${n}$ 回たして ${T(p * n)}` : `${T(p)} が $1$ 回分で ${T(p)}`;

/* ---------- 共通の部品（場所は全部 px） ---------- */
const box = (g, x, y, w, h, o) => g.rect(g.ux(x), g.uy(y + h), w / g.kx, h / g.ky, o), line = (g, x, y, X, Y, o) => g.seg([g.ux(x), g.uy(y)], [g.ux(X), g.uy(Y)], o), put = (g, x, y, t, o) => g.text(g.ux(x), g.uy(y), t, { ...F, ...o }), dot = (g, x, y, o) => g.pt(g.ux(x), g.uy(y), o);
/** 白とまぜて薄くした色（重なった所がまだらにならない） */
const pale = (c, op = 1) => '#' + [1, 3, 5].map(i => Math.round(255 + (parseInt(c.slice(i, i + 2), 16) - 255) * MA.clamp(op, 0, 1)).toString(16).padStart(2, '0')).join('');
const wide = (t, f) => [...t].reduce((u, c) => u + (/\d/.test(c) ? .52 : /[()]/.test(c) ? .36 : /[{}]/.test(c) ? .56 : .62), 0) * f;
/** 色分けした式を、真ん中にそろえて並べる。k: [[文字, 色, 上につけることば], ...]。色が null の文字は場所だけあける。返す値：文字ごとの真ん中の x と幅 */
function eq(g, y, k, size = 1.2, cx = g.w / 2) {
  const gap = .2, len = ([t, , w], f) => Math.max(wide(t, f), w ? 1.95 * .9 * g.fs : 0), full = f => k.reduce((u, t) => u + len(t, f) + gap * f, -gap * f), f = Math.min(size * g.fs, size * g.fs * (g.w - 16) / full(size * g.fs)); let x = cx - full(f) / 2;
  return k.map(([t, c, w]) => { const l = len([t, c, w], f), m = x + l / 2; if (c !== null) { put(g, m, y, t, { size: f / g.fs, bold: true, color: c || INK }); if (w) put(g, m, y - 1.35 * g.fs, w, { size: .85, bold: true, color: c || INK }); } x += l + gap * f; return { x: m, w: l, f, t, c }; });
}
const TX = ['×'], EQ = ['='], PL = ['+'], a_ = (v, w) => [B(v), CA, w], b_ = (v, w) => [B(v), CB, w], x_ = (v, w) => [v === null ? '？' : N(v), CX, w];
const top = g => 8 + 1.15 * g.fs;
/** 矢印。1目盛りごとの切れ目で、長さを数えられる */
function bar(g, p, q, n, color, op = 1) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1) return;
  const col = pale(color, op), R = v => MA.round(v, 1), H = Math.min(.85 * L, 17 * g.u), ex = (q[0] - p[0]) / L, ey = (q[1] - p[1]) / L, bx = q[0] - ex * H, by = q[1] - ey * H; // 1目盛りの短い矢印でも、先の三角がつぶれない
  line(g, p[0], p[1], q[0] - ex * H * .7, q[1] - ey * H * .7, { color: col, w: 5.5 });
  g.b.push(`<path d="M${R(q[0])} ${R(q[1])}L${R(bx - ey * H * .48)} ${R(by + ex * H * .48)}L${R(bx + ey * H * .48)} ${R(by - ex * H * .48)}Z" fill="${col}"/>`);
  const one = L / n, k = 3.4 * g.u;
  for (let i = 1; i < n - 1e-6; i++) { const x = p[0] + ex * one * i, y = p[1] + ey * one * i; if (L - one * i < 13 * g.u) continue; g.b.push(`<path d="M${R(x - ey * k)} ${R(y + ex * k)}L${R(x + ey * k)} ${R(y - ex * k)}" stroke="#fff" stroke-width="${R(1.8 * g.u)}"/>`); }
}
/** 同じ矢印 v を n 本つなぐ。(x, y)：根もと、k：1目盛りの px、turn：0 のまわりに回した割合（1 で反対向き。上側を通る）、u：つなぎ終えた割合、tag：1本ごとの数 */
function chain(g, x, y, k, v, n, color, { op = 1, turn = 0, u = 1, tag = 0 } = {}) {
  const t = (v < 0 ? Math.PI * (1 - turn) : Math.PI * turn), l = Math.abs(v) * k, at = i => [x + Math.cos(t) * l * i, y - Math.sin(t) * l * i];
  for (let i = 0; i < n; i++) { const w = MA.clamp(u * n - i, 0, 1); if (w <= 0 || !v) break; bar(g, at(i), at(i + w), Math.abs(v) * w, color, op); if (tag && w === 1 && (l > 1.5 * g.fs || i === 0)) { const m = at(i + .5); put(g, m[0], m[1] - tag * 1.05 * g.fs, N(v), { bold: true, size: 1, color }); } }
}
/** 数直線。k：1目盛りの px、num：{ 数: 色 } */
function axis(g, y, k, num) {
  const c = g.w / 2, o = { color: INK, w: 2.4 }, h = 5 * g.u, q = 10 * g.u, x0 = 9, x1 = g.w - 9, m = Math.floor((c - 9 - q) / k);
  line(g, x0, y, x1, y, o); [[x0, 1], [x1, -1]].forEach(([x, s]) => { line(g, x, y, x + s * q, y + .6 * q, o); line(g, x, y, x + s * q, y - .6 * q, o); });
  for (let v = -m; v <= m; v++) { const s = v ? v % 5 ? 1 : 1.7 : 2; line(g, c + v * k, y - s * h, c + v * k, y + s * h, { color: INK, w: v ? 1.8 : 2.8 }); }
  Object.entries({ 0: INK, ...num }).forEach(([v, color]) => { put(g, c + v * k, y + 1.1 * g.fs, N(+v), { size: 1, bold: true, color }); dot(g, c + v * k, y, { color, r: +v ? 7 : 5 }); });
}
const tie = (g, x, y, Y, color = SOFT) => line(g, x, y, x, Y, { color, w: 2, dash: true });
const way = v => v < 0 ? '西' : '東', when = t => t ? `${Math.abs(t)}時間${t < 0 ? '前' : '後'}` : 'いま', mins = t => t ? `${Math.abs(t)}分${t < 0 ? '前' : '後'}` : 'いま', tt = t => t.replace(/^\d+/, m => `$${m}$ `);

/** 歩いている人。足もとの真ん中が (X, Y) px、H：背の高さ、d：向き（東 1、西 −1、止まっている 0）、go：歩いた道のり（足の開き） */
function person(g, X, Y, H, d, go, color) {
  const r = v => MA.round(v, 1), sw = d ? .2 * Math.cos(Math.PI * go) : .07, k = d || 1, Q = (a, b) => `${r(X + k * a * H)} ${r(Y - 1.2 * g.u - b * H)}`, w = .115 * H;
  const body = `M${Q(-sw, .02)}L${Q(0, .42)}L${Q(sw, .02)}M${Q(0, .42)}L${Q(.05, .7)}M${Q(-.9 * sw, .44)}L${Q(.05, .68)}L${Q(.95 * sw + .03, .46)}`, [hx, hy] = Q(.09, .88).split(' ');
  for (const [c, m] of [['#ffffff', 3.4 * g.u], [color, 0]]) g.b.push(`<path d="${body}" fill="none" stroke="${c}" stroke-width="${r(w + m)}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${hx}" cy="${hy}" r="${r(.125 * H + m / 2)}" fill="${c}"/>`);
}

/* ---------- 説明ごとの、段階の文と図 ---------- */
const WAYS = {
  /* ① 数の並び：知っているかけ算のきまりを、0 より下へつづける */
  seq: {
    name: '数の並び', ms: (n, v) => n === 2 ? Math.max(1400, 800 * v.n) : 1800,
    steps: v => { const { a, b, A, n, d, K } = v, up = a < 0 ? 'ふえる' : 'へる'; return [
      `かける数は、${T(a)} を何回たすかを表す。$2$ 回で ${T(2 * a)}、$1$ 回で ${T(a)}、$0$ 回で $0$。`,
      ...(b > 0 ? [`${mul(a, b)} は、${sum(a, n)}。${LAW(v)}`] : !b ? [`$0$ をかけるのは、$1$ 回もたさないこと。${LAW(v)}`] : [
        a ? `かける数が $1$ へると、${T(a)} をたす回数が $1$ 回へるので、答えは $${A}$ ${up}。` : '$0$ は、何回たしても $0$。かける数が $1$ へっても、答えは変わらない。',
        'かける数が負の数になっても、このきまりがつづくように、答えを決める。',
        a ? `かける数が $0$ から $${n}$ へると、答えは $0$ から $${A * n}$ ${up}。${LAW(v)}` : `かける数が負の数でも、答えは $0$ のまま。${LAW(v)}`])
    ]; },
    draw(g, v, st) {
      const { a, b, n } = v, R = M.rows(b), { subs, known, zero, goal } = R, c = subs.length, f = Math.min(1.3 * g.fs, (g.h - 20) / c / 1.75), D = Math.min(2.7 * f, (g.h - 24) / c), y = i => g.h / 2 + (i - (c - 1) / 2) * D, X = k => g.w / 2 + k * f, sz = f / g.fs, neg = b < 0;
      const hop = neg ? P(st, 1, .15, .8) : 0, more = c - known, u = i => i < known ? 1 : P(st, 2, (i - known) / more, (i - known + .7) / more), fin = P(st, neg ? 3 : 1, .05, .35), big = neg ? P(st, 3, .35, .9) : 0;
      if (fin > 0) box(g, X(-5.7), y(goal) - D * .46, 9.6 * f, D * .92, { color: 'none', fill: C.band, fop: .55 * fin });
      subs.forEach((m, i) => { if (u(i) <= .3) return; const t = (x, s, color) => put(g, X(x), y(i), s, { size: sz, bold: true, color }); t(-4.5, B(a), CA); t(-2.95, '×', INK); t(-1.4, B(m), CB); t(.2, '=', INK); if (u(i) > .75) t(1.9, N(a * m), CX); });
      const note = 1 - hop; if (note > 0) subs.forEach((m, i) => { if (m >= 0) put(g, X(4.2), y(i), `${N(a)} を ${m} 回`, { anchor: 'l', size: sz * .8, color: pale('#64748b', note) }); });
      const jump = (x, i, t, color, op) => { const s = y(i) + D * .18, e = y(i + 1) - D * .14, k = pale(color, op); line(g, X(x), s, X(x), e - 4 * g.u, { color: k, w: 2.2 }); g.b.push(`<path d="M${MA.round(X(x), 1)} ${MA.round(e, 1)}l${-4.5 * g.u} ${-7 * g.u}h${9 * g.u}Z" fill="${k}"/>`); if (op > .5) put(g, X(x) + (x < 0 ? -1.2 : 1.3) * f, (s + e) / 2, t, { size: sz * .85, bold: true, color }); };
      if (big === 0) for (let i = 0; i < c - 1; i++) { const op = i + 1 < known ? hop : u(i + 1); if (op > .05) { jump(-6.3, i, '-1', CB, op); jump(4.3, i, N(-a), CX, op); } }
      else [[-6.3, b, CB, n], [4.3, v.d, CX, v.A * n]].forEach(([x, k, color, cut]) => { const Y = mix(y(zero), y(goal), big); bar(g, [X(x), y(zero)], [X(x), Y], cut ? n * big : 1, color); if (big === 1) put(g, X(x) + (x < 0 ? -1.3 : 1.5) * f, (y(zero) + Y) / 2, N(k), { size: sz, bold: true, color }); });
    }
  },
  /* ② 歩く人：知っている場面で「時間が負の数でもよい」を確かめてから、西へ歩く人へ */
  walk: {
    name: '歩く人', ms: (n, v) => n === 1 ? (v.K === 'nn' ? 1000 + 1000 * v.n : 800 + 900 * v.n) : n === 4 ? 1000 + 1100 * v.n : 1400,
    steps: v => { const { a, b, A, n, d, K } = v, man = (w, t = true) => w ? `${way(w)}へ時速 $${Math.abs(w)}$ km の人${t ? `（速さ ${T(w)}）` : ''}` : '止まっている人（速さ $0$）', rule = '東と、いまより後を、正の数とする。<br>', at = x => `${way(x)}へ $${Math.abs(x)}$ km の所`, tm = tt(when(b)); return {
      b0: [`${man(a)}が、いま O にいる。`, `時間が $0$ は、いまのこと。いまの位置は $0$。${LAW(v)}`],
      a0: [`${man(a)}が、いま O にいる。`, `止まっているので、${tm}も O にい${b < 0 ? 'た' : 'る'}。位置は $0$。${LAW(v)}`],
      plus: [`${rule}${man(a)}が、いま O にいる。`, `${tm}は、${at(d)}にいる。位置は ${T(d)}。`, `式でも、${sum(a, n)}。図の位置と合う。${LAW(v)}`],
      pn: [`${rule}${man(a)}が、いま O にいる。`, `${tm}は、${at(d)}にいた。位置は ${T(d)}。`, `式でも、かける順を変えると ${mul(b, a, d)}。図の位置と合う。${LAW(v)}`],
      nn: [`${rule}${man(-a, false)}は、$${n}$ 時間後、${at(d)}にいる。`, `同じ人は、${tm}には、${at(-d)}にいた。位置は ${T(-d)}。`, `${mul(-a, b)} は、かける順を変えて ${T(-d)}。図と合う。<br>時間が負の数でも、速さ×時間 で位置が出る。`, `こんどは、${man(a)}。いま O にいるなら、${tm}は、どこにいたか。`, `${at(d)}（${T(d)}）から、西へ $${n}$ 時間歩いて、いま O に着いた。${LAW(v)}`]
    }[K]; },
    draw(g, v, st) {
      const { a, b, A, n, d, K } = v, fs = g.fs, tiny = g.mute, k = Math.max(n, 1), y0 = tiny ? 8 : 8 + 2 * fs, y1 = g.h - 8 - (tiny ? 0 : 3.5 * fs), rh = Math.min((y1 - y0) / (2 * k + 1), 3.4 * fs), Y = t => (y0 + y1) / 2 + (t + .34) * rh, L = tiny ? 14 : 7 * fs, R = g.w - (tiny ? 14 : 8 + 3 * fs), O = (L + R) / 2, kx = (R - L) / 2 / (Math.max(A * k, 4) * 1.08), X = x => O + x * kx, H = Math.min(.66 * rh, 1.9 * fs);
      const S = M.trip(a, b, st), { w, now, lo, hi } = S, sg = Math.sign(w), nn = K === 'nn', rest = Math.abs(now - Math.round(now)) < .02, row = Math.round(now), op = nn && st > 2 && st < 3 ? P(st, 3, 0, .5) : 1, ask = nn && st > 2.7 && st <= 3, seen = t => t >= lo - .02 && t <= hi + .02, up = .36 * rh;
      const edge = (t, o) => box(g, 4, Y(t) - .84 * rh, g.w - 8, rh * .98, o); edge(now, { fill: '#fdeeb5', fop: .65, color: '#dfb13a', w: 1.4 }); if (ask) edge(b, { color: '#dfb13a', w: 1.8, dash: true });
      line(g, O, Y(-k) - .75 * rh, O, Y(k) + .1 * rh, { color: '#b6c1d0', w: 1.6 });
      for (let t = -k; t <= k; t++) { const on = seen(t) || (ask && t === b), c = on ? '#9aa8bc' : '#e2e8f0'; line(g, L, Y(t), R, Y(t), { color: c, w: 1.8 }); if (on) for (let x = Math.ceil((L - O) / kx); x <= (R - O) / kx; x++) if (x) line(g, X(x), Y(t) - 3 * g.u, X(x), Y(t) + 3 * g.u, { color: c, w: 1.6 }); }
      // 1時間ごとに進む矢印と、次の行へおろす線
      for (let t = -k; t < k; t++) { const p = Math.max(t, lo), q = Math.min(t + 1, hi); if (q - p < 1e-6 || !w) continue; const yy = Y(p) - up, l = Math.abs(q - p) * Math.abs(w) * kx; if (l > 7) g.arrow([g.ux(X(w * p)), g.uy(yy)], [g.ux(X(w * q)), g.uy(yy)], { color: pale(CA, op), w: 3.4, head: Math.min(4.4, l / 5) }); if (t === Math.round(lo) && rest && rh > 2.3 * fs) put(g, X(w * (p + .5)) + sg * .25 * fs, yy - .7 * fs, N(w), { bold: true, size: .95, color: pale(CA, op) }); if (Y(q) - 3 * g.u > yy + 4) line(g, X(w * q), yy + 3 * g.u, X(w * q), Y(q), { color: pale(CA, .6 * op), w: 1.8, dash: true }); }
      if (Math.abs(w * now) > .02) line(g, O, Y(now), X(w * now), Y(now), { color: CX, w: 5.5 });
      for (let t = -k; t <= k; t++) if (seen(t) && Math.abs(t - now) > .02) person(g, X(w * t), Y(t), H, sg, w * t, '#a9b6c8');
      person(g, X(w * now), Y(now), H, sg, w * now, pale(INK, op)); dot(g, X(w * now), Y(now), { color: CX, r: 4.6 });
      // 見出しと、行ごとの文字
      const h = (x, t, o) => put(g, x, Math.max(Y(-k) - 1.0 * rh - .55 * fs, 8 + .6 * fs), t, { size: .88, color: '#64748b', ...o }); h(8 + 2.6 * fs, '時間', { color: CB, bold: true }); h(L, '西（負）', { anchor: 'l' }); h(R, '東（正）', { anchor: 'r' }); h(O, 'O', { color: INK, size: 1, bold: true }); h(g.w - 9, '位置', { anchor: 'r', color: CX, bold: true });
      for (let t = -k; t <= k; t++) { const on = rest && t === row, ok = seen(t) || (ask && t === b), yy = Y(t) - .34 * rh; put(g, 8, yy, when(t), { anchor: 'l', size: .84, color: on ? INK : ok ? '#64748b' : '#b6c1d0', bold: on }); put(g, L - .55 * fs, yy, N(t), { anchor: 'r', size: 1.05, bold: true, color: ok ? CB : pale(CB, .35) });
        if (seen(t)) put(g, g.w - 9, yy, N(w * t), { anchor: 'r', size: 1.1, bold: true, color: CX }); else if (ask && t === b) put(g, g.w - 9 - .4 * fs, yy, '？', { size: 1.1, bold: true, color: CX }); }
      if (rest) formula(g, v, st, ['速さ', '時間', '位置'], w);
    }
  },
  /* ③ 水そう：ふえる水そうで確かめてから、へる水そうへ。時間を横に、水面の高さを縦に見る */
  water: {
    name: '水そう', ms: (n, v) => (v.K === 'nn' ? n === 3 : n === 1) ? 900 + 900 * v.n : 1500,
    steps: v => { const { a, b, A, n, d, K } = v, tank = w => w ? `$1$ 分に $${Math.abs(w)}$ cm ずつ水が${w > 0 ? 'ふえる' : 'へる'}水そう（変化 ${T(w)}）` : '水がふえも、へりもしない水そう（変化 $0$）', at = x => `いまより $${Math.abs(x)}$ cm ${x > 0 ? '高い' : '低い'}`, tm = tt(mins(b)); return {
      b0: [`${tank(a)}。いまの水面の高さを $0$ とする。`, `時間が $0$ は、いまのこと。いまの高さは $0$。${LAW(v)}`],
      a0: [`${tank(a)}。いまの水面の高さを $0$ とする。`, `${tm}も、水面はいまと同じ。高さは $0$。${LAW(v)}`],
      plus: [`${tank(a)}。いまの水面の高さを $0$ とする。`, `${tm}の水面は、${at(d)}。高さは ${T(d)}。`, `式でも、${sum(a, n)}。図の高さと合う。${LAW(v)}`],
      pn: [`${tank(a)}。いまの水面の高さを $0$ とする。`, `${tm}の水面は、${at(d)}。高さは ${T(d)}。`, `式でも、かける順を変えると ${mul(b, a, d)}。図の高さと合う。${LAW(v)}`],
      nn: [`${tank(-a)}。いまの水面を $0$ とすると、${tm}は $${d}$ cm 低い。`, `${mul(-a, b)} は、かける順を変えて ${T(-d)}。図と合う。<br>時間が負の数でも、変化×時間 で高さが出る。`, `こんどは、${tank(a)}。${tm}の水面は、どこにあったか。`, `水がへって、いまの高さになった。だから、${tm}は、${at(d)}。${LAW(v)}`]
    }[K]; },
    draw(g, v, st) {
      const { a, b, A, n, d, K } = v, fs = g.fs, k = n, nn = K === 'nn', pre = b < 0, late = nn && st > 1, w = nn && !late ? -a : a, x0 = 8 + 2.6 * fs, pitch = Math.min((g.w - 8 - x0) / (k + 1), 8.5 * fs), L = (g.w + x0 - 8 - pitch * (k + 1)) / 2, thin = pitch < 5 * fs, tw = Math.min((thin ? .46 : .5) * pitch, 3.6 * fs), yT = 8 + .3 * fs, yB = g.h - 8 - 6.1 * fs, ym = (yT + yB) / 2, ky = (yB - yT - 3.2 * fs) / 2 / Math.max(A * k, 4);
      const X = t => L + pitch * (.5 + (pre ? k + t : t)), Y = h => ym - h * ky, op = late && st < 2 ? P(st, 2, .1, .6) : 1, i0 = nn ? 3 : 1, prog = nn && !late ? k : b ? Math.abs(M.walk(0, b, MA.clamp(st - i0 + 1, 0, 1))) : 0, s = pre ? -1 : 1, ask = nn && st > 1.7 && st <= 2;
      line(g, x0 - .5 * fs, Y(0), g.w - 8, Y(0), { color: '#9aa8bc', w: 1.8, dash: true }); put(g, x0 - 1.1 * fs, Y(0), '0', { bold: true, size: 1.05 }); put(g, 8, yT + 1.1 * fs, '高い', { anchor: 'l', size: .85, color: '#64748b' }); put(g, 8, yB - .9 * fs, '低い', { anchor: 'l', size: .85, color: '#64748b' });
      for (let i = 0; i <= k; i++) {
        const t = s * i, x = X(t), on = i <= prog + 1e-9, part = MA.clamp(prog - i + 1, 0, 1), vis = i === 0 || part > 0, h = w * (on ? t : s * (i - 1 + part)), goal = b !== 0 && i === k, lab = (y, t, o) => put(g, x, y, t, { bold: true, ...o });
        if (vis) { box(g, x - tw / 2, Y(h), tw, yB - Y(h), { color: 'none', fill: pale('#7cc0ee', .62 * op), fop: 1 }); line(g, x - tw / 2, Y(h), x + tw / 2, Y(h), { color: pale('#2b7fc0', op), w: 3 }); }
        g.poly([[x - tw / 2, yT], [x - tw / 2, yB], [x + tw / 2, yB], [x + tw / 2, yT]].map(([p, q]) => [g.ux(p), g.uy(q)]), { close: false, color: vis ? '#64748b' : '#cbd5e1', w: 2.6 });
        if (goal && vis && Math.abs(h) * ky > 3) { line(g, x, Y(0), x, Y(h), { color: CX, w: 5.5 }); }
        if (on && (goal || !b && st > .5)) lab(Y(h) + (h > 0 || !h ? -1 : 1) * 1.0 * fs, N(h), { size: 1.2, color: CX }); else if (ask && goal) lab(Y(0) - 1.2 * fs, '？', { size: 1.3, color: CX });
        lab(yB + .95 * fs, N(t), { size: 1.05, color: vis || ask && goal ? CB : pale(CB, .35) }); lab(yB + 2.1 * fs, mins(t), { size: .84, bold: goal, color: vis || ask && goal ? INK : '#b6c1d0' });
        // となりの水そうとの、1分ごとの変化（左から右へ、時間の順）
        if (i && on && w) { const p = Math.min(t, t - s), q = p + 1, ax = X(p) + tw / 2 + (pitch - tw) * (thin ? .24 : .36); line(g, X(p) + tw / 2, Y(w * p), ax, Y(w * p), { color: pale(CA, .6 * op), w: 1.6, dash: true }); line(g, ax, Y(w * q), X(q) - tw / 2, Y(w * q), { color: pale(CA, .6 * op), w: 1.6, dash: true }); bar(g, [ax, Y(w * p)], [ax, Y(w * q)], 1, CA, op); put(g, ax + (thin ? 1 : 1.05) * fs, Y(w * (p + .5)), N(w), { bold: true, size: thin ? .85 : .95, color: pale(CA, op) }); }
      }
      formula(g, v, nn ? st < .05 ? 1 : st <= 1 ? 2 : st < 2.95 ? 3 : 4 : st, ['変化', '時間', '高さ'], w);
    }
  },
  /* ④ カード：負の数の回数は、取りのぞく回数。0 の組を入れた場から取りのぞく */
  card: {
    name: 'カード', ms: (n, v) => v.K === 'nn' && n === 3 ? 1400 + 900 * v.n : n === 1 && v.b < 0 ? 1600 : 800 + 800 * v.n,
    steps: v => { const { a, b, A, n, d, K } = v, c = s => `$${s > 0 ? '+1' : '-1'}$`, each = `$${A}$ 枚ずつ $${n}$ 回`, sg = Math.sign(a), pair = `$+1$ と $-1$ の組は、合わせて $0$。$${A * n}$ 組入れても、場は $0$ のまま。`; return {
      b0: [`${mul(a || 0, 1)} は、${a ? `${c(sg)} のカードを $${A}$ 枚` : 'カードを $0$ 枚'}、$1$ 回入れること。`, `$0$ をかけるのは、$1$ 回も入れないこと。場は $0$。${LAW(v)}`],
      a0: b > 0 ? ['$0$ は、$1$ 回に入れるカードが $0$ 枚ということ。', `$${n}$ 回くり返しても、カードは $0$ 枚。${LAW(v)}`] : ['$0$ は、$1$ 回に動かすカードが $0$ 枚ということ。', `$0$ 枚では、入れても取りのぞいても、場は $0$ のまま。${LAW(v)}`],
      plus: [`${mul(a, b)} は、${c(sg)} のカードを ${each}入れること。`, `${c(sg)} が $${A * n}$ 枚になる。${LAW(v)}`],
      pn: [`$+1$ のカードを ${each}入れると、${T(-d)}。<br>式は ${mul(a, n, -d)}`, pair, `取りのぞく回数は、負の数で表す。$+1$ を ${each}取りのぞくと、$-1$ が $${A * n}$ 枚残る。`, `かける順を変えた ${mul(b, a, d)} とも合う。${LAW(v)}`],
      nn: [`$-1$ のカードを ${each}入れると、${T(-d)}。<br>式は ${mul(a, n, -d)}`, pair, `取りのぞく回数は、負の数で表す。$+1$ を ${each}取りのぞくと ${T(-d)}。${mul(-a, b)} の答えと合う。`, `$-1$ を ${each}取りのぞくと、$+1$ が $${A * n}$ 枚残る。${LAW(v)}`]
    }[K]; },
    draw(g, v, st) {
      const { a, b, A, n, d, K } = v, fs = g.fs, U = Math.min(fs, g.h / 23.8), sg = Math.sign(a) || 1, nn = K === 'nn', cols = Math.max(n, 1), rows = Math.max(A, 1), q = Math.min(1.35, 4 / rows, 22 / (4.7 * cols)), W = 1.7 * U * q, H = 1.5 * U * q, gp = .22 * U * q, col = Math.max(4.7 * U * q, 3.6 * U), rp = 1.72 * U * q, CX0 = i => g.w / 2 + (i - (cols - 1) / 2) * col, boxH = 7.1 * U, yA = 3.9 * U, yB = 14.5 * U;
      const fw = Math.max(cols * col + .9 * U, 9 * U), R = (y0, j) => y0 + boxH / 2 + (j - (rows - 1) / 2) * rp, text = (x, y, t, o) => put(g, x, y, t, { ...o, size: (o.size || 1) * U / fs });
      const card = (x, y, k, op = 1) => { const c = k > 0 ? PLUS : MINUS; if (op <= .02) return; box(g, x - W / 2, y - H / 2, W, H, { color: pale(c, op), w: 2, fill: pale(c, .14 * op), fop: 1 }); if (op > .4) text(x, y, k > 0 ? '+1' : '-1', { bold: true, size: .95 * q, color: pale(c, op) }); }, hole = (x, y) => box(g, x - W / 2, y - H / 2, W, H, { color: '#dbe2ea', w: 1.4, dash: true });
      const px = (i, k) => CX0(i) + (k > 0 ? -1 : 1) * (W + gp) / 2, cells = f => { for (let i = 0; i < n; i++) for (let j = 0; j < A; j++) f(i, j); }, turnOf = (i, u) => { const x = MA.clamp(u * n - i, 0, 1); return x * x * (3 - 2 * x); };
      const frame = (y, t, c) => { box(g, g.w / 2 - fw / 2, y, fw, boxH, { color: c, w: 1.8, fill: '#f8fafc', fop: 1 }); text(g.w / 2 - fw / 2, y - .8 * U, t, { anchor: 'l', size: .88, color: '#64748b' }); }, total = (t, c = CX) => text(g.w / 2, yA + boxH + 1.15 * U, `合わせて ${N(t)}`, { bold: true, size: 1.15, color: c });
      const times = o => { for (let i = 0; i < n; i++) text(CX0(i), yB + boxH + .9 * U, `${i + 1}回目`, { size: .88, color: CB, bold: true, ...o }); };
      const y1 = 8 + .9 * U, say = k => eq(g, y1, k, 1.15 * U / fs), neg = b < 0 && a, half = (x, k) => neg ? px(x, k) : CX0(x);
      frame(yA, '場', SOFT); const inn = P(st, 1, .1, .9), tray = t => frame(yB, t, '#e2b6cb');
      if (!b) { frame(yB, '入れるカード', SOFT); const u = P(st, 1, .1, .7); for (let j = 0; j < A; j++) card(CX0(0), mix(R(yA, j), R(yB, j), u), sg); if (u === 0) { total(a, INK); return say([a_(a), TX, b_(1), EQ, [N(a), INK]]); } if (u === 1) total(0); return say([a_(a), TX, b_(0), ...(u === 1 ? [EQ, x_(0)] : [])]); }
      if (!neg) { frame(yB, a || b > 0 ? '入れるカード' : '取りのぞいたカード', SOFT); times(); const u = MA.clamp((st - .05) / .9, 0, 1); cells((i, j) => { const m = turnOf(i, u); if (m) hole(CX0(i), R(yB, j)); card(CX0(i), mix(R(yB, j), R(yA, j), m), sg); }); if (!a) for (let i = 0; i < n; i++) text(CX0(i), yB + boxH / 2, '0枚', { size: 1, color: SOFT, bold: true }); if (u === 1) total(d); return say([a_(a), TX, b_(b), ...(u === 1 ? [EQ, x_(d)] : [])]); }
      if (st <= 1 && P(st, 1, 0, .3) < 1) { const op = 1 - P(st, 1, 0, .3); cells((i, j) => card(CX0(i), R(yA, j), sg, op)); frame(yB, '入れるカード', SOFT); cells((i, j) => hole(CX0(i), R(yB, j))); times(); if (op === 1) { total(-d, INK); say([a_(a), TX, b_(n), EQ, [N(-d), INK]]); } return; }
      const come = P(st, 1, .3, .95), back = P(st, 3, 0, .25), first = st <= 2 || !nn, out = first ? MA.clamp((st - 1.05) / .85, 0, 1) : st < 3 ? MA.clamp((st - 2.3) / .65, 0, 1) : 1, take = nn && back < 1 || !nn ? 1 : -1, u = nn && st > 2 && back < 1 ? 1 : out;
      tray('取りのぞいたカード'); if (st > 1) times({ color: pale(CB, P(st, 2, 0, .1)) });
      cells((i, j) => { const e = come >= 1 ? 1 : MA.clamp(come * 1.5 - (i * A + j) / (A * n), 0, .5) * 2, o = (1 - e) * 1.2 * U; for (const k of [1, -1]) { const x = px(i, k), m = k === take ? (nn && st > 2 && back < 1 ? 1 - back : turnOf(i, u)) : 0; if (m) hole(x, R(yA, j)); card(x, mix(R(yA, j), R(yB, j), m) - o, k, e); } });
      const left = take > 0 ? -A * n : A * n, done = u === 1 && (back === 0 || back === 1);
      if (come === 1 && st <= 1) { total(0, INK); say([['(+1)', PLUS], PL, ['(-1)', MINUS], EQ, ['0']]); } else if (st > 1) { if (done) total(left, nn && take > 0 ? INK : CX);
        const p = take > 0 ? A : -A; say(done ? take > 0 ? nn || st > 2 ? [a_(p), TX, b_(b), EQ, b_(b), TX, a_(p), EQ, [N(left), nn ? INK : CX]] : [a_(p), TX, b_(b)] : [a_(p), TX, b_(b), EQ, x_(left)] : [a_(p), TX, b_(b)]); }
    }
  },
  /* ⑤ 反対向き：負の数をかけると、つないだ矢印が 0 の反対側へ回る */
  turn: {
    name: '反対向き', ms: (n, v) => (v.K === 'nn' ? n === 2 || n === 4 : n === 2) ? 2400 : 900 + 450 * Math.max(v.n, n === 1 ? v.A : 1),
    steps: v => { const { a, b, A, n, d, K } = v, link = (p, k) => k > 1 ? `${T(p)} の矢印を $${k}$ 本つなぐ` : `${T(p)} の矢印を $1$ 本かく`, half = [`$0$ から、${link(A, n)}と ${T(A * n)}。<br>式は ${mul(A, n, A * n)}`, `${mul(A, b)} は、かける順を変えて ${mul(b, A)}。${link(b, A)}と ${T(-A * n)}。`], flip = `${T(A * n)} の矢印を、反対向きにしたのと同じ。`, rule = `$${X}${B(b)}$ は、$${n}$ 本${n > 1 ? 'つないで' : 'かいて'}<b>反対向き</b>にすること。`; return {
      b0: [`${mul(a, 1)} は、${a ? `$0$ から、${link(a, 1)}こと。` : '長さのない矢印。$0$ から動かない。'}`, `$0$ をかけるのは、矢印を $1$ 本もかかないこと。$0$ のまま。${LAW(v)}`],
      a0: ['$0$ は、長さのない矢印。$0$ から動かない。', `何本つないでも${b < 0 ? '、反対向きにしても' : ''}、$0$ のまま。${LAW(v)}`],
      plus: [`${mul(a, b)} は、$0$ から、${link(a, n)}こと。`, `${T(d)} に着く。${LAW(v)}`],
      pn: [...half, `${flip}${rule}${LAW(v)}`],
      nn: [...half, `${flip}<br>だから、${rule}`, `${mul(a, b)} も、まず、${link(a, n)}。${T(-d)} に着く。`, `それを反対向きにすると、${T(d)} に着く。${LAW(v)}`]
    }[K]; },
    draw(g, v, st) {
      const { a, b, A, n, d, K } = v, fs = g.fs, R = Math.max(A * n, 3), neg = b < 0 && a, yl = neg ? g.h - 8 - 4.6 * fs : g.h * .58, yr = yl - 1.9 * fs, yb = yl + 2.55 * fs, k = Math.min((g.w / 2 - 12) / (R + 1), neg ? (yr - 16 - 4 * fs) / R : 14 * fs / R), O = g.w / 2, xt = x => O + x * k, t1 = top(g);
      if (!neg) { const u = !b ? 1 - P(st, 1, .1, .6) : n > 1 ? mix(1 / n, 1, P(st, 1, .1, .85)) : 1, done = st > .85, e = b ? d : 0; axis(g, yl, k, done && e ? { [e]: CX } : !b && a && u === 1 ? { [a]: INK } : {}); if (a) chain(g, O, yr, k, a, Math.max(n, 1), CA, b ? { u, tag: 1 } : { op: u, tag: u === 1 ? 1 : 0 }); if (done && e) tie(g, xt(e), yr + 5 * g.u, yl - 8 * g.u); if (done && a * b === 0 || !a) dot(g, O, yr, { color: CA, r: a ? .1 : 6 });
        return eq(g, t1, !b && u === 1 ? [a_(a), TX, b_(1), EQ, [N(a), INK]] : [a_(a), TX, b_(b), ...(done ? [EQ, x_(d)] : [])]); }
      const nn = K === 'nn', late = st > 2 && nn, s = late ? a : A, e = s * n, go = late ? P(st, 3, .25, .95) : 1, low = late ? 0 : P(st, 1, .1, .9), t = P(st, late ? 4 : 2, .1, .9), end = t === 1, hit = low === 1 || end || late && go === 1, col = nn && !late ? INK : CX;
      axis(g, yl, k, { ...(go === 1 && (!late || t === 0) ? { [e]: INK } : {}), ...(!late && low === 1 || end ? { [-e]: col } : {}) });
      if (t > 0) chain(g, O, yr, k, s, n, CA, { op: .2 }); chain(g, O, yr, k, s, n, t > .5 && (late || !nn) ? CX : CA, { turn: t, u: go, tag: t === 0 ? 1 : 0 });
      if (t > 0) { const z = Math.PI * (s > 0 ? t : 1 - t), r = A * n * k, o = { from: s > 0 ? 0 : z, to: s > 0 ? z : Math.PI, n: 60 }; g.param(i => [g.ux(O + r * Math.cos(i)), g.uy(yr - r * Math.sin(i))], { ...o, color: SOFT, w: 2, dash: true }); if (end) put(g, O, yr - r - .9 * fs, '反対向き', { bold: true, size: 1, color: '#64748b' }); }
      if (!late) { chain(g, O, yb, k, b, A, CB, { u: low, tag: -1 }); if (low === 1) tie(g, xt(-e), yl + 1.75 * fs, yb - 5 * g.u); }
      if (go === 1 && t === 0) tie(g, xt(e), yr + 5 * g.u, yl - 8 * g.u); if (end) tie(g, xt(-e), yr + 5 * g.u, yl - 8 * g.u);
      eq(g, t1, late ? t > 0 || st > 3 ? [a_(a), TX, b_(b), ...(end ? [EQ, x_(d)] : [])] : go === 1 ? [a_(a), TX, b_(n), EQ, [N(-d), INK]] : [a_(a), TX, b_(n)] : low === 0 ? [a_(A), TX, b_(n), EQ, [N(e), INK]] : [a_(A), TX, b_(b), EQ, b_(b), TX, a_(A), ...(hit ? [EQ, [N(-e), col]] : [])]);
    }
  },
  /* ⑥ 0から：分けてかけると、2つの積の和が 0 になる */
  zero: {
    name: '0から', ms: (n, v) => v.b >= 0 ? WAYS.turn.ms(n, v) : n === 2 ? 2400 : 1700,
    steps: v => { const { a, b, A, n, d } = v; return b >= 0 ? WAYS.turn.steps(v) : [
      '$3\\times(2+4)$ は、$3\\times2$ と $3\\times4$ に分けて計算しても、答えは同じ。',
      `$${B(a)}${X}\\{${B(n)}+${B(b)}\\}$ は、$\\{\\ \\}$ の中が $0$ なので、答えは $0$。`,
      '分けてかけるきまりが、負の数でも成り立つようにする。すると、$2$ つの積の和は $0$ になる。',
      `${mul(a, n)} は、知っている。${a ? sum(a, n) : `$0$ を $${n}$ 回たして $0$`}。`,
      `${a ? `${T(-d)} にたして $0$ になる数は、${T(d)}。` : '$0$ にたして $0$ になる数は、$0$。'}${LAW(v)}`
    ]; },
    draw(g, v, st) {
      const { a, b, A, n, d } = v, fs = g.fs, O = g.w / 2, y1 = 8 + 1.5 * fs; if (b >= 0) return WAYS.turn.draw(g, v, st);
      const fade = 1 - P(st, 1, 0, .25), CO = C.gold; // 小学校の例。●を 2 列と 4 列に分けて数える
      if (fade > 0) { const s = Math.min(2.7 * fs, (g.h - 9 * fs) / 3.4), r = .3 * s, gap = .9 * s, x = i => O + (i - 2.5) * s + (i < 2 ? -gap / 2 : gap / 2), y = j => g.h * .5 + (j - 1) * s, c = i => pale(i < 2 ? CB : CO, fade); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) g.b.push(`<circle cx="${MA.round(x(i), 1)}" cy="${MA.round(y(j), 1)}" r="${MA.round(r, 1)}" fill="${c(i)}"/>`);
        if (fade === 1) { eq(g, y1, [['3', CA], TX, ['('], ['2', CB], PL, ['4', CO], [')'], EQ, ['3', CA], TX, ['2', CB], PL, ['3', CA], TX, ['4', CO]]); const br = (i, j, t, t2, color) => { const p = x(i) - r, q = x(j) + r, yy = y(0) - r - .5 * fs; line(g, p, yy, q, yy, { color, w: 2.2 }); put(g, (p + q) / 2, yy - .85 * fs, t, { bold: true, size: 1.1, color }); put(g, (p + q) / 2, y(2) + r + 1.2 * fs, t2, { bold: true, size: 1.1, color }); }; br(0, 1, '2', '3×2', CB); br(2, 5, '4', '3×4', CO); const lx = x(0) - r - .6 * fs; line(g, lx, y(0) - r, lx, y(2) + r, { color: CA, w: 2.2 }); put(g, lx - .7 * fs, y(1), '3', { bold: true, size: 1.1, color: CA }); } return; }
      const i1 = P(st, 1, .5, .6) === 1, i2 = P(st, 1, .8, .9) === 1, mv = P(st, 2, .05, .4), m2 = P(st, 2, .45, .8), z = P(st, 2, .8, .9) === 1, s3 = P(st, 3, .15, .9), s4 = P(st, 4, .1, .8), y2 = y1 + 5 * fs, hide = (k, on) => on ? k : [k[0], null];
      const E = eq(g, y1, [a_(a), TX, ['{'], b_(n), PL, b_(b), ['}'], hide(EQ, i2), i2 ? ['0', INK] : ['0', null]], 1.4);
      const under = (p, q, y, t, color, on = true) => { const l = p.x - p.w / 2, r = q.x + q.w / 2; line(g, l, y + 1 * fs, r, y + 1 * fs, { color, w: 2.2 }); if (on) put(g, (l + r) / 2, y + 2 * fs, t, { bold: true, size: 1.2, color }); }; if (i1) under(E[2], E[6], y1, '0', INK);
      if (mv > 0) { const G = eq(pen(g), y2, [a_(a), TX, b_(n), PL, a_(a), TX, b_(b), EQ, ['0']], 1.4), from = [0, 1, 3, 4, 0, 1, 5]; G.forEach((q, i) => { if (i > 6) { if (z) put(g, q.x, y2, q.t, { size: q.f / fs, bold: true }); return; } const p = E[from[i]], m = i < 3 ? mv : m2; if (m > 0) put(g, mix(p.x, q.x, m), mix(y1, y2, m), q.t, { size: q.f / fs, bold: true, color: q.c || INK }); });
        if (m2 === 1) { under(G[0], G[2], y2, N(-d), s3 === 1 ? INK : SOFT, s3 === 1); under(G[4], G[6], y2, s4 === 1 ? N(d) : '？', CX, s3 === 1); } }
      if (fade === 0) { const R = Math.max(A * n, 3), yl = g.h - 8 - 4.9 * fs, yr = yl - 1.7 * fs, yb = yl + 2.5 * fs, k = Math.min((O - 12) / (R + 1), 14 * fs / R); axis(g, yl, k, s3 === 1 && a ? { [-d]: INK } : {}); chain(g, O, yr, k, a, n, CA, { u: s3, tag: 1 }); if (s3 === 1 && a) tie(g, O - d * k, yr + 5 * g.u, yl - 8 * g.u);
        if (s4 > 0 && a) { const x0 = O - d * k; tie(g, x0, yl + 1.75 * fs, yb); bar(g, [x0, yb], [x0 + d * k * s4, yb], A * n * s4, CX); if (s4 === 1) { put(g, x0 + d * k / 2, yb + 1.1 * fs, N(d), { bold: true, size: 1.15, color: CX }); tie(g, O, yl + 1.75 * fs, yb); } } }
    }
  }
};
/** 場所だけを計算するための、何もかかない図 */
const pen = g => ({ fs: g.fs, w: g.w, ux: v => v, uy: v => v, text() { } });
/** 歩く人・水そうの下の式。ことば w3 を上につける。s は今の速さ（変化） */
function formula(g, v, st, w3, s) {
  const { a, b, A, n, d, K } = v, y = g.h - 8 - .85 * g.fs, h = [a_(s, w3[0]), TX], out = (q, ...r) => eq(g, y, [...h, b_(q, w3[1]), EQ, ...r]), known = q => [N(q), CX, w3[2]];
  if (K === 'nn') return st < .05 ? out(n, known(d)) : st < 1 ? 0 : st < 1.5 ? out(b, x_(null, w3[2])) : st <= 2 ? out(b, b_(b), TX, a_(A), EQ, known(-d)) : st < 3.95 ? st > 2.7 && out(b, x_(null, w3[2])) : out(b, x_(d, w3[2]));
  if (K === 'a0' || K === 'b0') return out(b, x_(st > .9 ? 0 : null, w3[2]));
  if (st < 1.5) return out(b, x_(null, w3[2]));
  return K === 'plus' ? out(b, ...(n > 1 ? [...Array(n).fill(0).flatMap((_, i) => i ? [PL, a_(a)] : [a_(a)]), EQ] : []), x_(d, w3[2])) : out(b, b_(b), TX, a_(a), EQ, x_(d, w3[2]));
}
const STEPS = s => WAYS[s.k].steps(V(s));
const last = s => STEPS(s).length - 1;

const slider = (key, label, init) => ({ key, label, name: label, min: -4, max: 4, step: 1, init, reset: true, marks: [[-4, '−4'], [0, '0'], [4, '+4']], show: N });
MA.define({
  id: 'j1-sign-product', subject: 'J1', unit: '正の数・負の数',
  title: '負の数×負の数が正になるわけ',
  lead: '負の数に負の数をかけると、なぜ正の数になるのかを、数の並び・歩く人・水そう・カードなど、6通りの説明から選んで確かめる。',
  expr: s => { const v = V(s); return `$${B(v.a)}${X}${B(v.b)}$${s.st >= last(s) ? `<wbr>$\{\{\}=${N(v.d)}\}$` : ''}`; },
  vary: 'かけられる数、かける数（$-4$ から $+4$）',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '説明', init: 'seq', options: Object.entries(WAYS).map(([k, w]) => [k, w.name]) },
    { key: 'st', type: 'step', init: 0, ms: (n, s) => WAYS[s.k].ms(n, V(s)), steps: STEPS },
    slider('a', 'かけられる数', -3), slider('b', 'かける数', -2)
  ],
  plots: [{ ratio: .98, view: { x: [0, 100], y: [0, 100], pad: [8, 8, 8, 8] }, draw: (g, s) => WAYS[s.k].draw(g, V(s), s.st) }],
  cases: s => s.st < last(s) ? { groups: [] } : { groups: [{ title: '$2$ つの数の積は', items: [['符号が同じ', '正の数'], ['符号がちがう', '負の数'], ['どちらかが $0$', '$0$']].map(([when, then], i) => ({ when, then, on: M.zone(s.a, s.b) === i })) }] },
  thumb: { k: 'walk', st: 4 },
  points: [
    '<b>符号が同じ $2$ つの数の積は、正の数。</b><br>$(-3)\\times(-2)=+6$　$(+3)\\times(+2)=+6$',
    '<b>符号がちがう $2$ つの数の積は、負の数。</b><br>$(-3)\\times(+2)=-6$　$(+3)\\times(-2)=-6$',
    '$0$ との積は、いつも $0$。',
    '説明のしかたは、いくつもある。どれで考えても、答えは同じ。'
  ],
  exercises: [
    { level: '基本', q: '次の計算をしなさい。<br>(1) $(-6)\\times(-3)$　(2) $(-5)\\times(+4)$<br>(3) $(+7)\\times(-2)$　(4) $(-8)\\times 0$', hint: '先に符号を決める。符号が同じなら正の数、ちがえば負の数。',
      a: '(1) $(-6)\\times(-3)=+18$<br>(2) $(-5)\\times(+4)=-20$<br>(3) $(+7)\\times(-2)=-14$<br>(4) $(-8)\\times 0=0$' },
    { level: '基本', q: '水そうの水面が、$1$ 分に $2$ cm ずつ下がっている。いまの水面の高さを $0$ cm とし、それより高い方と、いまより後の時間を正の数で表す。$4$ 分前の水面の高さを、かけ算の式で求めなさい。', hint: '$1$ 分の変化は $-2$ cm、$4$ 分前は $-4$ 分。',
      a: '$(-2)\\times(-4)=+8$　よって、$+8$ cm。<br>下がり続けているので、$4$ 分前は、いまより $8$ cm 高い。', show: { k: 'water', a: -2, b: -4, st: 3 } },
    { level: '標準', q: 'まっすぐな道を西へ時速 $4$ km で歩く人が、いま地点 O にいる。この人が O から東へ $8$ km の所にいたのは、いつか。東を正の数として、$(-4)\\times\\square=+8$ の $\\square$ にあてはまる数を求めて答えなさい。', hint: '積が正の数なので、$\\square$ は $-4$ と同じ符号。',
      a: '$(-4)\\times(-2)=+8$ なので、$\\square=-2$。<br>よって、$2$ 時間前。', show: { k: 'walk', a: -4, b: -2, st: 4 } },
    { level: '標準', q: '$(-4)\\times(-3)$ を計算して、$-12$ と答えた人がいる。この答えが正しくないわけを、自分の分かりやすい方法で説明しなさい。', hint: '例えば、$(-4)\\times(+1)$、$(-4)\\times 0$、$(-4)\\times(-1)$、… と並べて、答えの変わり方を見る。',
      a: '（例1）かける数が $1$ へると、答えは $4$ ふえる。$(-4)\\times 0=0$ から、かける数が $3$ へるので、答えは $12$ ふえて $+12$。<br>（例2）西へ時速 $4$ km で歩く人は、$3$ 時間前には、東へ $12$ km の所にいたので、$+12$。<br>$-12$ は、$(-4)\\times(+3)$ の答え。' },
    { level: '発展', q: 'まっすぐな道を、兄は西へ時速 $5$ km、弟は東へ時速 $3$ km で歩き続けている。$2$ 人は、いま同じ地点ですれちがった。$2$ 時間前、兄は弟より東と西のどちらへ何 km の所にいたか。東を正の数として、式を書いて答えなさい。', hint: '$2$ 人の $2$ 時間前の位置を、それぞれ求める。兄の位置から弟の位置をひく。',
      a: '兄の位置は $(-5)\\times(-2)=+10$<br>弟の位置は $(+3)\\times(-2)=-6$<br>$(+10)-(-6)=+16$　よって、東へ $16$ km の所。' }
  ]
});
})();
