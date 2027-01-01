/* 表を使う確率：計算だけ。表示は view.js
   さいころ：A の目 a（行）、B の目 b（列）の36ます。くじ：N 本のうち 1〜w 番が当たり。A が a 番、B が b 番を引く（a=b のますはない） */
MA.math['j2-dice'] = (() => {
  const N = 5, ALL = 36, S2 = Math.SQRT1_2;
  /** 36ます。s：目の和、k：積んだときに下から何番目か（0から。A の目が大きいますほど下） */
  const CELLS = Array.from({ length: ALL }, (_, i) => { const a = Math.floor(i / 6) + 1, b = i % 6 + 1, s = a + b; return { a, b, s, k: Math.min(6, s - 1) - a }; });
  /** 和が k のますの数、k 以下のますの数 */
  const eq = k => 6 - Math.abs(k - 7), le = k => { let n = 0; for (let j = 2; j <= k; j++) n += eq(j); return n; };
  /** 表の中心から見た (a 行, b 列) の位置（ますの1辺が1、上が正）を、左へ t 回した位置 */
  const spin = (a, b, t) => { const x = b - 3.5, y = 3.5 - a, c = Math.cos(t), s = Math.sin(t); return [x * c - y * s, x * s + y * c]; };
  /** くじの表のます（同じくじの組は入れない） */
  const LOT = Array.from({ length: N * N }, (_, i) => ({ a: Math.floor(i / N) + 1, b: i % N + 1 })).filter(c => c.a !== c.b), NL = LOT.length;
  const winA = w => w * (N - 1), winB = w => w * (w - 1) + (N - w) * w; // B は、A が当たった行と、はずれた行に分けて数える
  /** a 行 b 列のますを、空きます (a, a) を中心に右へ t 回した位置 [列, 行] */
  const turn = (a, b, t) => [a + (b - a) * Math.cos(t), a + (b - a) * Math.sin(t)];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  return { N, ALL, NL, S2, CELLS, LOT, eq, le, spin, winA, winB, turn, gcd };
})();
