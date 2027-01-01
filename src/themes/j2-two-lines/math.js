/* 連立方程式の解と2直線の交点：計算だけ。表示は view.js
   式は px+qy=r の [p,q,r]。① はいつも x+y=5 */
MA.math['j2-two-lines'] = (() => {
  const EPS = 1e-9, ONE = [1, 1, 5];
  /** ② の式。one: 1点で交わる／none: 平行／all: 重なる */
  const K = { one: [2, -1, 1], none: [2, 2, 4], all: [2, 2, 10] };
  const lhs = (e, x, y) => e[0] * x + e[1] * y, ok = (e, x, y) => Math.abs(lhs(e, x, y) - e[2]) < EPS;
  /** y について解いた形の [傾き, 切片] と、x での y */
  const form = e => [-e[0] / e[1] + 0, e[2] / e[1]], at = (e, x) => { const [a, b] = form(e); return a * x + b + 0; };
  /** 2つの直線の位置と交点。kind は K のキーと同じ */
  const meet = (e, f) => { const [a, b] = form(e), [c, d] = form(f); if (Math.abs(a - c) < EPS) return { kind: Math.abs(b - d) < EPS ? 'all' : 'none', p: null }; const x = (d - b) / (a - c); return { kind: 'one', p: [x + 0, a * x + b + 0] }; };
  /** lo≦x≦hi, yl≦y≦yh で、1/n ごとの点のうち式が成り立つもの（全部の点を代入して調べる） */
  const hits = (e, n, lo, hi, yl, yh) => { const o = []; for (let i = Math.ceil(lo * n - EPS); i <= hi * n + EPS; i++) for (let j = Math.ceil(yl * n - EPS); j <= yh * n + EPS; j++) if (ok(e, i / n, j / n)) o.push([i / n + 0, j / n + 0]); return o; };
  const ease = (u, a, b) => { const x = MA.clamp((u - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /** 段階 n に入る動き（u: 0〜1）での、点 P の (x, y) と、くらべる所 v。u=1 が、その段階で止まる所 */
  const WAY = { one: [[0, 5], [2, 3]], none: [[1, 4], [1, 1]], all: [[0, 5], [3, 2]] }, V = { one: 2, none: 3, all: 3 };
  const track = (k, n, u) => {
    const go = (A, B, t) => ({ x: A[0] + (B[0] - A[0]) * t, y: A[1] + (B[1] - A[1]) * t });
    const P = n < 6 ? go([1, 2], [1, 4], n < 1 ? 0 : n > 1 ? 1 : ease(u, .35, .9)) : go(...WAY[k], ease(u, .25, .9));
    return { ...P, v: n < 5 ? 0 : n > 5 ? V[k] : V[k] * ease(u, .25, .95) };
  };
  return { ONE, K, lhs, ok, form, at, meet, hits, track };
})();
