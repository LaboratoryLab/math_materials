/* 追いつく・出会うとグラフ：計算だけ。表示は view.js
   家から駅まで D m。弟は時刻 0 に家を出て毎分 V1 m。兄は a 分後に出て毎分 V2 m（ch：家から同じ向きに追う、me：駅から家へ向かう） */
MA.math['j2-speed-graph'] = (() => {
  const D = 1200, V1 = 60, V2 = 120, END = D / V1, RUN = D / V2, clamp = MA.clamp; // END：弟が駅に着く時刻、RUN：兄がかかる時間
  const LAST = { ch: 7, me: 6 };
  /** 時刻 t の、家からの道のり。着いたあとと出る前は動かない */
  const pos1 = t => clamp(V1 * t, 0, D), walk2 = (a, t) => clamp(V2 * (t - a), 0, D), pos2 = (k, a, t) => k === 'ch' ? walk2(a, t) : D - walk2(a, t);
  /** 追いつく（出会う）時刻と場所。弟が駅に着くまでになければ null */
  const cross = (k, a) => { const x = k === 'ch' ? V2 * a / (V2 - V1) : (D + V2 * a) / (V1 + V2); return x > END + 1e-9 ? null : { x, y: V1 * x }; };
  /** 家から p m の所を通る時刻 [弟, 兄]（追う場合） */
  const pass = (a, p) => [p / V1, a + p / V2];
  /** 弟が駅に着くのと同時に兄も着く、兄の出発の時刻 */
  const limit = END - RUN;
  /** 段階 n で止まる時刻 */
  const stop = (k, n, a, p) => {
    const c = cross(k, a), cx = c ? c.x : END;
    if (n < 2) return a; if (n === 2) return END; if (n === 3) return Math.min(END, a + RUN);
    if (n === 4) return k === 'ch' ? (a <= 4 ? a : Math.min(END, 1.5 * a)) : Math.max(6, (a + cx) / 2);
    if (n === 5 || k === 'me') return cx;
    return n === 6 ? Math.max(...pass(a, p)) : END;
  };
  const ease = (u, a, b) => { const x = clamp((u - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lin = (u, a, b) => clamp((u - a) / (b - a), 0, 1), mix = (a, b, w) => a + (b - a) * w;
  /** 段階3の動きの途中で、兄の線をかき終えた時刻（弟が駅に着いたあとも、兄の線は続く） */
  const tau = (a, u) => (a + RUN) * lin(u, .15, .95);
  /** 段階 n に入る動きの途中（u：0〜1）の時刻。歩いている間は一定の速さで進める */
  const track = (k, n, u, a, p) => {
    const S = i => stop(k, i, a, p);
    if (n < 2) return a;
    if (n === 2) return u < .15 ? mix(a, 0, ease(u, 0, .12)) : END * lin(u, .18, .95);
    if (n === 3) return u < .15 ? mix(END, 0, ease(u, 0, .12)) : Math.min(END, tau(a, u));
    if (n === 4) return mix(S(3), S(4), ease(u, 0, .3));
    if (n === 5) return mix(S(4), S(5), lin(u, 0, .65));
    if (k === 'me') return S(6);
    if (n === 6) { const q = pass(a, p), lo = Math.min(...q); return u < .28 ? mix(S(5), lo, ease(u, 0, .25)) : mix(lo, S(6), lin(u, .3, .8)); }
    return mix(S(6), END, ease(u, 0, .22));
  };
  return { D, V1, V2, END, RUN, LAST, limit, pos1, walk2, pos2, cross, pass, stop, track, tau };
})();
