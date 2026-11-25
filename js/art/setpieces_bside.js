// Lanternwitch — B-SIDE SET PIECES (engine: js/setpiece.js): the facades at the exits of the daylight acts.
// Local frame: u along the facade (0..w, left -> right on screen), v away from the player (0 = facade line), z up. 1 unit = 16 px.
(function () {
  const LW = window.LW, SP = LW.SP, P = LW.Pat, vn = LW.vn, hash = LW.hash, fr = SP.fr, box = SP.box, inR = SP.inR;
  const reg = LW.Setpiece.reg;
  // text in the game's 3x5 font painted on a face: the letter index at (a, z) or -1. a0/z0 = bottom-left, px = cell size
  const glyph = (str, a, z, a0, z0, px) => { const i = Math.floor((a - a0) / (px * 4)); if (i < 0 || i >= str.length) return -1; const cx = Math.floor((a - a0) / px) - i * 4, cy = 4 - Math.floor((z - z0) / px);
    if (cx > 2 || cy < 0 || cy > 4) return -1; const f = LW.FONT && LW.FONT[str[i]]; return f && f[cy * 3 + cx] === '1' ? i : -1; };
  const textW = (str, px) => str.length * 4 * px - px;
  const SKY = ['#5a8ab8', '#7aa8d0', '#9cc4e4', '#c4e0f4', '#eef8ff'];

  // ------------------------------------------------------------------------------------------------ GOLDEN LOTUS (end of the Hideout)
  // a two-storey red restaurant front: lacquer pillars, a sweeping tiled roof with upturned corners, a gold signboard, round moon door
  {
    const W = 17, DOOR = 8.5, FV = 1.2, SIGN = 'GOLDEN LOTUS';
    const body = (u, v) => inR(u, v, 1, FV, W - 1, 8.5) ? 4.2 : 0;
    const roof = (u, v) => { if (!inR(u, v, 0, FV - .9, W, 9.4)) return 0; const t = 1 - Math.abs((v - 5) / 4.4), lift = Math.max(0, 1 - Math.min(u, W - u) / 1.6) * .6; return 4.3 + 2.2 * Math.max(0, t) + lift; };
    const pillar = u => [2, 6, 11, 15].some(c => Math.abs(u - c) < .35);
    const moon = (u, z) => Math.hypot(u - DOOR, (z - 1.1) * 1.1) < 1.25;
    reg('lotus_front', { zone: 'b3z1', w: W, d: 10, door: DOOR, exitV: FV, pad: 5,
      ramps: {
        red: ['#2a0608', '#460c10', '#661418', '#881e20', '#aa2c28', '#cc4434', '#e86448'],
        tile: ['#0c1a14', '#14281e', '#1e3a2a', '#2a4e38', '#3a6648', '#4e805a'],
        gold: ['#3a2408', '#5e3c0e', '#8a5c18', '#b88228', '#e0ac40', '#f8d470', '#fff0b0'],
        lacq: ['#140406', '#22080a', '#320c0e', '#461214'],
        paving: ['#3a3634', '#55504c', '#6e6864', '#88827c', '#a29c94'],
        sky: SKY,
      },
      emissive: ['gold'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.3 && v < FV + .6) return 0; return SP.max(body(u, v), roof(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'paving'; o.s = .5 + .1 * vn(u * 2, v * 2); return; }
        if (z > 4.25) { o.m = 'tile'; const a = face === 2 ? v : u; o.s = .35 + .3 * P.slope(o.x, o.y) + (fr(a * 2.5) < .2 ? -.12 : 0); if (z < 4.5) { o.m = 'gold'; o.s = .55; } return; }   // green-glazed roof tiles, gold eave line
        if (face === 0) { o.m = 'tile'; o.s = .4; return; }
        const a = face === 2 ? v : u;
        if (face === 1 && pillar(u)) { o.m = 'red'; o.s = .55 + .2 * (fr(u * 3) < .3 ? 1 : 0); if (z < .3 || fr(z * .9) < .06) { o.m = 'gold'; o.s = .7; } return; }
        if (face === 1) { const sw = textW(SIGN, .22), s0 = DOOR - sw / 2;   // the signboard over the door
          if (z > 2.55 && z < 3.75 && u > s0 - .35 && u < s0 + sw + .35) { const g = glyph(SIGN, u, z, s0, 2.85, .22); o.m = g >= 0 ? 'gold' : 'lacq'; o.s = g >= 0 ? .85 : .5; o.raw = g >= 0 ? 1 : 0; if (z < 2.65 || z > 3.65) { o.m = 'gold'; o.s = .6; } return; }
          if (moon(u, z) && !(Math.hypot(u - DOOR, (z - 1.1) * 1.1) < 1.05)) { o.m = 'gold'; o.s = .7; return; }
          if (z > .9 && z < 2.2 && !moon(u, z) && Math.abs(u - DOOR) > 2) { const pu = fr(u / 2), lat = (fr(u * 3) < .15 || fr(z * 3) < .15); o.m = lat ? 'gold' : 'sky'; o.s = lat ? .5 : .45 + .3 * (fr((u - z) * 1.5) < .3 ? 1 : 0); o.raw = lat ? 0 : 1; if (pu < .1) { o.m = 'red'; o.s = .4; } return; } }
        o.m = 'red'; o.s = .45 + .08 * vn(a * 3, z * 3); if (z < .25) { o.m = 'lacq'; o.s = .6; }
      },
      deco: [{ spr: 'prop_redlantern', u: 4, v: -.4, z: 2.6, light: ['#ff6040', 34, .45] }, { spr: 'prop_redlantern', u: 13, v: -.4, z: 2.6, light: ['#ff6040', 34, .45] },
        { spr: 'prop_fortunecat', u: DOOR + 2.2, v: -.6, z: 0 }],
      lights: [{ u: DOOR, v: FV, z: 1.4, col: '#ffb060', r: 40, a: .45 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ DELIRIUM BREWERY (end of the restaurant's alley)
  // a soot-grey brewhouse gable (foggy, grey: like the inside) with a tall chimney, a copper kettle dome bulging through the roof, DELIRIUM in pink letters
  {
    const W = 19, DOOR = 9.5, FV = 1.1, SIGN = 'DELIRIUM';
    const hall = (u, v) => SP.max(SP.gable(u, v, 1, FV, W - 1, 10, 4, 6.2, 'v'));
    const chim = (u, v) => SP.cyl(u, v, 3.5, 7.5, .9, 9.5);
    const kettle = (u, v) => SP.dome(u, v, 13.5, 6.5, 2.6, 5, 2.8);
    reg('brewery_front', { zone: 'b3z2', w: W, d: 11, door: DOOR, exitV: FV, pad: 6,
      ramps: {
        brick: ['#16181c', '#22252a', '#30333a', '#40444a', '#52565c', '#666a70', '#7c8086'],
        copper: ['#1e1a18', '#2e2824', '#44382e', '#5c4a3a', '#76604a', '#8e785e', '#a8927a'],
        slate: ['#1a1c24', '#262a34', '#343a46', '#465060', '#5c6878'],
        pink: ['#5a1a38', '#8a2a58', '#c04480', '#f080b8', '#ffc0e0'],
        oak: ['#2a160a', '#40220e', '#583014', '#70401c', '#8a5226'],
        conc: ['#3a3632', '#524c46', '#6a645c', '#848076', '#a09a8e'],
        sky: SKY,
      },
      emissive: ['pink'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.4 && v < FV + .7) return 0; return SP.max(hall(u, v), chim(u, v), kettle(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'conc'; o.s = .5 + .08 * vn(u * 2, v * 2); return; }
        if (chim(u, v) && z > 4) { o.m = 'brick'; P.brick(face === 2 ? v : u * 1.5, z, o, 'brick'); if (z > 9.1) { o.m = 'slate'; o.s = .4; } return; }
        if (kettle(u, v) && z > 4.9) { o.m = 'copper'; o.s = .3 + .6 * P.slope(o.x, o.y); return; }
        if (face === 0) { o.m = 'slate'; o.s = .3 + .4 * P.slope(o.x, o.y) + (fr(u * 2) < .1 ? -.1 : 0); return; }
        const a = face === 2 ? v : u;
        if (face === 1) { const sw = textW(SIGN, .3), s0 = DOOR - sw / 2, g = glyph(SIGN, u, z, s0, 3.1, .3); if (g >= 0) { o.m = 'pink'; o.s = .8; o.raw = 1; return; }
          if (z > 2.9 && z < 4.8 && u > s0 - .4 && u < s0 + sw + .4) { o.m = 'brick'; o.s = .2; return; }
          if (Math.abs(u - DOOR) < 1.7 && z < 2.6 && (z < 2 || Math.hypot(u - DOOR, z - 2) < 1.7)) { o.m = 'oak'; o.s = .4 + (fr(u * 2) < .12 ? -.2 : 0); return; }   // arched barn door frame
          if (z > .9 && z < 2.5 && Math.abs(fr(u / 3.5) - .5) < .17 && Math.abs(u - DOOR) > 2.2) { o.m = 'sky'; o.s = .45 + .3 * (fr((u - z) * 1.5) < .3 ? 1 : 0); if (fr(z * 3) < .1) { o.m = 'oak'; o.s = .4; } else o.raw = 1; return; } }
        P.brick(a, z, o, 'brick');
      },
      deco: [{ spr: 'prop_cask', u: DOOR - 3, v: -.5, z: 0 }, { spr: 'prop_cask', u: DOOR - 4.2, v: -.3, z: 0 }, { spr: 'prop_hops', u: DOOR + 3, v: -.5, z: 0 }],
      lights: [{ u: DOOR, v: 2, z: 3.9, col: '#f080b8', r: 60, a: .35 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ SPIN CYCLE (end of the brewery)
  // a mint storefront with huge plate windows and a giant novelty washing machine on the roof, its round door facing you
  {
    const W = 17, DOOR = 8.5, FV = 1, SIGN = 'SPIN CYCLE';
    const shop = (u, v) => box(u, v, 1, FV, W - 1, 8, 3.2);
    const washer = (u, v) => box(u, v, 5, 3, 12, 7.5, 7.6);
    reg('laundromat_front', { zone: 'b3z3', w: W, d: 9, door: DOOR, exitV: FV, pad: 4,
      ramps: {
        mint: ['#2a4a44', '#3c6058', '#52786e', '#6c9488', '#88b0a2', '#a6ccbe', '#c6e6d8'],
        enamel: ['#7a8086', '#989ea4', '#b4bac0', '#ced4d8', '#e4e8ec', '#f6f8fa'],
        glass: ['#1c3448', '#2c4c66', '#44688a', '#6a90b0', '#a0c4dc', '#e4f4ff'],
        neon: ['#0a3050', '#1060a0', '#30a0e0', '#80d8ff', '#e0f8ff'],
        drum: ['#2e343c', '#444c56', '#5c6672', '#76828e', '#929ea8'],
        conc: ['#3a3a40', '#56565e', '#74747c', '#94949a', '#b4b4b8'],
      },
      emissive: ['neon'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.2 && v < FV + .5) return 0; return SP.max(shop(u, v), washer(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'conc'; o.s = .55 + .08 * vn(u * 2, v * 2); return; }
        if (washer(u, v) && z > 3.15) { if (face === 0) { o.m = 'enamel'; o.s = .8; return; } o.m = 'enamel'; o.s = face === 2 ? .45 : .7;
          if (face === 1) { const d = Math.hypot(u - 8.5, z - 5.2); if (d < 2.1) { o.m = d < 1.7 ? 'glass' : 'drum'; o.s = d < 1.7 ? .35 + .35 * (u - 8.5 + z - 5.2 < -.6 ? 1 : 0) : .55; o.raw = d < 1.7 ? 1 : 0; } if (z > 7.1) { o.m = 'drum'; o.s = .5; } } return; }
        if (face === 0) { o.m = 'enamel'; o.s = .55; return; }
        if (face === 1) { const sw = textW(SIGN, .2), s0 = DOOR - sw / 2, g = glyph(SIGN, u, z, s0, 2.35, .2); if (g >= 0) { o.m = 'neon'; o.s = .9; o.raw = 1; return; }
          if (z > .5 && z < 2.1 && Math.abs(u - DOOR) > 1.4) { const fa = fr(u / 2.8); o.m = fa < .06 ? 'enamel' : 'glass'; o.s = fa < .06 ? .7 : .4 + .35 * (fr((u - z) * 1.3) < .25 ? 1 : 0); o.raw = fa < .06 ? 0 : 1; return; } }
        o.m = 'mint'; o.s = .55 + .06 * vn(u * 3, z * 3); if (z > 2.95) { o.m = 'enamel'; o.s = .75; }
      },
      deco: [{ spr: 'prop_laundrycart', u: DOOR - 3, v: -.6, z: 0 }, { spr: 'prop_bench', u: DOOR + 3.5, v: -.5, z: 0 }],
      lights: [{ u: DOOR, v: 0, z: 2.5, col: '#80d8ff', r: 44, a: .4 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ THE GIANT WASHERS (Laundromat landmarks)
  // two house-sized front-loaders standing ACROSS the way into the drum rooms: you walk in through the round door (the porthole on
  // the front, another on the side: whichever way the corridor runs, the cut through the machine lines up with it) and out the back
  {
    const W = 11, C = 5.5, H = 6.2, T = 1.3;
    const body = (u, v) => { if (u < .4 || v < .4 || u > W - .4 || v > W - .4) return 0; const cu = Math.max(0, Math.abs(u - C) - 4.1), cv = Math.max(0, Math.abs(v - C) - 4.1); return Math.hypot(cu, cv) < 1 ? H : 0; };   // rounded corners
    const panel = (u, v) => body(u, v) && v > 8.2 ? H + .9 : 0, cut = (u, v, ax) => ax === 'u' ? Math.abs(v - C) < T : Math.abs(u - C) < T;
    const washer = (id, node, tint) => reg(id, { landmark: true, zone: 'b3z4', node, w: W, d: W,
      ramps: { enamel: ['#7a8086', '#989ea4', '#b4bac0', '#ced4d8', '#e4e8ec', '#f6f8fa'], chrome: ['#3a4048', '#5a626c', '#8a949e', '#c4ccd4', '#f0f4f8'],
        glass: ['#1c3448', '#2c4c66', '#44688a', '#6a90b0', '#a0c4dc'], drum: ['#14181c', '#22282e', '#343c44', '#4a545e', '#66727e'], tint, led: ['#20a040', '#60ff80', '#c0ffd0'], suds: ['#c8d8e8', '#e8f0f8', '#ffffff'] },
      emissive: ['led'],
      h(u, v) { if (cut(u, v, this.axis) && body(u, v)) return 0; return SP.max(body(u, v), panel(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { const a = fr(u * 2.2), b = fr(v * 2.2); o.m = 'drum'; o.s = (Math.hypot(a - .5, b - .5) < .18) ? .1 : .45 + .1 * vn(u * 3, v * 3);   // perforated drum steel
          if (vn(u * 1.3 + 9, v * 1.3) > .7) { o.m = 'suds'; o.s = .5 + .4 * o.hp; } return; }
        if (face === 0) { o.m = z > H + .5 ? 'enamel' : 'enamel'; o.s = z > H + .5 ? .7 : .9; if (z > H + .5 && hash(Math.floor(u * 2), 7) > .7) { o.m = 'tint'; o.s = .6; } return; }
        const a = face === 2 ? v : u;
        if (z > H + .05) { o.m = 'enamel'; o.s = .6; const k = fr(a / 1.6); if (k > .3 && k < .6 && z > H + .3 && z < H + .7) { o.m = hash(Math.floor(a / 1.6), 3) > .5 ? 'led' : 'chrome'; o.s = .8; o.raw = 1; } return; }   // dials and lights on the panel
        const door = (face === 2) === (this.axis === 'u'), d = door ? Math.hypot(a - C, z - 3) : 99;   // the porthole: a chrome ring round the way in (on the face the tunnel opens on)
        if (d < 3.3 && d > 2.45) { o.m = 'chrome'; o.s = .45 + .45 * (a - C + z - 3 > 0 ? 1 : 0) * (d > 2.9 ? 1 : .6); return; }
        if (d <= 2.45) { o.m = 'drum'; o.s = .3 + .2 * (fr(Math.atan2(z - 3, a - C) * 1.6) < .5 ? 1 : 0); return; }   // the drum's ribbed inside, seen past the door
        o.m = 'enamel'; o.s = (face === 1 ? .72 : .5) + .05 * vn(a * 2, z * 2); if (z < .35) { o.m = 'tint'; o.s = .5; } if (Math.abs(z - 5.6) < .06) { o.m = 'chrome'; o.s = .6; }
      },
      deco: [{ spr: 'prop_laundrycart', u: C - 3.4, v: -.6, z: 0 }],
      lights: [{ u: C, v: C, z: 1, col: '#a0d8ff', r: 46, a: .4 }],
    });
    washer('giant_washer_a', 'wm1', ['#1a4a6a', '#2a6a90', '#4090c0', '#70b8e0']);
    washer('giant_washer_b', 'wm2', ['#6a1a4a', '#902a6a', '#c04090', '#e070b8']);
  }

  // ------------------------------------------------------------------------------------------------ ST. CLEMENT (end of the laundromat)
  // a tall white hospital block with a blue glass curtain wall, a big red cross, a drive-up canopy over the doors
  {
    const W = 21, DOOR = 10.5, FV = 2.6;
    const block = (u, v) => box(u, v, 1, FV, W - 1, 10, 9);
    const tower = (u, v) => box(u, v, 6, 4, 15, 9, 11.5);
    const canopy = (u, v) => inR(u, v, DOOR - 3.5, 0, DOOR + 3.5, FV) && !(Math.abs(u - DOOR) < 3.1 && v < FV) ? 2.4 : 0;
    const post = (u, v) => (Math.abs(u - (DOOR - 3.2)) < .25 || Math.abs(u - (DOOR + 3.2)) < .25) && v < .5 ? 2.4 : 0;
    reg('hospital_front', { zone: 'b3z4', w: W, d: 11, door: DOOR, exitV: FV, pad: 6,
      ramps: {
        white: ['#6a7074', '#868c90', '#a4aaae', '#c0c6c8', '#d8dcde', '#eceff0', '#ffffff'],
        glass: ['#10305a', '#1a4880', '#2a64a8', '#4688cc', '#70acec', '#c0e0ff'],
        red: ['#5a0c10', '#801418', '#a82024', '#cc3036', '#ec5058', '#ff9098'],
        conc: ['#3c4248', '#58606a', '#7a848e', '#a0aab2', '#c8d0d6'],
        asph: ['#2a2a32', '#383840', '#48484e', '#5a5a60'],
      },
      emissive: ['red'],
      h(u, v) { const c = canopy(u, v), p = post(u, v); if (c && v < FV - .2) return p || 0; return SP.max(block(u, v), tower(u, v), c, p); },
      kind(u, v) { return canopy(u, v) && v < FV && !post(u, v) ? 'floor' : null; },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'asph'; o.s = .4 + .1 * vn(u * 2, v * 2); if (Math.abs(fr(u / 2) - .5) < .04) { o.m = 'white'; o.s = .7; } return; }
        if (z < 2.5 && (canopy(u, v) || post(u, v))) { o.m = face === 0 ? 'white' : 'conc'; o.s = face === 0 ? .8 : .55; if (face === 1 && z > 2.1) { o.m = 'red'; o.s = .6; } return; }
        if (face === 0) { o.m = 'white'; o.s = .6; return; }
        const a = face === 2 ? v : u, top = tower(u, v) ? 11.5 : 9;
        // the red cross high on the tower face
        if (face === 1 && tower(u, v) && z > 8.6 && z < 11) { const du = Math.abs(u - DOOR), dz = Math.abs(z - 9.8); if ((du < .35 && dz < 1.05) || (du < 1.05 && dz < .35)) { o.m = 'red'; o.s = .75; o.raw = 1; return; } }
        if (z > .8 && z < top - .5 && fr(z / 1.25) > .25 && fr(a / 1.6) > .12) { o.m = 'glass'; o.s = .35 + .35 * (fr((a - z) * .9) < .22 ? 1 : 0); o.raw = 1; return; }   // curtain wall
        o.m = 'white'; o.s = .65 + .05 * vn(a * 2, z * 2);
      },
      deco: [{ spr: 'prop_wheelchair', u: DOOR - 4.4, v: -.5, z: 0 }, { spr: 'prop_gurney', u: DOOR + 5, v: -.6, z: 0 }],
      lights: [{ u: DOOR, v: 4, z: 10, col: '#ff3848', r: 50, a: .35 }, { u: DOOR, v: FV, z: 1.5, col: '#e0f0ff', r: 40, a: .4 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ PUBLIC WASHROOM (end of the cafeteria)
  // a tiled block in the park with the two little figures on the sign, a frosted window strip and a vent on the roof
  {
    const W = 13, DOOR = 6.5, FV = 1;
    const hut = (u, v) => box(u, v, 1, FV, W - 1, 7, 3), vent = (u, v) => box(u, v, 9, 3, 10.6, 4.6, 4);
    // the two stick figures (3x5-ish) on the sign
    const fig = (u, z, cu) => { const x = u - cu, y = z - 2.15; return (Math.hypot(x, y - .42) < .1) || (Math.abs(x) < .05 && y > 0 && y < .32) || (Math.abs(Math.abs(x) - y * .4) < .05 && y > .12 && y < .3) || (Math.abs(Math.abs(x) - .04 - (-y) * .25) < .05 && y < 0 && y > -.3); };
    reg('washroom_front', { zone: 'b3z5', w: W, d: 8, door: DOOR, exitV: FV, pad: 3,
      ramps: {
        tile: ['#2a4a62', '#3a6280', '#4e7c9c', '#6898b8', '#88b4d0', '#acd0e6', '#d4ecf8'],
        white: ['#6a7074', '#868c90', '#a2a8ac', '#bcc2c4', '#d4d8da', '#eaeef0', '#ffffff'],
        frost: ['#8ab0c8', '#a8c8dc', '#c8e0ee', '#e6f4fc', '#ffffff'],
        dark: ['#0c1014', '#141a20', '#1c242c', '#2a343e'],
        conc: ['#3a3a40', '#56565e', '#74747c', '#94949a'],
      },
      h(u, v) { if (Math.abs(u - DOOR) < 1 && v < FV + .6) return 0; return SP.max(hut(u, v), vent(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'conc'; o.s = .55; return; }
        if (face === 0) { o.m = 'white'; o.s = .55; return; }
        const a = face === 2 ? v : u;
        if (face === 1 && z > 1.9 && z < 2.75 && Math.abs(u - DOOR) < 1.2) { o.m = fig(u, z, DOOR - .45) || fig(u, z, DOOR + .45) ? 'white' : 'tile'; o.s = o.m === 'white' ? .95 : .35; o.raw = 1; return; }
        if (face === 1 && z > 2.2 && z < 2.6 && Math.abs(u - DOOR) > 1.6) { o.m = 'frost'; o.s = .6 + .2 * vn(u * 5, z * 5); o.raw = 1; return; }
        if (face === 1 && Math.abs(u - DOOR) < 1.2 && z < 1.8) { o.m = 'dark'; o.s = .5; return; }
        o.m = 'tile'; const fa = fr(a * 4), fz = fr(z * 4); o.s = .62 + .1 * hash(Math.floor(a * 4), Math.floor(z * 4)) - (fa < .08 || fz < .08 ? .2 : 0); if (z > 2.85) { o.m = 'white'; o.s = .7; }
      },
      deco: [{ spr: 'prop_wetfloor', u: DOOR + 2, v: -.5, z: 0 }, { spr: 'prop_trashcan', u: DOOR - 2.4, v: -.4, z: 0 }],
      lights: [{ u: DOOR, v: 0, z: 2.8, col: '#e0f4ff', r: 36, a: .35 }],
    });
  }

  // ================================================================================================ ACT 4B — TIME OFF
  const BULB = ['bR', 'bG', 'bY', 'bB'], BULBR = { bR: ['#801010', '#e02020', '#ff6060', '#ffc0c0'], bG: ['#106020', '#20c040', '#70ff90', '#d0ffd8'], bY: ['#806010', '#f0c020', '#ffe870', '#fffad0'], bB: ['#103080', '#2060e0', '#70a8ff', '#d0e4ff'] };
  // ------------------------------------------------------------------------------------------------ DEEP BLUE AQUARIUM (end of Paradise)
  // a white seaside building with a great glass dome full of water and fish, a wave-blue sign, a whale tail rising off the roof
  {
    const W = 19, DOOR = 9.5, FV = 1.2, SIGN = 'AQUARIUM';
    const base = (u, v) => box(u, v, 1, FV, W - 1, 10, 3.4), dome = (u, v) => SP.dome(u, v, 9.5, 6, 4.6, 3.4, 4.4);
    const tail = (u, v) => { const du = u - 16, dv = v - 7; return Math.abs(dv) < .5 && du > -1 && du < 1 ? 3.4 + 2.6 - Math.abs(du) * 1.2 : 0; };
    reg('aquarium_front', { zone: 'b4z1', w: W, d: 11, door: DOOR, exitV: FV, pad: 6,
      ramps: { white: ['#6a7a84', '#8a9aa4', '#aab8c0', '#c8d4da', '#e2eaee', '#f6fafc'], glass: ['#04304a', '#0a5476', '#1a84a8', '#48bcd8', '#a0e8f8'],
        fish: ['#a03a08', '#e06010', '#ff9030', '#ffd080'], wave: ['#0a3070', '#1450a0', '#2a78d0', '#5aa8f0', '#a8d8ff'], sand: ['#c2b8a4', '#d8d0be', '#e8e2d4', '#f4f0e6'], whale: ['#1a2a44', '#2a3e60', '#3e5680', '#5a74a0'] },
      emissive: ['glass', 'fish', 'wave'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.2 && v < FV + .6) return 0; return SP.max(base(u, v), dome(u, v), tail(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'sand'; o.s = .6 + .1 * vn(u * 2, v * 2); return; }
        if (tail(u, v) && z > 3.3) { o.m = 'whale'; o.s = .4 + .3 * P.slope(o.x, o.y); return; }
        if (dome(u, v) && z > 3.35) { o.m = 'glass'; o.s = .35 + .35 * P.slope(o.x, o.y); o.raw = 1; const fh = hash(Math.floor(u * 1.5), Math.floor(z * 2)); if (fh > .9) { o.m = 'fish'; o.s = .7; } if (fr(Math.atan2(v - 6, u - 9.5) * 1.6) < .05) { o.m = 'white'; o.s = .8; o.raw = 0; } return; }
        if (face === 0) { o.m = 'white'; o.s = .7; return; }
        if (face === 1) { const sw = textW(SIGN, .24), s0 = DOOR - sw / 2, g = glyph(SIGN, u, z, s0, 2.3, .24); if (g >= 0) { o.m = 'wave'; o.s = .85; o.raw = 1; return; }
          if (z > .3 && z < 1.9 && Math.abs(u - DOOR) > 1.4 && fr(u / 2.4) > .15) { o.m = 'glass'; o.s = .45 + .3 * (fr((u - z) * 1.2) < .25 ? 1 : 0); o.raw = 1; return; } }
        o.m = 'white'; o.s = .65 + .05 * vn(u * 2, z * 2); if (z < .35) { o.m = 'wave'; o.s = .5 + .2 * Math.sin(u * 3); }   // a painted wave along the base
      },
      deco: [{ spr: 'prop_umbrella', u: DOOR - 4, v: -.6, z: 0 }, { spr: 'prop_shell', u: DOOR + 3, v: -.4, z: 0 }],
      lights: [{ u: 9.5, v: 6, z: 6, col: '#40c0ff', r: 60, a: .35 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ SUNNY PINES CLUBHOUSE (end of the aquarium)
  {
    const W = 17, DOOR = 8.5, FV = 1.6;
    const hall = (u, v) => SP.max(box(u, v, 1, FV, W - 1, 8.5, 3), SP.gable(u, v, 0, FV - .4, W, 9, 3, 5, 'u')), awn = (u, v) => inR(u, v, 2, 0, W - 2, FV) && v > FV - .8 ? 1.9 : 0;
    reg('clubhouse_front', { zone: 'b4z2', w: W, d: 10, door: DOOR, exitV: FV, pad: 5,
      ramps: { plaster: ['#8a7a64', '#a8987e', '#c4b496', '#dccdb0', '#eee2c8'], timber: ['#2a1a10', '#3e2818', '#543622', '#6a462c'], roof: ['#1e2a1c', '#2a3a26', '#384c32', '#4a6040'],
        awn: ['#104020', '#186030', '#208040', '#f4f4f0'], glass: ['#3a6ab0', '#7aaae4', '#c4e0f8'], grass: ['#3a7a22', '#4a922c', '#5aaa36', '#6cc242'], gold: ['#8a5c18', '#e0ac40', '#fff0b0'] },
      emissive: ['gold'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.1 && v < FV + .5) return 0; return SP.max(hall(u, v), awn(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'grass'; o.s = .5 + ((Math.floor((u + v) / 1.2)) & 1 ? .15 : 0); return; }
        if (awn(u, v) && z < 2) { o.m = 'awn'; o.s = (Math.floor(u) & 1) ? .9 : .5; return; }
        if (z > 2.95) { o.m = 'roof'; o.s = .3 + .4 * P.slope(o.x, o.y); return; }
        if (face === 0) { o.m = 'roof'; o.s = .5; return; }
        const a = face === 2 ? v : u; o.m = 'plaster'; o.s = .6;
        if (fr(a / 2) < .08 || fr(z / 1.4) < .06) { o.m = 'timber'; o.s = .5; }
        if (face === 1 && z > .5 && z < 1.6 && Math.abs(u - DOOR) > 1.3 && fr(a / 2) > .25 && fr(a / 2) < .75) { o.m = 'glass'; o.s = .4 + .4 * (z > 1.2 ? 1 : 0); o.raw = 1; }
        if (face === 1 && Math.abs(u - DOOR) < 1.1 && z > 2.2 && z < 2.8) { o.m = 'gold'; o.s = .8; o.raw = 1; }
      },
      deco: [{ spr: 'prop_golfcart_p', u: DOOR - 4.5, v: -.8, z: 0 }, { spr: 'prop_golfsign', u: DOOR + 3.5, v: -.6, z: 0 }],
      lights: [{ u: DOOR, v: 0, z: 2.5, col: '#fff0c0', r: 34, a: .3 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE VILLAGE GATE (end of the golf course)
  // a snowy timbered gatehouse: two towers with pointed roofs, a wreath over the gate, a string of coloured bulbs, warm windows
  {
    const W = 15, DOOR = 7.5, FV = 1;
    const tw = (u, v, cu) => SP.max(box(u, v, cu - 2, FV, cu + 2, FV + 4, 4.2), SP.hip(u, v, cu - 2.4, FV - .4, cu + 2.4, FV + 4.4, 4.2, 6.6));
    const wall = (u, v) => box(u, v, 0, FV + .6, W, FV + 3.2, 2.8);
    reg('xmas_gate', { zone: 'b4z3', w: W, d: 7, door: DOOR, exitV: FV + .3, pad: 3,
      ramps: Object.assign({ plaster: ['#7a6a5a', '#968470', '#b2a088', '#ccbca2', '#e4d6bc'], timber: ['#2a1a10', '#3e2818', '#543622', '#6a462c'], roof: ['#3a1418', '#521c22', '#6c262c', '#883238'],
        snow: ['#94a2c0', '#b2c0da', '#d0dcee', '#eaf2fa', '#ffffff'], win: ['#803008', '#c06010', '#f0a030', '#ffd870'], wreath: ['#0c2418', '#1e4630', '#2a5a3e'] }, BULBR),
      emissive: ['win', 'bR', 'bG', 'bY', 'bB'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.4 && v < FV + 3.4) return 0; return SP.max(tw(u, v, 2.5), tw(u, v, W - 2.5), wall(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'snow'; o.s = .7 + .1 * vn(u * 2, v * 2); return; }
        if (face === 0) { o.m = z > 4.1 ? 'roof' : 'snow'; o.s = z > 4.1 ? .4 + .4 * P.slope(o.x, o.y) : .85; if (z > 4.1 && vn(u * 2, v * 2) > .45) { o.m = 'snow'; o.s = .85; } return; }
        if (z > 4.15) { o.m = 'roof'; o.s = .45; return; }
        const a = face === 2 ? v : u; o.m = 'plaster'; o.s = .6; if (fr(a / 1.4) < .1 || fr(z / 1.3) < .07) { o.m = 'timber'; o.s = .5; }
        if (face === 1 && z > 1.6 && z < 2.6 && (Math.abs(u - 2.5) < .5 || Math.abs(u - (W - 2.5)) < .5)) { o.m = 'win'; o.s = .7; o.raw = 1; }
        if (face === 1 && Math.abs(Math.hypot(u - DOOR, z - 2.4) - .7) < .22 && z > 1.6) { o.m = 'wreath'; o.s = .6; if (hash(Math.floor(u * 6), Math.floor(z * 6)) > .7) { o.m = 'bR'; o.s = .8; o.raw = 1; } return; }
        const sag = (face === 1 ? 2.65 : 3.9) - .15 * Math.sin(fr(a / 1.6) * Math.PI); if (Math.abs(z - sag) < .07 && fr(a * 2.5) < .4) { o.m = BULB[Math.floor(a * 2.5) & 3]; o.s = .9; o.raw = 1; }
      },
      deco: [{ spr: 'prop_xmaslamp', u: DOOR - 2.2, v: -.5, z: 0, light: ['#ffd080', 40, .55] }, { spr: 'prop_xmaslamp', u: DOOR + 2.2, v: -.5, z: 0, light: ['#ffd080', 40, .55] }],
      lights: [{ u: DOOR, v: 1, z: 2.6, col: '#ffc060', r: 44, a: .45 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE TREE (Christmas Village landmark, node 'sq')
  // a huge tiered fir in the town square, wound with coloured bulbs, a gold star on top, a ring of presents round its foot
  {
    const W = 9, D = 9, C = 4.5, R = 3.6, H = 9;
    const tree = (u, v) => { const d = Math.hypot(u - C, v - C); if (d > R) return 0; let h = 0; for (let t = 0; t < 4; t++) { const r0 = R * (1 - t * .22), hb = t * 2.1; if (d < r0) h = Math.max(h, hb + (1 - d / r0) * 3.2); } return Math.min(H, h + .4); };
    const star = (u, v) => Math.hypot(u - C, v - C) < .35 ? 10.2 : 0;
    reg('xmas_tree', { landmark: true, zone: 'b4z4', node: 'sq', w: W, d: D,
      ramps: Object.assign({ fir: ['#0a2014', '#123020', '#1c442c', '#285a3a', '#367048'], snow: ['#94a2c0', '#b2c0da', '#d0dcee', '#eaf2fa', '#ffffff'], cobble: ['#3c3c48', '#50505e', '#686876', '#82828e'],
        gold: ['#806010', '#f0c020', '#ffe870', '#fffad0'], trunk: ['#2a1a10', '#3e2818'] }, BULBR),
      emissive: ['gold', 'bR', 'bG', 'bY', 'bB'],
      h(u, v) { return SP.max(tree(u, v), star(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.cobble(u, v, o, 'cobble'); if (vn(u * 1.3, v * 1.3) > .6) { o.m = 'snow'; o.s = .8; } return; }
        if (z > 9.4) { o.m = 'gold'; o.s = .9; o.raw = 1; return; }
        if (z < .45) { o.m = 'trunk'; o.s = .5; return; }
        o.m = 'fir'; o.s = .3 + .5 * (face === 0 ? P.slope(o.x, o.y) : face === 1 ? .55 : .3) + (vn(u * 5, z * 5) - .5) * .15;
        if (fr(z / 2.1) > .82 && face === 0) { o.m = 'snow'; o.s = .85; }   // snow on each tier's shelf
        const sp = fr(Math.atan2(v - C, u - C) / 6.283 * 3 + z * .32); if (sp < .06) { o.m = 'gold'; o.s = .7; o.raw = 1; }   // a gold garland spiral
        if (hash(Math.floor(u * 4 + z * 3), Math.floor(v * 4 - z * 2)) > .9) { o.m = BULB[(hash(Math.floor(u * 4), Math.floor(z * 4)) * 4) | 0]; o.s = .9; o.raw = 1; }
      },
      deco: [{ spr: 'prop_presents', u: C - 2.6, v: -.2, z: 0 }, { spr: 'prop_presents', u: C + 2.4, v: .2, z: 0 }, { spr: 'prop_presents', u: C + .2, v: -.6, z: 0 }],
      lights: [{ u: C, v: C, z: 10, col: '#ffe870', r: 60, a: .55 }, { u: C, v: C, z: 4, col: '#ff8080', r: 70, a: .35 }, { u: C, v: C, z: 2, col: '#80ff90', r: 60, a: .3 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE FESTIVAL GATE (end of the Christmas Village)
  // out in the open: the snow gives way to a meadow at dusk, a ticket booth and two tall lantern poles strung with coloured bulbs either
  // side of the way in, a picket fence, and behind it the first hot-air balloons already lifting off into the evening sky
  {
    const W = 17, DOOR = 8.5, FV = 1.2, SIGN = 'BALLOONS';
    const pole = (u, v, cu) => SP.cyl(u, v, cu, FV + .4, .35, 5.2), booth = (u, v) => SP.max(box(u, v, DOOR + 3, FV, DOOR + 6, FV + 2.4, 2.2), SP.gable(u, v, DOOR + 2.8, FV - .2, DOOR + 6.2, FV + 2.6, 2.2, 3, 'u'));
    const fence = (u, v) => v > FV - .1 && v < FV + .3 && Math.abs(u - DOOR) > 1.6 && !(u > DOOR + 2.8 && u < DOOR + 6.2) && fr(u * 2) < .55 ? .8 : 0;
    const board = (u, v) => box(u, v, DOOR - 6.4, FV + .1, DOOR - 2.4, FV + .5, 2.6);   // the welcome board on its legs
    reg('festival_gate', { zone: 'b4z4', w: W, d: 9, door: DOOR, exitV: FV, pad: 6,
      ramps: { red: ['#4a1428', '#6a1c38', '#8c284c', '#b03862', '#d05078'], cream: ['#8a7a64', '#b0a080', '#d4c8a8', '#f0e8d0'], gold: ['#806010', '#f0b020', '#ffe070', '#fff8d0'],
        snow: ['#94a2c0', '#b2c0da', '#d0dcee', '#eaf2fa'], grass: ['#123024', '#1a402e', '#24523a', '#306446'], wood: ['#2a1a0c', '#4a3018', '#6e4a26', '#8e6434'], navy: ['#0a1030', '#142050', '#203070'] },
      emissive: ['gold'],
      h(u, v) { return SP.max(pole(u, v, DOOR - 2), pole(u, v, DOOR + 2), booth(u, v), fence(u, v), board(u, v)); },
      kind(u, v, h) { return fence(u, v) && !pole(u, v, DOOR - 2) && !pole(u, v, DOOR + 2) ? 'low' : null; },
      shade(o, u, v, z, face) {
        if (z < .02) { if (v + .25 * vn(u, 3) < .5) { o.m = 'snow'; o.s = .7; } else { P.grass(u, v, o, 'grass'); } return; }   // snow melting into the meadow
        if (pole(u, v, DOOR - 2) || pole(u, v, DOOR + 2)) { o.m = z > 4.7 ? 'gold' : 'red'; o.s = z > 4.7 ? .9 : .45 + (fr(z * 1.5) < .5 ? .2 : 0); o.raw = z > 4.7 ? 1 : 0; return; }   // barber-striped poles, lantern tops
        if (fence(u, v)) { o.m = 'cream'; o.s = face === 0 ? .9 : .65; return; }
        if (board(u, v)) { if (z < 1.2) { o.m = 'wood'; o.s = .4; return; } o.m = 'navy'; o.s = .5;
          if (face === 1) { const sw = textW(SIGN, .18), s0 = DOOR - 4.4 - sw / 2, gl = glyph(SIGN, u, z, s0, 1.6, .18); if (gl >= 0) { o.m = 'gold'; o.s = .9; o.raw = 1; } else if (z > 2.4 || z < 1.3) { o.m = 'red'; o.s = .6; } } return; }
        if (z > 2.15) { o.m = 'red'; o.s = .4 + .3 * P.slope(o.x, o.y) + (fr(u * 1.5) < .5 ? .15 : 0); return; }   // the booth's striped roof
        o.m = 'cream'; o.s = .65; if (face === 1 && z > .9 && z < 1.7 && u > DOOR + 3.6 && u < DOOR + 5.4) { o.m = 'gold'; o.s = .75; o.raw = 1; }   // the lit ticket window
      },
      deco: [{ spr: 'prop_bigballoon_red', u: DOOR - 4.5, v: 5.5, z: 4.5, glow: true }, { spr: 'prop_bigballoon_blue', u: DOOR + 1.5, v: 7, z: 6.8, glow: true }, { spr: 'prop_bigballoon_sun', u: DOOR + 6, v: 5, z: 3.2, glow: true },
        { spr: 'prop_paperlantern_y', u: DOOR - 2, v: FV - .4, z: 4.3, glow: true, light: ['#ffd060', 40, .55] }, { spr: 'prop_paperlantern_p', u: DOOR + 2, v: FV - .4, z: 4.3, glow: true, light: ['#ff80c0', 40, .55] }],
      lights: [{ u: DOOR, v: 2, z: 2, col: '#ffb060', r: 50, a: .45 }, { u: DOOR + 4.5, v: FV, z: 1.3, col: '#ffe070', r: 26, a: .5 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE RAINBOW STAIR (end of the festival)
  // a broad stair of rainbow-coloured steps climbing into a bank of cloud: the start of Arc-en-Ciel Avenue
  {
    const W = 11, DOOR = 5.5, FV = 6.5, BANDS = ['rR', 'rO', 'rY', 'rG', 'rB', 'rV'];
    const st = (u, v) => Math.abs(u - DOOR) < 3 ? SP.steps(v, 0, 6, 3, 6) : 0, cloud = (u, v) => { const d = Math.hypot((u - DOOR) / 1.4, v - 7.5); return d < 3.6 ? 3 + (3.6 - d) * .7 : 0; };
    reg('rainbow_stair', { zone: 'b4z5', w: W, d: 10, door: DOOR, exitV: FV, pad: 5,
      ramps: { rR: ['#a01830', '#e03040', '#ff6070', '#ffa0a8'], rO: ['#a05010', '#f08020', '#ffb050', '#ffd8a0'], rY: ['#a08010', '#f0d020', '#fff060', '#fffab0'],
        rG: ['#208030', '#40c050', '#80f080', '#c0ffc0'], rB: ['#2050a0', '#4080e0', '#80b8ff', '#c0dcff'], rV: ['#6030a0', '#9050e0', '#c090ff', '#e8d0ff'],
        cloud: ['#7a80a8', '#9aa4c8', '#c8d0ea', '#ecf0fa', '#ffffff'], grass: ['#08100e', '#16261e', '#2c4434'] },
      emissive: ['rR', 'rO', 'rY', 'rG', 'rB', 'rV', 'cloud'],
      kind(u, v, h) { return st(u, v) && v < 6 ? 'floor' : null; },
      h(u, v) { if (st(u, v) && v < FV) return st(u, v); return SP.max(st(u, v), cloud(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02 && !st(u, v)) { o.m = 'grass'; o.s = .4; return; }
        if (cloud(u, v) && z > 3) { o.m = 'cloud'; o.s = .5 + .4 * P.slope(o.x, o.y); o.raw = 1; return; }
        o.m = BANDS[Math.max(0, Math.min(5, Math.floor(v)))]; o.s = face === 0 ? .75 : .45; o.raw = 1;
      },
      deco: [{ spr: 'prop_rainbowpost', u: DOOR - 3.6, v: -.3, z: 0, glow: true }, { spr: 'prop_rainbowpost', u: DOOR + 3.6, v: -.3, z: 0, glow: true }],
      lights: [{ u: DOOR, v: 3, z: 2, col: '#ff90ff', r: 50, a: .4 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ GRANDMA'S COTTAGE (end of the rainbow road)
  {
    const W = 15, DOOR = 7.5, FV = 1.4;
    const house = (u, v) => SP.max(box(u, v, 2, FV, 13, 8, 2.6), SP.gable(u, v, 1.4, FV - .5, 13.6, 8.5, 2.6, 5, 'u')), chim = (u, v) => box(u, v, 10, 5, 11.2, 6.2, 6);
    const fence = (u, v) => v > -.2 && v < .25 && Math.abs(u - DOOR) > 1.4 && fr(u * 2) < .5 ? .7 : 0;
    reg('grandma_cottage', { zone: 'b4z6', w: W, d: 9, door: DOOR, exitV: FV, pad: 4,
      ramps: { wall: ['#a08890', '#c0a8b0', '#dcc4cc', '#f0dce2', '#fff0f4'], roof: ['#5a2a30', '#7a3a40', '#9a4c52', '#b86068'], door: ['#a02848', '#d04068', '#f06888'],
        win: ['#c0d8e8', '#e0f0fa', '#ffffff'], flower: ['#ff6080', '#ffd060', '#c080ff'], cloud: ['#c8d0ea', '#dce2f4', '#ecf0fa', '#ffffff'], white: ['#c8c8c8', '#f0f0f0'], brick: ['#5a3028', '#7a4436', '#9a5a48'] },
      h(u, v) { if (Math.abs(u - DOOR) < .9 && v < FV + .4) return 0; return SP.max(house(u, v), chim(u, v), fence(u, v)); },
      kind(u, v, h) { return fence(u, v) ? 'low' : null; },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'cloud'; o.s = .6 + .2 * vn(u * 2, v * 2); return; }
        if (fence(u, v)) { o.m = 'white'; o.s = face === 0 ? .9 : .6; return; }
        if (chim(u, v) && z > 2.6) { P.brick(face === 2 ? v : u * 2, z, o, 'brick'); return; }
        if (z > 2.55) { o.m = 'roof'; o.s = .35 + .45 * P.slope(o.x, o.y) + (fr(u * 3) < .15 ? -.1 : 0); return; }
        if (face === 0) { o.m = 'roof'; o.s = .5; return; }
        const a = face === 2 ? v : u; o.m = 'wall'; o.s = .6 + .05 * vn(a * 3, z * 3);
        if (face === 1 && Math.abs(u - DOOR) < .9 && z < 1.8) { o.m = 'door'; o.s = .5 + (z > 1 && z < 1.2 ? .3 : 0); return; }
        if (face === 1 && z > .9 && z < 1.8 && Math.abs(u - DOOR) > 1.6 && fr(a / 2.6) > .3 && fr(a / 2.6) < .7) { o.m = 'win'; o.s = .5 + .4 * (z > 1.35 ? 1 : 0); if (z < 1) { o.m = 'flower'; o.s = hash(Math.floor(u * 4), 2); } }
      },
      deco: [{ spr: 'prop_cookiejar', u: DOOR + 1.6, v: -.4, z: 0 }, { spr: 'prop_catbed', u: DOOR - 2, v: -.5, z: 0 }],
      lights: [{ u: DOOR, v: 0, z: 1.6, col: '#ffe0c0', r: 32, a: .35 }],
    });
  }

  // ================================================================================================ ACT 5B — THE BEAST KING
  // ------------------------------------------------------------------------------------------------ THE CLAWED PASS (end of the Highlands)
  // two great standing rocks either side of the road south, raked with enormous claw marks; a wolf skull on a pole between them
  {
    const W = 13, DOOR = 6.5, FV = 1.5;
    const rockL = (u, v) => SP.dome(u, v, 2.6, 3, 2.6, 0, 6.5), rockR = (u, v) => SP.dome(u, v, 10.4, 3.4, 2.6, 0, 7.2);
    reg('claw_pass', { zone: 'b5z1', w: W, d: 7, door: DOOR, exitV: FV, pad: 3,
      ramps: { granite: ['#2a2c30', '#3c3e44', '#50525a', '#666870', '#7e8088', '#989aa2'], gash: ['#0c0c10', '#16161a', '#222228'], moor: ['#26301e', '#323e26', '#404e2e', '#4e5e38'],
        heather: ['#3e2646', '#56345c', '#6e4474'], bone: ['#aaa08e', '#c8bea8', '#e4dcc4'] },
      h(u, v) { return SP.max(rockL(u, v), rockR(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'moor'; o.s = .45 + .2 * vn(u * 2, v * 2); if (vn(u, v * 1.3) > .6) { o.m = 'heather'; o.s = .5; } return; }
        P.rockface(u + v, z, o, 'granite'); o.s = .25 + .5 * P.slope(o.x, o.y) + (o.s - .5) * .4;
        const lu = (u < 6.5 ? u - .8 : u - 8.6) - z * .35; for (let k = 0; k < 3; k++) if (Math.abs(lu - k * .55) < .12 && z > 1.2 && z < 5.6) { o.m = 'gash'; o.s = .5; }   // giant claw marks
        if (z > 5.8 && vn(u * 3, v * 3) > .5) { o.m = 'heather'; o.s = .5; }
      },
      deco: [{ spr: 'prop_packtotem', u: DOOR + 2, v: -.3, z: 0 }, { spr: 'prop_thistle', u: DOOR - 2.5, v: -.5, z: 0 }],
      lights: [],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE CITY GATE (end of Scarland)
  // a gothic stone gatehouse into London: twin octagonal turrets with spires, a pointed-arch gate, a clock face, wet slate
  {
    const W = 17, DOOR = 8.5, FV = 1.2;
    const turret = (u, v, cu) => SP.max(SP.cyl(u, v, cu, 3.6, 2, 7), SP.dome(u, v, cu, 3.6, 2, 7, 3.4));
    const body = (u, v) => box(u, v, 3, FV, 14, 6, 5.4);
    reg('london_gate', { zone: 'b5z2', w: W, d: 7, door: DOOR, exitV: FV + .3, pad: 3,
      ramps: { stone: ['#4a4640', '#625e56', '#7c776e', '#969188', '#b0aba0', '#c8c4b8'], slate: ['#1c1e24', '#262a32', '#323640', '#40444e'],
        clock: ['#c8c0a0', '#e8e0c0', '#fff8e0'], gold: ['#6a5010', '#a07c18', '#d8a830', '#f8d060'], dark: ['#0a0a0c', '#141418', '#1e1e24'], dust: ['#4e3220', '#64422a', '#7a5434'] },
      emissive: ['clock'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.5 && v < FV + 4) { const ar = 3.2 + (1.5 - Math.abs(u - DOOR)) * .6; return v > FV && v < 6 && false ? ar : 0; } return SP.max(turret(u, v, 2.4), turret(u, v, W - 2.4), body(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'dust'; o.s = .5 + .1 * vn(u * 2, v * 2); return; }
        if (z > 7) { o.m = 'slate'; o.s = .3 + .5 * P.slope(o.x, o.y); return; }
        if (face === 0) { o.m = 'stone'; o.s = .6; if (z > 5.2 && z < 5.5) { o.m = 'stone'; o.s = .8; } return; }
        const a = face === 2 ? v : u; o.m = 'stone'; P.brick(a * .7, z * .75, o, 'stone');
        if (face === 1 && Math.abs(u - DOOR) < 1 && Math.abs(z - 4.3) < .9 && Math.hypot(u - DOOR, z - 4.3) < .8) { const d = Math.hypot(u - DOOR, z - 4.3); o.m = d > .7 ? 'gold' : 'clock'; o.s = .7; o.raw = 1;
          const ang = Math.atan2(z - 4.3, u - DOOR); if (d < .55 && (Math.abs(ang - 1.2) < .06 || Math.abs(ang + .4) < .08)) { o.m = 'dark'; o.s = .3; o.raw = 0; } return; }
        if (face === 1 && Math.abs(u - DOOR) < 1.7 && z < 3.2 && z > 2.9 - Math.abs(u - DOOR) * .5) { o.m = 'stone'; o.s = .85; }   // the arch's voussoirs
        if (z > 5.1 && z < 5.4 && fr(a) < .5) { o.m = 'stone'; o.s = .4; }   // crenels
        if (face === 1 && (Math.abs(u - 2.4) < .25 || Math.abs(u - (W - 2.4)) < .25) && fr(z / 1.6) > .3 && fr(z / 1.6) < .8 && z > 1) { o.m = 'dark'; o.s = .4; }   // arrow slits
      },
      deco: [{ spr: 'prop_gaslamp', u: DOOR - 2.2, v: -.5, z: 0, light: ['#ffc060', 40, .5] }, { spr: 'prop_gaslamp', u: DOOR + 2.2, v: -.5, z: 0, light: ['#ffc060', 40, .5] }],
      lights: [{ u: DOOR, v: 0, z: 4.3, col: '#fff0c0', r: 30, a: .3 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE CLOCK TOWER (London landmark, node 'sq')
  // a tall gothic clock tower in the square: a stone shaft with lancet panels, four lit clock faces near the top, a slate spire
  {
    const W = 7, D = 7, C = 3.5;
    const shaft = (u, v) => box(u, v, 1.6, 1.6, 5.4, 5.4, 11), belfry = (u, v) => box(u, v, 1.3, 1.3, 5.7, 5.7, 13.5), spire = (u, v) => SP.hip(u, v, 1.3, 1.3, 5.7, 5.7, 13.5, 18);
    reg('clock_tower', { landmark: true, zone: 'b5z3', node: 'sq', w: W, d: D,
      ramps: { stone: ['#5a5446', '#746c5a', '#8e8670', '#a8a086', '#c0b89c', '#d6cfb4'], slate: ['#1c1e24', '#262a32', '#323640', '#40444e', '#50545e'],
        clock: ['#c8c0a0', '#e8e0c0', '#fff8e0', '#ffffff'], gold: ['#6a5010', '#a07c18', '#d8a830', '#f8d060'], dark: ['#0a0a0c', '#141418'], flag: ['#2a2c30', '#3a3c42', '#4c4e54', '#5e6066'] },
      emissive: ['clock', 'gold'],
      h(u, v) { return SP.max(shaft(u, v), belfry(u, v), spire(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.flag(u * 1.2, v * 1.2, o, 'flag'); return; }
        if (z > 13.45) { o.m = 'slate'; o.s = .3 + .5 * P.slope(o.x, o.y); if (z > 17.4) { o.m = 'gold'; o.s = .8; } return; }
        if (face === 0) { o.m = 'stone'; o.s = .7; return; }
        const a = face === 2 ? v : u; o.m = 'stone'; o.s = .55 + .06 * vn(a * 3, z * 3);
        if (z > 11 && z < 13.4) { const d = Math.hypot(a - C, z - 12.2); if (d < 1.05) { o.m = d > .92 ? 'gold' : 'clock'; o.s = .8; o.raw = 1; const ang = Math.atan2(z - 12.2, a - C);
          if (d < .8 && (Math.abs(ang - 1.57) < .07 || Math.abs(ang - .3) < .09)) { o.m = 'dark'; o.s = .2; o.raw = 0; } if (d > .78 && d < .9 && fr(ang / 6.283 * 12) < .15) { o.m = 'dark'; o.s = .3; o.raw = 0; } return; } }
        if (z < 10.8 && z > .6) { const lu = fr((a - 1.6) / 1.27); if (lu > .25 && lu < .75 && fr(z / 2) > .15 && fr(z / 2) < .85) { o.m = 'stone'; o.s = .3 + (lu < .3 || lu > .7 ? .3 : 0); } }   // lancet panels
        if (fr(z / 2) < .04) { o.m = 'stone'; o.s = .8; }
      },
      deco: [{ spr: 'prop_gaslamp', u: 0, v: -.4, z: 0, light: ['#ffc060', 40, .5] }, { spr: 'prop_gaslamp', u: W, v: D + .4, z: 0, light: ['#ffc060', 40, .5] }],
      lights: [{ u: C, v: 0, z: 12, col: '#fff0c0', r: 50, a: .45 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE SHANTY GATE (end of London)
  {
    const W = 13, DOOR = 6.5, FV = 1;
    const pile = (u, v) => { if (Math.abs(u - DOOR) < 1.3 && v < 5) return 0; return v < 5 && v > FV - .2 ? 2.2 + 1.4 * vn(u * .8, v * .8) + (hash(Math.floor(u), Math.floor(v)) > .7 ? .5 : 0) : 0; };
    const sign = (u, v) => Math.abs(u - DOOR) < 2 && v > FV && v < FV + .3 ? 3.6 : 0;
    reg('shanty_gate', { zone: 'b5z3', w: W, d: 6, door: DOOR, exitV: FV + .3, pad: 2,
      ramps: { rust: ['#3a1608', '#54220e', '#6e3016', '#8a4220', '#a2562c', '#b86e3c'], tin: ['#3a3e40', '#50565a', '#687074', '#828a8e', '#9ea6a8'], blue: ['#142a3a', '#1e3e54', '#2c5470', '#3e6c8a'],
        tarp: ['#0a2a5a', '#103c7a', '#1a50a0', '#2a6ac0'], dirt: ['#2a2014', '#3a2c1c', '#4c3a26', '#5e4a30'], white: ['#a0a0a0', '#e0e0e0'] },
      h(u, v) { return SP.max(pile(u, v), sign(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'dirt'; o.s = .5 + .1 * vn(u * 2, v * 2); return; }
        if (sign(u, v) && z > 2.6) { o.m = face === 1 ? 'white' : 'rust'; o.s = face === 1 ? (hash(Math.floor(u * 4), Math.floor(z * 6)) > .55 ? .2 : .9) : .5; return; }
        const pi = Math.floor(u / 1.1), ph = hash(pi, Math.floor(v)); o.m = ph < .5 ? 'rust' : ph < .7 ? 'tin' : ph < .85 ? 'blue' : 'tarp'; o.s = .4 + (fr(u * 5) < .5 ? .15 : 0) + (face === 0 ? .1 : 0);
      },
      deco: [{ spr: 'prop_trashbag', u: DOOR - 2, v: -.4, z: 0 }, { spr: 'prop_tire', u: DOOR + 2.2, v: -.5, z: 0 }],
      lights: [],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE CULVERT (end of the Slums)
  // a huge concrete headwall with a round storm-drain mouth, the brown water pouring out, rusted bars half torn away
  {
    const W = 15, DOOR = 7.5, FV = 1.4;
    const wall = (u, v) => box(u, v, 0, FV, W, 6, 5), mouth = (u, z) => Math.hypot(u - DOOR, z - 1.9) < 2.1;
    reg('culvert', { zone: 'b5z4', w: W, d: 7, door: DOOR, exitV: FV + .3, pad: 3,
      ramps: { conc: ['#26282a', '#323438', '#404246', '#505256', '#626468', '#76787c'], stain: ['#1c1e1a', '#262a22', '#30362a'], dark: ['#040506', '#08090a', '#0e1012'],
        rust: ['#3a1608', '#6e3016', '#a2562c'], water: ['#2a200c', '#3a2e12', '#4c3e1a', '#5e4e24', '#72622e'] },
      h(u, v) { if (Math.abs(u - DOOR) < 1.8 && v < 6) return 0; return wall(u, v); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'water'; o.s = .4 + .3 * vn(u * 2, v * 4) + (fr(v * 3 + u * .2) < .1 ? .2 : 0); if (Math.abs(u - DOOR) > 2.2) { o.m = 'conc'; o.s = .45; } return; }
        if (face === 0) { o.m = 'conc'; o.s = .65; return; }
        o.m = 'conc'; o.s = .45 + .08 * vn(u * 2, z * 2) + (fr(z / 1.2) < .04 ? -.15 : 0); if (vn(u * 1.2, z * .6) > .6) { o.m = 'stain'; o.s = .5; }
        if (face === 1 && mouth(u, z)) { o.m = 'dark'; o.s = .3; if (Math.hypot(u - DOOR, z - 1.9) > 1.9) { o.m = 'conc'; o.s = .75; } }
        if (face === 1 && Math.abs(fr((u - DOOR) * 1.2) - .5) < .08 && Math.hypot(u - DOOR, z - 1.9) < 1.9 && z > 1 + (u > DOOR ? 1.2 : 0)) { o.m = 'rust'; o.s = .5; }   // bars, half torn away
      },
      deco: [{ spr: 'prop_drainlamp', u: DOOR - 3, v: -.2, z: 3.2, glow: true, light: ['#e0f0ff', 34, .4] }],
      lights: [{ u: DOOR, v: 2, z: 1.5, col: '#a0c0c8', r: 40, a: .3 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ IRON PACK GYM (end of the Drain)
  {
    const W = 17, DOOR = 8.5, FV = 1.2, SIGN = 'IRON PACK GYM';
    reg('gym_front', { zone: 'b5z5', w: W, d: 8, door: DOOR, exitV: FV, pad: 4,
      ramps: { brick: ['#1e1e22', '#2a2a30', '#38383e', '#48484e', '#58585e'], neon: ['#1a5a08', '#3a9a18', '#70e030', '#c0ff80', '#f0ffe0'], glass: ['#2a3440', '#3e4c5a', '#566676', '#728494', '#94a6b4'],
        red: ['#3a0808', '#801818', '#d03030'], conc: ['#323438', '#404246', '#505256', '#626468'] },
      emissive: ['neon'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.1 && v < FV + .5) return 0; return box(u, v, 1, FV, W - 1, 7.5, 3.8); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'conc'; o.s = .5; return; }
        if (face === 0) { o.m = 'brick'; o.s = .45; return; }
        if (face === 1) { const sw = textW(SIGN, .2), s0 = DOOR - sw / 2, g = glyph(SIGN, u, z, s0, 2.65, .2); if (g >= 0) { o.m = 'neon'; o.s = .9; o.raw = 1; return; }
          if (z > .4 && z < 2.2 && Math.abs(u - DOOR) > 1.3 && fr(u / 2.6) > .1) { o.m = 'glass'; o.s = .35 + .3 * (fr((u - z) * 1.2) < .2 ? 1 : 0); if (hash(Math.floor(u / 2.6), 3) > .5 && z > .9 && z < 1.7 && fr(u / 2.6) > .4 && fr(u / 2.6) < .7) { o.m = 'red'; o.s = .6; } return; } }
        P.brick(face === 2 ? v : u, z, o, 'brick');
      },
      deco: [{ spr: 'prop_dumbbells', u: DOOR - 2.5, v: -.5, z: 0 }, { spr: 'prop_shaker', u: DOOR + 2.4, v: -.5, z: 0 }],
      lights: [{ u: DOOR, v: 0, z: 2.8, col: '#80ff60', r: 50, a: .4 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ FANG ARENA (end of the Den)
  // a great curved arena wall in team red, a giant wolf-head crest over the doors, banners, floodlight masts
  {
    const W = 21, DOOR = 10.5, FV = 2;
    const bowl = (u, v) => { const d = Math.hypot((u - 10.5) / 1.4, (v - 9) * 1.2); return d < 9 ? 5 + (9 - d) * .25 : 0; }, mast = (u, v) => SP.max(SP.cyl(u, v, 2, 2.6, .35, 9), SP.cyl(u, v, 19, 2.6, .35, 9));
    reg('arena_front', { zone: 'b5z6', w: W, d: 12, door: DOOR, exitV: FV, pad: 7,
      ramps: { red: ['#3a0810', '#5a1018', '#801c24', '#a82a30', '#d03c40'], white: ['#8a9098', '#c0c4c8', '#e8eaec', '#ffffff'], steel: ['#2a2e34', '#3e444c', '#566068', '#727e88'],
        crest: ['#2a2218', '#4a3c2c', '#7a6a50', '#a08c6c', '#c0a880'], glow: ['#80a0c0', '#c0e0ff', '#ffffff'], conc: ['#3a3c40', '#4e5054', '#62646a'] },
      emissive: ['glow'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.5 && v < FV + 2.4) return 0; return SP.max(bowl(u, v), mast(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'conc'; o.s = .5 + .1 * vn(u, v); return; }
        if (mast(u, v)) { if (z > 8.2) { o.m = 'glow'; o.s = .9; o.raw = 1; } else { o.m = 'steel'; o.s = .5; } return; }
        if (face === 0) { o.m = 'white'; o.s = .4 + .4 * P.slope(o.x, o.y); return; }
        o.m = 'red'; o.s = .5 + .05 * vn(u * 2, z * 2); if (fr(z / 1.4) < .06) { o.m = 'white'; o.s = .7; }
        const cd = Math.hypot((u - DOOR) * .8, z - 4); if (face === 1 && cd < 1.6) { o.m = 'crest'; o.s = .4 + .4 * (1 - cd / 1.6); if (Math.hypot(u - DOOR + .5, z - 4.3) < .18) { o.m = 'glow'; o.s = .9; o.raw = 1; } }   // the wolf crest
      },
      deco: [{ spr: 'prop_hockeynet', u: DOOR - 4, v: -.6, z: 0 }],
      lights: [{ u: 2, v: 2.6, z: 9, col: '#e0f0ff', r: 70, a: .4 }, { u: 19, v: 2.6, z: 9, col: '#e0f0ff', r: 70, a: .4 }],
    });
  }

  // ================================================================================================ ACT 6B — THE PANTHEON
  const GOLD = ['#5a3c08', '#8a5c10', '#b8801c', '#e0a830', '#f8cc50', '#ffe890'], BARK = ['#8a8a84', '#a8a8a0', '#c4c4bc', '#dcdcd4', '#f0f0e8', '#ffffff'], MOSS = ['#0a2a1a', '#0e3c24', '#145030', '#1c663c', '#267c4a'];
  // ------------------------------------------------------------------------------------------------ THE ELDEST TREE (Sacred Grove landmark, node 'heart')
  {
    const W = 11, D = 11, C = 5.5;
    // a weeping tree: a white trunk in the middle, a broad golden crown whose hanging curtain of leaves reaches down to the moss
    const R = 4.6, rad = (u, v) => R * (.78 + .3 * vn(Math.atan2(v - C, u - C) * 1.6 + 7, 3.1)), tree = (u, v) => { const d = Math.hypot(u - C, v - C), r = rad(u, v); if (d > r) return 0; return 6.2 + (r - d) * .7 + 1.1 * vn(u * .9, v * .9) + .5 * vn(u * 2.3, v * 2.3); };
    reg('eldest_tree', { landmark: true, zone: 'b6z2', node: 'heart', w: W, d: D,
      ramps: { bark: BARK, gold: GOLD, moss: MOSS, spirit: ['#4080c0', '#80c0ff', '#c0f0ff', '#ffffff'], knot: ['#3a3a34', '#5a5a52'], shade: ['#2a1a04', '#4a300a', '#6a4810'] },
      emissive: ['spirit'],
      h(u, v) { return tree(u, v); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.grass(u, v, o, 'moss'); if (vn(u * 2.4, v * 2.4) > .62) { o.m = 'gold'; o.s = .5 + .3 * vn(u * 7, v * 7); } return; }
        if (face === 0) { o.m = 'gold'; o.s = .3 + .6 * P.slope(o.x, o.y); if (o.hp > .985) { o.m = 'spirit'; o.s = .9; o.raw = 1; } return; }
        const a = face === 2 ? v : u, top = 6.6 + .4 * vn(a * 1.1, 2);
        // the hanging curtain: strands of gold leaves dropping from the crown to different lengths; through the gaps, the dark inside
        // (and the white trunk in the middle)
        const col = Math.floor(a * 2.5), len = 3 + 3.5 * hash(col, 5), wob = Math.sin(z * 4 + col) * .1, strand = Math.abs(fr(a * 2.5) - .5 + wob) < .32 && z > top - len;
        if (strand) { o.m = 'gold'; o.s = .3 + .55 * ((z - (top - len)) / len) + (o.hp - .5) * .15; }
        else if (Math.abs(a - C) < 1) { o.m = 'bark'; o.s = .45 + (hash(Math.floor(a * 5), Math.floor(z * 3)) > .86 ? -.3 : 0); }
        else { o.m = 'shade'; o.s = .25 + .25 * vn(a * 4, z * 4); }
        if (hash(col, Math.floor(z * 3)) > .94) { o.m = 'spirit'; o.s = .85; o.raw = 1; }
      },
      deco: [{ spr: 'prop_spiritlight', u: 2, v: -.2, z: 1, glow: true, fps: 3 }, { spr: 'prop_spiritlight', u: 9, v: 4, z: 2, glow: true, fps: 3 }, { spr: 'prop_groveshrine', u: C, v: -.4, z: 0 }],
      lights: [{ u: C, v: C, z: 8, col: '#ffe890', r: 80, a: .4 }, { u: C, v: 0, z: 2, col: '#80c0ff', r: 50, a: .45 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE GROVE'S EDGE (end of the Poppy Field)
  {
    const W = 13, DOOR = 6.5, FV = 1;
    const tree = (u, v, cu, cv) => { const d = Math.hypot(u - cu, v - cv), a = Math.atan2(v - cv, u - cu), R = 3.1 * (.84 + .1 * Math.sin(a * 5 + cu) + .06 * Math.sin(a * 9)); return d < R ? 4.2 + Math.sqrt(1 - (d / R) * (d / R)) * 2.6 : 0; };   // a lumpy gold crown
    reg('grove_edge', { zone: 'b6z1', w: W, d: 7, door: DOOR, exitV: FV + .3, pad: 3,
      ramps: { bark: BARK, gold: GOLD, moss: MOSS, stone: ['#3a4a40', '#4e6054', '#647868', '#7c907e'], poppy: ['#5a0a0a', '#8a1414', '#c01e1e', '#e83a2c'] },
      h(u, v) { if (Math.abs(u - DOOR) < 1.6 && v < 5) return 0; return SP.max(tree(u, v, 2.4, 3.2), tree(u, v, W - 2.4, 3.6)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.grass(u, v, o, 'moss'); if (v < 1.5 && vn(u * 3, v * 3) > .45) { o.m = 'poppy'; o.s = .6; } return; }
        if (face === 0) { o.m = 'gold'; o.s = .35 + .5 * P.slope(o.x, o.y) + (o.hp > .9 ? .15 : 0); return; }
        // the crown's flanks: hanging gold leaves in clumps, darker toward the bottom, the white trunks showing under it
        const a = face === 2 ? v : u, cl = vn(a * 2.2, z * 2.2); o.m = 'gold'; o.s = .2 + .45 * cl + (face === 1 ? .1 : -.05) - Math.max(0, 2.4 - z) * .12;
        if (z < 1.6 && fr(a / 1.7) < .22) { o.m = 'bark'; o.s = .7 + (face === 1 ? .1 : -.15); }
      },
      deco: [{ spr: 'prop_groveshrine', u: DOOR + 2, v: -.4, z: 0 }, { spr: 'prop_spiritlight', u: DOOR - 1.6, v: 1, z: 1, glow: true, fps: 3 }],
      lights: [{ u: DOOR, v: 3, z: 3, col: '#80c0ff', r: 46, a: .4 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE VILLA GATE (end of the Sacred Grove)
  // ochre gateposts with terracotta caps, iron gates thrown open, a stone wall, cypresses either side, the hillside rising behind
  {
    const W = 17, DOOR = 8.5, FV = 1.2;
    const wall = (u, v) => box(u, v, 0, FV, W, FV + 1, 1.6), post = (u, v) => SP.max(box(u, v, DOOR - 2.2, FV - .2, DOOR - 1.2, FV + 1.2, 2.8), box(u, v, DOOR + 1.2, FV - .2, DOOR + 2.2, FV + 1.2, 2.8));
    const cyp = (u, v, cu) => { const d = Math.hypot(u - cu, v - (FV + 2.6)); return d < 1 ? (1 - d) * 7 + .5 : 0; }, hill = (u, v) => v > FV + 1 ? Math.min(4, (v - FV - 1) * .9) : 0;
    reg('villa_gate', { zone: 'b6z2', w: W, d: 8, door: DOOR, exitV: FV + .3, pad: 3,
      ramps: { ochre: ['#7a4a1c', '#966024', '#b27a30', '#cc943e', '#e2ae54', '#f0c870'], terra: ['#5a1e0c', '#7a2a12', '#9a3a18', '#ba4c22', '#d6622e'], stone: ['#5a5040', '#746a56', '#8e846c', '#a89e84', '#c2b89c'],
        cypress: ['#0a1e10', '#122a16', '#1a381e', '#244828'], vine: ['#1a3010', '#264418', '#345a20', '#44702a', '#568636'], iron: ['#141418', '#1e1e24', '#2a2a32'], moss: MOSS },
      h(u, v) { if (Math.abs(u - DOOR) < 1.1 && v < 5) return Math.max(0, hill(u, v) - 3.5); return SP.max(wall(u, v), post(u, v), cyp(u, v, 3), cyp(u, v, 14), hill(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.grass(u, v, o, 'moss'); return; }
        if (cyp(u, v, 3) > z - .1 || cyp(u, v, 14) > z - .1) { if (z > .4) { o.m = 'cypress'; o.s = .3 + .4 * P.slope(o.x, o.y); return; } }
        if (post(u, v)) { o.m = z > 2.5 ? 'terra' : 'ochre'; o.s = face === 0 ? .7 : .5; return; }
        if (wall(u, v)) { P.brick(face === 2 ? v * 1.3 : u * 1.3, z * .9, o, 'stone'); if (z > 1.45) { o.m = 'terra'; o.s = .6; } return; }
        o.m = 'vine'; o.s = .35 + .35 * vn(u * 4, v * 4); if (fr(v * 1.2) < .2) { o.m = 'stone'; o.s = .5; }   // terraced vines rising behind
      },
      deco: [{ spr: 'prop_amphora', u: DOOR - 3, v: -.4, z: 0 }, { spr: 'prop_amphora', u: DOOR + 3.2, v: -.5, z: 0 }],
      lights: [],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE GARDEN STAIR (end of the Vineyard)
  // a grand white marble stair climbing into the sky gardens, balustrades draped with wisteria, urns of flowers at the landings
  {
    const W = 13, DOOR = 6.5, FV = 5.5;
    const stair = (u, v) => Math.abs(u - DOOR) < 2.6 ? SP.steps(v, 0, 5.5, 3.3, 9) : 0, bal = (u, v) => (Math.abs(u - DOOR) >= 2.6 && Math.abs(u - DOOR) < 3.4) ? SP.steps(v, 0, 5.5, 3.3, 9) + .7 : 0;
    const top = (u, v) => v >= 5.5 ? 3.3 + (Math.abs(u - DOOR) > 3.4 ? 1.2 : 0) : 0;
    reg('garden_stair', { zone: 'b6z3', w: W, d: 9, door: DOOR, exitV: FV, pad: 4,
      ramps: { marble: ['#8a8890', '#a6a4ac', '#c0bec6', '#d8d6dc', '#ececf0', '#fbfbff'], vine: ['#0e3218', '#164420', '#205a2c', '#2c7038'], wist: ['#4a2a7a', '#6a40a0', '#8c5cc4', '#b080e0', '#d4b0f8'], lawn: ['#226024', '#2c762e', '#388c3a', '#46a246'] },
      kind(u, v, h) { return stair(u, v) && v < 5.5 ? 'floor' : null; },
      h(u, v) { if (stair(u, v) && v < FV) return stair(u, v); return SP.max(stair(u, v), bal(u, v), top(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.grass(u, v, o, 'lawn'); return; }
        o.m = 'marble'; o.s = face === 0 ? .85 : .55; if (face === 1 && fr(z * 2.7) < .12) o.s = .4;
        if (bal(u, v) && face !== 0 && hash(Math.floor(u * 3), Math.floor(z * 4)) > .5) { o.m = hash(Math.floor(u * 3), Math.floor(z * 4)) > .8 ? 'wist' : 'vine'; o.s = .5 + .3 * vn(u * 5, z * 5); }
      },
      deco: [{ spr: 'prop_flowerpot', u: DOOR - 3.6, v: -.4, z: 0 }, { spr: 'prop_flowerpot', u: DOOR + 3.6, v: -.4, z: 0 }, { spr: 'prop_wisteria', u: DOOR - 3, v: 2, z: 2.4 }],
      lights: [],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE DROWNED PORTICO (end of the High Gardens)
  // the front of a sea temple half sunk in water: a pediment, a row of barnacled columns, steps going down into the flood
  {
    const W = 15, DOOR = 7.5, FV = 1.6;
    const cols = (u, v) => v > FV - .1 && v < FV + .7 && fr((u - .5) / 1.75) < .4 && u > .5 && u < W - .5 ? 3.6 : 0, roof = (u, v) => SP.gable(u, v, 0, FV - .2, W, 6, 3.6, 4.8, 'v'), cella = (u, v) => box(u, v, 1.5, FV + 1.4, W - 1.5, 6, 3.6);
    reg('sunken_portico', { zone: 'b6z4', w: W, d: 7, door: DOOR, exitV: FV + .3, pad: 3,
      ramps: { marble: ['#3a4a48', '#4e605c', '#647672', '#7c8e88', '#96a69e', '#b0beb4'], algae: ['#143a24', '#1c4e30', '#26623c', '#327848'], water: ['#1a4a5a', '#225e6e', '#2c7282', '#3a8896', '#50a0aa'], barn: ['#5a5650', '#7a766c', '#9a948a'], dark: ['#04080c', '#081016'] },
      h(u, v) { if (Math.abs(u - DOOR) < 1.2 && v < FV + 1.6) return 0; return SP.max(cols(u, v), roof(u, v), cella(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'water'; o.s = .4 + .25 * vn(u * 1.3, v * 2) + (Math.sin((u + v) * 8) > .9 ? .25 : 0); return; }
        o.m = 'marble'; o.s = .5 + .1 * vn(u * 2, z * 2) + (face === 1 ? .1 : 0) + (cols(u, v) && fr(u * 4) < .3 ? .1 : 0);
        if (z < .9 + .3 * vn(u, 3)) { o.m = 'algae'; o.s = .4 + .2 * vn(u * 5, z * 5); if (hash(Math.floor(u * 6), Math.floor(z * 6)) > .85) { o.m = 'barn'; o.s = .7; } }
        if (face === 1 && cella(u, v) && !cols(u, v) && Math.abs(u - DOOR) < 1.6 && z < 2.6) { o.m = 'dark'; o.s = .5; }
      },
      deco: [{ spr: 'prop_coral', u: DOOR - 3, v: -.4, z: 0 }, { spr: 'prop_brokenpillar', u: DOOR + 4, v: -.6, z: 0 }],
      lights: [{ u: DOOR, v: 2, z: 2, col: '#40c0c0', r: 40, a: .35 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE TEMPLE STAIR (end of the Sunken City)
  // the foot of the ziggurat: a stepped sandstone face with a steep central stair between two burning braziers, glyph bands, gold
  {
    const W = 17, DOOR = 8.5, FV = 6;
    const zig = (u, v) => { const t = Math.min(u, W - u, v * 1.3); return Math.max(0, Math.floor(t / 1.1) * 1.1) * 1.1; }, stair = (u, v) => Math.abs(u - DOOR) < 1.6 ? SP.steps(v, 0, 6, 5, 10) : 0;
    reg('temple_stair', { zone: 'b6z5', w: W, d: 9, door: DOOR, exitV: FV, pad: 4,
      ramps: { sand: ['#5a4428', '#745834', '#8e6e42', '#a88452', '#c09c64', '#d8b47a', '#ecca90'], carve: ['#3a2a18', '#4e3a22', '#644c2e'], gold: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'], fire: ['#801808', '#d04010', '#ff8a30', '#ffd080'] },
      emissive: ['fire'],
      kind(u, v, h) { return stair(u, v) && v < FV ? 'floor' : null; },
      h(u, v) { if (stair(u, v) && v < FV) return stair(u, v); return SP.max(Math.min(zig(u, v), 8), stair(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'sand'; o.s = .5 + .1 * vn(u * 2, v * 2); return; }
        if (stair(u, v)) { o.m = 'sand'; o.s = face === 0 ? .8 : .45; if (Math.abs(u - DOOR) > 1.3) { o.m = 'gold'; o.s = .6; } return; }
        o.m = 'sand'; o.s = face === 0 ? .7 : .5 + .1 * hash(Math.floor(u), Math.floor(z * 2)); if (face !== 0 && fr(z / 1.21) > .5 && fr(z / 1.21) < .7) { o.m = 'carve'; o.s = .4 + (hash(Math.floor(u * 3), Math.floor(z)) > .6 ? .2 : 0); }
      },
      deco: [{ spr: 'prop_brazier', u: DOOR - 2.4, v: -.4, z: 0, light: ['#ff9040', 44, .6] }, { spr: 'prop_brazier', u: DOOR + 2.4, v: -.4, z: 0, light: ['#ff9040', 44, .6] }],
      lights: [],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE STORM DOOR (summit of the Ziggurat)
  // a summit shrine of black basalt with a great round doorway full of swirling storm cloud and crackling light
  {
    const W = 11, DOOR = 5.5, FV = 1;
    const shrine = (u, v) => box(u, v, 1, FV, W - 1, 5, 4.6), ring = (u, z) => Math.hypot(u - DOOR, z - 1.25) < 1.6;
    reg('storm_door', { zone: 'b6z6', w: W, d: 6, door: DOOR, exitV: FV, pad: 2,
      ramps: { basalt: ['#10121a', '#181c26', '#222834', '#2e3644', '#3c4656'], rune: ['#204080', '#3070c0', '#60b0ff', '#c0e8ff'], cloud: ['#262e42', '#343e56', '#46526c', '#5c6a86', '#7684a0'], bolt: ['#a0a0ff', '#e0e0ff', '#ffffff', '#f8ec70'], sand: ['#8e6e42', '#a88452', '#c09c64'] },
      emissive: ['rune', 'bolt', 'cloud'],
      h(u, v) { return shrine(u, v); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'sand'; o.s = .5; return; }
        if (face === 1 && ring(u, z)) { const d = Math.hypot(u - DOOR, z - 1.25); if (d > 1.4) { o.m = 'rune'; o.s = .8; o.raw = 1; return; } o.m = 'cloud'; o.s = .3 + .5 * fr(Math.atan2(z - 1.25, u - DOOR) / 6.283 * 3 + d * .8); o.raw = 1; if (hash(Math.floor(u * 8), Math.floor(z * 8)) > .96) { o.m = 'bolt'; o.s = .9; } return; }
        o.m = 'basalt'; o.s = .4 + .1 * vn(u * 3, z * 3); if (Math.abs(fr(z / 1.2) - .5) < .05) { o.m = 'rune'; o.s = .6; o.raw = 1; }
      },
      deco: [{ spr: 'prop_stormpillar', u: DOOR - 3.4, v: -.4, z: 0, light: ['#60b0ff', 40, .5] }, { spr: 'prop_stormpillar', u: DOOR + 3.4, v: -.4, z: 0, light: ['#60b0ff', 40, .5] }],
      lights: [{ u: DOOR, v: 0, z: 2, col: '#80a0ff', r: 60, a: .5 }],
    });
  }

  // ================================================================================================ ACT 7B — THE PRISON BREAK
  const SPACE = ['#02020a', '#04041a', '#080a2a', '#100e3a'], STARC = ['#a0b0ff', '#e0e8ff', '#ffffff'];
  // ------------------------------------------------------------------------------------------------ PLANETS (Planetarium landmarks)
  // each planet is a big hand-lit GLOBE SPRITE (slowly turning, 8 frames) floating over a brass orrery plinth; the plinth is the
  // sculpture (it blocks), with a gold orbit ring inlaid in the floor round it. globe(): per-pixel sphere normal -> surface paint
  // (lat, lon) -> lit from the upper left with a soft terminator, ordered dither between ramp steps, a thin glowing atmosphere rim.
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
  const hex2 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const globe = (id, R, paint, o2) => { o2 = o2 || {}; const ring = o2.ring, W = Math.ceil(R * (ring ? 2.9 : 2) + 6), H = Math.ceil(R * 2 + 6), frames = [];
    const atm = hex2(o2.atm || '#a0c0ff');
    for (let f = 0; f < 8; f++) { const c = LW.mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), D = im.data, cx = W / 2, cy = H / 2, rot = f / 8 * Math.PI * 2 / (o2.slow || 3);
      const put = (x, y, rgb, a = 255) => { const q = (y * W + x) * 4; D[q] = rgb[0]; D[q + 1] = rgb[1]; D[q + 2] = rgb[2]; D[q + 3] = a; };
      const ringAt = (x, y, front) => { if (!ring) return false; const dx = (x + .5 - cx) / (R * 1.42), dy = (y + .5 - cy) / (R * .42), d = Math.hypot(dx, dy); if (d < .74 || d > 1) return false;
        if ((y + .5 - cy) < 0 === front && Math.hypot(x + .5 - cx, y + .5 - cy) < R) return false;
        const band = ring[Math.min(ring.length - 1, Math.floor(((d - .74) / .26) * ring.length * 2.3) % ring.length)]; const lit = (x < cx ? 1 : .7) * (d > .86 && d < .89 ? .55 : 1); put(x, y, hex2(band).map(v => Math.round(v * lit))); return true; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ringAt(x, y, false);   // the ring's far half, behind the globe
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const nx = (x + .5 - cx) / R, ny = (y + .5 - cy) / R, r2 = nx * nx + ny * ny;
        if (r2 > 1.12) continue; if (r2 > 1) { const a = (1.12 - r2) / .12; put(x, y, atm, Math.round(150 * a * (nx < .2 ? 1 : .4))); continue; }   // atmosphere halo
        const nz = Math.sqrt(1 - r2), lat = Math.asin(-ny), lon = Math.atan2(nx, nz) + rot;
        const L = Math.max(0, -nx * .62 - ny * .42 + nz * .66), lit = Math.min(1, .08 + L * 1.05);
        const ramp = paint(lat, lon, nx, ny); const t = Math.max(0, Math.min(.999, ramp.s * (.35 + .75 * lit) + BAYER[(y & 3) * 4 + (x & 3)] * .16)), cols = ramp.c, k = Math.floor(t * cols.length);
        let rgb = hex2(cols[k]); if (r2 > .86 && nx < .3) { const a = (r2 - .86) / .14 * .55; rgb = rgb.map((v, i) => Math.round(v + (atm[i] - v) * a)); }   // atmosphere scatter at the lit limb
        put(x, y, rgb); }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ringAt(x, y, true);   // the near half over it
      g.putImageData(im, 0, 0); frames.push(c); }
    return LW.Sprites.regCanvas(id, frames, { fps: 1.5 }); };
  const planet = (id, node, Rt, Rpx, paint, o2) => { const W = Math.ceil(Rt * 2 + 3), C = W / 2, spr = 'prop_globe_' + id;
    globe(spr, Rpx, paint, o2);
    const plinth = (u, v) => { const d = Math.hypot(u - C, v - C); return d < .9 ? 1.5 : d < 1.9 ? .55 : 0; };
    reg(id, { landmark: true, zone: 'b7z5', node, w: W, d: W,
      ramps: { brass: ['#3a2406', '#6a4410', '#9a6a1c', '#c8942c', '#f0c860'], floor: ['#06080e', '#0a0e18', '#101624', '#182032'], gold: ['#5a4010', '#9a7424', '#d0a440', '#f8dc80'] },
      emissive: ['gold'],
      h(u, v) { return plinth(u, v); },
      shade(o, u, v, z, face) {
        const d = Math.hypot(u - C, v - C);
        if (z < .02) { o.m = 'floor'; o.s = .55 + .2 * vn(u * 2, v * 2); if (Math.abs(d - Rt) < .07 || Math.abs(d - Rt * .62) < .05) { o.m = 'gold'; o.s = .55; } return; }   // inlaid orbit rings
        o.m = 'brass'; o.s = face === 0 ? .7 + .2 * (fr(Math.atan2(v - C, u - C) * 2.5) < .5 ? 1 : 0) : .45 + .15 * vn(u * 4, z * 4); if (Math.abs(z - .55) < .06 || Math.abs(z - 1.45) < .06) { o.m = 'gold'; o.s = .8; }
      },
      deco: [{ spr, u: C, v: C, z: 2.3, glow: true, fps: 1.5, dk: 2 }],
      lights: [{ u: C, v: C, z: 4, col: (o2 && o2.atm) || '#a0c0ff', r: 90, a: .35 }, { u: C, v: C, z: 1.6, col: '#f0c860', r: 30, a: .4 }] }); };
  const sw = (lat, f) => Math.sin(lat * f);
  // the gas giant: cream / amber / rust bands with wavy edges, the great red storm, a broad ring
  planet('planet_giant', 'pl1', 4.4, 58, (lat, lon) => { const b = Math.sin(lat * 9 + Math.sin(lon * 3 + lat * 4) * .35 + vn(lon * 1.5 + 9, lat * 6) * .8);
      const storm = Math.hypot((lon % 6.283 + 6.283) % 6.283 - 2.2, (lat + .35) * 2.2); if (storm < .32) return { c: ['#4a1408', '#8a2a14', '#c04a24', '#e8784a', '#ffb088'], s: .55 + (storm < .16 ? .25 : 0) };
      return b > .25 ? { c: ['#3a2410', '#6a4420', '#a07038', '#d4a464', '#f4d8a4', '#fff4e0'], s: .7 + .1 * b } : b > -.4 ? { c: ['#3a1c0c', '#6a3418', '#a05a2c', '#cc8448', '#eab070'], s: .65 } : { c: ['#2e140c', '#5a2614', '#8a4024', '#b46036', '#d8885a'], s: .6 }; },
    { ring: ['#8a7a62', '#c8b898', '#e8dcc0', '#a89a7c', '#6a5c48'], atm: '#ffd8a0' });
  // the red planet: rust plains, dark maria, craters, white polar caps
  planet('planet_red', 'pl2', 3.6, 40, (lat, lon) => { if (Math.abs(lat) > 1.18 + .08 * Math.sin(lon * 5)) return { c: ['#8a96a8', '#c4ccd8', '#eef2f8', '#ffffff'], s: .8 };
      const m = vn(lon * 1.3 + 4, lat * 2.2 + 1), cr = vn(lon * 6, lat * 6); return { c: ['#2a0c06', '#5a1a0c', '#8e3216', '#c05224', '#e47a3c', '#f8a868'], s: (m > .6 ? .45 : .72) - (cr > .74 ? .2 : 0) }; },
    { atm: '#ffa080' });
  // the blue world: deep oceans, green-brown continents, swirling white cloud
  planet('planet_blue', 'pl3', 4, 48, (lat, lon) => { const cl = vn(lon * 2.2 + 9 + lat, lat * 3.5); if (cl > .64) return { c: ['#8a96b0', '#c8d0e0', '#eef2fa', '#ffffff'], s: .85 };
      if (Math.abs(lat) > 1.25) return { c: ['#a0b0c8', '#e0e8f4', '#ffffff'], s: .8 };
      const l = vn(lon * 1.4 + 3, lat * 2 + 1); return l > .57 ? { c: ['#142e10', '#24481a', '#3c6a26', '#6a8a36', '#a09a5a'], s: .55 + (l - .57) * 1.5 } : { c: ['#04122e', '#0a225a', '#14388a', '#2458b8', '#4a84e0', '#8ab8ff'], s: .62 + .1 * vn(lon * 4, lat * 4) }; },
    { atm: '#80b8ff' });

  // ------------------------------------------------------------------------------------------------ THE SALT DOOR (end of the Rune Prison)
  {
    const W = 11, DOOR = 5.5, FV = 1.2, block = (u, v) => box(u, v, .5, FV, W - .5, 4, 5), arch = (u, z) => Math.abs(u - DOOR) < 1.3 && (z < 2.2 || Math.hypot(u - DOOR, z - 2.2) < 1.3);
    reg('salt_door', { zone: 'b7z1', w: W, d: 5, door: DOOR, exitV: FV, pad: 2,
      ramps: { jade: ['#04201c', '#082e28', '#0e3e36', '#165046', '#206458'], salt: ['#cacbd4', '#dcdde4', '#eaeaf0', '#f6f6fa', '#ffffff'], rune: ['#5a2a04', '#a05a08', '#e09a20', '#ffd060'] },
      emissive: ['salt', 'rune'],
      h(u, v) { return block(u, v); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'jade'; o.s = .45; return; }
        if (face === 1 && arch(u, z)) { o.m = 'salt'; o.s = .7 + .3 * vn(u * 3, z * 3); o.raw = 1; return; }   // the doorway is pure white light
        o.m = 'jade'; o.s = .45 + .2 * hash(Math.floor(u), Math.floor(z)); if (face === 1 && Math.abs(Math.hypot(u - DOOR, z - 2.2) - 1.6) < .15) { o.m = 'rune'; o.s = .8; o.raw = 1; }
      },
      lights: [{ u: DOOR, v: 0, z: 2, col: '#ffffff', r: 60, a: .5 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE BONE GATE (end of the Salt Flat)
  {
    const W = 13, DOOR = 6.5, FV = 1, wall = (u, v) => box(u, v, 0, FV, W, 4, 4.4), horn = (u, v, cu) => SP.cyl(u, v, cu, 2.4, .7, 6.5);
    reg('bone_gate', { zone: 'b7z2', w: W, d: 5, door: DOOR, exitV: FV + .3, pad: 2,
      ramps: { bone: ['#54483a', '#706250', '#8e7e68', '#ac9c84', '#c8baa0', '#e2d6bc'], socket: ['#080604', '#120e0a'], salt: ['#cacbd4', '#dcdde4', '#eaeaf0'] },
      h(u, v) { if (Math.abs(u - DOOR) < 1.4 && v < 4) return 0; return SP.max(wall(u, v), horn(u, v, 1.6), horn(u, v, W - 1.6)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'salt'; o.s = .7; return; }
        o.m = 'bone'; const row = Math.floor(z * 2.2), su = fr(u * 2.2 + row * .5) - .5, sz = fr(z * 2.2) - .5; o.s = .5 + .2 * (sz < -.1 ? 1 : 0) - Math.hypot(su, sz) * .3;
        if (face !== 0 && row % 2 === 0 && (Math.abs(su + .14) < .08 || Math.abs(su - .14) < .08) && Math.abs(sz) < .1) { o.m = 'socket'; o.s = .5; }
      },
      deco: [{ spr: 'prop_candles', u: DOOR - 2, v: -.4, z: 0, light: ['#ffb040', 30, .45] }, { spr: 'prop_candles', u: DOOR + 2, v: -.4, z: 0, light: ['#ffb040', 30, .45] }],
      lights: [],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE BUNKER (end of the Ossuary)
  {
    const W = 13, DOOR = 6.5, FV = 1.2, bunk = (u, v) => box(u, v, 1, FV, W - 1, 5, 2.4), roof = (u, v) => SP.dome(u, v, DOOR, 3, 5.5, 2.4, 1);
    reg('bunker', { zone: 'b7z3', w: W, d: 6, door: DOOR, exitV: FV, pad: 2,
      ramps: { bag: ['#3a3424', '#504830', '#685e40', '#827652', '#9a8e66'], conc: ['#3a3a38', '#565652', '#72726c'], mud: ['#2a1e12', '#3a2a1a', '#4c3824'], dark: ['#060504', '#0c0a08'] },
      h(u, v) { if (Math.abs(u - DOOR) < 1 && v < FV + .7) return 0; return SP.max(bunk(u, v), roof(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'mud'; o.s = .45; return; }
        if (face === 0 || z > 2.3) { o.m = 'mud'; o.s = .4 + .3 * P.slope(o.x, o.y); return; }
        const r = Math.floor(z * 3.4), id = Math.floor(u * 1.6 + (r & 1) * .5); o.m = 'bag'; o.s = .4 + .3 * hash(id, r) - (fr(z * 3.4) < .15 ? .2 : 0);
        if (face === 1 && Math.abs(z - 1.7) < .15 && Math.abs(u - DOOR) > 1.5 && Math.abs(u - DOOR) < 3.5) { o.m = 'dark'; o.s = .5; }   // firing slits
      },
      deco: [{ spr: 'prop_shellcrate', u: DOOR - 2.4, v: -.4, z: 0 }, { spr: 'prop_helmet', u: DOOR + 2.2, v: -.4, z: 0 }],
      lights: [],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE OBSERVATORY DOME (end of the Trench)
  {
    const W = 17, DOOR = 8.5, FV = 1.4, drum = (u, v) => SP.cyl(u, v, DOOR, 7, 6.5, 3.4), dome = (u, v) => SP.dome(u, v, DOOR, 7, 6.5, 3.4, 5.4), slit = (u, v) => Math.abs(u - DOOR + 1.6) < .5;
    reg('observatory', { zone: 'b7z4', w: W, d: 14, door: DOOR, exitV: FV, pad: 7,
      ramps: { brass: ['#4a3008', '#7a5010', '#a8741c', '#d09e30', '#f0c860'], copper: ['#1a4a40', '#2a6a5a', '#3a8a74', '#5aaa90'], space: SPACE, star: STARC, mud: ['#2a1e12', '#3a2a1a', '#4c3824'] },
      emissive: ['star', 'space'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.2 && v < 2.5) return 0; return SP.max(drum(u, v), dome(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'mud'; o.s = .45; return; }
        if (z > 3.35) { if (slit(u, v)) { o.m = 'space'; o.s = .4; if (o.hp > .9) { o.m = 'star'; o.s = .9; } o.raw = 1; return; } o.m = 'copper'; o.s = .3 + .5 * P.slope(o.x, o.y) + (fr(Math.atan2(v - 7, u - DOOR) * 3) < .06 ? -.15 : 0); return; }
        o.m = 'brass'; o.s = .45 + .1 * vn(u * 2, z * 2); if (Math.abs(z - 1.6) < .08) o.s = .8;
      },
      lights: [{ u: DOOR, v: 1, z: 2, col: '#a0c0ff', r: 50, a: .4 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE COMPUTER (end of the Planetarium)
  // an enormous beige 1997 desktop computer: CRT monitor glowing blue with a Word window, the tower beside it, a keyboard as a ramp
  {
    const W = 19, DOOR = 8.5, FV = 2.2, crt = (u, v) => box(u, v, 2.5, 3, 14.5, 9, 9), tower = (u, v) => box(u, v, 15.5, 2, 18.5, 9, 7), kb = (u, v) => box(u, v, 3, .2, 14, 1.8, .35);
    reg('computer', { zone: 'b7z5', w: W, d: 10, door: DOOR, exitV: FV, pad: 5,
      ramps: { beige: ['#6a6450', '#8a8268', '#aaa286', '#c8c0a2', '#e0d8bc', '#f0ead4'], screen: ['#000040', '#000080', '#1084d0', '#40a0f0', '#c0e0ff'], page: ['#c0c0c0', '#ececec', '#ffffff'], key: ['#5a5446', '#8a8268', '#c8c0a2'], navy: ['#0a102a', '#10183a', '#18224c'] },
      emissive: ['screen', 'page'],
      kind(u, v, h) { return kb(u, v) && !crt(u, v) ? 'floor' : null; },
      h(u, v) { return SP.max(crt(u, v), tower(u, v), kb(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'navy'; o.s = .45; return; }
        if (kb(u, v) && z < .4) { o.m = 'key'; o.s = (fr(u * 2.5) < .15 || fr(v * 2.5) < .15) ? .2 : .7; return; }
        if (face === 1 && crt(u, v) && u > 3.5 && u < 13.5 && z > 1.5 && z < 8) { o.m = 'screen'; o.s = .45; o.raw = 1; if (z > 7.2) { o.m = 'screen'; o.s = .7; } if (u > 5 && u < 12 && z > 2.2 && z < 6.8) { o.m = 'page'; o.s = .9; if (fr(z * 3) > .55 && fr(z * 3) < .7 && fr(u * 1.3) < .8) { o.m = 'key'; o.s = .2; o.raw = 0; } } return; }
        o.m = 'beige'; o.s = .5 + (face === 0 ? .25 : face === 2 ? -.1 : 0); if (tower(u, v) && face === 1 && Math.abs(z - 5.5) < .25) { o.m = 'key'; o.s = .2; }
      },
      lights: [{ u: 8.5, v: 3, z: 5, col: '#40a0f0', r: 80, a: .5 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE RIFT (end of Microsoft Word)
  {
    const W = 11, DOOR = 5.5, FV = 1.4, shard = (u, v, cu, h) => { const d = Math.abs(u - cu) + Math.abs(v - 3) * .6; return d < 1.4 ? (1.4 - d) / 1.4 * h : 0; };
    reg('shadow_rift', { zone: 'b7z6', w: W, d: 6, door: DOOR, exitV: FV, pad: 2,
      ramps: { crystal: ['#020104', '#06030c', '#0c0618', '#140a24'], rim: ['#8a6ac8', '#c0a8f0', '#ffffff'], ink: ['#000000', '#04020a'], page: ['#c0c0c0', '#ececec', '#ffffff'], desk: ['#006060', '#008080'] },
      emissive: ['rim'],
      h(u, v) { return SP.max(shard(u, v, 2.4, 7), shard(u, v, 8.6, 8.5), shard(u, v, 4, 4), shard(u, v, 7.2, 5)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = Math.abs(u - DOOR) < 1.6 && v < 4 ? 'ink' : 'page'; o.s = o.m === 'ink' ? .3 : .8; return; }   // the page tears open into black
        o.m = 'crystal'; o.s = .4 + .3 * P.slope(o.x, o.y); if (fr(u * 1.3 + z * .3) < .06 || P.slope(o.x, o.y) > .8) { o.m = 'rim'; o.s = .6; o.raw = 1; }
      },
      lights: [{ u: DOOR, v: 1, z: 1.5, col: '#b090e0', r: 50, a: .45 }],
    });
  }

  // ================================================================================================ ACT 8B — THE WEDDING
  // ------------------------------------------------------------------------------------------------ HIS STATUE (Monument landmark, node 'sq')
  // a colossal bronze of the vampire lord on a three-tier granite plinth in the middle of the square: a painted STATUE SPRITE
  // (180 px tall) standing on the sculpted plinth. One arm flung up with the cape spread off it like a bat wing, the other on his
  // hip, high spiked collar, widow's peak, two red jewels for eyes; green-gold patina in the folds. Floodlit.
  {
    const W = 11, D = 11, C = 5.5;
    const plinth = (u, v) => { const d = Math.max(Math.abs(u - C), Math.abs(v - C)); return d < 5 ? (d < 3.6 ? (d < 2.6 ? 3 : 2) : 1) : 0; };
    { const SW = 124, SH = 184, cx = 62, k = 1.42, c = LW.mk(SW, SH), g = c.getContext('2d'), im = g.createImageData(SW, SH), Dd = im.data;
      const BR = ['#140e06', '#22180a', '#3a2a12', '#56401c', '#745a2a', '#96783c', '#b89a54', '#dcc07a'].map(hex2), PAT = ['#1e3a2c', '#2e5640', '#467a58'].map(hex2), EYE = hex2('#ff2a2a');
      const inPoly = (x, y, P) => { let a = false; for (let i = 0, j2 = P.length - 1; i < P.length; j2 = i++) { const [x1, y1] = P[i], [x2, y2] = P[j2]; if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) a = !a; } return a; };
      const seg = (X, Y, ax, ay, bx, by, r) => { const t = Math.max(0, Math.min(1, ((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(X - ax - t * (bx - ax), Y - ay - t * (by - ay)) < r; };
      const wingL = [[-8, 28], [-31, 7], [-41, 28], [-36, 46], [-43, 70], [-36, 94], [-40, 122], [-32, 116], [-24, 122], [-17, 116], [-10, 122], [-6, 60]], wingR = wingL.map(([a, b]) => [-a, b]);
      // classic pose: both arms flung up and out, the cape spread between wrists and heels like a bat's wings
      const part = (X, Y) => {
        if (Math.hypot(X / 6.4, (Y - 17) / 8.2) < 1) return 'head';
        if (inPoly(X, Y, [[-6.4, 15], [-8.6, 11], [-5.4, 19]]) || inPoly(X, Y, [[6.4, 15], [8.6, 11], [5.4, 19]])) return 'head';   // pointed ears
        if (inPoly(X, Y, [[-11, 29], [-15, 5], [-6, 21], [0, 25], [6, 21], [15, 5], [11, 29]])) return 'collar';
        if (seg(X, Y, -9, 29, -30, 8, 3) || seg(X, Y, 9, 29, 30, 8, 3) || Math.hypot(X + 31, Y - 6) < 2.8 || Math.hypot(X - 31, Y - 6) < 2.8) return 'arm';
        if (inPoly(X, Y, [[-9.5, 27], [9.5, 27], [7.5, 63], [-7.5, 63]])) return 'body';
        if (seg(X, Y, -4.5, 62, -8, 120, 3.6) || seg(X, Y, 4.5, 62, 8, 120, 3.6)) return 'leg';
        if (inPoly(X, Y, wingL)) return 'wingL'; if (inPoly(X, Y, wingR)) return 'wingR';
        if (Y > 121 && Y < 128 && Math.abs(X) < 30) return 'base'; return null; };
      for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const X = (x + .5 - cx) / k, Y = (y + .5) / k, pt = part(X, Y); if (!pt) continue; let L;
        if (pt === 'head') { L = .66 - X / 5.6 * .4 - (Y - 17) / 7.4 * .25; if (Y < 13.5 - Math.abs(X) * .25 && !(Math.abs(X) < .9 && Y > 11)) L -= .38; if (Math.abs(Y - 18) < .8 && Math.abs(Math.abs(X) - 2.3) < 1.3) L -= .3; }   // slicked hair + widow's peak, brow shadow
        else if (pt === 'collar') L = .5 - X * .02 + (Y - 5) * .006;
        else if (pt === 'arm') L = .62 - X * .006;
        else if (pt === 'body') { L = .48 - X / 9.5 * .28; if (Math.abs(X) < (Y - 27) * .18 + 1 && Y < 46) L += .26; if (Y > 47 && Y < 50) L += .18; if (Math.abs(X) < .7 && Y > 46) L -= .12; }   // shirt front, belt, coat seam
        else if (pt === 'leg') L = .4 - X * .02 + (Math.abs(X) < 5.5 ? 0 : -.08);
        else if (pt === 'wingL' || pt === 'wingR') { const sg = pt === 'wingL' ? -1 : 1, ang = Math.atan2(Y - 7, (X - sg * 31) * sg), ribs = Math.sin(ang * 13);   // ribs fanning from the wrist
          L = (sg < 0 ? .52 : .36) + .2 * Math.sign(ribs) * Math.pow(Math.abs(ribs), .5) - Math.hypot(X - sg * 31, Y - 7) * .002; }
        else L = .45 + (Y < 123 ? .25 : 0);
        const t = Math.max(0, Math.min(.999, L + BAYER[(y & 3) * 4 + (x & 3)] * .14)); let rgb = BR[Math.floor(t * BR.length)];
        if ((pt === 'wingL' || pt === 'wingR' || pt === 'leg') && L < .2 && vn(x * .18, y * .18) > .72) rgb = PAT[Math.min(2, Math.max(0, Math.floor(L * 7)))];   // a little verdigris in the deepest folds
        const q = (y * SW + x) * 4; Dd[q] = rgb[0]; Dd[q + 1] = rgb[1]; Dd[q + 2] = rgb[2]; Dd[q + 3] = 255; }
      for (const ex of [-2.3, 2.3]) { const x = Math.round(cx + ex * k - .5), y = Math.round(18 * k); for (const dx of [0, 1]) { const q = (y * SW + x + dx) * 4; Dd[q] = EYE[0]; Dd[q + 1] = EYE[1]; Dd[q + 2] = EYE[2]; Dd[q + 3] = 255; } }
      // 1px dark outline round the silhouette
      const O = Dd.slice(); for (let y = 1; y < SH - 1; y++) for (let x = 1; x < SW - 1; x++) { const q = (y * SW + x) * 4; if (O[q + 3]) continue; if (O[q + 7] || O[q - 1] || O[q + SW * 4 + 3] || O[q - SW * 4 + 3]) { Dd[q] = 10; Dd[q + 1] = 6; Dd[q + 2] = 4; Dd[q + 3] = 255; } }
      g.putImageData(im, 0, 0); LW.Sprites.regCanvas('prop_vampstatue', [c], { glow: false }); }
    reg('vamp_statue', { landmark: true, zone: 'b8z1', node: 'sq', w: W, d: D,
      ramps: { granite: ['#4a4a52', '#626270', '#7c7c8a', '#9696a4', '#b0b0bc', '#c8c8d2'], gold: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'] },
      h(u, v) { return plinth(u, v); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.cobble(u * 1.2, v * 1.2, o, 'granite'); o.s += .15; return; }
        o.m = 'granite'; o.s = face === 0 ? .8 : .55 + (fr(z) < .1 ? -.2 : 0); if (face === 1 && z > 2.2 && z < 2.8 && Math.abs(u - C) < 1.6) { o.m = 'gold'; o.s = .7; }   // a gold plaque: his name, of course
      },
      deco: [{ spr: 'prop_vampstatue', u: C, v: C, z: 3, dk: 3 }, { spr: 'prop_brazier', u: 0, v: -.3, z: 0, light: ['#ff9040', 44, .55] }, { spr: 'prop_brazier', u: W, v: D + .3, z: 0, light: ['#ff9040', 44, .55] },
        { spr: 'prop_brazier', u: W, v: -.3, z: 0, light: ['#ff9040', 44, .55] }],
      lights: [{ u: C, v: -1, z: 6, col: '#fff0d0', r: 110, a: .4 }, { u: C, v: C, z: 13, col: '#ff3030', r: 22, a: .5 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE FORTRESS GATE (end of Monument Square)
  {
    const W = 15, DOOR = 7.5, FV = 1.2, tw = (u, v, cu) => SP.max(box(u, v, cu - 1.8, FV, cu + 1.8, FV + 3.6, 6), SP.hip(u, v, cu - 2.1, FV - .3, cu + 2.1, FV + 3.9, 6, 8.4)), curtain = (u, v) => box(u, v, 0, FV + .6, W, FV + 3, 4.4);
    reg('fortress_gate', { zone: 'b8z1', w: W, d: 6, door: DOOR, exitV: FV + .3, pad: 3,
      ramps: { stone: ['#2e323c', '#40444e', '#545862', '#6a6e78', '#82868e'], snow: ['#a8b4ca', '#c4d0e2', '#dce6f2', '#f0f6fc', '#ffffff'], timber: ['#2a1a0c', '#3e2814', '#54381e', '#6a4a28'], red: ['#3a0810', '#6a0c18', '#9a1424'], granite: ['#7c7c8a', '#9696a4', '#b0b0bc'] },
      h(u, v) { if (Math.abs(u - DOOR) < 1.3 && v < FV + 3.4) return 0; return SP.max(tw(u, v, 2.2), tw(u, v, W - 2.2), curtain(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'granite'; o.s = .6; return; }
        if (z > 5.95) { o.m = face === 0 && vn(u * 2, v * 2) > .4 ? 'snow' : 'red'; o.s = .4 + .4 * P.slope(o.x, o.y); return; }
        if (face === 0) { o.m = 'snow'; o.s = .85; return; }
        const r = Math.floor(z * 2.4), id = Math.floor((face === 2 ? v : u) * 1.2 + (r & 1) * .5); o.m = 'stone'; o.s = .4 + .3 * hash(id, r) - (fr(z * 2.4) < .12 ? .2 : 0);
        if (face === 1 && Math.abs(u - DOOR) < 1.6 && z < 3.4) { o.m = 'timber'; o.s = .5; }   // the gate's timber frame
        if (face === 1 && z > 2.6 && z < 3.8 && (Math.abs(u - 2.2) < .9 || Math.abs(u - (W - 2.2)) < .9)) { o.m = 'red'; o.s = .55 + (fr(z * 4) < .2 ? .2 : 0); }   // banners
      },
      lights: [{ u: DOOR, v: 1, z: 2.5, col: '#ffb060', r: 40, a: .4 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE AIRSHIP DOCK (end of the Winter Siege)
  // a mooring mast and the flank of a great crimson airship tied up alongside, its gangplank down
  {
    const W = 19, DOOR = 9.5, FV = 2.5, hull = (u, v) => { const t = (u - 1) / 17; if (t < 0 || t > 1 || v < FV || v > FV + 4) return 0; return 2.4 * Math.sin(Math.PI * t) + 1.2; },
      envelope = (u, v) => { const du = (u - 9.5) / 9, dv = (v - (FV + 2)) / 2.6; const r = du * du + dv * dv; return r < 1 ? 6 + 2.6 * Math.sqrt(1 - r) : 0; }, plank = (u, v) => Math.abs(u - DOOR) < 1 && v < FV ? 0 : 0;
    reg('airship_dock', { zone: 'b8z2', w: W, d: 8, door: DOOR, exitV: FV, pad: 4,
      ramps: { hull: ['#1a0c08', '#2a140c', '#3e1e12', '#542a18', '#6e3a22'], crimson: ['#3a0810', '#6a0c18', '#9a1424', '#c82030', '#e85060'], brass: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'], deck: ['#543418', '#6e4622', '#88582c'], snow: ['#c4d0e2', '#dce6f2', '#f0f6fc'], rope: ['#5a4a30', '#7a6a48'] },
      h(u, v) { if (Math.abs(u - DOOR) < 1.1 && v < FV + 2) return v > FV - .1 ? 1.2 : 0; const hv = hull(u, v); return hv ? Math.max(hv, envelope(u, v)) : 0; },
      kind(u, v, h) { return Math.abs(u - DOOR) < 1.1 && v < FV + 2 ? 'floor' : null; },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'snow'; o.s = .7; return; }
        if (Math.abs(u - DOOR) < 1.1 && v < FV + 2) { o.m = 'deck'; o.s = .6; return; }
        if (z > 5.9) { o.m = 'crimson'; o.s = .3 + .6 * P.slope(o.x, o.y) + (fr(u * 1.5) < .08 ? -.15 : 0); if (Math.abs(fr(u / 4) - .5) < .02) { o.m = 'brass'; o.s = .7; } return; }
        if (z > 3.2) { o.m = 'rope'; o.s = .5; return; }
        o.m = 'hull'; o.s = .4 + .3 * (fr(z * 2.5) < .5 ? 1 : 0); if (Math.abs(z - 2.6) < .1) { o.m = 'brass'; o.s = .7; } if (face === 1 && Math.abs(z - 1.7) < .2 && fr(u * .8) < .25) { o.m = 'hull'; o.s = .1; }
      },
      lights: [{ u: DOOR, v: 2, z: 3, col: '#ffb060', r: 40, a: .35 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE TOWER DOOR (end of the Armada)
  {
    const W = 13, DOOR = 6.5, FV = 1.2, wall = (u, v) => box(u, v, 0, FV, W, 5, 9), arch = (u, z) => Math.abs(u - DOOR) < 1.4 && (z < 2.6 || Math.hypot(u - DOOR, z - 2.6) < 1.4);
    reg('tower_door', { zone: 'b8z3', w: W, d: 6, door: DOOR, exitV: FV, pad: 2,
      ramps: { tower: ['#2a2430', '#3a3242', '#4c4256', '#5e526a', '#70647c'], win: ['#6a3008', '#c06010', '#f0a030', '#ffd870'], iron: ['#141418', '#22222a', '#32323c'], deck: ['#543418', '#6e4622', '#88582c'], red: ['#3a0810', '#6a0c18', '#9a1424'] },
      emissive: ['win'],
      h(u, v) { return wall(u, v); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.planks(u, v, o, 'deck'); return; }
        o.m = 'tower'; o.s = .45 + .06 * vn(u * 2, z * 2);
        if (face === 1 && arch(u, z)) { o.m = Math.hypot(u - DOOR, z - 2.6) > 1.2 && z > 2.6 ? 'iron' : 'red'; o.s = .45 + (fr(u * 2) < .1 ? -.2 : 0); return; }
        const wu = fr(u / 1.8) - .5; if (Math.abs(wu) < .2 && z > 4 && fr(z / 1.6) > .2 && fr(z / 1.6) < .85) { o.m = 'win'; o.s = .4 + .4 * hash(Math.floor(u / 1.8), Math.floor(z / 1.6)); o.raw = 1; }
      },
      lights: [{ u: DOOR, v: 0, z: 2, col: '#ffb060', r: 44, a: .4 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE LIBRARY DOORS (end of the Balcony)
  {
    const W = 11, DOOR = 5.5, FV = 1, wall = (u, v) => box(u, v, 0, FV, W, 4, 6), pedi = (u, v) => SP.gable(u, v, 1, FV - .4, W - 1, FV + .4, 4.6, 6, 'v');
    reg('library_doors', { zone: 'b8z4', w: W, d: 5, door: DOOR, exitV: FV, pad: 2,
      ramps: { stone: ['#4a4650', '#625e6a', '#7c7884', '#96929e', '#b0acb8', '#c8c4d0'], oak: ['#2c1a0c', '#3e2614', '#52341c', '#684426'], brass: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'] },
      h(u, v) { return SP.max(wall(u, v), pedi(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.flag(u, v, o, 'stone'); return; }
        o.m = 'stone'; o.s = .6 + .06 * vn(u * 2, z * 2); if (face === 1 && (Math.abs(u - 1.4) < .3 || Math.abs(u - (W - 1.4)) < .3) && z < 4.5) { o.s = .8 + (fr(u * 6) < .3 ? .05 : 0); }   // columns
        if (face === 1 && Math.abs(u - DOOR) < 1.5 && z < 3.4) { o.m = 'oak'; o.s = .45 + (Math.abs(u - DOOR) < .05 ? -.2 : 0) + (fr(z * 1.5) < .08 ? -.15 : 0); if (Math.abs(z - 1.7) < .1 && Math.abs(Math.abs(u - DOOR) - .3) < .12) { o.m = 'brass'; o.s = .8; } }
      },
      lights: [{ u: DOOR, v: 0, z: 2.5, col: '#ffd070', r: 34, a: .35 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE BALLROOM DOORS (end of the Library)
  {
    const W = 13, DOOR = 6.5, FV = 1, wall = (u, v) => box(u, v, 0, FV, W, 4, 5);
    reg('ballroom_doors', { zone: 'b8z5', w: W, d: 5, door: DOOR, exitV: FV, pad: 2,
      ramps: { white: ['#8a8890', '#a8a6ae', '#c4c2ca', '#dcdae0', '#f0eef2', '#ffffff'], gold: ['#6a4a08', '#a07010', '#d0a020', '#f8d050', '#fff0a0'], mirror: ['#4a5a6a', '#6a7a8c', '#94a4b4', '#c0ccd8'], parq: ['#56301a', '#724424', '#8e582e', '#aa6e3a'] },
      emissive: ['gold'],
      h(u, v) { return wall(u, v); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.planks(u * 1.5, v * 1.5, o, 'parq'); return; }
        o.m = 'white'; o.s = .72; if (fr(z * 1.4) < .05) { o.m = 'gold'; o.s = .7; }
        if (face === 1 && Math.abs(u - DOOR) < 1.6 && z < 3.6) { o.m = 'mirror'; o.s = .5 + .3 * (fr((u - z) * 1.3) < .2 ? 1 : 0); if (Math.abs(u - DOOR) > 1.45 || z > 3.45 || Math.abs(u - DOOR) < .05) { o.m = 'gold'; o.s = .85; o.raw = 1; } }
        if (z > 4.6) { o.m = 'gold'; o.s = .75; o.raw = 1; }
      },
      lights: [{ u: DOOR, v: 0, z: 3, col: '#fff0c0', r: 50, a: .45 }],
    });
  }
  // ------------------------------------------------------------------------------------------------ THE ORATORY STAIR (end of the Ballroom)
  // a sweep of crimson-carpeted steps up to the chapel's great door under a rose window of stained glass
  {
    const W = 13, DOOR = 6.5, FV = 4.5, st = (u, v) => Math.abs(u - DOOR) < 2.4 ? SP.steps(v, 0, 4.5, 2.2, 7) : 0, wall = (u, v) => v >= 4.5 ? 2.2 + 4.8 : 0;
    const rose = (u, z) => { const d = Math.hypot(u - DOOR, z - 6.6); return d < 1.6 ? d : -1; };
    reg('oratory_stair', { zone: 'b8z6', w: W, d: 7, door: DOOR, exitV: FV, pad: 3,
      ramps: { stone: ['#24202a', '#34303c', '#46404e', '#5a5462', '#6e6878'], aisle: ['#3a0810', '#5a0c18', '#7a1422', '#9a2030'], glassR: ['#4a0818', '#8a1030', '#d02050', '#ff6090'], glassV: ['#2a0a4a', '#4a1480', '#7a30c0', '#b070f0'], gold: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'], parq: ['#56301a', '#724424', '#8e582e'] },
      emissive: ['glassR', 'glassV'],
      kind(u, v, h) { return st(u, v) && v < 4.5 ? 'floor' : null; },
      h(u, v) { if (st(u, v) && v < FV) return st(u, v); return SP.max(st(u, v), wall(u, v), Math.abs(u - DOOR) >= 2.4 && v < 4.5 ? SP.steps(v, 0, 4.5, 2.2, 7) + .8 : 0); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.planks(u * 1.5, v * 1.5, o, 'parq'); return; }
        if (st(u, v) && v < 4.5) { o.m = 'aisle'; o.s = face === 0 ? .6 : .35; if (Math.abs(u - DOOR) > 2) { o.m = 'gold'; o.s = .6; } return; }
        o.m = 'stone'; o.s = .45 + .06 * vn(u * 2, z * 2);
        if (face === 1 && v >= 4.4) { const d = rose(u, z); if (d >= 0) { const a = Math.atan2(z - 6.6, u - DOOR), sec = Math.floor((a + Math.PI) / (Math.PI / 6)); o.m = d < .3 ? 'gold' : sec & 1 ? 'glassR' : 'glassV'; o.s = .5 + .35 * (1 - d / 1.6); o.raw = 1; if (Math.abs(d - 1.5) < .1 || fr((a + Math.PI) / (Math.PI / 6)) < .08) { o.m = 'stone'; o.s = .3; o.raw = 0; } return; }
          if (Math.abs(u - DOOR) < 1.2 && z < 4.6 + 1) { o.m = 'aisle'; o.s = .4; } }
      },
      deco: [{ spr: 'prop_candles', u: DOOR - 3, v: -.3, z: 0, light: ['#ffb040', 30, .45] }, { spr: 'prop_whiteroses', u: DOOR + 3, v: -.3, z: 0 }],
      lights: [{ u: DOOR, v: 5, z: 6.6, col: '#ff4080', r: 70, a: .45 }],
    });
  }
})();
