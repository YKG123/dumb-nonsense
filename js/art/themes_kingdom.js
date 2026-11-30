// Lanternwitch — ACT 2 "The Dark Kingdom" themes: graveyard (Hollow Graveyard), ramparts (castle outer walls, red moon), throne (Crimson Throne).
// (gloamwood + halls live in themes_core.js.) Contract: see the doc comment at the top of js/world.js.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);

  // ======================================================================================== GRAVEYARD
  // Moonlit moss and turned earth, pale headstones, a cold bog. Blue-green and silver; the lantern is the only warm thing.
  LW.Themes.reg('graveyard', { portal: '#a0f0c8',
    ramps: {
      grass: ['#0c1a1c', '#12282a', '#1a3a34', '#28503e', '#3c6a48', '#5a8656', '#84a66c', '#b4c68c'],
      earth: ['#120e1a', '#1e1826', '#2e2434', '#433344', '#5a4654', '#756068', '#927e80'],
      stone: ['#16162a', '#24243e', '#383a58', '#525676', '#727896', '#969cb4', '#bcc2d0', '#e0e4e8'],
      bog: ['#060e18', '#0a1a26', '#0e2a36', '#16404a', '#226060', '#3a8a80', '#7cc8b8'],
      dark: ['#05060c', '#090b14', '#0e111c', '#141826']
    },
    ambient: '#5e7290', bg: '#04060c', fogCol: '#182838', blend: .9, frontScale: .35,
    hgt: {
      wall: (x, y, c) => Pat.mound(x, y, c, 1.5 + .4 * c.h, .45),          // overgrown earth banks
      low: (x, y, c) => { const fx = x - c.ix, fy = y - c.iy; return (fx > .12 && fx < .88 && fy > .22 && fy < .78) ? (fx > .2 && fx < .8 && fy > .3 && fy < .7 ? .5 : .4) : .06; },   // stone sarcophagus
      pit: () => -.35,
      rock: (x, y, c) => Pat.dome(x, y, c, .36, .7),                        // fresh burial mounds
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': {
          const n = vn(x * .8 + 4, y * .8 + 9);
          if (n > .62) { Pat.dirt(x, y, o, 'earth'); o.s *= .9; } else { Pat.grass(x, y, o, 'grass'); o.s *= .92; }
          break; }
        case 'path': Pat.cobble(x, y, o, 'stone', 'grass'); o.s *= .78; break;
        case 'low': if (o.z > .2) { o.m = 'stone'; o.s = (o.z > .45 ? .82 : .62) + (o.hp - .5) * .08; const fx = x - c.ix, fy = y - c.iy; if (o.z > .45 && (Math.abs(fy - .5) < .035 && fx > .3 && fx < .7 || Math.abs(fx - .4) < .03 && fy > .38 && fy < .62)) o.s = .4; if (vn(x * 4, y * 4) > .72) { o.m = 'grass'; o.s = .6; } } else Pat.dirt(x, y, o, 'earth'); break;
        case 'rock': if (o.z > .04) { Pat.dirt(x, y, o, 'earth'); o.s = (o.s + .15) * Pat.slope(x, y); if (vn(x * 5, y * 5) > .7) { o.m = 'grass'; } } else Pat.grass(x, y, o, 'grass'); break;
        case 'pit': Pat.water(x, y, o, 'bog'); o.s *= .9; break;
        case 'wall': Pat.grass(x * 1.4, y * 1.4, o, 'grass'); o.s = o.s * .7 * Pat.slope(x, y) - .05 * Math.max(0, c.dist - 1); if (vn(x * 1.1, y * 1.1) > .66) { o.m = 'earth'; } break;
        default: o.m = 'dark'; o.s = .15 + .3 * vn(x * 1.2, y * 1.2);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.rockface(u, z, o, 'earth'); o.s *= .7; if (z < -.2) { o.m = 'bog'; o.s = .3; } return; }
      if (kind === 'low') { o.m = 'stone'; o.s = .66 + (o.hp - .5) * .08; if (z > o.hh - .1) o.s = .85; else if (fr(u * 3) < .12) o.s *= .7; return; }
      Pat.rockface(u, z, o, 'earth'); o.s *= .85;
      if (z > o.hh - .16 - .1 * vn(u * 4, 3)) { o.m = 'grass'; o.s = .55; }           // turf lip
      else if (vn(u * 2.2, z * 6 + 4) > .74) { o.m = 'stone'; o.s = .5; }             // bones / roots in the bank
    },
    props: [
      { spr: ['prop_deadtree', 'prop_deadtree', 'prop_statue'], on: 'wall', density: .16, bake: true, front: false },
      { spr: ['prop_grave1', 'prop_grave2', 'prop_grave3'], on: 'wall', density: .3, bake: true },
      { spr: ['prop_grave1', 'prop_grave2', 'prop_grave1', 'prop_grave3'], on: 'floor', density: .035, r: .26 },
      { spr: 'prop_statue', on: 'floor', density: .004, r: .32 },
      { spr: 'prop_ironfence', on: 'floor', near: 'wall', density: .03, r: 0, bake: true },
      { spr: 'prop_bonepile', on: 'floor', density: .012, bake: true },
      { spr: 'prop_candles', on: 'floor', density: .006, r: 0, light: ['#ffb050', 30, .55] },
    ],
    lights: { pit: ['#5ad8c8', 34, .3, .12] },
    sparkle: { ramp: 'bog', col: '#a8f0e0', density: .01 },
    weather: { kind: 'mote', cols: ['#a8e0d8', '#d0e8f0', '#7fb0c0'], rate: 5 },
    mini: { floor: '#3c6a48', path: '#727896', wall: '#1a2a2c', pit: '#226060' }
  });

  // ======================================================================================== RAMPARTS
  // Castle outer walls and bridges under a red moon. Cold slate masonry rim-lit crimson; the chasm glows like a wound.
  LW.Themes.reg('ramparts', { portal: '#ff9a40',
    ramps: {
      stone: ['#170f20', '#261a30', '#3a2a42', '#544058', '#705a6e', '#927a86', '#b8a0a0', '#dcc8b8'],
      brick: ['#120a18', '#1e1224', '#2e1c32', '#422a40', '#5a3c50', '#765264', '#946e7a'],
      wood: ['#140c10', '#24161a', '#3a2424', '#553630', '#724c3c', '#90684c'],
      abyss: ['#040206', '#0a030a', '#16050e', '#2a0812', '#480c18', '#701420', '#a02428', '#d84a34'],
      dark: ['#050308', '#0a060e', '#100a16', '#18101e']
    },
    emissive: ['abyss'],
    ambient: '#8c6478', bg: '#070208', fogCol: '#30080e', blend: 0, frontScale: .3, smooth: {},   // stub towers show their brick sides
    hgt: {
      // battlements: merlons along the inner edge of the curtain wall
      wall: (x, y, c) => 1.5 + (c.dist <= 1 && ((Math.floor(x * 2) + Math.floor(y * 2)) & 1) ? .32 : 0),
      void: () => 1.5,
      low: (x, y) => .45 + .5 * hash(Math.floor(x * 2) + 5, Math.floor(y * 2) + 1),     // broken wall stubs: tall, jagged, wall-coloured so they read as blocking
      pit: () => -1,
      rock: (x, y, c) => Pat.pillar(x, y, c, .3, .75 + .5 * c.h, .2),                    // stub towers / statue plinths
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x, y, o, 'stone'); o.s *= .86; Pat.cracks(x, y, o, .7); break;
        case 'path': if (c.kind !== 'path') { Pat.flag(x, y, o, 'stone'); break; } Pat.planks(x, y, o, 'wood'); o.s += .12; break;
        case 'wall': if (c.dist <= 1) { Pat.tiles(x, y, o, 'brick', null, .5); o.s *= o.z > 1.6 ? 1.05 : .7; } else { o.m = 'dark'; o.s = .75 - .2 * c.dist + .2 * vn(x * 1.3, y * 1.3); } break;
        case 'low': Pat.tiles(x, y, o, 'brick', null, .5); o.s *= .8 + .25 * hash(Math.floor(x * 2) + 9, Math.floor(y * 2) + 3); Pat.cracks(x, y, o, .9); break;
        case 'rock': o.m = 'stone'; o.s = o.z > .4 ? .9 : .7; break;
        case 'pit': { const v = vn(x * .9 + 2, y * .9 + 6), w = vn(x * 2.6, y * 2.6); o.m = 'abyss'; o.s = .1 + .55 * Math.pow(v, 2) + .2 * w * v + (o.hp - .5) * .06; break; }   // red mist far below
        default: o.m = 'dark'; o.s = .12 + .25 * vn(x * 1.3, y * 1.3);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.brick(u, z + 2, o, 'brick'); o.s *= .9 + z * .55; if (z < -.72) { o.m = 'abyss'; o.s = .25 + (-.72 - z) * 1.6; o.raw = 1; } return; }
      if (kind === 'low') { Pat.brick(u, z, o, 'brick'); o.s *= 1.05; if (z > o.hh - .06) { o.m = 'stone'; o.s = .75; } return; }
      if (kind === 'rock') { Pat.brick(u * 2, z, o, 'stone'); if (z > o.hh - .12 || z < .2) o.s = .88; return; }
      Pat.brick(u, z, o, 'brick'); o.s *= 1.05;
      if (z < .18) { o.m = 'stone'; o.s *= .8; return; }
      if (o.hh > 1.2 && z > 1.36 && z < 1.5) { o.m = 'stone'; o.s = .82; return; }            // string course under the merlons
      if (o.hh < 1.2) return;
      const du = fr(u / 2 + .25) * 2 - 1, ad = Math.abs(du);
      if (ad < .09 && z > .55 && z < 1.15) { o.m = 'abyss'; o.s = .5 + .35 * (1 - (z - .55) / .6); o.raw = 1; }   // arrow slits lit from within
      else if (ad < .16 && z > .48 && z < 1.22) { o.m = 'stone'; o.s = .7; }
    },
    props: [
      { spr: 'prop_brazier', on: 'floor', near: 'wall', density: .035, r: .25, light: ['#ff8a40', 50, .65], fps: 5 },
      { spr: 'prop_banner_red', on: 'floor', near: 'wall', density: .03, r: .12 },
      { spr: 'prop_statue', on: 'floor', density: .006, r: .32 },
      { spr: 'prop_crate', on: 'floor', near: 'wall', density: .02, r: .28 },
      { spr: 'prop_bonepile', on: 'floor', density: .008, bake: true },
    ],
    lights: { pit: ['#e02830', 46, .3, .14] },
    weather: { kind: 'ember', cols: ['#ff5a40', '#c02830', '#ff9a60'], rate: 5 },
    mini: { floor: '#705a6e', path: '#724c3c', wall: '#2e1c32', pit: '#701420' }
  });

  // ======================================================================================== THRONE
  // The Crimson Throne: black-and-wine checker marble, a gold-edged blood carpet, tall glowing red windows.
  LW.Themes.reg('throne', { portal: '#d02040',
    ramps: {
      marble: ['#0e0a18', '#181226', '#261c38', '#382a4e', '#4e3e66', '#6a5a82', '#8c7ea0', '#b4a8c0'],
      wine: ['#12060e', '#200a16', '#341020', '#4c182c', '#682438', '#863648', '#a45060'],
      carpet: ['#2a0610', '#480a18', '#6c1020', '#941a2a', '#bc2a36', '#de4a48', '#f07a68'],
      gold: ['#3a2410', '#644218', '#94682a', '#c49440', '#e8c060', '#fce8a0'],
      brick: ['#0e0814', '#180e20', '#24162e', '#34203e', '#482e50', '#5e4064'],
      glass: ['#3a0612', '#6a0c1c', '#a01828', '#d83038', '#f86a50', '#ffb080', '#ffe8c0'],
      blood: ['#1a040a', '#300610', '#500a18', '#7a1020', '#a81c2a', '#d83a3c'],
      dark: ['#040308', '#08060e', '#0e0a16', '#140e1e']
    },
    emissive: ['glass'],
    ambient: '#5a4868', bg: '#040208', fogCol: '#1c040c', blend: 0, frontScale: .28, smooth: {},
    hgt: {
      wall: () => 2.2, void: () => 2.2,
      low: (x, y, c) => .3,                                                    // dais blocks / balustrade
      pit: () => -.3,
      rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.2, .26),
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.tiles(x, y, o, 'marble', 'wine', 1); o.s *= o.m === 'wine' ? .95 : .88; o.s += .1 * (vn(x * 2.3 + y, y * 2.3) - .5); Pat.cracks(x, y, o, .3); break;
        case 'path': {
          if (c.kind !== 'path') { Pat.tiles(x, y, o, 'marble', 'wine', 1); break; }
          const fx = x - c.ix, fy = y - c.iy, e = .11, s = c.same === undefined ? 15 : c.same;
          const near = k => (fx < k && !(s & 1)) || (fy < k && !(s & 2)) || (fx > 1 - k && !(s & 4)) || (fy > 1 - k && !(s & 8));
          if (near(e)) { o.m = 'gold'; o.s = .55 + .25 * hash(Math.floor(x * 8), Math.floor(y * 8)); }
          else { o.m = 'carpet'; const d = Math.abs(fr(x) - .5) + Math.abs(fr(y) - .5); o.s = (near(e * 2) ? .28 : .5) + (d < .1 ? .25 : Math.abs(d - .32) < .04 ? .16 : 0) + (o.hp - .5) * .1; }
          break; }
        case 'wall': if (c.dist <= 1) { Pat.tiles(x, y, o, 'brick', null, .5); o.s *= c.front ? .85 : .6; } else { o.m = 'dark'; o.s = .7 - .2 * c.dist + .2 * vn(x * 1.3, y * 1.3); } break;
        case 'low': { Pat.tiles(x, y, o, 'marble', null, .5); o.s += .12; const fx = fr(x * 2), fy = fr(y * 2); if (fx < .1 || fy < .1) { o.m = 'gold'; o.s = .6; } break; }
        case 'rock': o.m = o.z > .5 ? 'gold' : 'marble'; o.s = o.z > .5 ? .55 : .8; break;
        case 'pit': Pat.water(x * 1.3, y * 1.3, o, 'blood'); break;
        default: o.m = 'dark'; o.s = .1 + .2 * vn(x * 1.3, y * 1.3);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.brick(u, z + 2, o, 'marble'); o.s *= .7; if (z < -.14) { o.m = 'blood'; o.s = .4; } return; }
      if (kind === 'low') { o.m = 'marble'; o.s = .7 + (o.hp - .5) * .06; if (z > o.hh - .07) { o.m = 'gold'; o.s = .65; } return; }
      if (kind === 'rock') {
        if (z < .26) { o.m = 'marble'; o.s = .88; return; }
        const nx = o.x - c.ix - .5, ny = o.y - c.iy - .5, l = Math.hypot(nx, ny) || 1, d = (-.6 * nx + .5 * ny) / l;
        o.m = 'marble'; o.s = .52 + .4 * d; if (fr(Math.atan2(ny, nx) * 2.55) < .3) o.s *= .8;
        if (z > o.hh - .16 || z < .42) { o.m = 'gold'; o.s = .5 + .3 * d; } o.s += (o.hp - .5) * .06; o.raw = 1; return;
      }
      Pat.brick(u, z, o, 'brick');
      if (z > o.hh - .12) { o.m = 'gold'; o.s = .5; return; }
      if (z < .22) { o.m = 'marble'; o.s *= .8; return; }
      if (o.hh < 1.5) return;
      // tall lancet windows of blood-red glass on every face, with dark tracery; glow brightest at the top
      const du = fr(u / 2.5) * 2.5 - 1.25, ad = Math.abs(du), arch = 1.55 + Math.sqrt(Math.max(0, .1444 - ad * ad)) * 1.1;
      if (ad < .38 && z > .5 && z < arch) {
        o.raw = 1; o.m = 'glass'; o.s = .3 + .45 * (z - .5) + .14 * hash(Math.floor(du * 9), Math.floor(z * 7)) + (o.hp - .5) * .06;
        if (ad < .035 || fr(z * 2.4) < .09) { o.m = 'dark'; o.s = .5; }
      } else if (ad < .47 && z > .42 && z < arch + .1) { o.m = 'marble'; o.s = .62; }
    },
    props: [
      { spr: 'prop_brazier', on: 'floor', near: 'wall', density: .03, r: .25, light: ['#ff8a40', 54, .65], fps: 5 },
      { spr: 'prop_coffin', on: 'floor', near: 'wall', density: .025, r: .28 },
      { spr: 'prop_candles', on: 'floor', density: .012, r: 0, light: ['#ffb050', 30, .55] },
    ],
    lights: { pit: ['#e02830', 40, .35, .2] },
    sparkle: { ramp: 'blood', col: '#ff8a80', density: .01 },
    weather: { kind: 'ember', cols: ['#e03040', '#ff7050', '#901828'], rate: 4 },
    mini: { floor: '#4e3e66', path: '#941a2a', wall: '#24162e', pit: '#7a1020' }
  });
})();
