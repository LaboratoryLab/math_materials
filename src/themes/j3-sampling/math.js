/* 標本調査：計算だけ。表示は view.js
   乱数は種を固定した列で作る。同じ設定なら、いつ・どの端末で開いても同じ結果になる */
MA.math['j3-sampling'] = (() => {
  /* ---------- 問い1：箱の玉 ---------- */
  const ALL = 500, BLACK = 200, P = BLACK / ALL, NS = [10, 40, 100], TIMES = 50, EX = 5, SEED = 1277;
  /** 数直線の上での、ボール1個の直径。区間 [LO, HI) は、P に近い値とみなす範囲（回数を数える階級） */
  const BALL = .02, LO = .35, HI = .45;
  /** 0以上1未満の疑似乱数列（32ビット整数の足し算とかけ算でかき混ぜる） */
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  /** 0〜N-1 から、かたよりなく n 個を選ぶ（もどさずに1つずつ）。選んだ順に並ぶ */
  const choose = (r, N, n) => { const a = Array.from({ length: N }, (_, i) => i); for (let i = 0; i < n; i++) { const j = i + Math.floor(r() * (N - i)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  /** 箱の中の並び。box[i] が true なら黒玉 */
  const box = (() => { const on = new Set(choose(rng(77), ALL, BLACK)); return Array.from({ length: ALL }, (_, i) => on.has(i)); })();
  const memo = {};
  /** e 番目の実験：n 個を取り出して調べ、もどすことを TIMES 回。pick は取り出した玉の番号、k は黒玉の数、at は積もったボールの [列のまん中, 下から何段目, 段の中の何個目] */
  const draws = (n, e, seed = SEED) => memo[[n, e, seed]] ??= (() => {
    const r = rng(seed * 1000003 + n * 7919 + e * 104729), pick = Array.from({ length: TIMES }, () => choose(r, ALL, n)), k = pick.map(v => v.filter(i => box[i]).length), num = {};
    // 割合は 1/n おき。n=10 は1つの値に4個ずつ並べて積む（となりの値との間をあける）。n=100 は、となりどうしの2つの値（35と36、37と38、…）を1列にまとめる
    const per = Math.max(1, Math.round(.8 / n / BALL)), join = Math.max(1, Math.round(n * BALL));
    const at = k.map(v => { const j = Math.floor((v + join - 1) / join), c = num[j] = (num[j] ?? -1) + 1; return [(j * join - (join - 1) / 2) / n, Math.floor(c / per), c % per]; });
    return { pick, k, at, rows: Math.max(...at.map(a => a[1])) + 1, min: Math.min(...k) / n, max: Math.max(...k) / n, near: k.filter(v => inside(v, n)).length };
  })();
  /** 黒玉の割合 k/n が LO 以上 HI 未満か（整数どうしで比べる） */
  const inside = (k, n) => k * 100 >= LO * 100 * n - 1e-6 && k * 100 < HI * 100 * n - 1e-6;
  /** 5つの実験のどれでも入る、積み上げの段数 */
  const rowsOf = n => Math.max(...Array.from({ length: EX }, (_, i) => draws(n, i + 1).rows));

  /* ---------- 問い2：池の魚 ---------- */
  const MARK = 24, CATCH = 20, COLS = 10, KS = [4, 6, 8];
  /** 標本の中に印が k 匹いるとき、印の割合が池全体でも同じとみた全体の数。p は、COLS 列に並べたときの印の列の数 */
  const fish = k => ({ k, p: k * COLS / CATCH, x: CATCH * MARK / k });
  const pond = {};
  /** 池の中の魚。番号 0〜MARK-1 に印をつける。a は初めの位置、b はもどしてまざったあとの位置（どちらも池を1×1とみた座標）、got は標本の番号（取り出した順） */
  const lake = k => pond[k] ??= (() => {
    const { x } = fish(k), r = rng(90 + k), cols = x > 100 ? 12 : 10, rows = x / cols, spot = i => [(i % cols + (Math.floor(i / cols) % 2 ? .68 : .32) + (r() - .5) * .12) / cols, (Math.floor(i / cols) + .5 + (r() - .5) * .3) / rows];
    const A = choose(r, x, x), at = A.map((_, i) => spot(i)), a = A.map(i => at[i]), tilt = A.map(() => (r() - .5) * .6);
    // もどした魚は、池のどこにも同じくらいいるように、池を MARK 個の区画に分けて1匹ずつ入れる
    const slot = [], used = new Set(), blocks = Array.from({ length: MARK }, () => []); for (let i = 0; i < x; i++) blocks[Math.floor(i * MARK / x)].push(i);
    const perm = choose(r, MARK, MARK); perm.forEach((q, i) => { const s = blocks[q][Math.floor(r() * blocks[q].length)]; slot[i] = s; used.add(s); });
    // ほかの魚はもとの所にいて、場所を取られた魚だけが、空いた所へ移る
    const free = A.filter(i => !used.has(i) && A.indexOf(i) < MARK); for (let i = MARK; i < x; i++) slot[i] = used.has(A[i]) ? free.pop() : A[i];
    const b = slot.map(i => at[i]);
    const got = [...choose(r, MARK, k), ...choose(r, x - MARK, CATCH - k).map(i => i + MARK)], mix = choose(r, CATCH, CATCH).map(i => got[i]);
    return { a, b, tilt, got: mix };
  })();
  return { ALL, BLACK, P, NS, TIMES, EX, BALL, LO, HI, SEED, rng, choose, box, draws, inside, rowsOf, MARK, CATCH, COLS, KS, fish, lake };
})();
