// ACT 6 "Frostfang" zone themes: frostpine, mirrorlake, monastery, glacier, summit.  (contract: top of js/world.js)
(function () {
  const LW = window.LW; if (!LW.Themes) return;
  const P = LW.Pat, vn = LW.vn, hash = LW.hash, fr = x => x - Math.floor(x);
  // shared ramps (dark -> light). Snow tops out below pure white: the last step is reserved for sparkle accents.
  const SNOW = ['#27325a', '#3d4f7c', '#5c739f', '#8298bd', '#a9bbd6', '#c8d5e6', '#e2e9f1', '#f6f8fa'];
  const ICE = ['#10284a', '#1c4470', '#2c6a9a', '#4a94c0', '#78bcdc', '#a8dcee', '#d8f4fc'];
  const SLATE = ['#141828', '#232a42', '#36405e', '#4e5a7c', '#6a7898', '#8c9ab6', '#b2bed2'];
  const PINE = ['#0c1a22', '#14303a', '#1e4a4c', '#2e6460', '#4a8478'];
  const BARK = ['#1a1420', '#2e2430', '#483840', '#6a5450', '#8c7464'];
  const CRIM = ['#2a0a1a', '#4c1026', '#741a34', '#9c2438', '#c03a40', '#e2584e'];
  const GOLD = ['#3a2a20', '#6a4c2c', '#8c6a3c', '#b89048', '#d8b860', '#f4e090'];
  const snowS = (x, y, o) => .52 + .2 * vn(x * .9, y * .9) + .07 * vn(x * 3.7, y * 3.7) + (o.hp > .965 ? .16 : 0);

  // ------------------------------------------------------------------ FROSTPINE PASS (and the waystation camp)
  LW.Themes.reg('frostpine', { portal: '#90e0ff',
    ramps: { snow: SNOW, ice: ICE, stone: SLATE, pine: PINE, road: ['#2a2a3c', '#40405a', '#5a5c78', '#7a8098', '#9aa2b8', '#b8c0d0'] },
    ambient: '#8494b8', bg: '#080c1a', fogCol: '#a8b8d8', blend: .9, frontScale: .35, smooth: { rock: true, wall: true, low: true },
    hgt: {
      wall: (x, y, c) => P.mound(x, y, c, 1.15 + Math.min(c.dist, 3) * .22, .55), low: (x, y, c) => P.mound(x, y, c, .42, .5),
      pit: () => -.22, rock: (x, y, c) => P.dome(x, y, c, .34, .7 + c.h * .5), void: (x, y, c) => P.mound(x, y, c, 1.7, .5)
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { P.ice(x, y, o, 'ice'); o.s = o.s * .8 + .1; return; }
      if (kind === 'path') { o.m = 'road'; o.s = .42 + .3 * vn(x * 2.1, y * 2.1) + (fr(y * 1.5 + vn(x * 1.2, y) * .8) < .12 ? -.12 : 0) + (o.hp - .5) * .08; if (vn(x * 1.1 + 9, y * 1.1) > .62) { o.m = 'snow'; o.s = .5; } return; }
      if (kind === 'rock') { const sl = P.slope(x, y); if (o.hh > .38 || sl > 1) { o.m = 'snow'; o.s = .58 * sl; } else { o.m = 'stone'; o.s = .5 * sl + (o.hp - .5) * .1; } return; }
      if (kind === 'wall' || kind === 'low' || kind === 'void') { o.m = 'snow'; o.s = (.5 + .12 * vn(x * 2, y * 2)) * P.slope(x, y) + (o.hp > .97 ? .14 : 0); return; }
      o.m = 'snow'; o.s = snowS(x, y, o);                                                     // floor: rolling snow, blue hollows
      const t = vn(x * .45 + 3, y * .45 + 8); if (t > .7) o.s -= (t - .7) * 1.1;              // wind-scoured hollows
      if (fr(x * .5 + y * .9 + vn(x, y) * .7) < .05) o.s -= .07;                              // faint sastrugi ridges
    },
    side(kind, u, z, c, o) { if (kind === 'pit') { o.m = 'ice'; o.s = .3 + z * .5; return; } o.m = 'snow'; o.s = .4 + .2 * vn(u * 2, z * 4); },
    props: [
      { spr: ['prop_snowpine1', 'prop_snowpine1', 'prop_snowpine2'], on: ['wall', 'void'], density: .42, bake: true },
      { spr: 'prop_snowpine2', on: 'floor', density: .012, r: .25 },
      { spr: 'prop_snowrock', on: 'floor', density: .012, bake: true },
      { spr: 'prop_prayerflags', on: 'floor', near: 'wall', density: .006, r: 0 },
      { spr: 'prop_frozen_corpse', on: 'floor', near: 'wall', density: .004, r: .3 },
      { spr: 'prop_brazier_cold', on: 'floor', near: 'wall', density: .008, r: .2, fps: 5, glow: true, light: ['#8fd8f8', 36, .5] }
    ],
    sparkle: { ramp: 'snow', col: '#ffffff', density: .01 },
    weather: { kind: 'snow', cols: ['#ffffff', '#c8d8f0', '#9ab0d8'], rate: 9 },
    mini: { floor: '#8a9cc0', path: '#b8c0d0', wall: '#2e4460', pit: '#4a94c0' }
  });

  // ------------------------------------------------------------------ THE MIRROR LAKE
  LW.Themes.reg('mirrorlake', { portal: '#c8f6ff',
    ramps: { ice: ['#0c1e3c', '#16385e', '#235a86', '#3a80aa', '#62a8cc', '#98d0e6', '#cdeef8', '#f2fcff'], snow: SNOW, water: ['#03060f', '#081226', '#10223c', '#1a3656', '#2a5070', '#4c7ea0', '#90c0dc'], stone: SLATE, wood: BARK },
    ambient: '#7890b8', bg: '#040814', fogCol: '#88a8d0', blend: .7, frontScale: .35, smooth: { rock: true, wall: true, low: true },
    hgt: {
      wall: (x, y, c) => P.mound(x, y, c, 1.0 + Math.min(c.dist, 3) * .3, .6), low: (x, y, c) => P.mound(x, y, c, .4, .6),
      pit: () => -.3, rock: (x, y, c) => P.dome(x, y, c, .3, .9 + c.h * .7), void: (x, y, c) => P.mound(x, y, c, 1.9, .5)
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { o.m = 'water'; o.s = .25 + .3 * vn(x * 1.5, y * 3) + (Math.sin((x - y) * 9 + vn(x * 2, y * 2) * 6) > .93 ? .4 : 0); if (vn(x * 2.4 + 7, y * 2.4) > .76) { o.m = 'ice'; o.s = .45 + .3 * vn(x * 6, y * 6); } return; }   // open water under the ice: moonlit ripples, drifting floes
      if (kind === 'rock') { o.m = 'ice'; o.s = .62 * P.slope(x, y) + (o.hp > .95 ? .2 : 0); return; }
      if (kind === 'wall' || kind === 'low' || kind === 'void') { const sl = P.slope(x, y); if (sl < .78) { o.m = 'ice'; o.s = .5 * sl; } else { o.m = 'snow'; o.s = (.5 + .1 * vn(x * 2, y * 2)) * sl; } return; }
      if (kind === 'path') { o.m = 'snow'; o.s = snowS(x, y, o) - .04; if (vn(x * 2.3, y * 2.3) > .66) { o.m = 'ice'; o.s = .5; } return; }
      // floor: dark glassy sheet ice. Long diagonal reflections of the sky, pressure cracks, pale snow dust near the banks.
      o.m = 'ice'; o.s = .3 + .22 * vn(x * .5, y * .5) + (o.hp - .5) * .03;
      const d = x * .7 - y * .7, band = fr(d * .35 + vn(x * .6, y * .6) * .5); if (band < .16) o.s += .16 * (1 - band / .16);       // sky reflections
      if (fr(d * 2.2 + vn(x * 3, y * 3) * .3) < .05) o.s += .1;                                                                     // skate scratches
      const a = vn(x * .8 + 7.7, y * .8 + 2.1), b = vn(x * 1.9 + 1.3, y * 1.9 + 8.4);
      if (Math.abs(a - .5) < .012) o.s = .92; else if (Math.abs(a - .5) < .03) o.s += .14;                                          // white pressure cracks
      if (Math.abs(b - .5) < .008) o.s = .8;
      if (c.dist < 2 && vn(x * 1.7, y * 1.7) > .5 - (2 - c.dist) * .12) { o.m = 'snow'; o.s = .56 + (o.hp > .95 ? .15 : 0); }       // drifted snow at the banks
      else if (vn(x * .35 + 20, y * .35) > .7) { o.m = 'snow'; o.s = .5; }
    },
    side(kind, u, z, c, o) { if (kind === 'pit') { o.m = 'ice'; o.s = .75 + z * 1.6; return; } o.m = 'ice'; o.s = .4 + .2 * vn(u * 2, z * 4); },
    props: [
      { spr: ['prop_snowpine2', 'prop_snowrock', 'prop_icespike'], on: ['wall', 'void'], density: .16, bake: true },
      { spr: 'prop_hut', on: 'floor', density: .0035, r: .7, light: ['#ffd87a', 34, .5] },
      { spr: 'prop_icespike', on: 'floor', density: .012, r: .3, light: ['#8fd8f8', 20, .25] },
      { spr: 'prop_frozen_corpse', on: 'floor', density: .006, r: .3 },
      { spr: 'prop_prayerflags', on: 'floor', near: 'wall', density: .005, r: 0 }
    ],
    lights: { pit: ['#3070b0', 30, .18, .08] },
    sparkle: { ramp: 'ice', col: '#e6faff', density: .008 },
    weather: { kind: 'snow', cols: ['#ffffff', '#b8d0f0'], rate: 5 },
    mini: { floor: '#3a80aa', path: '#a9bbd6', wall: '#8298bd', pit: '#060c1c' }
  });

  // ------------------------------------------------------------------ RED DAWN MONASTERY
  LW.Themes.reg('monastery', { portal: '#ff5848',
    ramps: { stone: ['#12121e', '#20223a', '#323654', '#484e70', '#626a8c', '#808aa8', '#a2acc4'], rug: CRIM, gold: GOLD, wood: BARK, blood: ['#1a0410', '#3a0818', '#6a1024', '#981a2c', '#c83038'], snow: SNOW },
    ambient: '#6e6686', bg: '#06060e', fogCol: '#301828', blend: 0, frontScale: .3, smooth: {},   // pillars: real banded sides
    hgt: { wall: (x, y, c) => 2.1, low: () => .45, pit: () => -.45, rock: (x, y, c) => P.pillar(x, y, c, .27, 2.1, .3) },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { o.m = 'blood'; o.s = .3 + .3 * vn(x * 1.3, y * 2.6) + (Math.sin((x + y) * 9 + vn(x * 2, y * 2) * 7) > .9 ? .3 : 0); return; }
      if (kind === 'path') {                                             // prayer rug: crimson field, gold border + sun-diamond motif
        const fx = fr(x), fy = fr(y), e = Math.min(fx, 1 - fx, fy, 1 - fy), nb = c.nb;
        o.m = 'rug'; o.s = .52 + .1 * hash(Math.floor(x * 8), Math.floor(y * 8)) + (o.hp - .5) * .08;
        const dm = Math.abs(fx - .5) + Math.abs(fy - .5);
        if (dm < .13) { o.m = 'gold'; o.s = .75; } else if (dm < .2) o.s = .3; else if (Math.abs(dm - .36) < .03) { o.m = 'gold'; o.s = .5; }
        if (e < .07) o.s = .28;
        return;
      }
      if (kind === 'wall' || kind === 'void') { P.flag(x, y, o, 'stone'); o.s *= .5; return; }
      if (kind === 'low') { P.planks(x, y, o, 'wood'); return; }
      if (kind === 'rock') { o.m = 'stone'; o.s = o.hh > 1 ? .8 : .62; return; }
      P.tiles(x, y, o, 'stone', null, 1); o.s = o.s * .82 + .06 * vn(x * 3, y * 3); P.cracks(x, y, o, .5);     // cold worn flagstones
      if (vn(x * .6 + 4, y * .6) > .72) o.s *= .8;
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'stone'; o.s = .3 + z * .3; return; }
      if (kind === 'low') { P.planks(u, z * 2, o, 'wood'); o.s *= .9; return; }
      if (kind === 'rock') { o.m = 'stone'; o.s = .6 + (z > 1.9 || z < .32 ? .16 : 0) - (fr(u * 6) < .2 ? .12 : 0); return; }
      P.brick(u, z, o, 'stone');
      if (z > 1.9) { o.s = .85; return; }                                 // cornice
      if (z < .22) { o.s *= .7; return; }                                 // plinth
      const k = Math.floor(u / 3), fu = u - k * 3;                        // every 3 tiles: a hanging crimson banner with a gold sun
      if (hash(k, 77) > .35 && fu > .9 && fu < 2.1 && z > .5 - (Math.abs(fu - 1.5) < .2 ? .0 : .12) && z < 1.75) {
        o.m = 'rug'; o.s = .6 + .12 * Math.sin(fu * 14) + (o.hp - .5) * .06;
        const dx = fu - 1.5, dz = z - 1.2, d = Math.sqrt(dx * dx * 1.2 + dz * dz);
        if (d < .16) { o.m = 'gold'; o.s = .8; } else if (d < .3 && fr(Math.atan2(dz, dx) * 8 / 6.2832) < .4) { o.m = 'gold'; o.s = .55; }
        if (z > 1.68 || fu < .97 || fu > 2.03) { o.m = 'gold'; o.s = .5; }
      } else if (fu < .25 && z < 1.75) { o.s *= 1.15; }                    // pilaster
    },
    props: [
      { spr: 'prop_candles', on: 'floor', near: 'wall', density: .09, r: .15, fps: 6, glow: true, light: ['#ffb060', 64, .85] },
      { spr: 'prop_brazier_cold', on: 'floor', density: .006, r: .22, fps: 5, glow: true, light: ['#8fd8f8', 34, .45] },
      { spr: 'prop_cultbanner', on: 'floor', near: 'wall', density: .02, r: .15 },
      { spr: 'prop_idol', on: 'floor', near: 'wall', density: .012, r: .3, light: ['#ff4838', 24, .4] },
      { spr: 'prop_altar', on: 'floor', density: .003, r: .6, light: ['#ff4838', 32, .45] }
    ],
    lights: { pit: ['#c02030', 34, .3, .12], path: ['#ffa858', 60, .3, .06] },
    weather: { kind: 'mote', cols: ['#ffbe6e', '#e2584e'], rate: 3 },
    mini: { floor: '#484e70', path: '#9c2438', wall: '#20223a', pit: '#6a1024' }
  });

  // ------------------------------------------------------------------ THE GLACIER VAULTS
  LW.Themes.reg('glacier', { portal: '#5aa8ff',
    ramps: { ice: ['#061430', '#0c2856', '#14447e', '#2068a8', '#3c90cc', '#70bce6', '#b0e4f8', '#eafcff'], deep: ['#020614', '#041030', '#08204c', '#0e3468', '#1a4c88'], floor: ['#101c3a', '#1c3058', '#2c4878', '#44649a', '#6484b4', '#8ea8cc', '#bcd0e4'], glow: ['#1c6c9c', '#3ca4d0', '#7cdcf4', '#d8fcff'] },
    emissive: ['glow'], ambient: '#6880c0', bg: '#020612', fogCol: '#1c4880', blend: .8, frontScale: .3, smooth: { rock: true },
    hgt: {
      wall: (x, y, c) => 1.7 + .5 * vn(x * 1.1, y * 1.1) + (fr(x * 1.7 + y * .9) < .5 ? .12 : 0), low: (x, y, c) => .3 + .25 * vn(x * 3, y * 3),
      pit: () => -.9, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.sqrt(u * u + v * v); return d < .3 ? (1 - d / .3) * (1.1 + c.h * .9) : 0; }
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { o.m = 'deep'; o.s = .1 + .3 * vn(x * 2, y * 2); if (vn(x * 3 + 5, y * 3) > .74) { o.m = 'glow'; o.s = .4; } return; }
      if (kind === 'rock') { o.m = 'ice'; o.s = .6 * P.slope(x, y) + (o.hp > .93 ? .25 : 0); return; }
      if (kind === 'wall' || kind === 'void' || kind === 'low') { o.m = 'ice'; o.s = .5 + .25 * vn(x * 1.6, y * 1.6) + (fr(x * 1.7 + y * .9) < .06 ? .25 : 0); if (kind === 'void') o.s *= .7; return; }
      // floor: packed blue-white rime over ice; path = polished meltwater channel
      if (kind === 'path') { o.m = 'ice'; o.s = .42 + .18 * vn(x * .8, y * .8) + (fr((x - y) * 1.3 + vn(x * 2, y * 2) * .5) < .07 ? .22 : 0); return; }
      o.m = 'floor'; o.s = .46 + .26 * vn(x * 1.2, y * 1.2) + .1 * vn(x * 4.2, y * 4.2) + (o.hp > .96 ? .14 : 0);
      if (vn(x * .7 + 11, y * .7 + 4) > .68) { o.m = 'ice'; o.s = .4 + (fr((x - y) * 1.6) < .08 ? .2 : 0); }
      P.cracks(x + 3, y + 9, o, .5);
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'deep'; o.s = .9 + z * .9; if (fr(u * 3 + z) < .08) { o.m = 'ice'; o.s = .5; } return; }
      if (kind === 'low' || kind === 'rock') { o.m = 'ice'; o.s = .55 + .2 * vn(u * 4, z * 6); return; }
      // translucent wall: vertical flutes, pale refraction bands and dark frozen shapes hanging deep inside
      o.m = 'ice'; o.s = .44 + .2 * vn(u * 5, z * .9) + .1 * vn(u * 1.1, z * 2.6);
      if (fr(u * 2.3 + vn(u, z * .5) * .4) < .07) o.s += .22;
      if (fr(z * 1.4 - u * .35 + vn(u * .6, z) * .4) < .05) o.s += .14;
      const k = Math.floor(u / 2.5), fu = u - k * 2.5 - 1.25, hz = z - (.75 + hash(k, 5) * .3), big = hash(k, 91);
      if (big > .45) {                                                    // a frozen thing: head + shoulders + trailing body
        const head = fu * fu * 5 + (hz - .45) * (hz - .45) * 5, body = fu * fu * (2.2 + hz * 1.5) + hz * hz * 1.1;
        if (head < .1 || (body < .16 && hz < .35)) { o.m = 'deep'; o.s = .35 + .3 * vn(u * 6, z * 6) + (o.hp - .5) * .2; if (big > .8 && head < .012 + .0001) { o.m = 'glow'; o.s = .7; } }
        else if (head < .17 || (body < .24 && hz < .4)) o.s -= .16;
      }
      if (z > 1.5 && vn(u * 4, 2) > .6) o.s += .12;
    },
    props: [
      { spr: 'prop_icespike', on: 'floor', density: .02, r: .3, light: ['#8fd8f8', 26, .35] },
      { spr: 'prop_icespike', on: ['wall'], density: .1, bake: true, front: false },
      { spr: 'prop_frozen_corpse', on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_brazier_cold', on: 'floor', near: 'wall', density: .012, r: .2, fps: 5, glow: true, light: ['#8fd8f8', 40, .5] },
      { spr: 'prop_idol', on: 'floor', density: .003, r: .3, light: ['#ff4838', 24, .4] }
    ],
    lights: { pit: ['#40c0f0', 44, .35, .14], wall: ['#3090e0', 40, .14, .03] },
    sparkle: { ramp: 'ice', col: '#eafcff', density: .01 },
    weather: { kind: 'mote', cols: ['#b0e4f8', '#ffffff'], rate: 4 },
    mini: { floor: '#44649a', path: '#3c90cc', wall: '#0c2856', pit: '#041030' }
  });

  // ------------------------------------------------------------------ THE SUMMIT ALTAR
  LW.Themes.reg('summit', { portal: '#f0d060',
    ramps: { rock: ['#120c1c', '#221830', '#362848', '#4e3c60', '#6a567c', '#8c789a', '#b4a4bc'], snow: ['#3a2850', '#5a4470', '#7e6a94', '#a492b4', '#c8bcd2', '#e6dfe8', '#faf4f4'], slab: ['#180e1c', '#2c1c30', '#44304a', '#604a66', '#806a84', '#a490a4'], rune: ['#6a0c1c', '#b01c28', '#f04030', '#ff8a58', '#ffd8a0'], sky: ['#0c0414', '#2a0818', '#5a1024', '#901c30', '#c83a3c'] },
    emissive: ['rune'], ambient: '#9078a0', bg: '#12050f', fogCol: '#7a1c30', blend: .35, frontScale: .3, smooth: {},   // rune pillars show their carved sides
    hgt: {
      wall: (x, y, c) => 1.1 + 1.1 * vn(x * 1.9, y * 1.9) + (c.h > .6 ? .35 : 0), low: (x, y, c) => .3 + .3 * vn(x * 4, y * 4), pit: () => -1,
      rock: (x, y, c) => P.pillar(x, y, c, .24, 1.7 + c.h * .5, .22), void: (x, y, c) => .6 + 1.5 * vn(x * 1.3, y * 1.3)
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { o.m = 'sky'; o.s = .15 + .5 * vn(x * 1.2, y * 1.2); if (vn(x * 4, y * 4 + 3) > .72) { o.m = 'rune'; o.s = .35; } return; }
      if (kind === 'rock') { if (o.hh > 1) { o.m = 'snow'; o.s = .6; } else { o.m = 'slab'; o.s = .6; } return; }
      if (kind === 'wall' || kind === 'void' || kind === 'low') { if (o.hh > 1.55 + .2 * vn(x * 4, y * 4)) { o.m = 'snow'; o.s = .5 + .25 * (o.hh - 1.5); } else { o.m = 'rock'; o.s = .2 + .22 * o.hh + .08 * vn(x * 5, y * 5); } if (kind === 'void') o.s *= .75; return; }
      if (kind === 'path') {                                              // ritual slabs: concentric grooves + glowing blood runes
        P.tiles(x, y, o, 'slab', null, 1); const fx = fr(x) - .5, fy = fr(y) - .5, d = Math.sqrt(fx * fx + fy * fy), a = Math.atan2(fy, fx);
        if (Math.abs(d - .3) < .035) { o.m = 'rune'; o.s = .45 + .4 * vn(x * 2, y * 2); }
        else if (d < .2 && (Math.abs(fx) < .035 || Math.abs(fy) < .035 || Math.abs(Math.abs(fx) - Math.abs(fy)) < .03) && hash(c.ix, c.iy) > .4) { o.m = 'rune'; o.s = .6; }
        else if (d < .34) o.s *= .8;
        return;
      }
      // floor: wind-scoured rock, snow lying in long streaks blown from the north-west
      o.m = 'rock'; o.s = .58 + .2 * vn(x * 1.5, y * 1.5) + .08 * vn(x * 5, y * 5) + (o.hp - .5) * .06; P.cracks(x, y, o, .6);
      const st = vn(x * .3 + 3, y * 1.5 + x * .25) + .2 * vn(x * 2.3, y * 2.3); if (st > .74) { o.m = 'snow'; o.s = .55 + (st - .74) * 1.1 + (o.hp > .95 ? .15 : 0); }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'sky'; o.s = .7 + z * .6; if (z < -.6 && vn(u * 3, z * 3) > .6) { o.m = 'rune'; o.s = .3; } return; }
      if (kind === 'rock') { o.m = 'slab'; o.s = .58 + (fr(u * 5) < .18 ? -.14 : 0); if (z > .7 && z < 1.3 && fr(u * 2.5 + z) < .12) { o.m = 'rune'; o.s = .55; } return; }
      P.rockface(u, z, o, 'rock'); if (z > o.hh - .14 - .1 * vn(u * 5, 1)) { o.m = 'snow'; o.s = .62; }
    },
    props: [
      { spr: 'prop_prayerflags', on: 'floor', near: 'wall', density: .03, r: 0 },
      { spr: 'prop_cultbanner', on: 'floor', near: 'wall', density: .03, r: .15 },
      { spr: 'prop_idol', on: 'floor', near: 'wall', density: .02, r: .3, light: ['#ff4838', 26, .45] },
      { spr: 'prop_brazier_cold', on: 'floor', density: .008, r: .2, fps: 5, glow: true, light: ['#8fd8f8', 38, .5] },
      { spr: 'prop_icespike', on: ['wall'], density: .08, bake: true },
      { spr: 'prop_snowrock', on: 'floor', density: .01, bake: true }
    ],
    lights: { pit: ['#ff3828', 48, .4, .15], path: ['#ff4030', 30, .2, .1] },
    weather: { kind: 'snow', cols: ['#ffffff', '#ffb0a8', '#e2584e'], rate: 12 },
    mini: { floor: '#4e3c60', path: '#b01c28', wall: '#221830', pit: '#5a1024' }
  });
})();
