/* 相対度数と起こりやすさ：計算だけ。表示は view.js
   実験の結果は、種を固定した疑似乱数で作る。いつ・どの端末で開いても同じ結果になる */
MA.math['j1-frequency'] = (() => {
  const G = 3, EX = 6, MAX = 1000, NS = [10, 20, 50, 100, 200, 500, 1000], FAR = 2000;
  /** cap：びんのふた（1：表、0：裏）、die：さいころ（1〜6の目）。p は読み取らせる値、true は乱数で使う割合 */
  const K = { cap: { p: .4, real: .4, seed: 154, hit: v => v === 1 }, die: { p: .17, real: 1 / 6, seed: 49, hit: v => v === 1 } };
  /** 0以上1未満の疑似乱数列（32ビット整数の足し算とかけ算でかき混ぜる） */
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  /** 種 seed の、e 回目の実験・g 班の結果 MAX 回分 */
  const toss = (k, seed, e, g) => { const r = rng(seed * 1000003 + e * 7919 + g * 104729); return Array.from({ length: MAX }, () => k === 'cap' ? (r() < .4 ? 1 : 0) : 1 + Math.floor(r() * 6)); };
  const memo = {};
  /** 結果の列 v と、i 回目までに出た回数 c[i] */
  const run = (k, e, g) => memo[k + e + g] || (memo[k + e + g] = (() => { const v = toss(k, K[k].seed, e, g), c = [0]; v.forEach((x, i) => c.push(c[i] + (K[k].hit(x) ? 1 : 0))); return { v, c }; })());
  /** n 回目までの相対度数 */
  const rel = (k, e, g, n) => run(k, e, g).c[n] / n;
  const all = (k, e, n) => Array.from({ length: G }, (_, g) => rel(k, e, g, n));
  /** いちばん大きい班と小さい班の差 */
  const gap = (k, e, n) => { const r = all(k, e, n); return Math.max(...r) - Math.min(...r); };
  /** N 回投げたときの、出る回数の目安 */
  const guess = (k, N) => MA.round(N * K[k].p, 6);
  return { G, EX, MAX, NS, FAR, K, rng, toss, run, rel, all, gap, guess };
})();
