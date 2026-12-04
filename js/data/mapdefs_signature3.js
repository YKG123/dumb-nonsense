'use strict';
// Lanternwitch — MAP-ONLY signature templates, batch 3 (js/data/maps.js AREA_DEFS; themes js/art/themes_sig_{d,e,f}.js, props
// js/art/sprites_signature3.js, landmarks js/art/setpieces_signature3.js). Same format + rules as the campaign templates (legend in
// js/terrain.js): one clear way to the boss, side rooms that are a short detour (most with a chest), small local loops, no long dead ends.
// `sig: true` keeps them out of the random template pool (js/maps.js mapdefFor).
(function () {
  const M = LW.MAPDEFS = LW.MAPDEFS || {}, S = LW.STRUCTS = LW.STRUCTS || {};
  const n = (id, x, y, r, shape, role, o) => Object.assign({ id, x, y, r, shape: shape || null, role: role || '' }, o || {});
  const e = (a, b, kind, w, pts, o) => Object.assign({ a, b, kind, w }, pts ? { pts } : {}, o || {});
  const TF = { rot: '90', mirror: true, squash: [.92, 1.1], jitter: 1 };
  const STAIRS = (len, at) => Object.assign({ ramp: 'stairs', rampLen: len || 2 }, at !== undefined ? { rampAt: at } : {});
  const add = def => { M[def.id] = Object.assign({ transform: TF, sig: true }, def); };

  // ============================================================================================ STRUCTURES
  // legend: # wall  % broken wall  + wall that never decays  . floor  d door  D auto door  _ path  , yard  = low  o post  ~ water
  S.af_stones = { name: 'Fallen blocks', tall: false, rows: [
    ',,,,,,,',
    ',==.o.,',
    ',=....,',
    ',..o.=,',
    ',,,,,,,'] };
  S.af_knoll = { name: 'Knoll', tall: false, rows: [
    ',,,,,,',
    ',,##,,',
    ',####,',
    ',,##,,',
    ',,,,,,'] };
  S.bs_pipes = { name: 'Pipe run', tall: false, rows: [
    ',,,,,,,,,,',
    ',====.===,',
    ',........,',
    ',===.====,',
    ',,,,,,,,,,'] };
  S.bs_boiler = { name: 'Boiler', tall: true, rows: [
    ',,,,,,,',
    ',,###,,',
    ',#####,',
    ',#####,',
    ',,###,,',
    ',,,,,,,'] };
  S.cf_cakes = { name: 'Cake stand', tall: true, rows: [
    ',,,,,,,,,',
    ',##,,,##,',
    ',##,o,##,',
    ',,,,,,,,,',
    ',,o,,,o,,',
    ',,,,,,,,,'] };
  S.cf_bars = { name: 'Chocolate bars', tall: false, rows: [
    ',,,,,,,,',
    ',===.==,',
    ',......,',
    ',==.===,',
    ',,,,,,,,'] };
  S.ce_nave = { name: 'Nave of spires', tall: false, rows: [
    ',,,,,,,,,,,',
    ',o.o.o.o.o,',
    ',.........,',
    ',o.o.o.o.o,',
    ',,,,,,,,,,,'] };
  S.ce_well = { name: 'Star well', tall: false, rows: [
    ',,,,,,,',
    ',.===.,',
    ',=~~~=,',
    ',=~~~=,',
    ',.=.=.,',
    ',,,,,,,'] };
  S.cb_chip = { name: 'Chip', tall: false, rows: [
    ',,,,,,,,,',
    ',.o.o.o.,',
    ',.#####.,',
    ',.#####.,',
    ',.o.o.o.,',
    ',,,,,,,,,'] };
  S.cb_caps = { name: 'Capacitor bank', tall: false, rows: [
    ',,,,,,,',
    ',o.o.o,',
    ',.....,',
    ',o.o.o,',
    ',,,,,,,'] };
  S.fz_racks = { name: 'Freezer racks', tall: true, rows: [
    ',,,,,,,,,,,',
    ',###.###.#,',
    ',.........,',
    ',#.###.###,',
    ',,,,,,,,,,,'] };
  S.fz_tanks = { name: 'Coolant tanks', tall: false, rows: [
    ',,,,,,,',
    ',o=o=o,',
    ',.....,',
    ',,,,,,,'] };
  S.ug_ring = { name: 'Ring of columns', tall: false, rows: [
    ',,,,,,,,,',
    ',,,o.o,,,',
    ',,o...o,,',
    ',,..=..,,',
    ',,o...o,,',
    ',,,o.o,,,',
    ',,,,,,,,,'] };
  S.rg_dolmens = { name: 'Dolmens', tall: false, rows: [
    ',,,,,,,,,',
    ',o=o.o=o,',
    ',.......,',
    ',o=o.o=o,',
    ',,,,,,,,,'] };
  S.rg_arches = { name: 'Rune arcade', tall: true, rows: [
    ',,,,,,,,,,,',
    ',#.##.##.#,',
    ',#.##.##.#,',
    ',,,,,,,,,,,'] };
  S.hd_heap = { name: 'Coin heap', tall: false, rows: [
    ',,,,,,,',
    ',,###,,',
    ',#####,',
    ',,###,,',
    ',,,,,,,'] };
  S.hd_pillars = { name: 'Dragon pillars', tall: false, rows: [
    ',,,,,,,,,',
    ',o.....o,',
    ',..===..,',
    ',o.....o,',
    ',,,,,,,,,'] };
  S.jd_crag = { name: 'Crag', tall: false, rows: [
    ',,,,,',
    ',,#,,',
    ',###,',
    ',,#,,',
    ',,,,,'] };
  S.bv_bank = { name: 'Leaf bank', tall: false, rows: [
    ',,,,,,,',
    ',,##,,,',
    ',####,,',
    ',,###,,',
    ',,,,,,,'] };
  S.ms_colonnade = { name: 'Braided colonnade', tall: false, rows: [
    ',,,,,,,,,,,',
    ',o..o..o..,',
    ',.........,',
    ',o..o..o..,',
    ',,,,,,,,,,,'] };
  S.ms_basin = { name: 'Mosaic basin', tall: false, rows: [
    ',,,,,,,,',
    ',.====.,',
    ',.=~~=.,',
    ',.=~~=.,',
    ',.====.,',
    ',,,,,,,,'] };
  S.pl_colonnade = { name: 'Ionic colonnade', tall: false, rows: [
    ',,,,,,,,,,,,,',
    ',o.o.o.o.o.o,',
    ',...........,',
    ',o.o.o.o.o.o,',
    ',,,,,,,,,,,,,'] };
  S.pl_pool = { name: 'Reflecting pool', tall: false, rows: [
    ',,,,,,,,,',
    ',.......,',
    ',.~~~~~.,',
    ',.~~~~~.,',
    ',.......,',
    ',,,,,,,,,'] };
  S.rh_cars = { name: 'Crushed cars', tall: false, rows: [
    ',,,,,,,,,',
    ',==.===.,',
    ',.......,',
    ',.===.==,',
    ',,,,,,,,,'] };
  S.rh_drums = { name: 'Drum stack', tall: false, rows: [
    ',,,,,,',
    ',oo.o,',
    ',o...,',
    ',,,,,,'] };
  // bamboo: groves standing in the clearings (walls = dense bamboo, posts = a fistful of stalks)
  S.ba_grove = { name: 'Bamboo grove', tall: false, rows: [
    ',,,,,,,',
    ',,##o,,',
    ',####,,',
    ',o###,,',
    ',,##,,,',
    ',,,,,,,'] };
  S.ba_clumps = { name: 'Bamboo clumps', tall: false, rows: [
    ',,,,,,,,',
    ',o..o.o,',
    ',.o....,',
    ',...o.o,',
    ',,,,,,,,'] };
  S.ba_fence = { name: 'Tea garden fence', tall: false, rows: [
    ',,,,,,,,,,',
    ',===.====,',
    ',........,',
    ',,,,,,,,,,'] };

  // ============================================================================================ 1. THE AMBERFALL BLUFFS
  // Golden autumn on the sandstone bluffs over a deep blue lake. The landing (level 0) by the water, up onto the first bluff, round
  // the lake's shore and over the natural arch (a stone bridge across the inlet) to the high bluff with its little watchtower.
  add({ id: 'amberfall_bluffs', sizeScale: 1.14, thick: 1.2, name: 'The Amberfall Bluffs', theme: 'amberfall', type: 'open', frontScale: .45,
    scatter: { clumps: 2, rocks: .012, pits: 0, lows: 2 },
    nodes: [n('e', .08, .12, 4.5, 'clearing', 'entry', { level: 0 }), n('ld', .3, .18, [6.5, 7], 'clearing', '', { level: 0 }), n('c1', .12, .44, [4.5, 5], 'clearing', 'chest', { level: 1 }),
      n('b1', .4, .46, [7, 7.5], 'clearing', '', { level: 1 }), n('sh', .72, .2, [5.5, 6], 'clearing', '', { level: 0 }), n('c2', .9, .44, [4.5, 5], 'clearing', 'chest', { level: 1 }),
      n('b2', .32, .8, [6, 6.5], 'clearing', '', { level: 2 }), n('b', .78, .8, 9, 'clearing', 'boss', { level: 2 })],
    edges: [e('e', 'ld', 'path', [4, 4.5]), e('ld', 'c1', 'path', 3.6, null, STAIRS(3)), e('ld', 'b1', 'path', 4, null, STAIRS(3)), e('ld', 'sh', 'path', 4, [[.5, .12]]),
      e('sh', 'c2', 'path', 3.6, null, STAIRS(3)), e('sh', 'b1', 'path', 3.6, null, Object.assign({ opt: .6 }, STAIRS(3))), e('b1', 'b2', 'path', 4, null, STAIRS(3)),
      e('c1', 'b2', 'path', 3.4, null, STAIRS(3)), e('b1', 'b', 'path', 4, [[.62, .6]], STAIRS(3)), e('b2', 'b', 'path', 4), e('c2', 'b', 'path', 3.6, null, STAIRS(3))],
    features: [{ t: 'lake', c: [.6, .4], rx: .11, ry: .08, noise: .5 }, { t: 'lake', c: [.14, .66], rx: .05, ry: .06, noise: .5, opt: .7 },
      { t: 'structure', id: 'af_stones', x: .3, y: .18 }, { t: 'structure', id: 'af_knoll', x: .4, y: .46, count: 2, spread: .05 }, { t: 'structure', id: 'af_knoll', x: .78, y: .8, opt: .6 }] });

  // ============================================================================================ 2. THE BRASSWORKS
  // Inside a great verdigris engine. A canal of black water snakes through it (the main pipe run follows it, bridges cross it); the
  // boiler house, the pump hall, the valve gallery; the boss waits in the anchor room behind the engine's heart.
  add({ id: 'brass_engine', sizeScale: 1.2, thick: 1.12, name: 'The Brassworks', theme: 'brassworks', type: 'rooms', frontScale: .4,
    scatter: { rocks: .015, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 3.5, 'rect', 'entry'), n('bh', .32, .14, [6.5, 7], 'machines'), n('vg', .66, .12, [5, 5.5], 'racks', 'chest'), n('ph', .22, .5, [7, 7.5], 'rect'),
      n('ht', .56, .48, [7.5, 8], 'cross'), n('st', .14, .84, [5, 5.5], 'racks', 'chest'), n('cr', .5, .82, [5.5, 6], 'machines'), n('b', .84, .78, 9, 'rect', 'boss')],
    edges: [e('e', 'bh', 'hall', 3.6), e('bh', 'vg', 'hall', 3.4), e('bh', 'ph', 'hall', 3.6), e('bh', 'ht', 'hall', 3.6, null, { opt: .6 }), e('vg', 'ht', 'corridor', 3.2), e('ph', 'ht', 'hall', 3.8),
      e('ph', 'st', 'hall', 3.4), e('st', 'cr', 'hall', 3.4), e('ht', 'cr', 'hall', 3.6), e('ht', 'b', 'hall', 4), e('cr', 'b', 'hall', 3.8)].map(x => Object.assign({ road: 1.1 }, x)),
    features: [{ t: 'river', pts: [[.0, .32], [.3, .32], [.42, .3], [.44, .66], [.7, .64], [.72, 1]], w: [2.6, 3.2], bridges: 1, bw: 3 },
      { t: 'structure', id: 'bs_pipes', x: .22, y: .5, count: 2, spread: .05 }, { t: 'structure', id: 'bs_boiler', x: .32, y: .14 }, { t: 'structure', id: 'bs_boiler', x: .56, y: .48, opt: .6 }] });

  // ============================================================================================ 3. THE CONFECTIONERY
  // A bakery for giants. Long cake-walled halls with chocolate-bar floors, the cake stands, the chocolate river (crossed on wafer
  // bridges), the icing room, and the great tiered cake where the boss waits.
  add({ id: 'confectionery_halls', sizeScale: 1.14, thick: 1.12, name: 'The Confectionery', theme: 'confectionery', type: 'rooms', frontScale: .4,
    scatter: { rocks: .012, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('h1', .36, .14, [7, 7.5], 'rect'), n('c1', .76, .12, [5, 5.5], 'stalls', 'chest'), n('h2', .18, .5, [7, 7.5], 'rect'),
      n('ic', .52, .46, [7.5, 8], 'cross'), n('c2', .14, .86, [5, 5.5], 'stalls', 'chest'), n('h3', .48, .82, [6, 6.5], 'rect'), n('b', .84, .76, 9.5, 'court', 'boss')],
    edges: [e('e', 'h1', 'hall', 4.4), e('e', 'h2', 'hall', 4.4), e('h1', 'c1', 'hall', 3.8), e('h1', 'ic', 'hall', 4.4), e('h2', 'ic', 'hall', 4.4, null, { opt: .6 }), e('h2', 'c2', 'hall', 3.8),
      e('c2', 'h3', 'hall', 3.8), e('ic', 'h3', 'hall', 4.2), e('ic', 'b', 'hall', 4.6), e('h3', 'b', 'hall', 4.4), e('c1', 'b', 'hall', 3.6, null, { opt: .4 })].map(x => Object.assign({ road: 1.2 }, x)),
    features: [{ t: 'river', pts: [[.0, .66], [.3, .64], [.4, .58], [.7, .6], [.86, .5], [1, .42]], w: [2.8, 3.4], bridges: 1, bw: 3.2 },
      { t: 'structure', id: 'cf_cakes', x: .36, y: .14 }, { t: 'structure', id: 'cf_cakes', x: .18, y: .5, opt: .7 }, { t: 'structure', id: 'cf_bars', x: .52, y: .46, count: 2, spread: .05 },
      { t: 'structure', id: 'cf_cakes', x: .84, y: .76, opt: .5 }] });

  // ============================================================================================ 4. THE CELESTIAL TEMPLE
  // A gothic temple open to the sky, the sun's half gilded and the moon's half violet. The porch, the nave of spires, the two
  // transepts (one each side of the star well, an open drop to the stars), the choir, and the boss under the great rose.
  add({ id: 'celestial_nave', sizeScale: 1.2, thick: 1.15, name: 'The Celestial Temple', theme: 'celestial', type: 'rooms', frontScale: .38,
    scatter: { rocks: .012, pits: 1, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('po', .3, .14, [5.5, 6], 'cross'), n('nv', .46, .38, [8.5, 9], 'rect'), n('t1', .8, .2, [5.5, 6], 'shrine', 'chest'),
      n('t2', .14, .56, [5.5, 6], 'shrine', 'chest'), n('ch', .6, .7, [6.5, 7], 'cross'), n('lo', .24, .84, [5, 5.5], 'octo'), n('b', .86, .84, 9, 'court', 'boss')],
    edges: [e('e', 'po', 'hall', 3.8), e('po', 'nv', 'hall', 4.4), e('po', 't1', 'hall', 3.6), e('t1', 'nv', 'hall', 3.6), e('nv', 't2', 'hall', 3.6), e('nv', 'ch', 'hall', 4.4),
      e('t2', 'lo', 'hall', 3.6), e('lo', 'ch', 'hall', 3.6), e('ch', 'b', 'hall', 4.2), e('t1', 'b', 'corridor', 3.2, [[.9, .5]], { opt: .5 })].map(x => Object.assign({ road: 1.2 }, x)),
    features: [{ t: 'structure', id: 'ce_nave', x: .46, y: .38 }, { t: 'structure', id: 'ce_well', x: .6, y: .7, opt: .8 }, { t: 'lake', c: [.62, .46], rx: .045, ry: .04, noise: .3, opt: .7 },
      { t: 'lake', c: [.32, .62], rx: .04, ry: .045, noise: .3, opt: .7 }] });

  // ============================================================================================ 5. THE CIRCUIT BOARD
  // Down on a circuit board. Bus lines (paths) run between the components; chips stand in the big pads with their legs out,
  // capacitor banks, a broken trace you cross over live current; the processor at the end where the boss waits.
  add({ id: 'circuit_board', sizeScale: 1.16, thick: 1.1, name: 'The Circuit Board', theme: 'circuit', type: 'rooms', frontScale: .4,
    transform: { rot: '90', mirror: true, squash: [.92, 1.08], jitter: .4 },
    scatter: { rocks: .012, pits: 1, lows: 2 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('p1', .38, .12, [7, 7.5], 'rect'), n('c1', .78, .14, [5, 5.5], 'machines', 'chest'), n('p2', .16, .46, [6, 6.5], 'rect'),
      n('p3', .5, .46, [8, 8.5], 'rect'), n('c2', .14, .84, [5, 5.5], 'machines', 'chest'), n('p4', .46, .82, [6, 6.5], 'rect'), n('b', .84, .7, 9, 'rect', 'boss')],
    edges: [e('e', 'p1', 'road', 4, [[.2, .1]]), e('p1', 'c1', 'road', 3.6), e('p1', 'p3', 'road', 4, [[.42, .3]]), e('e', 'p2', 'road', 3.6, [[.1, .3]]), e('p2', 'p3', 'road', 3.6), e('p2', 'c2', 'road', 3.6),
      e('c2', 'p4', 'road', 3.6), e('p3', 'p4', 'road', 3.6, null, { opt: .6 }), e('p3', 'b', 'road', 4.2, [[.7, .48]]), e('p4', 'b', 'road', 4), e('c1', 'b', 'road', 3.4, [[.86, .4]], { opt: .5 })],
    features: [{ t: 'structure', id: 'cb_chip', x: .38, y: .12 }, { t: 'structure', id: 'cb_chip', x: .5, y: .46 }, { t: 'structure', id: 'cb_caps', x: .16, y: .46 },
      { t: 'structure', id: 'cb_caps', x: .46, y: .82, opt: .7 }, { t: 'river', pts: [[.62, .0], [.64, .3], [.72, .58], [1, .6]], w: [2.2, 2.6], bridges: 1, bw: 3 }] });

  // ============================================================================================ 6. THE GLACIER
  // (was Conestoga Cold Storage's campaign template; the zone took the Deep Freezer's layout 2026-12-01.) Inside the ice: the
  // snout at the front, a maze of braided crevasses through the body of the glacier, a crystal vault in the middle, the boss in
  // the blue heart at the far end.
  add({ id: 'glacier_vaults', sizeScale: 1.08, thick: 1, name: 'The Glacier', theme: 'glacier', type: 'cave', frontScale: .8,
    variants: [{ id: 'crevasses', name: 'Crevasses', w: 2 }, { id: 'vault', name: 'Crystal vault', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 2 },
    nodes: [n('e', .07, .1, 4.5, 'cavern', 'entry'), n('dock', .3, .14, [6, 7], 'crater'), n('in', .44, .36, 3, 'none'), n('fz', .5, .62, [5.5, 6.5], 'spires', '', { v: ['vault'] }),
      n('b', .86, .86, 8, 'cavern', 'boss'), n('c1', .86, .2, 2, 'none', 'chest'), n('c2', .2, .8, 2, 'none', 'chest')],
    edges: [e('e', 'dock', 'tunnel', 5), e('dock', 'in', 'tunnel', 4)],
    features: [{ t: 'modules', pts: [[.36, .26], [.97, .26], [.97, .97], [.06, .97], [.06, .5]], set: 'caverns', braid: .8, choke: .1 }] });

  // ============================================================================================ 7. THE GRIM UNDERGROWTH
  // A drowned wood gone bad. Paths of old cobble between moss-heaped banks, a stream of blood winding through it, the ring of
  // columns where the gargoyles watch, the bone heap and the boss in the hollow.
  add({ id: 'grim_undergrowth', sizeScale: 1.2, thick: 1.15, beads: { every: 12, r: [4, 5], shape: ['clearing', 'grove'] }, name: 'The Grim Undergrowth', theme: 'undergrowth', type: 'open', frontScale: .5,
    scatter: { clumps: 2, rocks: .02, pits: 1, lows: 1 },
    nodes: [n('e', .08, .1, 4.5, 'clearing', 'entry'), n('a', .32, .2, [6.5, 7], 'grove'), n('c1', .74, .14, [4.5, 5], 'clearing', 'chest'), n('rg', .5, .48, [7.5, 8], 'clearing'),
      n('c2', .12, .56, [4.5, 5], 'grove', 'chest'), n('d', .34, .82, [6, 6.5], 'clearing'), n('b', .84, .8, 9, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', [4, 4.5]), e('a', 'c1', 'path', 3.6), e('a', 'rg', 'path', 4), e('c1', 'rg', 'path', 3.4, null, { opt: .6 }), e('a', 'c2', 'path', 3.6), e('c2', 'd', 'path', 3.6),
      e('rg', 'd', 'path', 4), e('rg', 'b', 'path', 4.2), e('d', 'b', 'path', 4)],
    features: [{ t: 'river', pts: [[.0, .36], [.24, .4], [.42, .66], [.64, .62], [.78, 1]], w: [2.4, 3], bridges: 1, bw: 3 },
      { t: 'structure', id: 'ug_ring', x: .5, y: .48 }, { t: 'lake', c: [.84, .5], rx: .05, ry: .04, noise: .6, opt: .7 }] });

  // ============================================================================================ 8. THE RUNIC GROTTO
  // A cave of violet rock under a forest of cyan pines. Tunnels between grottoes, the still black lake full of motes, the rune
  // arcade, the dolmen field, and the deepest grotto where the boss waits.
  add({ id: 'runic_grotto', sizeScale: 1.22, thick: 1.15, beads: { every: 13, r: [4, 5], shape: ['cavern', 'pond'] }, name: 'The Runic Grotto', theme: 'grotto', type: 'cave',
    scatter: { rocks: .02, pits: 1, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'cavern', 'entry'), n('g1', .34, .18, [7.5, 8], 'cavern'), n('c1', .74, .14, [5, 5.5], 'cavern', 'chest'), n('lk', .24, .52, [7.5, 8], 'cavern'),
      n('ar', .58, .46, [7, 7.5], 'clearing'), n('c2', .1, .84, [4.5, 5], 'cavern', 'chest'), n('df', .42, .82, [6.5, 7], 'clearing'), n('b', .84, .8, 9.5, 'cavern', 'boss')],
    edges: [e('e', 'g1', 'tunnel', 4), e('g1', 'c1', 'tunnel', 3.6), e('g1', 'lk', 'tunnel', 3.8), e('g1', 'ar', 'tunnel', 3.8), e('c1', 'ar', 'tunnel', 3.4, null, { opt: .6 }), e('lk', 'c2', 'tunnel', 3.4),
      e('lk', 'df', 'tunnel', 3.8), e('ar', 'df', 'tunnel', 3.6, null, { opt: .6 }), e('ar', 'b', 'tunnel', 4), e('df', 'b', 'tunnel', 4)],
    features: [{ t: 'lake', c: [.24, .58], rx: .06, ry: .045, noise: .6 }, { t: 'structure', id: 'rg_arches', x: .58, y: .46 }, { t: 'structure', id: 'rg_dolmens', x: .42, y: .82 },
      { t: 'lake', c: [.66, .7], rx: .035, ry: .03, noise: .5, opt: .6 }] });

  // ============================================================================================ 9. THE DRAGON'S HOARD
  // A dragon's lair under the mountain. Gold everywhere, black rock showing through here and there, one short lava channel: drifts of coin, the
  // treasure halls with their dragon pillars, the counting room, and the hoard itself where the boss sleeps on the heap.
  add({ id: 'dragons_hoard', sizeScale: 1.2, thick: 1.15, beads: { every: 12, r: [4, 5.5], shape: ['cavern', 'blobs'] }, name: "The Dragon's Hoard", theme: 'hoard', type: 'cave', frontScale: .45,
    scatter: { rocks: .02, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4.5, 'cavern', 'entry'), n('f1', .34, .18, [7.5, 8], 'cavern'), n('th', .7, .16, [6, 6.5], 'rect', 'chest'), n('f2', .2, .52, [7.5, 8], 'blobs'),
      n('cr', .54, .48, [7, 7.5], 'rect'), n('c2', .86, .42, [5, 5.5], 'cavern', 'chest'), n('f3', .38, .84, [6.5, 7], 'cavern'), n('b', .84, .82, 10, 'cavern', 'boss')],
    edges: [e('e', 'f1', 'tunnel', 4), e('f1', 'th', 'tunnel', 3.8), e('f1', 'f2', 'tunnel', 4), e('f2', 'cr', 'tunnel', 3.8), e('th', 'cr', 'tunnel', 3.6, null, { opt: .6 }), e('th', 'c2', 'tunnel', 3.4),
      e('cr', 'c2', 'tunnel', 3.4, null, { opt: .5 }), e('f2', 'f3', 'tunnel', 3.8), e('cr', 'b', 'tunnel', 4.2), e('f3', 'b', 'tunnel', 4)],
    features: [{ t: 'river', pts: [[.3, .26], [.44, .34], [.68, .64], [.64, .8]], w: [1.6, 2.1], bridges: 1, bw: 3.2 },   // one short lava channel, not a river across the map
      { t: 'structure', id: 'hd_pillars', x: .7, y: .16 }, { t: 'structure', id: 'hd_pillars', x: .54, y: .48 }, { t: 'structure', id: 'hd_heap', x: .2, y: .52, count: 2, spread: .05 },
      { t: 'structure', id: 'hd_heap', x: .84, y: .82, count: 2, spread: .06 }] });

  // ============================================================================================ 10. THE JADE CLIFFS
  // Shrines on the cliffs. A blue cove at the foot (level 0), stairs cut up the crags from terrace to terrace (levels 1-3), cherry
  // trees and bamboo clinging on; two wayside shrines (landmarks jd_shrine_a/b on nodes 'sa', 'sb') and the great pagoda (jd_pagoda,
  // node 'pg') on the high terrace before the summit where the boss waits.
  add({ id: 'jade_cliffs', sizeScale: 1.2, thick: 1.15, name: 'The Jade Cliffs', theme: 'jade', type: 'open', frontScale: .42,
    transform: { rot: 'none', mirror: true, squash: [.94, 1.06], jitter: .6 },
    scatter: { clumps: 2, rocks: .018, pits: 0, lows: 1 },
    nodes: [n('e', .1, .9, 4.5, 'clearing', 'entry', { level: 0 }), n('cv', .4, .86, [6, 6.5], 'clearing', '', { level: 0 }), n('sa', .8, .84, [5, 5.5], 'clearing', 'chest', { level: 1 }),
      n('t1', .56, .62, [6, 6.5], 'clearing', '', { level: 1 }), n('sb', .14, .58, [5, 5.5], 'clearing', 'chest', { level: 1 }), n('pg', .38, .38, [7.5, 8], 'clearing', '', { level: 2 }),
      n('t3', .8, .34, [5.5, 6], 'clearing', '', { level: 2 }), n('b', .5, .1, 8.5, 'clearing', 'boss', { level: 3 })],
    edges: [e('e', 'cv', 'path', 4.2), e('cv', 'sa', 'path', 3.8, null, STAIRS(3)), e('cv', 't1', 'path', 4, null, STAIRS(3)), e('sa', 't1', 'path', 3.4),
      e('e', 'sb', 'path', 3.6, null, STAIRS(3)), e('sb', 'pg', 'path', 3.6, null, STAIRS(3)), e('t1', 'pg', 'path', 4, null, STAIRS(3)), e('t1', 't3', 'path', 3.6, null, STAIRS(3)),
      e('pg', 't3', 'path', 3.6, null, { opt: .5 }), e('pg', 'b', 'path', 4.2, null, STAIRS(3)), e('t3', 'b', 'path', 3.8, null, STAIRS(3))],
    features: [{ t: 'lake', c: [.32, .97], rx: .16, ry: .05, noise: .6 }, { t: 'lake', c: [.7, .7], rx: .04, ry: .035, noise: .5, opt: .6 },
      { t: 'structure', id: 'jd_crag', x: .56, y: .62, opt: .7 }, { t: 'structure', id: 'jd_crag', x: .4, y: .86, count: 2, spread: .05 }, { t: 'structure', id: 'jd_crag', x: .8, y: .34, opt: .6 }] });

  // ============================================================================================ 11. THE BLOOMVINE TANGLE
  // A sunken garden gone wild. Islands of heaped leaves in blue water, joined by the stems of giant vines you walk along; lily pads,
  // daisies taller than you, pearls hanging off every bank. The way forks round the middle and meets again.
  add({ id: 'bloomvine_tangle', sizeScale: 1, thick: 1, name: 'The Bloomvine Tangle', theme: 'bloomvine', type: 'open', base: 'pit',
    scatter: { clumps: 1, rocks: .02, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, [6, 6.5], 'island', 'entry'), n('a', .34, .18, [8.5, 9.5], 'island'), n('b1', .7, .16, [7.5, 8.5], 'island'), n('b2', .24, .54, [8, 9], 'island'),
      n('c', .6, .5, [9.5, 10.5], 'island'), n('i1', .9, .4, [3.5, 4], 'island', 'chest'), n('i2', .08, .84, [3.5, 4], 'island', 'chest'), n('d', .44, .84, [7.5, 8.5], 'island'),
      n('b', .86, .86, 10, 'island', 'boss')],
    edges: [e('e', 'a', 'plank', 3), e('a', 'b1', 'plank', 3), e('a', 'b2', 'plank', 3), e('b1', 'c', 'plank', 3), e('b2', 'c', 'plank', 3), e('b1', 'i1', 'plank', 2.6),
      e('b2', 'i2', 'plank', 2.6), e('c', 'd', 'plank', 3), e('b2', 'd', 'plank', 3, null, { opt: .5 }), e('c', 'b', 'plank', 3.2), e('d', 'b', 'plank', 3.2)],
    features: [{ t: 'border', side: 'n', kind: 'wall', depth: .14, noise: .12 }, { t: 'border', side: 'nw', kind: 'wall', depth: .06, noise: .1 },
      { t: 'structure', id: 'bv_bank', x: .34, y: .18, count: 3, spread: .05 }, { t: 'structure', id: 'bv_bank', x: .6, y: .5, count: 3, spread: .05 }, { t: 'structure', id: 'bv_bank', x: .86, y: .86, count: 2, spread: .05 },
      { t: 'area', fill: 'wall', c: [.5, .3], rx: .05, ry: .04, noise: 1.2 }, { t: 'area', fill: 'wall', c: [.2, .96], rx: .06, ry: .035, noise: 1.2 }] });

  // ============================================================================================ 12. THE MOSAIC TERRACES
  // Half outdoors, half in (2026-12-02). Level 0 is OUTSIDE (the theme shades it as ochre rock + sand): the entry yard, the rocky
  // water stair down to the blue river, a boulder field, and a sunken chest grotto. Stairs climb into the palace at level 1+ (INSIDE:
  // sandstone halls with mosaic accents): the colonnade, the basin court, the gallery, and the throne court at the top (level 2).
  add({ id: 'mosaic_terraces', sizeScale: 1.18, thick: 1.15, name: 'The Mosaic Terraces', theme: 'mosaic', type: 'rooms', frontScale: .4,
    scatter: { rocks: .012, pits: 0, lows: 1 },
    nodes: [n('e', .08, .12, 4.5, 'clearing', 'entry', { level: 0 }), n('o1', .28, .2, [7, 7.5], 'clearing', '', { level: 0 }), n('c1', .08, .5, [4.5, 5], 'cavern', 'chest', { level: 0 }),
      n('o2', .3, .52, [7.5, 8], 'clearing', '', { level: 0 }), n('o3', .2, .84, [6, 6.5], 'blobs', 'chest', { level: 0 }),
      n('cl', .64, .2, [6.5, 7], 'rect', '', { level: 1 }), n('c2', .9, .14, [4.5, 5], 'stalls', 'chest', { level: 1 }), n('bs', .66, .52, [7, 7.5], 'court', '', { level: 1 }),
      n('ga', .56, .84, [5.5, 6], 'cross', '', { level: 1 }), n('b', .86, .8, 9, 'court', 'boss', { level: 2 })],
    edges: [e('e', 'o1', 'path', 4.2), e('o1', 'c1', 'path', 3.8), e('o1', 'o2', 'path', 4.4), e('c1', 'o2', 'path', 3.6, null, { opt: .6 }), e('o2', 'o3', 'path', 4),
      e('o1', 'cl', 'hall', 4, null, Object.assign({ road: 1.1 }, STAIRS(3))), e('o2', 'bs', 'hall', 4, null, Object.assign({ road: 1.1, opt: .6 }, STAIRS(3))),
      e('o3', 'ga', 'hall', 3.8, null, Object.assign({ road: 1.1 }, STAIRS(3))),
      e('cl', 'c2', 'hall', 3.6, null, { road: 1.1 }), e('cl', 'bs', 'hall', 4, null, { road: 1.1 }), e('bs', 'ga', 'hall', 3.8, null, { road: 1.1 }),
      e('bs', 'b', 'hall', 4.2, null, Object.assign({ road: 1.1 }, STAIRS(3))), e('ga', 'b', 'hall', 4, null, Object.assign({ road: 1.1 }, STAIRS(3)))],
    features: [{ t: 'river', pts: [[.0, .32], [.14, .36], [.18, .62], [.0, .72]], w: [2.6, 3.2], bridges: 1, bw: 3 }, { t: 'lake', c: [.3, .56], rx: .05, ry: .04, noise: .5 },
      { t: 'structure', id: 'af_stones', x: .28, y: .2 }, { t: 'structure', id: 'af_knoll', x: .3, y: .5, opt: .7 }, { t: 'structure', id: 'af_stones', x: .2, y: .84, opt: .6 },
      { t: 'structure', id: 'ms_colonnade', x: .64, y: .2 }, { t: 'structure', id: 'ms_basin', x: .66, y: .52 }, { t: 'structure', id: 'ms_colonnade', x: .86, y: .8, opt: .6 }] });

  // ============================================================================================ 13. THE MARBLE PALACE
  // White marble and gold. The great stair, the long gallery of arcades, the reflecting-pool court, the sculpture hall, the
  // library, and the throne room up the last stair.
  add({ id: 'marble_palace', sizeScale: 1.2, thick: 1.15, name: 'The Marble Palace', theme: 'palace', type: 'rooms', frontScale: .38,
    scatter: { rocks: .012, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry', { level: 0 }), n('gs', .32, .12, [6, 6.5], 'cross', '', { level: 0 }), n('gl', .66, .14, [5.5, 6], 'hall', 'chest', { level: 1 }),
      n('pc', .3, .46, [8, 8.5], 'court', '', { level: 1 }), n('sh', .66, .48, [6.5, 7], 'rect', '', { level: 1 }), n('lb', .14, .82, [5, 5.5], 'racks', 'chest', { level: 1 }),
      n('an', .5, .8, [5.5, 6], 'rect', '', { level: 1 }), n('b', .84, .8, 9, 'court', 'boss', { level: 2 })],
    edges: [e('e', 'gs', 'hall', 4), e('gs', 'gl', 'hall', 3.6, null, STAIRS(3)), e('gs', 'pc', 'hall', 4.2, null, STAIRS(3)), e('gl', 'sh', 'hall', 3.6), e('pc', 'sh', 'hall', 4),
      e('pc', 'lb', 'hall', 3.6), e('lb', 'an', 'hall', 3.6), e('sh', 'an', 'hall', 3.6, null, { opt: .6 }), e('sh', 'b', 'hall', 4, null, STAIRS(3)), e('an', 'b', 'hall', 4, null, STAIRS(3))].map(x => Object.assign({ road: 1.2 }, x)),
    features: [{ t: 'structure', id: 'pl_pool', x: .3, y: .46 }, { t: 'structure', id: 'pl_colonnade', x: .66, y: .48 }, { t: 'structure', id: 'pl_colonnade', x: .32, y: .12, opt: .6 },
      { t: 'structure', id: 'pl_pool', x: .84, y: .8, opt: .5 }] });

  // ============================================================================================ 14. THE RUST HEAP
  // A scrapyard the size of a country. Lanes bulldozed through the heaps, stacks of crushed cars, drums burning, black oil pools,
  // the crusher yard and the boss on the big heap.
  add({ id: 'rust_heap', sizeScale: 1.2, thick: 1.15, beads: { every: 12, r: [4, 5.5], shape: ['clearing', 'blobs'] }, name: 'The Rust Heap', theme: 'scrapheap', type: 'open', frontScale: .5,
    scatter: { clumps: 3, rocks: .02, pits: 2, lows: 2 },
    nodes: [n('e', .08, .1, 4.5, 'clearing', 'entry'), n('y1', .32, .18, [7, 7.5], 'clearing'), n('c1', .72, .12, [4.5, 5], 'blobs', 'chest'), n('cy', .5, .48, [8, 8.5], 'clearing'),
      n('y2', .16, .56, [6, 6.5], 'blobs'), n('c2', .14, .88, [4.5, 5], 'clearing', 'chest'), n('y3', .46, .84, [6, 6.5], 'clearing'), n('b', .84, .78, 9, 'clearing', 'boss')],
    edges: [e('e', 'y1', 'road', 4.4), e('y1', 'c1', 'road', 3.6), e('y1', 'cy', 'road', 4.4), e('c1', 'cy', 'road', 3.6, null, { opt: .5 }), e('y1', 'y2', 'road', 4), e('y2', 'cy', 'road', 4, null, { opt: .6 }),
      e('y2', 'c2', 'road', 3.6), e('c2', 'y3', 'road', 3.6), e('cy', 'y3', 'road', 4), e('cy', 'b', 'road', 4.4), e('y3', 'b', 'road', 4.2)],
    features: [{ t: 'structure', id: 'rh_cars', x: .5, y: .48, count: 2, spread: .05 }, { t: 'structure', id: 'rh_cars', x: .32, y: .18 }, { t: 'structure', id: 'rh_drums', x: .16, y: .56, count: 2, spread: .04 },
      { t: 'lake', c: [.68, .62], rx: .045, ry: .035, noise: .6 }, { t: 'lake', c: [.3, .7], rx: .035, ry: .03, noise: .6, opt: .6 }] });

  // ============================================================================================ 15. THE BAMBOO FOREST
  // Clearings in a bamboo forest, mostly flat (like the Poppy Field) - but there are no fences: the forest itself closes in on every
  // side, stalks packed so tight nothing gets through. Stepping-stone paths wind from clearing to clearing; groves and clumps of
  // bamboo stand in the clearings to fight round; ponds; a tea-garden fence; the boss in the moon-viewing glade.
  add({ id: 'bamboo_forest', sizeScale: 1.22, thick: 1.25, beads: { every: 12, r: [4, 5.5], shape: ['clearing', 'grove'] }, name: 'The Bamboo Forest', theme: 'bamboo', type: 'open', frontScale: .55,
    variants: [{ id: 'groves', name: 'Groves', w: 2 }, { id: 'ponds', name: 'Ponds', w: 1 }],
    scatter: { clumps: 4, rocks: .03, pits: 1, lows: 0 },
    nodes: [n('e', .08, .12, 4.5, 'clearing', 'entry'), n('a', .3, .2, [6, 7], 'clearing'), n('c1', .18, .5, [5, 6], 'grove', 'chest'), n('m', .52, .42, [7, 8], 'clearing'),
      n('c2', .82, .26, [5, 6], 'pond', 'chest'), n('d', .46, .76, [6, 7], 'grove'), n('b', .86, .84, 8, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', [4, 4.5]), e('a', 'c1', 'path', 3.8), e('a', 'm', 'path', 4), e('c1', 'd', 'path', 3.8), e('m', 'c2', 'path', 3.8), e('m', 'd', 'path', 4),
      e('c2', 'b', 'path', 3.8), e('d', 'b', 'path', 4), e('m', 'b', 'path', 3.8, [[.74, .58]], { opt: .5 })],
    features: [{ t: 'structure', id: 'ba_grove', x: .52, y: .42, count: 2, spread: .05 }, { t: 'structure', id: 'ba_clumps', x: .3, y: .2 }, { t: 'structure', id: 'ba_clumps', x: .46, y: .76 },
      { t: 'structure', id: 'ba_grove', x: .86, y: .84, opt: .6 }, { t: 'structure', id: 'ba_fence', x: .18, y: .5, opt: .7 },
      { t: 'lake', c: [.68, .6], rx: .05, ry: .04, noise: .5, v: ['ponds'] }, { t: 'lake', c: [.3, .62], rx: .04, ry: .035, noise: .5, v: ['ponds'] },
      { t: 'structure', id: 'ba_grove', x: .66, y: .58, v: ['groves'] }] });
})();
