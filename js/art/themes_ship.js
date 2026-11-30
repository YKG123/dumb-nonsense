// Lanternwitch — ACT 3 themes: parkinglot (camp), mall, highway, reef, shipdeck (outer decks), boiler, cabins (1F), casino (2F), sundeck (boss).
// Contract: the doc comment at the top of js/world.js.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  // painted parking-bay lines / lane dashes on asphalt
  const asphalt = (x, y, o, m, line) => { o.m = m; o.s = .38 + .12 * vn(x * 3, y * 3) + (o.hp - .5) * .1; Pat.cracks(x, y, o, .5); if (line && line(x, y)) { o.m = 'paint'; o.s = .7 + .1 * o.hp; } };
  // a carpet with a woven border where the neighbour is not carpet
  const carpet = (x, y, c, o, m, edgeM, pat) => { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .1;
    const edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
    if (edge) { o.m = edgeM; o.s = .6 + .15 * hash(Math.floor(x * 8), Math.floor(y * 8)); } else { o.m = m; o.s = .45 + pat(x, y) + (o.hp - .5) * .08; } };
  // an interior wall: material from the face, a skirting board, a cap; windows (portholes / shop windows) on lit faces
  const iwall = (u, z, o, m, cap, opts = {}) => { o.m = m; o.s = .55 + .08 * vn(u * 2, z * 2) + (o.hp - .5) * .05;
    if (opts.panel && fr(u / opts.panel) < .04) o.s *= .7;
    if (z < .16) { o.m = cap; o.s = .4; } else if (z > o.hh - .12) { o.m = cap; o.s = .8; }
    if (opts.win && o.hh > 1.4 && o.f === 1) { const du = fr(u / opts.win.step) * opts.win.step - opts.win.step / 2, dz = z - opts.win.z; if (opts.win.round ? Math.hypot(du, dz * 1.2) < opts.win.r : Math.abs(du) < opts.win.r && Math.abs(dz) < opts.win.h) { o.m = opts.win.m; o.s = opts.win.s + .2 * (o.hp > .9 ? 1 : 0); o.raw = 1; } } };

  // ======================================================================================== PARKING LOT (camp)
  const LOT = {
    asphalt: ['#101014', '#18181e', '#222228', '#2e2e34', '#3c3c42', '#4c4a50'],
    paint: ['#5a5440', '#8a8060', '#c0b488', '#e8dcb0'],
    curb: ['#1c1c22', '#2c2c32', '#44444a', '#62626a', '#84848a'],
    grass: ['#0c140e', '#142016', '#1e2e1c', '#2a3e24'],
    puddle: ['#06080c', '#0c1018', '#141c26', '#1e2a36', '#2c3c4a', '#44586a', '#8a8060'],   // flooded potholes: black water, sodium-lamp glints
    dark: ['#060608', '#0a0a0e', '#101014'],
  };
  const lotTop = (kind, x, y, c, o) => {
    switch (kind) {
      case 'floor': asphalt(x, y, o, 'asphalt', (x, y) => fr(x / 3) < .06 && fr(y / 7) > .3); break;
      case 'path': { const t = Pat.track(x, y, c); asphalt(x, y, o, 'asphalt', () => fr(t.ac * .5) < .06 && fr(t.al / 2) < .5); break; }
      case 'wall': if (c.dist <= 1) { o.m = 'curb'; o.s = .55; } else { Pat.grass(x, y, o, 'grass'); o.s *= .7; } break;
      case 'low': o.m = 'curb'; o.s = .7; break;
      case 'rock': o.m = 'curb'; o.s = Pat.slope(x, y) * .7; break;
      case 'pit': Pat.water(x, y, o, 'puddle'); o.s *= .85; if (vn(x * 1.3 + 5, y * 1.3) > .78 && o.s > .4) o.s = .95; break;   // sinkhole flooded with rain
      default: o.m = 'dark'; o.s = .3 + .3 * vn(x, y);
    }
  };
  const lotSide = (kind, u, z, c, o) => { if (kind === 'pit') { o.m = z > -.08 ? 'curb' : 'asphalt'; o.s = .35 + .2 * vn(u * 4, z * 8) + (z > -.08 ? .2 : 0); return; }   // broken asphalt edge, gravel under it
    o.m = 'curb'; o.s = .45 + .1 * vn(u * 3, z * 3); if (kind === 'wall' && z > .3) { o.m = 'grass'; o.s = .5; } };
  LW.Themes.reg('parkinglot', { portal: '#ff9e50', dry: true,
    ramps: LOT, ambient: '#76708a', bg: '#060608', fogCol: '#14141c', blend: 0, frontScale: .3,
    hgt: { wall: (x, y, c) => c.dist <= 1 ? .3 : Pat.mound(x, y, c, .9, .3), low: () => .3, pit: () => -.3, rock: (x, y, c) => Pat.dome(x, y, c, .3, .6) },
    top: lotTop, side: lotSide,
    props: [
      { spr: ['prop_car1', 'prop_car2', 'prop_car3', 'prop_wreck'], on: 'floor', near: 'wall', density: .05, r: .9 },
      { spr: 'prop_lotlamp', on: 'floor', near: 'wall', density: .025, r: .2 },
      { spr: 'prop_cart', on: 'floor', density: .006, r: .35 },
      { spr: 'prop_cone', on: 'floor', density: .006, r: .2 },
    ],
    weather: { kind: 'mote', cols: ['#fff0b0', '#c8c0a0'], rate: 2 },
    mini: { floor: '#2e2e34', path: '#3c3c42', wall: '#142016', pit: '#0a0a0e' },
  });

  // ======================================================================================== MALL
  // Abandoned mall at night: cream terrazzo, dead fountains, shop fronts with dark windows, a red runner through the concourse.
  LW.Themes.reg('mall', { portal: '#f040a0',
    ramps: {
      terrazzo: ['#1e1a1e', '#2e2a2c', '#444040', '#5e5a56', '#7a766e', '#98928a', '#b8b0a4'],
      tile: ['#1a1c22', '#2a2e36', '#3e4450', '#58606c'],
      runner: ['#1c060a', '#3c0e14', '#62161e', '#8a2228', '#b03a34'],
      wall: ['#1a1418', '#2a2026', '#3e3036', '#56444a', '#705a5e', '#8c7474'],
      glass: ['#040608', '#0a1014', '#122028', '#1e3440', '#30505c'],
      neon: ['#401030', '#902060', '#f040a0', '#ff90d0'],
      dark: ['#060506', '#0c0a0c', '#141012', '#1c1618'],
    },
    emissive: ['neon'],
    ambient: '#6e6070', bg: '#060506', fogCol: '#140c12', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.1, low: () => .45, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.1, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'terrazzo'; o.s = .55 + .12 * vn(x * 2, y * 2) + (o.hp > .9 ? .15 : o.hp < .1 ? -.15 : 0); if (fr(x / 3) < .03 || fr(y / 3) < .03) o.s *= .7; if (vn(x * .7 + 5, y * .7) > .7) Pat.cracks(x, y, o, .8); break;
        case 'path': carpet(x, y, c, o, 'runner', 'terrazzo', (x, y) => (fr(x * 2) < .5) !== (fr(y * 2) < .5) ? .08 : 0); break;
        case 'wall': if (c.dist <= 1) { o.m = 'wall'; o.s = .5; } else { o.m = 'dark'; o.s = .5 - .1 * c.dist; } break;
        case 'low': o.m = 'tile'; o.s = .65; break;   // planters, benches, counters
        case 'rock': o.m = 'terrazzo'; o.s = .75; break;
        case 'pit': Pat.water(x, y, o, 'glass'); break;   // dry fountain pools with rainwater
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'tile'; o.s = .5; return; }
      if (kind === 'low') { o.m = 'tile'; o.s = .45 + (z > o.hh - .08 ? .3 : 0); return; }
      if (kind === 'rock') { o.m = 'terrazzo'; const nx = o.x - c.ix - .5; o.s = .5 - nx * .6; o.raw = 1; return; }
      iwall(u, z, o, 'wall', 'tile', { panel: 3, win: { step: 4, z: .95, r: 1.4, h: .55, m: 'glass', s: .35 } });
      if (o.f === 1 && o.hh > 1.4 && z > 1.6 && z < 1.85 && fr(u / 4) < .6) { o.m = 'neon'; o.s = .5 + .4 * hash(Math.floor(u / 4), 3); o.raw = 1; }   // shop signs
    },
    props: [
      { spr: 'prop_planter', on: 'floor', near: 'wall', density: .012, r: .55 },
      { spr: 'prop_bench', on: 'floor', density: .006, r: .45 },
      { spr: 'prop_kiosk', on: 'floor', density: .003, r: .8 },
      { spr: 'prop_fountain', on: 'floor', density: .0015, r: 1.1 },
      { spr: 'prop_cart', on: 'floor', density: .006, r: .35 },
      { spr: 'prop_lamp', on: 'floor', near: 'wall', density: .015, r: .2 },
    ],
    weather: { kind: 'mote', cols: ['#a89090', '#c8b0b0'], rate: 2 },
    mini: { floor: '#7a766e', path: '#8a2228', wall: '#2a2026', pit: '#1e3440' },
  });

  // ======================================================================================== HIGHWAY
  // Night highway: asphalt with lane dashes, concrete shoulders and jersey barriers; the lower lanes far below the overpasses.
  LW.Themes.reg('highway', { portal: '#ffe060',
    ramps: {
      asphalt: ['#0e0e12', '#16161c', '#202026', '#2c2c32', '#3a3a40', '#4a4a50'],
      paint: ['#6a5a20', '#b09030', '#e8c848', '#fff0a0'],
      concrete: ['#16161a', '#24242a', '#36363c', '#4c4c52', '#66666a', '#848480', '#a4a49c'],
      grass: ['#0a1210', '#121c16', '#1a2a1e', '#243826'],
      below: ['#040408', '#0a0a10', '#14141c', '#20202a', '#30303a', '#ffe0a0', '#ff3020'],   // the road under the overpass (+ head / tail lights)
      dark: ['#050506', '#0a0a0c', '#101012'],
    },
    ambient: '#706a80', bg: '#040406', fogCol: '#101018', blend: .2, frontScale: .35, smooth: {},   // wrecked cars show their sides
    hgt: { wall: (x, y, c) => c.dist <= 1 ? .55 : Pat.mound(x, y, c, 1, .3), low: () => .45, pit: () => -1, rock: (x, y, c) => { const fx = x - c.ix - .5, fy = y - c.iy - .5; return Math.abs(fx) < .42 && Math.abs(fy) < .3 ? .45 + (Math.abs(fx) < .2 ? .2 : 0) : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': asphalt(x, y, o, 'asphalt', (x, y) => fr((x + y) * .25) < .03 && fr((x - y) * .12) < .5); if (c.dist <= 1) { o.m = 'concrete'; o.s = .45; } break;
        case 'path': { const t = Pat.track(x, y, c); asphalt(x, y, o, 'asphalt', () => Math.abs(fr(t.ac * .5) - .5) < .04 && fr(t.al * .4) < .5); break; }   // dashed lane lines along the road
        case 'wall': if (c.dist <= 1) { o.m = 'concrete'; o.s = .62; } else { Pat.grass(x, y, o, 'grass'); o.s *= .7; } break;
        case 'low': o.m = 'concrete'; o.s = .7; break;
        case 'rock': o.m = hash(c.ix, c.iy) > .5 ? 'concrete' : 'asphalt'; o.s = o.z > .5 ? .55 : .7; break;   // wrecked car roofs
        case 'pit': asphalt(x * .8, y * .8, o, 'below', (x, y) => fr(x * .5) < .05); o.s *= .62; { const k = hash(Math.floor(x * 1.5), Math.floor(y * .4)); if (k > .93 && fr(x * 1.5) > .3 && fr(x * 1.5) < .45) { o.s = fr(y * .4) < .5 ? .85 : 1; } } break;   // the lanes underneath, traffic lights streaming
        default: o.m = 'dark'; o.s = .3 + .3 * vn(x, y);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'concrete'; o.s = .45 + .1 * vn(u * 2, z * 2) - (z < -.5 ? .2 : 0); if (fr(u) < .08) o.s *= .7; return; }   // overpass girders
      if (kind === 'rock') { o.m = hash(c.ix, c.iy) > .5 ? 'concrete' : 'asphalt'; o.s = .42 + .16 * vn(u * 3, z * 4) + (fr(u * 2.2) < .06 ? -.15 : 0) + (z > o.hh - .06 ? .2 : 0);   // dented panels, door seams
        if (z > .4 && z < .6) { o.m = 'below'; o.s = .3 + (fr((u + z) * 3) < .15 ? .35 : 0); } else if (z < .14) { o.m = 'dark'; o.s = fr(u * 1.2) < .4 ? .55 : .2; } return; }   // windows with glare, tyres
      o.m = 'concrete'; o.s = .5 + .08 * vn(u * 4, z * 4); if (z > o.hh - .08) o.s = .75; if (kind === 'wall' && o.hh > .6 && z > .55) { o.m = 'grass'; o.s = .45; }
    },
    props: [
      { spr: ['prop_car1', 'prop_car2', 'prop_car3', 'prop_wreck', 'prop_wreck'], on: 'floor', density: .012, r: .9 },
      { spr: 'prop_barrier', on: 'floor', near: 'wall', density: .03, r: .55 },
      { spr: 'prop_cone', on: ['floor', 'path'], density: .006, r: .2 },
      { spr: 'prop_lotlamp', on: 'floor', near: 'wall', density: .012, r: .2 },
      { spr: 'prop_hwsign', on: 'wall', front: false, density: .015, bake: true },
    ],
    weather: { kind: 'ash', cols: ['#706870', '#908890'], rate: 3 },
    mini: { floor: '#2c2c32', path: '#3a3a40', wall: '#121c16', pit: '#060608' },
  });

  // ======================================================================================== AMBER REEF
  // A half-dry reef: amber sand, crusted coral, warm shallow pools, plank docks over the water.
  LW.Themes.reg('reef', { portal: '#ff7a5a',
    ramps: {
      sand: ['#1a1008', '#2c1c0e', '#422c16', '#5c3e1e', '#785228', '#946834', '#b08444'],
      coral: ['#200a0c', '#3c1216', '#5c1e1e', '#82302a', '#a8483a', '#d06a4e'],
      plank: ['#140c08', '#24160e', '#382416', '#4e3420', '#68462a'],
      water: ['#04080a', '#081418', '#0e2226', '#16343a', '#20484e', '#306660', '#4a8a78'],
      dark: ['#060402', '#0c0806', '#140e0a'],
    },
    ambient: '#8a7466', bg: '#060402', fogCol: '#1a1008', blend: .9, frontScale: .4,
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.2, .5), low: (x, y) => .3 + .2 * hash(Math.floor(x * 2), Math.floor(y * 2)), pit: () => -.35, rock: (x, y, c) => Pat.dome(x, y, c, .36, .9) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x * 1.3, y * 1.3, o, 'sand'); o.s += .08; if (vn(x * .9 + 4, y * .9) > .8) { o.m = 'coral'; o.s = .35 + .3 * vn(x * 4, y * 4); } break;
        case 'path': Pat.planks(y, x, o, 'plank'); o.s += .1; break;   // docks
        case 'wall': o.m = 'sand'; o.s = Pat.slope(x, y) * (.4 + .3 * vn(x * 3, y * 3)); if (vn(x * 2.2, y * 2.2) > .7) { o.m = 'coral'; o.s *= .9; } break;
        case 'low': o.m = 'coral'; o.s = .55 + .2 * o.hp; break;
        case 'rock': o.m = 'coral'; o.s = Pat.slope(x, y) * .75; break;
        case 'pit': Pat.water(x, y, o, 'water'); break;
        default: o.m = 'dark'; o.s = .3 + .3 * vn(x, y);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'sand'); o.s *= .7; if (fr(u * .7) < .12) { o.m = 'plank'; o.s = .5; } return; }   // dock piles
      Pat.rockface(u, z, o, 'sand'); o.s += .05; if (vn(u * 3, z * 4) > .72) { o.m = 'coral'; o.s = .5; }
    },
    props: [
      { spr: 'prop_coral', on: 'wall', density: .1, bake: true },
      { spr: 'prop_coral', on: 'floor', density: .02, bake: true },
      { spr: 'prop_shell', on: 'floor', density: .03, bake: true },
      { spr: 'prop_dockpost', on: 'floor', near: 'pit', density: .06, r: .25 },
      { spr: 'prop_buoy', on: 'floor', near: 'pit', density: .01, r: .3 },
      { spr: 'prop_wreck', on: 'floor', density: .002, r: .9 },
    ],
    sparkle: { ramp: 'water', col: '#c8f0e0', density: .015 },
    weather: { kind: 'mote', cols: ['#f0d090', '#c8a070'], rate: 3 },
    mini: { floor: '#785228', path: '#4e3420', wall: '#5c1e1e', pit: '#20484e' },
  });

  // ======================================================================================== SHIP: shared hull materials
  const HULL = {
    deck: ['#140e0a', '#24180e', '#382614', '#4e361c', '#664826', '#805c30', '#9a7240'],
    hull: ['#14161c', '#22262e', '#363a44', '#4e545e', '#6a727c', '#8c949c', '#b0b8bc', '#d8dcdc'],
    rust: ['#1c0c06', '#341808', '#52260c', '#743812', '#964e1c'],
    navy: ['#080a18', '#10142a', '#1a2040', '#26305a', '#344278'],
    sea: ['#020406', '#04080e', '#080e18', '#0e1826', '#162638'],
    brass: ['#2a1c08', '#4a3410', '#7a5818', '#b08428', '#e0b848'],
    dark: ['#050506', '#0a0a0c', '#101014', '#16161c'],
  };
  // TRANQUILITY (outer decks): teak decks, white superstructure with portholes, railings, lifeboats; the sea beyond
  LW.Themes.reg('shipdeck', { portal: '#6890ff',
    ramps: HULL, ambient: '#6c7090', bg: '#04060c', fogCol: '#0c1420', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: (x, y, c) => -.8, low: () => .5, pit: () => -.6, rock: (x, y, c) => Pat.pillar(x, y, c, .26, 1.6, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.planks(x, y, o, 'deck'); if (vn(x * .7, y * .7 + 9) > .7) { o.m = 'rust'; o.s = .4; } break;
        case 'path': Pat.planks(y, x, o, 'deck'); o.s += .1; break;
        case 'wall': if (c.dist <= 1) { o.m = 'hull'; o.s = .7; } else { o.m = 'hull'; o.s = .4; } break;
        case 'low': o.m = 'hull'; o.s = .75; break;
        case 'rock': o.m = 'brass'; o.s = .7; break;
        case 'pit': Pat.water(x, y, o, 'sea'); break;
        default: Pat.water(x * .5, y * .5, o, 'sea'); o.s *= .8;   // the sea all around
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit' || kind === 'void') { o.m = 'hull'; o.s = .45; if (fr(z * 2) < .1) o.s = .3; if (vn(u * 2, z * 3) > .66) { o.m = 'rust'; o.s = .5; } return; }
      if (kind === 'low') { o.m = 'hull'; o.s = .6 + (z > o.hh - .08 ? .25 : 0); return; }
      if (kind === 'rock') { o.m = 'brass'; o.s = .5 + .3 * -LW.Pat.lat(c, o); o.raw = 1; return; }
      iwall(u, z, o, 'hull', 'navy', { panel: 2, win: { step: 2, z: 1.15, r: .28, round: true, m: 'brass', s: .55 } });
      if (vn(u * 1.4, z * .6) > .7) { o.m = 'rust'; o.s *= .9; }
    },
    props: [
      { spr: 'prop_lifeboat', on: 'floor', near: 'wall', density: .012, r: 1 },
      { spr: 'prop_deckchair', on: 'floor', density: .012, r: .35 },
      { spr: 'prop_railing', on: 'floor', near: 'void', density: .04, bake: true },
      { spr: 'prop_luggage', on: 'floor', density: .005, r: .4 },
      { spr: 'prop_lamp', on: 'floor', near: 'wall', density: .015, r: .2 },
    ],
    sparkle: { ramp: 'sea', col: '#8ab0d8', density: .006 },
    weather: { kind: 'rain', cols: ['#6a80a0', '#8aa0c0'], rate: 6 },
    mini: { floor: '#664826', path: '#805c30', wall: '#8c949c', pit: '#0e1826' },
  });
  // BOILER ROOMS: grated floors over the bilge, riveted steel, pipes, furnace glow
  LW.Themes.reg('boiler', { portal: '#ff6a30',
    ramps: Object.assign({}, HULL, { ember: ['#300804', '#701808', '#b03810', '#f07020', '#ffc060'] }), emissive: ['ember'],
    ambient: '#7a5a50', bg: '#050506', fogCol: '#1a0c06', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.1, low: (x, y) => .5 + .25 * hash(Math.floor(x), Math.floor(y)), pit: () => -.5, rock: (x, y, c) => Pat.pillar(x, y, c, .32, 2.1, .3) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'hull'; o.s = (fr(x * 3) < .15 || fr(y * 3) < .15) ? .25 : .45 + .1 * vn(x * 2, y * 2); if (vn(x * .8, y * .8) > .66) { o.m = 'rust'; o.s *= 1.2; } break;   // grating
        case 'path': o.m = 'rust'; o.s = .55 + .1 * vn(x * 4, y * 4); if (fr(y * 2) < .1) o.s = .3; break;
        case 'wall': if (c.dist <= 1) { o.m = 'hull'; o.s = .45; } else { o.m = 'dark'; o.s = .6 - .15 * c.dist; } break;
        case 'low': o.m = 'hull'; o.s = .55; if (fr(x * 2) < .2) o.s = .35; break;
        case 'rock': o.m = 'rust'; o.s = .6; break;
        case 'pit': o.m = 'ember'; o.s = .35 + .45 * vn(x * 3, y * 3); break;   // fire boxes / slag channels
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'hull'; o.s = .3; if (z < -.2) { o.m = 'ember'; o.s = .6; } return; }
      if (kind === 'low') { o.m = 'hull'; o.s = .4 + (fr(u * 2) < .1 ? .2 : 0); if (z > .15 && z < .35 && fr(u) < .4) { o.m = 'ember'; o.s = .7; o.raw = 1; } return; }   // furnaces
      if (kind === 'rock') { o.m = 'rust'; o.s = .4 + .3 * -LW.Pat.lat(c, o) * 2; if (fr(z * 2.5) < .1) { o.m = 'brass'; o.s = .7; } o.raw = 1; return; }
      o.m = 'hull'; o.s = .4 + .08 * vn(u * 3, z * 3); if (fr(u * 2) < .05 || fr(z * 2) < .05) o.s *= .7; if (fr(u * 2) < .1 && fr(z * 4) < .15) { o.m = 'brass'; o.s = .6; }   // rivets
      if (Math.abs(z - 1.3) < .1 || Math.abs(z - .7) < .07) { o.m = 'rust'; o.s = .55; }   // pipes along the walls
      if (vn(u * 1.3, z) > .7) { o.m = 'rust'; o.s *= .9; }
    },
    props: [
      { spr: 'prop_boilertank', on: 'floor', near: 'wall', density: .01, r: 1 },
      { spr: 'prop_valve', on: 'floor', near: 'wall', density: .03, bake: true },
      { spr: 'prop_pipes', on: 'floor', near: 'wall', density: .008, r: .8 },
      { spr: 'prop_crate', on: 'floor', near: 'wall', density: .01, r: .35 },
    ],
    lights: { pit: ['#ff7030', 48, .45, .3] },
    weather: { kind: 'ember', cols: ['#ff9a40', '#ffd080'], rate: 4 },
    mini: { floor: '#4e545e', path: '#743812', wall: '#101014', pit: '#b03810' },
  });
  // TRANQUILITY 1F: cabin corridors with patterned navy carpet, cream panelling, brass lamps; restaurant + theatre rooms
  LW.Themes.reg('cabins', { portal: '#ffd8a0',
    ramps: Object.assign({}, HULL, { cream: ['#2a2420', '#423830', '#5e5244', '#7c6e5a', '#9a8a70', '#b8a888', '#d4c4a4'] }),
    ambient: '#7a6c78', bg: '#050506', fogCol: '#140e10', blend: 0, frontScale: .3, smooth: {}, readable: { edge: .6, top: .85 },
    hgt: { wall: () => 2, void: () => 2, low: () => .42, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .26, 2, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': carpet(x, y, c, o, 'navy', 'navy', (x, y) => { const d = Math.abs(fr(x) - .5) + Math.abs(fr(y) - .5); return d < .12 ? .25 : d < .2 ? -.1 : 0; }); break;
        case 'path': carpet(x, y, c, o, 'rust', 'brass', (x, y) => fr(x * 2 + y * 2) < .2 ? .12 : 0); break;
        case 'wall': Pat.planks(x, y, o, 'deck'); o.s *= .75; break;   // wood wall tops: not the cream walls, not the navy floor, not black
        case 'low': Pat.planks(x, y, o, 'deck'); o.s += .1; break;
        case 'rock': o.m = 'brass'; o.s = .7; break;
        case 'pit': Pat.water(x, y, o, 'sea'); o.s = o.s * .9 + .1; if (vn(x * 3 + 2, y * 3) > .8) { o.m = 'cream'; o.s = .3 + .3 * vn(x * 9, y * 9); } break;   // a flooded cabin: seawater, floating linen
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { Pat.planks(u, z * 2, o, 'deck'); if (z > o.hh - .08) o.s *= 1.25; return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'brass', .26, { base: .2, baseM: 'deck', cap: .1 }); return; }
      if (kind === 'pit') { o.m = 'hull'; o.s = .35 + (fr(u * 1.5) < .08 ? -.15 : 0) + .1 * vn(u * 4, z * 4); if (vn(u * 2, z * 3) > .66) { o.m = 'rust'; o.s = .5; } return; }   // stove-in deck plating
      iwall(u, z, o, 'cream', 'deck', { panel: 1.5, win: { step: 3, z: 1, r: .5, h: .75, m: 'deck', s: .4 } });   // cabin doors
      if (o.f === 1 && o.hh > 1.4 && Math.abs(fr(u / 3 + .5) - .5) < .04 && Math.abs(z - 1.45) < .08) { o.m = 'brass'; o.s = .9; }   // door lamps
    },
    props: [
      { spr: 'prop_luggage', on: 'floor', near: 'wall', density: .02, r: .4 },
      { spr: 'prop_shipbed', on: 'floor', near: 'wall', density: .004, r: .7 },
      { spr: 'prop_hl_candelabra', on: 'floor', near: 'wall', density: .02 },
      { spr: 'prop_stagelight', on: 'floor', near: 'wall', density: .004 },
    ],
    weather: { kind: 'mote', cols: ['#c8b098', '#a89078'], rate: 2 },
    mini: { floor: '#26305a', path: '#743812', wall: '#423830', pit: '#10142a' },
  });
  // TRANQUILITY 2F: casino + banquet halls. Green felt and gold, red-and-gold carpet, chandeliers, mirror panels.
  LW.Themes.reg('casino', { portal: '#ff4860',
    ramps: Object.assign({}, HULL, { felt: ['#04140a', '#0a2414', '#12381e', '#1e502a', '#2c6a36'], red: ['#1c0408', '#3a0a10', '#5e121a', '#881e24', '#b03030', '#d85040'], mirror: ['#10101a', '#20202e', '#3a3a50', '#5a5a78', '#8a8aa8'] }),
    ambient: '#7c6a6c', bg: '#050506', fogCol: '#180a0c', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.1, low: () => .42, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .28, 2.1, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': carpet(x, y, c, o, 'red', 'brass', (x, y) => { const d = Math.hypot(fr(x) - .5, fr(y) - .5); return d < .18 ? .25 : d < .25 ? -.12 : 0; }); break;
        case 'path': carpet(x, y, c, o, 'red', 'brass', (x, y) => fr(x * 3) < .2 ? .15 : 0); o.s += .08; break;
        case 'wall': if (c.dist <= 1) { o.m = 'brass'; o.s = .4; } else { o.m = 'dark'; o.s = .6 - .15 * c.dist; } break;
        case 'low': o.m = 'felt'; o.s = .55 + .1 * vn(x * 4, y * 4); { const fx = x - c.ix, fy = y - c.iy; if (fx < .1 || fy < .1 || fx > .9 || fy > .9) { o.m = 'brass'; o.s = .6; } } break;
        case 'rock': o.m = 'brass'; o.s = .75; break;
        case 'pit': Pat.water(x, y, o, 'mirror'); o.s *= .85; if (o.hp > .985) { o.m = 'brass'; o.s = .85; } break;   // the wishing pool: black water, lost chips glinting
        default: o.m = 'dark'; o.s = .2;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { Pat.planks(u, z * 2.5, o, 'deck'); if (z > o.hh - .08) { o.m = 'brass'; o.s = .7; } return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'brass', .28, { flutes: 6, base: .2, baseM: 'red', cap: .12 }); if (fr(z * 3) < .06) o.s = .9; return; }
      if (kind === 'pit') { o.m = 'mirror'; o.s = .3 + .2 * vn(u * 3, z * 6) + (z > -.06 ? .35 : 0); if (z > -.06) o.m = 'brass'; return; }   // brass lip, mirrored basin
      iwall(u, z, o, 'red', 'brass', { panel: 2, win: { step: 3, z: 1.1, r: .7, h: .6, m: 'mirror', s: .45 } });
      if (z > o.hh - .3 && z < o.hh - .2) { o.m = 'brass'; o.s = .75; }
    },
    props: [
      { spr: 'prop_slots', on: 'floor', near: 'wall', density: .03, r: .4 },
      { spr: 'prop_roulette', on: 'floor', density: .004, r: .8 },
      { spr: 'prop_chandelier', on: 'floor', density: .006, r: 0 },
      { spr: 'prop_stagelight', on: 'floor', near: 'wall', density: .006 },
    ],
    weather: { kind: 'mote', cols: ['#f0d080', '#c8a060'], rate: 3 },
    mini: { floor: '#881e24', path: '#b03030', wall: '#4a3410', pit: '#3a0a10' },
  });
  // THE SUN DECK: the top deck under the black sky: pale teak, an empty pool, the funnel looming, the sea around
  LW.Themes.reg('sundeck', { portal: '#40d8e8',
    ramps: Object.assign({}, HULL, { pool: ['#04080e', '#08141e', '#0e2230', '#163244', '#20465a'], tile: ['#1a1e26', '#2c3240', '#46505e', '#66707e', '#8c96a0'] }),
    ambient: '#605c88', bg: '#04040c', fogCol: '#0c0c20', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 1.2, void: () => -.8, low: () => .5, pit: () => -.6, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 1.8, .25) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.planks(x, y, o, 'deck'); o.s += .08; break;
        case 'path': Pat.tiles(x, y, o, 'tile', null, .5); break;
        case 'wall': o.m = 'hull'; o.s = .7; break;
        case 'low': o.m = 'hull'; o.s = .75; break;
        case 'rock': o.m = 'rust'; o.s = .6; break;
        case 'pit': Pat.water(x, y, o, 'pool'); break;
        default: Pat.water(x * .5, y * .5, o, 'sea'); o.s *= .8;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit' || kind === 'void') { o.m = kind === 'pit' ? 'tile' : 'hull'; o.s = .45; return; }
      if (kind === 'rock') { o.m = 'rust'; o.s = .4 + .3 * -LW.Pat.lat(c, o) * 2; if (z > o.hh - .3) { o.m = 'navy'; o.s = .5; } o.raw = 1; return; }
      o.m = 'hull'; o.s = .6; if (z > o.hh - .1) o.s = .8;
    },
    props: [
      { spr: 'prop_deckchair', on: 'floor', density: .02, r: .35 },
      { spr: 'prop_railing', on: 'floor', near: 'void', density: .05, bake: true },
      { spr: 'prop_lamp', on: 'floor', near: 'wall', density: .02, r: .2 },
    ],
    sparkle: { ramp: 'sea', col: '#8ab0d8', density: .006 },
    weather: { kind: 'mote', cols: ['#b88ae8', '#d8c0f8'], rate: 4 },
    mini: { floor: '#664826', path: '#46505e', wall: '#8c949c', pit: '#163244' },
  });
})();
