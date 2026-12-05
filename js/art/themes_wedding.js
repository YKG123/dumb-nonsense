// Lanternwitch — ACT 8B themes (B-side "The Wedding"): pavilion (camp: white + blue mosaic, sunny windows), monument (a + plaza of
// pale stone round HIS statue), wintersiege (a snowy fortress hill: stone + timber palisades, the hybrid look), armada (airship decks
// over the clouds), balcony (balconies high on a tower, the city far below), library, ballroom (not the casino: a parquet floor with
// an inlaid compass star, white-and-gold boiserie, mirrors, chandeliers), oratory (the wedding chapel: roses, crimson, candles).
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  const SUN = { col: '#fff4d8', chance: .9, reach: 2.6, alpha: .16 };
  const rug = (x, y, c, o, m, edgeM, pat) => { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .12;
    const edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
    if (edge) { o.m = edgeM; o.s = .65; } else { o.m = m; o.s = .45 + (pat ? pat(x, y) : 0) + (o.hp - .5) * .08; } };
  // a white + cobalt mosaic: tiles of ~1/4 tile, an 8-fold star medallion every 4 tiles, a running border of blue
  const mosaic = (x, y, o) => { const X = fr(x / 4) * 4 - 2, Y = fr(y / 4) * 4 - 2, r = Math.hypot(X, Y), a = Math.atan2(Y, X), star = r < 1.1 + .45 * Math.cos(a * 8);
    const tx = Math.floor(x * 4), ty = Math.floor(y * 4), grout = fr(x * 4) < .12 || fr(y * 4) < .12;
    o.m = star ? (r < .4 ? 'gold' : 'cobalt') : (Math.abs(X) > 1.8 || Math.abs(Y) > 1.8) ? 'cobalt' : 'white'; o.s = .65 + .15 * hash(tx, ty) + (grout ? -.25 : 0);
    if (!star && Math.abs(Math.abs(X) - Math.abs(Y)) < .12) { o.m = 'cobalt'; o.s = .55; } };

  // ======================================================================================== THE WEDDING PAVILION (camp)
  LW.Themes.reg('pavilion', { portal: '#80b0ff',
    ramps: {
      white: ['#8a8c94', '#a8aab2', '#c4c6cc', '#dcdee2', '#eef0f2', '#ffffff'],
      cobalt: ['#0c1e5a', '#142c80', '#1e3ea8', '#3058cc', '#5a80e8'],
      gold: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'],
      sky: ['#6aa0d8', '#8cbce8', '#b0d4f4', '#d8ecff', '#f4fbff'],
      dark: ['#0a0c14', '#12141e', '#1a1c28'],
    },
    ambient: '#fffcf6', bg: '#0a0c14', fogCol: '#6a80a8', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.4, void: () => 2.4, low: () => .5, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .26, 2.4, .25) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': mosaic(x, y, o); break;
        case 'wall': if (c.dist <= 1) { o.m = 'white'; o.s = .8; } else { o.m = 'cobalt'; o.s = .35; } break;
        case 'low': o.m = 'white'; o.s = .75; break;
        case 'rock': o.m = 'white'; o.s = .9; break;
        case 'pit': Pat.water(x, y, o, 'cobalt'); o.s = o.s * .9 + .1; if (o.hp > .99) { o.m = 'gold'; o.s = .9; } break;   // cobalt-tiled reflecting pool, coins tossed in
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'rock') { Pat.column(u, z, c, o, 'white', .26, { flutes: 4, base: .25, baseM: 'gold', cap: .16, capM: 'gold', s: .7 }); return; }   // fluted white columns, gilt base + capital
      if (kind === 'pit') { o.m = 'white'; o.s = .6 + .1 * hash(Math.floor(u * 4), Math.floor(z * 8)) - (fr(u * 4) < .08 ? .2 : 0); if (z < -.12) { o.m = 'cobalt'; o.s = .45; } return; }
      if (kind === 'low') { o.m = 'cobalt'; o.s = .5; return; }
      o.m = 'white'; o.s = .7; const wu = fr(u / 2.2) - .5; if (Math.abs(wu) < .3 && z > .5 && z < o.hh - .3 && o.f === 1) { o.m = 'sky'; o.s = .45 + .4 * (z / o.hh) + (fr((u - z) * 1.2) < .2 ? .15 : 0); o.raw = 1; if (Math.abs(wu) > .26 || (z > 1.6 && Math.abs(Math.hypot(wu, z - 1.6) - .3) < .04)) { o.m = 'gold'; o.s = .7; o.raw = 0; } }   // tall arched sunny windows
      if (z < .3) { o.m = 'cobalt'; o.s = .5; } if (z > o.hh - .12) { o.m = 'gold'; o.s = .7; }
    },
    beams: Object.assign({}, SUN, { chance: 1 }),
    campfire: 'prop_weddingcake', tent: 'prop_giftpile',
    props: [
      { spr: 'prop_flowerpot', on: 'floor', near: 'wall', density: .02, r: .25 },
      { spr: 'prop_giftpile', on: 'floor', near: 'wall', density: .01, r: .4 },
    ],
    weather: { kind: 'leaf', cols: ['#ffffff', '#ffd0e0'], rate: 4 },
    mini: { floor: '#dcdee2', path: '#3058cc', wall: '#1e3ea8', pit: '#12141e' },
  });

  // ======================================================================================== MONUMENT SQUARE
  // a grand plus-shaped plaza of pale granite setts with a red carpet procession, colonnaded edges, banners of the groom; HIS statue in
  // the middle (landmark 'vamp_statue')
  LW.Themes.reg('monument', { portal: '#ff5060',
    ramps: {
      granite: ['#4a4a52', '#626270', '#7c7c8a', '#9696a4', '#b0b0bc', '#c8c8d2'],
      carpet: ['#3a0810', '#5a0c18', '#7a1422', '#9a2030', '#ba3040'],
      gold: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'],
      hedge: ['#0e2a14', '#163e1e', '#205428', '#2c6a34'],
      sky: ['#5a8ac0', '#7aa6d6', '#9cc2ea'],
      dark: ['#0a0a0e', '#121218', '#1a1a22'],
    },
    ambient: '#f4f0ec', bg: '#0a0a0e', fogCol: '#6a7080', blend: .3, frontScale: .55, smooth: {},
    hgt: { wall: () => 2.8, void: () => 2.8, low: () => .6, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .28, 2.8, .3) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.cobble(x * 1.2, y * 1.2, o, 'granite'); o.s += .15; break;
        case 'path': rug(x, y, c, o, 'carpet', 'gold', (x, y) => fr((x + y) * 2) < .15 ? .1 : 0); break;
        case 'wall': if (c.dist <= 1) { o.m = 'granite'; o.s = .85; } else { o.m = 'hedge'; o.s = .4 + .2 * vn(x * 3, y * 3); } break;
        case 'low': o.m = 'hedge'; o.s = .5 + .2 * vn(x * 5, y * 5); break;
        case 'rock': o.m = 'granite'; o.s = .9; break;
        case 'pit': Pat.water(x, y, o, 'sky'); break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'rock') { Pat.column(u, z, c, o, 'granite', .28, { flutes: 5, base: .3, cap: .3, capM: 'gold', s: .7 }); return; }
      if (kind === 'low') { o.m = 'hedge'; o.s = .45; return; }
      o.m = 'granite'; o.s = .6 + .05 * vn(u * 2, z * 2); if (fr(u / 1.5) < .1) o.s = .8;   // pilasters
      if (fr(u / 3) > .4 && fr(u / 3) < .6 && z > .8 && z < 2.4) { o.m = 'carpet'; o.s = .5 + (fr(z * 3) < .1 ? .3 : 0); if (Math.abs(fr(u / 3) - .5) < .03 && Math.abs(z - 1.8) < .2) { o.m = 'gold'; o.s = .8; } }   // banners
      if (z > o.hh - .25) { o.m = 'gold'; o.s = .6; }
    },
    props: [
      { spr: 'prop_brazier', on: 'floor', near: 'wall', density: .012, r: .3, light: ['#ff9040', 40, .5] },
      { spr: 'prop_flowerpot', on: 'path', near: 'wall', density: .02, r: .25 },
      { spr: 'prop_banner_red', on: 'floor', near: 'wall', density: .012 },
    ],
    weather: { kind: 'leaf', cols: ['#ffffff', '#ff90b0'], rate: 4 },
    mini: { floor: '#9696a4', path: '#9a2030', wall: '#2c6a34', pit: '#7aa6d6' },
  });

  // ======================================================================================== THE WINTER SIEGE
  // a snowy hillside fortress: trodden snow (floor), cleared flagstone roads (path), grey stone curtain walls AND sharpened timber
  // palisades (walls: stone below, timber stakes above, stakes on their own where the wall is thin), snowy terraces, braziers
  LW.Themes.reg('wintersiege', { portal: '#a0d0ff',
    ramps: {
      snow: ['#6a7894', '#8a96b0', '#a8b4ca', '#c4d0e2', '#dce6f2', '#f0f6fc', '#ffffff'],
      flag: ['#3a3e48', '#4e525e', '#646876', '#7c808e'],
      stone: ['#2e323c', '#40444e', '#545862', '#6a6e78', '#82868e'],
      timber: ['#2a1a0c', '#3e2814', '#54381e', '#6a4a28', '#825e34'],
      fire: ['#801808', '#d04010', '#ff8a30', '#ffd080'],
      dark: ['#06080c', '#0c0e14', '#12161c'],
    },
    emissive: ['fire'],
    ambient: '#c4ccdc', bg: '#06080c', fogCol: '#5a6a80', blend: .5, frontScale: .6, smooth: {},
    fog: { col: '#e0e8f4', alpha: .14, base: .04, scale: .8, drift: [10, 3] },
    cliff: (u, z, c, o) => { const r = Math.floor(z * 2.4), id = Math.floor(u * 1.2 + (r & 1) * .5); o.m = 'stone'; o.s = .4 + .3 * hash(id, r) - (fr(z * 2.4) < .12 ? .2 : 0); if (z > o.hh - .15) { o.m = 'snow'; o.s = .85; } },
    hgt: { wall: (x, y, c) => 2.2 + (c.dist <= 1 ? .7 * (fr(x * 2.5) < .5 ? 1 : .6) : 0), void: () => 2.2, low: () => .55, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .18, 2, .1) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.snow(x, y, o, 'snow'); break;
        case 'path': Pat.flag(x, y, o, 'flag'); if (vn(x * 1.3, y * 1.3) > .6) { Pat.snow(x, y, o, 'snow'); o.s -= .1; } break;
        case 'wall': if (c.dist <= 1) { o.m = 'timber'; o.s = .5 + (fr(x * 2.5) < .5 ? .2 : 0); } else { Pat.snow(x, y, o, 'snow'); o.s -= .05; } break;   // palisade stake tops / snowy wall walks
        case 'low': o.m = 'timber'; o.s = .5; break;
        case 'rock': o.m = 'timber'; o.s = .65; break;
        case 'pit': Pat.ice(x, y, o, 'snow'); o.s *= .8; break;
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'timber'; o.s = .45 + (fr(u * 4) < .2 ? -.15 : 0); if (z > o.hh - .08) { o.m = 'snow'; o.s = .9; } return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'timber', .18, { base: .1, baseM: 'stone', cap: .1, capM: 'snow' }); if (z > .1 && z < o.hh - .1 && vn(u * 9, z * 1.5) > .66) o.s -= .15; return; }   // timber posts: bark streaks, snow on top
      if (kind === 'pit') { Pat.brick(u, z + 2, o, 'stone'); o.s *= .8; if (z > -.06) { o.m = 'snow'; o.s = .8; } return; }   // stone well-lip under snow
      // stone curtain wall below, sharpened timber palisade above
      if (z < 1.4) { const r = Math.floor(z * 2.4), id = Math.floor(u * 1.2 + (r & 1) * .5); o.m = 'stone'; o.s = .4 + .3 * hash(id, r) - (fr(z * 2.4) < .12 ? .2 : 0); if (vn(u * 2, z * 2) > .7) { o.m = 'snow'; o.s = .8; } return; }
      const st = fr(u * 2.5); o.m = 'timber'; o.s = .4 + .3 * (1 - Math.abs(st - .5) * 2) + (st < .08 ? -.2 : 0); if (z > o.hh - .3 * (1 - Math.abs(st - .5) * 2)) { o.m = 'dark'; o.s = .2; }
      if (Math.abs(z - 1.9) < .05) { o.m = 'stone'; o.s = .3; }   // a lashing band
    },
    props: [
      { spr: 'prop_brazier', on: 'floor', near: 'wall', density: .015, r: .3, light: ['#ff9040', 44, .55] },
      { spr: ['prop_snowpine1', 'prop_snowpine2'], on: 'void', density: .03, bake: true },
      { spr: 'prop_stakes', on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_banner_red', on: 'floor', near: 'wall', density: .008 },
    ],
    weather: { kind: 'snow', cols: ['#ffffff', '#e0ecff'], rate: 12 },
    mini: { floor: '#dce6f2', path: '#646876', wall: '#54381e', pit: '#a8b4ca' },
  });

  // ======================================================================================== THE ARMADA
  // airships in the sky: planked decks (floor), brass-and-crimson trim (path: deck runners), the hull and gunwales (walls), the sky
  // and clouds below (void / pit drop away), masts (rock), cannon (low)
  LW.Themes.reg('armada', { portal: '#ff6070',
    ramps: {
      deck: ['#3a2410', '#543418', '#6e4622', '#88582c', '#a26c38', '#bc8248'],
      hull: ['#1a0c08', '#2a140c', '#3e1e12', '#542a18'],
      crimson: ['#3a0810', '#6a0c18', '#9a1424', '#c82030'],
      brass: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'],
      sky: ['#5a8ac8', '#76a2d8', '#94bce6', '#b4d2f0', '#d6e8fa'],
      cloud: ['#a8b4c8', '#c8d0e0', '#e4e8f2', '#ffffff'],
      dark: ['#06080c', '#0c0e14'],
    },
    ambient: '#f4f0ec', bg: '#76a2d8', fogCol: '#b4d2f0', blend: .3, frontScale: .7, smooth: {}, chasm: true, falls: false,   // pits: open sky between the sky-ships (air, not water: no waterfalls off the quarterdeck)
    hgt: { wall: () => .9, void: () => -2.5, low: () => .55, pit: () => -2.5, rock: (x, y, c) => Pat.pillar(x, y, c, .16, 3.4, .25) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.planks(x, y, o, 'deck'); break;
        case 'path': { const t = Pat.track(x, y, c); Pat.planks(t.al, t.ac * 1.2, o, 'deck'); o.s += .1; if (Math.abs(fr(t.ac * .5) - .5) > .42) { o.m = 'brass'; o.s = .6; } break; }
        case 'wall': o.m = 'crimson'; o.s = .55; { const fx = fr(x), fy = fr(y); if (fx < .15 || fy < .15) { o.m = 'brass'; o.s = .65; } } break;   // gunwale caps
        case 'low': { const a = fr(x * 3), b = fr(y * 3); o.m = 'deck'; o.s = a < .2 || b < .2 ? .65 : .15; break; }   // cargo hatch gratings
        case 'rock': o.m = 'deck'; o.s = .7; break;
        default: { o.m = 'sky'; o.s = .3 + .4 * vn(x * .2, y * .2); const cl = vn(x * .12 + 3, y * .12) + .4 * vn(x * .4, y * .4); if (cl > .72) { o.m = 'cloud'; o.s = .4 + .6 * (cl - .72); } }
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'void' || kind === 'pit') { o.m = 'hull'; o.s = .35 + .2 * (fr(z * 2) < .5 ? 1 : 0) + .1 * vn(u * 2, z); if (z < -1.8) { o.m = 'crimson'; o.s = .4; } if (Math.abs(z + .7) < .2 && fr(u * 1.2) < .3) { o.m = 'dark'; o.s = .3; } return; }   // hull planking + gunports below the deck line
      if (kind === 'low') { o.m = 'deck'; o.s = .4 + (fr(u * 2) < .1 ? -.2 : 0); return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'deck', .16, { base: .25, baseM: 'hull', cap: 0 }); if (fr(z * 1.6) < .05) { o.m = 'brass'; o.s = .7; } if (z > 2.4 && z < 3) { o.m = 'cloud'; o.s = .8 - .2 * (z - 2.4); } return; }   // mast: brass hoops, furled sail   // mast + furled sail
      o.m = 'crimson'; o.s = .5; if (z > o.hh - .12) { o.m = 'brass'; o.s = .7; }
    },
    props: [
      { spr: 'prop_shipmast', on: 'rock', density: 1, center: true, fps: 1.2 },   // every mast post carries its full rig of sails
      { spr: 'prop_biggun', on: 'floor', near: 'wall', density: .045, r: .5 },
      { spr: 'prop_cannon', on: 'floor', near: 'wall', density: .015, r: .35 },
      { spr: 'prop_rope', on: 'floor', density: .012 },
      { spr: 'prop_cloud', on: 'void', density: .012, bake: true },
    ],
    propellers: { z: -.35, fps: 16 },   // twin screws off every stern + engine pods on the bigger decks (js/world.js)
    railing: { over: ['pit', 'void'], style: 'balusters', cols: ['#3a0810', '#9a1424', '#f8d050'], path: { style: 'rope', cols: ['#3a2410', '#c8b080', '#a26c38'] } },   // gilded crimson gunwales on the decks, rope rails on the gangplanks
    weather: { kind: 'mote', cols: ['#ffffff', '#e0ecff'], rate: 4 },
    mini: { floor: '#88582c', path: '#a26c38', wall: '#9a1424', pit: '#94bce6' },
  });

  // ======================================================================================== THE BALCONY
  // a chain of stone balconies high up the face of his tower: balustraded ledges (floor), iron catwalks (path), the tower wall with tall
  // lit windows (walls), and FAR below (void / pit) the whole city: rooftops, streets, tiny lights
  LW.Themes.reg('balcony', { portal: '#ffb060',
    ramps: {
      stone: ['#4a4650', '#625e6a', '#7c7884', '#96929e', '#b0acb8', '#c8c4d0'],
      iron: ['#141418', '#22222a', '#32323c', '#46464e'],
      tower: ['#2a2430', '#3a3242', '#4c4256', '#5e526a'],
      win: ['#6a3008', '#c06010', '#f0a030', '#ffd870'],
      roof: ['#2a1418', '#3e1e22', '#542a2e'],
      street: ['#1a1c22', '#26282e', '#34363e'],
      lights: ['#ffd080', '#ffb040', '#fff4c0'],
      sky: ['#a0b8d8', '#c0d4ec'],
    },
    emissive: ['win', 'lights'],
    ambient: '#e8e4ec', bg: '#1a1c22', fogCol: '#8a90a8', blend: .2, frontScale: .7, smooth: {}, falls: false, chasm: true,   // the drop is air, not water (pits: the city far below)
    fog: { col: '#c8d0e0', alpha: .12, base: .04, scale: 1, drift: [12, 2] },
    hgt: { wall: () => 4, void: () => -4, low: () => .55, pit: () => -4, rock: (x, y, c) => Pat.pillar(x, y, c, .22, 1.2, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x, y, o, 'stone'); break;
        case 'path': { o.m = 'iron'; const a = fr(x * 3), b = fr(y * 3); o.s = (a < .25 || b < .25) ? .7 : .2; break; }
        case 'wall': o.m = 'tower'; o.s = .4; break;
        case 'low': o.m = 'stone'; o.s = .8; break;
        case 'rock': o.m = 'stone'; o.s = .8; break;
        default: { // the city far below: blocks of rooftops between streets, little lights
          const bx = fr(x / 3.2), by = fr(y / 3.2), st = bx < .2 || by < .2; o.m = st ? 'street' : 'roof'; o.s = st ? .4 : .3 + .4 * hash(Math.floor(x / 3.2), Math.floor(y / 3.2)) + (fr((x + y) * 2) < .3 ? .1 : 0);
          if (st && o.hp > .97) { o.m = 'lights'; o.s = .8; } }
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'void' || kind === 'pit') { o.m = 'stone'; o.s = .45 + (fr(z * 1.5) < .08 ? -.15 : 0); if (z < -.6 && fr(u / 1.4) > .3 && fr(u / 1.4) < .7 && fr(z * .8) > .3) { o.m = 'win'; o.s = .4 + .3 * hash(Math.floor(u / 1.4), Math.floor(z * .8)); o.raw = 1; } return; }   // the tower face below the balconies
      if (kind === 'low') { o.m = 'stone'; o.s = fr(u * 3) < .5 ? .75 : .45; if (z > o.hh - .1) o.s = .9; return; }   // balusters
      if (kind === 'rock') { Pat.column(u, z, c, o, 'stone', .22, { base: .2, cap: .14, s: .7 }); return; }   // balustrade urns / stub columns
      o.m = 'tower'; o.s = .45 + .06 * vn(u * 2, z * 2); const wu = fr(u / 1.8) - .5; if (Math.abs(wu) < .2 && fr(z / 1.6) > .2 && fr(z / 1.6) < .85) { o.m = 'win'; o.s = .45 + .35 * hash(Math.floor(u / 1.8), Math.floor(z / 1.6)); o.raw = 1; if (Math.abs(wu) < .02) { o.m = 'iron'; o.s = .3; o.raw = 0; } }
    },
    props: [
      { spr: 'prop_gaslamp', on: 'floor', near: 'wall', density: .02, light: ['#ffc060', 40, .5] },
      { spr: 'prop_flowerpot', on: 'floor', near: 'wall', density: .015, r: .25 },
    ],
    railing: { over: ['pit', 'void'], style: 'balusters', cols: ['#22202a', '#5a5662', '#eae6f2'], path: { style: 'rail', cols: ['#22222a', '#7a7a88', '#c4c4d4'] } },   // stone balustrades on the balconies, iron railings on the catwalks
    weather: { kind: 'mote', cols: ['#ffffff', '#e0d8f0'], rate: 3 },
    mini: { floor: '#96929e', path: '#32323c', wall: '#3a3242', pit: '#1a1c22' },
  });

  // ======================================================================================== THE LIBRARY
  // two storeys of dark wood shelving packed with books (walls + racks), green reading lamps, a crimson carpet, rolling ladders,
  // the gallery level above (terraces) with a balustrade
  const BOOK = ['bR', 'bG', 'bB', 'bY', 'bP'];
  LW.Themes.reg('library', { portal: '#ffd070',
    ramps: {
      oak: ['#1c1008', '#2c1a0c', '#3e2614', '#52341c', '#684426', '#805632'],
      carpet: ['#3a0810', '#5a0c18', '#7a1422', '#9a2030'],
      brass: ['#6a4a08', '#a07010', '#d0a020', '#f8d050'],
      lamp: ['#0c3a1c', '#1a6a30', '#40b060', '#a0ffb0'],
      bR: ['#4a0c0c', '#7a1818', '#a82a2a'], bG: ['#0c3a1a', '#185a28', '#2a7a3a'], bB: ['#0c1a4a', '#18286a', '#2a3e8a'], bY: ['#5a4a10', '#8a7418', '#b89a28'], bP: ['#3a1048', '#5a1a6a', '#7a2a8a'],
      ink: ['#030308', '#060814', '#0c1020', '#141a30', '#1e2a46', '#30405e', '#4e6480'],   // a spilled-ink pool, loose pages afloat
      dark: ['#060402', '#0c0806', '#140e0a'],
    },
    emissive: ['lamp'],
    ambient: '#d8c8b0', bg: '#060402', fogCol: '#2a1a0c', blend: 0, frontScale: .35, smooth: {},
    cliff: (u, z, c, o) => { o.m = 'oak'; o.s = .45 + (fr(u * 2) < .1 ? -.2 : 0); if (z > o.hh - .4) { o.m = fr(u * 3) < .5 ? 'brass' : 'oak'; o.s = .6; } },   // the gallery balustrade
    hgt: { wall: () => 2.8, void: () => 2.8, low: () => 1.4, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .26, 2.8, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.planks(x * 1.2, y * 1.2, o, 'oak'); o.s += .08; break;
        case 'path': rug(x, y, c, o, 'carpet', 'brass'); break;
        case 'wall': if (c.dist <= 1) { o.m = 'oak'; o.s = .6; } else { o.m = 'dark'; o.s = .5; } break;
        case 'low': o.m = 'oak'; o.s = .5; break;
        case 'rock': o.m = 'oak'; o.s = .7; break;
        case 'pit': Pat.water(x, y, o, 'ink'); if (vn(x * 3.3 + 1, y * 3.3) > .8) { o.m = 'brass'; o.s = .25 + .2 * hash(Math.floor(x * 3), Math.floor(y * 3)); } break;   // the sunken stacks drowned in ink, pages floating
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'rock') { Pat.column(u, z, c, o, 'oak', .26, { flutes: 4, base: .25, baseM: 'brass', cap: .22, capM: 'brass', s: .85 }); return; }
      if (kind === 'pit') { if (fr(z * 3.3) < .14) { o.m = 'oak'; o.s = .55; return; } const k = Math.floor(u * 9); o.m = ['bR', 'bG', 'bB', 'bY', 'bP'][(hash(k, Math.floor(z * 3.3)) * 5) | 0]; o.s = .3 + .4 * hash(k + 7, 3) + (z < -.2 ? -.2 : 0); return; }   // shelves of book spines going down
      // shelves: rows of book spines between oak shelf boards
      const sh = fr(z / .45); if (sh < .14 || fr(u / 2.2) < .05 || z > o.hh - .1) { o.m = 'oak'; o.s = .55; return; }
      const bi = Math.floor(u * 7), bh = hash(bi, Math.floor(z / .45)); o.m = BOOK[(bh * 5) | 0]; o.s = .3 + .5 * hash(bi + 3, Math.floor(z / .45)) - (sh > .85 + .1 * bh ? .3 : 0);
      if (fr(u * 7) < .12) o.s -= .2;
    },
    props: [
      { spr: 'prop_readinglamp', on: 'floor', density: .012, r: .3, light: ['#80ff90', 30, .4] },
      { spr: 'prop_bookstack', on: 'floor', near: 'wall', density: .03, r: .25 },
      { spr: 'prop_globe', on: 'floor', near: 'wall', density: .006, r: .3 },
    ],
    weather: { kind: 'mote', cols: ['#ffe0a0', '#c0a080'], rate: 3 },
    mini: { floor: '#684426', path: '#7a1422', wall: '#3e2614', pit: '#0c0806' },
  });

  // ======================================================================================== THE BALLROOM
  // not the casino: a vast herringbone parquet floor with an inlaid compass star in the middle of every bay, white-and-gold panelled
  // walls with tall mirrors, crystal chandeliers, gilded chairs along the walls (low), marble columns (rock)
  LW.Themes.reg('ballroom', { portal: '#ffd0e0',
    ramps: {
      parq: ['#3a2010', '#56301a', '#724424', '#8e582e', '#aa6e3a', '#c48648'],
      inlay: ['#1a0e06', '#e8d8b8', '#fff4dc'],
      white: ['#8a8890', '#a8a6ae', '#c4c2ca', '#dcdae0', '#f0eef2', '#ffffff'],
      gold: ['#6a4a08', '#a07010', '#d0a020', '#f8d050', '#fff0a0'],
      mirror: ['#4a5a6a', '#6a7a8c', '#94a4b4', '#c0ccd8', '#e8f0f8'],
      rose: ['#7a1840', '#b02858', '#e04878'],
      dark: ['#0a0808', '#141010', '#1e1818'],
    },
    ambient: '#fff4ec', bg: '#0a0808', fogCol: '#4a3a3a', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.8, void: () => 2.8, low: () => .5, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .26, 2.8, .25) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': { // herringbone parquet with a compass star medallion every 6 tiles
          const X = x * 2.4, Y = y * 2.4, k = Math.floor(X + Y) & 1, w = k ? fr(X) : fr(Y); o.m = 'parq'; o.s = .5 + .15 * hash(Math.floor(X), Math.floor(Y)) + (w < .1 ? -.2 : 0);
          const cx = fr(x / 6) * 6 - 3, cy = fr(y / 6) * 6 - 3, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), pt = Math.abs(Math.cos(a * 4)), star = r < .6 + 1.6 * Math.pow(pt, 8);
          if (star) { o.m = 'inlay'; o.s = fr(a / 1.5708 + .5) < .5 ? .8 : .2; } if (Math.abs(r - 2.5) < .07) { o.m = 'inlay'; o.s = .1; } break; }
        case 'wall': if (c.dist <= 1) { o.m = 'gold'; o.s = .55; } else { o.m = 'dark'; o.s = .5; } break;
        case 'low': o.m = 'rose'; o.s = .55; break;
        case 'rock': o.m = 'white'; o.s = .9; break;
        case 'pit': Pat.water(x, y, o, 'mirror'); if (vn(x * 4 + 3, y * 4) > .8) { o.m = 'rose'; o.s = .4 + .5 * o.hp; } break;   // a sunken fountain, rose petals afloat
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = z > -.07 ? 'gold' : 'white'; o.s = z > -.07 ? .7 : .55 + .1 * vn(u * 3, z * 6); return; }
      if (kind === 'low') { o.m = 'gold'; o.s = .5 + (fr(u * 3) < .3 ? .2 : 0); return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'white', .26, { flutes: 5, base: .25, baseM: 'gold', cap: .25, capM: 'gold', s: .72 }); return; }
      o.m = 'white'; o.s = .72; const pu = fr(u / 2.4);
      if (pu > .2 && pu < .8 && z > .4 && z < o.hh - .5 && o.f === 1) { o.m = 'mirror'; o.s = .4 + .3 * (fr((u - z) * 1.3) < .2 ? 1 : 0) + .1 * vn(u, z); if (pu < .23 || pu > .77 || z < .45 || z > o.hh - .55) { o.m = 'gold'; o.s = .75; } }   // gilt-framed mirrors
      else if (fr(z * 1.5) < .05 || pu < .04) { o.m = 'gold'; o.s = .65; }
      if (z > o.hh - .3) { o.m = 'gold'; o.s = .6 + (fr(u * 4) < .5 ? .15 : 0); }
    },
    props: [
      { spr: 'prop_chandelier', on: 'floor', density: .008, r: 0, light: ['#fff0c0', 60, .55] },
      { spr: 'prop_giltchair', on: 'floor', near: 'wall', density: .03, r: .2 },
      { spr: 'prop_flowerpot', on: 'floor', near: 'wall', density: .008, r: .25 },
    ],
    weather: { kind: 'leaf', cols: ['#ffffff', '#ffd0e0', '#ff90b0'], rate: 3 },
    mini: { floor: '#8e582e', path: '#aa6e3a', wall: '#d0a020', pit: '#141010' },
  });

  // ======================================================================================== THE ORATORY (the ceremony)
  // the wedding chapel at the top of his tower: a long crimson aisle strewn with rose petals between pews, black marble floor, gothic
  // walls with tall rose-red stained glass lancets, a forest of candles, white roses everywhere
  LW.Themes.reg('oratory', { portal: '#ff4060',
    ramps: {
      marble: ['#0a0a10', '#14141c', '#20202a', '#2e2e3a', '#404050'],
      aisle: ['#3a0810', '#5a0c18', '#7a1422', '#9a2030', '#ba3040'],
      petal: ['#c02050', '#ff6090', '#ffc0d8'],
      stone: ['#24202a', '#34303c', '#46404e', '#5a5462'],
      glassR: ['#4a0818', '#8a1030', '#d02050', '#ff6090'], glassV: ['#2a0a4a', '#4a1480', '#7a30c0', '#b070f0'],
      candle: ['#6a3a08', '#c07010', '#f8b030', '#fff0a0'],
      white: ['#a0a0a8', '#d0d0d8', '#ffffff'],
      dark: ['#040306', '#08060c', '#0e0a12'],
    },
    emissive: ['glassR', 'glassV', 'candle'],
    ambient: '#a890a8', bg: '#040306', fogCol: '#2a0a1a', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 3.4, void: () => 3.4, low: () => .5, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 3.4, .3) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'marble'; o.s = .45 + .2 * vn(x * 1.5, y * 1.5) + (Math.abs(vn(x * .8, y * .8) - .5) < .012 ? .4 : 0); break;   // veined black marble
        case 'path': rug(x, y, c, o, 'aisle', 'candle'); if (o.hp > .93) { o.m = 'petal'; o.s = hash(Math.floor(x * 5), Math.floor(y * 5)); } break;
        case 'wall': if (c.dist <= 1) { o.m = 'stone'; o.s = .6; } else { o.m = 'dark'; o.s = .6; } break;
        case 'low': o.m = 'stone'; o.s = .6; break;   // pews
        case 'rock': o.m = 'stone'; o.s = .7; break;
        case 'pit': Pat.water(x, y, o, 'glassV'); o.s *= .55; if (vn(x * 4 + 3, y * 4) > .78) { o.m = 'petal'; o.s = .3 + .6 * o.hp; } else if (o.hp > .993) { o.m = 'candle'; o.s = .9; } break;   // the font: violet water under the windows, petals, candle glints
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'stone'; o.s = .45; if (z > o.hh - .12) { o.m = 'white'; o.s = .7; } return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'stone', .3, { flutes: 6, base: .3, cap: .2, capM: 'white' }); return; }   // clustered gothic piers
      if (kind === 'pit') { Pat.brick(u, z + 2, o, 'stone'); if (z > -.06) { o.m = 'white'; o.s = .6; } return; }
      o.m = 'stone'; o.s = .45 + .06 * vn(u * 2, z * 2); const lu = fr(u / 2) - .5;
      if (Math.abs(lu) < .2 && z > .8 && (z < 2.6 || Math.hypot(lu / .2, (z - 2.6) / .5) < 1) && o.f === 1) { const g = Math.floor(u * 6) + Math.floor(z * 5); o.m = g & 1 ? 'glassR' : 'glassV'; o.s = .45 + .4 * hash(Math.floor(u * 6), Math.floor(z * 5)); o.raw = 1;
        if (fr(z * 5) < .1 || fr(u * 6) < .1) { o.m = 'dark'; o.s = .5; o.raw = 0; } }   // stained-glass lancets
      if (z < .35 && hash(Math.floor(u * 4), 7) > .7 && fr(u * 4) < .3) { o.m = 'candle'; o.s = .85; o.raw = 1; }
    },
    props: [
      { spr: 'prop_candles', on: 'floor', near: 'wall', density: .05, light: ['#ffb040', 32, .45] },
      { spr: 'prop_whiteroses', on: 'floor', near: 'low', density: .02, r: .2 },
      { spr: 'prop_whiteroses', on: 'path', near: 'wall', density: .03, r: .2 },
    ],
    weather: { kind: 'leaf', cols: ['#ff6090', '#ffc0d8', '#ffffff'], rate: 6 },
    mini: { floor: '#20202a', path: '#7a1422', wall: '#34303c', pit: '#08060c' },
  });

  // ======================================================================================== MAP-ONLY AREAS (endgame map-only areas, js/data/maps.js AREA_DEFS)
  // PARKING GARAGE: the Whyi Highway's asphalt and lane paint stacked into a multi-storey car park (a 'tower' layout like Netsu): grey
  // concrete decks, painted bays, parked cars, rows of identical pillars, open sides onto the sky
  LW.Themes.reg('parkinggarage', { portal: '#ffd040',
    ramps: {
      conc: ['#2a2a2e', '#38383e', '#48484e', '#5a5a60', '#6e6e74', '#828288', '#96969c'],
      asph: ['#1a1a1e', '#242428', '#303034', '#3e3e42', '#4c4c50'],
      paint: ['#6a5a20', '#a08a30', '#d0b840', '#f0dc60'], white: ['#8a8a8a', '#c0c0c0', '#e8e8e8'],
      car: ['#3a0c10', '#7a1820', '#b02830', '#1c2a4a', '#2a4a7a', '#4a6a9a'],
      sky: ['#5a7a9a', '#7a96b2', '#9cb2ca'],
      dark: ['#08080a', '#101012', '#18181c'],
    },
    ambient: '#c4c4c8', bg: '#08080a', fogCol: '#3a3a40', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 1.8, void: () => 1.8, low: () => .7, pit: () => -.3, rock: (x, y, c) => { const u = Math.abs(x - c.ix - .5), v = Math.abs(y - c.iy - .5); return u < .32 && v < .32 ? 1.8 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'asph'; o.s = .5 + .1 * vn(x * 3, y * 3) + (o.hp - .5) * .06; if (fr(x / 2.6) < .05 && fr(y / 5) > .1) { o.m = 'white'; o.s = .6; } break;   // bay lines
        case 'path': { const t = Pat.track(x, y, c); o.m = 'asph'; o.s = .55; if (Math.abs(fr(t.ac * .5) - .5) < .04 && fr(t.al * .5) < .5) { o.m = 'paint'; o.s = .7; } if (fr(t.al * .3) < .08 && Math.abs(fr(t.ac * .5) - .5) < .3) { o.m = 'white'; o.s = .7; } break; }   // lane arrows
        case 'wall': if (c.dist <= 1) { o.m = 'conc'; o.s = .6; } else { o.m = 'dark'; o.s = .5; } break;
        case 'low': { const ci = (hash(c.ix, c.iy) * 2) | 0; o.m = 'car'; o.s = ci ? .55 : .2; const fx = x - c.ix, fy = y - c.iy; if (fx > .3 && fx < .7) { o.m = 'sky'; o.s = .6; } break; }   // parked cars from above
        case 'rock': o.m = 'conc'; o.s = .7; break;
        case 'pit': { o.m = 'asph'; o.s = .2 + .25 * vn(x * 2, y * 2) + (o.hp - .5) * .06; if (fr((x + y) * .7) < .14) { o.m = 'paint'; o.s = .4; } if (vn(x * 1.5 + 6, y * 1.5) > .74) { o.m = 'car'; o.s = .1 + .3 * vn(x * 5, y * 5); } break; }   // the ramp down a level: chevrons, oil stains
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'car'; o.s = hash(c.ix, c.iy) > .5 ? .45 : .15; if (z > .4) { o.m = 'sky'; o.s = .55; } if (z < .15) { o.m = 'dark'; o.s = .3; } return; }
      if (kind === 'rock') { o.m = 'conc'; o.s = .5 + .3 * -LW.Pat.lat(c, o) * 2 + .06 * vn(u * 4, z * 4); if (z < .3) { o.m = fr((u + z) * 3) < .5 ? 'paint' : 'asph'; o.s = .55; } if (Math.abs(z - .8) < .12) { o.m = 'paint'; o.s = .6; } return; }   // pillars: hazard-striped foot, yellow band
      if (kind === 'pit') { o.m = 'conc'; o.s = .4 + .1 * vn(u * 3, z * 3); if (z > -.1) { o.m = fr((u - z) * 3) < .5 ? 'paint' : 'asph'; o.s = .5; } return; }
      o.m = 'conc'; o.s = .5 + .06 * vn(u * 2, z * 2); if (z > .55 && z < o.hh - .35) { o.m = 'sky'; o.s = .45 + .2 * (z / o.hh); o.raw = 1; if (fr(u / 3) < .08) { o.m = 'conc'; o.s = .55; o.raw = 0; } }   // open sides between columns
      if (z > o.hh - .35) { o.m = 'conc'; o.s = .62; }
    },
    props: [
      { spr: ['prop_car1', 'prop_car2', 'prop_car3'], on: 'floor', near: 'wall', density: .025, r: .6 },
      { spr: 'prop_cone', on: 'path', density: .01, r: .2 },
      { spr: 'prop_lotlamp', on: 'floor', near: 'wall', density: .012, light: ['#fff0c0', 40, .45] },
    ],
    weather: { kind: 'mote', cols: ['#c0c0c0', '#909090'], rate: 2 },
    mini: { floor: '#3e3e42', path: '#4c4c50', wall: '#5a5a60', pit: '#101012' },
  });
  // THE GALLERY: a real art gallery (not an evil one): pale oak floors, white walls hung with framed abstract paintings under picture
  // lights, plinths with sculptures, benches in the middle of the rooms, skylights
  LW.Themes.reg('gallery', { portal: '#ffffff',
    ramps: {
      oak: ['#5a4430', '#76583e', '#927050', '#ae8a64', '#c8a47a', '#e0be94'],
      white: ['#9a9aa0', '#b8b8be', '#d2d2d8', '#e6e6ea', '#f4f4f6', '#ffffff'],
      frame: ['#2a2018', '#4a3a28', '#c0a060', '#e8d090'],
      a1: ['#1a3aa0', '#2a6ae0', '#f0c020', '#e03030', '#ffffff'], a2: ['#101010', '#e06030', '#30a0a0', '#f0e0c0'], a3: ['#4a1a6a', '#c040a0', '#40c080', '#f8f8a0'],
      sky: ['#9cc4e4', '#c4e0f4', '#eef8ff'],
      dark: ['#0c0c0e', '#141416', '#1c1c20'],
    },
    emissive: ['a1', 'a2', 'a3'],
    ambient: '#fffcf8', bg: '#0c0c0e', fogCol: '#4a4a50', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.4, void: () => 2.4, low: () => .45, pit: () => -.3, rock: (x, y, c) => { const u = Math.abs(x - c.ix - .5), v = Math.abs(y - c.iy - .5); return u < .3 && v < .3 ? 1 + (u < .18 && v < .18 ? .9 * (1 - Math.max(u, v) / .18) : 0) : 0; } },   // plinth + sculpture
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': Pat.planks(x * 1.4, y * 1.4, o, 'oak'); o.s += .12; break;
        case 'wall': if (c.dist <= 1) { o.m = 'white'; o.s = .85; } else { o.m = 'sky'; o.s = .5 + (fr(x / 3) < .1 || fr(y / 3) < .1 ? -.3 : 0); } break;   // skylights
        case 'low': o.m = 'oak'; o.s = .4; break;
        case 'rock': o.m = 'white'; o.s = .9; break;
        case 'pit': Pat.water(x, y, o, 'sky'); o.s *= .75; if (fr(x * .5) < .04 || fr(y * .5) < .04) { o.m = 'white'; o.s = .6; } break;   // an infinity-pool installation under a gridded glass floor
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'oak'; o.s = .35; return; }
      if (kind === 'rock') { o.m = 'white'; o.s = .6 + .3 * -LW.Pat.lat(c, o) * 2; if (z > 1.05) { o.m = ['a1', 'a2', 'a3'][(hash(c.ix, c.iy) * 3) | 0]; o.s = .5 + .4 * vn(z * 4, c.ix); o.raw = 1; } return; }
      o.m = 'white'; o.s = .78; if (z < .12) { o.m = 'oak'; o.s = .4; }
      // a painting every ~3 tiles: frame + an abstract (stripes / circles / blocks, depending on the slot)
      const pi = Math.floor(u / 3), pu = fr(u / 3), ph = hash(pi, c.iy + c.ix * 3); if (pu > .2 && pu < .8 && z > .7 && z < 1.8 && o.f === 1) {
        if (pu < .24 || pu > .76 || z < .76 || z > 1.74) { o.m = 'frame'; o.s = .6; return; }
        const k = (ph * 3) | 0, m = ['a1', 'a2', 'a3'][k], a = (pu - .24) / .52, b = (z - .76) / .98; o.m = m; o.raw = 1;
        o.s = k === 0 ? [.1, .3, .5, .7, .95][(Math.floor(a * 3) + Math.floor(b * 3) * 2) % 5] : k === 1 ? (Math.hypot(a - .5, b - .5) < .3 ? .4 : Math.hypot(a - .3, b - .7) < .15 ? .7 : .95) : .2 + .7 * fr(a * 2 + b);
      }
      if (o.f === 1 && Math.abs(fr(u / 3) - .5) < .05 && z > 1.95 && z < 2.05) { o.m = 'frame'; o.s = .3; }   // picture lights
    },
    beams: { col: '#ffffff', chance: .8, reach: 2.6, alpha: .14 },
    props: [
      { spr: 'prop_bench', on: 'floor', density: .008, r: .4 },
      { spr: 'prop_statue', on: 'floor', near: 'wall', density: .006, r: .35 },
    ],
    weather: { kind: 'mote', cols: ['#ffffff', '#f0f0f0'], rate: 2 },
    mini: { floor: '#ae8a64', path: '#ae8a64', wall: '#f4f4f6', pit: '#141416' },
  });
})();
