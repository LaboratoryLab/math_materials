/* 二次方程式 x²+px=q（p>0, q>0）を、正方形をつくる考えで解く。
   x² の正方形の左に 縦x・横p の長方形をつけ、半分に切って上へ移すと、角が (p/2)² だけ欠けた正方形になる。計算だけ。表示は view.js
   座標：x² の正方形の左下の角が (0,0)。できあがる正方形の下の辺は、数直線の −p/2 から x までに重なる */
MA.math['j3-complete-square'] = (() => {
  const Q = [5, 21], box = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], move = (p, v) => p.map(q => [q[0] + v[0], q[1] + v[1]]);
  const mid = p => [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2], lerp = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  /** h：p の半分、R：できる正方形の面積、r：その1辺、x：正の解、neg：負の解 */
  const make = (p, q) => {
    const h = p / 2, R = q + h * h, r = Math.sqrt(R), x = r - h;
    return { p, q, h, R, r, x, neg: -h - r, x2: box(0, 0, x), bar: box(-p, 0, p, x), left: box(-p, 0, h, x), right: box(-h, 0, h, x), top: box(0, x, x, h), corner: box(-h, x, h), big: box(-h, 0, r) };
  };
  /** 左の半分を正方形の上へ運ぶ途中（u：0〜1）。中心をまっすぐ動かしながら、右まわりに 90° 回す（大きさも形も変わらない） */
  const carry = (r, u) => { const a = mid(r.left), c = lerp(a, mid(r.top), u), w = -Math.PI / 2 * u, C = Math.cos(w), S = Math.sin(w); return r.left.map(([x, y]) => [c[0] + (x - a[0]) * C - (y - a[1]) * S, c[1] + (x - a[0]) * S + (y - a[1]) * C]); };
  /** 点 p が、長方形 q の中か、q から d 以内にあるか */
  const near = (p, q, d) => q.every((a, i) => { const b = q[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L >= -d; });
  /** n=k²m となる最大の k */
  const surd = n => { let k = Math.floor(Math.sqrt(n)); while (n % (k * k)) k--; return { k, m: n / (k * k) }; };
  /** 正確な値。x=(−p±√n)/2、n=p²+4q=k²m。√ が消えるのは m=1 のとき */
  const exact = (p, q) => { const n = p * p + 4 * q; return { p, q, n, ...surd(n), even: p % 2 === 0 }; };
  return { make, carry, near, surd, exact, move, lerp, mid, Q };
})();
