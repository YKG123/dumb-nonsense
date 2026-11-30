// Lanternwitch — ACT 1 themes: basin (starry lakeshore), twilight (shore camp), jongai (spider campgrounds), lodge (blighted log lodge),
// regret (irradiated night fields under sodium lights), reactor (melted-down plant), outerdark (lightless pit, eyes in the dark).
// Contract: the doc comment at the top of js/world.js. Reference themes: js/art/themes_core.js.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v), clamp = LW.clamp;
  const PINES = ['prop_gw_pine1', 'prop_gw_pine2', 'prop_gw_pine3'];
  // starry void: dark ground with the odd bright pixel (stars reflected / glimpsed between trees)
  const stars = (x, y, o, m, base) => { o.m = m; o.s = base + .18 * vn(x * 1.4, y * 1.4); if (o.hp > .985) o.s = .95; };

  // ======================================================================================== BASIN
  // Night on the shore of a great lake: cold sand and pebbles, pine banks, black water full of reflected stars.
  const BASIN = {
    sand: ['#14161e', '#22242c', '#34343a', '#4a4a4c', '#62605c', '#7c786e', '#9a9484'],
    grass: ['#0a1618', '#102424', '#18342c', '#244634', '#345a3c', '#4a7046'],
    bank: ['#0c0c14', '#16161e', '#22202a', '#302c34', '#40383e', '#544a4a'],
    stone: ['#12141e', '#20242e', '#323844', '#4a525c', '#68727a', '#8c969a'],
    lake: ['#02040c', '#040a18', '#081226', '#0e1c36', '#162a4a', '#22405e', '#3a6080'],
    sky: ['#03040a', '#060a16', '#0a1222', '#c8d8ff'],
  };
  const basinTop = (kind, x, y, c, o) => {
    switch (kind) {
      case 'floor': { const n = vn(x * .7 + 3, y * .7 + 8); if (n > .55 || c.dist > 3) { Pat.grass(x, y, o, 'grass'); o.s *= .9; } else { Pat.dirt(x * 1.5, y * 1.5, o, 'sand'); if (vn(x * 4, y * 4) > .74) { o.m = 'stone'; o.s = .55 + .25 * o.hp; } } break; }
      case 'path': Pat.dirt(x * 1.2, y * 1.2, o, 'sand'); o.s = o.s * .9 + .08; if (fr(x * 3 + vn(y, x) * 2) < .08) o.s *= .8; break;
      case 'wall': o.m = 'grass'; o.s = Pat.slope(x, y) * (.3 + .3 * vn(x * 2, y * 2)); break;
      case 'low': Pat.cobble(x, y, o, 'stone', 'grass'); break;
      case 'rock': o.m = 'stone'; o.s = Pat.slope(x, y) * (.6 + .3 * c.h2); if (vn(x * 5, y * 5) > .72) { o.m = 'grass'; o.s *= .8; } break;
      case 'pit': Pat.water(x, y, o, 'lake'); o.s *= .85; if (o.hp > .993) { o.m = 'sky'; o.s = 1; } break;
      default: stars(x, y, o, 'grass', .1);
    }
  };
  const basinSide = (kind, u, z, c, o) => {
    if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'sand'); o.s *= z < -.2 ? .45 : .8; return; }
    if (kind === 'low') { Pat.brick(u * 1.4, z * 1.6, o, 'stone'); return; }
    Pat.rockface(u, z, o, 'bank'); o.s += .1; if (z > o.hh - .15 - .1 * vn(u * 6, 2)) { o.m = 'grass'; o.s = .55 + .2 * vn(u * 4, 7); } else if (z < .12) o.s *= .7;
  };
  LW.Themes.reg('basin', { portal: '#88b8ff',
    ramps: BASIN, ambient: '#5a6c98', bg: '#03040a', fogCol: '#081428', blend: .9, frontScale: .42,
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.25, .35), low: () => .36, pit: () => -.35, rock: (x, y, c) => Pat.dome(x, y, c, .38, 1) },
    top: basinTop, side: basinSide,
    props: [
      { spr: PINES, on: 'wall', front: false, density: .75, bake: true },
      { spr: PINES, on: 'void', density: .5, bake: true },
      { spr: ['prop_gw_bush1', 'prop_gw_bush2'], on: 'wall', front: true, density: .4, bake: true },
      { spr: 'prop_reeds', on: 'floor', near: 'pit', density: .25, bake: true },
      { spr: 'prop_reeds', on: 'floor', density: .02, bake: true },
      { spr: 'prop_driftwood', on: 'floor', density: .008, r: .4 },
      { spr: 'prop_lakerock', on: 'floor', density: .006, r: .4 },
      { spr: 'prop_rowboat', on: 'floor', near: 'pit', density: .02, r: .5 },
    ],
    sparkle: { ramp: 'lake', col: '#c8d8ff', density: .02 },
    weather: { kind: 'mote', cols: ['#d8f080', '#a8e060', '#f0e8a0'], rate: 4 },
    mini: { floor: '#4a6040', path: '#7c786e', wall: '#101a1c', pit: '#162a4a' },
  });
  // Twilight Encampment: the same shore, warmer (the camp fire), tents and canoes
  LW.Themes.reg('twilight', { portal: '#b8a8ff',
    ramps: BASIN, ambient: '#76749a', bg: '#03040a', fogCol: '#101828', blend: .9, frontScale: .42,
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.25, .35), low: () => .36, pit: () => -.35, rock: (x, y, c) => Pat.dome(x, y, c, .38, 1) },
    top: basinTop, side: basinSide,
    props: [
      { spr: PINES, on: 'wall', front: false, density: .7, bake: true },
      { spr: PINES, on: 'void', density: .45, bake: true },
      { spr: 'prop_canoe', on: 'floor', near: 'wall', density: .03, r: .45 },
      { spr: 'prop_gw_lantern', on: 'floor', near: 'wall', density: .05 },
    ],
    sparkle: { ramp: 'lake', col: '#c8d8ff', density: .02 },
    weather: { kind: 'mote', cols: ['#ffd080', '#f0e8a0'], rate: 3 },
    mini: { floor: '#4a6040', path: '#7c786e', wall: '#101a1c', pit: '#162a4a' },
  });

  // ======================================================================================== JONG AI CAMPGROUNDS
  // Pine-needle floor, gravel camp roads, webbed pines, a murky swimming pond. Violet-grey under a thin moon.
  LW.Themes.reg('jongai', { portal: '#e8b468',
    ramps: {
      needle: ['#120e14', '#1e1618', '#2e221e', '#423024', '#58402c', '#705436', '#8a6c44'],
      moss: ['#0c1416', '#142420', '#1e3428', '#2c4630', '#3e5a36'],
      gravel: ['#16141c', '#24222a', '#36343a', '#4c4a4e', '#666264', '#848078'],
      bank: ['#0c0a10', '#16121a', '#221c24', '#30282e', '#40363a'],
      web: ['#3a3c4c', '#6c7088', '#a8b0c8', '#e0e8f8'],
      pond: ['#04060a', '#081014', '#0e1a1e', '#16282a', '#22383a', '#345048'],
    },
    ambient: '#6a6488', bg: '#05040a', fogCol: '#140e1c', blend: .9, frontScale: .4,
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.3, .35), low: (x, y) => .3 + .1 * hash(Math.floor(x * 2), Math.floor(y * 2)), pit: () => -.35,
      rock: (x, y, c) => { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); return c.h > .5 ? (d < .3 ? .4 : 0) : Pat.dome(x, y, c, .34, .9); } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'needle'); if (vn(x * .8 + 7, y * .8 + 1) > .66) { Pat.grass(x, y, o, 'moss'); } if (c.dist <= 1 && vn(x * 3, y * 3) > .8) { o.m = 'web'; o.s = .3 + .15 * o.hp; } break;
        case 'path': Pat.dirt(x * 2.2, y * 2.2, o, 'gravel'); o.s += .05; break;
        case 'wall': o.m = 'moss'; o.s = Pat.slope(x, y) * (.3 + .3 * vn(x * 2, y * 2)); if (vn(x * 3.3, y * 3.3) > .72) { o.m = 'web'; o.s = .45; } break;
        case 'low': Pat.planks(x, y, o, 'needle'); o.s += .15; break;
        case 'rock': { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); if (c.h > .5) { o.m = 'needle'; o.s = d < .26 ? (fr(d * 16) < .35 ? .6 : .8) : .4; } else { o.m = 'gravel'; o.s = Pat.slope(x, y) * .7; } break; }
        case 'pit': Pat.water(x, y, o, 'pond'); break;
        default: stars(x, y, o, 'moss', .08);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'bank'); o.s *= .7; return; }
      if (kind === 'low') { Pat.planks(u, z * 2, o, 'needle'); o.s += .1; return; }   // log benches / fallen trunks
      if (kind === 'rock') { o.m = 'needle'; o.s = .45 + .15 * Math.sin(u * 9); return; }
      Pat.rockface(u, z, o, 'bank'); o.s += .1; if (z > o.hh - .15) { o.m = 'moss'; o.s = .55; } if (vn(u * 4, z * 4) > .75) { o.m = 'web'; o.s = .5; }
    },
    props: [
      { spr: PINES, on: 'wall', front: false, density: .8, bake: true },
      { spr: PINES, on: 'void', density: .55, bake: true },
      { spr: 'prop_web', on: 'wall', density: .12, bake: true },
      { spr: 'prop_web', on: 'floor', near: 'wall', density: .03, bake: true },
      { spr: 'prop_picnic', on: 'floor', density: .006, r: .5 },
      { spr: 'prop_canoe', on: 'floor', near: 'wall', density: .006, r: .45 },
      { spr: 'prop_firepit', on: 'floor', density: .004, r: .4, light: ['#ff9a50', 28, .35] },
      { spr: 'prop_gw_shroom', on: 'floor', density: .02, bake: true },
    ],
    weather: { kind: 'mote', cols: ['#c8c0e8', '#a8a0c8'], rate: 3 },
    mini: { floor: '#58402c', path: '#666264', wall: '#141018', pit: '#16282a' },
  });

  // ======================================================================================== HEAD LODGE
  // Cozy log lodge gone blighted: honey planks, red rugs, log walls, antlers, grey-violet blight creeping over everything.
  LW.Themes.reg('lodge', { portal: '#ff8a40',
    ramps: {
      plank: ['#1a0e0c', '#2c1810', '#442414', '#5e341c', '#7a4826', '#965e32', '#b07a44'],
      log: ['#140a08', '#24120c', '#381e12', '#4e2c18', '#663c22', '#80502c'],
      rug: ['#1a0608', '#360a10', '#58141a', '#7e2224', '#a03a30', '#c05a3c'],
      blight: ['#16121c', '#26202e', '#3a3244', '#524a5c', '#6e6676', '#8c8492'],
      ember: ['#401008', '#802010', '#c04818', '#f08a30', '#ffd070'],
      dark: ['#060404', '#0c0806', '#140c0a', '#1c120e'],
    },
    emissive: ['ember'],
    ambient: '#7a5c58', bg: '#060404', fogCol: '#1a0c08', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: () => 2, low: (x, y) => .38 + .06 * hash(Math.floor(x * 2), Math.floor(y * 2)), pit: () => -.25, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2, .2) },
    top(kind, x, y, c, o) {
      const bl = vn(x * .5 + 13, y * .5 + 2) > .62 + .15 * (c.dist > 2 ? 0 : 1);
      switch (kind) {
        case 'floor': Pat.planks(x, y, o, 'plank'); if (bl) { o.m = 'blight'; o.s = .35 + .3 * vn(x * 3, y * 3); } break;
        case 'path': { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .12, edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
          o.m = 'rug'; o.s = edge ? .75 : .45 + (fr(x * 2 + y * 2) < .15 ? .15 : 0) + (o.hp - .5) * .08; if (bl) { o.m = 'blight'; o.s *= .9; } break; }
        case 'wall': if (c.dist <= 1) { Pat.planks(y, x, o, 'log'); o.s *= .7; } else { o.m = 'dark'; o.s = .6 - .15 * c.dist; } break;
        case 'low': Pat.planks(x, y, o, 'plank'); o.s += .1; break;
        case 'rock': o.m = 'log'; o.s = .7; break;
        case 'pit': o.m = 'ember'; o.s = .4 + .5 * vn(x * 4, y * 4); break;   // a hearth pit
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.brick(u, z + 2, o, 'blight'); return; }
      if (kind === 'low') { Pat.planks(u, z * 2.5, o, 'plank'); if (z > o.hh - .08) o.s *= 1.2; return; }
      if (kind === 'rock') { o.m = 'log'; o.s = .45 + .25 * Math.sin(u * 7) + (fr(z * 3) < .1 ? -.15 : 0); return; }
      // stacked logs: round courses with dark chinking, blight streaks running down
      const lz = z * 3.2, row = Math.floor(lz), fz = lz - row; o.m = 'log'; o.s = .35 + .4 * Math.sin(fz * Math.PI) + (hash(Math.floor(u * 1.5), row) - .5) * .1;
      if (fz < .1) { o.m = 'dark'; o.s = .5; }
      if (vn(u * 1.3, z * .5 + 9) > .66 && z < 1.4) { o.m = 'blight'; o.s *= .9; }
      if (o.hh > 1.5 && o.f === 1 && Math.abs(fr(u / 4) - .5) < .12 && z > .8 && z < 1.4) { o.m = 'ember'; o.s = .5 + .3 * o.hp; o.raw = 1; }   // a window glowing from the hearth
    },
    props: [
      { spr: 'prop_antlers', on: 'floor', near: 'wall', density: .02, bake: true },
      { spr: 'prop_web', on: 'floor', near: 'wall', density: .05, bake: true },
      { spr: 'prop_hl_candelabra', on: 'floor', near: 'wall', density: .025 },
      { spr: 'prop_crate', on: 'floor', near: 'wall', density: .01, r: .35 },
    ],
    lights: { pit: ['#ff8a40', 50, .5, .3] },
    weather: { kind: 'mote', cols: ['#a89078', '#8c8492'], rate: 2 },
    mini: { floor: '#7a4826', path: '#7e2224', wall: '#24120c', pit: '#c04818' },
  });

  // ======================================================================================== FIELDS OF REGRET
  // Night farmland after a meltdown: dead olive grass, cracked farm road, chainlink and roofless brick, sodium-orange haze.
  LW.Themes.reg('regret', { portal: '#c8f060',
    ramps: {
      grass: ['#14120c', '#22200e', '#343012', '#4a4418', '#625a20', '#7c722c', '#989040'],
      earth: ['#16100e', '#241a14', '#36261c', '#4a3424', '#60442e'],
      asphalt: ['#121216', '#1e1e24', '#2c2c32', '#3e3c42', '#524e52', '#6a6462'],
      brick: ['#160a0a', '#2a1210', '#421c16', '#5c281c', '#783626', '#944832'],
      tox: ['#0c1004', '#1a2408', '#2e400c', '#4a6414', '#6e8c20', '#a0c030', '#d8f060'],
      dark: ['#06060a', '#0c0c10', '#141418', '#1c1a1e'],
    },
    emissive: ['tox'],
    ambient: '#8a7468', bg: '#0a0806', fogCol: '#2a1a10', blend: .8, frontScale: .4,
    hgt: { wall: (x, y, c) => c.h > .82 ? 1.2 + .5 * hash(Math.floor(x * 2), Math.floor(y * 2)) : Pat.mound(x, y, c, 1.1, .3),   // broken brick or overgrown earth
      low: (x, y) => .35 + .15 * hash(Math.floor(x * 3), Math.floor(y * 3)), pit: () => -.2, rock: (x, y, c) => Pat.dome(x, y, c, .34, .7) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'grass'); o.s *= .9; if (vn(x * .6 + 2, y * .6 + 5) > .68) Pat.dirt(x, y, o, 'earth'); if (vn(x * 1.7 + 9, y * 1.7) > .82) { o.m = 'tox'; o.s = .25 + .15 * o.hp; } break;
        case 'path': o.m = 'asphalt'; o.s = .45 + .15 * vn(x * 3, y * 3) + (o.hp - .5) * .08; Pat.cracks(x, y, o, .6); if (vn(x * 2, y * 2) > .75) { o.m = 'grass'; o.s = .4; } break;
        case 'wall': if (c.h > .82) { o.m = 'brick'; o.s = .5 + .2 * hash(Math.floor(x * 2), Math.floor(y * 2)); } else { o.m = 'grass'; o.s = Pat.slope(x, y) * .45; } break;
        case 'low': o.m = 'brick'; o.s = .6 + (o.hp - .5) * .1; break;
        case 'rock': o.m = 'earth'; o.s = Pat.slope(x, y) * .7; if (vn(x * 4, y * 4) > .6) { o.m = 'grass'; o.s *= .8; } break;
        case 'pit': o.m = 'tox'; o.s = .45 + .25 * vn(x * 2.5, y * 2.5) + (o.hp > .97 ? .3 : 0); break;
        default: o.m = 'dark'; o.s = .2 + .3 * vn(x * 1.2, y * 1.2);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'earth'); if (z < -.1) { o.m = 'tox'; o.s = .4; } return; }
      if (kind === 'low' || (kind === 'wall' && c.h > .82)) { Pat.brick(u, z, o, 'brick'); if (z > o.hh - .1) o.s *= .8; if (vn(u * 2, z * 3) > .7) { o.m = 'grass'; o.s = .5; } return; }   // ruined brick walls
      Pat.rockface(u, z, o, 'earth'); o.s += .1; if (z > o.hh - .2) { o.m = 'grass'; o.s = .55; }
    },
    props: [
      { spr: 'prop_chainfence', on: 'floor', near: 'wall', density: .05, bake: true },
      { spr: 'prop_ruinwall', on: 'floor', density: .006, r: .9 },
      { spr: 'prop_ruinwall', on: 'wall', front: false, density: .05, bake: true },
      { spr: 'prop_deadtree', on: 'wall', front: false, density: .08, bake: true },
      { spr: 'prop_sodium', on: ['floor', 'path'], near: 'wall', density: .02, r: .2 },
      { spr: 'prop_radbarrel', on: 'floor', density: .006, r: .35 },
    ],
    lights: { pit: ['#c8f060', 34, .35, .2] },
    weather: { kind: 'ash', cols: ['#a8a080', '#c8c090', '#8a8670'], rate: 5 },
    mini: { floor: '#625a20', path: '#524e52', wall: '#2a1210', pit: '#6e8c20' },
  });

  // ======================================================================================== MAU SUNG REACTOR
  // Stained concrete halls, hazard stripes, steel grating walkways, coolant pools glowing a sick blue-green.
  LW.Themes.reg('reactor', { portal: '#50e0b0',
    ramps: {
      concrete: ['#121418', '#1e2126', '#2c3036', '#3e434a', '#545a60', '#6c7278', '#888c90', '#a8aaa8'],
      steel: ['#0e1014', '#1a1e24', '#2a3038', '#3c4450', '#525c6a', '#6c7886'],
      hazard: ['#2a2008', '#5a4810', '#9a7c18', '#d8b028', '#f0d040'],
      stain: ['#141208', '#22200c', '#343212', '#4a4618'],
      cool: ['#04100e', '#08201c', '#0e3a30', '#18584a', '#2a806a', '#50b098', '#a0f0d8'],
      dark: ['#050608', '#0a0c10', '#101318', '#161a20'],
    },
    emissive: ['cool'],
    ambient: '#5e6a6a', bg: '#050608', fogCol: '#0e1a18', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.1, low: (x, y) => .5 + .2 * hash(Math.floor(x), Math.floor(y)), pit: () => -.45, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.1, .3) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.tiles(x, y, o, 'concrete', null, 1); o.s *= .9; if (vn(x * .8, y * .8 + 3) > .66) { o.m = 'stain'; o.s = .4 + .3 * vn(x * 3, y * 3); }
          if (c.dist <= 1 && fr((x + y) * 1.5) < .5) { o.m = 'hazard'; o.s = .55; } break;
        case 'path': o.m = 'steel'; o.s = (fr(x * 4) < .2 || fr(y * 4) < .2) ? .3 : .6; o.s += (o.hp - .5) * .06; break;   // grating
        case 'wall': if (c.dist <= 1) { o.m = 'concrete'; o.s = .45; } else { o.m = 'dark'; o.s = .7 - .2 * c.dist; } break;
        case 'low': o.m = 'steel'; o.s = .55 + (fr(x * 2) < .1 ? -.2 : 0); break;
        case 'rock': o.m = 'steel'; o.s = .65; break;
        case 'pit': Pat.water(x * 1.4, y * 1.4, o, 'cool'); o.s = o.s * .8 + .15; break;
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'concrete'; o.s = .3; if (z < -.2) { o.m = 'cool'; o.s = .5; } return; }
      if (kind === 'low') { o.m = 'steel'; o.s = .45 + (fr(u * 2) < .1 ? .2 : 0) + (z > o.hh - .08 ? .25 : 0); if (fr(u * 3) < .3 && z > .15 && z < .3) { o.m = 'hazard'; o.s = .6; } return; }   // machinery
      if (kind === 'rock') { o.m = 'steel'; const nx = o.x - c.ix - .5; o.s = .4 + .35 * -nx * 2 + (fr(z * 2) < .08 ? .2 : 0); o.raw = 1; return; }
      o.m = 'concrete'; o.s = .45 + .1 * vn(u * 3, z * 3) + (fr(u / 2) < .03 ? -.2 : 0);
      if (z < .25) { o.m = 'hazard'; o.s = fr((u + z) * 2) < .5 ? .65 : .2; }
      else if (vn(u * 1.5, z * .8) > .62) { o.m = 'stain'; o.s = .5; }
      if (z > o.hh - .12) o.s = .7;
    },
    props: [
      { spr: 'prop_radbarrel', on: 'floor', near: 'wall', density: .02, r: .35 },
      { spr: 'prop_pipes', on: 'floor', near: 'wall', density: .008, r: .8 },
      { spr: 'prop_console', on: 'floor', near: 'wall', density: .012, r: .5 },
      { spr: 'prop_sodium', on: 'floor', near: 'wall', density: .012, r: .2 },
    ],
    lights: { pit: ['#50e0b0', 48, .45, .3] },
    weather: { kind: 'mote', cols: ['#c8f080', '#a0f0d8'], rate: 3 },
    mini: { floor: '#545a60', path: '#3c4450', wall: '#101318', pit: '#2a806a' },
  });

  // ======================================================================================== OUTER DARKNESS
  // Almost no light at all. Black glassy stone; the lantern's circle is all you get. Eyes everywhere.
  LW.Themes.reg('outerdark', { portal: '#8c80e8',
    ramps: {
      rock: ['#06060c', '#0e0e18', '#181826', '#242436', '#323248', '#44445e', '#5a5a78'],
      glass: ['#08080e', '#12121e', '#1e1e30', '#2e2e48', '#464668'],
      abyss: ['#000000', '#020204', '#040408', '#08080e', '#100e1c', '#1c1830', '#2c2648', '#4a4070'],
      bone: ['#2a2830', '#4a4650', '#706a74', '#9a94a0'],
    },
    ambient: '#22222e', bg: '#000000', fogCol: '#000000', blend: .7, frontScale: .35,
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.6, .5), low: (x, y) => .3 + .2 * hash(Math.floor(x * 2), Math.floor(y * 2)), pit: () => -1, rock: (x, y, c) => Pat.dome(x, y, c, .34, 1.4) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'rock'; o.s = .45 + .2 * vn(x * 2, y * 2) + (o.hp - .5) * .08; Pat.cracks(x, y, o, .8); if (vn(x * 4.5, y * 4.5) > .8) { o.m = 'bone'; o.s = .4; } break;
        case 'path': o.m = 'glass'; o.s = .55 + .25 * vn(x * 1.5, y * 1.5); break;
        case 'wall': o.m = 'rock'; o.s = Pat.slope(x, y) * .4; break;
        case 'low': o.m = 'bone'; o.s = .4 + .2 * o.hp; break;
        case 'rock': o.m = 'glass'; o.s = Pat.slope(x, y) * .8; break;
        case 'pit': { const v = vn(x * .6 + Math.sin(y * .4) * 1.5, y * .6), w = vn(x * 2.2, y * 2.2); o.m = 'abyss'; o.s = .2 + .6 * v * v + .15 * w * v + (o.hp > .995 ? .6 : 0); break; }   // the drop: slow violet murk coiling far below, a few cold glints
        default: o.m = 'abyss'; o.s = .5;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'rock'); o.s *= Math.max(0, 1 + z) * .6; return; }
      if (kind === 'low') { o.m = 'bone'; o.s = .35 + .2 * Math.sin(u * 11); return; }
      Pat.rockface(u, z, o, 'rock'); o.s *= .8; if (vn(u * 3, z * 3) > .78) { o.m = 'glass'; o.s = .7; }
    },
    props: [
      { spr: 'prop_eyes', on: 'void', density: .03, glow: true, bake: false },
      { spr: 'prop_eyes', on: 'wall', front: false, density: .04, glow: true, bake: false },
      { spr: 'prop_handrock', on: 'floor', density: .006, r: .55 },
      { spr: 'prop_bones', on: 'floor', density: .02, bake: true },
      { spr: 'prop_stalagmite', on: 'wall', front: false, density: .1, bake: true },
    ],
    weather: { kind: 'mote', cols: ['#30304a', '#484868'], rate: 2 },
    mini: { floor: '#28283a', path: '#30304a', wall: '#07070c', pit: '#000000' },
  });
})();
