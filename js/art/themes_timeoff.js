// Lanternwitch — ACT 4B themes (B-side "Time Off"): airport (camp), paradise, aquarium, golf (+ skins golf_green / golf_sand /
// golf_tee), xmas, festival (NIGHT: paper lanterns), rainbow (Arc-en-Ciel Avenue over the clouds), grandma (two floors).
// Contract: the doc comment at the top of js/world.js.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  const rug = (x, y, c, o, m, edgeM, pat) => { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .12;
    const edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
    if (edge) { o.m = edgeM; o.s = .6 + .12 * hash(Math.floor(x * 8), Math.floor(y * 8)); } else { o.m = m; o.s = .45 + (pat ? pat(x, y) : 0) + (o.hp - .5) * .08; } };
  const iwall = (u, z, o, m, cap, opt = {}) => { o.m = m; o.s = .58 + .06 * vn(u * 2, z * 2) + (o.hp - .5) * .04;
    if (opt.panel && fr(u / opt.panel) < .05) o.s *= .8;
    if (z < .18) { o.m = cap; o.s = .35; } else if (z > o.hh - .12) { o.m = cap; o.s = .8; } };
  const SUN = { col: '#fff4d8', chance: .8, reach: 2.4, alpha: .16 };
  const SKY = ['#3a6ab0', '#5a8ad0', '#7aaae4', '#9cc8f0', '#c4e0f8', '#eef8ff'];
  // shallow sea / lake water over sand (walkable shallows are PATH in paradise)
  const shallow = (x, y, o, m) => { o.m = m; o.s = .45 + .25 * vn(x * 1.2, y * 2) + (Math.sin((x + y) * 8 + vn(x * 2, y * 2) * 6) > .88 ? .3 : 0) + (o.hp - .5) * .05; };

  // ======================================================================================== THRALL INTERNATIONAL AIRPORT (camp)
  LW.Themes.reg('airport', { portal: '#80c8ff',
    ramps: {
      terr: ['#4a4c52', '#64666c', '#7e8086', '#9a9ca0', '#b6b8ba', '#d0d2d2', '#eaeae8'],   // terrazzo
      carpet: ['#14244a', '#1c3264', '#28447e', '#365a98', '#4a72b0'],
      glass: SKY, steel: ['#2a3038', '#3c444e', '#525c68', '#6c7886', '#8a96a2', '#b0bac4'],
      dark: ['#0a0c10', '#12161a', '#1a2026'],
    },
    ambient: '#f0f0ec', bg: '#0a0c10', fogCol: '#4a5a6a', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.4, void: () => 2.4, low: () => .5, pit: () => -.2, rock: (x, y, c) => Pat.pillar(x, y, c, .28, 2.4, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'terr'; o.s = .62 + .06 * vn(x * 3, y * 3) + (o.hp > .9 ? .12 : o.hp < .1 ? -.1 : 0); if (fr(x / 3) < .03 || fr(y / 3) < .03) o.s -= .15; break;   // terrazzo with brass strips
        case 'path': rug(x, y, c, o, 'carpet', 'steel', (x, y) => fr(x * 2 + y) < .1 ? .15 : 0); break;
        case 'wall': if (c.dist <= 1) { o.m = 'steel'; o.s = .55; } else { o.m = 'dark'; o.s = .5; } break;
        case 'low': o.m = 'carpet'; o.s = .55; break;
        case 'rock': o.m = 'steel'; o.s = .75; break;
        case 'pit': { const t = Pat.track(x, y, c); o.m = 'steel'; o.s = fr(t.al * 3) < .12 ? .15 : .3 + .1 * vn(x * 3, y * 3); if (hash(Math.floor(x * 1.2), Math.floor(y * 1.2)) > .82 && Math.abs(fr(x * 1.2) - .5) < .3 && Math.abs(fr(y * 1.2) - .5) < .22) { o.m = 'carpet'; o.s = .45 + (Math.abs(fr(x * 1.2) - .5) > .26 ? -.2 : .15); } break; }   // baggage carousel: rubber slats, a stray suitcase
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'steel'; o.s = .5; return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'steel', .28, { base: .25, baseM: 'terr', cap: .1 }); if (Math.abs(z - 1.3) < .2 && o.f === 1) { o.m = 'carpet'; o.s = .55 + (Math.abs(z - 1.3) > .16 ? .3 : 0); o.raw = 1; } return; }   // steel columns with a gate sign
      if (kind === 'pit') { o.m = 'steel'; o.s = .4 + (fr(u * 2) < .1 ? .25 : 0) - (z < -.12 ? .15 : 0); return; }   // carousel skirting
      // floor-to-ceiling glass onto the apron: sky, and now and then a parked plane's tail
      if (z > .25 && z < o.hh - .2 && fr(u / 2.2) > .06) { o.m = 'glass'; o.s = .45 + .3 * (z / o.hh) + (fr((u - z) * .8) < .15 ? .2 : 0); o.raw = 1;
        const pu = fr(u / 11), tail = pu > .4 && pu < .5 && z < .3 + (pu - .4) * 14; if (tail && o.f === 1) { o.m = 'steel'; o.s = .85; o.raw = 0; } return; }
      iwall(u, z, o, 'steel', 'steel');
    },
    beams: Object.assign({}, SUN, { chance: 1, reach: 3 }),
    campfire: 'prop_departures', tent: 'prop_gateseats',
    props: [
      { spr: 'prop_luggage', on: 'floor', density: .02, r: .4 },
      { spr: 'prop_officeplant', on: 'floor', near: 'wall', density: .015, r: .3 },
      { spr: 'prop_gateseats', on: 'floor', near: 'wall', density: .012, r: .6 },
    ],
    weather: { kind: 'mote', cols: ['#ffffff', '#e0ecf8'], rate: 2 },
    mini: { floor: '#9a9ca0', path: '#365a98', wall: '#525c68', pit: '#12161a' },
  });

  // ======================================================================================== PARADISE
  // white prismatic sand that glints in every colour, turquoise shallows you can wade through (PATH), the deep blue beyond (pit /
  // void), palm groves on the dunes (wall tops), driftwood and towels (low), palms (rock)
  LW.Themes.reg('paradise', { portal: '#40e0d0',
    ramps: {
      sand: ['#a89c88', '#c2b8a4', '#d8d0be', '#e8e2d4', '#f4f0e6', '#fcfaf4', '#ffffff'],
      shallow: ['#3aa0a8', '#50bcc0', '#68d0cc', '#88e2d8', '#aaf0e4', '#d0fcf4'],
      deep: ['#0c3a6a', '#124a82', '#1a5c9c', '#2470b4', '#3a8ac8', '#5aa4d8'],
      palm: ['#0e3a1c', '#16502a', '#206a36', '#2e8444', '#40a054', '#5cba68'],
      trunk: ['#4a3420', '#644830', '#7e5e40', '#987652', '#b29066'],
      prism: ['#ff80b0', '#ffd060', '#80f0a0', '#80c0ff', '#d0a0ff'],
      towel: ['#801828', '#b02838', '#e04048', '#ff7070', '#ffb0a8'],
    },
    emissive: ['prism'],
    ambient: '#fff8ec', bg: '#1a5c9c', fogCol: '#a0d8e8', blend: .7, frontScale: .55, smooth: { wall: true },
    hgt: { wall: (x, y, c) => .9 + Pat.mound(x, y, c, .6, .5), void: () => -.35, low: () => .3, pit: () => -.35, rock: (x, y, c) => Pat.pillar(x, y, c, .14, 2.2, 0) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'sand'; o.s = .62 + .14 * vn(x * 1.7, y * 1.7) + .06 * vn(x * 6, y * 6); if (o.hp > .985) { o.m = 'prism'; o.s = hash(Math.floor(x * 13), Math.floor(y * 13)); } break;   // rainbow glints
        case 'path': shallow(x, y, o, 'shallow'); if (o.hp > .99) { o.m = 'prism'; o.s = .6; } break;
        case 'wall': { o.m = 'palm'; o.s = .3 + .55 * Pat.slope(x, y) + (vn(x * 4, y * 4) - .5) * .2; const f = fr(Math.atan2(fr(y * .7) - .5, fr(x * .7) - .5) * 1.3); if (f < .15) o.s += .2; break; }   // palm canopy
        case 'low': { o.m = hash(c.ix, c.iy) < .5 ? 'towel' : 'trunk'; const fy = y - c.iy; o.s = .55 + (o.m === 'towel' && fr(fy * 4) < .5 ? .2 : 0); break; }
        case 'rock': o.m = 'palm'; o.s = .65; break;
        case 'pit': shallow(x * .7, y * .7, o, 'deep'); break;
        default: shallow(x * .5, y * .5, o, 'deep'); o.s *= .9;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'rock') { o.m = 'trunk'; o.s = .45 + .3 * -LW.Pat.lat(c, o) * 2 + (fr(z * 4) < .2 ? -.15 : 0); return; }
      if (kind === 'pit' || kind === 'void') { o.m = 'shallow'; o.s = .4; return; }
      if (kind === 'low') { o.m = 'trunk'; o.s = .5; return; }
      o.m = 'sand'; o.s = .55 + .1 * vn(u * 3, z * 5); if (z > o.hh - .3) { o.m = 'palm'; o.s = .4; }
    },
    props: [
      { spr: ['prop_palm', 'prop_palm2'], on: 'wall', density: .16, bake: true, maxDist: 2 },
      { spr: 'prop_umbrella', on: 'floor', density: .012, r: .35 },
      { spr: 'prop_sandcastle', on: 'floor', density: .006, r: .3 },
      { spr: 'prop_shell', on: 'floor', density: .01 },
    ],
    sparkle: { ramp: 'shallow', col: '#ffffff', density: .012 },
    weather: { kind: 'mote', cols: ['#ffffff', '#fff0d0'], rate: 2 },
    mini: { floor: '#e8e2d4', path: '#68d0cc', wall: '#2e8444', pit: '#1a5c9c' },
  });

  // ======================================================================================== DEEP BLUE AQUARIUM
  // dark-blue halls lit by the tanks: every wall face is a glass tank full of water, weed, bubbles and swimming fish (emissive);
  // round column tanks (rock); benches (low). Upstairs (terraces) the rooftop lake: open water (pit) with fish swimming in it.
  const fishAt = (u, z, seed) => { // little fish silhouettes in a tank face: returns colour index or -1
    const cu = Math.floor(u / 1.1), cz = Math.floor(z / .45), h = hash(cu + seed, cz * 7 + 3); if (h < .55) return -1;
    const lu = fr(u / 1.1) - .35 - (h - .5) * .3, lz = fr(z / .45) - .5, body = lu * lu / .05 + lz * lz / .04 < 1, tail = lu > .2 && lu < .34 && Math.abs(lz) < (lu - .2) * 1.6;
    return body || tail ? ((h * 97) | 0) % 4 : -1; };
  LW.Themes.reg('aquarium', { portal: '#40c0ff',
    ramps: {
      floor: ['#16264a', '#1e325e', '#284072', '#344e88', '#425e9c', '#5470b0'],
      tank: ['#04304a', '#06405e', '#0a5476', '#106a8e', '#1a84a8', '#2aa0c0', '#48bcd8'],
      weed: ['#0a3a20', '#105030', '#186a40', '#248452'],
      fishO: ['#a03a08', '#e06010', '#ff9030', '#ffd080'], fishY: ['#a08008', '#e0c010', '#fff040', '#ffffa0'],
      fishB: ['#2040a0', '#4070e0', '#80b0ff', '#d0e8ff'], fishP: ['#a02070', '#e050a0', '#ff90d0', '#ffd0f0'],
      frame: ['#0c1218', '#182028', '#28323e', '#3c4856', '#56646e'],
      lake: ['#0a4a5a', '#106070', '#187a88', '#2496a0', '#38b0b8', '#60ccd0'],
      deck: ['#3a2c20', '#504030', '#6a5440', '#846a52', '#9c8064'],
      dark: ['#02060c', '#060c16', '#0a1220'],
    },
    emissive: ['tank', 'fishO', 'fishY', 'fishB', 'fishP', 'weed', 'lake'],
    ambient: '#c4daee', bg: '#02060c', fogCol: '#06304a', blend: 0, frontScale: .4, smooth: {},
    cliff: (u, z, c, o) => { o.m = 'tank'; o.s = .45 + .2 * vn(u * 2, z * 3); const f = fishAt(u, z, 41); if (f >= 0) { o.m = ['fishO', 'fishY', 'fishB', 'fishP'][f]; o.s = .7; } if (z > o.hh - .1 || z < .08) { o.m = 'frame'; o.s = .5; } o.raw = 1; },
    hgt: { wall: () => 2.3, void: () => 2.3, low: () => .45, pit: () => -.3, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5; return u * u + v * v < .17 ? 2.3 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'floor'; o.s = .45 + .1 * vn(x * 2, y * 2) + (o.hp - .5) * .05; { const w = Math.sin(x * 2.1 + Math.sin(y * 1.7) * 2) + Math.sin(y * 2.3 + x * .8); if (w > 1.5) o.s += .25; } break;   // caustic light ripples
        case 'path': Pat.planks(x, y, o, 'deck'); break;   // the lake boardwalk upstairs
        case 'wall': if (c.dist <= 1) { o.m = 'frame'; o.s = .45; } else { o.m = 'tank'; o.s = .3 + .2 * vn(x * 2, y * 2); } break;
        case 'low': o.m = 'frame'; o.s = .6; break;
        case 'rock': o.m = 'tank'; o.s = .6; break;
        case 'pit': shallow(x, y, o, 'lake'); break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'frame'; o.s = .45; return; }
      if (kind === 'pit') { o.m = 'frame'; o.s = .4; return; }
      // TANK walls (and the round column tanks): water, weed at the bottom, bubbles, fish
      o.m = 'tank'; o.s = .35 + .25 * (z / Math.max(.5, o.hh)) + .1 * vn(u * 1.5, z * 2); o.raw = 1;
      if (z < .5 + .3 * vn(u * 2, 3)) { o.m = 'weed'; o.s = .3 + .4 * vn(u * 5, z * 3); }
      const f = fishAt(u + (kind === 'rock' ? c.ix * 3 : 0), z, kind === 'rock' ? 11 : 3); if (f >= 0 && z > .3) { o.m = ['fishO', 'fishY', 'fishB', 'fishP'][f]; o.s = .7 + (o.hp - .5) * .2; }
      if (hash(Math.floor(u * 6), Math.floor(z * 6)) > .985) { o.m = 'tank'; o.s = 1; }   // bubbles
      if (z < .12 || z > o.hh - .1 || (kind === 'wall' && fr(u / 3) < .03)) { o.m = 'frame'; o.s = .45; o.raw = 0; }
    },
    props: [
      { spr: ['prop_fish', 'prop_fish2'], on: 'pit', density: .05, fps: 3, glow: true },
      { spr: 'prop_bench', on: 'floor', near: 'wall', density: .01, r: .4 },
      { spr: 'prop_coral', on: 'floor', near: 'wall', density: .02, r: .3 },
    ],
    lights: { wall: ['#40b0e0', 26, .22, .05], pit: ['#40c0d0', 22, .2, .04] },
    weather: { kind: 'mote', cols: ['#a0e0ff', '#ffffff'], rate: 4 },
    mini: { floor: '#1e325e', path: '#846a52', wall: '#106a8e', pit: '#2496a0' },
  });

  // ======================================================================================== SUNNY PINES GOLF CLUB (+ skins)
  // the ROUGH (floor) is long darker grass; FAIRWAYS (path) are mown in light/dark stripes; tree lines (wall tops + baked pines);
  // water hazards (pit); hedges (low); single trees (rock). Greens / bunkers / tees are SKINS on the template's nodes.
  const GRASS = { rough: ['#1c3a10', '#28501a', '#346624', '#427c2e', '#52923a', '#64a846'], fair: ['#3a7a22', '#4a922c', '#5aaa36', '#6cc242', '#80d650', '#98e864'],
    green: ['#4a9a30', '#5ab23a', '#6cc846', '#80dc54', '#96ee66', '#b0fa80'], sand: ['#a8946a', '#c0ae80', '#d4c498', '#e6d8b0', '#f4ead0'],
    trunk: ['#3a2818', '#503822', '#6a4c30'], flag: ['#801010', '#c02020', '#f04040', '#ff8080'], pole: ['#a0a0a0', '#d0d0d0', '#ffffff'], tee: ['#3c7a26', '#4c9030', '#5ca83a', '#6ec046', '#84d454'],
    water: ['#164a7a', '#1c5c92', '#2470aa', '#3088c0', '#48a2d4', '#70c0e8'], dark: ['#0a1408', '#101c0c', '#162410'], white: ['#c8c8c8', '#e8e8e8', '#ffffff'] };
  const mown = (x, y, o, m) => { o.m = m; const b = Math.floor((x + y) / 1.6); o.s = .5 + ((b & 1) ? .14 : -.04) + .06 * vn(x * 2, y * 2) + (o.hp - .5) * .04; };
  LW.Themes.reg('golf', { portal: '#ffffff',
    ramps: GRASS,
    ambient: '#fffcf0', bg: '#0a1408', fogCol: '#c0e0a0', blend: .6, frontScale: .55, smooth: { wall: true },
    cliff: (u, z, c, o) => { o.m = 'rough'; o.s = .35 + .2 * vn(u * 3, z * 3) + z * .1; },   // grassy banks between the terraces
    hgt: { wall: (x, y, c) => 1.1 + Pat.mound(x, y, c, .9, .6), void: () => 1.4, low: () => .5, pit: () => -.35, rock: (x, y, c) => Pat.dome(x, y, c, .42, 1.8) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'rough'; o.s = .4 + .2 * vn(x * 2.2, y * 2.2) + (o.hp > .92 ? .18 : o.hp < .08 ? -.15 : 0); break;
        case 'path': mown(x, y, o, 'fair'); break;
        case 'wall': o.m = 'rough'; o.s = .45 + .4 * Pat.slope(x, y) + (vn(x * 3, y * 3) - .5) * .25; break;   // treeline canopy
        case 'low': o.m = 'rough'; o.s = .6 + .2 * vn(x * 5, y * 5); break;
        case 'rock': o.m = 'rough'; o.s = .3 + .6 * Pat.slope(x, y); break;
        case 'pit': shallow(x, y, o, 'water'); break;
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'rock') { if (z < .5) { o.m = 'trunk'; o.s = .5; return; } o.m = 'rough'; o.s = .3 + .3 * vn(u * 4, z * 4); return; }
      if (kind === 'pit') { o.m = 'sand'; o.s = .45; return; }
      o.m = 'rough'; o.s = .3 + .25 * vn(u * 3, z * 4);
    },
    props: [
      { spr: ['prop_pine', 'prop_oaktree'], on: 'wall', density: .12, bake: true, maxDist: 2 },
      { spr: 'prop_golfball', on: 'floor', density: .008 },
      { spr: 'prop_golfsign', on: 'path', density: .002, r: .2 },
    ],
    sparkle: { ramp: 'water', col: '#ffffff', density: .008 },
    weather: { kind: 'leaf', cols: ['#80d650', '#5aaa36'], rate: 2 },
    mini: { floor: '#427c2e', path: '#6cc242', wall: '#1c3a10', pit: '#2470aa' },
  });
  // putting green: velvet-short bright grass, a faint mowing ring; the cup + flagstick on the 'post' cell
  LW.Themes.reg('golf_green', { ramps: GRASS, ambient: '#fffcf0', smooth: {},
    hgt: { rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v < .006) return 2.4; if (u > 0 && u < .42 && v > -.06 && v < .06) return 0; return (u > .02 && u < .4 && Math.abs(v) < .04) ? 0 : 0; } },
    top(kind, x, y, c, o) { if (kind === 'pit') { shallow(x, y, o, 'water'); return; }   // a water hazard
      if (kind === 'rock') { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v < .006) { o.m = 'pole'; o.s = .9; return; } if (u * u + v * v < .05) { o.m = 'dark'; o.s = .1; return; } }
      o.m = 'green'; o.s = .55 + .06 * vn(x * 3, y * 3) + (fr(Math.hypot(x - c.ix, y - c.iy) * .7) < .1 ? .06 : 0) + (o.hp - .5) * .03; },
    side(kind, u, z, c, o) { if (kind === 'rock') { if (z > 1.75) { o.m = 'flag'; o.s = .6 + (fr(z * 4) < .5 ? .15 : 0); o.raw = 1; } else { o.m = 'pole'; o.s = .8; } return; } if (kind === 'pit') { o.m = 'sand'; o.s = .4 + .1 * vn(u * 4, z * 8); return; } o.m = 'green'; o.s = .45; },
  });
  // a skin's pits = a water hazard, its posts (rock) = a ball washer on a pole
  const hazard = (kind, x, y, o) => { if (kind !== 'pit') return false; shallow(x, y, o, 'water'); return true; };
  const washer = (u, z, c, o) => { Pat.column(u, z, c, o, 'pole', .08, { base: .1, baseM: 'trunk', cap: 0 }); if (z > .7) { o.m = 'flag'; o.s = .5 + .3 * (.5 - Pat.lat(c, o)); } };
  const washerH = (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5; return Math.abs(u) < .14 && Math.abs(v) < .1 ? .95 : u * u + v * v < .0064 ? .7 : 0; };
  LW.Themes.reg('golf_sand', { ramps: GRASS, ambient: '#fffcf0', smooth: {}, hgt: { rock: washerH },
    top(kind, x, y, c, o) { if (hazard(kind, x, y, o)) return; if (kind === 'rock') { o.m = 'flag'; o.s = .7; return; } o.m = 'sand'; o.s = .6 + .1 * vn(x * 2, y * 2) + (fr((x - y) * 3) < .25 ? -.08 : 0) + (o.hp - .5) * .06; },   // raked
    side(kind, u, z, c, o) { if (kind === 'rock') return washer(u, z, c, o); o.m = 'sand'; o.s = .45 + .1 * vn(u * 4, z * 8); },
  });
  LW.Themes.reg('golf_tee', { ramps: GRASS, ambient: '#fffcf0', smooth: {}, hgt: { rock: washerH },
    top(kind, x, y, c, o) { if (hazard(kind, x, y, o)) return; if (kind === 'rock') { o.m = 'flag'; o.s = .7; return; } o.m = 'tee'; o.s = .55 + ((Math.floor(x * 1.5) + Math.floor(y * 1.5)) & 1 ? .1 : -.05); const u = fr(x * .5), v = fr(y * .5); if (Math.hypot(u - .5, v - .5) < .05) { o.m = 'white'; o.s = .9; } },   // checker-mown tee + markers
    side(kind, u, z, c, o) { if (kind === 'rock') return washer(u, z, c, o); if (kind === 'pit') { o.m = 'sand'; o.s = .4 + .1 * vn(u * 4, z * 8); return; } o.m = 'tee'; o.s = .4 + .08 * vn(u * 4, z * 6); },
  });

  // ======================================================================================== CHRISTMAS VILLAGE
  // blue-hour winter: snow everywhere (floor), snowy cobblestone streets (path), timber-and-plaster cottages strung with coloured
  // lights and warm windows (walls), fences and benches (low), little lit pines (rock), a frozen pond (pit)
  const BULBS = ['bR', 'bG', 'bY', 'bB'];
  LW.Themes.reg('xmas', { portal: '#ffd060',
    ramps: {
      snow: ['#5a6888', '#7684a4', '#94a2c0', '#b2c0da', '#d0dcee', '#eaf2fa', '#ffffff'],
      cobble: ['#4a4a58', '#5e5e6e', '#747486', '#8c8c9c', '#a6a6b4'],
      plaster: ['#7a6a5a', '#968470', '#b2a088', '#ccbca2', '#e4d6bc'],
      timber: ['#2a1a10', '#3e2818', '#543622', '#6a462c'],
      roof: ['#3a1418', '#521c22', '#6c262c', '#883238'],
      win: ['#803008', '#c06010', '#f0a030', '#ffd870', '#fff4c0'],
      pine: ['#0c2418', '#143424', '#1e4630', '#2a5a3e'],
      ice: ['#5a7aa0', '#7898bc', '#9cb8d6', '#c4daf0', '#e8f4ff'],
      bR: ['#801010', '#e02020', '#ff6060', '#ffc0c0'], bG: ['#106020', '#20c040', '#70ff90', '#d0ffd8'], bY: ['#806010', '#f0c020', '#ffe870', '#fffad0'], bB: ['#103080', '#2060e0', '#70a8ff', '#d0e4ff'],
      dark: ['#0a0c14', '#10141e', '#181c28'],
    },
    emissive: ['win', 'bR', 'bG', 'bY', 'bB'],
    ambient: '#8c96bc', bg: '#0a0c14', fogCol: '#2a3456', blend: .5, frontScale: .5, smooth: {},
    hgt: { wall: (x, y, c) => 2.6 + (c.h > .6 ? .5 : 0), void: () => 2.6, low: () => .45, pit: () => -.15, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.hypot(u, v); return d < .42 ? (.42 - d) / .42 * 2.2 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.snow(x, y, o, 'snow'); break;
        case 'path': Pat.cobble(x, y, o, 'cobble'); if (vn(x * 1.3 + 4, y * 1.3) > .58) { Pat.snow(x, y, o, 'snow'); o.s -= .1; } break;
        case 'wall': if (c.dist <= 1) { o.m = 'snow'; o.s = .8 + .1 * vn(x * 4, y * 4); } else { o.m = 'roof'; o.s = .45; if (vn(x * 2, y * 2) > .4) { o.m = 'snow'; o.s = .75; } } break;   // snow-laden roofs
        case 'low': Pat.snow(x, y, o, 'snow'); o.s += .05; break;
        case 'rock': { o.m = 'pine'; o.s = .3 + .5 * Pat.slope(x, y); if (o.hp > .9) { o.m = BULBS[(hash(Math.floor(x * 9), Math.floor(y * 9)) * 4) | 0]; o.s = .8; } else if (o.hp > .7) { o.m = 'snow'; o.s = .9; } break; }
        case 'pit': Pat.ice(x, y, o, 'ice'); break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'timber'; o.s = .5 + (fr(u * 3) < .2 ? .2 : 0); if (z > o.hh - .1) { o.m = 'snow'; o.s = .9; } return; }
      if (kind === 'rock') { o.m = 'pine'; o.s = .35 + .2 * vn(u * 6, z * 6); if (o.hp > .88) { o.m = BULBS[(hash(Math.floor(u * 7), Math.floor(z * 7)) * 4) | 0]; o.s = .8; } return; }
      if (kind === 'pit') { o.m = 'ice'; o.s = .4; return; }
      // a cottage wall: plaster between timbers, warm windows, a string of bulbs under the eaves (sagging between hooks)
      o.m = 'plaster'; o.s = .55 + .06 * vn(u * 3, z * 3); const tu = fr(u / 1.4);
      if (tu < .1 || fr(z / 1.3) < .07 || Math.abs(fr(u / 1.4 + z / 1.3) - .5) < .04) { o.m = 'timber'; o.s = .5; }
      if (z > .55 && z < 1.35 && fr(u / 2.8) > .3 && fr(u / 2.8) < .7 && hash(Math.floor(u / 2.8), c.iy) > .25) { const gx = fr(u / 2.8 * 4), gz = fr(z * 3); o.m = 'win'; o.s = (gx < .12 || gz < .12) ? .25 : .65 + .2 * (z < .9 ? 1 : 0); o.raw = 1; }
      const sag = o.hh - .32 - .1 * Math.sin(fr(u / 1.4) * Math.PI); if (Math.abs(z - sag) < .045) { o.m = 'timber'; o.s = .2; }
      if (Math.abs(z - sag + .06) < .06 && fr(u * 2.5) < .35) { o.m = BULBS[Math.floor(u * 2.5) & 3]; o.s = .9; o.raw = 1; }
      if (z < .14) { o.m = 'snow'; o.s = .75; }
    },
    lights: { wall: ['#ffc060', 30, .22, .07] },
    props: [
      { spr: 'prop_xmaslamp', on: 'path', near: 'wall', density: .02, light: ['#ffd080', 46, .6] },
      { spr: ['prop_snowpine1', 'prop_snowpine2'], on: 'void', density: .03, bake: true },
      { spr: 'prop_presents', on: 'floor', near: 'wall', density: .015, r: .3 },
      { spr: 'prop_snowman_prop', on: 'floor', density: .006, r: .3 },
    ],
    weather: { kind: 'snow', cols: ['#ffffff', '#e0ecff'], rate: 8 },
    mini: { floor: '#d0dcee', path: '#686876', wall: '#6c262c', pit: '#9cb8d6' },
  });

  // ======================================================================================== BALLOON FESTIVAL (night)
  // a summer-night meadow: dark grass, dirt walks and boardwalks lined with strings of paper lanterns in every colour (the light
  // comes from them), a lake (pit) dotted with floating lanterns, tethered hot-air balloons glowing from inside
  LW.Themes.reg('festival', { portal: '#ffb060',
    ramps: {
      grass: ['#0c2018', '#123024', '#1a402e', '#24523a', '#306446', '#3e7852', '#508c60'],
      dirt: ['#2a1e16', '#3c2c1e', '#503c28', '#644c34', '#7a5e40'],
      board: ['#2c1e10', '#40301a', '#564026', '#6e5432', '#866840'],
      lake: ['#060a1e', '#0c1430', '#141e44', '#1e2c5a', '#2a3c72'],
      tent: ['#4a1428', '#6a1c38', '#8c284c', '#b03862', '#d05078'], cream: ['#6a6058', '#9a9080', '#c8c0a8', '#ece4d0'],
      hedge: ['#061410', '#0a1e16', '#10281e', '#183626', '#204430'],
      lanR: ['#802010', '#e04020', '#ff8040', '#ffd0a0'], lanY: ['#806010', '#f0b020', '#ffe070', '#fff8d0'], lanP: ['#801050', '#e040a0', '#ff90d0', '#ffd8f0'], lanB: ['#104080', '#2090e0', '#80d0ff', '#d8f4ff'],
      dark: ['#04040c', '#080816', '#0c0c20'],
    },
    emissive: ['lanR', 'lanY', 'lanP', 'lanB'],
    ambient: '#9a94c8', bg: '#0a0a22', fogCol: '#1a1a40', blend: .5, frontScale: .5, smooth: { wall: true },
    hgt: { wall: (x, y, c) => 1 + Pat.mound(x, y, c, .7, .6), void: () => 1, low: () => .5, pit: () => -.3, rock: (x, y, c) => Math.hypot(x - c.ix - .5, y - c.iy - .5) < .42 ? .5 : 0 },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'grass'); o.s = o.s * .85 + .12; if (o.hp > .992) { o.m = ['lanR', 'lanY', 'lanP', 'lanB'][(o.hp * 4000) & 3]; o.s = .3; } break;   // a confetti speck here and there
        case 'path': { const t = Pat.track(x, y, c); if (vn(x * .3, y * .3) > .5) Pat.planks(t.ac, t.al, o, 'board'); else Pat.dirt(x, y, o, 'dirt'); break; }
        case 'wall': case 'void': o.m = 'hedge'; o.s = .3 + .5 * Pat.slope(x, y) + .15 * vn(x * 2, y * 2); if (o.hp > .985) { o.m = ['lanY', 'lanP'][(o.hp * 997) & 1]; o.s = .7; } break;   // dark hedgerows with fairy lights tucked in
        case 'low': { const st = fr((x + y) * 1.4) < .5; o.m = st ? 'tent' : 'cream'; o.s = st ? .65 : .7; o.s += .2 * Pat.slope(x, y); break; }   // striped stall awnings
        case 'rock': { Pat.planks(x * 2, y * 2, o, 'board'); o.s += .08; if (Math.abs(Math.hypot(x - c.ix - .5, y - c.iy - .5) - .36) < .04) { o.m = 'tent'; o.s = .6; } break; }   // the launch pads under the balloons: planked, a painted ring
        case 'pit': Pat.water(x, y, o, 'lake'); if (o.hp > .99) { o.m = ['lanR', 'lanY', 'lanP', 'lanB'][(o.hp * 4000) & 3]; o.s = .7; } break;   // reflected lantern sparks
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { const st = fr(u * 1.4) < .5; o.m = st ? 'tent' : 'cream'; o.s = .45; if (z > o.hh - .12) { o.s = .7; } else if (z < o.hh - .3) { o.m = 'board'; o.s = .3 + (fr(u * 3) < .2 ? .2 : 0); } return; }   // awning, fringe, the counter under it
      if (kind === 'rock') { Pat.planks(u * 2, z * 3, o, 'board'); o.s = o.s * .8 + .3 * (.5 - Pat.lat(c, o)) * .5; if (Math.abs(z - .3) < .04) { o.m = 'tent'; o.s = .55; } return; }   // planked drum, a bunting band
      if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'dirt'); o.s *= z < -.15 ? .6 : .85; return; }
      o.m = 'hedge'; o.s = .25 + .25 * vn(u * 3, z * 3);
    },
    props: [
      { spr: ['prop_bigballoon_red', 'prop_bigballoon_blue', 'prop_bigballoon_green', 'prop_bigballoon_sun'], on: 'rock', density: 1, center: true, glow: true, light: ['#ffa040', 70, .6] },   // the launch field
      { spr: ['prop_paperlantern_r', 'prop_paperlantern_y', 'prop_paperlantern_p', 'prop_paperlantern_b'], on: 'path', density: .05, glow: true, light: ['#ffa050', 48, .7] },
      { spr: ['prop_paperlantern_r', 'prop_paperlantern_y', 'prop_paperlantern_p', 'prop_paperlantern_b'], on: 'floor', density: .02, glow: true, light: ['#ff80c0', 44, .6] },
      { spr: 'prop_floatlantern', on: 'pit', density: .05, glow: true, fps: 2, light: ['#ffb050', 22, .4] },
      { spr: ['prop_bigballoon_sun', 'prop_bigballoon_blue', 'prop_hotairballoon'], on: 'wall', density: .006, glow: true, z: 2.5, light: ['#ff9040', 60, .45] },   // balloons already up, drifting over the hedges
      { spr: 'prop_foodstall', on: 'floor', near: 'wall', density: .014, r: .6, light: ['#ffd080', 40, .5] },
    ],
    railing: { over: ['wall', 'void'], cols: ['#2a2030', '#4a3a40'], bulbs: ['#ff5040', '#ffd040', '#ff60c0', '#40b0ff', '#80ff80'] },   // strings of coloured bulbs all round the field
    weather: { kind: 'ember', cols: ['#ffd080', '#ff90c0', '#80d0ff'], rate: 4 },
    mini: { floor: '#306446', path: '#644c34', wall: '#183626', pit: '#1e2c5a' },
  });


  // ======================================================================================== ARC-EN-CIEL AVENUE (over the clouds)
  // a rainbow-striped road (path) winding between fluffy cloud islands (floor), the open sky far below (pit / void / walls are drops)
  const BANDS = ['rR', 'rO', 'rY', 'rG', 'rB', 'rV'];
  LW.Themes.reg('rainbow', { portal: '#ff80ff',
    ramps: {
      cloud: ['#9aa4c8', '#b2bcdc', '#c8d0ea', '#dce2f4', '#ecf0fa', '#f8faff', '#ffffff'],
      sky: ['#5aa0e0', '#70b0ea', '#88c0f2', '#a0d0f8', '#bce0fc', '#d8eeff'],
      rR: ['#a01830', '#e03040', '#ff6070', '#ffa0a8'], rO: ['#a05010', '#f08020', '#ffb050', '#ffd8a0'], rY: ['#a08010', '#f0d020', '#fff060', '#fffab0'],
      rG: ['#208030', '#40c050', '#80f080', '#c0ffc0'], rB: ['#2050a0', '#4080e0', '#80b8ff', '#c0dcff'], rV: ['#6030a0', '#9050e0', '#c090ff', '#e8d0ff'],
      star: ['#fff8d0', '#ffffff'],
    },
    emissive: ['rR', 'rO', 'rY', 'rG', 'rB', 'rV'],
    ambient: '#fff8ff', bg: '#88c0f2', fogCol: '#c0e0ff', blend: .4, frontScale: 1, smooth: { wall: true }, chasm: true, falls: false,   // pits: open sky under the clouds
    hgt: { wall: () => -1.2, void: () => -1.2, pit: () => -1.2, low: () => .45, rock: (x, y, c) => Pat.dome(x, y, c, .42, 1) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'cloud'; o.s = .62 + .2 * vn(x * 1.4, y * 1.4) + .1 * vn(x * 4, y * 4); break;
        case 'path': { const t = Pat.track(x, y, c), b = Math.floor(fr(t.ac * .5 + .5) * 6); o.m = BANDS[Math.max(0, Math.min(5, b))]; o.s = .55 + .1 * vn(x * 3, y * 3) + (fr(t.al * .8) < .06 ? .25 : 0); if (o.hp > .995) { o.m = 'star'; o.s = 1; } break; }
        case 'low': case 'rock': o.m = 'cloud'; o.s = .4 + .55 * Pat.slope(x, y); break;
        default: { o.m = 'sky'; o.s = .3 + .4 * vn(x * .25, y * .25); const cl = vn(x * .15 + 3, y * .15) + .4 * vn(x * .5, y * .5); if (cl > .75) { o.m = 'cloud'; o.s = .5 + .3 * (cl - .75); } }
      }
    },
    side(kind, u, z, c, o) { if (z < 0) { o.m = 'cloud'; o.s = .55 + .2 * vn(u * 3, z * 4) + z * .2; return; } if (kind === 'rock') { o.m = 'cloud'; o.s = .5 + .4 * (.5 - Pat.lat(c, o)) + .12 * vn(u * 5, z * 5); return; }   // a puff of cloud, rounded
      o.m = 'cloud'; o.s = .65 + .2 * vn(u * 3, z * 3); },
    props: [
      { spr: 'prop_cloud', on: 'void', density: .012, bake: true },
      { spr: 'prop_rainbowpost', on: 'floor', near: 'wall', density: .015, glow: true, light: ['#ff90ff', 30, .35] },
      { spr: 'prop_skyflower', on: 'floor', density: .03, bake: true },
    ],
    sparkle: { ramp: 'cloud', col: '#ffffff', density: .006 },
    weather: { kind: 'mote', cols: ['#ff9090', '#fff080', '#80ff90', '#80c0ff', '#d090ff'], rate: 5 },
    mini: { floor: '#dce2f4', path: '#ff6070', wall: '#88c0f2', pit: '#88c0f2' },
  });

  // ======================================================================================== GRANDMA'S HOUSE (two floors)
  // a cosy old house: honey parquet, floral rugs (path), rose wallpaper over a wainscot, framed photos, lace curtains in sunny
  // windows, armchairs + side tables (low), grandfather clocks (rock)
  LW.Themes.reg('grandma', { portal: '#ffb0c0',
    ramps: {
      parquet: ['#3a2410', '#543618', '#6e4822', '#885c2e', '#a2723c', '#bc8a4e'],
      rug: ['#4a1828', '#6a2438', '#8c344a', '#ae4a5e', '#cc6676', '#e48c98'],
      rugB: ['#1c3a2a', '#2a5038', '#3a6a4a', '#4e845c'],
      paper: ['#6a5a52', '#8a786c', '#aa988a', '#c8b6a6', '#e2d2c0', '#f4e8d8'],
      rose: ['#80303c', '#b04454', '#d46470', '#f08c94'],
      wood: ['#2a180c', '#3e2414', '#56341e', '#6e4428', '#865634'],
      glass: ['#c0d8e8', '#d8ecf8', '#f0faff', '#ffffff'],
      dark: ['#0e0a08', '#18120e', '#221a14'],
    },
    ambient: '#f4e8dc', bg: '#0e0a08', fogCol: '#3a2a20', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2, void: () => 2, low: () => .55, pit: () => -.3, rock: (x, y, c) => { const u = Math.abs(x - c.ix - .5), v = Math.abs(y - c.iy - .5); return u < .28 && v < .2 ? 2 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.planks(x * 1.3, y * 1.3, o, 'parquet'); o.s += .05; break;   // honey floorboards
        case 'path': rug(x, y, c, o, 'rug', 'rugB', (x, y) => { const a = Math.hypot(fr(x) - .5, fr(y) - .5); return a < .15 ? .3 : a < .22 ? -.1 : (fr((x + y) * 2) < .15 ? .1 : 0); }); break;   // floral rug
        case 'wall': if (c.dist <= 1) { o.m = 'wood'; o.s = .55; } else { o.m = 'dark'; o.s = .5; } break;
        case 'low': o.m = hash(c.ix, c.iy) < .5 ? 'rose' : 'wood'; o.s = .55 + .2 * vn(x * 4, y * 4); break;
        case 'rock': o.m = 'wood'; o.s = .7; break;
        case 'pit': Pat.planks(x * 1.4, y * 1.4, o, 'wood'); o.s *= .45; if (vn(x * 2.6, y * 2.6) > .62) { o.m = hash(Math.floor(x * 4), Math.floor(y * 4)) > .5 ? 'rose' : 'glass'; o.s = .35 + .3 * vn(x * 9, y * 9); } break;   // the cellar hatch open: shelves of jam jars down there
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'rose'; o.s = .45 + (fr(u * 2) < .2 ? .15 : 0); if (z < .15) { o.m = 'wood'; o.s = .4; } return; }
      if (kind === 'rock') { o.m = 'wood'; o.s = .45 + .25 * -LW.Pat.lat(c, o) * 2 + (fr(z * 5) < .06 ? -.15 : 0); if (z > 1.3 && z < 1.7) { o.m = 'glass'; o.s = .8; } if (z > .2 && z < 1.1 && Math.abs(Pat.lat(c, o) + .25) < .03) { o.m = 'rose'; o.s = .6; } return; }   // grandfather clock face, brass pendulum slot
      if (kind === 'pit') { Pat.planks(u * 2, z * 3, o, 'wood'); o.s *= .6; return; }   // grandfather clock face
      if (z < .7) { o.m = 'wood'; o.s = .45 + (fr(u * 1.5) < .06 ? -.15 : .05); if (z > .62) o.s = .75; return; }   // wainscot
      o.m = 'paper'; o.s = .6 + .05 * vn(u * 3, z * 3); const a = fr(u * 2.2), b = fr(z * 2.2 + (Math.floor(u * 2.2) & 1) * .5); if (Math.hypot(a - .5, b - .5) < .14) { o.m = 'rose'; o.s = .55; }
      if (o.f === 1 && o.hh > 1.5) { const pu = fr(u / 3.2); if (pu > .35 && pu < .65 && z > 1 && z < 1.7) { o.m = (pu < .38 || pu > .62 || z < 1.04 || z > 1.66) ? 'wood' : 'glass'; o.s = o.m === 'glass' ? .6 + .3 * (fr((u - z) * 2) < .3 ? 1 : 0) : .5; o.raw = o.m === 'glass' ? 1 : 0; }
        if (pu > .08 && pu < .22 && z > 1.1 && z < 1.45) { o.m = (pu < .1 || pu > .2 || z < 1.13 || z > 1.42) ? 'wood' : 'rose'; o.s = .45; } }   // framed photos
      if (z > o.hh - .1) { o.m = 'wood'; o.s = .7; }
    },
    
    props: [
      { spr: 'prop_armchair', on: 'floor', near: 'wall', density: .015, r: .4 },
      { spr: 'prop_cookiejar', on: 'floor', near: 'wall', density: .01, r: .25 },
      { spr: 'prop_catbed', on: 'floor', near: 'wall', density: .01, r: .3 },
      { spr: 'prop_lamp', on: 'floor', near: 'wall', density: .01, r: .2, light: ['#ffd8a0', 30, .35] },
      { spr: 'prop_yarnball', on: 'floor', density: .01 },
    ],
    weather: { kind: 'mote', cols: ['#fff0d8', '#e0c8a8'], rate: 2 },
    mini: { floor: '#885c2e', path: '#ae4a5e', wall: '#56341e', pit: '#18120e' },
  });
})();
