// Lanternwitch — SET PIECES for acts 3-8 (engine: js/setpiece.js). Same local frame as the other set piece files:
// u along the facade (0..w, left -> right on screen), v away from the player (0 = facade line), z up. 1 unit = 16 px.
(function () {
  const LW = window.LW, SP = LW.SP, P = LW.Pat, vn = LW.vn, hash = LW.hash, fr = SP.fr, box = SP.box, inR = SP.inR, clamp = LW.clamp;
  const reg = LW.Setpiece.reg;
  const lit = (o, ramp, base = .25, k = .55) => { o.m = ramp; o.s = base + k * P.slope(o.x, o.y) + (o.hp - .5) * .05; };
  // battered (sloped-wall) block: full height h inside, sloping down over `m` tiles at the edges
  const batter = (u, v, u0, v0, u1, v1, h, m) => { if (u < u0 || u >= u1 || v < v0 || v >= v1) return 0; const e = Math.min(u - u0, u1 - u, v - v0, v1 - v); return h * Math.min(1, e / m); };

  // ================================================================================================ ACT 3: the cruise ship
  // THE TRANQUILITY (end of the Amber Reef): the ship's flank from the dock. White hull with porthole rows and a blue stripe, the
  // superstructure stepping back deck by deck, a red-banded funnel, lifeboats. A gangway climbs from the dock to a hull door.
  {
    const W = 27, DOOR = 13.5, HV = 2.4, GW = .65;
    const hullV = u => HV + Math.max(0, 3.2 - u) * .95 + Math.max(0, u - (W - 2.2)) * 1.3;   // the bow / stern curve away
    const hull = (u, v) => v >= hullV(u) && v < 7.4 - Math.max(0, 3 - u) * .6 && u > .3 && u < W - .4 ? 5 : 0;
    const sup = (u, v) => SP.max(box(u, v, 4, 3.4, 22, 9.4, 6.6), box(u, v, 5.5, 4.3, 20.5, 9.4, 8), box(u, v, 7, 5.2, 16.5, 8.6, 9.3));
    const funnel = (u, v) => ((u - 18) / 1) ** 2 + ((v - 7.2) / 1.5) ** 2 < 1 ? 12.4 : 0;
    const gang = (u, v) => Math.abs(u - DOOR) < GW && v >= .5 && v < HV ? .1 + (v - .5) / (HV - .5) * 2.2 : 0;
    const water = (u, v) => v >= .85 && v < HV + 1.2 && !hull(u, v);
    reg('ship_flank', { zone: 'reef', w: W, d: 11, door: DOOR, exitV: .2,
      kind: (u, v, h) => gang(u, v) ? 'wall' : null,
      ramps: {
        hull: ['#141824', '#242a3a', '#3a4258', '#586278', '#7c8698', '#a4acb8', '#cdd2d8', '#eef0f0'],
        stripe: ['#06102a', '#0c1c48', '#163070', '#244a9c', '#3a68c4'],
        anti: ['#1a0606', '#360c0c', '#5a1414', '#802020'],
        glass: ['#401808', '#80380c', '#c06818', '#f0a030', '#ffd870', '#fff4c0'],
        deck: ['#140c08', '#24160e', '#382416', '#4e3420', '#68462a', '#845c36'],
        water: ['#04080a', '#081418', '#0e2226', '#16343a', '#20484e', '#306660'],
        red: ['#300808', '#601010', '#a02018', '#d83828', '#f86048'],
        boat: ['#3a2008', '#6a3c0c', '#a46018', '#e09028', '#f8c050'],
      },
      emissive: ['glass'],
      h(u, v) { if (water(u, v) && !gang(u, v)) return -.6; return SP.max(hull(u, v), sup(u, v), funnel(u, v), gang(u, v)); },
      shade(o, u, v, z, face) {
        if (z < -.1 && face === 0) { P.water(u, v, o, 'water'); return; }
        if (z < 0) { o.m = 'hull'; o.s = .2 + (z + .6) * .4; if (v > HV - .2) { o.m = 'anti'; o.s = .5; } return; }   // waterline under the dock
        if (gang(u, v)) { if (face === 0) { o.m = 'deck'; o.s = .5 + (fr(v * 5) < .2 ? -.2 : .1); } else { o.m = 'hull'; o.s = .65; if (z > gang(u, v) - .12) { o.m = 'red'; o.s = .7; } } return; }
        if (z < .02) { P.planks(u, v, o, 'deck'); o.s *= .8; return; }   // the dock
        if (funnel(u, v)) { o.m = 'hull'; o.s = face === 0 ? .2 : .72; if (z > 10.6 && z < 11.8) { o.m = 'red'; o.s = face ? .7 : .5; } if (z > 11.8 && face) { o.m = 'hull'; o.s = .15; } if (face === 0) { o.m = 'hull'; o.s = .08; } return; }
        if (face === 0) { if (z > 4.95) { P.planks(u, v, o, 'deck'); o.s = o.s * .8 + .05; } else { o.m = 'hull'; o.s = .7; } return; }
        const a = face === 2 ? v : u;
        if (z > 5.05) {   // superstructure: white bands, long windows, warm light
          o.m = 'hull'; o.s = .78 + (o.hp - .5) * .04; const lz = z - Math.floor((z - 5) / 1.4) * 1.4 - 5;
          if (lz > .45 && lz < 1.05 && fr(a * .9) < .82) { o.m = 'glass'; o.s = .35 + .35 * hash(Math.floor(a * .9), Math.floor(z / 1.4)) * (hash(Math.floor(a * .9) + 7, Math.floor(z)) > .25 ? 1 : .2); } return; }
        o.m = 'hull'; o.s = .82 + .04 * vn(a * .5, z) + (o.hp - .5) * .04;
        if (z < .45) { o.m = 'anti'; o.s = .55; return; }
        if (z > .75 && z < 1.1) { o.m = 'stripe'; o.s = .65; return; }
        if (z > 4.6) { o.m = 'stripe'; o.s = .5; return; }
        // portholes, three rows
        for (const pz of [1.75, 2.75, 3.75]) { const d = Math.hypot((fr(a * 1.25) - .5) / 1.25, z - pz); if (d < .17) { o.m = d > .13 ? 'hull' : 'glass'; o.s = d > .13 ? .5 : .3 + .5 * hash(Math.floor(a * 1.25), pz * 3); if (hash(Math.floor(a * 1.25) + 3, pz * 7) < .35 && d <= .13) { o.m = 'hull'; o.s = .2; } return; } }
        if (face === 1 && Math.abs(u - DOOR) < .7 && z > 1.6 && z < 2.9) { o.m = 'hull'; o.s = .12; if (z < 1.75) { o.m = 'glass'; o.s = .5; } }   // the hull door at the top of the gangway
        if (vn(a * 2, z * .7 + 9) > .74) o.s *= .85;   // rust weeping
      },
      deco: [{ spr: 'prop_lifeboat', u: 6.5, v: 3.6, z: 6.6, dk: .4 }, { spr: 'prop_lifeboat', u: 10.5, v: 3.6, z: 6.6, dk: .4 }, { spr: 'prop_lifeboat', u: 17, v: 3.6, z: 6.6, dk: .4 }, { spr: 'prop_dockpost', u: DOOR - 2, v: .3, z: 0 }, { spr: 'prop_dockpost', u: DOOR + 2, v: .3, z: 0 }, { spr: 'prop_buoy', u: 4, v: 1.4, z: -.4 }],
      lights: [{ u: DOOR, v: HV - .2, z: 2.2, col: '#ffd070', r: 40, a: .5 }, { u: 12, v: 4.3, z: 8, col: '#ffc060', r: 80, a: .35 }],
    });
  }

  // ================================================================================================ ACT 4: the suburbs
  // SASCHA'S MANOR (end of the Lost Subdivision): a Victorian pile. Two gabled wings, a central tower with a steep pyramid cap and
  // iron cresting, rows of tall windows (most dark, some lit violet), a porch on two posts.
  {
    const W = 21, DOOR = 10.5, FV = 1.6;
    const main = (u, v) => inR(u, v, 2, FV + .6, W - 2, 9.6) ? Math.max(4.4, SP.hip(u, v, 2, FV + .6, W - 2, 9.6, 4.3, 6.6)) : 0;
    const wing = (u, v) => SP.max(SP.gable(u, v, 1.2, FV - .4, 6.4, 9.6, 4.2, 7, 'v'), SP.gable(u, v, W - 6.4, FV - .4, W - 1.2, 9.6, 4.2, 7, 'v'), box(u, v, 1.5, FV - .3, 6.1, 9.4, 4.2), box(u, v, W - 6.1, FV - .3, W - 1.5, 9.4, 4.2));
    const tower = (u, v) => inR(u, v, DOOR - 1.7, FV + .2, DOOR + 1.7, FV + 3.6) ? (inR(u, v, DOOR - 1.5, FV + .4, DOOR + 1.5, FV + 3.4) ? SP.hip(u, v, DOOR - 1.5, FV + .4, DOOR + 1.5, FV + 3.4, 6.2, 10.4) : 6.2) : 0;
    const posts = (u, v) => (Math.abs(u - (DOOR - 1.5)) < .16 || Math.abs(u - (DOOR + 1.5)) < .16) && Math.abs(v - .6) < .16 ? 2.4 : 0;
    const doorway = (u, v) => Math.abs(u - DOOR) < .75 && v < FV + .55;
    reg('manor_front', { zone: 'subdivision', w: W, d: 10, door: DOOR, exitV: FV + .25,
      kind: (u, v) => v < 1.2 && Math.abs(Math.abs(u - DOOR) - 1.5) < .5 ? 'wall' : null,
      ramps: {
        siding: ['#0e0c14', '#1a1622', '#2a2434', '#3c3448', '#50465e', '#665a76', '#7e7090'],
        trim: ['#2a2630', '#4a4450', '#6e6874', '#9a94a0', '#c4bec8'],
        slate: ['#08080e', '#121218', '#1c1c26', '#282834', '#363644'],
        glass: ['#2a0c40', '#4a1468', '#7a2c9c', '#b058d0', '#e0a0f0'],
        warm: ['#401808', '#80380c', '#c06818', '#f0a030', '#ffd870'],
        porch: ['#120806', '#22100a', '#361a10', '#4c2616', '#64341e', '#7e4628'],
        lawn: ['#0a100c', '#121c14', '#1c2a1c', '#283a26', '#364a30'],
      },
      emissive: ['glass', 'warm'],
      h(u, v) { if (doorway(u, v)) return 0; if (v < FV) return SP.max(posts(u, v), wing(u, v)); return SP.max(main(u, v), wing(u, v), tower(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { if (Math.abs(u - DOOR) < 1.1) { P.planks(v, u, o, 'porch'); return; } P.grass(u, v, o, 'lawn'); return; }
        if (posts(u, v)) { o.m = 'trim'; o.s = .7; return; }
        const tw = tower(u, v), wg = wing(u, v);
        if (face === 0 || (tw && z > 6.15) || (wg && z > 4.15 && !box(u, v, 1.5, FV - .3, 6.1, 9.4, 1) && !box(u, v, W - 6.1, FV - .3, W - 1.5, 9.4, 1)) || (!tw && !wg && z > 4.35)) {
          if (face && z > 4.15 && (z < 4.45 || (tw && z < 6.45))) { o.m = 'trim'; o.s = .6; return; }   // cornices
          const row = Math.floor(z * 7); o.m = 'slate'; o.s = .25 + .6 * P.slope(o.x, o.y) * (fr(z * 7) < .25 ? .7 : 1) + .06 * hash(Math.floor(u * 3 + row * .5), row) + (o.hp - .5) * .05;
          if (face && (Math.abs(z - 6.6) < .08 || (tw && z > 10.1))) { o.m = 'trim'; o.s = .4; } return; }
        const a = face === 2 ? v : u, ar = Math.abs(u - DOOR);
        o.m = 'siding'; o.s = .5 + (fr(z * 5) < .2 ? -.12 : .05) + (o.hp - .5) * .04;   // clapboard
        if (face === 1 && ar < .9 && z < 2.3 && v < FV + 1) { o.m = ar > .75 || z > 2.15 ? 'trim' : 'porch'; o.s = ar > .75 || z > 2.15 ? .7 : .35; return; }   // door + frame
        if (fr(a / 1.6) < .07) { o.m = 'trim'; o.s = .55; return; }   // corner boards / pilasters
        const wa = fr(a / 1.6 + .5), floor = z < 2.2 ? 0 : z < 4.2 ? 1 : 2, zz = z - [.7, 2.6, 6.8][floor], wh = [1.2, 1.2, .9][floor];
        if (wa > .3 && wa < .7 && zz > 0 && zz < wh && !(face === 1 && ar < 1 && floor === 0)) {
          if (wa < .34 || wa > .66 || zz > wh - .08 || zz < .06) { o.m = 'trim'; o.s = .75; return; }
          const id = hash(Math.floor(a / 1.6 + .5) * 3 + face, floor * 5 + (u > DOOR ? 9 : 0)); o.m = id > .72 ? 'glass' : id > .55 ? 'warm' : 'slate'; o.s = id > .55 ? .35 + .25 * vn(a * 3, z * 3) : .15; if (Math.abs(wa - .5) < .02 || Math.abs(zz - wh * .55) < .04) o.s *= .5; return; }
      },
      deco: [{ spr: 'prop_streetlamp', u: DOOR - 3, v: -.5, z: 0 }, { spr: 'prop_picket', u: 2, v: -.4, z: 0 }, { spr: 'prop_picket', u: W - 2, v: -.4, z: 0 }],
      lights: [{ u: DOOR, v: FV, z: 1.2, col: '#ffb060', r: 36, a: .5, flick: 1 }, { u: DOOR, v: FV + 1, z: 7.5, col: '#b070e0', r: 40, a: .4 }],
    });
  }
  // THE KITTY CRYPT (end of the Manor): an Egyptian gate dug into the manor's cellar. Two battered pylons in lapis and gold,
  // two black cat guardians on plinths, and between them stairs dropping into the dark.
  {
    const W = 17, DOOR = 8.5, PV = [1, 3.4];
    const pyl = (u, v) => SP.max(batter(u, v, DOOR - 6.3, PV[0], DOOR - 1.4, PV[1], 4.4, .5), batter(u, v, DOOR + 1.4, PV[0], DOOR + 6.3, PV[1], 4.4, .5));
    const cat = (u, v) => { for (const c of [DOOR - 3, DOOR + 3]) { const du = u - c, dv = v - .5; if (Math.abs(du) > .8 || dv < -.45 || dv > .45) continue;
        let h = Math.abs(du) < .75 && Math.abs(dv) < .42 ? .55 : 0;   // plinth
        const b = SP.dome(u, v, c, .62, .42, .55, 1.6); if (b) h = Math.max(h, b);   // haunches + body
        const hd = SP.dome(u, v, c, .38, .3, 1.95, .55); if (hd) h = Math.max(h, hd);   // head
        for (const s of [-1, 1]) { const d = Math.hypot(du - s * .18, dv - .38); if (d < .1) h = Math.max(h, 2.75 + (.1 - d) * 4); }   // ears
        return h; } return 0; };
    const stairs = (u, v) => Math.abs(u - DOOR) < 1.3 && v >= 1 && v < 5;
    reg('kitty_gate', { zone: 'manor', w: W, d: 6, door: DOOR, exitV: .6,
      kind: (u, v, h) => h < -.15 ? 'pit' : null,
      ramps: {
        sand: ['#120c08', '#20160e', '#322216', '#46301e', '#5e4228', '#7a5834', '#967040', '#b48c58'],
        lapis: ['#06081a', '#0c1430', '#14204a', '#203066', '#304484', '#4a64b0'],
        gold: ['#2a1c08', '#4a3410', '#7a5818', '#b08428', '#e0b848', '#f8e088'],
        basalt: ['#060508', '#0e0c12', '#18161e', '#24222c', '#34303c'],
        eye: ['#204008', '#40800c', '#80c818', '#c0f040', '#f0ff90'],
        dark: ['#000000', '#040304', '#080608', '#0e0a0c'],
      },
      emissive: ['eye'],
      h(u, v) { if (stairs(u, v)) return SP.down(v, 1, 5, 1, 6); return SP.max(pyl(u, v), cat(u, v)); },
      shade(o, u, v, z, face) {
        if (stairs(u, v)) { o.m = 'sand'; o.s = face ? .3 + z * .2 : .5 + z * .45; if (face === 0 && fr(v * 1.5) < .18) o.s *= .6; if (z < -.8) { o.m = 'dark'; o.s = .5; } return; }
        if (z < .02) { P.tiles(u, v, o, 'sand', null, 1); o.s *= .8; return; }
        const c = cat(u, v);
        if (c) { if (z < .58) { o.m = 'gold'; o.s = face === 0 ? .7 : .45; return; } o.m = 'basalt'; o.s = face === 0 ? .2 + .6 * P.slope(o.x, o.y) : .45;
          if (z > 1.75 && z < 1.95) { o.m = 'gold'; o.s = .75; }   // collar
          if (face === 1 && z > 2.15 && z < 2.3 && fr(u * 7) > .5 && Math.abs(fr(u * 3.5 + .5) - .5) < .3) { o.m = 'eye'; o.s = .7; }
          if (z > 2.6) { o.m = 'basalt'; o.s = .55; } return; }
        // pylons: sandstone with a lapis-and-gold cornice band, carved columns of glyphs, a winged sun over the gate
        if (face === 0) { o.m = z > 4.3 ? 'gold' : 'sand'; o.s = z > 4.3 ? .55 : .4 + .2 * P.slope(o.x, o.y); return; }
        const a = face === 2 ? v : u;
        o.m = 'sand'; o.s = .5 + .15 * hash(Math.floor(a * 1.2), Math.floor(z * 2)) + (o.hp - .5) * .05; if (fr(z * 2) < .06 || fr(a * 1.2 + (Math.floor(z * 2) & 1) * .5) < .04) o.s *= .7;
        if (z > 3.7) { o.m = fr(z * 6) < .5 ? 'lapis' : 'gold'; o.s = .5 + .2 * fr(a * 4); return; }
        if (face === 1 && z > .6 && z < 3.4 && fr(a * .8) > .35 && fr(a * .8) < .6) { const g = hash(Math.floor(a * 5), Math.floor(z * 4)); o.m = g > .55 ? 'lapis' : 'sand'; o.s = g > .55 ? .45 : o.s * .7; }
      },
      deco: [{ spr: 'prop_catstatue', u: DOOR - 5.5, v: .2, z: 0 }, { spr: 'prop_vase', u: DOOR + 5.4, v: .3, z: 0 }],
      lights: [{ u: DOOR, v: 3, z: -.5, col: '#4a78ff', r: 50, a: .5 }, { u: DOOR - 3, v: .4, z: 2.2, col: '#c0f040', r: 14, a: .6 }, { u: DOOR + 3, v: .4, z: 2.2, col: '#c0f040', r: 14, a: .6 }],
    });
  }

  // ================================================================================================ ACT 6: Frostfang
  // THE RED DAWN MONASTERY (end of the Frozen Lake): on a battered stone plinth, a red-walled hall under a golden hip roof heavy
  // with snow; a gatehouse with its own little roof in front, prayer flags, lanterns.
  {
    const W = 19, DOOR = 9.5;
    const plinth = (u, v) => batter(u, v, 1.4, 1.6, W - 1.4, 9.8, 1.1, .5);
    // hip roof with a concave (swept) profile: steep at the ridge, flaring out at the eaves
    const sweep = (u, v, u0, v0, u1, v1, h0, h1) => { const t = SP.hip(u, v, u0, v0, u1, v1, 0, 1); return t ? h0 + (h1 - h0) * Math.pow(t, 1.25) : 0; };
    const hall = (u, v) => { const r = sweep(u, v, 3, 3, W - 3, 9.6, 3.2, 9.4); return inR(u, v, 3.6, 3.6, W - 3.6, 9) ? Math.max(3.5, r) : r ? Math.max(1.1, r) : 0; };
    const stupa = (u, v) => { const d = SP.dist(u, v, DOOR, 6.3); return d < .9 ? 9.2 + 1.2 * Math.sqrt(1 - (d / .9) ** 2) + (d < .25 ? 2.4 * (1 - d / .25) : 0) : 0; };
    const gh = (u, v) => inR(u, v, DOOR - 2.2, .6, DOOR + 2.2, 2.8) ? (inR(u, v, DOOR - 1.8, .9, DOOR + 1.8, 2.6) ? 3 : Math.max(.01, SP.hip(u, v, DOOR - 2.2, .6, DOOR + 2.2, 2.8, 2.8, 4.4))) : 0;
    const gate = (u, v) => Math.abs(u - DOOR) < .85 && v < 1.4;
    reg('cult_gate', { zone: 'mirrors', w: W, d: 10.5, pad: 6, door: DOOR, exitV: .85,
      ramps: {
        stone: ['#12121e', '#20223a', '#323654', '#484e70', '#626a8c', '#808aa8', '#a2acc4'],
        red: ['#1a0408', '#34080e', '#560e16', '#7c1820', '#a0262a', '#c43c34'],
        gold: ['#3a2410', '#644218', '#94682a', '#c49440', '#e8c060', '#fce8a0'],
        snow: ['#3a4458', '#58647a', '#7a879c', '#a0acbe', '#c8d2de', '#eef4f8'],
        wood: ['#140c10', '#24161a', '#3a2424', '#553630', '#724c3c'],
        lamp: ['#401008', '#802010', '#c04818', '#f08a30', '#ffc860'],
      },
      emissive: ['lamp'],
      h(u, v) { if (gate(u, v)) return 0; return SP.max(plinth(u, v), hall(u, v), gh(u, v), stupa(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.snow(u, v, o, 'snow'); o.s *= .85; return; }
        const g = gh(u, v), hl = hall(u, v);
        if (stupa(u, v) && z > 9.1) { lit(o, 'gold', .3, .6); if (face) { o.m = 'gold'; o.s = .65; } return; }
        const roofy = (g && z > 2.95) || (hl && z > 3.45 && !g);
        if (roofy && face === 0) { lit(o, 'gold', .2, .6); const sn = vn(u * 1.1 + 4, v * 1.1) + P.slope(o.x, o.y) * .25; if (sn > .72 && z < 5.2) { o.m = 'snow'; o.s = .55 + .4 * P.slope(o.x, o.y); } if (fr(z * 5) < .15 && o.m === 'gold') o.s *= .7; return; }
        if (roofy) { o.m = 'gold'; o.s = .6; return; }
        if (face === 0) { if (z < 1.2) { P.snow(u, v, o, 'snow'); return; } o.m = 'stone'; o.s = .5; return; }
        const a = face === 2 ? v : u;
        if (z < 1.15 && !(g && v < 2.6 && z > .02 && Math.abs(u - DOOR) < 1.8)) { o.m = 'stone'; o.s = .45 + .15 * hash(Math.floor(a * 1.3), Math.floor(z * 3)); if (fr(z * 3) < .1) o.s *= .7; if (z > 1) { o.m = 'snow'; o.s = .7; } return; }
        o.m = 'red'; o.s = .5 + .08 * vn(a * 2, z) + (o.hp - .5) * .05;
        if (z > (g ? 2.55 : 3.15)) { o.m = 'wood'; o.s = .45 + (fr(a * 4) < .5 ? .15 : 0); return; }   // carved eave beams
        if (g && face === 1 && Math.abs(u - DOOR) < 1.1 && z < 2.3) { o.m = Math.abs(u - DOOR) > .88 || z > 2.1 ? 'gold' : 'wood'; o.s = .5; return; }
        if (!g && face === 1 && z > 1.7 && z < 2.7 && fr(a / 1.8) > .3 && fr(a / 1.8) < .7) { o.m = 'lamp'; o.s = .3 + .25 * vn(a * 3, z * 2); if (fr(a / 1.8 * 4) < .12) { o.m = 'wood'; o.s = .3; } }
      },
      deco: [{ spr: 'prop_prayerflags', u: DOOR - 4, v: .4, z: 0 }, { spr: 'prop_prayerflags', u: DOOR + 4, v: .4, z: 0 }, { spr: 'prop_brazier_cold', u: DOOR - 2.4, v: .2, z: 0 }, { spr: 'prop_brazier_cold', u: DOOR + 2.4, v: .2, z: 0 }],
      lights: [{ u: DOOR, v: .8, z: 1.2, col: '#ff7040', r: 36, a: .5, flick: 1 }, { u: DOOR - 5, v: 2.5, z: 2, col: '#ffb060', r: 30, a: .35 }, { u: DOOR + 5, v: 2.5, z: 2, col: '#ffb060', r: 30, a: .35 }],
    });
  }
  // CONESTOGA COLD STORAGE (end of the Red Dawn Cult): a corrugated warehouse with a frosted roller door, loading docks either side,
  // refrigeration units on the roof, a cold blue sign, icicles along the parapet.
  {
    const W = 21, DOOR = 10.5;
    const shed = (u, v) => inR(u, v, 1, 1.3, W - 1, 8.6) ? (u < 1.25 || u > W - 1.25 || v < 1.55 ? 4.5 : 4.2) : 0;
    const units = (u, v) => { for (const c of [4.5, 8.5, 13, 16.5]) if (Math.abs(u - c) < 1.1 && v > 4 && v < 6.4) return 5.3; return 0; };
    const dock = (u, v) => v >= .35 && v < 1.3 && Math.abs(u - DOOR) > 2 && u > 1 && u < W - 1 ? .75 : 0;
    const door = (u, v) => Math.abs(u - DOOR) < 1.6 && v >= 1.3 && v < 1.45;
    reg('cold_storage', { zone: 'a6z3', w: W, d: 9, door: DOOR, exitV: .9,
      ramps: {
        metal: ['#10141a', '#1a2028', '#28303a', '#38424e', '#4c5866', '#64707e', '#808c98'],
        frost: ['#3a4c60', '#58708a', '#7a96ae', '#a0bcd0', '#c8e0ee', '#eef8ff'],
        concrete: ['#121418', '#1e2126', '#2c3036', '#3e434a', '#545a60', '#6c7278'],
        hazard: ['#2a2008', '#5a4810', '#9a7c18', '#d8b028', '#f0d040'],
        sign: ['#04182a', '#08305a', '#10508c', '#2a80c8', '#68b8f0', '#c0ecff'],
        fan: ['#06080a', '#0e1216', '#181e24', '#242c34'],
      },
      emissive: ['sign'],
      h(u, v) { if (door(u, v)) return 4.2; if (Math.abs(u - DOOR) < 1.6 && v < 1.3) return 0; return SP.max(shed(u, v), units(u, v), dock(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.snow(u, v, o, 'frost'); o.s = o.s * .6 + .05; if (Math.abs(u - DOOR) < 1.6) { o.m = 'concrete'; o.s = .45; if (fr((u + v) * 1.3) < .5 && v > .9) { o.m = 'hazard'; o.s = .6; } } return; }
        if (units(u, v) && z > 4.25) { if (face === 0) { const c = [4.5, 8.5, 13, 16.5].find(c => Math.abs(u - c) < 1.1), d = SP.dist(u, v, c, 5.2); o.m = d < .8 ? 'fan' : 'metal'; o.s = d < .8 ? (fr(Math.atan2(v - 5.2, u - c) * .95) < .5 ? .6 : .2) : .55; return; } o.m = 'metal'; o.s = .55 + (fr((face === 2 ? v : u) * 5) < .3 ? -.15 : 0); return; }
        if (face === 0) { o.m = z > 4.3 ? 'frost' : 'metal'; o.s = z > 4.3 ? .6 : .45; if (z < 1) { o.m = 'concrete'; o.s = .5; } if (z > 4 && z < 4.3) { P.snow(u, v, o, 'frost'); } return; }
        const a = face === 2 ? v : u;
        if (dock(u, v) && z < .8) { o.m = 'concrete'; o.s = .5; if (z > .62) { o.m = 'hazard'; o.s = fr(a * 1.5) < .5 ? .7 : .15; } return; }
        if (face === 1 && Math.abs(u - DOOR) < 1.6 && v < 1.6 && z < 3.3) { o.m = 'metal'; o.s = .55 + (fr(z * 5) < .3 ? -.2 : 0); if (vn(u * 2, z * 3) + (1 - z / 3.3) * .3 > .75) { o.m = 'frost'; o.s = .6; } if (Math.abs(u - DOOR) > 1.45) { o.m = 'hazard'; o.s = fr(z * 1.6) < .5 ? .7 : .1; } return; }   // roller door
        if (face === 1 && Math.abs(u - DOOR) < 2.6 && z > 3.45 && z < 4.05) { o.m = 'sign'; o.s = .45 + (fr(u * 2.2) < .5 && Math.abs(z - 3.75) < .15 ? .4 : 0); if (Math.abs(u - DOOR) > 2.45 || Math.abs(z - 3.75) > .27) { o.m = 'metal'; o.s = .3; } return; }
        o.m = 'metal'; o.s = .42 + .22 * Math.abs(Math.sin(a * 9)) + (o.hp - .5) * .04;   // corrugation
        if (z > 4.15 - .5 * fr(a * 2.3) * (hash(Math.floor(a * 2.3), 1) > .4 ? 1 : 0) && z < 4.3) { o.m = 'frost'; o.s = .8; }   // icicles
        if (z < 1.1 && vn(a * 1.5, z * 2) > .5) { o.m = 'frost'; o.s = .4 + .3 * vn(a * 4, z * 4); }
      },
      deco: [{ spr: 'prop_snowrock', u: 2, v: -.4, z: 0 }],
      lights: [{ u: DOOR, v: 1.1, z: 3.75, col: '#68b8f0', r: 46, a: .55 }, { u: DOOR, v: .8, z: .5, col: '#a0d8ff', r: 26, a: .35 }],
    });
  }

  // ================================================================================================ ACT 7: the Underdeep
  // THE HELLGATE (end of the Lava Cave): a wall of black glass with jagged crowns, two horned towers, a lava moat crossed by one
  // causeway, rune circles burning around the gate mouth.
  {
    const W = 21, DOOR = 10.5, WV = [1.9, 4.6], TW = [DOOR - 4.2, DOOR + 4.2];
    const wall = (u, v) => v >= WV[0] && v < WV[1] && u > .6 && u < W - .6 ? 4.8 + 1.3 * Math.max(0, 1 - Math.abs(fr(u * .9) - .5) * 4) : 0;
    const tower = (u, v) => { for (const c of TW) { const d = SP.dist(u, v, c, 2.9); if (d < 1.7) return 7.6 + (d < 1.2 ? 1.6 * (1 - d / 1.2) : 0); } return 0; };
    const horn = (u, v) => { for (const s of [-1, 1]) { const c = DOOR + s * 5.5, d = SP.dist(u, v, c, 2.6); if (d < .55) return 9.5 + (.55 - d) * 6; } return 0; };
    const mouth = (u, v) => Math.abs(u - DOOR) < 1.9 && v < WV[0] + .35;
    const moat = (u, v) => v >= .5 && v < 1.6 && Math.abs(u - DOOR) > 1.4;
    reg('hellgate_gate', { zone: 'a7z5', w: W, d: 6, door: DOOR, exitV: WV[0] - .2,
      ramps: {
        obs: ['#08040c', '#140a1a', '#22122a', '#34203c', '#4c3252', '#6c4c6c', '#987890'],
        rune: ['#4a0810', '#8a1418', '#d02a20', '#ff6a30', '#ffc060'],
        lava: ['#300804', '#701408', '#b82a0c', '#f05a14', '#ff9a30', '#ffd870', '#fff6c0'],
        basalt: ['#0c0606', '#180c0a', '#261412', '#361e1a', '#4a2a24'],
      },
      emissive: ['lava', 'rune'],
      h(u, v) { if (mouth(u, v)) return 0; if (moat(u, v)) return -.5; return SP.max(wall(u, v), tower(u, v), horn(u, v)); },
      shade(o, u, v, z, face) {
        if (moat(u, v) && z < 0) { if (face === 0) P.lava(u, v, o, 'lava'); else { o.m = 'basalt'; o.s = .3; } return; }
        if (z < .02) { o.m = 'basalt'; o.s = .45 + .2 * vn(u * 2, v * 2); P.cracks(u, v, o, .8); if (Math.abs(u - DOOR) < 1.4 && fr(v * 2) < .1) { o.m = 'rune'; o.s = .4; } return; }
        if (face === 0) { o.m = 'obs'; o.s = .25 + .5 * P.slope(o.x, o.y); if (vn(u * 2, v * 2) > .7) { o.m = 'lava'; o.s = .35; } return; }
        const a = face === 2 ? v : u;
        o.m = 'obs'; o.s = .35 + .3 * vn(a * 1.4, z * .6) + (fr(z * 1.2 + vn(a, z) * .4) < .08 ? -.15 : 0) + (o.hp - .5) * .05;
        if (Math.abs(vn(a * .8 + 3, z * .35) - .5) < .025) { o.m = 'lava'; o.s = .55 + .3 * (1 - z / 10); }   // seams of lava
        if (face === 1 && !tower(u, v) && Math.abs(u - DOOR) < 3 && v < WV[0] + .5) {   // the rune ring around the mouth
          const d = Math.hypot(u - DOOR, (z - 2) * 1.05); if (d > 2.1 && d < 2.45) { o.m = 'rune'; o.s = .55 + .35 * (fr(Math.atan2(z - 2, u - DOOR) * 3) < .5 ? 1 : .3); return; }
          if (Math.abs(u - DOOR) < 1.9 && z < 3.4 && d < 2.1) { o.m = 'lava'; o.s = Math.max(0, .5 - d * .2) + .1 * vn(u * 3, z * 3); return; } }
        if (tower(u, v) && fr(z / 1.6) > .4 && fr(z / 1.6) < .6 && fr(Math.atan2(v - 2.9, u - (u < DOOR ? TW[0] : TW[1])) * 1.3) < .12) { o.m = 'rune'; o.s = .7; }   // tower eyes
      },
      deco: [{ spr: 'prop_eclipse_brazier', u: DOOR - 2.6, v: .2, z: 0 }, { spr: 'prop_eclipse_brazier', u: DOOR + 2.6, v: .2, z: 0 }],
      lights: [{ u: DOOR, v: WV[0], z: 2, col: '#ff5020', r: 70, a: .6, flick: 1 }, { u: 4, v: 1, z: 0, col: '#ff7020', r: 50, a: .45 }, { u: W - 4, v: 1, z: 0, col: '#ff7020', r: 50, a: .45 }],
    });
  }
})();
