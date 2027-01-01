/* 平行四辺形と特別な平行四辺形：計算だけ。点は [x, y]、角は度。
   対角線 AC の長さは 8。BD の長さ b と、対角線のつくる角 x（∠AOB）で平行四辺形が決まる。「反例」では BD を平行移動して、中点で交わらないようにする */
MA.math['j2-parallelogram'] = (() => {
  const AC = 8, D = Math.PI / 180, add = (p, q, k = 1) => p.map((v, i) => v + q[i] * k), sub = (p, q) => add(p, q, -1), dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0), len = p => Math.hypot(...p), dist = (p, q) => len(sub(p, q)), lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  const unit = a => [Math.cos(a * D), Math.sin(a * D)], ang = p => Math.atan2(p[1], p[0]) / D, rot = (p, a, O = [0, 0]) => { const [c, s] = unit(a), v = sub(p, O); return add(O, [v[0] * c - v[1] * s, v[0] * s + v[1] * c]); };
  /** 中心 (0,0)、対角線 8 と b、∠AOB=x の平行四辺形 [A,B,C,D]。BC は水平で下の辺 */
  const para = (b, x) => { const B = unit(0).map(v => v * b / 2), C = unit(180 - x).map(v => v * AC / 2), t = -ang(sub(C, B)), b1 = rot(B, t), c1 = rot(C, t); return [c1.map(v => -v), b1, c1, b1.map(v => -v)]; };
  /** A を上にして立てたひし形（AC がたて、BD が横） */
  const stand = b => [[0, AC / 2], [-b / 2, 0], [0, -AC / 2], [b / 2, 0]];
  /** 反例をさがす図：もとになる長さと角 */
  const base = { perp: { b: 6, V: stand(6) }, eq: { b: 8, V: para(8, 80) } };
  /** BD を、A の側へ p、D の側へ q だけ平行移動した四角形。交点 O は AC の上を p だけ動く */
  const shifted = (c, p, q) => { const [A, B, C, E] = base[c].V, a = A.map(v => v / len(A)), e = E.map(v => v / len(E)), v = add(a.map(t => t * p), e, q); return { O: a.map(t => t * p), V: [A, add(B, v), C, add(E, v)], a, e }; };
  /** 問いごとの図。u は反例の図で BD をどこまでずらしたか（0〜1） */
  const make = (s, u = 1) => s.m === 'eq' ? { O: [0, 0], V: para(AC, s.x) } : s.m === 'perp' ? { O: [0, 0], V: stand(s.b) } : s.m === 'both' ? { O: [0, 0], V: para(s.b, s.y) } : shifted(s.c, s.p * u, s.q * u);
  /** 四角形の種類。角と辺だけから決める（対角線は使わない） */
  const corner = (V, i) => { const a = sub(V[(i + 3) % 4], V[i]), b = sub(V[(i + 1) % 4], V[i]); return Math.acos(Math.min(1, Math.max(-1, dot(a, b) / len(a) / len(b)))) / D; };
  const sides = V => V.map((p, i) => dist(p, V[(i + 1) % 4]));
  const kind = V => { const S = sides(V), rect = [0, 1, 2, 3].every(i => Math.abs(corner(V, i) - 90) < 1e-6), rhomb = S.every(v => Math.abs(v - S[0]) < 1e-9), par = len(sub(add(V[0], V[2]), add(V[1], V[3]))) < 1e-9; return rect && rhomb ? 'square' : rect ? 'rect' : rhomb ? 'rhomb' : par ? 'para' : 'other'; };
  /** 等しい辺に同じ印をつけるための番号（1, 2, …）。ほかに等しい辺がなければ 0 */
  const marks = V => { const S = sides(V), same = (a, b) => Math.abs(a - b) < 1e-9, k = []; return S.map(v => { if (S.filter(w => same(v, w)).length < 2) return 0; let i = k.findIndex(w => same(v, w)); if (i < 0) i = k.push(v) - 1; return i + 1; }); };
  /** 長方形のとき、対角線が辺とつくる角。o：∠OAB、k：∠OBC */
  const base2 = x => ({ o: (180 - x) / 2, k: x / 2 });
  /** BD（y=0）を折り目にして、上の半分を w° 起こす。折り目からの距離は変わらない */
  const fold = (p, w) => { const [c, s] = unit(w); return [p[0], p[1] * c, p[1] * s]; };
  /** 折るところを見る向き。k=0 は真上（図のまま）、1 は斜め上 */
  const cam = k => { const az = (-90 + 20 * k) * D, el = (90 - 50 * k) * D, c = MA.cam(az, el); return { to: p => c([p[0], p[1], p[2] || 0]).slice(0, 2), eye: [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)] }; };
  /** 起こした紙の表がこちらを向いているか */
  const front = (w, eye) => { const [c, s] = unit(w); return -s * eye[1] + c * eye[2] > 0; };
  return { AC, add, sub, dot, len, dist, lerp, unit, ang, rot, para, stand, shifted, make, corner, sides, kind, marks, base: base2, fold, cam, front };
})();
