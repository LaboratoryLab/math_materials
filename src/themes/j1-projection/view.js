(() => {
const { C, prog } = MA, M = MA.math['j1-projection'], { ROOM } = M, { D, G, half, top, deep } = ROOM, PI = Math.PI, AZ = 40 * PI / 180, EL = 24 * PI / 180;
// 色の意味：青＝立面図（正面から、壁）。だいだい＝平面図（真上から、床）。赤むらさき＝注目する点 P。灰色＝立体
const BLUE = C.main, ORG = C.max, PINK = C.accent, LINE = '#334155', BODY = '#c3cddd', WALL = '#e3ecff', FLOOR = '#fdebdf', FX = { fixed: true, anchor: 'm' };
const NAME = { cone: '円錐', cyl: '円柱', ball: '球', pyr: '正四角錐', tent: '三角柱', post: '三角柱', box: '直方体' };
const LAST = s => s.g === 'C' ? 6 : 7, pickOf = s => s[{ A: 'a', B: 'b', C: 'c' }[s.g]];
const land = (w, h) => w > h * 1.25, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lerp = (a, b, t) => a + (b - a) * t;
const hex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
/** 進み具合。v1,v2: 2つの向きから見る。pick: 1つを選ぶ。fold: 床を倒す、out: 立体を横へ出す、face: 正面を向く */
const go = st => ({ v1: prog(st, 1), v2: prog(st, 2), pick: prog(st, 3, 0, .4), wall: prog(st, 3, .4, .58), up: prog(st, 3, .5, 1), floor: prog(st, 4, 0, .25), down: prog(st, 4, .25, 1), p: prog(st, 5), fold: prog(st, 6, .08, .48), out: prog(st, 6, .46, .8), face: prog(st, 6, .6, 1), spin: prog(st, 7) });
const turn = s => s.g === 'C' ? 0 : s.th * go(s.st).spin;
/** 3つの立体を見る向き [横, 縦] */
const aim = s => { const K = go(s.st), E = { front: [0, 0], top: [0, PI / 2] }, f = M.GROUP[s.g].first; return mix(mix(mix([AZ, EL], E[f], K.v1), E[f === 'front' ? 'top' : 'front'], K.v2), [AZ, EL], K.pick); };
/** 図の中の場所。3つをならべる所、部屋の中、投影図の横 */
const SLOT = d => d ? [[-6.7, 0], [.1, 0], [6.9, 0]] : [[-2.9, 4.3], [3.3, 4.3], [.2, -4.1]], room = k => MA.cam(AZ, EL)([D, 0, G + M.SOLID[k].h / 2]).slice(0, 2), SIDE = d => d ? [half + 5, -.4] : [half + 3.7, .8];
const spot = (s, d) => { const K = go(s.st), k = pickOf(s); return mix(mix(SLOT(d)[M.GROUP[s.g].list.indexOf(k)], room(k), K.pick), SIDE(d), K.out); };
/** 壁と床の四すみ */
const sheet = s => { const K = go(s.st), v = MA.cam(AZ * (1 - K.face), EL * (1 - K.face)), f = K.fold * PI / 2, q = p => v(p).slice(0, 2); return { at: p => q(p), onWall: ([y, z], x = 0) => q([x, y, z + G]), onFloor: ([x, y], z = 0) => z ? q([x + D, y, z]) : q(M.tip([x + D, y], f)), edge: ([x, y]) => q(M.tip([x, y], f)), wall: [[0, -half, 0], [0, half, 0], [0, half, top], [0, -half, top]].map(q), floor: [[0, -half], [0, half], [deep, half], [deep, -half]].map(p => q(M.tip(p, f))) }; };
function view(s, w, h) {
  const d = land(w, h), K = go(s.st), S = sheet(s), F = [d ? { x: [-10, 10], y: [-4.2, 4] } : { x: [-6.35, 6.2], y: [-8.35, 8.35] }, null, { x: d ? [-half - 3, half + 8] : [-half, half + 6.5], y: d ? [-deep, top] : [-deep - .7, top + .7] }];
  const R = sheet({ ...s, st: 4 }), ps = [...R.wall, ...R.floor], x = ps.map(p => p[0]), y = ps.map(p => p[1]); F[1] = { x: [Math.min(...x) - .2, Math.max(...x) + .2], y: [Math.min(...y) - .3, Math.max(...y) + .5] };
  const A = s.st <= 3 ? F[0] : F[1], B = s.st <= 3 ? F[1] : F[2], t = s.st <= 3 ? K.pick : prog(s.st, 6, .42, .95), q = spot(s, d), hold = s.st > 5 ? [...S.wall, ...S.floor, [q[0] - 2.9, q[1] - 3.4], [q[0] + 2.9, q[1] + 3]] : [], fit = (v, j) => [Math.min(v[0], ...hold.map(p => p[j])), Math.max(v[1], ...hold.map(p => p[j]))];
  return { x: fit(mix(A.x, B.x, t), 0), y: fit(mix(A.y, B.y, t), 1), equal: true, pad: d ? [16, 16, 16, 16] : [8, 8, 8, 8] };
}
function draw(g, s) {
  const st = s.st, K = go(st), d = land(g.w, g.h), f = g.fs, k = pickOf(s), th = turn(s), L = M.GROUP[s.g].list;
  const fade = (op, fn) => { if (op <= .01) return; if (op < .995) { g.b.push(`<g opacity="${MA.round(op, 3)}">`); fn(); g.b.push('</g>'); } else fn(); };
  const name = (p, dir, t, gap, o = {}) => { const l = Math.hypot(...dir) || 1; g.text(p[0], p[1], t, { ...FX, dx: dir[0] / l * gap * f, dy: -dir[1] / l * gap * f, ...o }); };
  /** 立体を、向き [az, el] から見て、真ん中が q に来るようにかく。tone: 線と面の色を寄せる先 [色, 割合] */
  const body = (k, th, [az, el], q, { tone = [LINE, 0], fop = 1 } = {}) => {
    const S = M.look(k, th, az, el), v = MA.cam(az, el), c = M.mid(k), P = p => { const r = v(p.map((x, i) => x - c[i])); return [r[0] + q[0], r[1] + q[1]]; }, col = hex(LINE, tone[0], tone[1]), lit = [.35, .2, .92];
    for (const x of S.face) { const b = MA.clamp(.5 + .5 * (x.n[0] * lit[0] + x.n[1] * lit[1] + x.n[2] * lit[2]), 0, 1); g.poly(x.p.map(P), { fill: hex(hex('#aebbd0', '#eef2f8', b), tone[0] === BLUE ? WALL : FLOOR, tone[1]), fop, color: 'none' }); }
    for (const x of S.hid) g.poly(x.map(P), { close: false, color: hex('#8492aa', tone[0], tone[1]), w: 1.9, dash: true });
    if (S.belt) fade(Math.min(1, el / .25) * (1 - tone[1]), () => { g.poly(S.belt[1].map(P), { close: false, color: '#8492aa', w: 1.7, dash: true }); g.poly(S.belt[0].map(P), { close: false, color: '#7b89a1', w: 1.9 }); });
    for (const x of S.vis) g.poly(x.map(P), { close: false, color: col, w: 2.6 + tone[1] }); return P;
  };
  /** 正面の向きを示す矢印。立体の底の高さで、手前から立体へ */
  const front = (k, q, op) => { const v = MA.cam(AZ, EL), c = M.mid(k), P = x => { const r = v([x, 0, -c[2]]); return [r[0] + q[0], r[1] + q[1]]; }, a = P(4.5), b = P(2.95); fade(op, () => g.arrow(a, b, { color: '#475569', w: 4, head: 4 })); if (op > .6) name(a, [-.2, -1], '正面', .8, { color: '#475569' }); };
  // ---- 3つの立体 ----
  if (K.pick < 1) { const [a1, a2] = [M.GROUP[s.g].first, M.GROUP[s.g].first === 'front' ? 'top' : 'front'], c = a => a === 'front' ? BLUE : ORG, tone = st <= 1 ? [c(a1), prog(st, 1, .7, 1)] : st <= 2 ? (st < 1.5 ? [c(a1), 1 - prog(st, 2, 0, .3)] : [c(a2), prog(st, 2, .7, 1)]) : [c(a2), 1 - K.pick];
    L.forEach((x, i) => { const on = x === k, q = on ? spot(s, d) : SLOT(d)[i]; fade(on ? 1 : 1 - prog(st, 3, 0, .2), () => body(x, 0, aim(s), q, { tone })); if (st < 1.02) front(x, q, 1 - prog(st, 1, 0, .15)); if (st < 2.1) name(SLOT(d)[i], [0, 1], NAME[x], 0, { dy: -3.6 * g.ky, color: C.ink, bold: true }); });
    return; }
  // ---- 壁と床 ----
  const S = sheet(s), E = M.ends(k, th), P3 = M.point(k, th), v = MA.cam(AZ, EL), ctr = M.mid(k), q = spot(s, d), inR = p => S.at([p[0] + D, p[1], p[2] + G]), onS = p => { const r = v(p.map((x, i) => x - ctr[i])); return [r[0] + q[0], r[1] + q[1]]; };
  fade(K.wall, () => g.poly(S.wall, { fill: WALL, fop: 1, color: '#9fb3d9', w: 1.6 }));
  fade(K.floor, () => g.poly(S.floor, { fill: FLOOR, fop: 1, color: '#e0b79f', w: 1.6 }));
  fade(K.floor, () => g.seg(S.wall[0], S.wall[1], { color: LINE, w: 3 }));
  /** 立面図・平面図を、面の上にかく */
  const plate = (F, at, col, fop) => { g.poly(F.fill.map(at), { fill: col, fop, color: 'none' }); F.hid.forEach(x => g.poly(x.map(at), { close: false, color: col, w: 2, dash: true })); F.vis.forEach(x => g.poly(x.map(at), { close: false, color: col, w: 3.6 })); };
  const X = D * (1 - K.up), Z = G * (1 - K.down), F = M.flat(k, th, 'front'), T = M.flat(k, th, 'top'), wallAt = p => S.onWall(p, X), floorAt = p => S.onFloor(p, Z);
  if (K.up === 1) plate(F, wallAt, BLUE, .16);
  if (K.down === 1) plate(T, floorAt, ORG, .18);
  // うつすときの線
  const ray = (dir, op, col) => fade(op, () => M.rays(k, dir).forEach(p => { const far = dir === 'front' ? p[0] + D > X : p[2] + G > Z; if (far) g.seg(inR(p), dir === 'front' ? S.at([X, p[1], p[2] + G]) : S.at([p[0] + D, p[1], Z]), { color: col, w: 1.5 }); }));
  ray('front', .6 * (K.up > 0) * (1 - K.floor), BLUE); ray('top', .6 * (1 - prog(st, 5, 0, .3)) * (K.down > 0), ORG);
  // 対応する点の破線
  const col = '#64748b', link = (y, x, z, c, w, op, n = 1) => fade(op, () => { const a = S.onWall([y, z]), m = S.at([0, y, 0]), b = S.onFloor([x, y]); g.seg(a, mix(a, m, n), { color: c, w, dash: true }); g.seg(b, mix(b, m, n), { color: c, w, dash: true }); });
  for (const e of E) if (Math.abs(e.y - P3[1]) > .05) link(e.y, e.x, e.z, col, 1.6, prog(st, 6, .7, 1));
  const t1 = prog(st, 5, 0, .5), t2 = prog(st, 5, .5, 1), w3 = S.onWall([P3[1], P3[2]]), f3 = S.onFloor([P3[0], P3[1]]);
  // ---- 立体 ----
  body(k, th, [AZ, EL], q, { fop: K.out ? lerp(.45, 1, K.out) : lerp(.78, .45, K.p) });
  if (t2 > 0) link(P3[1], P3[0], P3[2], PINK, 2.8, 1, t2);
  if (K.up > 0 && K.up < 1) plate(F, wallAt, BLUE, .3);
  if (K.down > 0 && K.down < 1) plate(T, floorAt, ORG, .3);
  if (K.p > 0) { const a = onS(P3); fade(1 - prog(st, 6, 0, .1), () => { g.seg(a, mix(a, w3, t1), { color: PINK, w: 2.2 }); g.seg(a, mix(a, f3, t1), { color: PINK, w: 2.2 }); });
    const r = d ? 5.5 : 5; g.pt(...a, { r, color: PINK }); if (t1 === 1) { g.pt(...w3, { r, color: PINK }); g.pt(...f3, { r, color: PINK }); }
    if (t2 === 1 && K.face < 1) g.pt(...S.at([0, P3[1], 0]), { r: 4, color: PINK });
    name(a, { cyl: [-1, -.55], ball: [-.5, 1], post: [1, -.5], box: [1, -.5] }[k] || [0, 1], 'P', .95, { color: PINK, bold: true });
    if (t1 === 1) { name(w3, k === 'ball' ? [1, 0] : [K.face, 1], 'P', .95, { color: PINK, bold: true });
      const far = Math.hypot(P3[0], P3[1]) > .1, c0 = far ? S.onFloor([0, 0]) : f3, dr = far ? [f3[0] - c0[0], f3[1] - c0[1]] : (() => { const u = M.spin([0, 1, 0], k === 'pyr' ? th : 0), b = S.onFloor([u[0], u[1]]); return [b[0] - f3[0], b[1] - f3[1]]; })(); 
      // 投影図になったら、床の下のふちに重ならないように、P のまわりで横へずらす
      const l = Math.hypot(...dr), v = -dr[1] / l * .95, m = (g.Y(S.edge([deep, 0])[1]) - g.Y(f3[1])) / f - .6, w = lerp(v, Math.min(v, m), K.face), h = Math.sqrt(Math.max(0, .95 ** 2 - w * w)); name(f3, [dr[0] < 0 ? -h : h, -w], 'P', .95, { color: PINK, bold: true }); } }
  // ---- 見る向きと、図の名前 ----
  if (st > 2.9 && st < 4) { const t = 1 - K.floor; if (t > .5) front(k, q, prog(st, 3, .3, .5)); }
  if (K.face === 1) front(k, q, 1);
  if (K.wall > .5) { const a = S.at([0, 0, top]); if (d && K.face > .98) name(S.at([0, -half, G + 2.4]), [-1, 0], '立面図', 2, { color: BLUE, bold: true }); else if (K.up > .9 && !(d && K.face > 0)) name(a, [0, 1], '立面図', lerp(1.3, .85, K.face), { color: BLUE, bold: true }); }
  if (K.down > .9) { if (d && K.face > .98) name(S.edge([deep - 1, -half]), [-1, 0], '平面図', 2, { color: ORG, bold: true }); else if (!(d && K.face > 0)) name(S.edge([deep, 0]), [0, -1], '平面図', lerp(1.3, .9, K.face), { color: ORG, bold: true }); }
}
const LIST = { A: '円錐、正四角錐、ねかせた三角柱', B: '円柱、底面が直角三角形の三角柱、直方体', C: '円柱、円錐、球' }, LOOK = { cone: ['二等辺三角形', '円'], pyr: ['二等辺三角形', '正方形と対角線'], tent: ['二等辺三角形', '長方形とまん中の線'], cyl: ['長方形', '円'], post: ['長方形', '直角三角形'], box: ['長方形', '長方形'], ball: ['円', '円'] };
const SEE = { A: ['正面から見る。3つとも、同じ<b>二等辺三角形</b>。この図だけでは区別できない。', '真上から見る。円、対角線のある正方形、まん中に線のある長方形。これで区別できる。'], B: ['正面から見る。3つとも、同じ<b>長方形</b>。この図だけでは区別できない。', '真上から見る。円、直角三角形、長方形。これで区別できる。'], C: ['真上から見る。3つとも、同じ<b>円</b>。この図だけでは区別できない。', '正面から見る。長方形、二等辺三角形、円。これで区別できる。'] };
const STEPS = s => { const k = pickOf(s), P = '$\\mathrm{P}$', o = [
  `3つの立体の見取図。${s.g === 'C' ? '真上' : '正面'}から見ると、それぞれどんな形に見えるか。`, ...SEE[s.g],
  '1つを選び、後ろに壁を立てる。正面から見た形を、まっすぐ壁にうつす。これが<b>立面図</b>。',
  '下に床を置く。真上から見た形を、まっすぐ床にうつす。これが<b>平面図</b>。',
  `点 ${P} は、壁と床の2か所にうつる。壁と床の境の線に垂直な破線を引くと、境の線の同じ点で出会う。`,
  `床を手前に倒して、1枚の平らな図にする。これが<b>投影図</b>。${P} の2本の破線は、一直線になる。`];
  if (s.g !== 'C') o.push('立体を、真上から見て時計まわりに回す。' + (k === 'cone' || k === 'cyl' ? `<b>${NAME[k]}</b>は、どの向きでも投影図が変わらない。` : '平面図は同じ形のまま回る。立面図は、形や幅が変わる。')); return o; };
const solids = (key, g, init) => ({ key, type: 'choice', keep: true, label: '見る立体', init, options: M.GROUP[g].list.map(k => [k, NAME[k]]), when: s => s.g === g && s.st > 2 });
MA.define({
  id: 'j1-projection', subject: 'J1', unit: '空間図形',
  title: '投影図',
  lead: '立体を正面から見た図を壁に、真上から見た図を床にうつし、床を倒して1枚の投影図にする。一方の図だけでは区別できない立体が、両方を見ると区別できる。',
  problem: s => `${LIST[s.g]}の投影図をかきなさい。${s.g === 'C' ? '平面図（真上から見た図）' : '立面図（正面から見た図）'}だけで3つを<span style="white-space:nowrap">区別できるか。</span>`,
  vary: s => s.g === 'C' ? '見る立体（段階4から）' : '見る立体（段階4から）、立体を回す角（最後の段階）',
  params: [
    { key: 'g', type: 'choice', pick: true, label: '立体の組', init: 'A', options: [['A', 'ア'], ['B', 'イ'], ['C', 'ウ']] },
    solids('a', 'A', 'pyr'), solids('b', 'B', 'post'), solids('c', 'C', 'cone'),
    { key: 'th', label: '回す角', name: '回す角', min: 0, max: 90, step: 5, init: 30, marks: [[0, '0°'], [45, '45°'], [90, '90°']], show: x => `${x}^\\circ`, when: s => s.g !== 'C' && s.st > 6 },
    { key: 'st', type: 'step', init: 0, ms: n => [0, 2000, 2200, 3200, 2600, 2400, 5600, 2200][n], steps: STEPS }
  ],
  plots: [{ ratio: 1.27, view, draw }],
  table: s => s.st < 6 || s.st > 6 ? null : { head: ['', `<span style="color:${BLUE}">立面図</span>`, `<span style="color:${ORG}">平面図</span>`], rows: M.GROUP[s.g].list.map(k => { const b = x => k === pickOf(s) ? `<b>${x}</b>` : x; return [b(NAME[k]), b(LOOK[k][0]), b(LOOK[k][1])]; }) },
  points: [
    '正面から見た図を<b>立面図</b>、真上から見た図を<b>平面図</b>、あわせて<b>投影図</b>という。',
    '立面図を上、平面図を下にかき、対応する点を、境の線に垂直な破線で結ぶ。左右の幅は同じ。',
    '一方の図だけでは、立体が決まらないことがある。両方を見て判断する。',
    '見える辺は実線、見えない辺は破線でかく。'
  ],
  exercises: [
    { level: '基本', q: '次の投影図で表される立体の名前を答えなさい。<br>(1) 立面図が長方形、平面図が円<br>(2) 立面図が三角形で、平面図が、三角形の内側の1点と3つの頂点を結んだ図', hint: '平面図の外側の形が、底面の形。', a: '<p>(1) 底面が円で、正面から見ると長方形だから、円柱。</p><p>(2) 底面が三角形で、内側の1点が頂点だから、三角錐。</p>', show: { g: 'B', b: 'cyl', st: 6 } },
    { level: '基本', q: '底面の半径が $3$ cm、高さが $7$ cm の円柱を立てて置く。この円柱の立面図の、縦と横の長さを求めなさい。また、平面図はどんな図形か。', hint: '横の長さは、底面のどこの長さか。', a: '<p>横は底面の直径だから $6$ cm、縦は高さの $7$ cm</p><p>平面図は、半径 $3$ cm の円。</p>' },
    { level: '標準', q: '立面図が縦 $5$ cm、横 $8$ cm の長方形で、平面図が、直角をはさむ2辺が $8$ cm と $6$ cm の直角三角形である立体がある。この立体の名前と体積を答えなさい。', hint: '平面図が底面の形、立面図の縦が高さ。', a: '<p>底面が直角三角形の三角柱。</p><p>底面積は $\\dfrac12\\times8\\times6=24$（cm²）、高さは $5$ cm だから、体積は $24\\times5=120$（cm³）</p>', show: { g: 'B', b: 'post', st: 6 } },
    { level: '標準', q: '底面の半径が $2$ cm、高さが $7$ cm の円柱を、底面が正面を向くようにねかせて置く。立面図と平面図は、それぞれどんな図形か。また、それぞれの面積を求めなさい。', hint: 'ねかせた円柱を真上から見ると、底面の直径と、円柱の高さが見える。', a: '<p>立面図は半径 $2$ cm の円で、面積は $\\pi\\times2^2=4\\pi$（cm²）</p><p>平面図は、2辺が $4$ cm と $7$ cm の長方形で、面積は $4\\times7=28$（cm²）</p>' },
    { level: '発展', q: '立面図も平面図も、縦 $4$ cm、横 $10$ cm の長方形である立体がある。この立体は、直方体とも円柱とも考えられる。それぞれの体積を求めなさい。また、どこから見た図があれば区別できるか。', hint: '円柱は、横にねかせて、側面が正面を向くように置いた場合を考える。', a: '<p>直方体は $4\\times4\\times10=160$（cm³）</p><p>円柱は、底面の直径が $4$ cm、高さが $10$ cm だから $\\pi\\times2^2\\times10=40\\pi$（cm³）</p><p>真横から見ると、直方体は正方形、円柱は円に見えるので区別できる。</p>' }
  ],
  thumb: { g: 'A', a: 'pyr', st: 5 }
});
})();
