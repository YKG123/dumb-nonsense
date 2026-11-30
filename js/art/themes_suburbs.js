// Lanternwitch — ACT 4 themes: suburbs (street grid + the boarded house camp), manor (Sascha Manor), crypt (Kitty Crypt),
// factory (the Letter Factory), assembly (Assembly Line), netsu (Netsu Networks office tower). Contract: js/world.js header.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  const LETTERS = ['prop_letter0', 'prop_letter1', 'prop_letter2', 'prop_letter3', 'prop_letter4', 'prop_letter5', 'prop_letter6', 'prop_letter7'];

  // ======================================================================================== SUBURBS
  // Identical houses in the dark: clapboard siding, boarded windows, shingle roofs; lawns, sidewalks, asphalt streets.
  LW.Themes.reg('suburbs', { portal: '#ffb850', dry: true,
    ramps: {
      lawn: ['#0a120c', '#101c12', '#182a18', '#223a20', '#2e4c28', '#3e6034'],
      asphalt: ['#0e0e12', '#16161c', '#202026', '#2c2c32', '#3a3a40'],
      curb: ['#1c1c22', '#2c2c32', '#44444a', '#62626a', '#84848a'],
      siding: ['#1a1c26', '#2a2e3c', '#3e4456', '#565e72', '#727a8e', '#9098aa'],
      roof: ['#100c10', '#1c1418', '#2a1e22', '#3a2a2c', '#4c3836'],
      board: ['#1c120a', '#2e1e10', '#443018', '#5c4220'],
      glow: ['#402008', '#804010', '#d08030', '#ffd080'],
      pool: ['#04141c', '#082430', '#0e3646', '#16505e', '#227078', '#3a9894', '#7ad0c4'],   // a backyard pool, its underwater light still on
      dark: ['#060608', '#0a0a0e', '#101016'],
    },
    emissive: ['glow'],
    ambient: '#5e6888', bg: '#05060a', fogCol: '#0e1220', blend: .3, frontScale: .3,
    hgt: { wall: (x, y, c) => 1.5 + (c.dist >= 1 ? .5 * Math.min(1, c.dist / 2) : 0), low: () => .38, pit: () => -.3, rock: (x, y, c) => { const fx = x - c.ix - .5, fy = y - c.iy - .5; return Math.abs(fx) < .44 && Math.abs(fy) < .3 ? .42 + (Math.abs(fx) < .2 ? .2 : 0) : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'lawn'); o.s *= .85; break;
        case 'path': { o.m = 'asphalt'; o.s = .45 + .1 * vn(x * 3, y * 3) + (o.hp - .5) * .08; const s = c.same, fx = x - c.ix, fy = y - c.iy;
          if ((fx < .16 && !(s & 1)) || (fy < .16 && !(s & 2)) || (fx > .84 && !(s & 4)) || (fy > .84 && !(s & 8))) { o.m = 'curb'; o.s = .65; } break; }
        case 'wall': o.m = 'roof'; o.s = .45 + ((fr(x * 3) < .15) !== (fr(y * 3) < .15) ? -.12 : 0) + (o.hp - .5) * .1; break;   // shingles
        case 'low': Pat.planks(x, y, o, 'board'); o.s += .15; break;   // fences / barricades
        case 'rock': { o.m = hash(c.ix, c.iy) > .5 ? 'siding' : 'roof'; const fx = Math.abs(x - c.ix - .5); o.s = .55 + (o.hp - .5) * .06; if (fx > .16 && fx < .22) { o.m = 'dark'; o.s = .5 + (fr((x + y) * 3) < .2 ? .3 : 0); } break; }   // parked cars: roof, windscreen glare
        case 'pit': { Pat.water(x, y, o, 'pool'); const r = Math.hypot(fr(x / 3) * 3 - 1.5, fr(y / 3) * 3 - 1.5); o.s = o.s * .8 + (r < .5 ? .3 * (1 - r / .5) : 0); if (vn(x * 4, y * 4) > .82) { o.m = 'lawn'; o.s = .4; } break; }   // pool: lit from below, leaves floating
        default: o.m = 'roof'; o.s = .25 + .2 * vn(x, y);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { Pat.planks(u * 2, z * 3, o, 'board'); return; }
      if (kind === 'rock') { o.m = hash(c.ix, c.iy) > .5 ? 'siding' : 'curb'; o.s = .42 + .12 * vn(u * 3, z * 4) + (fr(u * 2.2) < .06 ? -.15 : 0); if (z > .4 && z < .6) { o.m = 'dark'; o.s = .4 + (fr((u + z) * 3) < .15 ? .4 : 0); } else if (z < .13) { o.m = 'dark'; o.s = fr(u * 1.2) < .4 ? .7 : .25; } return; }   // car body, glinting windows, tyres
      if (kind === 'pit') { o.m = 'curb'; o.s = .55 + .1 * hash(Math.floor(u * 4), Math.floor(z * 8)) - (fr(u * 4) < .1 ? .2 : 0) - (z < -.2 ? .15 : 0); if (z > -.05) o.s = .8; return; }   // tiled pool wall, coping
      // clapboard siding, windows: boarded (planks) or, rarely, lit from inside
      o.m = 'siding'; o.s = .45 + (fr(z * 6) < .2 ? -.12 : 0) + .05 * vn(u, z);
      const du = fr(u / 2.5) * 2.5 - 1.25, dz = z - .95, win = Math.abs(du) < .42 && Math.abs(dz) < .32;
      if (win && o.hh > 1) { const lit = hash(Math.floor(u / 2.5), c.iy * 7 + c.ix) > .86; if (lit) { o.m = 'glow'; o.s = .6 + .3 * o.hp; o.raw = 1; } else { o.m = 'board'; o.s = fr(z * 5 + du) < .3 ? .3 : .55; } }
      if (z < .1) { o.m = 'curb'; o.s = .35; } if (z > o.hh - .08) { o.m = 'roof'; o.s = .6; }
    },
    props: [
      { spr: 'prop_mailbox', on: 'floor', near: 'wall', density: .025, r: .2 },
      { spr: 'prop_picket', on: 'floor', near: 'wall', density: .03, bake: true },
      { spr: 'prop_streetlamp', on: 'floor', near: 'wall', density: .012, r: .2 },
      { spr: 'prop_trashcan', on: 'floor', density: .006, r: .3 },
      { spr: 'prop_hydrant', on: 'floor', density: .004, r: .2 },
      { spr: 'prop_gw_bush1', on: 'floor', near: 'wall', density: .03, bake: true },
    ],
    weather: { kind: 'leaf', cols: ['#4a3828', '#6a4830', '#3a2a20'], rate: 3 },
    mini: { floor: '#223a20', path: '#2c2c32', wall: '#3a2a2c', pit: '#0a0a0e' },
  });

  // ======================================================================================== SASCHA MANOR
  // A vampire countess' house: polished checkerboard floors, violet wallpaper, dark wainscot, gilt frames, too many cat beds.
  LW.Themes.reg('manor', { portal: '#b070e0',
    ramps: {
      check: ['#0e0c12', '#1a1820', '#2c2a34', '#46424e', '#66606c', '#8a8490', '#b0aab4'],
      paper: ['#140c1c', '#22142e', '#341e44', '#4a2c5c', '#623c76', '#7c5090'],
      wood: ['#120806', '#22100a', '#361a10', '#4c2616', '#64341e'],
      rug: ['#18060c', '#320c16', '#521420', '#781e2a', '#9e3036'],
      gilt: ['#2a1c08', '#4a3410', '#7a5818', '#b08428', '#e0b848'],
      dark: ['#050406', '#0a080c', '#100c14', '#16121a'],
    },
    ambient: '#6a5c78', bg: '#050406', fogCol: '#120a18', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.1, low: () => .45, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .28, 2.1, .24) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'check'; o.s = ((Math.floor(x) + Math.floor(y)) & 1 ? .32 : .62) + .06 * vn(x * 3, y * 3) + (o.hp > .97 ? .2 : 0); break;
        case 'path': { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .1, edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
          o.m = edge ? 'gilt' : 'rug'; o.s = edge ? .6 : .45 + (fr((x + y) * 2) < .2 ? .12 : 0); break; }
        case 'wall': if (c.dist <= 1) { o.m = 'wood'; o.s = .5; } else { o.m = 'dark'; o.s = .6 - .15 * c.dist; } break;
        case 'low': Pat.planks(x, y, o, 'wood'); o.s += .15; break;
        case 'rock': o.m = 'gilt'; o.s = .65; break;
        case 'pit': Pat.planks(x, y, o, 'wood'); o.s *= .55; if (vn(x * 2.3, y * 2.3) > .45) { o.m = 'dark'; o.s = .15 + .3 * vn(x * 5, y * 5); } break;   // floor fallen through to the cellar: broken boards over the dark
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { Pat.planks(u, z * 2.5, o, 'wood'); if (z > o.hh - .08) { o.m = 'gilt'; o.s = .6; } return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'wood', .28, { flutes: 5, base: .24, baseM: 'gilt', cap: .14, capM: 'gilt' }); if (fr(z * 2) < .05) { o.m = 'gilt'; o.s = .7; } return; }   // carved newel posts
      if (kind === 'pit') { o.m = 'wood'; o.s = .3 + (fr(u * 2) < .2 ? .2 : 0) - (z < -.15 ? .15 : 0); return; }   // joists
      if (z < .55) { o.m = 'wood'; o.s = .45 + (fr(u * 1.5) < .08 ? -.15 : 0); if (z > .5) { o.m = 'gilt'; o.s = .6; } return; }   // wainscot + rail
      o.m = 'paper'; o.s = .45 + (Math.abs(fr(u * 2) - .5) + Math.abs(fr(z * 3) - .5) < .22 ? .12 : 0);   // damask diamonds
      if (o.f === 1 && o.hh > 1.4) { const du = fr(u / 3) * 3 - 1.5; if (Math.abs(du) < .5 && Math.abs(z - 1.2) < .35) { o.m = Math.abs(du) > .42 || Math.abs(z - 1.2) > .28 ? 'gilt' : 'dark'; o.s = o.m === 'gilt' ? .7 : .35 + .2 * vn(u * 4, z * 4); } }   // portraits
      if (z > o.hh - .12) { o.m = 'wood'; o.s = .55; }
    },
    props: [
      { spr: 'prop_hl_candelabra', on: 'floor', near: 'wall', density: .03 },
      { spr: 'prop_clock', on: 'floor', near: 'wall', density: .006, r: .35 },
      { spr: 'prop_vase', on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_catbed', on: 'floor', density: .01, bake: true },
    ],
    weather: { kind: 'mote', cols: ['#c8a8e0', '#a888c0'], rate: 2 },
    mini: { floor: '#46424e', path: '#781e2a', wall: '#22100a', pit: '#320c16' },
  });

  // ======================================================================================== KITTY CRYPT
  // Sandstone tomb under the manor, gone Egyptian: hieroglyph columns on the walls (scarabs, Eyes of Horus, ankhs, seated cats),
  // a painted frieze under the cornice, papyrus columns banded in lapis / gold / ochre, scratch marks everywhere, violet torch glow.
  // Glyphs are 7x7 pixel bitmaps. A side face is mapped 1 world unit = 16 px both along the wall (u) and up it (z), so they land crisp.
  const GLYPHS = [
    ['.#...#.', '..###..', '.#####.', '#.###.#', '.#####.', '#.###.#', '..#.#..'],   // scarab
    ['.#####.', '.......', '..###..', '.##.##.', '..###.#', '...#..#', '..#..#.'],   // Eye of Horus (wedjat)
    ['..###..', '.#...#.', '.#...#.', '..###..', '#######', '...#...', '...#...'],   // ankh
    ['.#.#...', '.###...', '.##....', '.###...', '..###..', '..####.', '.#####.'],   // seated cat (Bastet)
    ['...##..', '..###..', '..##...', '..##...', '..##...', '..#....', '.##....'],   // feather (Ma'at)
    ['.......', '#.#.#.#', '.#.#.#.', '.......', '#.#.#.#', '.#.#.#.', '.......'],   // water
    ['..###..', '.#####.', '.#####.', '..###..', '#.....#', '.#...#.', '..###..'],   // sun disc in horns
    ['...#...', '..###..', '...#...', '...#...', '..###..', '.#.#.#.', '#..#..#'],   // reed / papyrus
  ];
  const GLW = [3, 3, 2, 2, 1, 1, 1, 1];   // scarabs and eyes are the common ones
  const pickGlyph = h => { let t = h * 12, i = 0; while (i < GLYPHS.length - 1 && (t -= GLW[i]) > 0) i++; return i; };
  const INK = ['lapis', 'ochre', 'stone', 'lapis', 'ochre'];   // dark inks on pale plaster (gold on sand does not read)
  const glyphPx = (gi, gx, gy) => gx >= 0 && gy >= 0 && gx < 7 && gy < 7 && GLYPHS[gi][gy][gx] === '#';
  // papyrus column: round disc base, shaft, square abacus on top. Shared by rocks and lone wall cells ('+' pillars in the maze).
  const COLR = .27, colH = (x, y, c, H) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = u * u + v * v;
    if (d < COLR * COLR) return Math.abs(u) < .19 && Math.abs(v) < .19 ? H + .08 : H; return d < .42 * .42 ? .16 : 0; };
  const lone = c => c.kind === 'wall' && c.nb === 15;
  function colSide(z, c, o) {
    const nx = o.x - c.ix - .5, ny = o.y - c.iy - .5, H = o.hh, l = Math.hypot(nx, ny) || 1, li = (-.6 * nx + .5 * ny) / l;
    if (z < .17) { o.m = 'sand'; o.s = .7 + .12 * li; return; }                          // base disc
    const hx = Math.round((nx - ny) * 16), pz = Math.floor(z * 16 + .001), top = Math.round(H * 16), ang = Math.atan2(ny, nx);
    o.m = 'sand'; o.s = .55 + .34 * li + (o.hp - .5) * .05; o.raw = 1;
    if (fr(ang * 8 / 6.283) < .22) o.s *= .8;                                            // papyrus-bundle ribs
    if (pz >= top - 2) { o.m = 'gold'; o.s = .45 + .35 * li; return; }                   // abacus / capital rim
    const bandZ = top - 3 - pz;                                                           // banded collar under the capital
    if (bandZ >= 0 && bandZ < 9) { const b = [0, 1, 2, 1, 0, 3, 1, 3, 2][bandZ]; o.m = ['lapis', 'gold', 'ochre', 'stone'][b]; o.s = (b === 3 ? .35 : .5) + .3 * li; return; }
    const lz = pz - 3;                                                                     // lotus sepals around the foot
    if (lz >= 0 && lz < 7) { const t = fr(ang * 6 / 6.283 + .5), w = .5 * (1 - lz / 7); if (Math.abs(t - .5) < w) { o.m = (Math.floor(ang * 6 / 6.283 + .5) & 1) ? 'lapis' : 'gold'; o.s = .4 + .3 * li; return; } }
    // a cartouche facing the camera: gold oval frame, three glyphs stacked inside
    if (nx + ny > 0 && Math.abs(hx) <= 4) { const cz0 = 12, cz1 = top - 13;
      if (pz >= cz0 && pz <= cz1) { const edge = Math.abs(hx) === 4 || pz === cz0 || pz === cz1;
        if (edge) { o.m = 'gold'; o.s = .65 + .2 * li; return; }
        o.m = 'sand'; o.s = .75 + .1 * li; const gy = cz1 - 1 - pz, row = Math.floor(gy / 8), gi = pickGlyph(hash(c.ix * 7 + row, c.iy * 3 + 11));
        if (glyphPx(gi, hx + 3, gy - row * 8)) { const m = INK[(row + c.ix + c.iy) % 5]; o.m = m; o.s = m === 'stone' ? .3 : .55; } } }
  }
  LW.Themes.reg('crypt', { portal: '#4a78ff',
    ramps: {
      sand: ['#120c08', '#20160e', '#322216', '#46301e', '#5e4228', '#7a5834', '#967040', '#b48c58'],
      stone: ['#0e0a0e', '#1a1418', '#2a2226', '#3c3234', '#524644', '#6a5e5a'],
      lapis: ['#06081a', '#0c1430', '#14204a', '#203066', '#304484', '#4a64b0'],
      gold: ['#2a1c08', '#4a3410', '#7a5818', '#b08428', '#e0b848', '#f8e088'],
      ochre: ['#200806', '#3a100a', '#5e1c10', '#882c18', '#b04424'],
      dark: ['#050404', '#0a0806', '#120e0a'],
    },
    ambient: '#5e4e64', bg: '#050404', fogCol: '#14080e', blend: .4, frontScale: .35, smooth: {}, readable: { edge: .62, top: .9 },
    hgt: { wall: (x, y, c) => lone(c) ? colH(x, y, c, 1.9) : 2.1, low: () => .45, pit: () => -.6, rock: (x, y, c) => colH(x, y, c, 1.75) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x, y, o, 'sand'); o.s *= .8; Pat.cracks(x, y, o, .5); if (vn(x * 5, y * 5) > .8) { o.m = 'stone'; o.s = .45; } break;
        case 'path': Pat.tiles(x, y, o, 'lapis', 'gold', .5); break;
        case 'wall': if (lone(c)) { o.m = o.z > 1 ? 'gold' : 'sand'; o.s = o.z > 1 ? .7 : .6; break; }
          // wall tops (and the cut-away stubs): cool grey masonry, never sand (would read as floor) and never black (would read as a
          // hole); a gold cornice along every edge that faces walkable ground
          { Pat.tiles(x, y, o, 'stone', null, .5); o.s = o.s * .95 + .05; const fx = x - c.ix, fy = y - c.iy, n = c.nb;
            if ((fx < .09 && n & 1) || (fy < .09 && n & 2) || (fx > .91 && n & 4) || (fy > .91 && n & 8)) { o.m = 'gold'; o.s = .55; } } break;
        case 'low': { o.m = 'gold'; o.s = .55; const fx = x - c.ix, fy = y - c.iy;                 // sarcophagus lids: striped like a nemes headdress
          if (fx > .12 && fx < .88 && fy > .12 && fy < .88) { o.m = fr((x + y) * 4) < .5 ? 'lapis' : 'gold'; o.s = .5; } break; }
        case 'rock': o.m = o.z > 1 ? 'gold' : 'sand'; o.s = o.z > 1 ? .7 : .6; break;
        case 'pit': Pat.water(x, y, o, 'lapis'); o.s *= .7; if (o.hp > .99) { o.m = 'gold'; o.s = .8; } break;   // sacred well: black water over lapis tiles, offerings glinting
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.brick(u, z + 2, o, 'stone'); o.s *= .6; if (z > -.08) { o.m = 'gold'; o.s = .55; } return; }
      if (kind === 'low') { o.m = 'sand'; o.s = .6; const pz = Math.floor(z * 16 + .001); if (pz === 4 || pz === 5) { o.m = 'gold'; o.s = .6; }
        else if (pz >= 1 && pz <= 2 && (Math.floor(u * 16) & 3) === 0) { o.m = 'lapis'; o.s = .55; } return; }
      if (kind === 'rock' || lone(c)) { colSide(z, c, o); return; }
      // --- sandstone wall: ashlar courses, a dark plinth, a painted frieze + gold band under the cornice, a hieroglyph panel between
      const pu = Math.floor((o.f === 2 ? -u : u) * 16), pz = Math.floor(z * 16 + .001), top = Math.round(o.hh * 16), course = Math.floor(pz / 6);
      const bid = Math.floor((pu + (course & 1) * 8) / 16);
      o.m = 'sand'; o.s = .56 + .14 * hash(bid, course + 17) + (o.hp - .5) * .06;
      if (pz % 6 === 0 || (pu + (course & 1) * 8) % 16 === 0) o.s *= .6;                               // mortar joints
      if (pz < 2) { o.m = 'stone'; o.s = .45; return; }
      if (pz >= top - 1) { o.m = 'sand'; o.s = .82; return; }                                             // cornice lip
      if (pz >= top - 5) { const k = ((pu % 4) + 4) % 4; if (k === 3) { o.m = 'dark'; o.s = .6; } else { o.m = ['lapis', 'gold', 'ochre'][(((pu >> 2) % 3) + 3) % 3]; o.s = .55; } return; }   // khekher frieze
      if (pz === top - 6) { o.m = 'gold'; o.s = .7; return; }
      if (pz === top - 7) { o.m = 'stone'; o.s = .4; return; }
      // hieroglyph panel (tall walls only): plaster ground, columns of glyphs 9 px apart with incised rules between them
      const p0 = 8, p1 = top - 9;
      if (o.hh > 1.5 && pz >= p0 && pz <= p1) {
        if (pz === p0) { o.m = 'gold'; o.s = .5; return; }
        o.m = 'sand'; o.s = .8;
        const col = Math.floor(pu / 9), cx = pu - col * 9;
        if (cx === 0) { o.s = .42; return; }
        const gy = p1 - pz, row = Math.floor(gy / 9), gi = pickGlyph(hash(col * 5 + 3, row * 11 + (o.f === 2 ? 7 : 0)));
        if (glyphPx(gi, cx - 1, gy - row * 9)) { const m = INK[((col % 5) + 5 + row) % 5]; o.m = m; o.s = m === 'stone' ? .3 : .55; }
        if (vn(u * 4, z * 2) > .78 && fr(u * 8) < .3) o.s *= .6;                                         // claw scratches across the text
        return;
      }
      if (vn(u * 4, z * 2) > .72 && fr(u * 8) < .3) o.s *= .55;                                          // claw scratches
    },
    props: [
      { spr: 'prop_catstatue', on: 'floor', near: 'wall', density: .02, r: .4 },
      { spr: 'prop_coffin', on: 'floor', density: .006, r: .4 },
      { spr: 'prop_bones', on: 'floor', density: .02, bake: true },
      { spr: 'prop_brazier', on: 'floor', near: 'wall', density: .012, r: .3, light: ['#c08af8', 46, .55] },
      { spr: 'prop_catbed', on: 'floor', density: .006, bake: true },
    ],
    weather: { kind: 'mote', cols: ['#b88ae8', '#e0b860'], rate: 2 },
    mini: { floor: '#5e4228', path: '#203066', wall: '#20160e', pit: '#0a0806' },
  });

  // ======================================================================================== LETTER FACTORY + ASSEMBLY LINE
  // A realistic grey factory making absurd candy-coloured letters: concrete, yellow safety lines, steel, giant letters everywhere.
  const FACT = {
    concrete: ['#141418', '#202026', '#2e2e36', '#40404a', '#56565e', '#6e6e74', '#88888c'],
    steel: ['#0e1014', '#1a1e24', '#2a3038', '#3c4450', '#525c6a', '#6c7886'],
    safety: ['#2a2008', '#5a4810', '#9a7c18', '#d8b028', '#f0d040'],
    belt: ['#08080a', '#101014', '#18181e', '#222228'],
    paint: ['#401030', '#902060', '#f070a0', '#40b0ff', '#ffe040', '#60d060'],
    dark: ['#050506', '#0a0a0c', '#101014'],
  };
  const factTop = conveyor => (kind, x, y, c, o) => {
    switch (kind) {
      case 'floor': o.m = 'concrete'; o.s = .5 + .1 * vn(x * 2, y * 2) + (o.hp - .5) * .06; if (fr(x / 4) < .03 || fr(y / 4) < .03) o.s *= .8;
        if (c.dist <= 1 && Math.abs(fr(x + y) - .5) < .12) { o.m = 'safety'; o.s = .6; }
        if (vn(x * 1.3 + 3, y * 1.3) > .8) { o.m = 'paint'; o.s = .3 + .7 * hash(Math.floor(x * 2), Math.floor(y * 2)); } break;   // paint spills
      case 'path': if (conveyor) { o.m = 'belt'; o.s = fr(LW.Pat.track(x, y, c).al * 2) < .2 ? .2 : .6; } else { o.m = 'safety'; o.s = .55 + (fr((x - y) * 1.5) < .5 ? .15 : -.15); } break;
      case 'wall': if (c.dist <= 1) { o.m = 'steel'; o.s = .45; } else { o.m = 'dark'; o.s = .6 - .15 * c.dist; } break;
      case 'low': o.m = 'steel'; o.s = .55 + (fr(x * 2) < .1 ? -.2 : 0); break;
      case 'rock': o.m = 'paint'; o.s = .2 + .8 * hash(c.ix, c.iy); if (Math.max(Math.abs(x - c.ix - .5), Math.abs(y - c.iy - .5)) > .36) { o.m = 'steel'; o.s = .65; } break;   // a giant letter block in its steel frame
      case 'pit': o.m = 'paint'; o.s = .2 + .6 * vn(x * 2, y * 2); break;   // paint vats
      default: o.m = 'dark'; o.s = .2;
    }
  };
  const factSide = (kind, u, z, c, o) => {
    if (kind === 'pit') { o.m = 'steel'; o.s = .4; return; }
    if (kind === 'low') { o.m = 'steel'; o.s = .45 + (fr(u * 2) < .1 ? .2 : 0); if (z > .12 && z < .3) { o.m = 'safety'; o.s = fr((u + z) * 3) < .5 ? .65 : .25; } return; }
    if (kind === 'rock') { const a = fr(u), b = z / Math.max(.1, o.hh), g = Math.floor(hash(c.ix + 3, c.iy) * 4);   // a giant letter block: steel frame, a white letter on each face
      if (a < .08 || a > .92 || b < .08 || b > .92) { o.m = 'steel'; o.s = .55 + (b > .92 ? .15 : 0); return; }
      const A = a - .5, B = b - .5, ink = g === 0 ? Math.abs(Math.hypot(A, B) - .24) < .08 : g === 1 ? Math.abs(A) < .08 || Math.abs(B + .26) < .07 && Math.abs(A) < .26 : g === 2 ? Math.abs(A + .2) < .08 || Math.abs(B + .26) < .07 && A > -.26 && A < .22 : Math.abs(Math.abs(A) - .2) < .08 || Math.abs(B) < .07 && Math.abs(A) < .2;   // O, T, L, H
      if (ink) { o.m = 'concrete'; o.s = .95; return; } o.m = 'paint'; o.s = .2 + .8 * hash(c.ix, c.iy) - .05; return; }
    // corrugated walls, a band of high windows, hazard skirting
    o.m = 'steel'; o.s = .42 + (fr(u * 3) < .5 ? .06 : -.06);
    if (z < .2) { o.m = 'safety'; o.s = fr((u + z) * 2) < .5 ? .6 : .2; }
    if (o.hh > 1.4 && z > 1.45 && z < 1.8 && fr(u / 1.5) < .7) { o.m = 'dark'; o.s = .5; }
    if (z > o.hh - .08) o.s = .65;
  };
  const factory = (id, conveyor, extra) => LW.Themes.reg(id, Object.assign({
    ramps: FACT, ambient: '#707078', bg: '#050506', fogCol: '#121214', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.2, void: () => 2.2, low: (x, y) => .55 + .25 * hash(Math.floor(x), Math.floor(y)), pit: () => -.4,
      rock: (x, y, c) => { const fx = x - c.ix - .5, fy = y - c.iy - .5; return Math.abs(fx) < .4 && Math.abs(fy) < .4 ? .9 + .5 * c.h : 0; } },
    top: factTop(conveyor), side: factSide,
    weather: { kind: 'ash', cols: ['#a0a0a8', '#f070a0', '#40b0ff', '#ffe040'], rate: 3 },
    mini: { floor: '#40404a', path: conveyor ? '#18181e' : '#9a7c18', wall: '#1a1e24', pit: '#902060' },
  }, extra));
  factory('factory', false, { portal: '#f0d040', props: [
    { spr: LETTERS, on: 'floor', density: .02, r: .7 },
    { spr: 'prop_press', on: 'floor', near: 'wall', density: .012, r: 1 },
    { spr: 'prop_conveyor', on: 'floor', density: .008, bake: true },
    { spr: 'prop_crate', on: 'floor', density: .008, r: .35 },
    { spr: 'prop_sodium', on: 'floor', near: 'wall', density: .01, r: .2 },
  ] });
  factory('assembly', true, { portal: '#f070a0', props: [
    { spr: LETTERS, on: 'path', density: .03, bake: true },
    { spr: LETTERS, on: 'floor', near: 'wall', density: .012, r: .7 },
    { spr: 'prop_press', on: 'floor', near: 'wall', density: .015, r: 1 },
    { spr: 'prop_sodium', on: 'floor', near: 'wall', density: .012, r: .2 },
  ] });

  // ======================================================================================== NETSU NETWORKS
  // A corporate office tower on fire at night: grey carpet tiles, glass partitions, server rows, scorch marks, orange glow.
  LW.Themes.reg('netsu', { portal: '#ff6030',
    ramps: {
      carpet: ['#121318', '#1c1e26', '#282b36', '#363a48', '#464c5c', '#5a6072'],
      glass: ['#0a1218', '#122230', '#1c3448', '#2a4a62', '#3e6680', '#6090b0'],
      wall: ['#16161a', '#24242a', '#36363e', '#4c4c56', '#64646e', '#80808a'],
      server: ['#060810', '#0c1018', '#141a26', '#1e2636'],
      led: ['#003010', '#006020', '#20c050', '#80ffb0'],
      fire: ['#300804', '#701808', '#b03810', '#f07020', '#ffb050', '#fff0b0'],
      scorch: ['#080606', '#120c0a', '#1e1410', '#2a1c16'],
      dark: ['#050506', '#0a0a0c', '#101014'],
    },
    emissive: ['led', 'fire'],
    ambient: '#685a5c', bg: '#08040a', fogCol: '#1e0c08', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: () => 2, low: (x, y) => .9, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .32, 2, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'carpet'; o.s = .5 + ((Math.floor(x * 2) + Math.floor(y * 2)) & 1 ? .06 : -.06) + (o.hp - .5) * .06; if (vn(x * .9 + 2, y * .9) > .7) { o.m = 'scorch'; o.s = .5 + .4 * vn(x * 3, y * 3); } break;
        case 'path': o.m = 'carpet'; o.s = .75 + (fr(x * 4) < .2 ? -.15 : 0); break;
        case 'wall': if (c.dist <= 1) { o.m = 'wall'; o.s = .55; } else { o.m = 'dark'; o.s = .5 - .1 * c.dist; } break;
        case 'low': o.m = 'server'; o.s = .6; break;   // server racks / cubicle walls
        case 'rock': o.m = 'wall'; o.s = .7; break;
        case 'pit': o.m = 'fire'; o.s = .4 + .5 * vn(x * 3, y * 3); break;   // a burning hole in the floor
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'scorch'; o.s = .5; if (z < -.15) { o.m = 'fire'; o.s = .6; } return; }
      if (kind === 'low') { o.m = 'server'; o.s = .5 + (fr(z * 8) < .2 ? -.2 : 0); if (fr(u * 4) < .15 && fr(z * 8) > .5) { o.m = 'led'; o.s = .4 + .6 * hash(Math.floor(u * 4), Math.floor(z * 8)); o.raw = 1; } return; }   // blinking racks
      if (kind === 'rock') { o.m = 'wall'; o.s = .45 + .3 * -LW.Pat.lat(c, o) * 2; o.raw = 1; return; }
      o.m = 'wall'; o.s = .5 + .05 * vn(u * 2, z * 2);
      if (o.hh > 1.4 && z > .45 && z < 1.7) { o.m = 'glass'; o.s = .35 + .25 * fr(u * .7 + z * .3); if (fr(u / 2) < .05) { o.m = 'wall'; o.s = .6; } }   // glass partitions
      if (vn(u * 1.2, z * .8) > .7) { o.m = 'scorch'; o.s = .6; }
      if (z < .12) { o.m = 'wall'; o.s = .3; }
    },
    props: [
      { spr: 'prop_desk', on: 'floor', density: .012, r: .5 },
      { spr: 'prop_server', on: 'floor', near: 'wall', density: .012, r: .45 },
      { spr: 'prop_cooler', on: 'floor', near: 'wall', density: .006, r: .25 },
      { spr: 'prop_officeplant', on: 'floor', near: 'wall', density: .01, r: .3 },
      { spr: 'prop_brazier', on: 'floor', near: 'wall', density: .008, r: .3, light: ['#ff7030', 44, .55] },
    ],
    lights: { pit: ['#ff7030', 46, .5, .4] },
    weather: { kind: 'ember', cols: ['#ff9a40', '#ffd080', '#ff5030'], rate: 5 },
    mini: { floor: '#363a48', path: '#5a6072', wall: '#24242a', pit: '#b03810' },
  });
})();
