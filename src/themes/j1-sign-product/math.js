/* 負の数×負の数：まっすぐな道を一定の速さで歩く人の、時間と位置。東と、いまより後が正の数 */
MA.math['j1-sign-product'] = (() => {
  const R = MA.round, SPAN = 3;
  /** 位置 km。v：1時間に進む道のり（東が正）、t：時間（いまが0） */
  const pos = (v, t) => R(v * t);
  /** 段階ごとの「止まる時間」と、もう分かっている時間の範囲 */
  const STOP = [0, 1, 3, 0, -1, -3, -3], KNOWN = [[0, 0], [0, 1], [0, 3], [0, 3], [-1, 3], [-3, 3], [-3, 3]];
  /** a から b へ、1時間ごとに少し止まりながら進む。x：0〜1 */
  const walk = (a, b, x) => { const m = Math.abs(b - a); if (!m || x <= 0) return a; if (x >= 1) return b; const u = x * m, k = Math.floor(u), e = MA.clamp((u - k) / .78, 0, 1); return a + Math.sign(b - a) * (k + e * e * (3 - 2 * e)); };
  /** 段階 st・選んだ時間 t のときの、いま見ている時間 now と、記録のある範囲 [lo, hi]。from：動きはじめの時間 */
  const scene = (st, t, from) => {
    const n = Math.ceil(st - 1e-6), x = n ? MA.clamp(st - n + 1, 0, 1) : 1; if (x > 1 - 1e-6) return { n, x: 1, now: t, lo: Math.min(KNOWN[n][0], t), hi: Math.max(KNOWN[n][1], t) };
    const a = from ?? STOP[n - 1], now = walk(a, t, x), K = KNOWN[n - 1]; return { n, x, now, lo: Math.min(K[0], a, now), hi: Math.max(K[1], a, now) };
  };
  /** 時間の符号：0 いまより後　1 いま　2 いまより前 */
  const zone = t => t > 0 ? 0 : t === 0 ? 1 : 2;
  return { SPAN, STOP, KNOWN, pos, walk, scene, zone };
})();
