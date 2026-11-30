// Lanternwitch — ACT 3B themes (B-side, DAYLIGHT): basement (camp), hideout, restaurant, brewery, laundromat, washroom, cafeteria,
// hospital. Contract: the doc comment at the top of js/world.js. The night is lifted on the B route, so ambients are bright and
// windows pour sun in (theme.beams); the hideout alleys are the shady exception (streetlamps on even at noon).
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  // a rug / carpet with a border where the neighbour is not the same kind
  const rug = (x, y, c, o, m, edgeM, pat) => { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .12;
    const edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
    if (edge) { o.m = edgeM; o.s = .6 + .12 * hash(Math.floor(x * 8), Math.floor(y * 8)); } else { o.m = m; o.s = .45 + (pat ? pat(x, y) : 0) + (o.hp - .5) * .08; } };
  // an interior wall face: base material, skirting, cap, optional windows (sunlit glass, raw = no shadow) on the camera-facing faces
  const iwall = (u, z, o, m, cap, opt = {}) => { o.m = m; o.s = .58 + .06 * vn(u * 2, z * 2) + (o.hp - .5) * .04;
    if (opt.panel && fr(u / opt.panel) < .05) o.s *= .8;
    if (z < .18) { o.m = cap; o.s = .35; } else if (z > o.hh - .12) { o.m = cap; o.s = .8; }
    if (opt.win && o.hh > 1.3 && o.f === 1) { const W = opt.win, du = fr(u / W.step) * W.step - W.step / 2, dz = z - W.z;
      if (Math.abs(du) < W.r && Math.abs(dz) < W.h) { const edge = Math.abs(du) > W.r - .1 || Math.abs(dz) > W.h - .1 || Math.abs(du) < .05; o.m = edge ? (W.frame || cap) : W.m; o.s = edge ? .7 : .55 + .35 * (fr((u - z) * 1.3) < .2 ? 1 : 0); o.raw = edge ? 0 : 1; } } };
  const lino = (x, y, o, m, m2, size) => { Pat.tiles(x, y, o, m, m2, size || 1); o.s = .55 + .14 * hash(Math.floor(x / (size || 1)), Math.floor(y / (size || 1))) + (o.hp - .5) * .04; if (fr(x / (size || 1)) < .05 || fr(y / (size || 1)) < .05) o.s -= .12; };
  const SUN = { col: '#fff4d8', chance: .8, reach: 2.4, alpha: .16 };

  // ======================================================================================== BASEMENT APARTMENTS (camp)
  // a finished basement: speckled concrete, braided rugs, wood panelling, little high windows full of daylight, a boiler in the corner
  LW.Themes.reg('basement', { portal: '#ffcf80',
    ramps: {
      conc: ['#2a2622', '#3e3934', '#55504a', '#6e6862', '#88827a', '#a29c92', '#bcb6aa'],
      rugA: ['#3a1810', '#5a2818', '#7c3c22', '#9c5430', '#bc7040', '#d89058'],
      rugB: ['#1c2a3a', '#2a3e54', '#3c566e', '#527088', '#6c8ca2', '#90aebc'],
      panel: ['#26160c', '#3a2414', '#52341e', '#6c4628', '#865a34', '#a07040', '#bc8a52'],
      drywall: ['#5a544c', '#787066', '#968e82', '#b2aa9c', '#cac2b2', '#e0d8c8', '#f2ecdc'],
      sky: ['#5a8ab8', '#7aa8d0', '#9cc4e4', '#c4e0f4', '#eef8ff'],
      sump: ['#14120c', '#1e1c12', '#2a2818', '#3a3820', '#4e4c2c', '#6a6640', '#8a865c'],   // flooded sump: oily brown water
      dark: ['#100c0a', '#1a1410', '#241c16'],
    },
    ambient: '#d8cfc4', bg: '#0e0a08', fogCol: '#2a2018', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: () => 2, low: () => .45, pit: () => -.2, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'conc'; o.s = .5 + .12 * vn(x * 2.3, y * 2.3) + (o.hp > .93 ? .15 : o.hp < .05 ? -.15 : 0); Pat.cracks(x, y, o, .3); break;
        case 'path': rug(x, y, c, o, hash(Math.floor(x / 4), Math.floor(y / 4)) < .5 ? 'rugA' : 'rugB', 'panel', (x, y) => { const r = Math.hypot(fr(x / 2) - .5, fr(y / 2) - .5); return fr(r * 6) < .5 ? .15 : -.05; }); break;
        case 'wall': if (c.dist <= 1) { o.m = 'panel'; o.s = .45; } else { o.m = 'dark'; o.s = .5; } break;
        case 'low': Pat.planks(x, y, o, 'panel'); o.s += .1; break;
        case 'rock': o.m = 'conc'; o.s = .7; break;
        case 'pit': Pat.water(x, y, o, 'sump'); if (vn(x * 2.6, y * 2.6 + 4) > .76) { o.m = 'rugA'; o.s = .25 + .2 * vn(x * 8, y * 8); } break;   // flooded sump, a sodden rug end floating in it
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { Pat.planks(u, z * 2, o, 'panel'); return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'conc', .3, { base: .2 }); if (z > .2 && vn(u * 4, z * 2) > .72) o.s -= .12; return; }   // lally column, water-stained
      if (kind === 'pit') { o.m = 'conc'; o.s = .3 + .1 * vn(u * 3, z * 6) + (z > -.06 ? .2 : 0); return; }
      if (z < 1) { o.m = 'panel'; o.s = .45 + .25 * hash(Math.floor(u * 3), 2) + (fr(u * 3) < .08 ? -.2 : 0); if (z > .92) { o.m = 'panel'; o.s = .8; } return; }   // wainscot
      iwall(u, z, o, 'drywall', 'panel', { win: { step: 4, z: 1.6, r: .7, h: .22, m: 'sky', frame: 'drywall' } });   // the high window wells
    },
    beams: Object.assign({}, SUN, { chance: .6 }),
    campfire: 'prop_tv', tent: 'prop_couch',   // the camp's fire + tents: the telly and the couches
    props: [
      { spr: 'prop_boilertank', on: 'floor', near: 'wall', density: .004, r: .6 },
      { spr: 'prop_washer', on: 'floor', near: 'wall', density: .006, r: .45 },
      { spr: 'prop_lamp', on: 'floor', near: 'wall', density: .012, r: .2, light: ['#ffd8a0', 30, .35] },
      { spr: 'prop_crate', on: 'floor', near: 'wall', density: .015, r: .4 },
    ],
    weather: { kind: 'mote', cols: ['#fff0c8', '#e0c8a0'], rate: 3 },
    mini: { floor: '#6e6862', path: '#9c5430', wall: '#52341e', pit: '#1a1410' },
  });

  // ======================================================================================== THE HIDEOUT
  // shady alleys between brick tenements: tall walls, fire escapes, wet asphalt, dumpsters, a sodium lamp at every corner. Building
  // interiors (mapdef 'path' areas) are scuffed hardwood. The one B-side place that stays dim at noon.
  LW.Themes.reg('hideout', { portal: '#ffb060',
    ramps: {
      asph: ['#14141a', '#1e1e26', '#2a2a32', '#383840', '#48484e', '#5a5a60', '#706e72'],
      wet: ['#101822', '#18242e', '#22323e', '#30444e', '#46606a', '#6a8494'],
      brick: ['#200c0a', '#341612', '#4c221a', '#662e22', '#7e3c2a', '#984c34', '#b06040'],
      wood: ['#1c120c', '#2c1c12', '#40281a', '#563622', '#6c462c', '#845838'],
      iron: ['#0c0e12', '#161a20', '#222830', '#323a44', '#46505c'],
      win: ['#1a2030', '#2a3448', '#3e4c66', '#5a6c88', '#8aa0b8', '#d8e4f0'],
      lit: ['#5a3008', '#8a5010', '#c07c20', '#f0b040', '#ffe090'],
      dark: ['#06060a', '#0c0c10', '#121218'],
    },
    emissive: ['lit'],
    ambient: '#9a96a8', bg: '#08080c', fogCol: '#1a1a24', blend: .5, frontScale: .5, smooth: {},
    hgt: { wall: (x, y, c) => 3 + (c.h > .5 ? .6 : 0), void: () => 3, low: () => .5, pit: () => -.35, rock: (x, y, c) => Pat.pillar(x, y, c, .34, .9, 0) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'asph'; o.s = .4 + .12 * vn(x * 3, y * 3) + (o.hp - .5) * .1; Pat.cracks(x, y, o, .6); if (vn(x * .6 + 9, y * .6) > .66) { o.m = 'wet'; o.s = .35 + .2 * vn(x * 4, y * 4) + (o.hp > .97 ? .4 : 0); } break;   // puddles
        case 'path': Pat.planks(x, y, o, 'wood'); break;   // inside the buildings
        case 'wall': if (c.dist <= 1) { o.m = 'iron'; o.s = .45; } else { o.m = 'brick'; o.s = .35 + .1 * hash(Math.floor(x / 3), Math.floor(y / 3)); } break;   // roofs
        case 'low': o.m = 'iron'; o.s = .55 + .1 * vn(x * 4, y * 4); break;   // dumpsters / crates
        case 'rock': o.m = 'iron'; o.s = .6; break;
        case 'pit': Pat.water(x, y, o, 'wet'); break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'iron'; o.s = .4 + (fr(u * 1.5) < .1 ? .2 : 0); if (z > o.hh - .08) o.s = .7; return; }
      if (kind === 'rock') { o.m = 'iron'; o.s = .35 + .3 * -LW.Pat.lat(c, o) * 2; return; }
      Pat.brick(u, z, o, 'brick');
      // windows: some lit (the black market keeps the blinds down), fire-escape landings on every floor
      const col = Math.floor(u / 1.6), row = Math.floor((z - .6) / 1.1), du = fr(u / 1.6), dz = fr((z - .6) / 1.1);
      if (z > .6 && row >= 0 && du > .25 && du < .75 && dz > .2 && dz < .8) { const on = hash(col, row + 9) > .72; o.m = on ? 'lit' : 'win'; o.s = on ? .55 + .2 * dz : .25 + .35 * (fr((u + z) * 1.2) < .25 ? 1 : 0); o.raw = on ? 1 : 0; }
      if (o.f === 1 && z > 1.2 && fr((z - .6) / 1.1) < .06 && hash(Math.floor(u / 4), 3) > .4) { o.m = 'iron'; o.s = .5; }   // fire-escape slats
      if (z > o.hh - .15) { o.m = 'iron'; o.s = .6; }
    },
    lights: { pit: ['#5a7090', 20, .15, .05] },
    props: [
      { spr: 'prop_streetlamp', on: 'floor', near: 'wall', density: .014, light: ['#ffb050', 54, .7] },
      { spr: 'prop_dumpster', on: 'floor', near: 'wall', density: .012, r: .55 },
      { spr: 'prop_trashcan', on: 'floor', near: 'wall', density: .02, r: .25 },
      { spr: 'prop_crate', on: 'floor', near: 'wall', density: .015, r: .4 },
      { spr: 'prop_bloodcooler', on: 'path', near: 'wall', density: .02, r: .4 },
    ],
    weather: { kind: 'mote', cols: ['#a0a0b0', '#707080'], rate: 2 },
    mini: { floor: '#383840', path: '#563622', wall: '#4c221a', pit: '#22323e' },
  });

  // ======================================================================================== GOLDEN LOTUS RESTAURANT
  // red lacquer and gold: a dining hall of round tables with white cloths, lattice screens, red lanterns; white-tiled kitchens
  LW.Themes.reg('restaurant', { portal: '#ff5040',
    ramps: {
      red: ['#2a0608', '#460c10', '#661418', '#881e20', '#aa2c28', '#cc4434', '#e86448'],
      gold: ['#3a2408', '#5e3c0e', '#8a5c18', '#b88228', '#e0ac40', '#f8d470', '#fff0b0'],
      jade: ['#062018', '#0c3426', '#145038', '#206c4a', '#34905e', '#58b07a'],
      cloth: ['#7a7470', '#9a948e', '#b8b2aa', '#d4cec4', '#ece6dc', '#fbf8f0'],
      tile: ['#6a6a6e', '#8a8a8e', '#a8a8ac', '#c4c4c6', '#dcdcde', '#f0f0f2'],
      lacq: ['#140406', '#22080a', '#320c0e', '#461214'],
      dark: ['#0c0404', '#160808', '#200c0c'],
    },
    emissive: ['gold'],
    ambient: '#e0d0c4', bg: '#0c0404', fogCol: '#2a0c0c', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.1, low: () => .5, pit: () => -.25, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.1, .22) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': rug(x, y, c, o, 'red', 'gold', (x, y) => { const a = fr(x / 2) - .5, b = fr(y / 2) - .5, d = Math.abs(a) + Math.abs(b); return d < .14 ? .3 : (fr((a + b) * 4) < .15 ? -.12 : 0); }); break;   // lotus-medallion carpet
        case 'path': lino(x, y, o, 'tile', null, .5); break;   // kitchens: white tiles
        case 'wall': if (c.dist <= 1) { o.m = 'gold'; o.s = .45; } else { o.m = 'lacq'; o.s = .6; } break;
        case 'low': { const fx = x - c.ix - .5, fy = y - c.iy - .5, d = Math.hypot(fx, fy); o.m = 'cloth'; o.s = .7 + .2 * -(fx + fy) - (d > .42 ? .25 : 0); if (d < .12) { o.m = 'jade'; o.s = .6; } break; }   // round tables, a jade lazy susan
        case 'rock': o.m = 'red'; o.s = .75; break;
        case 'pit': o.m = 'jade'; o.s = .3 + .2 * vn(x * 3, y * 3); break;   // koi pond
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'cloth'; o.s = .55 + (fr(u * 3) < .5 ? .08 : 0); return; }
      if (kind === 'rock') { o.m = 'red'; o.s = .4 + .35 * -LW.Pat.lat(c, o) * 2; if (fr(z * 1.4) < .1) { o.m = 'gold'; o.s = .8; } o.raw = 1; return; }   // gold-banded columns
      o.m = 'red'; o.s = .5 + .06 * vn(u * 2, z * 2);
      // lattice screens (window panels of gold fretwork over jade) between lacquer posts
      const pu = fr(u / 2.2), lat = pu > .12 && pu < .88 && z > .5 && z < o.hh - .35;
      if (lat) { const a = fr(u * 3), b = fr(z * 3); o.m = (a < .14 || b < .14 || Math.abs(a - b) < .08) ? 'gold' : 'jade'; o.s = o.m === 'gold' ? .6 : .35; }
      if (z < .2) { o.m = 'lacq'; o.s = .5; } if (z > o.hh - .2) { o.m = 'gold'; o.s = .7; }
    },
    props: [
      { spr: 'prop_redlantern', on: 'floor', density: .012, r: 0, light: ['#ff6040', 40, .5] },
      { spr: 'prop_redlantern', on: 'path', density: .006, r: 0, light: ['#ff6040', 40, .5] },
      { spr: 'prop_vase', on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_wok', on: 'path', near: 'wall', density: .03, r: .4, light: ['#ff9040', 26, .4] },
      { spr: 'prop_fortunecat', on: 'floor', near: 'wall', density: .004, r: .3 },
    ],
    weather: { kind: 'mote', cols: ['#ffe0a0', '#f0b060'], rate: 3 },
    mini: { floor: '#881e20', path: '#c4c4c6', wall: '#b88228', pit: '#206c4a' },
  });

  // ======================================================================================== DELIRIUM BREWERY
  // a FOGGY, GREY brewhouse (steam everywhere, soot-grey brick, overcast light): tarnished copper kettles and fermenting tanks (rock), open vats of amber beer (pit), steel catwalks (path) up on
  // the terraces, casks stacked in rows (low). Sun through the tall arched windows. Pink elephants on every label.
  LW.Themes.reg('brewery', { portal: '#f080b8',
    ramps: {
      brick: ['#16181c', '#22252a', '#30333a', '#40444a', '#52565c', '#666a70', '#7c8086'],   // soot-grey brick
      conc: ['#2a2c30', '#3a3c40', '#4c4e52', '#606266', '#76787c', '#8c8e92'],
      copper: ['#1e1a18', '#2e2824', '#44382e', '#5c4a3a', '#76604a', '#8e785e', '#a8927a'],   // tarnished, greyed copper
      steel: ['#16191e', '#22262c', '#30353c', '#42484f', '#565c64', '#6c727a'],
      beer: ['#3a2206', '#5c380c', '#7e5014', '#a06c20', '#c08a34', '#d8aa58', '#ece0b8'],
      oak: ['#1c1814', '#2a241e', '#3a3228', '#4a4032', '#5c503e', '#6e604a'],
      pink: ['#5a1a38', '#8a2a58', '#c04480', '#f080b8', '#ffc0e0'],
      sky: ['#6a6e74', '#80848a', '#969aa0', '#acb0b4', '#c4c6ca'],   // overcast through the windows
      dark: ['#0a0a0c', '#121214', '#1a1a1e'],
    },
    emissive: ['pink'],
    ambient: '#a4a8ae', bg: '#0c0d10', fogCol: '#8a8e94', blend: 0, frontScale: .35, smooth: {},
    fog: { col: '#b4b8bc', alpha: .4, base: .1, scale: 1, drift: [5, 1.5] },
    cliff: (u, z, c, o) => { Pat.brick(u, z, o, 'brick'); if (z > o.hh - .12) { o.m = 'steel'; o.s = .65; } },
    hgt: { wall: () => 2.6, void: () => 2.6, low: () => .55, pit: () => -.4, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.hypot(u, v); return d < .44 ? 1.5 + Math.sqrt(Math.max(0, .44 * .44 - d * d)) * 1.6 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'conc'; o.s = .5 + .1 * vn(x * 2, y * 2) + (o.hp - .5) * .06; if (fr(x / 4) < .03 || fr(y / 4) < .03) o.s -= .12; break;   // poured floor with expansion joints
        case 'path': { o.m = 'steel'; const a = fr(x * 4), b = fr(y * 4); o.s = (a < .25 || b < .25) ? .55 : .25; break; }   // grating
        case 'wall': if (c.dist <= 1) { o.m = 'steel'; o.s = .5; } else { o.m = 'brick'; o.s = .3; } break;
        case 'low': { const fx = x - c.ix - .5, fy = y - c.iy - .5; o.m = 'oak'; o.s = .45 + .3 * (1 - Math.hypot(fx, fy) * 1.6); if (Math.hypot(fx, fy) < .1) { o.m = 'oak'; o.s = .2; } break; }   // cask ends
        case 'rock': { o.m = 'copper'; o.s = .35 + .6 * Pat.slope(x, y); break; }   // kettle domes
        case 'pit': Pat.water(x * 1.4, y * 1.4, o, 'beer'); o.s = .45 + o.s * .5; if (vn(x * 5, y * 5) > .7) { o.m = 'beer'; o.s = .95; } break;   // foamy beer
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'oak'; o.s = .45 + .2 * (fr(u * 2) < .1 ? -1 : 0); if (fr(z * 2.4) < .14) { o.m = 'steel'; o.s = .5; } return; }   // barrel hoops
      if (kind === 'rock') { o.m = 'copper'; o.s = .35 + .45 * -LW.Pat.lat(c, o) * 2; if (z < 1.5 && z > .1 && fr(z * 1.5) < .1) { o.m = 'steel'; o.s = .4; } o.raw = 1; return; }
      if (kind === 'pit') { o.m = 'steel'; o.s = .4; return; }
      Pat.brick(u, z, o, 'brick');
      if (o.f === 1 && o.hh > 2) { const du = fr(u / 3) - .5, dz = z - 1.5; if (Math.abs(du) < .2 && dz > -.7 && (dz < .5 || Math.hypot(du / .2, (dz - .5) / .2) < 1)) { o.m = 'sky'; o.s = .5 + (Math.abs(du) < .02 || fr(z * 3) < .06 ? -.3 : .2); o.raw = 1; } }   // tall arched windows
      if (o.f === 1 && z > .7 && z < 1.1 && hash(Math.floor(u / 5), 7) > .6 && fr(u / 5) > .3 && fr(u / 5) < .7) { o.m = 'pink'; o.s = .5 + .3 * (fr(u * 2) < .5 ? 1 : 0); }   // elephant posters
    },
    lights: { pit: ['#c08a34', 18, .18, .04] },
    props: [
      { spr: 'prop_cask', on: 'floor', near: 'wall', density: .03, r: .4 },
      { spr: 'prop_hops', on: 'floor', near: 'wall', density: .02, r: .35 },
      { spr: 'prop_pipes', on: 'floor', near: 'wall', density: .01, r: .3 },
      { spr: 'prop_valve', on: 'path', density: .01, r: .2 },
    ],
    weather: { kind: 'ash', cols: ['#c8ccd0', '#9a9ea4'], rate: 5 },
    mini: { floor: '#606266', path: '#525c68', wall: '#783224', pit: '#d07c14' },
  });

  // ======================================================================================== SPIN CYCLE LAUNDROMAT
  // checkerboard lino, mint walls with big street windows, rows of front-loaders (low) and stacked dryers (rock). "Inside the
  // machines" (the mapdef's drum rooms: path) the floor is the perforated steel of a drum, and the pits are soapy water.
  LW.Themes.reg('laundromat', { portal: '#80d8ff',
    ramps: {
      lino: ['#3a3a40', '#56565e', '#74747c', '#94949a', '#b4b4b8', '#d2d2d4', '#eeeef0'],
      checkB: ['#14161c', '#1e2128', '#2a2e36', '#383c46'],
      mint: ['#2a4a44', '#3c6058', '#52786e', '#6c9488', '#88b0a2', '#a6ccbe', '#c6e6d8'],
      enamel: ['#7a8086', '#989ea4', '#b4bac0', '#ced4d8', '#e4e8ec', '#f6f8fa'],
      drum: ['#2e343c', '#444c56', '#5c6672', '#76828e', '#929ea8', '#b2bcc4', '#d0d8de'],
      suds: ['#5a8ab0', '#7aa8cc', '#9cc4e0', '#c0dcf0', '#e0f0fa', '#ffffff'],
      glass: ['#1c3448', '#2c4c66', '#44688a', '#6a90b0', '#a0c4dc', '#e4f4ff'],
      dark: ['#0a0c10', '#12161a', '#1a2026'],
    },
    ambient: '#dce4e4', bg: '#0a0c10', fogCol: '#1a2a2a', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: () => 2, low: () => .7, pit: () => -.25, rock: (x, y, c) => { const u = Math.abs(x - c.ix - .5), v = Math.abs(y - c.iy - .5); return u < .42 && v < .42 ? 1.5 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { const ix = Math.floor(x * 1.5), iy = Math.floor(y * 1.5); if ((ix + iy) & 1) { o.m = 'checkB'; o.s = .55 + (o.hp - .5) * .05; } else { o.m = 'lino'; o.s = .72 + (o.hp - .5) * .05; } break; }
        case 'path': { o.m = 'drum'; o.s = .55 + .25 * -((x - c.ix - .5) + (y - c.iy - .5)); const a = fr(x * 3) - .5, b = fr(y * 3) - .5; if (a * a + b * b < .03) o.s = .15; break; }   // perforated drum steel
        case 'wall': if (c.dist <= 1) { o.m = 'enamel'; o.s = .6; } else { o.m = 'mint'; o.s = .35; } break;
        case 'low': { o.m = 'enamel'; o.s = .75; const fx = x - c.ix, fy = y - c.iy; if (fx < .08 || fy < .08) o.s = .9; if (fx > .7 && fy < .3) { o.m = 'drum'; o.s = .5; } break; }   // washer tops + coin slot
        case 'rock': o.m = 'enamel'; o.s = .85; break;
        case 'pit': Pat.water(x, y, o, 'suds'); o.s = .45 + o.s * .6; if (vn(x * 6, y * 6) > .62) { o.s = .95; } break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low' || kind === 'rock') { o.m = 'enamel'; o.s = .55 + .25 * -LW.Pat.lat(c, o) * 2; const lu = fr(u) - .5, lz = (kind === 'rock' ? fr(z / .75) * .75 - .38 : z - .38); const d = Math.hypot(lu, lz);
        if (d < .28) { o.m = d < .2 ? 'glass' : 'drum'; o.s = d < .2 ? .45 + .3 * (lu + lz < -.1 ? 1 : 0) : .55; } return; }   // the round doors
      if (kind === 'pit') { o.m = 'drum'; o.s = .4; return; }
      iwall(u, z, o, 'mint', 'enamel', { panel: 2.5, win: { step: 3.2, z: 1.15, r: 1.3, h: .6, m: 'glass', frame: 'enamel' } });   // big storefront windows
      if (o.f === 1 && z > 1.75 && z < 1.85) { o.m = 'enamel'; o.s = .85; }
    },
    beams: Object.assign({}, SUN, { chance: .9 }),
    props: [
      { spr: 'prop_laundrycart', on: 'floor', density: .012, r: .35 },
      { spr: 'prop_detergent', on: 'floor', near: 'wall', density: .02, r: .25 },
      { spr: 'prop_bench', on: 'floor', near: 'wall', density: .008, r: .4 },
      { spr: 'prop_sockpile', on: 'path', density: .03, r: .3 },
    ],
    weather: { kind: 'mote', cols: ['#ffffff', '#c0e0f0'], rate: 4 },
    sparkle: { ramp: 'suds', col: '#ffffff', density: .008 },
    mini: { floor: '#94949a', path: '#76828e', wall: '#52786e', pit: '#9cc4e0' },
  });

  // ======================================================================================== PUBLIC WASHROOM
  // enormous, as public washrooms are: white hex tile, sky-blue wall tile in a grid, rows of stall partitions (low), sinks along
  // the walls, frosted windows high up. Puddles. Fluorescent hum.
  LW.Themes.reg('washroom', { portal: '#a0e8ff',
    ramps: {
      hex: ['#6a7074', '#868c90', '#a2a8ac', '#bcc2c4', '#d4d8da', '#eaeef0', '#ffffff'],
      blue: ['#2a4a62', '#3a6280', '#4e7c9c', '#6898b8', '#88b4d0', '#acd0e6', '#d4ecf8'],
      stall: ['#3a4a56', '#4e6070', '#64788a', '#7c92a4', '#98aebe'],
      chrome: ['#3c4248', '#5c646c', '#848c94', '#b0b8c0', '#e0e8ee', '#ffffff'],
      frost: ['#8ab0c8', '#a8c8dc', '#c8e0ee', '#e6f4fc', '#ffffff'],
      puddle: ['#6890a8', '#88acc4', '#a8c8dc', '#d0e6f2'],
      dark: ['#0c1014', '#141a20', '#1c242c'],
    },
    ambient: '#e8eef0', bg: '#0c1014', fogCol: '#1c2a34', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: () => 2, low: () => 1.1, pit: () => -.1, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2, .15) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': { // hexagonal mosaic, a blue stripe on the path
          const X = x * 2.6, Y = y * 2.6 * 1.155, r = Math.floor(Y), off = (r & 1) * .5, q = Math.floor(X + off), fx = X + off - q - .5, fy = Y - r - .5;
          o.m = kind === 'path' && hash(q, r) < .6 ? 'blue' : 'hex'; o.s = .7 + .1 * hash(q, r) + (o.hp - .5) * .04; if (Math.abs(fx) > .42 || Math.abs(fy) > .4) o.s -= .2;
          if (kind === 'floor' && vn(x * .5 + 3, y * .5 + 8) > .74) { o.m = 'puddle'; o.s = .5 + .3 * (o.hp > .95 ? 1 : 0); } break; }
        case 'wall': if (c.dist <= 1) { o.m = 'chrome'; o.s = .5; } else { o.m = 'blue'; o.s = .3; } break;
        case 'low': o.m = 'stall'; o.s = .75; break;
        case 'rock': o.m = 'blue'; o.s = .8; break;
        case 'pit': Pat.water(x, y, o, 'puddle'); { const fx = fr(x), fy = fr(y); if (Math.abs(fx - .5) < .16 && Math.abs(fy - .5) < .16) { o.m = 'chrome'; o.s = (fr(x * 12) < .4) ? .3 : .7; } } break;   // overflow pools, a drain grate in each
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'stall'; o.s = .5 + .1 * vn(u * 3, z * 3); if (z < .12) { o.m = 'chrome'; o.s = .6; } if (z > o.hh - .06) { o.m = 'chrome'; o.s = .85; } if (fr(u) < .06) { o.m = 'chrome'; o.s = .7; } return; }   // stall doors with gaps
      if (kind === 'rock') { Pat.column(u, z, c, o, 'blue', .3, { base: .15, baseM: 'chrome', cap: .1, capM: 'hex' }); if (z > .15 && z < o.hh - .1 && fr(z * 4) < .08) o.s -= .15; return; }   // tiled column
      if (kind === 'pit') { o.m = 'hex'; o.s = .55 + .1 * hash(Math.floor(u * 4), Math.floor(z * 8)) - (fr(u * 4) < .1 ? .2 : 0); return; }
      o.m = 'blue'; const a = fr(u * 4), b = fr(z * 4); o.s = .6 + .1 * hash(Math.floor(u * 4), Math.floor(z * 4)) - (a < .08 || b < .08 ? .2 : 0);   // wall tile grid
      if (z > 1.1 && z < 1.4) { o.m = 'hex'; o.s = .85 - (b < .1 ? .1 : 0); }   // a white band
      if (o.f === 1 && o.hh > 1.6 && z > 1.55 && z < 1.85 && fr(u / 3) > .25 && fr(u / 3) < .75) { o.m = 'frost'; o.s = .6 + .2 * vn(u * 6, z * 6); o.raw = 1; }   // frosted windows
      if (z < .15) { o.m = 'chrome'; o.s = .4; }
    },
    beams: Object.assign({}, SUN, { chance: .5, alpha: .12 }),
    props: [
      { spr: 'prop_sink', on: 'floor', near: 'wall', density: .03, r: .35 },
      { spr: 'prop_toilet', on: 'floor', near: 'low', density: .02, r: .3 },
      { spr: 'prop_wetfloor', on: 'floor', density: .006, r: .25 },
      { spr: 'prop_trashcan', on: 'floor', near: 'wall', density: .008, r: .25 },
    ],
    sparkle: { ramp: 'puddle', col: '#ffffff', density: .01 },
    weather: { kind: 'mote', cols: ['#ffffff', '#d0e8f0'], rate: 2 },
    mini: { floor: '#bcc2c4', path: '#6898b8', wall: '#3a6280', pit: '#88acc4' },
  });

  // ======================================================================================== CAFETERIA
  // the hospital food court: beige vinyl tile, long tables with orange plastic chairs (low), the serving line, potted ficus, big
  // windows onto the parking lot. Paths are the red queue lines on the floor.
  LW.Themes.reg('cafeteria', { portal: '#ffd060',
    ramps: {
      vinyl: ['#5a5244', '#766c5a', '#928670', '#ada088', '#c6baa2', '#ddd2bc', '#f0e8d4'],
      queue: ['#5a1410', '#801c16', '#a82820', '#cc3a2c', '#e8584a'],
      table: ['#4a4038', '#625850', '#7c726a', '#968c84', '#b0a8a0', '#cac4bc'],
      orange: ['#5a2408', '#82360c', '#aa4c14', '#d0681e', '#f08a30', '#ffb060'],
      wall: ['#6a6450', '#868068', '#a29c82', '#bcb69c', '#d4ceb4', '#e8e4cc'],
      steel: ['#3c4248', '#58606a', '#7a848e', '#a0aab2', '#c8d0d6', '#eef2f4'],
      sky: ['#6aa0d0', '#8cbce4', '#b0d4f0', '#d4e8f8', '#f2faff'],
      dark: ['#0e0c0a', '#181410', '#221e18'],
    },
    ambient: '#ece4d4', bg: '#0e0c0a', fogCol: '#2a2418', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: () => 2, low: () => .5, pit: () => -.2, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': lino(x, y, o, 'vinyl', null, 1); if (hash(Math.floor(x), Math.floor(y) + 3) > .9) o.s -= .12; break;
        case 'path': lino(x, y, o, 'vinyl', null, 1); if (Math.abs(fr(Pat.track(x, y, c).ac) - .5) < .12) { o.m = 'queue'; o.s = .7; } break;
        case 'wall': if (c.dist <= 1) { o.m = 'steel'; o.s = .5; } else { o.m = 'wall'; o.s = .3; } break;
        case 'low': { o.m = 'table'; o.s = .7 + (o.hp - .5) * .04; const fx = x - c.ix, fy = y - c.iy; if (hash(c.ix, c.iy) > .55 && Math.abs(fx - .5) < .2 && Math.abs(fy - .5) < .14) { o.m = 'orange'; o.s = .7; } break; }   // trays
        case 'rock': o.m = 'steel'; o.s = .7; break;
        case 'pit': Pat.water(x, y, o, 'steel'); o.s *= .8; if (vn(x * 4, y * 4) > .7) { o.m = 'vinyl'; o.s = .85 + .1 * vn(x * 12, y * 12); } break;   // the dish pit: grey dishwater, suds
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = fr(u * 1.6) < .5 ? 'orange' : 'table'; o.s = .5; if (z > o.hh - .06) { o.m = 'table'; o.s = .8; } return; }   // chairs tucked under
      if (kind === 'rock') { Pat.column(u, z, c, o, 'wall', .3, { base: .2, baseM: 'steel', cap: .08, capM: 'steel' }); return; }
      if (kind === 'pit') { o.m = 'steel'; o.s = .45 + (fr(u * 2) < .06 ? -.2 : 0) + .1 * vn(u * 5, z * 5); return; }   // stainless sink walls
      iwall(u, z, o, 'wall', 'steel', { panel: 3, win: { step: 3.5, z: 1.15, r: 1.4, h: .55, m: 'sky', frame: 'steel' } });
    },
    beams: SUN,
    props: [
      { spr: 'prop_cafchair', on: 'floor', density: .03, r: .2 },
      { spr: 'prop_officeplant', on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_tray', on: 'floor', density: .01, r: 0 },
      { spr: 'prop_trashcan', on: 'floor', near: 'wall', density: .01, r: .25 },
    ],
    weather: { kind: 'mote', cols: ['#fff8e0', '#f0e0b0'], rate: 2 },
    mini: { floor: '#ada088', path: '#cc3a2c', wall: '#a29c82', pit: '#58606a' },
  });

  // ======================================================================================== ST. CLEMENT HOSPITAL
  // mint-green corridors with coloured wayfinding stripes (path), white walls with handrails, wards of beds (low), nurses'
  // stations, sun through the ward windows. The blood bank at the end: cold steel and red.
  LW.Themes.reg('hospital', { portal: '#ff3848',
    ramps: {
      mint: ['#3a5048', '#4e6a60', '#648678', '#7ca292', '#98bcac', '#b6d6c8', '#d6eee2'],
      white: ['#6a7074', '#868c90', '#a4aaae', '#c0c6c8', '#d8dcde', '#eceff0', '#ffffff'],
      stripeB: ['#10305a', '#1a4880', '#2a64a8', '#4688cc', '#70acec'],
      stripeR: ['#5a0c10', '#801418', '#a82024', '#cc3036', '#ec5058'],
      rail: ['#4a3420', '#6a4c30', '#8a6640', '#aa8456'],
      steel: ['#2e343a', '#464e56', '#626c76', '#828e98', '#a6b2bc', '#ccd6de'],
      blood: ['#3a0408', '#5a080e', '#801016', '#a81c22', '#d03030'],
      sky: ['#6aa0d0', '#8cbce4', '#b0d4f0', '#d4e8f8', '#f2faff'],
      dark: ['#0a0e0c', '#101614', '#18201c'],
    },
    emissive: ['blood'],
    ambient: '#e4ece8', bg: '#0a0e0c', fogCol: '#1a2a24', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: () => 2, low: () => .55, pit: () => -.2, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': lino(x, y, o, 'mint', null, 1); o.s += (vn(x * 4, y * 4) - .5) * .06; break;
        case 'path': { lino(x, y, o, 'mint', null, 1); const ac = Pat.track(x, y, c).ac, f = fr(ac); if (Math.abs(f - .35) < .08) { o.m = 'stripeB'; o.s = .65; } else if (Math.abs(f - .62) < .08) { o.m = 'stripeR'; o.s = .65; } break; }   // follow the red line
        case 'wall': if (c.dist <= 1) { o.m = 'white'; o.s = .55; } else { o.m = 'mint'; o.s = .3; } break;
        case 'low': { o.m = 'white'; o.s = .8 + (o.hp - .5) * .04; const fy = y - c.iy; if (fy < .25) { o.m = 'white'; o.s = .95; } else if (fy > .45) { o.m = 'stripeB'; o.s = .45; } break; }   // beds: pillow + blue blanket
        case 'rock': o.m = 'steel'; o.s = .7; break;
        case 'pit': o.m = 'blood'; o.s = .35 + .2 * vn(x * 3, y * 3); break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'steel'; o.s = .45 + (fr(u * 2) < .1 ? .2 : 0); if (z > o.hh - .1) { o.m = 'white'; o.s = .8; } return; }
      if (kind === 'rock') { o.m = 'steel'; o.s = .45 + .3 * -LW.Pat.lat(c, o) * 2; o.raw = 1; return; }
      iwall(u, z, o, 'white', 'mint', { panel: 2.6, win: { step: 3.2, z: 1.25, r: .9, h: .45, m: 'sky', frame: 'white' } });
      if (z > .72 && z < .8) { o.m = 'rail'; o.s = .7; }   // handrail
      if (z < .5 && z > .18) { o.m = 'mint'; o.s = .55; }   // mint wainscot
    },
    beams: SUN,
    lights: { pit: ['#ff2030', 22, .3, .06] },
    props: [
      { spr: 'prop_ivstand', on: 'floor', near: 'low', density: .02, r: .15 },
      { spr: 'prop_wheelchair', on: 'floor', near: 'wall', density: .01, r: .3 },
      { spr: 'prop_gurney', on: 'path', near: 'wall', density: .008, r: .45 },
      { spr: 'prop_bloodcooler', on: 'floor', near: 'wall', density: .008, r: .4 },
      { spr: 'prop_officeplant', on: 'floor', near: 'wall', density: .006, r: .3 },
    ],
    weather: { kind: 'mote', cols: ['#ffffff', '#d8f0e8'], rate: 2 },
    mini: { floor: '#7ca292', path: '#4688cc', wall: '#c0c6c8', pit: '#801016' },
  });
})();
