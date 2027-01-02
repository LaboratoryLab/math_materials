/* 負の数×負の数：どの説明でも使う数だけ。a：かけられる数、b：かける数（整数） */
MA.math['j1-sign-product'] = (() => {
  const prod = (a, b) => MA.round(a * b);
  /** 積の符号：0 符号が同じ（正の数）　1 符号がちがう（負の数）　2 どちらかが 0 */
  const zone = (a, b) => !a || !b ? 2 : (a > 0) === (b > 0) ? 0 : 1;
  /** 説明の道すじの種類。nn：負×負、pn：正×負、plus：かける数が正の数、a0：かけられる数だけが 0、b0：かける数が 0 */
  const kind = (a, b) => !b ? 'b0' : !a ? 'a0' : b > 0 ? 'plus' : a < 0 ? 'nn' : 'pn';
  /** 数の並び：かける数の列 subs（1 ずつへらす）。known：知っているかけ算（かける数が 0 以上）の行の数。zero：0 をかける行。goal：求めたい行 */
  const rows = b => { const subs = MA.range(Math.min(b, 0), Math.max(b, 2)).reverse(); return { subs, known: subs.filter(m => m >= 0).length, zero: subs.indexOf(0), goal: subs.indexOf(b) }; };
  /** from から to へ、1つごとに少し止まりながら進む。x：0〜1 */
  const walk = (from, to, x) => { const m = Math.abs(to - from); if (!m || x <= 0) return from; if (x >= 1) return to; const u = x * m, k = Math.floor(u), e = MA.clamp((u - k) / .78, 0, 1); return from + Math.sign(to - from) * (k + e * e * (3 - 2 * e)); };
  /** 歩く人：段階 st での、歩く人の速さ w、いま見ている時間 now、見おわった時間の範囲 [lo, hi]。負×負 だけは、前半が東へ歩く人（速さ -a）、後半が西へ歩く人 */
  const trip = (a, b, st) => {
    const s = (w, now, lo, hi) => ({ w, now, lo: Math.min(lo, now), hi: Math.max(hi, now) }), x = i => MA.clamp(st - i + 1, 0, 1), n = -b;
    if (kind(a, b) !== 'nn') return s(a, walk(0, b, x(1)), 0, 0);
    return st <= 2 ? s(-a, walk(n, b, x(1)), 0, n) : s(a, walk(0, b, x(4)), 0, 0);
  };
  return { prod, zone, kind, rows, walk, trip };
})();
