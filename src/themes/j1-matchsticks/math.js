/* 正方形を横に n 個つなげた形の棒。1目盛り＝棒1本。計算だけ。表示は view.js
   棒は { k, i, g }。k：T 上の横、B 下の横、V たて。i：左から何番目か（0〜）。g：まとまりの番号 */
MA.math['j1-matchsticks'] = (() => {
  const G = .35, H = .3, DROP = 1.28, MAX = 6, WIDE = MAX + MAX * G; // まとまりの間、上下にはなす間、重なりをのぞく深さ、いちばん多い個数、いちばん広い幅
  const seg = ({ k, i }) => k === 'V' ? [[i, 0], [i, 1]] : k === 'T' ? [[i, 1], [i + 1, 1]] : [[i, 0], [i + 1, 0]];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), S = (k, i, g, o) => ({ k, i, g, ...o });
  /** もとの図の棒 */
  const shape = n => [...each(n, i => S('T', i, 0)), ...each(n, i => S('B', i, 0)), ...each(n + 1, i => S('V', i, 0))];
  /** 数え方ごとの棒。a：左はしの1本と3本ずつ。b：4本ずつ（さかい目の棒は2回出る。2回目が extra）。c：横とたて */
  const sticks = (w, n) => w === 'a' ? [S('V', 0, 0), ...each(n, i => [S('T', i, i + 1), S('B', i, i + 1), S('V', i + 1, i + 1)]).flat()]
    : w === 'b' ? each(n, i => [S('V', i, i, { extra: i > 0 }), S('T', i, i), S('B', i, i), S('V', i + 1, i, { seam: i < n - 1 })]).flat()
      : shape(n).map(s => ({ ...s, g: s.k === 'V' ? 1 : 0 }));
  /** はなした所での、もとの形からのずれ。p：join くっつける、drop のぞく、one 左はしの1本をはなす、set 「3本ずつと1本」に組みかえる（どれも 0〜1） */
  const off = (w, s, p = {}) => { const { join = 0, drop = 0, one = 0, set = 0 } = p, first = s.k === 'V' && s.i === 0, tri = first ? 0 : (s.k === 'V' ? s.i : s.i + 1) * G, mix = (a, b) => a + (b - a) * set;
    if (w === 'a') return [s.g * G, 0];
    if (w === 'b') return [mix(s.g * G * (1 - join), tri), s.extra ? -DROP * drop : 0];
    return [mix(first ? 0 : G * one, tri), mix(s.k === 'T' ? H : s.k === 'B' ? -H : 0, 0)]; };
  /** 式の各部分の本数（ひく分は負の数） */
  const terms = (w, n) => w === 'a' ? [1, 3 * n] : w === 'b' ? [4 * n, n === 1 ? 0 : -(n - 1)] : [2 * n, n + 1];
  const total = n => 3 * n + 1;
  return { G, H, DROP, MAX, WIDE, seg, shape, sticks, off, terms, total };
})();
