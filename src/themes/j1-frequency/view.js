(() => {
const { C, num, prog: P, clamp } = MA, M = MA.math['j1-frequency'], { G, NS } = M, F = { fixed: true };
const COL = [C.main, C.min, C.gold], CP = C.max, GREY = '#64748b', INK = C.ink;   // 1班・2班・3班／確率／目盛り
const W = { cap: { it: '表', th: 'このふた', cnt: '表の回数' }, die: { it: '1の目', th: 'このさいころ', cnt: '1の目の回数' } };
const pv = s => num(M.K[s.k].p), ans = (s, N = M.FAR) => num(M.guess(s.k, N)), R = v => MA.round(v, 1);
/** いま投げた回数。段階1・2は10回、3は100回、4からはスライダーの回数。途中は少しずつふえる（けたが1つふえるのに同じ時間） */
const grow = (s, n, a, b) => { const u = P(s.st, n, n === 3 ? .18 : .02, 1); return a * (b / a) ** u; };
const nOf = s => s.st > 5 ? M.MAX : NS[s.n], top = s => s.st <= 2 ? 10 : s.st <= 3 ? grow(s, 3, 10, 100) : s.st <= 4 ? grow(s, 4, 100, nOf(s)) : nOf(s);
const now = s => Math.floor(top(s) + 1e-6);
const count = s => s.st > 5.2;   // 最後の段階は、縦軸を「出た回数」にかえる

/* ---------- 枠：左に目盛り、下に結果の絵と軸の名前 ---------- */
const fsOf = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), ROW = 1.72;
const view = (s, w, h) => {
  const f = fsOf(w, h), L = 3.5 * f, Rt = 2.75 * f, T = 2.5 * f, B = (3.1 + (ROW * G + .1) * (1 - P(s.st, 3, 0, .2))) * f, X = count(s) ? M.FAR : top(s), Y = count(s) ? M.guess(s.k, M.FAR) * 1.12 : 1, kx = (w - L - Rt) / X, ky = (h - T - B) / Y;
  return { x: [-L / kx, X + Rt / kx], y: [-B / ky, Y + T / ky], pad: [0, 0, 0, 0] };
};
const px = (g, x, y, t, o) => g.text(g.ux(x), g.uy(y), t, { ...F, ...o });

/* ---------- 投げるもの ---------- */
/** 1つの結果の絵（r は半分の大きさ px）。出たら色でぬりつぶす */
const chip = (k, v, x, y, r, c) => {
  if (r < 1) return ''; const sw = R(Math.max(1.5, r * .17));
  if (k === 'cap') return v ? `<circle cx="${R(x)}" cy="${R(y)}" r="${R(r)}" fill="${c}"/>` : `<circle cx="${R(x)}" cy="${R(y)}" r="${R(r - sw / 2)}" fill="#fff" stroke="${c}" stroke-width="${sw}"/><circle cx="${R(x)}" cy="${R(y)}" r="${R(r * .55)}" fill="none" stroke="${c}" stroke-width="${R(sw * .6)}"/>`;
  const q = .5, D = { 1: [[0, 0]], 2: [[-q, -q], [q, q]], 3: [[-q, -q], [0, 0], [q, q]], 4: [[-q, -q], [q, q], [-q, q], [q, -q]], 5: [[-q, -q], [q, q], [-q, q], [q, -q], [0, 0]], 6: [[-q, -q], [q, q], [-q, q], [q, -q], [-q, 0], [q, 0]] }[v], on = v === 1, a = r * .93;
  return `<rect x="${R(x - a)}" y="${R(y - a)}" width="${R(2 * a)}" height="${R(2 * a)}" rx="${R(a * .28)}" fill="${on ? c : '#fff'}" stroke="${c}" stroke-width="${R(sw * .8)}"/>` + D.map(d => `<circle cx="${R(x + d[0] * a)}" cy="${R(y + d[1] * a)}" r="${R(a * (on ? .3 : .17))}" fill="${on ? '#fff' : c}"/>`).join('');
};
/** ふたの見取図。up：表（平らな面が上）、そうでなければ裏（ふちが上で、中がへこむ） */
const capArt = (x, y, r, up) => {
  const b = r * .42, H = r * .42, N = 44, rim = (k, t) => `${R(x + r * k * Math.cos(t))} ${R(y + b * k * Math.sin(t))}`, y1 = y + H; let o = '';
  const side = `M${R(x - r)} ${R(y)}L${R(x - r * 1.04)} ${R(y1)}A${R(r * 1.04)} ${R(b * 1.04)} 0 0 0 ${R(x + r * 1.04)} ${R(y1)}L${R(x + r)} ${R(y)}Z`;
  o += `<path d="${side}" fill="#94a3b8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  for (let i = 1; i < N / 2; i++) { const t = Math.PI * i / (N / 2); o += `<path d="M${rim(1, t)}L${R(x + r * 1.04 * Math.cos(t))} ${R(y1 + b * 1.04 * Math.sin(t))}" stroke="#475569" stroke-width="1.3"/>`; }
  o += `<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(r)}" ry="${R(b)}" fill="${up ? '#475569' : '#e2e8f0'}" stroke="${INK}" stroke-width="2"/>`;
  return o + (up ? `<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(r * .84)}" ry="${R(b * .84)}" fill="none" stroke="#94a3b8" stroke-width="1.6"/>`
    : `<clipPath id="in${R(x)}"><ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(r * .86)}" ry="${R(b * .86)}"/></clipPath><ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(r * .86)}" ry="${R(b * .86)}" fill="#94a3b8" stroke="${INK}" stroke-width="1.6"/><ellipse clip-path="url(#in${R(x)})" cx="${R(x)}" cy="${R(y + H * .62)}" rx="${R(r * .84)}" ry="${R(b * .84)}" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`);
};
/** さいころの見取図：上が1、手前が2、右が3 */
const dieArt = (x, y, r) => {
  const cam = MA.cam(.62, .5), q = (a, b, c) => { const p = cam([a, b, c]); return [x + p[0] * r, y - p[1] * r]; }, poly = (ps, fill) => `<path d="M${ps.map(p => p.map(R).join(' ')).join('L')}Z" fill="${fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const faces = [[(u, v) => q(u, v, 1), [[0, 0]], .3, '#fff'], [(u, v) => q(u, -1, v), [[-.45, .45], [.45, -.45]], .17, '#e2e8f0'], [(u, v) => q(1, u, v), [[-.5, -.5], [0, 0], [.5, .5]], .17, '#cbd5e1'], [(u, v) => q(u, 1, v), [[-.45, .45], [.45, -.45]], .17, '#e2e8f0'], [(u, v) => q(-1, u, v), [[-.5, -.5], [0, 0], [.5, .5]], .17, '#cbd5e1']];
  const area = ps => ps.reduce((a, p, i) => { const n = ps[(i + 1) % 4]; return a + p[0] * n[1] - p[1] * n[0]; }, 0), out = [1, -1, 1, 1, -1]; // 見える面だけ：外から見た回る向きで決める
  const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]], see = faces.map((f, i) => [...f, area(sq.map(c => f[0](...c))) * [1, 1, 1, -1, -1][i]]).filter(f => f[4] < 0);
  return see.map(([f, dots, d, fill], i) => poly(sq.map(c => f(...c)), fill) + dots.map(([a, b]) => { let e = ''; for (let t = 0; t < 24; t++) { const p = f(a + d * Math.cos(t * Math.PI / 12), b + d * Math.sin(t * Math.PI / 12)); e += (t ? 'L' : 'M') + p.map(R).join(' '); } return `<path d="${e}Z" fill="${INK}"/>`; }).join('')).join('');
};
const things = (g, s, op) => {
  const f = g.fs, cx = g.w / 2, cy = g.h * .44; let o = '';
  if (s.k === 'cap') { const r = Math.min(g.w * .2, g.h * .27), d = Math.max(r * 1.25, g.w * .24); [[-1, true, '表'], [1, false, '裏']].forEach(([e, up, t]) => { o += capArt(cx + e * d, cy, r, up) + chip('cap', up ? 1 : 0, cx + e * d - 1.1 * f, cy + r * .9 + 1.8 * f, .62 * f, INK); if (op === 1) px(g, cx + e * d + .55 * f, cy + r * .9 + 1.8 * f, t, { bold: true, size: 1.35 }); }); }
  else { const r = Math.min(g.w * .2, g.h * .24), y = cy + 1.3 * r + 2.6 * f; o += dieArt(cx, cy, r); const x0 = cx - 2.1 * f; o += chip('die', 1, x0, y, .66 * f, INK); if (op === 1) px(g, x0 + 1.15 * f, y, '1の目が出た', { anchor: 'l', bold: true, size: 1.1 }); }
  g.b.push(`<g opacity="${op}">${o}</g>`);
};

/* ---------- グラフ ---------- */
/** 班の印（1班：丸、2班：四角、3班：三角）。色が見分けにくくても形で分かる。後の班ほど小さくして、重なっても下の印が見えるようにする */
const mark = (g, i, x, y, r, op = 1) => { const c = COL[i], a = r * .88, b = r * 1.05, o = `fill="${c}" stroke="#fff" stroke-width="${R(1.5 * g.u)}" opacity="${op}"`; g.top.push(i === 0 ? `<circle cx="${R(x)}" cy="${R(y)}" r="${R(r * 1.12)}" ${o}/>` : i === 1 ? `<rect x="${R(x - a)}" y="${R(y - a)}" width="${R(2 * a)}" height="${R(2 * a)}" ${o}/>` : `<path d="M${R(x)} ${R(y - b)}L${R(x + b)} ${R(y + b * .82)}H${R(x - b)}Z" ${o}/>`); };
/** 班 i の折れ線。to は投げた回数（小数は、次の点へ向かう途中）。val(c, n) は縦の値 */
const curve = (g, s, i, to, val, o) => {
  const c = M.run(s.k, s.e, i).c, n = Math.floor(to + 1e-9), ps = [], gap = Math.max(1, Math.floor(.6 / g.kx)); if (n < 1) return null;
  for (let j = 1; j < n; j += gap) ps.push([j, val(c[j], j)]); let e = [n, val(c[n], n)]; ps.push(e);
  if (to > n + 1e-6 && n < M.MAX) { const q = [n + 1, val(c[n + 1], n + 1)], u = to - n; e = [n + u, e[1] + (q[1] - e[1]) * u]; ps.push(e); }
  if (ps.length > 1) g._path(ps, `fill="none" ${g._st({ color: COL[i], w: 2.8, ...o })}`, false, false); return e;
};
/** 班の印を置く所。折れ線の右はしで印が重なるときは、それぞれの折れ線の上を少しずつ左へもどして、全部見えるようにする（u: もどし具合 0〜1） */
const spread = (g, s, tips, val, u, r) => {
  const y = tips.map(([, e]) => g.Y(e[1])).sort((a, b) => a - b), near = tips.length === G && y.some((v, i) => i && v - y[i - 1] < 1.4 * r);
  return tips.map(([i, e]) => { const d = near ? u * (G - 1 - i) * 2.7 * r / g.kx : 0, n = clamp(e[0] - d, 1, M.MAX), a = Math.floor(n), c = M.run(s.k, s.e, i).c, at = j => val(c[j], j); return d > 0 ? [i, g.X(n), g.Y(a < M.MAX ? at(a) + (at(a + 1) - at(a)) * (n - a) : at(a))] : [i, g.X(e[0]), g.Y(e[1])]; });
};
const axes = (g, s, yt, xt, name) => {
  const f = g.fs, x0 = g.X(0), y0 = g.Y(0), x1 = g.w - .35 * f, y1 = 1.75 * f, q = 6.5 * g.u, l = `stroke="${INK}" stroke-width="${R(1.7 * g.u)}"`;
  yt.forEach(([v, , c]) => v > 0 && !c && g.b.push(`<path d="M${R(x0)} ${R(g.Y(v))}H${R(x1)}" stroke="#e2e8f0" stroke-width="1.2"/>`));
  g.b.push(`<path d="M${R(x0)} ${R(y0)}V${R(y1)}M${R(x0)} ${R(y0)}H${R(x1)}" ${l} fill="none"/><path d="M${R(x1 + 3)} ${R(y0)}l${R(-q * 1.5)} ${R(-q * .6)}v${R(q * 1.2)}zM${R(x0)} ${R(y1 - 3)}l${R(-q * .6)} ${R(q * 1.5)}h${R(q * 1.2)}z" fill="${INK}"/>`);
  yt.forEach(([v, t, c]) => px(g, x0 - .4 * f, g.Y(v), t, { anchor: 'r', size: c ? 1.05 : .9, bold: !!c, color: c || GREY }));
  xt.forEach(([v, c]) => { g.b.push(`<path d="M${R(g.X(v))} ${R(y0 - 4 * g.u)}v${R(8 * g.u)}" ${l}/>`); px(g, g.X(v), y0 + .95 * f, num(v), { size: .9, color: c || GREY, bold: !!c }); });
  px(g, .35 * f, .85 * f, name, { anchor: 'l', size: .95 }); px(g, g.w - .35 * f, g.h - .8 * f, '投げた回数（回）', { anchor: 'r', size: .95 });
};
const legend = (g, op) => { if (op < .5) return; const f = g.fs, w = 3.35 * f; for (let i = 0; i < G; i++) { const x = g.w - .4 * f - w * (G - i) + .75 * f; mark(g, i, x, .87 * f, 5.6 * g.u); px(g, x + .65 * f, .85 * f, `${i + 1}班`, { anchor: 'l', size: .95, bold: true, color: COL[i] }); } };

const draw = (g, s) => {
  const { st, k } = s, f = g.fs, N = Math.ceil(st - 1e-6), T = M.K[k], r = 7.2 * g.u;
  if (st < .12) return things(g, s, st > 0 ? R(1 - st / .12) : 1);
  if (count(s)) { // 縦軸は出た回数。確率から、投げていない回数の目安まで
    const n = nOf(s), A = M.guess(k, M.FAR), u = P(st, 6, .25, .55), v = P(st, 6, .58, .85), end = P(st, 6, .86, .95) > .5;
    axes(g, s, end ? [[A, num(A), CP]] : [], [[1000], [2000, end ? CP : 0]], W[k].cnt + '（回）'); legend(g, 1);
    if (end) g.seg([0, A], [M.FAR, A], { color: CP, w: 2, dash: true }).seg([M.FAR, 0], [M.FAR, A], { color: CP, w: 2, dash: true });
    const e = [0, 1, 2].map(i => curve(g, s, i, 1 + (n - 1) * u, c => c, {}));
    if (v > 0) g.seg([0, 0], [M.FAR * v, A * v], { color: CP, w: 3, dash: true });
    spread(g, s, e.map((p, i) => p && [i, p]).filter(Boolean), c => c, v, r).forEach(([i, x, y]) => mark(g, i, x, y, r));
    if (end) { g.pt(M.FAR, A, { color: CP, r: 7.5 }); px(g, g.X(1420) - .35 * f, g.Y(A * .71) - .45 * f, `y=${num(T.p)}x`, { anchor: 'r', bold: true, color: CP, size: 1.1 }); }
    return;
  }
  const op = N === 6 ? R(1 - P(st, 6, 0, .2)) : 1, n = top(s), m = now(s), pOn = N >= 5, X = n, near = v => pOn && Math.abs(v - T.p) < .07;
  const yt = [0, .2, .4, .6, .8, 1].filter(v => !near(v)).map(v => [v, num(v)]); if (pOn && P(st, 5, 0, .5) > .5) yt.push([T.p, num(T.p), CP]); else if (pOn) for (const v of [.2, .4]) if (near(v)) yt.push([v, num(v)]);
  axes(g, s, yt, [5, 10, 50, 100, 500, 1000, 20, 200].filter((v, i) => v <= X + 1e-6 && v / X > .09 && (i < 6 || v === X)).map(v => [v]), W[k].it + 'の相対度数');
  // 段階1・2：1回ごとの結果を、横軸の下に並べる
  const rows = R(1 - P(st, 3, 0, .18)), seen = i => N === 1 ? (i ? 0 : clamp((st - .15) / .8, 0, 1) * 10) : N === 2 ? (i ? clamp((st - 1 - .05) / .88, 0, 1) * 10 : 10) : 10, cw = Math.min(g.kx * .42, .68 * f);
  if (N <= 3 && rows > 0) { let o = ''; for (let i = 0; i < G; i++) { const q = seen(i), y = g.Y(0) + (1.75 + ROW * (i + .5)) * f; if (q <= 0) continue; const v = M.run(k, s.e, i).v; for (let j = 0; j < 10; j++) if (q > j) o += chip(k, v[j], g.X(j + 1), y, cw * clamp((q - j) * 2.5, 0, 1), COL[i]); if (rows > .5) { mark(g, i, .75 * f, y, 5.6 * g.u); px(g, 1.35 * f, y, `${i + 1}班`, { anchor: 'l', size: .95, bold: true, color: COL[i] }); } } g.b.push(`<g opacity="${rows}">${o}</g>`); }
  if (N >= 3) legend(g, N === 3 ? 1 - rows : 1);
  const dots = N <= 2 ? 1 : 1 - P(st, 3, .1, .5), tips = [];
  for (let i = 0; i < G; i++) { const q = N <= 2 ? seen(i) - (seen(i) < 10 ? .5 : 0) : m, e = curve(g, s, i, q, (c, j) => c / j, { op }); if (!e) continue; tips.push([i, e]);
    if (dots > .05 && s.st <= 3) { const c = M.run(k, s.e, i).c; let o = ''; for (let j = 1; j <= Math.min(q, 10); j++) o += `<circle cx="${R(g.X(j))}" cy="${R(g.Y(c[j] / j))}" r="${R(3.9 * g.u)}" fill="${COL[i]}"/>`; g.b.push(`<g opacity="${R(dots)}">${o}</g>`); } }
  if (pOn) { const u = P(st, 5, 0, .7), a = [0, T.p], b = [X * u, T.p]; g.seg(a, b, { color: CP, w: 2.8, dash: true, op }); }
  spread(g, s, tips, (c, j) => c / j, N > 4 ? 1 : P(st, 4, .85, 1), r).forEach(([i, x, y]) => mark(g, i, x, y, r, op));
  // いちばん大きい班と小さい班の差：右はしのたての線の長さ。短いときは、はしの横線をつけない（字のように見えるため）
  if (N > 2 && N < 6 || N === 2 && P(st, 2, .93, 1) > .5) { const a = tips.map(t => t[1][1]), hi = g.Y(Math.max(...a)), lo = g.Y(Math.min(...a)), x = g.X(X) + 1.05 * f, c = .28 * f, big = lo - hi > 1.3 * f; g.b.push(`<path d="M${R(x)} ${R(hi)}V${R(lo)}${big ? `M${R(x - c)} ${R(hi)}h${R(2 * c)}M${R(x - c)} ${R(lo)}h${R(2 * c)}` : ''}" stroke="${INK}" stroke-width="${R((big ? 2.2 : 3.2) * g.u)}" fill="none"/>`); px(g, x + .45 * f, (hi + lo) / 2, '差', { anchor: 'l', size: .95, bold: true }); }
};

MA.define({
  id: 'j1-frequency', subject: 'J1', unit: 'データの活用',
  title: '相対度数と起こりやすさ',
  lead: '投げる回数が少ないと、相対度数は班によってちがう。回数をふやすと、どの班も同じくらいの値に近づく。',
  problem: s => s.k === 'cap' ? '$3$ つの班で、同じびんのふたを投げた。表が出る確率はおよそいくつか。$2000$ 回投げると、表はおよそ何回出ると考えられるか。' : '$3$ つの班で、同じさいころを投げた。$1$ の目が出る確率はおよそいくつか。$2000$ 回投げると、$1$ の目はおよそ何回出ると考えられるか。',
  vary: s => s.st >= 4 && s.st <= 5 ? '1つの班が投げた回数（$10$ 回から $1000$ 回まで）、実験のやり直し' : s.st >= 2 ? '実験のやり直し（同じ回数を、はじめから投げなおす）' : '実験のやり直し（段階3から）、投げた回数（段階5と6）',
  params: [
    { key: 'k', type: 'choice', pick: true, label: '投げるもの', init: 'cap', options: [['cap', 'びんのふた'], ['die', 'さいころ']] },
    { key: 'st', type: 'step', init: 0, ms: n => [0, 4200, 3600, 3400, 3800, 1500, 3600][n], enter: n => n === 4 || n === 6 ? { n: NS.length - 1 } : {},
      steps: s => { const w = W[s.k], it = w.it.replace('1', '$1$'); return [
        s.k === 'cap' ? '表と裏は形がちがう。出やすさも、同じとはかぎらない。' : '$1$ の目は、どのくらい出やすいか。',
        `$1$ 班が $10$ 回投げた。$1$ 回ごとに、相対度数 $\\dfrac{\\text{${it.replace(/\$/g, '')}の回数}}{\\text{投げた回数}}$ の点をとる。`,
        '$2$ 班と $3$ 班も $10$ 回投げた。同じものを投げたのに、相対度数は班によって大きくちがう。',
        'どの班も $100$ 回まで続けた。班の差は、$10$ 回のときより小さい。',
        '$1000$ 回まで続けると、どの班の相対度数も、ほとんど同じ値になる。',
        `回数をふやすと近づく値を、${it}が出る<b>確率</b>とみる。およそ $${pv(s)}$。`,
        `$x$ 回投げると、${it}はおよそ $${pv(s)}x$ 回。$2000$ 回なら<br>$2000\\times${pv(s)}=${ans(s)}$（回）くらい。`]; } },
    { key: 'n', label: '投げた回数', name: '投げた回数', min: 0, max: NS.length - 1, step: 1, init: NS.length - 1, marks: NS.map((v, i) => [i, String(v)]), show: v => `${NS[v]}\\text{ 回}`, when: s => s.st >= 4 && s.st <= 5 },
    { key: 'e', label: '実験のやり直し', name: '実験の番号', min: 1, max: M.EX, step: 1, init: 1, marks: [1, 2, 3, 4, 5, 6], show: v => `${v}\\text{ 回目}`, when: s => s.st >= 2 }
  ],
  plots: [{ ratio: 1, view, draw }],
  table: s => { if (s.st < 2) return null; const n = now(s), w = W[s.k]; return { title: `$${n}$ 回投げたときの相対度数`, head: ['班', w.cnt.replace('1', '$1$'), '相対度数'],
    rows: [0, 1, 2].map(i => { const c = M.run(s.k, s.e, i).c[n]; return [`$${i + 1}$ 班`, `$${c}$ 回`, { calc: 'g' + (i + 1), label: `$\\dfrac{${c}}{${n}}$`, value: `$${num(c / n, 3)}$` }]; }) }; },
  readout: s => s.st < 2 ? [] : [['いちばん大きい班と小さい班の差', `$${num(M.gap(s.k, s.e, now(s)), 3)}$`, INK], ...(s.st >= 5 ? [[`${W[s.k].it.replace('1', '$1$')}が出る確率`, `およそ $${pv(s)}$`, CP]] : [])],
  points: [
    '投げる回数が少ないと、相対度数は実験のたびに大きく変わる。',
    '回数をふやすと、相対度数は<b>一定の値に近づく</b>。この値を<b>確率</b>とみる。',
    '（出る回数の目安）$=$（投げる回数）$\\times$（確率）',
    '目安であって、ちょうどその回数になるとはかぎらない。'
  ],
  thumb: { st: 3 }, thumbPlot: 0,
  exercises: [
    { level: '基本', q: '画びょうを投げて、針が上を向いた回数を調べた。$100$ 回では $55$ 回、$500$ 回では $296$ 回、$1000$ 回では $578$ 回、$2000$ 回では $1162$ 回だった。針が上を向く確率は、およそいくつと考えられるか。小数第 $2$ 位までの数で答えなさい。', hint: 'それぞれの相対度数を求めて、どんな値に近づくかをみる。',
      a: '<p>相対度数は順に $\\dfrac{55}{100}=0.55$、$\\dfrac{296}{500}=0.592$、$\\dfrac{578}{1000}=0.578$、$\\dfrac{1162}{2000}=0.581$。</p><p>回数をふやすと $0.58$ に近づく。およそ $0.58$。</p>' },
    { level: '基本', q: 'あるボタンを投げると、表が出る確率はおよそ $0.35$ である。このボタンを $1000$ 回投げると、表はおよそ何回出ると考えられるか。また、裏はおよそ何回出ると考えられるか。', hint: '（投げる回数）$\\times$（確率）',
      a: '<p>表：$1000\\times0.35=350$ から、およそ $350$ 回。</p><p>裏：$1000-350=650$ から、およそ $650$ 回。</p>' },
    { level: '標準', q: '表が出る確率がおよそ $0.4$ のびんのふたがある。正しいものをすべて選びなさい。<br>ア　$10$ 回投げると、表は必ず $4$ 回出る。<br>イ　$3000$ 回投げると、表はおよそ $1200$ 回出ると考えられる。<br>ウ　$5$ 回続けて裏が出ると、次は表が出やすくなる。<br>エ　表より裏のほうが出やすい。', hint: '確率は、多くの回数をくり返したときの割合。1回ごとの結果は決められない。',
      a: '<p>ア：正しくない。$10$ 回では、$1$ 回のことも $6$ 回のこともある。</p><p>イ：正しい。$3000\\times0.4=1200$</p><p>ウ：正しくない。ふたは前の結果をおぼえていないので、出やすさは変わらない。</p><p>エ：正しい。裏が出る確率は、およそ $1-0.4=0.6$。</p><p>答え　イ、エ</p>' },
    { level: '標準', q: 'A、B の $2$ 種類のふたを投げた。A は $800$ 回のうち $304$ 回、B は $1500$ 回のうち $540$ 回、表が出た。どちらのふたのほうが、表が出やすいといえるか。理由もいいなさい。', hint: '投げた回数がちがうので、表の回数では比べられない。',
      a: '<p>A の相対度数は $\\dfrac{304}{800}=0.38$、B は $\\dfrac{540}{1500}=0.36$。</p><p>どちらも多くの回数を投げているので、相対度数を確率とみてよい。A のほうが大きいから、A のほうが表が出やすいといえる。</p>' },
    { level: '発展', q: 'ある工場で、製品を $3000$ 個調べると、不良品が $24$ 個あった。<br>(1) 製品が不良品である確率は、およそいくつと考えられるか。<br>(2) 不良品でない製品を $6200$ 個用意したい。製品をおよそ何個作ればよいか。', hint: '(2) 作る個数を $x$ 個とすると、不良品でないのはおよそ $(1-0.008)x$ 個。',
      a: '<p>(1) $\\dfrac{24}{3000}=0.008$ から、およそ $0.008$。</p><p>(2) 不良品でない確率は、およそ $1-0.008=0.992$。$x$ 個作るとすると $0.992x=6200$。<br>$x=\\dfrac{6200}{0.992}=6250$ から、およそ $6250$ 個。</p>' }
  ]
});
})();
