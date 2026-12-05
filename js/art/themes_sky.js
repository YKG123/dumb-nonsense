// Lanternwitch — ACT 5 themes: alphabet (floating-island camp of stone letters), skyisles (Sky Realm), weeping (Weeping Forest), hive (Ghast Hive),
// skydungeon (Great Dungeon in the Sky), castle (Castle Flutia). Contract: js/world.js header.
// Sky trick: in the open-sky themes walls / void / pits are NEGATIVE heights, so the edge of every island is a drop into the clouds
// (blocked all the same: collision comes from the tile kind, not the height).
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  const STONE_LETTERS = ['prop_stoneletter0', 'prop_stoneletter1', 'prop_stoneletter2', 'prop_stoneletter3', 'prop_stoneletter4', 'prop_stoneletter5', 'prop_stoneletter6', 'prop_stoneletter7'];
  const SKY = {
    sky: ['#06061a', '#0c0c2a', '#14143c', '#1e1e52', '#2a2a6a', '#3c3c84', '#5656a0'],
    cloud: ['#1a1c3a', '#2a2e54', '#40466e', '#5c6488', '#7e88a8', '#a8b0c8', '#d4d8e8'],
    star: ['#2a2a6a', '#8890c8', '#e0e4ff', '#ffffff'],
    under: ['#0e0a14', '#1a1220', '#281c2c', '#382838', '#4a3644'],   // island undersides
  };
  // the open sky below the islands: drifting cloud banks over deep indigo, a few stars
  const skyTop = (x, y, o) => { const cl = vn(x * .18 + 3, y * .18 + 7) + .5 * vn(x * .5, y * .5) - .4; if (cl > .45) { o.m = 'cloud'; o.s = .25 + .5 * (cl - .45) + .1 * vn(x * 1.3, y * 1.3); } else { o.m = 'sky'; o.s = .25 + .3 * vn(x * .3, y * .3); if (o.hp > .993) { o.m = 'star'; o.s = .6 + .4 * o.hp; } } };
  const islandSide = (u, z, o) => { o.m = 'under'; o.s = .6 + z * .4 + .1 * vn(u * 3, z * 4); if (z > -.12) { o.m = 'grass'; o.s = .5; } if (fr(u * 1.3 + z * .3) < .08) o.s *= .7; };
  const skyH = { wall: () => -1, void: () => -1, pit: () => -1 };

  // ======================================================================================== ALPHABET RUINS (camp)
  LW.Themes.reg('alphabet', { portal: '#c8d0ff',
    ramps: Object.assign({}, SKY, {
      grass: ['#0c1a1c', '#14282a', '#1e3a34', '#2a4e40', '#3a644c', '#507c58'],
      granite: ['#1c1c24', '#2e2e3a', '#444452', '#5e5e6c', '#7a7a88', '#9a9aa6', '#bcbcc4'],
    }),
    ambient: '#7a7aa8', bg: '#06061a', fogCol: '#14143c', blend: .8, frontScale: 1, chasm: true, falls: false,   // pits: open sky under the islands
    hgt: Object.assign({ low: () => .5, rock: (x, y, c) => Pat.dome(x, y, c, .38, .9) }, skyH),
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'grass'); if (vn(x * .9, y * .9 + 4) > .68) { Pat.flag(x, y, o, 'granite'); o.s *= .9; } break;
        case 'path': Pat.flag(x, y, o, 'granite'); break;
        case 'low': case 'rock': o.m = 'granite'; o.s = Pat.slope(x, y) * .75; break;
        default: skyTop(x, y, o);
      }
    },
    side(kind, u, z, c, o) { if (z < 0) return islandSide(u, z, o); o.m = 'granite'; o.s = .5 + .1 * vn(u * 3, z * 3); },
    props: [
      { spr: STONE_LETTERS, on: 'floor', near: 'wall', density: .05, r: .8 },
      { spr: STONE_LETTERS, on: 'void', density: .004, bake: true },
      { spr: 'prop_cloud', on: 'void', density: .01, bake: true },
      { spr: 'prop_skyflower', on: 'floor', density: .04, bake: true },
      { spr: 'prop_gw_lantern', on: 'floor', near: 'wall', density: .04 },
    ],
    weather: { kind: 'mote', cols: ['#e0e4ff', '#a8b0c8'], rate: 3 },
    mini: { floor: '#2a4e40', path: '#5e5e6c', wall: '#14143c', pit: '#14143c' },
  });

  // ======================================================================================== SKY REALM
  // Floating islands of moonlit meadow and pale rock, linked by rope-and-plank bridges over the clouds.
  LW.Themes.reg('skyisles', { portal: '#a0e0ff',
    ramps: Object.assign({}, SKY, {
      grass: ['#0e1c1c', '#16302c', '#22443a', '#305a48', '#427256', '#5c8c64', '#7aa476'],
      rock: ['#1c1a26', '#2c2a3a', '#403e50', '#585668', '#727084', '#908ea0'],
      plank: ['#140c08', '#24160e', '#382416', '#4e3420', '#68462a', '#80583a'],
    }),
    ambient: '#7a80b0', bg: '#06061a', fogCol: '#14143c', blend: .8, frontScale: 1, chasm: true, falls: false,   // pits: open sky under the islands
    hgt: Object.assign({ low: () => .4, rock: (x, y, c) => Pat.dome(x, y, c, .38, 1.1) }, skyH),
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'grass'); if (vn(x * .7 + 5, y * .7) > .7) { o.m = 'rock'; o.s = .5 + .2 * vn(x * 3, y * 3); } break;
        case 'path': { const t = Pat.track(x, y, c); Pat.planks(t.ac, t.al, o, 'plank'); } o.s += .1; break;   // bridges and boardwalks
        case 'low': o.m = 'rock'; o.s = .6; break;
        case 'rock': o.m = 'rock'; o.s = Pat.slope(x, y) * .75; if (vn(x * 4, y * 4) > .65) { o.m = 'grass'; o.s *= .8; } break;
        default: skyTop(x, y, o);
      }
    },
    side(kind, u, z, c, o) { if (z < 0) return islandSide(u, z, o); o.m = 'rock'; o.s = .5 + .15 * vn(u * 2, z * 3); },
    props: [
      { spr: 'prop_cloud', on: ['void', 'wall', 'pit'], density: .012, bake: true },
      { spr: 'prop_floatrock', on: 'void', density: .006, bake: true },
      { spr: STONE_LETTERS, on: 'void', density: .002, bake: true },
      { spr: 'prop_skyflower', on: 'floor', density: .06, bake: true },
      { spr: 'prop_crystalspire', on: 'floor', density: .004, r: .35 },
      { spr: 'prop_gw_lantern', on: ['floor', 'path'], near: 'wall', density: .015 },
    ],
    weather: { kind: 'mote', cols: ['#e0e4ff', '#c8d0ff', '#ffe8c0'], rate: 4 },
    mini: { floor: '#305a48', path: '#68462a', wall: '#14143c', pit: '#14143c' },
  });

  // ======================================================================================== WEEPING FOREST
  // A sky-island forest of willows; pale grass wet with tears, puddles that never dry, mist. Ghost-blue and grey-green.
  LW.Themes.reg('weeping', { portal: '#80c8f0',
    ramps: Object.assign({}, SKY, {
      grass: ['#0e1616', '#162422', '#20322e', '#2c423a', '#3c5448', '#506858', '#6a8070'],
      mud: ['#100e10', '#1c181a', '#2a2426', '#3a3234', '#4c4244'],
      tears: ['#08101c', '#0e1c30', '#16304a', '#224868', '#36648a', '#5a8cb0', '#a0d0f0'],
      bank: ['#0c0a10', '#16121a', '#221c24', '#30282e', '#40363a'],
    }),
    ambient: '#6a7896', bg: '#06061a', fogCol: '#1a2238', blend: .9, frontScale: .42,
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.3, .35), void: () => -1, low: () => .32, pit: () => -.3, rock: (x, y, c) => Pat.dome(x, y, c, .34, .9) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'grass'); if (vn(x * 1.1 + 3, y * 1.1) > .74) { Pat.water(x, y, o, 'tears'); o.s *= .8; } break;
        case 'path': Pat.dirt(x, y, o, 'mud'); o.s += .08; break;
        case 'wall': o.m = 'grass'; o.s = Pat.slope(x, y) * (.3 + .3 * vn(x * 2, y * 2)); break;
        case 'low': o.m = 'mud'; o.s = .6; break;
        case 'rock': o.m = 'mud'; o.s = Pat.slope(x, y) * .7; break;
        case 'pit': Pat.water(x, y, o, 'tears'); break;
        default: skyTop(x, y, o);
      }
    },
    side(kind, u, z, c, o) {
      if (z < 0 && kind !== 'pit') return islandSide(u, z, o);
      if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'bank'); o.s *= .7; return; }
      Pat.rockface(u, z, o, 'bank'); o.s += .1; if (z > o.hh - .15) { o.m = 'grass'; o.s = .55; } if (vn(u * 3, z * 3) > .74) { o.m = 'tears'; o.s = .55; }   // seeping tears
    },
    props: [
      { spr: ['prop_willow1', 'prop_willow2'], on: 'wall', front: false, density: .6, bake: true },
      { spr: ['prop_willow1', 'prop_willow2'], on: 'floor', density: .004, r: .5 },
      { spr: 'prop_weepstone', on: 'floor', density: .008, r: .4 },
      { spr: 'prop_cloud', on: 'void', density: .01, bake: true },
      { spr: 'prop_gw_fern', on: 'floor', density: .05, bake: true },
    ],
    sparkle: { ramp: 'tears', col: '#c8e8ff', density: .015 },
    weather: { kind: 'rain', cols: ['#6a88b0', '#8aa8d0'], rate: 4 },
    mini: { floor: '#3c5448', path: '#3a3234', wall: '#162422', pit: '#224868' },
  });

  // ======================================================================================== GHAST HIVE
  // Inside the hive: pale wax honeycomb walls with weeping faces pressed into them, blood instead of honey.
  LW.Themes.reg('hive', { portal: '#ff3040',
    ramps: {
      wax: ['#1c1614', '#2e2420', '#46382e', '#62503e', '#806a52', '#a08a6c', '#c0ac8c', '#e0d0b4'],
      blood: ['#1a0206', '#36040c', '#580a14', '#80121e', '#aa1e2a', '#d83a40'],
      flesh: ['#2a1c20', '#46303a', '#644852', '#86666e', '#a8888c'],
      dark: ['#060404', '#0c0808', '#140e0c'],
    },
    emissive: ['blood'],
    ambient: '#7c6064', bg: '#060404', fogCol: '#200608', blend: .6, frontScale: .35,
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.8, .3), low: () => .4, pit: () => -.35, rock: (x, y, c) => Pat.dome(x, y, c, .36, 1.3) },
    top(kind, x, y, c, o) {
      // hex comb: distance to the nearest cell centre of a hex grid
      const hex = (x, y, sc) => { const X = x * sc, Y = y * sc * 1.155, r = Math.floor(Y), off = (r & 1) * .5, cx = Math.floor(X + off) - off + .5, d = Math.hypot(X - cx, (Y - r - .5) * .87); return d; };
      switch (kind) {
        case 'floor': o.m = 'wax'; { const d = hex(x, y, 1.6); o.s = d > .42 ? .35 : .55 + .1 * vn(x * 3, y * 3); if (d < .2 && hash(Math.floor(x * 1.6), Math.floor(y * 1.85)) > .7) { o.m = 'blood'; o.s = .5; } } break;
        case 'path': o.m = 'flesh'; o.s = .5 + .15 * vn(x * 2, y * 2); break;
        case 'wall': o.m = 'wax'; { const d = hex(x, y, 1.2); o.s = (d > .42 ? .3 : .6) * Pat.slope(x, y); } break;
        case 'low': o.m = 'flesh'; o.s = .6; break;
        case 'rock': o.m = 'wax'; o.s = Pat.slope(x, y) * .8; break;
        case 'pit': Pat.water(x, y, o, 'blood'); break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'wax'; o.s = .35; if (z < -.15) { o.m = 'blood'; o.s = .5; } return; }
      o.m = 'wax'; const r = Math.floor(z * 3), cu = u * 1.5 + (r & 1) * .5, d = Math.hypot(fr(cu) - .5, fr(z * 3) - .5); o.s = d > .42 ? .3 : .55 + .1 * vn(u * 3, z * 3);
      if (d < .3 && hash(Math.floor(cu), r) > .75) { o.m = 'blood'; o.s = .45; }
      // a weeping face pressed into the wax every few tiles: two dark eyes, a mouth, red tear tracks
      const fu = fr(u / 3.5) * 3.5 - 1.75, fz = z - .9;
      if (o.hh > 1.2 && Math.abs(fu) < .55 && Math.abs(fz) < .5 && hash(Math.floor(u / 3.5), c.ix + c.iy) > .4) {
        o.m = 'flesh'; o.s = .6 - Math.hypot(fu, fz) * .5;
        if ((Math.abs(fu - .22) < .08 || Math.abs(fu + .22) < .08) && Math.abs(fz - .15) < .07) { o.m = 'dark'; o.s = .6; }
        else if ((Math.abs(fu - .22) < .04 || Math.abs(fu + .22) < .04) && fz < .1) { o.m = 'blood'; o.s = .6; o.raw = 1; }
        else if (Math.abs(fu) < .14 && Math.abs(fz + .22) < .05) { o.m = 'dark'; o.s = .5; } }
    },
    props: [
      { spr: 'prop_comb', on: 'floor', near: 'wall', density: .02, r: .5 },
      { spr: 'prop_bloodcell', on: 'floor', density: .03, bake: true },
      { spr: 'prop_weepstone', on: 'floor', density: .006, r: .4 },
    ],
    lights: { pit: ['#ff3040', 44, .4, .3] },
    weather: { kind: 'spore', cols: ['#e0d0b4', '#d83a40'], rate: 3 },
    mini: { floor: '#806a52', path: '#86666e', wall: '#2e2420', pit: '#80121e' },
  });

  // ======================================================================================== GREAT DUNGEON IN THE SKY
  // Grey stone halls and cells; arched windows full of sky and clouds; open-air bridges between the islands (pits = the drop).
  LW.Themes.reg('skydungeon', { portal: '#9c88ff',
    ramps: Object.assign({}, SKY, {
      stone: ['#121218', '#1e1e28', '#2e2e3a', '#42424e', '#5a5a66', '#74747e', '#909098'],
      iron: ['#0a0a0e', '#16161c', '#24242c', '#34343e'],
      moss: ['#0e1814', '#16261e', '#20362a'],
      plank: ['#140c08', '#24160e', '#382416', '#4e3420', '#68462a'],
    }),
    ambient: '#6a6c90', bg: '#06061a', fogCol: '#10102a', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.1, low: () => .45, pit: () => -1, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.1, .25) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x, y, o, 'stone', 'moss'); o.s *= .9; break;
        case 'path': if (c.nb === 15 || c.dist > 0) Pat.planks(x, y, o, 'plank'); else Pat.flag(x, y, o, 'stone'); o.s += .05; break;
        case 'wall': if (c.dist <= 1) { Pat.tiles(x, y, o, 'stone', null, .5); o.s *= .7; } else { o.m = 'iron'; o.s = .6 - .1 * c.dist; } break;
        case 'low': o.m = 'iron'; o.s = .7; break;
        case 'rock': o.m = 'stone'; o.s = .8; break;
        case 'pit': skyTop(x, y, o); break;
        default: o.m = 'iron'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit' || z < 0) { o.m = 'stone'; o.s = .4 + z * .3; if (fr(u) < .1) o.s *= .7; return; }
      if (kind === 'low') { o.m = 'iron'; o.s = .45 + (fr(u * 3) < .3 ? .2 : 0); return; }   // cell bars
      if (kind === 'rock') { o.m = 'stone'; o.s = .45 + .3 * -LW.Pat.lat(c, o) * 2; o.raw = 1; return; }
      Pat.brick(u * .8, z * .8, o, 'stone');
      // tall arched windows onto the sky on the lit faces
      if (o.f === 1 && o.hh > 1.4) { const du = fr(u / 3) * 3 - 1.5, ad = Math.abs(du), top = 1.35 + Math.sqrt(Math.max(0, .16 - ad * ad));
        if (ad < .4 && z > .55 && z < top) { const sx = u * 3 + 50, sz = z * 6; if (vn(sx * .25, sz * .25) > .55) { o.m = 'cloud'; o.s = .45 + .3 * vn(sx * .5, sz * .5); } else { o.m = 'sky'; o.s = .3 + .4 * (z - .55); if (hash(Math.floor(sx), Math.floor(sz * 3)) > .97) { o.m = 'star'; o.s = .9; } } o.raw = 1; }
        else if (ad < .5 && z > .45 && z < top + .1) { o.m = 'stone'; o.s = .75; } }
      if (z > o.hh - .12) { o.m = 'stone'; o.s = .8; }
    },
    props: [
      { spr: 'prop_chains', on: 'floor', near: 'wall', density: .03, bake: true },
      { spr: 'prop_cellbars', on: 'floor', near: 'wall', density: .008, r: .55 },
      { spr: 'prop_brazier_cold', on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_cloud', on: 'pit', density: .01, bake: true },
      { spr: 'prop_bones', on: 'floor', density: .012, bake: true },
    ],
    weather: { kind: 'mote', cols: ['#c8d0ff', '#a8b0c8'], rate: 2 },
    mini: { floor: '#42424e', path: '#4e3420', wall: '#1e1e28', pit: '#14143c' },
  });

  // ======================================================================================== CASTLE FLUTIA
  // Violet castle stone gone green with venom: a poison moat, perfumed gardens of topiary, green banners, gold everywhere.
  LW.Themes.reg('castle', { portal: '#90e040',
    ramps: {
      stone: ['#120e18', '#1e1828', '#2e2638', '#40364c', '#564a62', '#6e627a', '#8a7e94'],
      carpet: ['#14081c', '#240e34', '#36164e', '#4c2068', '#642e84'],
      gold: ['#2a1c08', '#4a3410', '#7a5818', '#b08428', '#e0b848'],
      venom: ['#081004', '#122008', '#1e360c', '#2e5014', '#46701c', '#68942a', '#9cc440', '#d8f070'],
      hedge: ['#08120a', '#0e1e10', '#162c18', '#203e20', '#2c5028'],
      dark: ['#050406', '#0a080c', '#100c14'],
    },
    emissive: ['venom'],
    ambient: '#6a6080', bg: '#050406', fogCol: '#0c1a08', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.1, low: (x, y, c) => c.h > .5 ? .55 : .4, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.1, .25) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x, y, o, 'stone'); o.s *= .9; if (vn(x * .8 + 2, y * .8) > .7) { o.m = 'venom'; o.s = .2 + .15 * vn(x * 4, y * 4); } break;
        case 'path': { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .1, edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
          o.m = edge ? 'gold' : 'carpet'; o.s = edge ? .6 : .5 + (Math.abs(fr(x * 2) - .5) + Math.abs(fr(y * 2) - .5) < .2 ? .15 : 0); break; }
        case 'wall': if (c.dist <= 1) { Pat.tiles(x, y, o, 'stone', null, .5); o.s *= .7; } else { o.m = 'dark'; o.s = .6 - .15 * c.dist; } break;
        case 'low': if (c.h > .5) { o.m = 'hedge'; o.s = .5 + .2 * vn(x * 5, y * 5); } else { o.m = 'stone'; o.s = .7; } break;   // topiary hedges / balustrades
        case 'rock': o.m = 'gold'; o.s = .65; break;
        case 'pit': Pat.water(x, y, o, 'venom'); o.s = o.s * .7 + .2; break;
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.brick(u, z + 2, o, 'stone'); if (z < -.2) { o.m = 'venom'; o.s = .5; } return; }
      if (kind === 'low') { if (c.h > .5) { o.m = 'hedge'; o.s = .4 + .2 * vn(u * 5, z * 5); } else { o.m = 'stone'; o.s = .5 + (fr(u * 3) < .3 ? .15 : 0); } return; }
      if (kind === 'rock') { o.m = 'stone'; o.s = .45 + .3 * -LW.Pat.lat(c, o) * 2; if (fr(z * 2) < .08) { o.m = 'gold'; o.s = .7; } o.raw = 1; return; }
      Pat.brick(u, z, o, 'stone');
      if (vn(u * 1.2, z * .7) > .68) { o.m = 'venom'; o.s = .3 + .2 * vn(u * 5, z * 5); }   // venom stains running down
      if (o.f === 2 && o.hh > 1.4) { const du = fr(u / 3 + .5) * 3 - 1.5; if (Math.abs(du) < .35 && z > .5 && z < 1.8) { o.raw = 1; o.m = 'venom'; o.s = .4 + .1 * Math.sin(du * 9); if (Math.abs(du) > .28) { o.m = 'gold'; o.s = .6; } } }   // green banners
      if (z > o.hh - .14) { o.m = 'stone'; o.s = .85; }
    },
    props: [
      { spr: 'prop_banner_green', on: 'floor', near: 'wall', density: .02, bake: true },
      { spr: 'prop_cauldron', on: 'floor', density: .006, r: .45 },
      { spr: 'prop_topiary', on: 'floor', near: 'wall', density: .012, r: .4 },
      { spr: 'prop_hl_candelabra', on: 'floor', near: 'wall', density: .02 },
      { spr: 'prop_vase', on: 'floor', near: 'wall', density: .008, r: .3 },
    ],
    lights: { pit: ['#90e040', 46, .45, .3] },
    weather: { kind: 'spore', cols: ['#c0f070', '#90e040'], rate: 4 },
    mini: { floor: '#40364c', path: '#4c2068', wall: '#1e1828', pit: '#46701c' },
  });
})();
