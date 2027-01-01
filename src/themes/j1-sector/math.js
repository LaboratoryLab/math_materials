/* おうぎ形の弧の長さと面積：計算だけ。長さは cm、角 a は度。中心は原点で、おうぎ形は真上の向きについて左右対称。
   細いおうぎ形は左から 0,1,2,…。偶数番目は上向き、奇数番目は下向きに並べる。動きは回転と平行移動だけ */
MA.math['j1-sector'] = (() => {
  const R = 6, UNIT = 30, PI = Math.PI, rad = d => d * PI / 180;
  /** 30° のおうぎ形で何個分か。円全体は12個分 */
  const parts = a => a / UNIT;
  /** 弧の長さと面積が π の何倍か */
  const arcPi = (a, r = R) => 2 * r * a / 360, areaPi = (a, r = R) => r * r * a / 360;
  const at = (t, r = R, c = [0, 0]) => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  /** おうぎ形の左はし・右はしの半径の向き（ラジアン）と、いちばん下の高さ */
  const ends = a => ({ left: rad(90 + a / 2), right: rad(90 - a / 2), low: Math.min(0, R * Math.cos(rad(a / 2))) });
  /** 中心 c、真ん中の向き t、中心角 th のおうぎ形の点。初めが中心、次が左まわりに進んだ側のはし */
  const wedge = ({ c, t }, th, m = 12) => [c, ...MA.range(0, m).map(i => at(t + th / 2 - th * i / m, R, c))];
  /** n 個に分けて並べた形の寸法。o は並べた形の真ん中。s は1個ぶんの横のずれ、h は上下の中心の高さの差 */
  const row = (a, n) => { const th = rad(a) / n, s = R * Math.sin(th / 2), h = R * Math.cos(th / 2); return { th, s, h, w: (n + 1) * s, tall: 2 * R - h }; };
  /** i 番目の細いおうぎ形の位置。u=0：もとのおうぎ形の中、u=1：並べた所。真ん中の点をまっすぐ動かしながら回す */
  const pose = (a, n, i, u, o) => {
    const { th, s, h } = row(a, n), t0 = rad(90 + a / 2) - (i + .5) * th, up = i % 2 === 0, t1 = up ? PI / 2 : t0 >= PI / 2 - 1e-9 ? 3 * PI / 2 : -PI / 2, t = t0 + (t1 - t0) * u;
    const c1 = [o[0] + (i - (n - 1) / 2) * s, o[1] + (up ? -h / 2 : h / 2)], m0 = at(t0, R / 2), m1 = at(t1, R / 2, c1), m = [0, 1].map(k => m0[k] + (m1[k] - m0[k]) * u);
    return { c: at(t, -R / 2, m), t, up };
  };
  /** 縦 r、横 ℓ/2 の長方形（並べた形と真ん中をそろえる） */
  const rect = (a, o) => { const w = arcPi(a) * PI / 2; return [[o[0] - w / 2, o[1] - R / 2], [o[0] + w / 2, o[1] - R / 2], [o[0] + w / 2, o[1] + R / 2], [o[0] - w / 2, o[1] + R / 2]]; };
  return { R, UNIT, rad, parts, arcPi, areaPi, at, ends, wedge, row, pose, rect };
})();
