(() => {
const { C, prog } = MA, M = MA.math['j2-two-equilateral'], { add, sub, lerp, unit, rot } = M;
// 色の意味：緑＝1つ目の図形の辺、紫＝2つ目の図形の辺、青＝AE と △ACE、だいだい＝DB と △DCB、黄＝60°（90°）の角、赤紫＝共通の角 DCE
const ONE = C.main, TWO = C.max, SA = C.min, SB = C.sub, K = C.gold, X = C.accent, THIN = '#94a3b8', PK = '#fde68a', PX = '#fbcfe8';
const N = s => Math.ceil(s.st - 1e-6), px = (g, v) => v * g.fs / g.kx; // 文字の大きさを1とした長さ
const WIDE = (w, h) => w > h * 1.3, gap = r => .165 * (r.a + r.b);

/** 取り出しの度合い（段階5で出て、段階6のはじめにもどる） */
const out = s => prog(s.st, 5) - prog(s.st, 6, 0, .28);
const view = (s, w, h) => {
  const r = M.make(s), fs = MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), f = M.frame(r), t = M.apart(r, WIDE(w, h), gap(r)).box, e = out(s);
  return { x: lerp(f[0], t[0], e), y: lerp(f[1], t[1], e), equal: true, pad: Array(4).fill(Math.round(Math.max(fs * 1.75, 19 + .85 * fs))) };
};

/** 等しい長さの印（n 本） */
const tick = (g, p, q, n, k, color) => { const l = M.dist(p, q), d = sub(q, p).map(v => v / l), e = [-d[1], d[0]], h = px(g, .42), c = lerp(p, q, k); for (let i = 0; i < n; i++) { const m = add(c, d, px(g, .34) * (i - (n - 1) / 2)); g.seg(add(m, e, h), add(m, e, -h), { color, w: 3 }); } };
const sector = (g, O, r, a0, a1, fill, color, op = 1) => { if (a1 - a0 < .01) return; const f = MA.range(0, 1, 1 / 30).map(u => add(O, unit(a0 + (a1 - a0) * u, r))); g.poly([O, ...f], { fill, fop: op, color: 'none' }); g.poly(f, { close: false, color, w: 2.4, op }); };
const arc = (g, O, r, a0, a1, color) => g.poly(MA.range(0, 1, 1 / 40).map(u => add(O, unit(a0 + (a1 - a0) * u, r))), { close: false, color, w: 3.2 });
/** 頂点の文字を置く向き：出ている線分の反対側 */
const away = (p, ns) => { const v = ns.map(n => { const d = sub(n, p), l = Math.hypot(...d); return [d[0] / l, d[1] / l]; }).reduce((a, b) => add(a, b), [0, 0]), l = Math.hypot(...v) || 1; return [-v[0] / l, -v[1] / l]; };
const name = (g, p, v, t, color = C.ink, k = 1.02) => { const l = Math.hypot(...v) || 1; g.text(...p, t, { fixed: true, anchor: 'm', dx: v[0] / l * g.fs * k, dy: -v[1] / l * g.fs * k, bold: true, color }); };

function draw(g, s) {
  const r = M.make(s), { P, k, dir, b } = r, st = s.st, n = N(s), rest = st === n, e = out(s), ap = M.apart(r, WIDE(g.w, g.h), gap(r)), v1 = ap.v1.map(v => v * e), v2 = ap.v2.map(v => v * e), O = [0, 0];
  const at1 = c => add(P[c], v1), at2 = c => add(P[c], v2), base = 1 - Math.min(1, e * 2.5), R = Math.min(px(g, 2.9), b * .46, M.high(r) - px(g, .9)), found = prog(st, 1);

  /* もとの正三角形（正方形） */
  if (base > 0) for (const [q, c] of [[r.p, SA], [r.q, SB]]) {
    const ps = q.map(i => P[i]); if (found < 1) g.poly(ps, { fill: c, fop: .15 * (1 - found), color: 'none' });
    const rim = q === r.p ? (k === 90 ? ['A', 'F', 'D'] : ['A', 'D']) : (k === 90 ? ['B', 'G', 'E'] : ['B', 'E']), o = { close: false, w: 2.6 };
    g.poly(rim.map(i => P[i]), { ...o, color: THIN, op: base }); if (found < 1) g.poly(rim.map(i => P[i]), { ...o, w: 3.8, color: c, op: 1 - found });
  }

  /* かくれた三角形2つ。段階1では △ACE、△DCB の順に見つける */
  const f1 = prog(st, 1, 0, .4), f2 = prog(st, 1, .5, .9), tint = .24, turn = prog(st, 6, .36, .92), done = turn === 1;
  const spin = r.one.map(q => rot(P[q], -k * turn));
  if (f1) g.poly(r.one.map(at1), { fill: ONE, fop: tint * f1, color: 'none' });
  if (f2) g.poly(r.two.map(at2), { fill: TWO, fop: tint * f2 * (1 - prog(st, 6, .84, .98)), color: 'none' });
  if (turn) g.poly(spin, { fill: ONE, fop: .24, color: 'none' }); // 重なったら、2つとも同じ青になる

  /* 間の角：黄の 60° が、共通の角をはさんで左から右へ移る */
  if (n >= 4) {
    const g1 = prog(st, 4, 0, .16), x1 = prog(st, 4, .16, .34), t1 = prog(st, 4, .34, .44), mv = prog(st, 4, .5, .84), t2 = prog(st, 4, .88, 1), keep = 1 - prog(st, 6, .28, .36), lab = (O, a, t, c) => g.text(...add(O, unit(a, R * .62)), t, { fixed: true, anchor: 'm', bold: true, color: c, size: .84 });
    if (g1) sector(g, v1, R, dir.A - k * g1, dir.A, PK, K);
    if (x1 && keep) { sector(g, v1, R, dir.D - r.x * x1, dir.D, PX, X, keep); if (e) sector(g, v2, R, dir.E, dir.D, PX, X); }
    if (mv) { const d = -(k + r.x) * mv; sector(g, v2, R, dir.D + d, dir.A + d, PK, K, mv < 1 ? .8 : 1); }
    if (g1 === 1) lab(v1, dir.A - k / 2, `${k}°`, K); if (mv) lab(v2, dir.A - k / 2 - (k + r.x) * mv, `${k}°`, K);
    if (x1 === 1 && keep === 1 && (mv === 0 || mv === 1)) { lab(v1, (dir.D + dir.E) / 2, '○', X); if (e) lab(v2, (dir.D + dir.E) / 2, '○', X); }
    if (keep === 1) { if (t1) arc(g, v1, R + px(g, .38), dir.A, dir.A - (k + r.x) * t1, ONE); if (t2) arc(g, v2, R + px(g, .76 - .38 * e), dir.D, dir.D - (k + r.x) * t2, TWO); }
  }

  /* 辺 */
  const bold = (i, j) => n === i && !rest ? 5.6 : 4.2, sideA = bold(2), sideB = bold(3);
  g.seg(at1('A'), at1('E'), { color: ONE, w: 4.8 }).seg(at2('D'), at2('B'), { color: TWO, w: 4.8 });
  g.seg(v1, at1('A'), { color: SA, w: sideA }).seg(v2, at2('D'), { color: SA, w: sideA }).seg(v1, at1('E'), { color: SB, w: sideB }).seg(v2, at2('B'), { color: SB, w: sideB });

  /* 段階2・3：C を中心に辺を回して、もう1つの辺に重ねる */
  for (const [i, from, c] of [[2, 'A', SA], [3, 'E', SB]]) if (n === i && !rest) { const u = prog(st, i, .1, .85); g.poly(MA.range(0, 1, 1 / 30).map(t => rot(P[from], -k * u * t)), { close: false, color: c, w: 2.2, dash: true }); const q = rot(P[from], -k * u); g.seg(O, q, { color: c, w: 6.4 }); g.pt(...q, { r: 4.6, color: c }); }

  /* 段階6：△ACE を C を中心に右へ回す。AE が DB に重なる */
  if (n === 6 && turn > 0) {
    for (const q of ['A', 'E']) g.poly(MA.range(0, 1, 1 / 30).map(t => rot(P[q], -k * turn * t)), { close: false, color: K, w: 2.4, dash: true });
    const [, a, z] = spin;
    g.seg(a, z, { color: ONE, w: 5.4 }).seg(O, a, { color: SA, w: 4.6 }).seg(O, z, { color: SB, w: 4.6 }); if (!done) { g.pt(...a, { r: 4.6, color: ONE }).pt(...z, { r: 4.6, color: ONE }); }
  }

  /* 等しい長さの印 */
  const ka = M.mark(P.C, P.D, P.A, P.E), kb = M.mark(P.C, P.E, P.D, P.B);
  if (n > 2 || n === 2 && rest) { tick(g, v1, at1('A'), 1, ka, SA); tick(g, v2, at2('D'), 1, ka, SA); }
  if (n > 3 || n === 3 && rest) { tick(g, v1, at1('E'), 2, kb, SB); tick(g, v2, at2('B'), 2, kb, SB); }
  if (done) { const t = M.spot(r); tick(g, P.A, P.E, 3, t, ONE); tick(g, P.D, P.B, 3, t, ONE); }

  /* 点と名前。取り出したときは、それぞれの三角形の外側へ */
  const near = { A: ['C', 'D', 'E'], D: ['C', 'A', 'B'], E: ['C', 'B', 'A'], B: ['C', 'E', 'D'] }; if (k === 90) { near.A[1] = 'F'; near.D[1] = 'F'; near.E[1] = 'G'; near.B[1] = 'G'; }
  for (const [T, v] of [[r.one, v1], [r.two, v2]]) for (const c of T) {
    if (c === 'C' && T === r.two && !e) continue;
    const m = c === 'C' ? unit(-90 + dir.B / 2) : away(P[c], near[c].map(i => P[i])), t = away(P[c], T.filter(i => i !== c).map(i => P[i])), p = add(P[c], v); g.pt(...p, { r: c === 'C' ? 5.6 : 4.8 }); name(g, p, lerp(m, t, e), c, C.ink, c === 'B' ? 1.02 + (19 / g.fs - .5) * (1 - e) : 1.02);
  }
  if (k === 90 && base === 1) for (const c of ['F', 'G']) { name(g, P[c], P[c], c, C.gray); }
}

const R = t => `\\mathrm{${t}}`, T = t => `\\triangle\\mathrm{${t}}`, AN = t => `\\angle\\mathrm{${t}}`, sq = s => s.sh === 'sq', kk = s => sq(s) ? 90 : 60, Z = s => sq(s) ? '正方形' : '正三角形', col = (c, t) => `<span style="color:${c}">${t}</span>`;
MA.define({
  id: 'j2-two-equilateral', subject: 'J2', unit: '三角形と四角形',
  title: '2つの正三角形とかくれた合同',
  lead: '頂点を共有する2つの正三角形。大きさや向きを変えても、C を中心に60°回すと重なる2つの三角形がある。',
  problem: s => `${Z(s)} $${R(sq(s) ? 'ACDF' : 'ACD')}$ と${Z(s)} $${R(sq(s) ? 'CBGE' : 'CBE')}$ が、頂点 $${R('C')}$ を共有している。$${R('AE=DB')}$ であることを証明しなさい。`,
  vary: s => `$${R('CB')}$（2つ目の${Z(s)}の1辺）と、$${AN('DCE')}$（2つ目の向き）`,
  params: [
    { key: 'sh', type: 'choice', pick: true, label: '図形', init: 'tri', options: [['tri', '正三角形'], ['sq', '正方形']] },
    { key: 'st', type: 'step', init: 0, ms: n => ({ 1: 3000, 2: 2200, 3: 2200, 4: 5600, 5: 2400, 6: 6000 })[n], steps: s => [
      `2つの${Z(s)}が頂点 $${R('C')}$ を共有する。$${R('AE')}$ と $${R('DB')}$ の長さをくらべる。`,
      `$${R('AE')}$ を辺にもつ $${T('ACE')}$ と、$${R('DB')}$ を辺にもつ $${T('DCB')}$ を見つける。`,
      `1つ目の${Z(s)}の辺だから $${R('CA=CD')}$`,
      `2つ目の${Z(s)}の辺だから $${R('CE=CB')}$`,
      `間の角は、どちらも $${kk(s)}^\\circ$ と共通の角（○）の和。<br>$${AN('ACE')}=${AN('DCB')}=${kk(s)}^\\circ+${AN('DCE')}$`,
      `取り出すと、2組の辺とその間の角がそれぞれ等しい。<br>$${T('ACE')}\\equiv${T('DCB')}$`,
      `$${T('ACE')}$ は、$${R('C')}$ を中心に右回りに $${kk(s)}^\\circ$ 回すと $${T('DCB')}$ に重なる。<br>だから $${R('AE=DB')}$`] },
    { key: 'b', label: '$\\mathrm{CB}$', name: '辺CBの長さ', min: 2.5, max: 5.5, step: .5, init: 3, marks: [2.5, [4, 'CAと同じ'], 5.5] },
    { key: 'x', label: '$\\angle\\mathrm{DCE}$', name: '角DCE', min: 30, max: 80, step: 10, init: 60, marks: [30, [60, 'A,C,Bが一直線'], 80], show: v => `${v}^\\circ`, when: s => s.sh === 'tri' },
    { key: 'y', label: '$\\angle\\mathrm{DCE}$', name: '角DCE', min: 30, max: 50, step: 5, init: 30, marks: [30, 40, 50], show: v => `${v}^\\circ`, when: s => s.sh === 'sq' }
  ],
  plots: [{ ratio: .96, view, draw, handles: s => { if (out(s)) return []; const r = M.make(s), [x, y] = r.P.B; return [{ x, y, name: 'Bを動かす', move: (x, y) => { const v = 180 - 2 * r.k - M.ang([x, y]); return { b: Math.hypot(x, y), [r.k === 90 ? 'y' : 'x']: v > 270 ? v - 360 : v }; } }]; } }],
  table: s => { const n = N(s); if (n < 2) return null; return { title: '等しいもの', rows: [
    [col(SA, `$${R('CA=CD')}$`), `${Z(s)}の辺`], ...(n > 2 ? [[col(SB, `$${R('CE=CB')}$`), `${Z(s)}の辺`]] : []), ...(n > 3 ? [[`$${AN('ACE')}=${AN('DCB')}$`, `$${kk(s)}^\\circ$＋共通の角`]] : [])],
    note: n < 5 ? '' : `$${T('ACE')}\\equiv${T('DCB')}$${n > 5 ? `　だから $${R('AE=DB')}$` : ''}` }; },
  points: [
    '等しいことを示したい2つの線分を、それぞれ辺にもつ三角形をさがす。',
    '<b>2組の辺とその間の角</b>がそれぞれ等しい三角形は合同。',
    '同じ角に共通の角をたした角は等しい：$60^\\circ+\\angle\\mathrm{DCE}$',
    '$\\mathrm{C}$ を中心に $60^\\circ$ 回すと重なる。正方形なら $90^\\circ$ 回すと重なる。'
  ],
  exercises: [
    { level: '基本', q: '線分 $\\mathrm{AB}$ 上に点 $\\mathrm{C}$ をとり、$\\mathrm{AB}$ の同じ側に正三角形 $\\mathrm{ACD}$、$\\mathrm{CBE}$ をかく。$\\angle\\mathrm{AEC}=35^\\circ$ のとき、$\\angle\\mathrm{DBC}$ と $\\angle\\mathrm{BDC}$ の大きさを求めなさい。', hint: '$\\triangle\\mathrm{ACE}\\equiv\\triangle\\mathrm{DCB}$。対応する頂点の順に注意する。',
      a: '<p>対応する角だから $\\angle\\mathrm{DBC}=\\angle\\mathrm{AEC}=35^\\circ$</p><p>$\\angle\\mathrm{DCB}=180^\\circ-60^\\circ=120^\\circ$ だから<br>$\\angle\\mathrm{BDC}=180^\\circ-120^\\circ-35^\\circ=25^\\circ$</p>', show: { sh: 'tri', st: 5, x: 60 } },
    { level: '基本', q: '頂点 $\\mathrm{A}$ を共有する2つの二等辺三角形 $\\mathrm{ABC}$、$\\mathrm{ADE}$ があり、$\\mathrm{AB=AC}$、$\\mathrm{AD=AE}$、$\\angle\\mathrm{BAC}=\\angle\\mathrm{DAE}=40^\\circ$ である。$\\mathrm{A}$ のまわりに $\\mathrm{B,\\ C,\\ D,\\ E}$ がこの順に並び、$\\angle\\mathrm{CAD}=25^\\circ$ のとき、$\\triangle\\mathrm{ABD}$ と合同な三角形と、そのとき使う合同条件を答えなさい。', hint: '$\\angle\\mathrm{BAD}$ と等しい角はどれか。',
      a: '<p>$\\angle\\mathrm{BAD}=40^\\circ+25^\\circ=65^\\circ$、$\\angle\\mathrm{CAE}=25^\\circ+40^\\circ=65^\\circ$</p><p>$\\mathrm{AB=AC}$、$\\mathrm{AD=AE}$ だから $\\triangle\\mathrm{ABD}\\equiv\\triangle\\mathrm{ACE}$</p><p>合同条件：2組の辺とその間の角がそれぞれ等しい。</p>' },
    { level: '標準', q: '正三角形 $\\mathrm{ABC}$ の辺 $\\mathrm{BC}$ 上に、${\\mathrm{BD}=3\\,\\mathrm{cm}}$、${\\mathrm{DC}=5\\,\\mathrm{cm}}$ となる点 $\\mathrm{D}$ をとる。$\\mathrm{AD}$ を1辺とする正三角形 $\\mathrm{ADE}$ を、直線 $\\mathrm{AD}$ について $\\mathrm{C}$ と同じ側にかく。線分 $\\mathrm{CE}$ の長さと $\\angle\\mathrm{DCE}$ の大きさを求めなさい。', hint: '$\\mathrm{CE}$ を辺にもつ三角形と合同な三角形をさがす。共通の角は $\\angle\\mathrm{DAC}$。',
      a: '<p>$\\mathrm{AB=AC}$、$\\mathrm{AD=AE}$、$\\angle\\mathrm{BAD}=60^\\circ-\\angle\\mathrm{DAC}=\\angle\\mathrm{CAE}$</p><p>2組の辺とその間の角がそれぞれ等しいから $\\triangle\\mathrm{ABD}\\equiv\\triangle\\mathrm{ACE}$</p><p>$\\mathrm{CE=BD}=3\\,\\mathrm{cm}$<br>$\\angle\\mathrm{ACE}=\\angle\\mathrm{ABD}=60^\\circ$ だから $\\angle\\mathrm{DCE}=60^\\circ+60^\\circ=120^\\circ$</p>' },
    { level: '標準', q: '正方形 $\\mathrm{ABCD}$ の辺 $\\mathrm{BC}$、$\\mathrm{CD}$ 上に、$\\mathrm{BE=CF}$ となる点 $\\mathrm{E}$、$\\mathrm{F}$ をとる。$\\mathrm{AE=BF}$ となることを証明しなさい。', hint: '$\\mathrm{AE}$ と $\\mathrm{BF}$ を、それぞれ辺にもつ三角形は。',
      a: '<p>$\\triangle\\mathrm{ABE}$ と $\\triangle\\mathrm{BCF}$ で<br>正方形の辺だから $\\mathrm{AB=BC}$<br>仮定から $\\mathrm{BE=CF}$<br>正方形の角だから $\\angle\\mathrm{ABE}=\\angle\\mathrm{BCF}=90^\\circ$</p><p>2組の辺とその間の角がそれぞれ等しいから $\\triangle\\mathrm{ABE}\\equiv\\triangle\\mathrm{BCF}$</p><p>対応する辺だから $\\mathrm{AE=BF}$</p>' },
    { level: '発展', q: '頂点 $\\mathrm{C}$ を共有する正三角形 $\\mathrm{ACD}$、$\\mathrm{CBE}$ で、$\\mathrm{AE}$ と $\\mathrm{DB}$ の交点を $\\mathrm{P}$、$\\mathrm{AE}$ と $\\mathrm{CD}$ の交点を $\\mathrm{Q}$ とする。$\\angle\\mathrm{DPQ}$ の大きさを求めなさい。', hint: '$\\triangle\\mathrm{ACQ}$ と $\\triangle\\mathrm{DPQ}$ の角をくらべる。',
      a: '<p>$\\triangle\\mathrm{ACE}\\equiv\\triangle\\mathrm{DCB}$ だから $\\angle\\mathrm{CAQ}=\\angle\\mathrm{PDQ}$</p><p>対頂角だから $\\angle\\mathrm{AQC}=\\angle\\mathrm{DQP}$</p><p>三角形の残りの角も等しいから $\\angle\\mathrm{DPQ}=\\angle\\mathrm{ACQ}=60^\\circ$</p>', show: { sh: 'tri', st: 6, x: 60 } }
  ],
  thumb: { st: 1 }
});
})();
