/* y=ax² の変域：計算だけ。表示は view.js */
MA.math['j3-parabola-range'] = (() => {
  /** a: 比例定数。L: x の変域に使う範囲（-L から L まで） */
  const K = { u1: { a: 1, L: 3 }, u2: { a: .5, L: 4 }, d1: { a: -1, L: 3 }, d2: { a: -.5, L: 4 } };
  const f = (k, x) => K[k].a * x * x + 0;
  /** x が p から q まで動くときの y の範囲 [最小, 最大]（p≦q）。途中で 0 を通れば、そこで折り返す */
  const span = (k, p, q) => { const e = [f(k, p), f(k, q)]; if (p < 0 && q > 0) e.push(0); return [Math.min(...e), Math.max(...e)]; };
  /** ends: 両端の y の値（p, q の順）。band: 両端の値だけで作った範囲。y: 正しい変域。zero: 変域に 0 をふくむ。turn: 途中で折り返す。miss: band からぬけている範囲（なければ null） */
  const solve = (k, p, q) => {
    const ends = [f(k, p), f(k, q)], band = [Math.min(...ends), Math.max(...ends)], y = span(k, p, q), turn = p < 0 && q > 0;
    return { ends, band, y, zero: p <= 0 && q >= 0, turn, miss: turn ? K[k].a > 0 ? [0, band[0]] : [band[1], 0] : null, out: turn ? Math.min(-p, q) : 0 };
  };
  /** 点が p から q まで動く道すじ。u: 0〜1。途中で折り返すときは、x=0 で少し止まる */
  const run = (p, q, u) => {
    const e = (a, b) => { const x = MA.clamp((u - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, A = .08, B = .94, H = .07;
    if (!(p < 0 && q > 0)) return p + (q - p) * e(A, B);
    const m = A + (B - A - H) * -p / (q - p); return p - p * e(A, m) + q * e(m + H, B);
  };
  return { K, f, span, solve, run };
})();
