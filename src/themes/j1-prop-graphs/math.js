/* 比例と反比例のグラフ：計算だけ。表示は view.js */
MA.math['j1-prop-graphs'] = (() => {
  /** 点の間かく（x を何ずつ変えるか）。前の間かくの点は、次の間かくでも全部残る */
  const D = [1, .5, .1, .05, .01], PER = [1, 2, 10, 20, 100];
  /** inv: 反比例か。a: 比例定数。lv: 段階ごとの間かくの番号 */
  const K = {
    p: { inv: false, a: 2, lv: [0, 0, 0, 1, 0, 4] },
    q: { inv: false, a: -.5, lv: [0, 0, 0, 1, 0, 4] },
    r: { inv: true, a: 6, lv: [0, 0, 0, 1, 2, 4, 4] },
    t: { inv: true, a: -6, lv: [0, 0, 0, 1, 2, 4, 4] }
  };
  /** 対応する y。反比例の x=0 は値がない（null） */
  const f = (k, x) => K[k].inv ? x === 0 ? null : K[k].a / x : K[k].a * x + 0;
  /** lo≦x≦hi, |y|≦H にある間かく D[j] の点。x の小さい順。i は 0 から数えた番号 */
  const nodes = (k, j, lo, hi, H) => { const n = PER[j], o = []; for (let i = Math.ceil(lo * n - 1e-9); i <= hi * n + 1e-9; i++) { const x = i / n, y = f(k, x); if (y !== null && Math.abs(y) <= H + 1e-9) o.push([x + 0, y, i]); } return o; };
  /** 間かく D[j] の点を線分で結んだ線の、x での高さ。反比例で 0 をまたぐ所は結ばない（null） */
  const chord = (k, j, x) => { const n = PER[j], v = x * n, i = Math.round(v); if (Math.abs(v - i) < 1e-9) return f(k, i / n); const a = Math.floor(v), p = f(k, a / n), q = f(k, (a + 1) / n); return p === null || q === null ? null : p + (q - p) * (v - a); };
  /** 段階6（反比例）で、点 P の x が動く道すじ。u: 0〜1 */
  const run = u => { const e = (a, b) => { const x = MA.clamp((u - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }; return 2.5 - 2 * e(.32, .58) + 11.5 * e(.66, 1); };
  return { D, PER, K, f, nodes, chord, run };
})();
