// Lanternwitch — MAP-ONLY signature LANDMARKS, batch 3 (engine: js/setpiece.js; templates js/data/mapdefs_signature3.js). Local frame:
// u along the front (0..w, left -> right on screen), v away from the player (0 = front), z up.
//   jd_pagoda             (jade_cliffs / node 'pg')        the great shrine: a paved terrace, a stone plinth with jade fret, and on it the
//                                                          pavilion (a big sprite, prop_jd_pagoda: two-tier tiled roof, jade lions, a red shrine)
//   jd_shrine_a / _b      (jade_cliffs / 'sa' 'sb')        little wayside shrines: a plinth with a red pagoda lantern-house on it
(function () {
  const LW = window.LW, SP = LW.SP, vn = LW.vn, hash = LW.hash, fr = SP.fr, inR = SP.inR, reg = LW.Setpiece.reg;
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const TH = id => LW.Themes.get(id) || {};
  const fret = (a, b) => { const A = fr(a) * 4, B = fr(b) * 4, i = Math.floor(A), j = Math.floor(B); return (j === 0) || (i === 0 && j < 3) || (j === 2 && i < 3) || (i === 2 && j > 1 && j < 3); };
  // the paving + plinth shader shared by the shrines: pink flags with a jade border on the ground, fret round the plinth's sides
  const shrine = (W, D, P, PH) => { const h = (u, v) => inR(u, v, P[0], P[1], P[2], P[3]) ? PH : 0; return {
    h,
    shade(o, u, v, z, face) { const H = h(u, v);
      if (H < .1) { const edge = u < .35 || v < .35 || u > W - .35 || v > D - .35; if (edge) { set(o, 'jade', fret(u * 2 + v * 2, (u < .35 || u > W - .35 ? u : v) * 2) ? .7 : .35); return; }
        set(o, 'pave', .5 + .15 * hash(Math.floor(u), Math.floor(v))); if (fr(u) < .06 || fr(v) < .06) o.s -= .15; return; }
      if (face === 0) { set(o, 'pave', .72); if (Math.abs(u - (P[0] + P[2]) / 2) + Math.abs(v - (P[1] + P[3]) / 2) * 1.4 < .5) set(o, 'jade', .6); return; }
      const pu = face === 1 ? u : v; if (z > H - .1) { set(o, 'pave', .8); return; } if (z < .1) { set(o, 'pave', .4); return; }
      set(o, 'jade', fret(pu * 1.8, z * 1.8 + .1) ? .6 : .22); } }; };
  {
    const W = 7, D = 5, P = [1.6, 1.4, 5.4, 3.8], PH = .55, S = shrine(W, D, P, PH);
    reg('jd_pagoda', { landmark: true, mapdef: 'jade_cliffs', node: 'pg', w: W, d: D,
      get ramps() { return TH('jade').ramps; },
      h: S.h, shade: S.shade,
      deco: [{ spr: 'prop_jd_pagoda', u: 3.5, v: 2.6, z: PH, fade: true }],
      lights: [{ u: 3.5, v: 1.8, z: 1.4, col: '#ffb070', r: 80, a: .3 }] });
  }
  for (const [id, node] of [['jd_shrine_a', 'sa'], ['jd_shrine_b', 'sb']]) {
    const W = 3, D = 3, P = [.8, .8, 2.2, 2.2], PH = .4, S = shrine(W, D, P, PH);
    reg(id, { landmark: true, mapdef: 'jade_cliffs', node, w: W, d: D,
      get ramps() { return TH('jade').ramps; },
      h: S.h, shade: S.shade,
      deco: [{ spr: 'prop_jd_minipagoda', u: 1.5, v: 1.5, z: PH, fade: true }],
      lights: [{ u: 1.5, v: 1, z: 1, col: '#ff9050', r: 50, a: .3 }] });
  }
})();
