// Lanternwitch — MAP-ONLY signature LANDMARKS (engine: js/setpiece.js). Bound to their templates with `mapdef`, so they stand in every
// map drawn from them. Local frame: u along the front (0..w, left -> right on screen), v away from the player (0 = front), z up.
//   esports_stage   (esports_arena / node 'b')     the finals stage: two opposing team desks, the screen wall, side towers, the trophy
//   mj_grandtable   (mahjong_parlor / node 'grand') the golden championship autotable, a giant dragon tile turning over it
//   carpet_loom     (carpet_bazaar / node 'loom')   the great loom, a carpet half woven on it, the weaver's bench, baskets of yarn
(function () {
  const LW = window.LW, SP = LW.SP, vn = LW.vn, hash = LW.hash, fr = SP.fr, inR = SP.inR, reg = LW.Setpiece.reg;
  const ink = (str, a, z, a0, z0, px) => { const i = Math.floor((a - a0) / (px * 4)); if (a < a0 || i < 0 || i >= str.length) return false;
    const cx = Math.floor((a - a0) / px) - i * 4, cy = 4 - Math.floor((z - z0) / px); if (cx > 2 || cy < 0 || cy > 4) return false; const f = LW.FONT && LW.FONT[str[i]]; return !!(f && f[cy * 3 + cx] === '1'); };
  const textW = (str, px) => str.length * 4 * px - px;
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const TH = id => LW.Themes.get(id) || {};

  // ------------------------------------------------------------------------------------------------ THE FINALS STAGE
  {
    const W = 15, D = 7, DECK = .5, DL = [3.6, 4.9], DR = [10.1, 11.4], MV = [[1.7, 2.3], [2.5, 3.1], [3.3, 3.9]];
    const mon = (u, v, x0, x1) => u >= x0 && u < x1 && MV.some(([a, b]) => v >= a && v < b);
    const h = (u, v) => {
      if (inR(u, v, 2.5, 6, 12.5, 6.9)) return 5;                                                // the screen wall
      if (inR(u, v, 0, 4.6, 2.2, 6.9) || inR(u, v, 12.8, 4.6, 15, 6.9)) return 3.8;               // side towers
      if (mon(u, v, DL[1] - .3, DL[1]) || mon(u, v, DR[0], DR[0] + .3)) return DECK + 1.15;        // monitors
      if (inR(u, v, DL[0], 1.5, DL[1], 4.1) || inR(u, v, DR[0], 1.5, DR[1], 4.1)) return DECK + .45;   // the two team desks
      { const d = Math.hypot(u - 7.5, v - 2.8); if (d < .5) return DECK + .7; }                    // the trophy plinth
      if (inR(u, v, .4, 0, 14.6, 6.9)) return DECK;                                                // the deck
      return 0; };
    reg('esports_stage', { landmark: true, mapdef: 'esports_arena', node: 'b', offR: [0, -1.3], off: [0, D / 2 - .3], w: W, d: D,
      get ramps() { return TH('esports').ramps; }, emissive: ['ledB', 'ledR', 'ledG', 'neon', 'scrG', 'scrP'],
      h,
      shade(o, u, v, z, face) {
        const J = LW.Jumbo, H = h(u, v);
        if (z < .02 && H < .1) { set(o, 'floor', .35 + .1 * hash(Math.floor(u / 2), Math.floor(v / 2))); return; }
        if (face === 0) {
          if (H >= 5) return set(o, 'metal', .5); if (H >= 3.8) return set(o, 'metal', .45);
          if (H > DECK + 1) return set(o, 'dark', .6);
          if (H > DECK + .6) return set(o, 'metal', .8);
          if (H > DECK + .3) { set(o, 'metal', .5); if (Math.abs(fr(v * 1.25) - .5) < .12 && Math.abs(u - (u < 7.5 ? DL[0] + .6 : DR[1] - .6)) < .35) set(o, u < 7.5 ? 'ledR' : 'ledB', .7); return; }   // desks, RGB keyboards
          set(o, 'dark', .55 + (fr(u) < .04 || fr(v) < .04 ? .15 : 0)); if (v < .25) set(o, u < 7.5 ? 'ledR' : 'ledB', .8); return; }   // the gloss-black deck, its LED lip
        if (face === 1) {
          if (H >= 5 && z > DECK) { const a = (u - 2.5) / 10, b = (z - DECK) / (5 - DECK);   // the big screen: the match + the score bar
            if (a < .015 || a > .985 || b < .02 || b > .98) return set(o, 'metal', .7); if (b > .84) { J((a - .2) / .6, (b - .84) / .14, 1, o); if (a < .2 || a > .8) set(o, a < .5 ? 'ledR' : 'ledB', .5); o.raw = 1; return; }
            J(a, b / .84, 0, o); o.raw = 1; return; }
          if (H >= 3.8 && z > .3) { const a = fr((u < 7.5 ? u : u - 12.8) / 2.2), b = (z - .3) / 3.4; if (a < .06 || a > .94 || b < .03 || b > .97) return set(o, u < 7.5 ? 'ledR' : 'ledB', .7); J(a, b, 2, o); o.raw = 1; return; }   // player cams
          if (z <= DECK + .02 && v < .3) { const s = 'GRAND FINALS', px = .07, w = textW(s, px); set(o, 'dark', .4); if (ink(s, u, z, 7.5 - w / 2, .1, px)) set(o, 'ledG', .95); else if (fr(u * 2) < .5 && z < .06) set(o, u < 7.5 ? 'ledR' : 'ledB', .7); o.raw = 1; return; }
          if (H > DECK + .3 && H < DECK + .6) { set(o, u < 7.5 ? 'seatR' : 'seatB', .55); if (Math.abs(z - DECK - .25) < .05) set(o, u < 7.5 ? 'ledR' : 'ledB', .8); return; }
          return set(o, 'metal', .45); }
        // face 2: the side seen on the right. The red team's monitors face this way (their screens); the blue team's show their backs
        if (H > DECK + 1 && H < 2) { if (u < 7.5) { const m = MV.find(([a, b]) => v >= a && v < b), a = m ? (v - m[0]) / (m[1] - m[0]) : 0, b = (z - DECK - .55) / .6;
            if (b > 0 && b < 1 && a > .08 && a < .92) { J(1 - a, b, (Math.floor(v * 3) & 1) ? 0 : 2, o); o.raw = 1; return; } return set(o, 'dark', .5); }
          set(o, 'dark', .45); if (Math.abs(z - DECK - .85) < .1 && Math.abs(fr(v * 1.25) - .5) < .1) set(o, 'ledB', .6); return; }
        if (H >= 3.8) { set(o, 'metal', .35); if (fr(z * 2) < .1) set(o, 'neon', .6); return; }
        set(o, 'metal', .35); },
      deco: [0, 1, 2].map(i => ({ spr: 'prop_es_chairR', u: 3.1, v: MV[i][0] + .3, z: DECK })).concat([0, 1, 2].map(i => ({ spr: 'prop_es_chairB', u: 11.9, v: MV[i][0] + .3, z: DECK })),
        [{ spr: 'prop_es_trophy', u: 7.5, v: 2.8, z: DECK + .7, glow: true, light: ['#ffe070', 40, .55] }]),
      lights: [{ u: 7.5, v: 6.2, z: 3, col: '#6aa8ff', r: 150, a: .35 }, { u: 3.5, v: 3, z: 2, col: '#ff4060', r: 70, a: .4 }, { u: 11.5, v: 3, z: 2, col: '#4080ff', r: 70, a: .4 },
        { u: 7.5, v: 2.8, z: 2, col: '#fff0c0', r: 46, a: .4 }] });
  }

  // ------------------------------------------------------------------------------------------------ THE GRAND TABLE
  {
    const W = 7, C = 3.5;
    const h = (u, v) => { const du = u - C, dv = v - C, m = Math.max(Math.abs(du), Math.abs(dv));
      if (m < 1.9) { if (m < .45) return 1.05 + .3 * Math.sqrt(Math.max(0, 1 - m / .45)); if (m > 1.2 && m < 1.55) return 1.4; return .95; }   // the table, its walls of tiles, the dice dome
      if ((Math.abs(du) < .5 && Math.abs(dv) > 2.2 && Math.abs(dv) < 3.1) || (Math.abs(dv) < .5 && Math.abs(du) > 2.2 && Math.abs(du) < 3.1)) return Math.abs(du) > 2.85 || Math.abs(dv) > 2.85 ? 1.3 : .6;   // four thrones
      for (const [x, y] of [[.5, .5], [6.5, .5], [.5, 6.5], [6.5, 6.5]]) if (Math.hypot(u - x, v - y) < .28) return 2.8;   // lantern posts
      return 0; };
    reg('mj_grandtable', { landmark: true, mapdef: 'mahjong_parlor', node: 'grand', w: W, d: W,
      get ramps() { return TH('mahjong').ramps; }, emissive: ['paper', 'neon', 'neonC'],
      h,
      shade(o, u, v, z, face) { const H = h(u, v), du = u - C, dv = v - C, m = Math.max(Math.abs(du), Math.abs(dv));
        if (H < .1) { set(o, 'carp', .5 + .05 * vn(u * 3, v * 3)); if (Math.abs(Math.hypot(du, dv) - 3.3) < .06) set(o, 'gold', .6); return; }   // carpet + a gold ring inlaid round the table
        if (H > 2) { set(o, 'red', face === 0 ? .7 : .5); if (z > 2.5) set(o, 'gold', .7); return; }
        if (m >= 1.9) { set(o, face === 0 ? 'red' : 'red', face === 0 ? .65 : .45); if (z > .55 && z < .62) set(o, 'gold', .75); return; }   // thrones
        if (face === 0) { if (m < .45) return set(o, 'gold', .55 + .4 * (1 - m / .45)); if (m > 1.2 && m < 1.55) { const along = Math.abs(du) > Math.abs(dv) ? dv : du; return set(o, fr(along * 3.2) < .12 ? 'ivory' : 'tback', .7); }
          if (m > 1.75) return set(o, 'gold', .75); return set(o, 'felt', .6 + .08 * vn(u * 4, v * 4)); }
        if (z > .95) { const along = face === 1 ? u : v; set(o, 'ivory', .85); if (fr(along * 3.2) < .1) set(o, 'tback', .5); if (z > 1.32) set(o, 'tback', .6); return; }   // tile faces, green backs on top
        set(o, 'lacq', .45 + .1 * vn(u * 3, z * 4)); if (Math.abs(z - .7) < .05 || Math.abs(z - .2) < .03) set(o, 'gold', .75); },
      deco: [{ spr: 'prop_mj_bigtile', u: C, v: C, z: 2.6, glow: true, fps: .6, dk: 2 }].concat([[.5, .5], [6.5, .5], [.5, 6.5], [6.5, 6.5]].map(([u, v]) => ({ spr: 'prop_mj_lantern', u, v, z: 1.4, glow: true }))),
      lights: [{ u: C, v: C, z: 3, col: '#ffe0a0', r: 110, a: .4 }, { u: C, v: C, z: 1.3, col: '#f0c860', r: 36, a: .5 }].concat([[.5, .5], [6.5, .5], [.5, 6.5], [6.5, 6.5]].map(([u, v]) => ({ u, v, z: 3, col: '#ff6040', r: 40, a: .45, flick: .2 }))) });
  }

  // ------------------------------------------------------------------------------------------------ THE GREAT LOOM
  {
    const W = 9, D = 3, U0 = 1.1, U1 = 7.9, RUG = { st: 0, pal: 1 };
    const h = (u, v) => {
      if ((inR(u, v, .4, 1, 1.1, 2.2) || inR(u, v, 7.9, 1, 8.6, 2.2))) return 3.3;    // the posts
      if (inR(u, v, U0, 1.35, U1, 1.75)) return 3.05;                                // the warp + the carpet on it
      if (inR(u, v, 2.6, .15, 6.4, .7)) return .45;                                  // the weaver's bench
      if (Math.hypot(u - 1.2, v - .55) < .38 || Math.hypot(u - 7.8, v - .55) < .38) return .42;   // yarn baskets
      return 0; };
    reg('carpet_loom', { landmark: true, mapdef: 'carpet_bazaar', node: 'loom', w: W, d: D,
      get ramps() { return TH('carpets').ramps; },
      h,
      shade(o, u, v, z, face) { const H = h(u, v), R = LW.Rug;
        if (H < .1) { set(o, 'wood', .5 + .1 * vn(u * 4, v * 4)); return; }
        if (H > 3.2) { set(o, 'wood', face === 0 ? .7 : .45 + .1 * vn(z * 3, u)); if (Math.abs(z - .3) < .05 || Math.abs(z - 2.9) < .05) set(o, 'brass', .7); return; }
        if (H > 3) { if (face === 0 || z > 2.75) return set(o, 'wood', face === 0 ? .65 : .5); if (z < .28) return set(o, 'wood', .45);   // the beams
          if (face !== 1) return set(o, 'wood', .4);
          if (z < 1.65) { if (Math.abs(z - 1.62) < .03) return set(o, 'wg', .8); R.paint(u - U0, z - .28, U1 - U0, 3, RUG.st, R.PALS[RUG.pal], o) || set(o, 'wi', .6); return; }   // the woven part, the weft at the fell
          if (fr(u * 9) < .4) { set(o, 'wi', .7 - (z - 1.65) * .08); return; } set(o, 'dark', .25); return; }   // the warp threads
        if (H > .43 && H < .5) { set(o, 'wood', face === 0 ? .6 : .4); return; }
        // yarn baskets: wicker sides, balls of wool on top
        if (face === 0) { const k = Math.floor((u + v) * 3) % 4; set(o, ['wr', 'wb', 'wg', 'wt'][k], .6 + .2 * Math.sin((u - v) * 12)); return; }
        set(o, 'wg', .4 + (fr(z * 8) < .3 ? .15 : 0)); },
      deco: [{ spr: 'prop_lantern_brass', u: .2, v: .3, z: 0, glow: true, light: ['#ffc060', 34, .5] }, { spr: 'prop_lantern_brass', u: 8.8, v: .3, z: 0, glow: true, light: ['#ffc060', 34, .5] }],
      lights: [{ u: 4.5, v: .5, z: 2.5, col: '#ffd8a0', r: 90, a: .35 }] });
  }
})();
