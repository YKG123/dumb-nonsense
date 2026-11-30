// Lanternwitch — MAP-ONLY signature LANDMARKS, batch 2 (engine: js/setpiece.js; templates js/data/mapdefs_signature.js). Local frame:
// u along the front (0..w, left -> right on screen), v away from the player (0 = front), z up.
//   bt_belfry      (belltower_keep / node 'bell')   the great bell's belfry: a stone dais, two vine-wrapped brick piers; the bell itself
//                                                   hangs between them, drawn live by js/zonefx.js (kind 'bell': hit it to ring it)
//   dp_altar       (downpour_temple / node 'alt')   the altar of the two crosses: a red cross and a blue one over a stepped altar
//   pr_crane       (harbour_pier / node 'y2')       a quay crane: rail footings + the crane itself (a big sprite, prop_pr_crane)
//   sb_pod         (the_seedbed / node 'pod')       the great seed: a goo mound with a toothed maw (its two huge eyes are live fx)
//   sh_crystal_a/b (the_shardworks / 'cr1' 'cr2')  great crystals: faceted prisms (ramp 'crys': they refract, js/zonefx.js)
//   fs_skullwall   (wooden_fortress / node 'gs')    a giant skull of silver studded blocks set in crimson brick
(function () {
  const LW = window.LW, SP = LW.SP, vn = LW.vn, hash = LW.hash, fr = SP.fr, inR = SP.inR, reg = LW.Setpiece.reg;
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const TH = id => LW.Themes.get(id) || {};

  // ------------------------------------------------------------------------------------------------ THE BELFRY
  {
    const W = 7, D = 5, DAIS = .45, PL = [1.2, 2, 1.95, 3.05], PR = [5, 5.8, 1.95, 3.05], PH = 4;
    const h = (u, v) => { if (inR(u, v, PL[0], PL[2], PL[1], PL[3]) || inR(u, v, PR[0], PR[2], PR[1], PR[3])) return PH; if (inR(u, v, .4, .6, 6.6, 4.4)) return DAIS; return 0; };
    reg('bt_belfry', { landmark: true, mapdef: 'belltower_keep', node: 'bell', w: W, d: D,
      get ramps() { return TH('belltower').ramps; },
      h,
      shade(o, u, v, z, face) { const H = h(u, v), V = vn(u * .6 + 3, v * .6);
        if (z < .02 && H < .1) { set(o, (Math.floor(u) + Math.floor(v)) & 1 ? 'chkA' : 'chkB', .5 + .1 * hash(Math.floor(u), Math.floor(v))); return; }
        if (face === 0) { if (H >= PH) { set(o, 'brick', .7); if (V > .5) set(o, 'vine', .4 + .3 * o.hp); return; }
          const d = Math.hypot(u - 3.5, v - 2.5); set(o, (Math.floor(u * 2) + Math.floor(v * 2)) & 1 ? 'chkA' : 'chkB', .62); if (Math.abs(d - 1.4) < .08) set(o, 'gold', .7); if (d < .25) set(o, 'gold', .5); return; }
        if (H >= PH) { const pu = face === 1 ? u : v; Pat(o, pu, z); if (vn(pu * 3.1, z * .8 + u) + V * .5 > .9 || z > PH - .5 * (1 + V)) { set(o, 'vine', .25 + .4 * vn(pu * 7, z * 7)); if (o.hp > .9) set(o, 'leaf', .7); } return; }
        LW.Pat.brick(u + v, z * 3, o, 'brick'); o.s *= .8; if (z > DAIS - .06) set(o, 'gold', .6); },
      lights: [{ u: 3.5, v: 2.5, z: 2.6, col: '#ffd070', r: 70, a: .3 }] });
    function Pat(o, u, z) { LW.Pat.brick(u, z, o, 'brick'); }
  }

  // ------------------------------------------------------------------------------------------------ THE ALTAR OF THE TWO CROSSES
  // two great steles on a stepped altar, a cross inlaid in each glowing face (a heightfield cannot overhang, so the crosses are
  // inlays: blood in the red stele, water in the blue one)
  {
    const W = 9, D = 5, ST = [[1.2, 4], [5, 7.8]], SV = [2.2, 3], SH = 4.2;
    const h = (u, v) => { for (const [a, b] of ST) if (inR(u, v, a, SV[0], b, SV[1])) return SH; if (inR(u, v, .9, 1.4, 8.1, 3.6)) return .6; if (inR(u, v, .3, .5, 8.7, 4.5)) return .3; return 0; };
    const crossAt = (u, z, a, b) => { const cu = (a + b) / 2, w = b - a; return (Math.abs(u - cu) < w * .09 && z > 1.2 && z < SH - .35) || (Math.abs(z - (SH - 1.2)) < .22 && Math.abs(u - cu) < w * .36); };
    reg('dp_altar', { landmark: true, mapdef: 'downpour_temple', node: 'alt', w: W, d: D,
      get ramps() { return TH('downpour').ramps; }, emissive: ['blood', 'water'],
      h,
      shade(o, u, v, z, face) { const red = u < 4.5, H = h(u, v), st = red ? 'redst' : 'bluest';
        if (z < .02 && H < .1) { set(o, st, .5); return; }
        if (H >= SH) { const [a, b] = red ? ST[0] : ST[1];
          if (face === 1 && crossAt(u, z, a, b)) { set(o, red ? 'blood' : 'water', .72 + .2 * Math.sin(z * 6)); o.raw = 1; return; }
          if (face === 1 && (crossAt(u - .12, z, a, b) || crossAt(u + .12, z, a, b) || crossAt(u, z + .12, a, b))) { set(o, 'gold', .75); return; }
          if (face === 0) { set(o, st, .8); return; } LW.Pat.brick(face === 1 ? u : v, z, o, st); o.s *= .9; if (z > SH - .12) set(o, 'gold', .6); return; }
        if (face === 0) { set(o, st, H > .5 ? .72 : .55); if (Math.abs(u - 4.5) < .12) set(o, 'gold', .8); return; }
        set(o, st, .45); if (z > H - .06) set(o, 'gold', .65); },
      lights: [{ u: 2.6, v: 1.6, z: 2.6, col: '#ff3040', r: 80, a: .5 }, { u: 6.4, v: 1.6, z: 2.6, col: '#40c8ff', r: 80, a: .5 }] });
  }

  // ------------------------------------------------------------------------------------------------ THE QUAY CRANE
  {
    const W = 7, D = 4, h = (u, v) => (inR(u, v, .6, .8, 1.8, 3.2) || inR(u, v, 5.2, .8, 6.4, 3.2)) ? .45 : 0;
    reg('pr_crane', { landmark: true, mapdef: 'harbour_pier', node: 'y2', w: W, d: D,
      get ramps() { return TH('pier').ramps; },
      h,
      shade(o, u, v, z, face) { const H = h(u, v);
        if (H < .1) { set(o, 'conc', .45 + .08 * vn(u * 3, v * 3)); if (Math.abs(v - 1.2) < .06 || Math.abs(v - 2.8) < .06) set(o, 'steel', .7); return; }   // crane rails
        if (face === 0) { set(o, 'yellow', .6); if (fr((u + v) * 2) < .5) set(o, 'dark', .5); return; }   // hazard-striped footings
        set(o, 'yellow', .45); if (fr((u + z) * 2.5) < .5) set(o, 'dark', .4); },
      deco: [{ spr: 'prop_pr_crane', u: 3.5, v: 2, z: 0, fade: true }],
      lights: [{ u: 3.5, v: 2, z: 5, col: '#ffd890', r: 80, a: .35 }] });
  }

  // ------------------------------------------------------------------------------------------------ THE GREAT SEED
  {
    const W = 9, D = 6, h = (u, v) => { const du = (u - 4.5) / 3.6, dv = (v - 3.4) / 2.4, q = Math.abs(du) + Math.abs(dv) * .9; return q < 1 ? 1.2 + 2.2 * (1 - q) + .25 * vn(u * 1.3, v * 1.3) : 0; };
    reg('sb_pod', { landmark: true, mapdef: 'the_seedbed', node: 'pod', w: W, d: D,
      get ramps() { return TH('seedbed').ramps; },
      h,
      shade(o, u, v, z, face) { const H = h(u, v);
        if (H < .1) { set(o, 'goo', .35 + .2 * vn(u * 2, v * 2)); return; }
        if (face === 0) { set(o, 'goo', .45 + .35 * LW.Pat.slope(o.x, o.y) * .6 + .1 * vn(u * 4, v * 4)); if (vn(u * 3 + 7, v * 3) > .7) set(o, 'goo', .9); return; }
        // the maw: a wide toothed slit across the front
        if (face === 1 && Math.abs(z - 1.4) < .38 && Math.abs(u - 4.5) < 2.6) { const t = fr(u * 2.2), tooth = z > 1.4 ? (1.78 - z) / .38 > Math.abs(t - .5) * 2 : (z - 1.02) / .38 > Math.abs(t - .5) * 2;
          if (Math.abs(z - 1.4) < .06) { set(o, 'mouth', .2); return; } if (tooth) { set(o, 'teeth', .8 - Math.abs(t - .5)); return; } set(o, 'mouth', .45); return; }
        set(o, 'goo', .3 + .25 * vn(u * 3, z * 3)); },
      lights: [{ u: 4.5, v: 2, z: 2, col: '#40f080', r: 90, a: .35 }] });
  }

  // ------------------------------------------------------------------------------------------------ GREAT CRYSTALS
  // hexagonal prisms with pointed tops: (cu, cv) centre, r radius, H shaft height, P point height
  const prism = (u, v, cu, cv, r, H, P) => { const du = u - cu, dv = v - cv, a = Math.atan2(dv, du), sec = Math.PI / 3, k = Math.cos(sec / 2) / Math.cos(((a % sec) + sec) % sec - sec / 2), d = Math.hypot(du, dv) / (r * k);
    return d < 1 ? H + P * (1 - d) : 0; };
  const crysShade = (o, u, v, z, face, list) => { let best = null, bh = 0; for (const c of list) { const hh = prism(u, v, ...c); if (hh > bh) { bh = hh; best = c; } }
    if (!best) { set(o, 'dust', .45 + .2 * vn(u * 4, v * 4)); if (o.hp > .97) set(o, 'crys', .9); return; }
    const a = Math.atan2(v - best[1], u - best[0]), facet = Math.floor((a + Math.PI) / (Math.PI / 3));
    set(o, 'crys', face === 0 ? .55 + .08 * facet + (z > best[3] ? .2 : 0) : .3 + .1 * ((facet + (face === 1 ? 0 : 3)) % 6)); if (o.hp > .96) set(o, 'crys', 1); };
  {
    const L = [[2.2, 2.6, 1.1, 3.6, 1.6], [4.6, 2.2, .8, 2.6, 1.2], [3.6, 3.6, .7, 1.8, 1]];
    reg('sh_crystal_a', { landmark: true, mapdef: 'the_shardworks', node: 'cr1', w: 7, d: 5,
      get ramps() { return TH('shardfield').ramps; },
      h: (u, v) => Math.max(...L.map(c => prism(u, v, ...c))),
      shade(o, u, v, z, face) { crysShade(o, u, v, z, face, L); },
      lights: [{ u: 3, v: 2.6, z: 3, col: '#a0e0ff', r: 90, a: .45 }] });
    const L2 = [[3.4, 3, 1.3, 4.4, 2], [1.6, 2, .7, 2.2, 1], [5.4, 2.4, .8, 2.8, 1.2], [4.6, 4.4, .6, 1.6, .9]];
    reg('sh_crystal_b', { landmark: true, mapdef: 'the_shardworks', node: 'cr2', w: 7, d: 6,
      get ramps() { return TH('shardfield').ramps; },
      h: (u, v) => Math.max(...L2.map(c => prism(u, v, ...c))),
      shade(o, u, v, z, face) { crysShade(o, u, v, z, face, L2); },
      lights: [{ u: 3.4, v: 3, z: 3.5, col: '#c0f0ff', r: 110, a: .5 }, { u: 5.4, v: 2.4, z: 1, col: '#ff4050', r: 30, a: .3 }] });
  }

  // ------------------------------------------------------------------------------------------------ THE SKULL WALL
  // a 9 x 9 skull nailed together from pale painted boards (each block a board offcut, set a little crooked) on a wall of odd planks
  {
    const SK = ['.#######.', '#########', '##..#..##', '#...#...#', '##.###.##', '#########', '.##.#.##.', '.#######.', '..#.#.#..'];
    const W = 11, D = 3, FH = 4.6, BH = (FH - .5) / 9;
    const blk = (u, z) => { const i = Math.floor(u - 1), sh = (LW.hash(i, 7) - .5) * .25, j = Math.floor((FH - z + sh * (u - 1 - i)) / BH); return i >= 0 && i < 9 && j >= 0 && j < 9 && SK[j][i] === '#' ? [i, j] : null; };
    const h = (u, v) => inR(u, v, .2, .3, 10.8, 2.7) ? (v < 1.4 ? .5 : FH - .3 * LW.hash(Math.floor(u * 2), 3)) : 0;
    const boards = (o, a, z, salt) => { const k = Math.floor(a * 2.2), f = fr(a * 2.2); set(o, ['wood', 'wgrey', 'wred'][(LW.hash(k, salt) * 3) | 0], .32 + .2 * LW.hash(k, salt + 1)); if (f < .08) set(o, 'dark', .1); };
    reg('fs_skullwall', { landmark: true, mapdef: 'wooden_fortress', node: 'gs', offR: [0, -1.1], off: [0, D / 2], w: W, d: D,
      get ramps() { return TH('fortress').ramps; },
      h,
      shade(o, u, v, z, face) { const H = h(u, v);
        if (z < .02 && H < .1) { boards(o, u + v, 0, 3); return; }
        if (face === 0) { boards(o, u, 0, H > 1 ? 9 : 5); if (H < 1 && fr(u * 2) < .3) set(o, 'candle', .7); return; }
        if (face === 1 && z > .5) { const b = blk(u, z); if (b) { const a = fr(u), c = fr((FH - z) / BH); set(o, 'silver', .55 + .2 * LW.hash(b[0], b[1]) + (c < .1 ? .15 : a > .9 ? -.2 : 0)); if (a > .4 && a < .52 && c > .4 && c < .55) set(o, 'dark', .2); return; }   // + a nail in each board
          boards(o, u, z, 21); if (Math.abs(z - 1.2 - (u - 5.5) * .04) < .07) set(o, 'wgrey', .5); return; }
        boards(o, face === 1 ? u : v, z, 31); },
      deco: [{ spr: 'prop_fs_candles', u: 2, v: .8, z: .5 }, { spr: 'prop_fs_candles2', u: 9, v: .8, z: .5 }, { spr: 'prop_fs_brace', u: .6, v: 1.6, z: 0 }],
      lights: [{ u: 5.5, v: .6, z: 2.5, col: '#ffb060', r: 80, a: .4 }] });
  }
})();
