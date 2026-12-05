'use strict';
// ============================================================ ACT 8 — PANDEMONIUM themes
// flesh (Flesh Pits) · ironchoir (Iron Choir) · garden (Garden of Gazes) · shattered (Last Wick + Shattered Dream)
// dreamthrone (Azgoroth's arena) · eclipse (final arena). Contract: comment at the top of js/world.js.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = LW.fr, clamp = LW.clamp;
  const ridge = (x, y, sc) => Math.abs(vn(x * sc, y * sc) - .5);            // 0 on the "vein" lines of a noise field
  const cd = (x, y, c) => Math.hypot(x - c.ix - .5, y - c.iy - .5);          // distance to the cell centre

  // ============================================================== FLESH — wet meat, veins, teeth, bile
  LW.Themes.reg('flesh', { portal: '#ff7898',
    ramps: {
      meat: ['#2a0a1c', '#4a1230', '#701c3e', '#9a2e4c', '#c44a5e', '#e47478', '#f8a69a', '#ffd8c8'],     // glossy floor
      muscle: ['#1c0614', '#3a0c22', '#5e1430', '#86203a', '#aa3444', '#c85458'],                         // wall fibres
      skin: ['#3a1c34', '#603050', '#8a4a64', '#b46c78', '#d89890', '#f0c4ac'],                           // stretched-skin paths
      vein: ['#1c1038', '#30205c', '#4a3484', '#6c50a8', '#9474c8'],                                      // bruise-purple veins
      bone: ['#3a2c34', '#6a5650', '#988470', '#c4b294', '#e8dcbc', '#fff8e4'],                           // teeth, spurs
      bile: ['#3a3008', '#6a6410', '#9aa018', '#c8d430', '#ecf468', '#fcffc0'],                           // pits (glow)
    },
    emissive: ['bile'], ambient: '#8a5a70', bg: '#12040c', fogCol: '#2a0814', blend: .7, frontScale: .35, smooth: { rock: true },
    hgt: {
      wall: (x, y, c) => Pat.mound(x, y, c, 1.5, .45), low: (x, y) => .28 + .16 * Math.abs(Math.sin((x + y) * 6.2832)),   // low = a row of teeth
      pit: () => -.45, rock: (x, y, c) => { const d = cd(x, y, c), r = .2 + .1 * c.h; return d < r ? (1 - d / r) * (1.1 + c.h2 * .9) : 0; },   // bone spurs
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'path': { // stretched skin: long pale striations and stitched seams
          o.m = 'skin'; o.s = .5 + .3 * vn(x * .8 + y * .8, (x - y) * 5) + (o.hp - .5) * .06; if (fr((x + y) * .5) < .05) o.s *= .5; break; }
        case 'floor': { // lumpy wet meat: soft lobes with a bright specular on each, purple veins between
          const l = vn(x * 2.2, y * 2.2), l2 = vn(x * 2.2 - .12, y * 2.2 - .12); o.m = 'meat'; o.s = .3 + .4 * l + (l - l2) * 2.2 + (o.hp - .5) * .05;
          if (l > .74) o.s += .22;
          const r = ridge(x + 9.1, y + 3.7, 1.15); if (r < .03) { o.m = 'vein'; o.s = .45 + (.03 - r) * 14; } else if (r < .05) o.s *= .72;
          break; }
        case 'wall': o.m = 'muscle'; o.s = Pat.slope(x, y) * (.42 + .3 * vn(x * 3, y * 3)); if (ridge(x, y, 1.6) < .035) { o.m = 'vein'; o.s = .6; } break;
        case 'low': o.m = 'bone'; o.s = .62 + .3 * Math.abs(Math.sin((x + y) * 6.2832)) + (o.hp - .5) * .06; break;
        case 'rock': o.m = 'bone'; o.s = Pat.slope(x, y) * .7 + .12; break;
        case 'pit': Pat.lava(x, y, o, 'bile'); o.s = o.s * .8 + .1; break;
        default: o.m = 'muscle'; o.s = .1 + .2 * vn(x * 1.4, y * 1.4);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'meat'; o.s = .25 + .2 * vn(u * 4, z * 9); return; }
      if (kind === 'low') { o.m = z < .1 ? 'meat' : 'bone'; o.s = z < .1 ? .5 : .55 + .3 * fr(u * 2) ; return; }
      // muscle wall: vertical fibres, sinew bands, a gum-line of teeth under the top lip
      o.m = 'muscle'; o.s = .4 + .3 * vn(u * 9, z * 1.3) + .12 * Math.sin(z * 9 + vn(u * 2, 3) * 6);
      if (ridge(u, z * 1.5, 2.2) < .04) { o.m = 'vein'; o.s = .65; }
      const t = o.hh - z; if (t < .34 && t > .1 && fr(u * 3.2) > .3) { o.m = 'bone'; o.s = .9 - (t - .1) * 1.6; } else if (t <= .1) { o.m = 'meat'; o.s = .7; }
      if (z < .1) o.s *= .6;
    },
    props: [
      { spr: 'prop_ribs', on: 'wall', front: false, density: .12, bake: true }, { spr: 'prop_bonespur', on: ['floor', 'wall'], density: .03, bake: true },
      { spr: 'prop_toothspire', on: 'floor', near: 'wall', density: .03, r: .22 },
      { spr: 'prop_eyestalk', on: 'floor', near: 'wall', density: .03, r: .15, fps: .7 },
    ],
    lights: { pit: ['#d8f040', 34, .32, .18] }, sparkle: { ramp: 'meat', col: '#ffe8e0', density: .006 },
    weather: { kind: 'spore', cols: ['#f08488', '#c8d430', '#9474c8'], rate: 4 },
    mini: { floor: '#9a2e4c', path: '#d89890', wall: '#3a0c22', pit: '#c8d430' },
  });

  // ============================================================== IRON CHOIR — plated foundry, glowing traces
  LW.Themes.reg('ironchoir', { portal: '#50ff90',
    ramps: {
      plate: ['#0c1018', '#161e2a', '#24303e', '#364656', '#4e6070', '#6c8090', '#90a4b0', '#bccccc'],
      dark: ['#06080c', '#0c1016', '#141a24', '#1e2834', '#2c3846'],
      trace: ['#0a3a40', '#108a88', '#30d8cc', '#90fff0', '#e8fffc'],                 // cyan circuitry (glow)
      toxic: ['#0c2a10', '#1c5a18', '#3a9a20', '#74e038', '#c8ff80', '#f0ffd8'],      // coolant (glow)
      hazard: ['#3a2c08', '#7a5c10', '#b89018', '#e8c830', '#fff080'],
    },
    emissive: ['trace', 'toxic'], ambient: '#8c9cb4', bg: '#04060a', fogCol: '#0a141c', blend: 0, frontScale: .3, smooth: {},
    hgt: {
      wall: (x, y, c) => 1.9 + (c.h > .7 ? .3 : 0), low: (x, y) => { const v = fr(y * 2) - .5; return .16 + .24 * Math.sqrt(Math.max(0, 1 - v * v * 6)); },   // pipes
      pit: () => -.5, rock: (x, y, c) => { const dx = Math.abs(x - c.ix - .5), dy = Math.abs(y - c.iy - .5), d = Math.max(dx, dy); return d < .26 ? 1.7 : d < .34 ? .18 : 0; },   // server pillar on a plinth
    },
    top(kind, x, y, c, o) {
      const fx = fr(x), fy = fr(y), ix = Math.floor(x), iy = Math.floor(y);
      switch (kind) {
        case 'path': { // grated walkway with a hazard edge and a live centre trace
          o.m = 'plate'; o.s = (fr(x * 4) < .5) !== (fr(y * 4) < .5) ? .8 : .58; if (c.dist <= 1 && fr((x + y) * 2) < .5 && (fx < .14 || fy < .14)) { o.m = 'hazard'; o.s = .7; } break; }
        case 'floor': { // riveted plates; circuit traces run along the seams of some plates and end in solder pads
          const h = hash(ix, iy), e = Math.min(fx, fy, 1 - fx, 1 - fy); o.m = 'plate'; o.s = .56 + .16 * h + (o.hp - .5) * .05 + (vn(x * 5, y * 1.2) - .5) * .08;
          if (e < .05) o.s = .22; else if (e < .1) o.s += .18;
          const rx = Math.abs(fx - .5), ry = Math.abs(fy - .5); if ((Math.abs(rx - .36) < .035 && Math.abs(ry - .36) < .035)) o.s = .85;                        // rivets
          const t1 = hash(ix * 3 + 1, iy) > .58, t2 = hash(ix, iy * 3 + 2) > .58;
          if (t1 && Math.abs(fy - .5) < .045) { o.m = 'trace'; o.s = .45 + .5 * vn(x * 3, iy); } else if (t2 && Math.abs(fx - .5) < .045) { o.m = 'trace'; o.s = .45 + .5 * vn(ix, y * 3); }
          else if ((t1 || t2) && rx < .11 && ry < .11) { o.m = 'trace'; o.s = rx < .05 && ry < .05 ? .2 : .9; }
          break; }
        case 'wall': o.m = 'dark'; o.s = .35 + .2 * hash(ix, iy); if (Math.min(fx, fy, 1 - fx, 1 - fy) < .08) { o.m = 'plate'; o.s = .4; } break;
        case 'low': o.m = 'plate'; o.s = .35 + .5 * (1 - Math.abs(fr(y * 2) - .35) * 2); if (fr(x * 1.5) < .08) { o.m = 'hazard'; o.s = .6; } break;
        case 'rock': { const d = Math.max(Math.abs(fx - .5), Math.abs(fy - .5)); o.m = d < .26 ? 'dark' : 'plate'; o.s = d < .26 ? .7 : .6; if (d < .1) { o.m = 'trace'; o.s = .8; } break; }
        case 'pit': Pat.lava(x, y, o, 'toxic'); o.s = o.s * .7 + .12; break;
        default: o.m = 'dark'; o.s = .15 + .1 * hash(ix, iy); if (Math.min(fx, fy) < .06) o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'dark'; o.s = .5; if (fr(u * 2) < .1) o.s = .8; if (z > -.1) { o.m = 'hazard'; o.s = fr(u * 3) < .5 ? .7 : .15; } return; }
      if (kind === 'low') { o.m = 'plate'; o.s = .3 + .5 * clamp(z / .4, 0, 1); return; }
      if (kind === 'rock') { // server pillar: LED rows
        o.m = 'dark'; o.s = .6; if (z > .25 && fr(z * 5) < .35) { const id = hash(Math.floor(u * 10), Math.floor(z * 5) + c.ix * 7); if (fr(u * 10) < .6 && id > .45) { o.m = id > .8 ? 'toxic' : 'trace'; o.s = .75; o.raw = 1; } else o.s = .2; } return; }
      // wall: big riveted panels, a cable trunk at knee height, glowing slit windows high up
      const pu = fr(u * .5), pz = fr(z * 1.25); o.m = 'plate'; o.s = .46 + .1 * hash(Math.floor(u * .5), Math.floor(z * 1.25) + c.iy) + (vn(u * 1.2, z * 7) - .5) * .12;
      if (pu < .03 || pz < .05) o.s = .18; else if (pu < .07 || pz > .93) o.s += .18;
      if ((pu > .1 && pu < .14 || pu > .9 && pu < .94) && (pz > .14 && pz < .22 || pz > .8 && pz < .88)) o.s = .9;
      if (z > .32 && z < .52) { o.m = 'dark'; o.s = .3 + .5 * (1 - Math.abs(z - .42) * 10); if (fr(u * 1.5) < .08) { o.m = 'hazard'; o.s = .7; } }
      if (z > 1.25 && z < 1.4 && hash(Math.floor(u), c.ix + c.iy) > .45 && fr(u) > .2 && fr(u) < .8) { o.m = 'trace'; o.s = .6 + .3 * fr(u * 6); o.raw = 1; }
    },
    props: [
      { spr: 'prop_server', on: 'floor', near: 'wall', density: .05, r: .28, fps: 2, glow: true, light: ['#40f0e0', 26, .4] },
      { spr: 'prop_cable', on: 'floor', density: .012, bake: true },
    ],
    lights: { pit: ['#74e038', 36, .35, .2] }, sparkle: { ramp: 'trace', col: '#ffffff', density: .02 },
    weather: { kind: 'glitch', cols: ['#30d8cc', '#74e038', '#e8fffc'], rate: 4 },
    mini: { floor: '#364656', path: '#6c8090', wall: '#0c1016', pit: '#3a9a20' },
  });

  // ============================================================== GARDEN OF GAZES — acid-trip petals and swirls
  const petalRamps = ['pink', 'aqua', 'gold'];
  LW.Themes.reg('garden', { portal: '#d8ff40',
    ramps: {
      lawn: ['#10203a', '#143a48', '#1a5a4a', '#2c8444', '#5cb438', '#9cdc30', '#d8f858'],     // teal shadow -> acid lime
      pink: ['#3a0a40', '#7a1068', '#c01c8c', '#f83ca8', '#ff84c8', '#ffc8e8'],
      aqua: ['#0a2a4a', '#0c5a80', '#10a0b8', '#30e0e0', '#98fff0'],
      gold: ['#4a1c10', '#983a14', '#e0701c', '#ffa830', '#ffe060', '#fffcc0'],
      hedge: ['#140a30', '#241050', '#3c1c78', '#5c30a0', '#8450c8', '#b480e8'],              // violet thickets (walls)
      cream: ['#4a3058', '#80607c', '#b8949c', '#e4c8b4', '#fff0d4'],                           // mushroom-flesh paths
    },
    emissive: ['aqua'], ambient: '#8a80b0', bg: '#0a0420', fogCol: '#1c0a38', blend: .6, frontScale: .35, smooth: { rock: true },
    hgt: {
      wall: (x, y, c) => Pat.mound(x, y, c, 1.35, .5), low: (x, y, c) => .22 + .2 * vn(x * 3, y * 3), pit: () => -.35,
      rock: (x, y, c) => { const d = cd(x, y, c), R = .34 + .08 * c.h; return d < .1 ? 1.25 + .2 * c.h2 : d < R ? (1.05 + .2 * c.h2) * Math.sqrt(1 - (d / R) * (d / R)) + .2 : 0; },   // fat mushroom caps
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'path': { // mushroom-ring path: cream flesh with spiral gill swirls
          const cx = Math.floor(x / 2) * 2 + 1, cy = Math.floor(y / 2) * 2 + 1, dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
          o.m = 'cream'; o.s = .55 + .25 * Math.sin(r * 9 + a * 2) + (o.hp - .5) * .06; if (r < .22) { o.m = 'gold'; o.s = .7; } break; }
        case 'floor': { // lime lawn in warped contour bands; polka-dot blossoms in three acid colours
          const w = vn(x * .45, y * .45) * 5 + vn(x * 1.3 + 7, y * 1.3) * .8, b = fr(w); o.m = 'lawn'; o.s = .36 + .34 * b + (o.hp - .5) * .12 + (vn(x * 7, y * 7) - .5) * .12;
          if (b < .1) { o.m = petalRamps[Math.floor(w) % 3]; o.s = .5 + b * 3; }
          const X = x * 1.6, Y = y * 1.6, ix = Math.floor(X), iy = Math.floor(Y), h = hash(ix + 40, iy + 9);
          if (h > .72) { const d = Math.hypot(X - ix - .3 - .4 * hash(ix, iy), Y - iy - .3 - .4 * hash(iy, ix)); if (d < .2) { o.m = petalRamps[(ix + iy * 2 + 60) % 3]; o.s = d < .07 ? .15 : .95 - d * 2.2; } }
          break; }
        case 'wall': { // violet thicket crowded with blossoms, some of them eyes
          o.m = 'hedge'; o.s = Pat.slope(x, y) * (.38 + .34 * vn(x * 4, y * 4));
          const X = x * 2.2, Y = y * 2.2, ix = Math.floor(X), iy = Math.floor(Y); if (hash(ix, iy) > .6) { const d = Math.hypot(X - ix - .5, Y - iy - .5); if (d < .3) { o.m = petalRamps[(ix * 3 + iy) % 3 < 0 ? 0 : (ix * 3 + iy + 300) % 3]; o.s = d < .09 ? .1 : .9 - d * 1.2; } }
          break; }
        case 'low': o.m = 'pink'; o.s = .4 + .5 * vn(x * 3, y * 3); if (ridge(x, y, 3) < .05) o.s = .25; break;
        case 'rock': { const d = cd(x, y, c); o.m = petalRamps[Math.floor(c.h3 * 3) % 3 === 2 ? 0 : Math.floor(c.h3 * 3) % 3 === 1 ? 2 : 0]; if (c.h3 > .66) o.m = 'hedge'; o.s = Pat.slope(x, y) * .66 + .1;
          if (vn(x * 7 + c.ix, y * 7) > .68 && d < .3) { o.m = 'cream'; o.s = .9; } if (d > .34) { o.m = 'lawn'; o.s = .3; } break; }
        case 'pit': { // nectar pool: glowing aqua spiral
          const r = Math.hypot(x - c.ix - .5, y - c.iy - .5); o.m = 'aqua'; o.s = .4 + .35 * Math.sin(vn(x * 1.2, y * 1.2) * 14 + r * 3) + (o.hp - .5) * .08; break; }
        default: o.m = 'hedge'; o.s = .1 + .22 * vn(x * 1.6, y * 1.6);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'lawn'; o.s = .22; return; }
      if (kind === 'low') { o.m = 'pink'; o.s = .35 + .3 * fr(u * 3); return; }
      o.m = 'hedge'; o.s = .32 + .34 * vn(u * 5, z * 5) + .1 * Math.sin(u * 7 + z * 9);
      const X = u * 2.4, Y = z * 2.4, ix = Math.floor(X), iy = Math.floor(Y); if (hash(ix + c.ix, iy + 77) > .62) { const d = Math.hypot(X - ix - .5, Y - iy - .5); if (d < .28) { o.m = petalRamps[(ix + iy + 90) % 3]; o.s = d < .1 ? .1 : .95 - d * 1.5; o.raw = 1; } }
      if (z < .1) o.s *= .6;
    },
    props: [
      { spr: ['prop_flower1', 'prop_flower2', 'prop_flower3', 'prop_flower4'], on: 'floor', density: .07, bake: true },
      { spr: ['prop_flower1', 'prop_flower3', 'prop_bigshroom'], on: 'wall', density: .3, bake: true },
      { spr: 'prop_bigshroom', on: 'void', density: .12, bake: true },
      { spr: 'prop_bigshroom', on: 'floor', near: 'wall', density: .025, r: .25, light: ['#ff84c8', 30, .4] },
    ],
    lights: { pit: ['#30e0e0', 34, .35, .2] }, sparkle: { ramp: 'aqua', col: '#ffffff', density: .015 },
    weather: { kind: 'spore', cols: ['#ff84c8', '#98fff0', '#ffe060', '#d8f858'], rate: 8 },
    mini: { floor: '#5cb438', path: '#e4c8b4', wall: '#3c1c78', pit: '#30e0e0' },
  });

  // ============================================================== SHATTERED — broken masonry adrift in a star-field
  const star = (o, x, y) => { o.m = 'star'; o.s = .04 + .2 * vn(x * .35 + 3, y * .35) * vn(x * .9, y * .9 + 5); if (o.hp > .9935) o.s = .75 + .25 * hash(o.px, o.py); else if (o.hp > .985) o.s += .22; };
  LW.Themes.reg('shattered', { portal: '#b080ff',
    ramps: {
      stone: ['#14101e', '#241e30', '#383048', '#524860', '#72687c', '#968c98', '#bcb4b4', '#e0d8cc'],   // chapel flagstones
      brick: ['#160c18', '#2a1622', '#44222c', '#623438', '#804a44', '#a06858'],                         // Ashvale masonry
      moss: ['#0c181c', '#143028', '#204a34', '#346a3c', '#58904a'],                                     // a scrap of Gloamwood
      frost: ['#283a58', '#4a6890', '#7ca0c0', '#b4d4e4', '#ecf8fc'],                                    // a scrap of Frostfang
      carpet: ['#22060e', '#480a16', '#74101e', '#a01c28', '#c83038'],                                   // the chapel runner
      star: ['#04030a', '#0a0718', '#150e30', '#2a1c58', '#6048a0', '#c8b8f0', '#ffffff'],               // the void (glows)
    },
    emissive: ['star'], ambient: '#6a6490', bg: '#04030a', fogCol: '#0c0820', blend: .25, frontScale: .3, smooth: { rock: true }, chasm: true, falls: false,   // pits: the star-field below the shards
    hgt: {
      // ruined walls: every half-tile block broke off at a different height
      wall: (x, y, c) => .5 + 1.5 * hash(Math.floor(x * 2) + 3, Math.floor(y * 2)) * (c.dist > 1 ? .5 : 1), low: (x, y) => .18 + .3 * hash(Math.floor(x * 3), Math.floor(y * 3)),
      pit: () => -1, rock: (x, y, c) => c.h > .5 ? Pat.pillar(x, y, c, .24, .7 + c.h2 * .9, .12) : Pat.dome(x, y, c, .34, .7),
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'path': { const e = Math.min(fr(x), fr(y)); o.m = 'carpet'; o.s = .5 + .2 * vn(x * 3, y * 3) + (o.hp - .5) * .08; if (vn(x * 1.1, y * 1.1) > .7) { Pat.flag(x, y, o, 'stone'); } else if (e < .06) o.s = .85; break; }
        case 'floor': { // flagstones, cracked; whole slabs are scraps of the earlier acts
          const reg = vn(x * .22 + 5, y * .22 + 9); Pat.flag(x, y, o, 'stone', reg < .34 ? 'moss' : null);
          if (reg > .7) { o.m = 'frost'; o.s = o.s * .8 + .15; } Pat.cracks(x, y, o, .5);
          if (c.dist <= 1 && vn(x * 4, y * 4) > .72) o.s *= .55;                                            // crumbling edge
          break; }
        case 'wall': Pat.flag(x * 2, y * 2, o, 'brick'); o.s *= .9; break;
        case 'low': o.m = 'stone'; o.s = .4 + .4 * hash(Math.floor(x * 3), Math.floor(y * 3)); break;
        case 'rock': o.m = 'stone'; o.s = Pat.slope(x, y) * .66 + .08; if (cd(x, y, c) > .36) { Pat.flag(x, y, o, 'stone'); } break;
        default: star(o, x, y);   // pit + void: the star-field
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { if (z > -.3) { Pat.brick(u * 1.5, z * 3, o, 'stone'); o.s *= .9; } else if (z > -.55 && vn(u * 3, 1) > (z + .55) * -4 + .4) { o.m = 'brick'; o.s = .3; } else { o.m = 'star'; o.s = .05; if (o.hp > .993) o.s = .8; } return; }
      if (kind === 'low') { o.m = 'stone'; o.s = .45 + .2 * fr(u * 3); return; }
      Pat.brick(u * 1.5, z * 2.2, o, 'brick'); if (vn(u * 1.3, z * 1.3 + c.ix) > .66) { o.m = 'stone'; o.s *= .9; }
      if (z > o.hh - .08) o.s *= 1.25; if (z < .1) o.s *= .65;
    },
    props: [
      { spr: 'prop_ruinarch', on: 'wall', front: false, density: .08, bake: true },
      { spr: ['prop_floatrock', 'prop_starshard'], on: ['void', 'pit'], density: .05, bake: true },
      { spr: 'prop_wickcandles', on: 'floor', near: 'wall', density: .05, r: .12, fps: 5, glow: true, light: ['#ffbe6e', 34, .6] },
    ],
    sparkle: { ramp: 'star', col: '#ffffff', density: .004 },
    weather: { kind: 'mote', cols: ['#c8b8f0', '#ffffff', '#6048a0'], rate: 5 },
    mini: { floor: '#72687c', path: '#a01c28', wall: '#44222c', pit: '#150e30' },
  });

  // ============================================================== DREAMTHRONE — Azgoroth's hall: obsidian, gold, lidded eyes
  LW.Themes.reg('dreamthrone', { portal: '#8a5cff',
    ramps: {
      obsid: ['#0a0616', '#140c2a', '#221444', '#342060', '#4c3080', '#6c4ca4', '#9474c8'],
      gold: ['#3a2410', '#6a4818', '#a07828', '#d0a840', '#f0d870', '#fff8c0'],
      velvet: ['#1c0630', '#3a0c58', '#5c1480', '#8424a8', '#b044d0'],
      horn: ['#3a2c34', '#6a5650', '#988470', '#c4b294', '#e8dcbc'],
      dream: ['#1c0a40', '#4a1c90', '#8a44d8', '#c88af8', '#f4d8ff'],            // ink pools + open eyes (glow)
    },
    emissive: ['dream'], ambient: '#6a5a98', bg: '#06030e', fogCol: '#140a2c', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: (x, y, c) => 2 + (((c.ix + c.iy) & 1) ? .2 : 0), low: () => .35, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .27, 1.9, .16) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'path': { o.m = 'velvet'; o.s = .45 + .2 * vn(x * 4, y * 4) + (o.hp - .5) * .1; const e = Math.min(fr(x), fr(y), 1 - fr(x), 1 - fr(y)); if (c.dist <= 1 && e < .1) { o.m = 'gold'; o.s = .7; } break; }
        case 'floor': { // polished 2x2 obsidian slabs; every slab carries a gold-inlaid lidded eye, a few are open
          const X = x * .5, Y = y * .5, ix = Math.floor(X), iy = Math.floor(Y), fx = fr(X) - .5, fy = fr(Y) - .5, e = Math.min(.5 - Math.abs(fx), .5 - Math.abs(fy));
          o.m = 'obsid'; o.s = .46 + .16 * hash(ix, iy) + .12 * vn(x * 1.5 + y, y * 1.5 - x) + (o.hp - .5) * .05;
          if (e < .02) o.s = .1; else if (e < .045) { o.m = 'gold'; o.s = .55; }
          const u = (fx + fy) * .7071, v = (fx - fy) * .7071, lens = Math.abs(v) - (.11 - u * u * 1.1);      // almond shape lying across the screen
          if (Math.abs(lens) < .014 && Math.abs(u) < .32) { o.m = 'gold'; o.s = .8; }
          else if (lens < 0) { if (hash(ix + 5, iy + 8) > .75) { const r = Math.hypot(u, v); o.m = 'dream'; o.s = r < .035 ? .05 : r < .09 ? .95 : .5; } else if (Math.abs(v) < .012) { o.m = 'gold'; o.s = .5; } }
          break; }
        case 'wall': o.m = 'obsid'; o.s = .2 + .1 * hash(c.ix, c.iy); if (Math.min(fr(x), fr(y)) < .08) { o.m = 'gold'; o.s = .45; } break;
        case 'low': o.m = 'gold'; o.s = .5 + .3 * vn(x * 5, y * 5); break;
        case 'rock': { const d = cd(x, y, c); o.m = d < .28 ? 'horn' : 'obsid'; o.s = d < .28 ? .75 : .5; if (d > .42) { o.m = 'obsid'; o.s = .4; } break; }
        case 'pit': o.m = 'dream'; o.s = .3 + .4 * Math.sin(vn(x * 1.1, y * 1.1) * 16) * vn(x * 3, y * 3) + (o.hp - .5) * .08; break;
        default: o.m = 'obsid'; o.s = .06 + .08 * vn(x, y);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'obsid'; o.s = .3; if (z > -.08) { o.m = 'gold'; o.s = .6; } return; }
      if (kind === 'low') { o.m = 'gold'; o.s = .4 + .3 * fr(u * 4); return; }
      if (kind === 'rock') { o.m = z < .2 ? 'obsid' : 'horn'; o.s = .5 + .25 * Math.sin(u * 30) + (z < .2 ? 0 : .12 * Math.sin(z * 14)); if (z > o.hh - .12) { o.m = 'gold'; o.s = .7; } return; }
      // wall: obsidian monoliths with a gold band and a row of carved eyes; one in three is open and glowing
      o.m = 'obsid'; o.s = .34 + .2 * vn(u * .8, z * 6) + (fr(u) < .04 ? -.2 : fr(u) < .09 ? .2 : 0);
      if (z > 1.55 && z < 1.63 || z < .12) { o.m = 'gold'; o.s = .6 + .2 * fr(u * 8); }
      const eu = fr(u) - .5, ez = z - 1.05, lens = Math.abs(ez) - (.16 - eu * eu * 1.6);
      if (Math.abs(lens) < .03 && Math.abs(eu) < .32) { o.m = 'gold'; o.s = .8; }
      else if (lens < 0) { if (hash(Math.floor(u), c.ix * 3 + c.iy) > .64) { const r = Math.hypot(eu, ez); o.m = 'dream'; o.s = r < .05 ? .05 : r < .12 ? .95 : .55; o.raw = 1; } else { o.s = .2; if (Math.abs(ez) < .02) { o.m = 'gold'; o.s = .5; } } }
    },
    props: [
      { spr: 'prop_eclipse_brazier', on: 'floor', near: 'wall', density: .05, r: .2, fps: 6, glow: true, light: ['#c88af8', 40, .55] },
      { spr: 'prop_starshard', on: ['wall', 'void'], density: .08, bake: true },
    ],
    lights: { pit: ['#8a44d8', 36, .35, .2] }, sparkle: { ramp: 'dream', col: '#ffffff', density: .02 },
    weather: { kind: 'mote', cols: ['#c88af8', '#f0d870', '#f4d8ff'], rate: 5 },
    mini: { floor: '#342060', path: '#8424a8', wall: '#0a0616', pit: '#8a44d8' },
  });

  // ============================================================== ECLIPSE — black basalt veined with burning blood under a red sky
  LW.Themes.reg('eclipse', { portal: '#ff2838',
    ramps: {
      basalt: ['#08040a', '#120a12', '#1e1220', '#2e1c2c', '#42283a', '#5c3a4c', '#7c5464'],
      blood: ['#2c0408', '#600810', '#a01018', '#e02828', '#ff6a40', '#ffc880'],            // cracks + pools (glow)
      sky: ['#0a0206', '#1c040a', '#34060e', '#540a14', '#7c1018', '#a81c20'],              // void: the eclipse-lit abyss
      bone: ['#3a2c34', '#6a5650', '#988470', '#c4b294', '#e8dcbc'],
      crim: ['#22060e', '#480a16', '#74101e', '#a01c28', '#c83038'],
    },
    emissive: ['blood', 'sky'], ambient: '#7a4450', bg: '#0a0206', fogCol: '#3a060e', blend: .2, frontScale: .3, smooth: { rock: true },
    hgt: {
      wall: (x, y, c) => { const sx = fr(x * 1.5) - .5, sy = fr(y * 1.5) - .5; return .5 + 1.6 * Math.max(0, 1 - (Math.abs(sx) + Math.abs(sy)) * 1.9) * (.5 + .5 * hash(Math.floor(x * 1.5), Math.floor(y * 1.5))); },   // obsidian fangs
      low: (x, y) => .2 + .25 * vn(x * 4, y * 4), pit: () => -.4, rock: (x, y, c) => { const d = cd(x, y, c); return d < .3 ? (1 - d / .3) * (1.6 + c.h) : 0; },
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'path': Pat.flag(x, y, o, 'bone'); o.s = o.s * .6 + .05; break;   // a causeway paved with old bone
        case 'floor': { // basalt slabs split by glowing cracks; the cracks follow two scales of noise so safe ground stays dark and readable
          Pat.flag(x, y, o, 'basalt'); o.s = o.s * .75 + .14;
          const r = ridge(x + 2.2, y + 8.1, .8), r2 = ridge(x * 1.02 + 30, y + 4, 2.3);
          if (r < .022) { o.m = 'blood'; o.s = .5 + (.022 - r) * 22; } else if (r < .05) o.s *= .55; else if (r2 < .012 && r < .16) { o.m = 'blood'; o.s = .4; }
          break; }
        case 'wall': o.m = 'basalt'; o.s = Pat.slope(x, y) * .55 + .08; break;
        case 'low': o.m = 'bone'; o.s = .35 + .5 * vn(x * 5, y * 5); break;
        case 'rock': o.m = 'basalt'; o.s = Pat.slope(x, y) * .7 + .1; if (ridge(x, y, 3) < .03) { o.m = 'blood'; o.s = .75; } break;
        case 'pit': Pat.lava(x, y, o, 'blood'); o.s = o.s * .7; break;
        default: o.m = 'sky'; o.s = .12 + .5 * vn((x + y) * .25, (x - y) * 1.1) * vn(x * .5, y * .5) + (o.hp > .994 ? .5 : 0);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'basalt'; o.s = .25; if (z < -.25) { o.m = 'blood'; o.s = .3; } return; }
      if (kind === 'low') { o.m = 'bone'; o.s = .4 + .3 * fr(u * 3); return; }
      Pat.rockface(u, z, o, 'basalt'); o.s = o.s * .8 + .05 + .15 * (z / 2);
      if (ridge(u, z, 2.1) < .028) { o.m = 'blood'; o.s = .75; o.raw = 1; }
    },
    props: [
      { spr: 'prop_eclipse_brazier', on: 'floor', near: 'wall', density: .06, r: .2, fps: 6, glow: true, light: ['#ff5040', 44, .6] },
      { spr: 'prop_bonespur', on: 'floor', density: .02, bake: true }, { spr: 'prop_ribs', on: 'wall', front: false, density: .05, bake: true },
    ],
    lights: { pit: ['#ff4030', 40, .4, .2] }, sparkle: { ramp: 'blood', col: '#ffe0a0', density: .01 },
    weather: { kind: 'ember', cols: ['#ff6a40', '#e02828', '#ffc880'], rate: 9 },
    mini: { floor: '#42283a', path: '#a01c28', wall: '#120a12', pit: '#e02828' },
  });
})();
