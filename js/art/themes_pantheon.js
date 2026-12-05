// Lanternwitch — ACT 6B themes (B-side "The Pantheon"): floatmarket (camp, a Vietnamese floating market), poppies, grove (the
// Sacred Grove: white bark, gold leaves, emerald moss, spirit lights - unlike any other forest), vineyard (Italian hillside: stone
// retaining walls, vine rows, villas), highgardens (marble terraces whose walls are DRAPED with hanging plants, waterfalls),
// sunken (a drowned city: wade the flooded plazas), ziggurat (stepped sandstone), hurricane (the storm's eye).
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  const RAIN = { kind: 'rain', cols: ['#a8b8c8', '#c8d4e0'], rate: 50 };
  const shallow = (x, y, o, m) => { o.m = m; o.s = .45 + .25 * vn(x * 1.2, y * 2) + (Math.sin((x + y) * 8 + vn(x * 2, y * 2) * 6) > .88 ? .3 : 0) + (o.hp - .5) * .05; };
  // hanging plants on a vertical face: strands dropping from the top edge, flowers along them (returns true when it painted)
  const hanging = (u, z, o, top, leaf, flower) => { const col = Math.floor(u * 3.2), len = .5 + 1.6 * hash(col, 77) + .4 * vn(u * 2, 3), d = top - z;
    if (d < 0 || d > len) return false; const wig = Math.sin(z * 6 + col) * .06; if (Math.abs(fr(u * 3.2) - .5 + wig) > .32) return false;
    o.m = leaf; o.s = .3 + .45 * (1 - d / len) + (o.hp - .5) * .1; if (flower && hash(col, Math.floor(z * 5)) > .72) { o.m = flower; o.s = .55 + .3 * hash(col + 1, Math.floor(z * 5)); } return true; };

  // ======================================================================================== THE FLOATING MARKET (camp)
  LW.Themes.reg('floatmarket', { portal: '#ffb040',
    ramps: {
      deck: ['#4a3420', '#624628', '#7c5a32', '#94703e', '#ac864c', '#c49c5e'],
      bamboo: ['#6a6420', '#86802a', '#a29c38', '#bcb64a', '#d4ce60'],
      river: ['#16302a', '#1e4036', '#285044', '#326252', '#3e7462', '#4e8874', '#66a088'],
      roof: ['#6a2410', '#8a3218', '#a84422', '#c45a30', '#d8744a'],
      tin: ['#4a5258', '#626c72', '#7c868c', '#98a2a6'],
      plaster: ['#3e6a8a', '#5084a4', '#68a0bc', '#e0c060', '#f0d880', '#7ab89a', '#94d0b0'],
      red: ['#6a1010', '#a01c1c', '#d02a2a', '#f04848'],
      fruit: ['#e05010', '#f0a020', '#60c030', '#c02060', '#f8e040'],
      dark: ['#0c0a06', '#14120c', '#1c1810'],
    },
    emissive: [],
    ambient: '#fff4e0', bg: '#16302a', fogCol: '#a0c0a8', blend: .35, frontScale: .4, smooth: {}, chasm: true,   // pits: the jade river (as the void)
    fog: { col: '#f0f4e0', alpha: .1, base: .05, scale: 1, drift: [3, 1] },
    hgt: { wall: (x, y) => 1.8 + hash(Math.floor(x / 2.4), Math.floor(y / 2.4)) * .9, void: () => -.35, low: () => .45, pit: () => -.35, rock: (x, y, c) => Pat.pillar(x, y, c, .12, 1.6, 0) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.planks(x, y, o, 'deck'); o.s = o.s * .85 + .12; break;
        case 'path': { const t = Pat.track(x, y, c); Pat.planks(t.ac * 1.4, t.al, o, 'deck'); o.s = o.s * .8 + .25; break; }   // the boardwalk: paler planks laid across
        case 'wall': { const hx = Math.floor(x / 2.4), hy = Math.floor(y / 2.4), h = hash(hx, hy); o.m = h > .55 ? 'roof' : 'tin';   // terracotta tile or corrugated roofs, one per house
          o.s = .4 + .25 * (fr((h > .5 ? x : y) * (h > .55 ? 2.5 : 3.5)) < .5 ? 1 : 0); if (fr(x / 2.4) < .05 || fr(y / 2.4) < .05) { o.m = 'dark'; o.s = .4; } break; }
        case 'low': o.m = 'fruit'; o.s = hash(Math.floor(x * 4), Math.floor(y * 4)); break;   // baskets of fruit
        case 'rock': o.m = 'bamboo'; o.s = .6; break;
        default: Pat.water(x * .8, y * .8, o, 'river'); { const f = Math.sin((x * .7 - y) * 3 + vn(x, y) * 3); if (f > .9) o.s += .18; }   // jade river, slow ripples
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'bamboo'; o.s = .5 + (fr(u * 4) < .3 ? .15 : 0); return; }
      if (kind === 'rock') { o.m = 'bamboo'; o.s = .5 + (fr(z * 3) < .1 ? -.2 : 0); return; }
      if (kind === 'pit' || kind === 'void') { o.m = 'deck'; o.s = .3; if (fr(u * 1.3) < .2) o.s = .55; return; }   // the deck's stilts
      // stilt houses: dark stilts at the waterline, pastel plaster walls (blue / yellow / mint), shuttered windows, a red lantern
      const hi = Math.floor(u / 2.4), h = hash(hi, c.ix + c.iy * 3); if (z < .55) { o.m = 'deck'; o.s = fr(u * 2.4) < .3 ? .4 : .15; return; }
      o.m = 'plaster'; o.s = h < .35 ? .2 + .08 * vn(u * 3, z * 3) : h < .7 ? .62 + .06 * vn(u * 3, z * 3) : .9;
      if (fr(u / 2.4) < .04) { o.m = 'deck'; o.s = .3; }
      if (z > o.hh - .22) { o.m = 'roof'; o.s = .3; return; }
      const wu = fr(u / 1.2); if (z > .95 && z < 1.5 && wu > .3 && wu < .7) { o.m = 'deck'; o.s = (wu < .36 || wu > .64) ? .7 : .2; }   // shutters
    },
    campfire: 'prop_sampan', tent: 'prop_fruitstall',
    props: [
      { spr: 'prop_sampan', on: 'pit', density: .035 },
      { spr: 'prop_sampan', on: 'void', density: .008 },
      { spr: 'prop_redlantern', on: 'floor', near: 'wall', density: .03, light: ['#ff6040', 34, .45] },
      { spr: 'prop_redlantern', on: 'wall', density: .05, bake: true, maxDist: 2 },
      { spr: 'prop_fruitstall', on: 'floor', near: 'wall', density: .02, r: .5 },
    ],
    weather: { kind: 'mote', cols: ['#fff0c0', '#e0d0a0'], rate: 2 },
    mini: { floor: '#94703e', path: '#bcb64a', wall: '#c45a30', pit: '#326252' },
  });


  // ======================================================================================== THE POPPY FIELD (Somna)
  // a dreamy sea of red poppies under a hazy lilac sky; soft round hills; drowsy pollen drifting; violet ponds
  // a green summer meadow with POPPIES in it: each flower its own little red cup with a dark eye, scattered through the grass in
  // drifts (thick in the hollows, a few lone ones on the slopes), tall poppies nodding over the lanes; a soft dreamy haze over it all
  const poppyAt = (x, y, dens) => { const X = x * 3.1, Y = y * 3.1, ix = Math.floor(X), iy = Math.floor(Y), h = hash(ix * 7 + 3, iy * 13 + 1);
    if (h > dens) return 0; const cx = ix + .25 + .5 * hash(ix + 31, iy), cy = iy + .25 + .5 * hash(ix, iy + 57), d = Math.hypot(X - cx, (Y - cy) * 1.15), R = .26 + .1 * hash(ix + 5, iy + 9);
    return d < R * .32 ? 2 : d < R ? 1 + (X - cx + Y - cy < -.08 ? .5 : 0) : 0; };   // 2 = the dark centre, 1 = petal, 1.5 = lit petal
  LW.Themes.reg('poppies', { portal: '#ff6060',
    ramps: {
      field: ['#1e3a16', '#28481a', '#34581e', '#426a26', '#50802e', '#62943a', '#78a848'],
      poppy: ['#6a0c0a', '#a01812', '#d0261a', '#f0402a', '#ff6a48'],
      eye: ['#100808', '#2a1410'],
      dirt: ['#4a3a2a', '#5e4c38', '#746048', '#8a765a', '#a08c6c'],
      pond: ['#203a5a', '#2a4c72', '#365e88', '#4a76a0', '#6a92b8'],
      dark: ['#0c0a10', '#141018', '#1c1622'],
    },
    ambient: '#fff4ec', bg: '#1a2418', fogCol: '#e8d8d0', blend: .55, frontScale: .55, smooth: { wall: true },
    fog: { col: '#fff0f0', alpha: .14, base: .06, scale: .7, drift: [4, 2] },
    hgt: { wall: () => .03, void: () => .03, low: () => .4, pit: () => -.3, rock: (x, y, c) => Pat.dome(x, y, c, .4, 1.1) },   // dead flat: the field just goes on past the fence
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'wall': case 'void': {
          Pat.grass(x, y, o, 'field'); o.s = o.s * .8 + .15;
          const drift = vn(x * .35 + 4, y * .35), dens = .18 + .62 * Math.max(0, drift - .25) * 1.6, f = poppyAt(x, y, dens);
          if (f === 2) { o.m = 'eye'; o.s = .5; } else if (f) { o.m = 'poppy'; o.s = f > 1 ? .85 : .55; }
          if (kind !== 'floor') o.s *= .82; break; }
        case 'path': Pat.dirt(x, y, o, 'dirt'); { const f = poppyAt(x, y, .04); if (f === 2) { o.m = 'eye'; o.s = .5; } else if (f) { o.m = 'poppy'; o.s = .6; } } break;
        case 'low': { Pat.grass(x, y, o, 'field'); const f = poppyAt(x, y, .7); if (f === 2) { o.m = 'eye'; o.s = .5; } else if (f) { o.m = 'poppy'; o.s = f > 1 ? .9 : .6; } break; }   // a bank of poppies
        case 'rock': o.m = 'field'; o.s = .3 + .5 * Pat.slope(x, y); break;
        case 'pit': Pat.water(x, y, o, 'pond'); break;
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) { if (kind === 'pit') { o.m = 'dirt'; o.s = .35 + .15 * vn(u * 4, z * 8); return; }
      if (kind === 'rock') { o.m = 'field'; o.s = .3 + .35 * (.5 - LW.Pat.lat(c, o)) + .1 * vn(u * 5, z * 5); if (hash(Math.floor(u * 7), Math.floor(z * 7)) > .7) { o.m = 'poppy'; o.s = .45 + .3 * (.5 - LW.Pat.lat(c, o)); } if (z < .08) { o.m = 'dirt'; o.s = .35; } return; }   // a hillock thick with poppies
      o.m = 'field'; o.s = .3 + .2 * vn(u * 4, z * 4); if (z < o.hh - .25) { o.m = 'dirt'; o.s = .35 + .15 * vn(u * 3, z * 5); } else if (hash(Math.floor(u * 6), Math.floor(z * 6)) > .86) { o.m = 'poppy'; o.s = .6; } },
    props: [
      { spr: 'prop_bigpoppy', on: 'floor', density: .045, r: .15 },
      { spr: 'prop_bigpoppy', on: 'wall', density: .03, bake: true, minDist: 2, maxDist: 6 },
      { spr: 'prop_sleepstone', on: 'floor', near: 'wall', density: .004, r: .35 },
    ],
    railing: { over: ['wall', 'void'], cols: ['#3a2414', '#8a6038', '#c89a64'] },   // a split-rail wooden fence is the only edge
    weather: { kind: 'spore', cols: ['#ffffff', '#ffe8e0', '#ff9080'], rate: 6 },   // drifting seed fluff + the odd loose petal
    mini: { floor: '#426a26', path: '#746048', wall: '#34581e', pit: '#365e88' },
  });

  // ======================================================================================== THE SACRED GROVE
  // NOT another dark forest: an ancient grove of WHITE-barked trees with GOLD canopies, deep emerald moss underfoot strewn with
  // gold leaves, clear spring pools, mossy stone shrines, and drifting blue spirit lights. Bright, holy, still.
  LW.Themes.reg('grove', { portal: '#80e0ff',
    ramps: {
      moss: ['#0a2a1a', '#0e3c24', '#145030', '#1c663c', '#267c4a', '#349258'],
      gold: ['#5a3c08', '#8a5c10', '#b8801c', '#e0a830', '#f8cc50', '#ffe890'],
      bark: ['#8a8a84', '#a8a8a0', '#c4c4bc', '#dcdcd4', '#f0f0e8', '#ffffff'],
      knot: ['#3a3a34', '#5a5a52'],
      spring: ['#0a3a4a', '#105468', '#187088', '#2a90a8', '#50b0c4', '#90d8e4'],
      stone: ['#3a4a40', '#4e6054', '#647868', '#7c907e'],
      spirit: ['#4080c0', '#80c0ff', '#c0f0ff', '#ffffff'],
      dark: ['#04100a', '#081810', '#0c2016'],
    },
    emissive: ['spirit'],
    ambient: '#e8f0dc', bg: '#04100a', fogCol: '#3a5a3a', blend: .6, frontScale: .55, smooth: { wall: true },
    fog: { col: '#f0f0d0', alpha: .14, base: .03, scale: .6, drift: [2, 1] },
    hgt: { wall: (x, y, c) => 1.6 + Pat.mound(x, y, c, 1, .6), void: () => 2, low: () => .45, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .24, 2.8, .1) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'moss'); if (vn(x * 2.4 + 5, y * 2.4) > .66 || o.hp > .96) { o.m = 'gold'; o.s = .45 + .4 * vn(x * 7, y * 7); } break;   // gold leaf litter
        case 'path': Pat.flag(x, y, o, 'stone', 'moss'); break;
        case 'wall': o.m = 'gold'; o.s = .3 + .55 * Pat.slope(x, y) + (vn(x * 3, y * 3) - .5) * .2; break;   // the golden canopy from above
        case 'low': o.m = 'stone'; o.s = .45 + .3 * vn(x * 4, y * 4); if (vn(x * 3, y * 3) > .55) { o.m = 'moss'; o.s = .6; } break;
        case 'rock': o.m = 'gold'; o.s = .5 + .4 * Pat.slope(x, y); break;   // a single tree: gold crown
        case 'pit': Pat.water(x, y, o, 'spring'); break;
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'rock' || kind === 'wall') { // white trunks with dark knots under the gold crown
        if (kind === 'wall' && z > o.hh - .6) { o.m = 'gold'; o.s = .35 + .3 * vn(u * 4, z * 4); return; }
        const tr = kind === 'rock' || fr(u * .8 + hash(Math.floor(u * .8), 2)) < .35; if (tr) { o.m = 'bark'; o.s = .5 + .3 * -(fr(u * .8) - .5) + (hash(Math.floor(u * 6), Math.floor(z * 4)) > .85 ? -.35 : 0); if (hash(Math.floor(u * 6), Math.floor(z * 4)) > .93) o.m = 'knot'; }
        else { o.m = 'moss'; o.s = .25 + .2 * vn(u * 3, z * 3); } return; }
      if (kind === 'low') { o.m = 'stone'; o.s = .45; if (z > o.hh - .12) { o.m = 'moss'; o.s = .6; } return; }
      o.m = 'stone'; o.s = .4;
    },
    props: [
      { spr: 'prop_whitetree', on: 'wall', density: .1, bake: true, maxDist: 2 },
      { spr: 'prop_groveshrine', on: 'floor', near: 'wall', density: .006, r: .35, light: ['#80c0ff', 26, .4] },
      { spr: 'prop_spiritlight', on: 'floor', density: .012, glow: true, fps: 3, light: ['#80c0ff', 30, .45] },
      { spr: 'prop_goldfern', on: 'floor', density: .03 },
    ],
    sparkle: { ramp: 'spring', col: '#ffffff', density: .01 },
    weather: { kind: 'leaf', cols: ['#f8cc50', '#e0a830', '#ffe890'], rate: 5 },
    mini: { floor: '#1c663c', path: '#647868', wall: '#e0a830', pit: '#187088' },
  });

  // ======================================================================================== THE VINEYARD (Vintus)
  // an Italian hillside: terraced rows of vines (low trellis rows on the soil), stone retaining walls between terraces (cliffs),
  // steep stairs, ochre and terracotta villas with green shutters and red tile roofs (walls), cypress trees (rock), golden light.
  LW.Themes.reg('vineyard', { portal: '#c060c0',
    ramps: {
      soil: ['#4a3420', '#5e4428', '#745634', '#8a6a40', '#a07e4e', '#b6925e'],
      vine: ['#1a3010', '#264418', '#345a20', '#44702a', '#568636', '#6a9c42'],
      grape: ['#2a0a2a', '#4a1448', '#6a2068', '#8a3088', '#aa48a8'],
      stone: ['#5a5040', '#746a56', '#8e846c', '#a89e84', '#c2b89c', '#dad0b4'],
      ochre: ['#7a4a1c', '#966024', '#b27a30', '#cc943e', '#e2ae54', '#f0c870'],
      terra: ['#5a1e0c', '#7a2a12', '#9a3a18', '#ba4c22', '#d6622e'],
      shutter: ['#1c3a20', '#2a5030', '#386840'],
      cypress: ['#0a1e10', '#122a16', '#1a381e', '#244828'],
      dark: ['#0c0806', '#140e0a', '#1c140e'],
    },
    ambient: '#fff0d8', bg: '#0c0806', fogCol: '#a08060', blend: .5, frontScale: .55, smooth: {},
    cliff: (u, z, c, o) => { const r = Math.floor(z * 3.2), off = (r & 1) * .4, id = Math.floor(u * 1.4 + off); o.m = 'stone'; o.s = .45 + .3 * hash(id, r) + (fr(z * 3.2) < .12 || fr(u * 1.4 + off) < .1 ? -.25 : 0);
      if (z > o.hh - .15) { o.m = 'stone'; o.s = .85; } if (hanging(u, z, o, o.hh - .12, 'vine', 'grape')) return; },   // dry-stone terrace walls with vines spilling over
    hgt: { wall: (x, y, c) => 2.6 + (hash(Math.floor(x / 2), Math.floor(y / 2)) > .55 ? .6 : 0), void: () => 2.6, low: () => .65, pit: () => -.4, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.hypot(u, v); return d < .3 ? (1 - d / .3) * 2.8 + .2 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'soil'); if (vn(x * 3, y * 3) > .7) { o.m = 'vine'; o.s = .4; } break;
        case 'path': Pat.flag(x * 1.3, y * 1.3, o, 'stone'); break;   // stone paths and stairs
        case 'wall': if (c.dist <= 1) { o.m = 'stone'; o.s = .7; } else { o.m = 'terra'; o.s = .4 + .25 * (fr((x + y) * 2.5) < .5 ? 1 : 0); } break;   // red tile roofs
        case 'low': { o.m = 'vine'; o.s = .4 + .4 * vn(x * 5, y * 5); if (hash(Math.floor(x * 3), Math.floor(y * 3)) > .8) { o.m = 'grape'; o.s = .6; } break; }   // vine rows
        case 'rock': o.m = 'cypress'; o.s = .3 + .5 * Pat.slope(x, y); break;
        case 'pit': o.m = 'grape'; o.s = .3 + .3 * vn(x * 3, y * 3); break;   // wine vats
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'vine'; o.s = .35 + .35 * vn(u * 5, z * 5); if (hash(Math.floor(u * 4), Math.floor(z * 6)) > .78) { o.m = 'grape'; o.s = .55; } if (z < .12) { o.m = 'soil'; o.s = .4; } return; }
      if (kind === 'rock') { o.m = 'cypress'; o.s = .3 + .25 * vn(u * 6, z * 6) + .15 * -LW.Pat.lat(c, o) * 2; return; }
      if (kind === 'pit') { o.m = 'stone'; o.s = .45; return; }
      // a villa wall: ochre stucco, green-shuttered windows, a terracotta cornice
      o.m = 'ochre'; o.s = .55 + .06 * vn(u * 2, z * 2); if (vn(u * .8 + 5, z * .8) > .62) o.s -= .12;   // weathered patches
      const wu = fr(u / 1.8) - .5, fl = Math.floor(z / 1.15), wz = fr(z / 1.15);
      if (Math.abs(wu) < .2 && wz > .25 && wz < .8 && z < o.hh - .4) { o.m = 'dark'; o.s = .5; if (Math.abs(wu) > .12) { o.m = 'shutter'; o.s = .5 + (fr(wz * 8) < .4 ? .2 : 0); } }
      if (z > o.hh - .3) { o.m = 'terra'; o.s = .6 + (z > o.hh - .12 ? .2 : 0); }
    },
    props: [
      { spr: 'prop_amphora', on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_cask', on: 'floor', near: 'wall', density: .015, r: .4 },
      { spr: 'prop_grapevine', on: 'floor', density: .02 },
    ],
    weather: { kind: 'mote', cols: ['#fff0c0', '#f0d080'], rate: 3 },
    mini: { floor: '#8a6a40', path: '#a89e84', wall: '#ba4c22', pit: '#6a2068' },
  });

  // ======================================================================================== THE HIGH GARDENS
  // the gardens of the gods on cliff terraces: lawns starred with flowers, white marble walks, every wall and terrace face DRAPED with
  // hanging wisteria, ivy and roses, water spilling from terrace to terrace, marble statues, sky beyond
  LW.Themes.reg('highgardens', { portal: '#ff90d0',
    ramps: {
      lawn: ['#1a4a1c', '#226024', '#2c762e', '#388c3a', '#46a246', '#58b656'],
      marble: ['#8a8890', '#a6a4ac', '#c0bec6', '#d8d6dc', '#ececf0', '#fbfbff'],
      vine: ['#0e3218', '#164420', '#205a2c', '#2c7038', '#3a8646'],
      wist: ['#4a2a7a', '#6a40a0', '#8c5cc4', '#b080e0', '#d4b0f8'], rose: ['#7a1840', '#b02858', '#e04878', '#ff80a8'], sun: ['#a07010', '#e0b020', '#ffe060'],
      water: ['#2a6aa0', '#3a84bc', '#52a0d4', '#74bce8', '#a0d8f8', '#d4f0ff'],
      sky: ['#5a9ad8', '#78b2e6', '#98caf2', '#bcdefa', '#e0f2ff'],
    },
    ambient: '#fff8f4', bg: '#78b2e6', fogCol: '#c0e0ff', blend: .5, frontScale: .55, smooth: {},
    cliff: (u, z, c, o) => { o.m = 'marble'; o.s = .55 + .1 * vn(u * 2, z * 2) + (fr(z * 1.4) < .06 ? -.2 : 0); hanging(u, z, o, o.hh, 'vine', fr(u * .3) < .5 ? 'wist' : 'rose'); },
    hgt: { wall: (x, y, c) => 2.4, void: () => -1.5, low: () => .55, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .26, 2.2, .3) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'lawn'); if (o.hp > .9) { o.m = ['wist', 'rose', 'sun'][(o.hp * 1000) % 3 | 0]; o.s = .7; } break;
        case 'path': Pat.tiles(x, y, o, 'marble', null, .8); o.s += .05; break;
        case 'wall': if (c.dist <= 1) { o.m = 'marble'; o.s = .8; } else { o.m = 'vine'; o.s = .3 + .4 * vn(x * 3, y * 3); if (vn(x * 2 + 4, y * 2) > .58) { o.m = 'wist'; o.s = .5 + .3 * vn(x * 6, y * 6); } } break;
        case 'low': o.m = 'vine'; o.s = .4 + .3 * vn(x * 4, y * 4); if (o.hp > .7) { o.m = 'rose'; o.s = .6; } break;   // flowering hedges
        case 'rock': o.m = 'marble'; o.s = .85; break;
        case 'pit': Pat.water(x, y, o, 'water'); break;
        default: o.m = 'sky'; o.s = .4 + .3 * vn(x * .2, y * .2);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'vine'; o.s = .4; if (hash(Math.floor(u * 4), Math.floor(z * 6)) > .7) { o.m = 'rose'; o.s = .6; } return; }
      if (kind === 'rock') { o.m = 'marble'; o.s = .5 + .35 * -LW.Pat.lat(c, o) * 2; return; }
      if (kind === 'void') { o.m = 'marble'; o.s = .4; hanging(u, z + 1.5, o, 1.5, 'vine', 'wist'); return; }
      if (kind === 'pit') { o.m = 'marble'; o.s = .5; return; }
      o.m = 'marble'; o.s = .6 + .06 * vn(u * 2, z * 2); if (fr(u / 2) < .05) o.s = .75;
      hanging(u, z, o, o.hh, 'vine', fr(u * .25 + c.ix) < .5 ? 'wist' : 'rose');
    },
    props: [
      { spr: 'prop_wisteria', on: 'floor', near: 'wall', density: .03, r: .2 },
      { spr: 'prop_statue', on: 'floor', near: 'wall', density: .006, r: .35 },
      { spr: 'prop_fountain', on: 'floor', density: .002, r: .5 },
      { spr: 'prop_flowerpot', on: 'path', near: 'wall', density: .02, r: .25 },
    ],
    weather: { kind: 'leaf', cols: ['#d4b0f8', '#ff80a8', '#ffffff'], rate: 6 },
    mini: { floor: '#388c3a', path: '#d8d6dc', wall: '#6a40a0', pit: '#52a0d4' },
  });

  // ======================================================================================== THE SUNKEN CITY (Mareth)
  // a drowned classical city under a storm sky: wade through flooded plazas (PATH = shallow water over paving), algae-green marble
  // steps above the waterline (floor), deep drowned streets (pit), broken colonnades crusted with barnacles (walls / rock)
  LW.Themes.reg('sunken', { portal: '#40c0c0',
    ramps: {
      marble: ['#3a4a48', '#4e605c', '#647672', '#7c8e88', '#96a69e', '#b0beb4'],
      algae: ['#143a24', '#1c4e30', '#26623c', '#327848'],
      shallow: ['#1a4a5a', '#225e6e', '#2c7282', '#3a8896', '#50a0aa', '#70b8c0'],
      deep: ['#061a26', '#0a2634', '#103242', '#184052', '#225064'],
      barn: ['#5a5650', '#7a766c', '#9a948a'],
      coral: ['#7a2a3a', '#a83a4e', '#d05a6a'],
      dark: ['#04080c', '#081016', '#0c1820'],
    },
    ambient: '#a8c0c8', bg: '#04080c', fogCol: '#203c48', blend: .5, frontScale: .55, smooth: {}, chasm: true,   // pits: the drowned sea (as the void)
    fog: { col: '#a0b8c0', alpha: .2, base: .06, scale: .8, drift: [7, 3] },
    hgt: { wall: (x, y, c) => 1.8 + 1.4 * hash(Math.floor(x / 2), Math.floor(y / 2)), void: () => -.5, low: () => .5, pit: () => -.5, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 1 + 2.2 * c.h, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x, y, o, 'marble', 'algae'); break;
        case 'path': { Pat.flag(x, y, o, 'marble'); const s0 = o.s; shallow(x, y, o, 'shallow'); o.s = o.s * .7 + s0 * .3; break; }   // paving seen through the water
        case 'wall': o.m = 'marble'; o.s = .3 + .4 * vn(x * 2, y * 2); if (vn(x * 3, y * 3) > .6) { o.m = 'algae'; o.s = .5; } break;
        case 'low': o.m = 'barn'; o.s = .4 + .4 * vn(x * 5, y * 5); if (o.hp > .85) { o.m = 'coral'; o.s = .6; } break;
        case 'rock': o.m = 'marble'; o.s = .6; break;
        default: Pat.water(x * .7, y * .7, o, 'deep');
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit' || kind === 'void') { o.m = 'deep'; o.s = .4; return; }
      o.m = 'marble'; o.s = .45 + .1 * vn(u * 2, z * 2) + (kind === 'rock' && fr(u * 4) < .3 ? .12 : 0);   // fluted columns
      if (z < .8 + .4 * vn(u * 2, 9)) { o.m = 'algae'; o.s = .35 + .2 * vn(u * 6, z * 6); if (hash(Math.floor(u * 6), Math.floor(z * 6)) > .86) { o.m = 'barn'; o.s = .7; } }   // the old waterline
      if (kind === 'wall' && fr(u / 2.4) > .3 && fr(u / 2.4) < .7 && z > 1 && z < 2.2) { o.m = 'dark'; o.s = .5; }   // empty windows
    },
    props: [
      { spr: 'prop_brokenpillar', on: 'floor', near: 'wall', density: .015, r: .35 },
      { spr: 'prop_coral', on: 'path', density: .015 },
      { spr: 'prop_statue', on: 'floor', density: .004, r: .35 },
    ],
    sparkle: { ramp: 'shallow', col: '#e0ffff', density: .01 },
    weather: RAIN,
    mini: { floor: '#7c8e88', path: '#3a8896', wall: '#4e605c', pit: '#103242' },
  });

  // ======================================================================================== THE ZIGGURAT
  // a stepped sandstone temple climbing into the storm: carved paving (floor), gold-inlaid processional way (path), stepped walls
  // with bands of carved glyphs (cliffs + walls), burning braziers, obelisks (rock)
  LW.Themes.reg('ziggurat', { portal: '#ffc040',
    ramps: {
      sand: ['#5a4428', '#745834', '#8e6e42', '#a88452', '#c09c64', '#d8b47a', '#ecca90'],
      carve: ['#3a2a18', '#4e3a22', '#644c2e'],
      gold: ['#6a4a08', '#a07010', '#d0a020', '#f8d050', '#fff0a0'],
      teal: ['#0a3a3a', '#145050', '#1e6a68'],
      cenote: ['#04161a', '#082a2e', '#0e4044', '#16585a', '#227270', '#38908a', '#66b4a8'],   // the sacred well
      fire: ['#801808', '#d04010', '#ff8a30', '#ffd080'],
      sky: ['#1a2030', '#283044', '#384258', '#4a566e'],
      dark: ['#0c0a06', '#16120c', '#201a12'],
    },
    emissive: ['fire'],
    ambient: '#d8ccb8', bg: '#1a2030', fogCol: '#384258', blend: .4, frontScale: .55, smooth: {},
    cliff: (u, z, c, o) => { const r = Math.floor(z * 2), off = (r & 1) * .5, id = Math.floor(u + off); o.m = 'sand'; o.s = .5 + .2 * hash(id, r) + (fr(z * 2) < .1 || fr(u + off) < .06 ? -.25 : 0);
      if (Math.abs(fr(z / o.hh) - .55) < .15 && o.hh > .8) { const g = hash(Math.floor(u * 3), 5); o.m = 'carve'; o.s = g > .5 ? .5 : .3; if (g > .85) { o.m = 'teal'; o.s = .5; } } },   // a glyph band
    hgt: { wall: () => 2.4, void: () => -1, low: () => .55, pit: () => -.5, rock: (x, y, c) => { const u = Math.abs(x - c.ix - .5), v = Math.abs(y - c.iy - .5); return u < .22 && v < .22 ? 2.6 - Math.max(u, v) * 2 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.tiles(x, y, o, 'sand', null, 1); break;
        case 'path': Pat.tiles(x, y, o, 'sand', null, .5); o.s += .1; { const t = Pat.track(x, y, c); if (Math.abs(fr(t.ac * .5) - .5) < .06) { o.m = 'gold'; o.s = .7; } } break;   // gold inlay
        case 'wall': o.m = 'sand'; o.s = .45 + .25 * Pat.slope(x, y); break;
        case 'low': o.m = 'carve'; o.s = .5; { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v < .08) { o.m = 'fire'; o.s = .7; } } break;   // braziers
        case 'rock': o.m = 'gold'; o.s = .5 + .4 * Pat.slope(x, y); break;
        case 'pit': Pat.water(x, y, o, 'cenote'); if (o.hp > .99) { o.m = 'gold'; o.s = .85; } break;   // a cenote: turquoise depths, gold offerings
        default: o.m = 'sky'; o.s = .3 + .4 * vn(x * .2, y * .2);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'rock') { o.m = 'sand'; o.s = .45 + .3 * -LW.Pat.lat(c, o) * 2; if (fr(z * 2) < .12) { o.m = 'carve'; o.s = .4; } return; }
      if (kind === 'low') { o.m = 'carve'; o.s = .45; return; }
      if (kind === 'pit') { const r = Math.floor(z * 4); o.m = 'sand'; o.s = .4 + .15 * hash(Math.floor(u * 2 + (r & 1) * .5), r) + (fr(z * 4) < .12 ? -.2 : 0) + z * .5; if (vn(u * 2, z * 3) > .7) { o.m = 'teal'; o.s = .4; } return; }   // the cenote's stepped walls, moss
      if (kind === 'void') { o.m = 'sand'; o.s = .35; return; }
      const r = Math.floor(z * 2), off = (r & 1) * .5; o.m = 'sand'; o.s = .5 + .18 * hash(Math.floor(u + off), r) + (fr(z * 2) < .1 ? -.2 : 0);
      if (Math.abs(z - 1.3) < .3) { o.m = 'carve'; o.s = .35 + (hash(Math.floor(u * 3), 2) > .5 ? .2 : 0); }
    },
    props: [
      { spr: 'prop_brazier', on: 'floor', near: 'wall', density: .02, r: .3, light: ['#ff9040', 40, .55] },
      { spr: 'prop_idol', on: 'floor', near: 'wall', density: .005, r: .3 },
    ],
    weather: { kind: 'rain', cols: ['#8898b0'], rate: 20 },
    mini: { floor: '#a88452', path: '#d0a020', wall: '#8e6e42', pit: '#201a12' },
  });

  // ======================================================================================== THE EYE OF THE HURRICANE
  // the temple's top in the eye of the storm: wet black basalt platforms (floor), rune-lit path, a wall of churning cloud all round
  // (walls / void drop away into it), lightning-blue glows, horizontal rain
  LW.Themes.reg('hurricane', { portal: '#f8ec70',
    ramps: {
      basalt: ['#10121a', '#181c26', '#222834', '#2e3644', '#3c4656', '#4c586a'],
      rune: ['#204080', '#3070c0', '#60b0ff', '#c0e8ff'],
      cloud: ['#1a2030', '#262e42', '#343e56', '#46526c', '#5c6a86', '#7684a0', '#94a2bc'],
      bolt: ['#a0a0ff', '#e0e0ff', '#ffffff', '#f8ec70'],
      dark: ['#04050a', '#080a12', '#0c0e1a'],
    },
    emissive: ['rune', 'bolt'],
    ambient: '#7c88a8', bg: '#04050a', fogCol: '#1a2030', blend: .4, frontScale: 1, smooth: { wall: true }, chasm: true, falls: false,   // pits: the storm-cloud sea
    fog: { col: '#8090b0', alpha: .3, base: .06, scale: 1.2, drift: [40, 6] },
    hgt: { wall: (x, y, c) => -1 + 3.5 * vn(x * .25 + 1, y * .25), void: () => -1.5, low: () => .5, pit: () => -1.5, rock: (x, y, c) => Pat.pillar(x, y, c, .22, 2.4, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'basalt'; o.s = .4 + .15 * vn(x * 2, y * 2) + (o.hp > .97 ? .35 : 0); Pat.cracks(x, y, o, .6); break;
        case 'path': o.m = 'basalt'; o.s = .55; { const t = Pat.track(x, y, c); if (Math.abs(fr(t.al * .4) - .5) < .08 && Math.abs(fr(t.ac * .5) - .5) < .25) { o.m = 'rune'; o.s = .7; } } break;
        case 'low': o.m = 'basalt'; o.s = .6; break;
        case 'rock': o.m = 'rune'; o.s = .5 + .4 * Pat.slope(x, y); break;
        default: { o.m = 'cloud'; o.s = .25 + .5 * vn(x * .35 + Math.sin(y * .2) * 2, y * .35) + .15 * vn(x * 1.2, y * 1.2); if (o.hp > .998) { o.m = 'bolt'; o.s = .9; } }
      }
    },
    side(kind, u, z, c, o) { if (kind === 'wall' || kind === 'void' || kind === 'pit') { o.m = 'cloud'; o.s = .3 + .4 * vn(u * .8, z * 1.5); return; } o.m = 'basalt'; o.s = .4 + .1 * vn(u * 3, z * 3); },
    props: [
      { spr: 'prop_stormpillar', on: 'floor', near: 'wall', density: .012, r: .3, light: ['#60b0ff', 36, .5] },
    ],
    lights: { void: ['#6080ff', 40, .15, .006] },
    weather: { kind: 'rain', cols: ['#c0d0f0', '#ffffff'], rate: 120 },
    mini: { floor: '#2e3644', path: '#3070c0', wall: '#46526c', pit: '#262e42' },
  });
})();
