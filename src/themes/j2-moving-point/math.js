/* 動く点と面積：計算だけ。表示は view.js
   長方形 ABCD（A(0,4) B(0,0) C(6,0) D(6,4)）の辺の上を、点 P が B から C, D の順に毎秒1cmで動く。x は秒＝進んだ道のり */
MA.math['j2-moving-point'] = (() => {
  const W = 6, H = 4, EPS = 1e-9;
  /** k: 'ab' △ABP（A まで動く）／'ad' △APD（D まで動く）。cut は角に来る x、base は底辺の長さ、stop は段階ごとに P が止まる x */
  const K = {
    ab: { cut: [0, 6, 10, 16], base: H, stop: [2.5, 7.5, 7.5, 4, 8.5, 13, 16] },
    ad: { cut: [0, 6, 10], base: W, stop: [2.5, 4.5, 4.5, 4, 8, 10] }
  };
  /** 進んだ道のり x の所の点 */
  const pos = x => x <= W ? [x, 0] : x <= W + H ? [W, x - W] : [2 * W + H - x, H];
  /** P のいる辺（0：BC、1：CD、2：DA）。角では手前の辺とみる */
  const edge = (k, x) => { const c = K[k].cut; let i = 0; while (i < c.length - 2 && x > c[i + 1] + EPS) i++; return i; };
  /** 底辺、高さ（P から底辺をふくむ直線までの長さ）とその足、面積 */
  const at = (k, x) => {
    const p = pos(x), i = edge(k, x), foot = k === 'ab' ? [0, p[1]] : [p[0], H], h = k === 'ab' ? p[0] : H - p[1], b = K[k].base;
    return { p, i, foot, h, b, y: b * h / 2, tri: k === 'ab' ? [[0, H], [0, 0], p] : [[0, H], p, [W, H]], flat: h < EPS };
  };
  /** 通り道を、まがり角を中心に回してまっすぐにのばす途中（a1：C で回す、a2：D で回す、0〜1）。d → 道のり d の所の点。長さは変わらない */
  const unroll = (a1, a2) => {
    const t1 = Math.PI / 2 * (1 - a1), t2 = t1 + Math.PI / 2 * (1 - a2), D = [W + H * Math.cos(t1), H * Math.sin(t1)];
    return { at: d => d <= W ? [d, 0] : d <= W + H ? [W + (d - W) * Math.cos(t1), (d - W) * Math.sin(t1)] : [D[0] + (d - W - H) * Math.cos(t2), D[1] + (d - W - H) * Math.sin(t2)], dir: [0, t1, t2] };
  };
  const ease = (u, a, b) => { const x = MA.clamp((u - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /** 段階 n に入る動きの途中（u: 0〜1）の x。段階3は B にもどってから出発する */
  const track = (k, n, u) => {
    const S = K[k].stop, go = (a, b, f, t) => a + (b - a) * ease(u, f, t);
    if (n < 1) return S[0];
    if (n === 1) return go(S[0], S[1], .4, .95);
    if (n === 3) return u < .2 ? go(S[2], 0, 0, .16) : go(0, S[3], .24, .92);
    return go(S[n - 1], S[n], 0, n === S.length - 1 ? .55 : .92);
  };
  /** 図の上で (px,py) へ引っぱったときの x。いまの x の近くだけをさがす（向かいの辺へ飛ばない） */
  const pull = (k, px, py, x0) => { const L = K[k].cut.at(-1); let b = x0, m = Infinity; for (let i = -30; i <= 30; i++) { const x = MA.round(x0 + i * .1, 6); if (x < 0 || x > L) continue; const p = pos(x), d = Math.hypot(p[0] - px, p[1] - py) + Math.abs(i) * 1e-6; if (d < m) { m = d; b = x; } } return b; };
  return { W, H, K, pos, edge, at, unroll, track, pull };
})();
