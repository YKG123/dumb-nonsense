'use strict';
// Lanternwitch — MAP-ONLY signature templates, second batch (js/data/maps.js AREA_DEFS; themes js/art/themes_sig_{a,b,c}.js, landmarks
// js/art/setpieces_signature2.js, live effects js/zonefx.js). Same format + rules as the campaign templates (legend in js/terrain.js):
// one clear way to the boss, side rooms that are a short detour (most of them with a chest), small local loops, no long dead ends.
// `sig: true` keeps them out of the random template pool (js/maps.js mapdefFor): their look and their live fx belong to their own theme.
(function () {
  const M = LW.MAPDEFS = LW.MAPDEFS || {}, S = LW.STRUCTS = LW.STRUCTS || {};
  const n = (id, x, y, r, shape, role, o) => Object.assign({ id, x, y, r, shape: shape || null, role: role || '' }, o || {});
  const e = (a, b, kind, w, pts, o) => Object.assign({ a, b, kind, w }, pts ? { pts } : {}, o || {});
  const TF = { rot: '90', mirror: true, squash: [.92, 1.1], jitter: 1 };
  const STAIRS = (len, at) => Object.assign({ ramp: 'stairs', rampLen: len || 2 }, at !== undefined ? { rampAt: at } : {});
  const add = def => { M[def.id] = Object.assign({ transform: TF, sig: true }, def); };

  // ============================================================================================ STRUCTURES
  // legend: # wall  % broken wall  + wall that never decays  . floor  d door  D auto door  _ path  , yard  = low  o post  ~ water
  // brickworks: a diamond of brick round a well of acid (the floating rhombi of the brickyard)
  S.bw_diamond = { name: 'Brick diamond', tall: true, rows: [
    ',,,,,,,,,',
    ',,,,#,,,,',
    ',,,###,,,',
    ',,##~##,,',
    ',##~~~##,',
    ',,##~##,,',
    ',,,###,,,',
    ',,,,#,,,,',
    ',,,,,,,,,'] };
  S.bw_stacks = { name: 'Brick stacks', tall: false, rows: [
    ',,,,,,,,',
    ',==.o.=,',
    ',==...=,',
    ',...o..,',
    ',,,,,,,,'] };
  // bubble basin: a lump of bubbles on an island
  S.bb_cluster = { name: 'Bubble cluster', tall: false, rows: [
    ',,,,,,,',
    ',,##,,,',
    ',####,,',
    ',,####,',
    ',,,##,,',
    ',,,,,,,'] };
  S.bb_pipes = { name: 'Golden pipes', tall: false, rows: [
    ',,,,,,,,,',
    ',===.===,',
    ',,,,,,,,,',
    ',===.===,',
    ',,,,,,,,,'] };
  // burial bog: a family plot of headstones
  S.bog_plot = { name: 'Family plot', tall: false, rows: [
    ',,,,,,,',
    ',o.o.o,',
    ',.....,',
    ',o.=.o,',
    ',,,,,,,'] };
  // sun quarry: a colonnade, a few of the columns broken
  S.sq_colonnade = { name: 'Colonnade', tall: false, rows: [
    ',,,,,,,,,,,',
    ',o..o..o..,',
    ',.........,',
    ',o..o..o..,',
    ',,,,,,,,,,,'] };
  S.sq_crates = { name: 'Quarry crates', tall: false, rows: [
    ',,,,,,',
    ',==.=,',
    ',=...,',
    ',,,,,,'] };
  // greenhouse: a row of trellises (posts = lattice panels) between planters
  S.gh_trellis = { name: 'Trellis rows', tall: false, rows: [
    ',,,,,,,,,,',
    ',oooo.ooo,',
    ',........,',
    ',===..===,',
    ',........,',
    ',ooo.oooo,',
    ',,,,,,,,,,'] };
  // ice cream parlour: giant question marks, upright and upside down (wall glyphs standing in the halls)
  S.ic_q = { name: 'Question mark', tall: true, rows: [
    ',,,,,,,,',
    ',,####,,',
    ',##,,##,',
    ',,,,,##,',
    ',,,,##,,',
    ',,,##,,,',
    ',,,##,,,',
    ',,,,,,,,',
    ',,,##,,,',
    ',,,,,,,,'] };
  S.ic_qinv = { name: 'Inverted question mark', tall: true, rows: [
    ',,,,,,,,',
    ',,,##,,,',
    ',,,,,,,,',
    ',,,##,,,',
    ',,,##,,,',
    ',,##,,,,',
    ',##,,,,,',
    ',##,,##,',
    ',,####,,',
    ',,,,,,,,'] };
  S.ic_counter = { name: 'Freezer counter', tall: false, rows: [
    ',,,,,,,,,',
    ',=======,',
    ',.......,',
    ',,,,,,,,,'] };
  // the City of Locks: houses with auto doors (D). Shapes, not boxes: an L, a T, a cross, an octagon, a long hall, a U
  S.lc_houseL = { name: 'L house', tall: true, rows: [
    ',,,,,,,,,',
    ',#####,,,',
    ',#...#,,,',
    ',#...####',
    ',D......#',
    ',#......#',
    ',####D###',
    ',,,,,,,,,'] };
  S.lc_houseT = { name: 'T house', tall: true, rows: [
    ',,,,,,,,,,,',
    ',#########,',
    ',#.......#,',
    ',####.####,',
    ',,,,#.#,,,,',
    ',,,,#.#,,,,',
    ',,,,#D#,,,,',
    ',,,,,,,,,,,'] };
  S.lc_houseX = { name: 'Cross house', tall: true, rows: [
    ',,,,,,,,,,,',
    ',,,,#D#,,,,',
    ',,,##.##,,,',
    ',###...###,',
    ',D.......D,',
    ',###...###,',
    ',,,##.##,,,',
    ',,,,###,,,,',
    ',,,,,,,,,,,'] };
  S.lc_houseO = { name: 'Octagon house', tall: true, rows: [
    ',,,,,,,,,,',
    ',,,####,,,',
    ',,##..##,,',
    ',##....##,',
    ',D......#,',
    ',##....##,',
    ',,##..##,,',
    ',,,#D##,,,',
    ',,,,,,,,,,'] };
  S.lc_houseU = { name: 'U house', tall: true, rows: [
    ',,,,,,,,,,,',
    ',#########,',
    ',#.......#,',
    ',#.#####.#,',
    ',#.#,,,#.#,',
    ',#D#,,,#D#,',
    ',,,,,,,,,,,'] };
  S.lc_hall = { name: 'Long hall', tall: true, rows: [
    ',,,,,,,,,,,,,',
    ',###########,',
    ',D....o....D,',
    ',#.........#,',
    ',#####D#####,',
    ',,,,,,,,,,,,,'] };
  // the pier: container stacks in rows with aisles
  S.pr_stacks = { name: 'Container stacks', tall: true, rows: [
    ',,,,,,,,,,,,',
    ',###.###.##,',
    ',###.###.##,',
    ',..........,',
    ',##.###.###,',
    ',##.###.###,',
    ',,,,,,,,,,,,'] };
  S.pr_pallets = { name: 'Pallets', tall: false, rows: [
    ',,,,,,,',
    ',=.=.=,',
    ',.....,',
    ',=.=..,',
    ',,,,,,,'] };
  // shadow village: a park gate in an iron fence; a little square of benches
  S.sv_fence = { name: 'Park fence', tall: false, rows: [
    ',,,,,,,,,,,',
    ',====.====,',
    ',.........,',
    ',,,,,,,,,,,'] };
  // shardworks: a lattice pen of crystal blocks
  S.sh_lattice = { name: 'Lattice pen', tall: false, rows: [
    ',,,,,,,,,',
    ',===.===,',
    ',=.....=,',
    ',...o...,',
    ',=.....=,',
    ',===.===,',
    ',,,,,,,,,'] };
  // torment pits: the bloody-steel buildings you walk into (skin 'torment_steel'): a gaol of cells, a rack hall
  S.tp_gaol = { name: 'Gaol', tall: true, rows: [
    ',,,,,,,,,,,,,',
    ',###########,',
    ',#.#.#.#.#.#,',
    ',#.........#,',
    ',d....o....d,',
    ',#.........#,',
    ',#.#.#.#.#.#,',
    ',#####d#####,',
    ',,,,,,,,,,,,,'] };
  S.tp_rack = { name: 'Rack hall', tall: true, rows: [
    ',,,,,,,,,,,',
    ',####d####,',
    ',#.......#,',
    ',#.=...=.#,',
    ',d...o...d,',
    ',#.=...=.#,',
    ',#.......#,',
    ',####d####,',
    ',,,,,,,,,,,'] };
  // the wooden fortress: a banquet table
  S.fs_banquet = { name: 'Banquet table', tall: false, rows: [
    ',,,,,,,,,',
    ',.......,',
    ',.=====.,',
    ',.......,',
    ',,,,,,,,,'] };

  // ============================================================================================ 1. THE BELLTOWER
  // A ruined bell tower swallowed by vines. The porch -> the cloister of checkered floors -> up into the BELL COURT, where the
  // great bell hangs in its belfry (landmark bt_belfry: ring it with anything) -> chapels on both sides (chests) -> up again to the
  // ringing loft and the boss. Two small loops round the bell court so you are never sent back the way you came.
  add({ id: 'belltower_keep', sizeScale: 1.2, thick: 1.2, name: 'The Belltower', theme: 'belltower', type: 'rooms', frontScale: .35,
    scatter: { rocks: .01, pits: 1, lows: 2 },
    nodes: [n('e', .08, .1, 3.5, 'rect', 'entry', { level: 0 }), n('cl', .3, .16, [6, 6.5], 'cross', '', { level: 0 }), n('ch1', .14, .44, [4.5, 5], 'shrine', 'chest', { level: 0 }),
      n('bell', .48, .46, [8.5, 9], 'court', '', { level: 1 }), n('ch2', .78, .2, [4.5, 5], 'vault', 'chest', { level: 1 }), n('lo', .36, .8, [5.5, 6], 'octo', '', { level: 1 }),
      n('gal', .76, .58, [5, 5.5], 'hall', '', { level: 2 }), n('b', .84, .86, 9, 'court', 'boss', { level: 2 })],
    edges: [e('e', 'cl', 'hall', 3.6), e('cl', 'ch1', 'hall', 3.2), e('cl', 'bell', 'hall', 4, null, STAIRS(3)), e('ch1', 'lo', 'hall', 3.2, null, STAIRS(3)),
      e('bell', 'ch2', 'hall', 3.4), e('bell', 'lo', 'hall', 3.6), e('bell', 'gal', 'hall', 3.6, null, STAIRS(3)), e('ch2', 'gal', 'corridor', 3, null, STAIRS(3)),
      e('lo', 'b', 'hall', 3.4, null, Object.assign({ opt: .5 }, STAIRS(3))), e('gal', 'b', 'hall', 4)].map(x => Object.assign({ road: 1 }, x)) });

  // ============================================================================================ 2. THE BRICKWORKS
  // A Victorian brickyard over a canal of sloshing acid. The yard (stacks of bricks), the kiln hall full of brick diamonds round
  // wells of acid, the canal crossed on steel bridges (two of them), the drying sheds, the great kiln where the boss stokes.
  add({ id: 'brickworks_yard', sizeScale: 1.22, thick: 1.12, name: 'The Brickworks', theme: 'brickworks', type: 'rooms', frontScale: .35,
    scatter: { rocks: .015, pits: 1, lows: 2 },
    nodes: [n('e', .08, .1, 3.5, 'rect', 'entry', { level: 0 }), n('yd', .3, .14, [6.5, 7], 'rect', '', { level: 0 }), n('kl', .2, .48, [8, 8.5], 'rect', '', { level: 0 }), n('sh', .62, .14, [5, 5.5], 'racks', 'chest', { level: 0 }),
      n('cn', .56, .46, [5.5, 6], 'machines', '', { level: 0 }), n('dr', .3, .84, [5.5, 6], 'racks', 'chest', { level: 0 }), n('b', .82, .82, 9, 'rect', 'boss', { level: 1 })],
    // the great kiln yard (the boss) stands a storey up: grey steel stairs climb to it (risers are the theme's steel 'low' faces)
    edges: [e('e', 'yd', 'hall', 3.8), e('yd', 'kl', 'hall', 3.6), e('yd', 'sh', 'hall', 3.4), e('sh', 'cn', 'hall', 3.4), e('kl', 'cn', 'hall', 3.6), e('kl', 'dr', 'hall', 3.4),
      e('cn', 'b', 'hall', 4, null, STAIRS(3)), e('dr', 'b', 'hall', 3.6, null, Object.assign({ opt: .6 }, STAIRS(3)))].map(x => Object.assign({ road: 1.1 }, x)).concat([
      e('sh', 'cn', 'road', 9, [[.74, .3]], { road: 0 }), e('cn', 'dr', 'road', 9, [[.42, .62]], { road: 0 })]),   // the canal's towpaths: the acid runs down the middle of these
    features: [{ t: 'river', pts: [[1, .1], [.62, .14], [.74, .3], [.56, .46], [.42, .62], [.3, .84], [.26, 1]], w: [3.4, 4], bridges: 1, bw: 3.4 },
      { t: 'structure', id: 'bw_diamond', x: .2, y: .48, count: 2, spread: .07 }, { t: 'structure', id: 'bw_stacks', x: .3, y: .14, count: 2, spread: .05 },
      { t: 'structure', id: 'bw_diamond', x: .82, y: .82, opt: .5 }] });

  // ============================================================================================ 3. THE BUBBLE BASIN
  // A sea of violent foam. Islands heaped with blue and brown bubbles, joined by golden tube walkways; little islets with a chest
  // hang off the side. The way forks over two islands and meets again (no dead ends longer than an islet).
  add({ id: 'bubble_basin', sizeScale: .98, thick: 1, name: 'The Bubble Basin', theme: 'bubbles', type: 'open', base: 'pit',
    scatter: { clumps: 1, rocks: .03, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, [6, 6.5], 'island', 'entry'), n('a', .32, .2, [9, 10], 'island'), n('b1', .66, .14, [8, 9], 'island'), n('b2', .3, .54, [8, 9], 'island'),
      n('c', .62, .5, [9.5, 10.5], 'island'), n('i1', .9, .32, [3.5, 4], 'island', 'chest'), n('i2', .1, .78, [3.5, 4], 'island', 'chest'),
      n('d', .46, .84, [7.5, 8.5], 'island'), n('b', .86, .86, 10, 'island', 'boss')],
    edges: [e('e', 'a', 'plank', 3), e('a', 'b1', 'plank', 3), e('a', 'b2', 'plank', 3), e('b1', 'c', 'plank', 3), e('b2', 'c', 'plank', 3), e('b1', 'i1', 'plank', 2.6),
      e('b2', 'i2', 'plank', 2.6), e('c', 'd', 'plank', 3), e('b2', 'd', 'plank', 3, null, { opt: .5 }), e('c', 'b', 'plank', 3.2), e('d', 'b', 'plank', 3.2)],
    features: [{ t: 'border', side: 'n', kind: 'wall', depth: .16, noise: .1 }, { t: 'border', side: 'nw', kind: 'wall', depth: .07, noise: .08 }, { t: 'border', side: 'ne', kind: 'wall', depth: .07, noise: .08 },
      { t: 'area', fill: 'wall', c: [.5, .3], rx: .06, ry: .05, noise: 1.2 }, { t: 'area', fill: 'wall', c: [.16, .34], rx: .05, ry: .06, noise: 1.2 }, { t: 'area', fill: 'wall', c: [.82, .56], rx: .05, ry: .07, noise: 1.2 },
      { t: 'area', fill: 'wall', c: [.24, .96], rx: .07, ry: .04, noise: 1.2 }, { t: 'area', fill: 'wall', c: [.66, .76], rx: .05, ry: .04, noise: 1.2 },
      { t: 'structure', id: 'bb_cluster', x: .32, y: .2, count: 3, spread: .05 }, { t: 'structure', id: 'bb_cluster', x: .62, y: .5, count: 3, spread: .05 }, { t: 'structure', id: 'bb_cluster', x: .86, y: .86, count: 2, spread: .05 },
      { t: 'structure', id: 'bb_pipes', x: .3, y: .54, opt: .7 }, { t: 'structure', id: 'bb_cluster', x: .46, y: .84, opt: .7 }] });

  // ============================================================================================ 4. THE BURIAL BOG
  // A drowned graveyard in the fog. Almost nothing but black water: little grave islands, rickety boardwalks between them, the
  // chapel island where the boss waits. Two boardwalks run side by side through the middle and cross twice.
  add({ id: 'burial_bog', sizeScale: 1, thick: 1, name: 'The Burial Bog', theme: 'burialbog', type: 'open', base: 'pit',
    scatter: { clumps: 0, rocks: .04, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, [5, 5.5], 'island', 'entry'), n('g1', .3, .14, [4, 4.5], 'island'), n('g2', .2, .42, [4.5, 5], 'island'), n('g3', .56, .22, [4.5, 5], 'island'),
      n('mid', .46, .48, [5.5, 6], 'island'), n('c1', .84, .26, [3, 3.5], 'island', 'chest'), n('g4', .74, .44, [4, 4.5], 'island'), n('g5', .28, .76, [4.5, 5], 'island'),
      n('c2', .1, .6, [3, 3.5], 'island', 'chest'), n('g6', .6, .74, [4, 4.5], 'island'), n('b', .86, .86, 9.5, 'island', 'boss')],
    edges: [e('e', 'g1', 'plank', 3), e('e', 'g2', 'plank', 3), e('g1', 'g3', 'plank', 3), e('g2', 'mid', 'plank', 3), e('g3', 'mid', 'plank', 2.8), e('g3', 'c1', 'plank', 2.6),
      e('g3', 'g4', 'plank', 3), e('c1', 'g4', 'plank', 2.6), e('mid', 'g5', 'plank', 3), e('g2', 'c2', 'plank', 2.6), e('c2', 'g5', 'plank', 2.6), e('mid', 'g6', 'plank', 3), e('g4', 'g6', 'plank', 2.8), e('g5', 'g6', 'plank', 3),
      e('g6', 'b', 'plank', 3.2), e('g4', 'b', 'plank', 3, null, { opt: .5 })],
    features: [{ t: 'structure', id: 'bog_plot', x: .46, y: .48, opt: .8 }, { t: 'structure', id: 'bog_plot', x: .2, y: .42, opt: .6 }] });

  // ============================================================================================ 5. THE SUN QUARRY
  // A sandstone temple quarried out of the desert. The quarry floor by the blue canal (level 0), plank stairs and scaffolds up to the
  // colonnade (level 1), the great columns, broken and whole, and the sun court on top (level 2) where the boss waits.
  add({ id: 'sun_quarry', sizeScale: 1.12, thick: 1.3, name: 'The Sun Quarry', theme: 'sunquarry', type: 'rooms', frontScale: .4,
    scatter: { rocks: .015, pits: 0, lows: 2 },
    nodes: [n('e', .08, .12, 4, 'clearing', 'entry', { level: 0 }), n('qf', .28, .3, [7.5, 8], 'clearing', '', { level: 0 }), n('ws', .1, .6, [4.5, 5], 'stalls', 'chest', { level: 0 }),
      n('co', .56, .2, [6.5, 7], 'shrine', '', { level: 1 }), n('cs', .84, .16, [4.5, 5], 'stalls', 'chest', { level: 1 }), n('cl', .5, .56, [7, 7.5], 'shrine', '', { level: 1 }),
      n('sc', .3, .84, [5.5, 6], 'cross', '', { level: 1 }), n('b', .82, .82, 9, 'court', 'boss', { level: 2 })],
    edges: [e('e', 'qf', 'path', 5), e('qf', 'ws', 'path', 4.6), e('qf', 'co', 'path', 4.6, null, STAIRS(3)), e('co', 'cs', 'hall', 4), e('co', 'cl', 'hall', 4.6),
      e('qf', 'cl', 'path', 4.6, null, Object.assign({ opt: .6 }, STAIRS(3))), e('cl', 'sc', 'hall', 4.2), e('ws', 'sc', 'path', 4.2, null, STAIRS(3)), e('cl', 'b', 'hall', 5, null, STAIRS(3)),
      e('sc', 'b', 'hall', 4.2, null, Object.assign({ opt: .5 }, STAIRS(3)))],
    features: [{ t: 'river', pts: [[.0, .46], [.2, .48], [.36, .62], [.22, .98]], w: [3, 3.6], bridges: 1, bw: 3.2 },
      { t: 'structure', id: 'sq_colonnade', x: .5, y: .56, rot: 'any' }, { t: 'structure', id: 'sq_crates', x: .28, y: .3, count: 2, spread: .06 }] });

  // ============================================================================================ 6. THE DOWNPOUR TEMPLE
  // A temple of two waters in an endless rain: the RED half bleeds, the BLUE half runs clear (the theme colours the whole map by one
  // slow field, so the rivers turn from blood to water where they cross into the blue). Two rivers wind down the temple and the
  // two ways down follow them, crossing over each other on bridges; springs (round pools) feed them. The altar of the two
  // crosses (landmark dp_altar) stands where the ways meet.
  add({ id: 'downpour_temple', sizeScale: 1.24, thick: 1.12, name: 'The Downpour Temple', theme: 'downpour', type: 'rooms', frontScale: .4,
    scatter: { rocks: .01, pits: 0, lows: 1 },
    nodes: [n('e', .08, .08, 4, 'rect', 'entry'), n('s1', .34, .12, [5, 5.5], 'cross'), n('s2', .12, .36, [5, 5.5], 'cross'), n('sp1', .62, .18, [4.5, 5], 'octo', 'chest'),
      n('sp2', .16, .66, [4.5, 5], 'octo', 'chest'), n('alt', .46, .46, [7.5, 8], 'court'), n('w1', .76, .46, [5, 5.5], 'cross'), n('w2', .44, .78, [5, 5.5], 'cross'),
      n('b', .84, .84, 9, 'court', 'boss')],
    edges: [e('e', 's1', 'path', 3.6), e('e', 's2', 'path', 3.6), e('s1', 'sp1', 'path', 3.2), e('s2', 'sp2', 'path', 3.2), e('s1', 'alt', 'path', 3.6, [[.42, .26]]),
      e('s2', 'alt', 'path', 3.6, [[.26, .5]]), e('alt', 'w1', 'path', 3.6), e('alt', 'w2', 'path', 3.6), e('sp1', 'w1', 'path', 3, null, { opt: .6 }),
      e('sp2', 'w2', 'path', 3, null, { opt: .6 }), e('w1', 'b', 'path', 3.6), e('w2', 'b', 'path', 3.6)].map(x => Object.assign({ road: 1.1 }, x)),
    features: [{ t: 'river', pts: [[.2, .0], [.3, .28], [.6, .34], [.62, .62], [.9, .7], [1, .78]], w: [2.6, 3.2], bridges: 1, bw: 3 },
      { t: 'river', pts: [[.0, .2], [.28, .3], [.34, .6], [.62, .66], [.7, .9], [.78, 1]], w: [2.6, 3.2], bridges: 1, bw: 3 },
      { t: 'lake', c: [.62, .18], rx: .035, ry: .035, noise: .3 }, { t: 'lake', c: [.16, .66], rx: .035, ry: .035, noise: .3 }] });

  // ============================================================================================ 7. PERMAFROST PLANTATION (the greenhouse)
  // Glass houses in a frozen garden. Inside: warm terracotta, trellises heavy with vines, planters; outside: snow, pines, snowmen.
  // You cross the snowy yards (plank-kind paths: snow over the frozen ground) from glass house to glass house. The snow falls only
  // outside (theme weather.hide).
  add({ id: 'permafrost_plantation', sizeScale: 1.24, thick: 1.12, name: 'Permafrost Plantation', theme: 'greenhouse', type: 'rooms', frontScale: .45,
    scatter: { rocks: .012, pits: 0, lows: 0 },
    nodes: [n('e', .08, .1, [4.5, 5], 'clearing', 'entry', { paint: 'path' }), n('h1', .34, .16, [7, 7.5], 'rect'), n('y1', .14, .44, [5, 5.5], 'clearing', '', { paint: 'path' }),
      n('h2', .62, .3, [6.5, 7], 'racks', 'chest'), n('h3', .3, .62, [7, 7.5], 'rect'), n('y2', .62, .62, [5.5, 6], 'clearing', '', { paint: 'path' }),
      n('h4', .88, .4, [4.5, 5], 'garden', 'chest'), n('b', .82, .86, 9, 'rect', 'boss')],
    edges: [e('e', 'h1', 'plank', 3.6), e('e', 'y1', 'plank', 3.4), e('h1', 'h2', 'plank', 3.4), e('y1', 'h3', 'plank', 3.6), e('h1', 'h3', 'plank', 3.2, null, { opt: .5 }),
      e('h2', 'y2', 'plank', 3.4), e('h3', 'y2', 'plank', 3.4), e('h2', 'h4', 'plank', 3), e('y2', 'b', 'plank', 3.8), e('h4', 'b', 'plank', 3.2, null, { opt: .5 })],
    features: [{ t: 'structure', id: 'gh_trellis', x: .34, y: .16 }, { t: 'structure', id: 'gh_trellis', x: .3, y: .62 }, { t: 'lake', c: [.14, .44], rx: .03, ry: .025, noise: .4, opt: .7 }] });

  // ============================================================================================ 8. THE ICE CREAM PARLOUR
  // Palace Dulait: white tiled halls so wide they feel like plazas, ice cream dripping down every wall, giant question marks
  // standing in the halls (right way up and upside down). Long straight halls, a sundae bar on each side, the grand parlour.
  add({ id: 'ice_cream_parlour', sizeScale: 1.02, thick: 1.1, name: 'The Ice Cream Parlour', theme: 'icecream', type: 'rooms', frontScale: .32,
    transform: { rot: '90', mirror: true, squash: [.9, 1.12], jitter: .6 },
    scatter: { rocks: .008, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('h1', .4, .12, [8, 8.5], 'rect'), n('sb1', .82, .14, [5, 5.5], 'stalls', 'chest'), n('h2', .2, .5, [8, 8.5], 'rect'),
      n('mid', .56, .48, [9, 9.5], 'rect'), n('sb2', .14, .86, [5, 5.5], 'stalls', 'chest'), n('b', .82, .84, 10, 'rect', 'boss')],
    edges: [e('e', 'h1', 'hall', 7), e('h1', 'sb1', 'hall', 6), e('h1', 'mid', 'hall', 7.5), e('e', 'h2', 'hall', 7), e('h2', 'mid', 'hall', 7.5), e('h2', 'sb2', 'hall', 6),
      e('mid', 'b', 'hall', 8), e('sb1', 'b', 'hall', 6, null, { opt: .5 })].map(x => Object.assign({ road: 1.6 }, x)),
    features: [{ t: 'structure', id: 'ic_q', x: .4, y: .12, opt: .9 }, { t: 'structure', id: 'ic_qinv', x: .2, y: .5, opt: .9 }, { t: 'structure', id: 'ic_q', x: .56, y: .48, opt: .7 },
      { t: 'structure', id: 'ic_qinv', x: .56, y: .48, opt: .7 }, { t: 'structure', id: 'ic_counter', x: .82, y: .14 }, { t: 'structure', id: 'ic_counter', x: .14, y: .86 }] });

  // ============================================================================================ 9. THE CITY OF LOCKS
  // Keytown: squares and lanes between bright houses of every colour, every door locked: they unlock as you walk up and lock again
  // behind you. Big open quarters with houses standing in them (each house a structure on open ground, so the lanes are the space
  // between), the cathedral square in the middle, the bell-less tower square where the boss waits.
  add({ id: 'city_of_locks', sizeScale: 1.12, thick: 1.15, name: 'The City of Locks', theme: 'lockcity', type: 'rooms', frontScale: .45,
    scatter: { rocks: .006, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('q1', .3, .22, [9, 9.5], 'rect'), n('q2', .7, .18, [8, 8.5], 'rect'), n('sq', .5, .52, [8, 8.5], 'court'),
      n('q3', .22, .66, [8.5, 9], 'rect'), n('q4', .64, .82, [7, 7.5], 'rect'), n('b', .88, .62, 9, 'court', 'boss')],
    edges: [e('e', 'q1', 'road', 5), e('q1', 'q2', 'road', 5), e('q1', 'sq', 'road', 5), e('q2', 'sq', 'road', 4.6, null, { opt: .6 }), e('sq', 'q3', 'road', 5), e('q3', 'q4', 'road', 4.6),
      e('sq', 'q4', 'road', 4.6, null, { opt: .5 }), e('q2', 'b', 'road', 5), e('q4', 'b', 'road', 5)],
    features: [{ t: 'structure', id: 'lc_houseL', x: .3, y: .22, skin: 'lc_red', count: 2, spread: .07 }, { t: 'structure', id: 'lc_houseX', x: .7, y: .18, skin: 'lc_blue' },
      { t: 'structure', id: 'lc_houseO', x: .3, y: .22, skin: 'lc_green', opt: .8 }, { t: 'structure', id: 'lc_houseT', x: .7, y: .18, skin: 'lc_orange', opt: .8 },
      { t: 'structure', id: 'lc_hall', x: .5, y: .52, skin: 'lc_magenta' }, { t: 'structure', id: 'lc_houseU', x: .22, y: .66, skin: 'lc_azure', count: 2, spread: .06 },
      { t: 'structure', id: 'lc_houseO', x: .22, y: .66, skin: 'lc_orange', opt: .7 }, { t: 'structure', id: 'lc_houseL', x: .64, y: .82, skin: 'lc_green' },
      { t: 'structure', id: 'lc_houseX', x: .64, y: .82, skin: 'lc_magenta', opt: .7 }, { t: 'structure', id: 'lc_houseT', x: .88, y: .62, skin: 'lc_blue', opt: .4 }] });

  // ============================================================================================ 10. THE PIER
  // A container port at night. Along the top runs the quay: the gate, the container yard (stacks in rows, aisles between), the
  // crane berth (landmark pr_crane) and the harbour office. Two long finger piers run out over the harbour, joined at their heads
  // by a cross walkway, and the boss waits on the deck of the moored cargo ship at the end of the gangway.
  add({ id: 'harbour_pier', sizeScale: 1.1, thick: 1.05, name: 'The Pier', theme: 'pier', type: 'open', base: 'pit', frontScale: .5,
    transform: { rot: '90', mirror: true, squash: [.95, 1.05], jitter: .4 },
    scatter: { clumps: 0, rocks: .008, pits: 0, lows: 1 },
    nodes: [n('e', .08, .12, 4.5, 'rect', 'entry'), n('y1', .32, .14, [7.5, 8], 'rect'), n('y2', .62, .14, [6.5, 7], 'rect'), n('y3', .88, .18, [4, 4.5], 'stalls', 'chest'),
      n('h1', .24, .54, [4, 4.5], 'rect'), n('h2', .56, .5, [4, 4.5], 'rect'), n('c1', .08, .84, [3.5, 4], 'rect', 'chest'), n('h3', .38, .84, [4.5, 5], 'rect'),
      n('b', .8, .76, 9, 'ship', 'boss', { skin: 'pier_ship' })],
    edges: [e('e', 'y1', 'hall', 5.6), e('y1', 'y2', 'hall', 5.6), e('y2', 'y3', 'hall', 4.6), e('y1', 'h1', 'plank', 4.2), e('y2', 'h2', 'plank', 4.2), e('h1', 'h2', 'plank', 3.6),
      e('h1', 'c1', 'plank', 3.2), e('c1', 'h3', 'plank', 3.2), e('h1', 'h3', 'plank', 3.6, null, { opt: .5 }), e('h2', 'h3', 'plank', 3.4), e('h2', 'b', 'plank', 3.2), e('h3', 'b', 'plank', 3.2, null, { opt: .6 }),
      e('y3', 'b', 'plank', 3.2, null, { opt: .4 })],
    features: [{ t: 'structure', id: 'pr_stacks', x: .32, y: .14 }, { t: 'structure', id: 'pr_pallets', x: .08, y: .12 }, { t: 'structure', id: 'pr_pallets', x: .62, y: .14, opt: .6 }] });

  // ============================================================================================ 11. THE SEEDBED
  // Something growing in the dark. Islands of teal goo studded with eyes (they follow you) and mouths, hung over a maroon abyss
  // and tied together by strands of sticky web. The great pod with its two huge eyes (landmark sb_pod) watches the middle.
  add({ id: 'the_seedbed', sizeScale: 1.02, thick: 1, name: 'The Seedbed', theme: 'seedbed', type: 'open', base: 'pit',
    transform: { rot: '90', mirror: true, squash: [.92, 1.1], jitter: 1.4 },
    scatter: { clumps: 1, rocks: .03, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, [5.5, 6], 'spires', 'entry'), n('a', .34, .16, [7.5, 8.5], 'spires'), n('pod', .54, .44, [9, 9.5], 'clearing'), n('b1', .22, .46, [6.5, 7], 'spires'),
      n('c1', .82, .14, [3.5, 4], 'island', 'chest'), n('b2', .78, .38, [6.5, 7], 'spires'), n('c2', .08, .76, [3.5, 4], 'island', 'chest'), n('d', .4, .8, [7, 7.5], 'spires'),
      n('b', .86, .84, 10, 'island', 'boss')],
    edges: [e('e', 'a', 'plank', 2.8), e('a', 'pod', 'plank', 3), e('a', 'b1', 'plank', 2.8), e('a', 'c1', 'plank', 2.4, [[.6, .1]]), e('b1', 'pod', 'plank', 2.8), e('pod', 'b2', 'plank', 3),
      e('b1', 'c2', 'plank', 2.4), e('b1', 'd', 'plank', 2.8), e('pod', 'd', 'plank', 3), e('b2', 'b', 'plank', 3), e('d', 'b', 'plank', 3)] });

  // ============================================================================================ 12. THE SHADOW VILLAGE
  // A blue town at midnight. Streets between tall lit buildings, a park behind an iron fence, the canal with its bridges, the town
  // hall square where the boss waits. Streets are roads (pavement + cobbles), the buildings are the walls.
  add({ id: 'shadow_village', sizeScale: 1.24, thick: 1.12, name: 'The Shadow Village', theme: 'shadowvillage', type: 'rooms', frontScale: .38,
    scatter: { rocks: .006, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('st1', .32, .12, [5.5, 6], 'rect'), n('pk', .22, .44, [8, 8.5], 'garden'), n('al', .62, .12, [4.5, 5], 'rect', 'chest'),
      n('sq', .56, .42, [7, 7.5], 'court'), n('ln', .2, .82, [5, 5.5], 'rect', 'chest'), n('mk', .52, .74, [6, 6.5], 'stalls'), n('b', .86, .8, 9, 'court', 'boss')],
    edges: [e('e', 'st1', 'road', 4.6), e('st1', 'pk', 'road', 4.4), e('st1', 'al', 'road', 4), e('st1', 'sq', 'road', 4.6), e('pk', 'sq', 'road', 4.2, null, { opt: .6 }),
      e('pk', 'ln', 'road', 4), e('sq', 'mk', 'road', 4.4), e('ln', 'mk', 'road', 4.2), e('al', 'b', 'road', 4.2, [[.9, .4]]), e('sq', 'b', 'road', 4.6), e('mk', 'b', 'road', 4.4)],
    features: [{ t: 'river', pts: [[.0, .6], [.3, .6], [.44, .58], [.7, .62], [1, .56]], w: [2.8, 3.2], bridges: 1, bw: 3.6 },
      { t: 'structure', id: 'sv_fence', x: .22, y: .44, count: 2, spread: .08 }] });

  // ============================================================================================ 13. THE SHARDWORKS
  // A mine in a shattered crystal. Caverns walled with crystal dust and broken chunks, glittering polluted pools, the lattice pens
  // of the crystal cutters, and the great crystals (landmarks sh_crystal_*: you see the cave bent through them).
  add({ id: 'the_shardworks', sizeScale: 1.22, thick: 1.15, beads: { every: 13, r: [4, 5], shape: ['cavern', 'pond'] }, name: 'The Shardworks', theme: 'shardfield', type: 'cave',
    scatter: { rocks: .02, pits: 1, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'cavern', 'entry'), n('c1', .34, .18, [7.5, 8], 'cavern'), n('cr1', .62, .14, [6.5, 7], 'clearing'), n('lp', .18, .5, [6, 6.5], 'cavern', 'chest'),
      n('cr2', .5, .5, [8, 8.5], 'clearing'), n('pl', .84, .36, [5, 5.5], 'pond', 'chest'), n('c3', .3, .82, [6.5, 7], 'cavern'), n('b', .82, .82, 9.5, 'cavern', 'boss')],
    edges: [e('e', 'c1', 'tunnel', 4), e('c1', 'cr1', 'tunnel', 3.8), e('c1', 'lp', 'tunnel', 3.6), e('c1', 'cr2', 'tunnel', 4), e('cr1', 'pl', 'tunnel', 3.4), e('cr2', 'pl', 'tunnel', 3.4, null, { opt: .6 }),
      e('lp', 'c3', 'tunnel', 3.6), e('cr2', 'c3', 'tunnel', 3.8), e('cr2', 'b', 'tunnel', 4), e('c3', 'b', 'tunnel', 3.8, null, { opt: .5 })],
    features: [{ t: 'structure', id: 'sh_lattice', x: .18, y: .5 }, { t: 'structure', id: 'sh_lattice', x: .3, y: .82, opt: .6 }, { t: 'lake', c: [.84, .36], rx: .04, ry: .035, noise: .5 }] });

  // ============================================================================================ 14. THE TORMENT PITS
  // Hell. Raw red rock, rivers and lakes of lava, fire everywhere - and standing in it, buildings of bloody steel you walk into:
  // gaols of cells, rack halls (skin torment_steel: plate walls crowned with spikes). Through the lava fields, in and out of the
  // buildings, over the lava river to the boss's pit.
  add({ id: 'torment_pits', sizeScale: 1.24, thick: 1.15, beads: { every: 12, r: [4, 5.5], shape: ['cavern', 'blobs'] }, name: 'The Torment Pits', theme: 'torment', type: 'cave', frontScale: .45,
    scatter: { rocks: .02, pits: 2, lows: 1 },
    nodes: [n('e', .08, .1, 4.5, 'cavern', 'entry'), n('f1', .34, .18, [8, 8.5], 'cavern'), n('g1', .66, .16, [6.5, 7], 'rect', 'chest', { skin: 'torment_steel' }), n('f2', .22, .52, [8, 8.5], 'blobs'),
      n('g2', .54, .5, [7, 7.5], 'rect', '', { skin: 'torment_steel' }), n('f3', .84, .42, [5.5, 6], 'cavern', 'chest'), n('f4', .38, .84, [7, 7.5], 'cavern'), n('b', .84, .84, 9.5, 'cavern', 'boss')],
    edges: [e('e', 'f1', 'tunnel', 4), e('f1', 'g1', 'tunnel', 3.8), e('f1', 'f2', 'tunnel', 4), e('f2', 'g2', 'tunnel', 3.8), e('g1', 'g2', 'tunnel', 3.6, null, { opt: .6 }), e('g1', 'f3', 'tunnel', 3.6),
      e('g2', 'f3', 'tunnel', 3.6, null, { opt: .5 }), e('f2', 'f4', 'tunnel', 3.8), e('g2', 'b', 'tunnel', 4), e('f4', 'b', 'tunnel', 4)],
    features: [{ t: 'river', pts: [[.1, .0], [.2, .3], [.46, .36], [.7, .66], [.66, 1]], w: [2.8, 3.6], bridges: 1, bw: 3.2 },
      { t: 'lake', c: [.22, .52], rx: .05, ry: .04, noise: .9 }, { t: 'structure', id: 'tp_gaol', x: .54, y: .5, skin: 'torment_steel' }, { t: 'structure', id: 'tp_rack', x: .66, y: .16, skin: 'torment_steel', opt: .7 },
      { t: 'structure', id: 'tp_rack', x: .38, y: .84, skin: 'torment_steel', opt: .7 }] });

  // ============================================================================================ 15. THE WOODEN FORTRESS
  // A fort nailed together up a tree by somebody's kid (who found red carpets and candles), skulls everywhere (and flying). It climbs:
  // gate (level 0) -> barracks + mess hall -> stair -> the gallery of skulls (level 1, landmark fs_skullwall) -> stair -> the chapel
  // and the armoury (level 2) -> stair -> the keep (level 3) -> the last stair to the throne loft (level 4). Every floor has two
  // ways up except the last.
  add({ id: 'wooden_fortress', sizeScale: 1.26, thick: 1.12, name: 'The Wooden Fortress', theme: 'fortress', type: 'rooms', frontScale: .38,
    scatter: { rocks: .012, pits: 3, lows: 1 },   // rocks = tree trunks up through the floor; pits = holes where the floor gave way
    nodes: [n('e', .08, .1, 4, 'rect', 'entry', { level: 0 }), n('ba', .3, .1, [5.5, 6], 'hall', '', { level: 0 }), n('ms', .12, .38, [6, 6.5], 'rect', 'chest', { level: 0 }),
      n('gs', .46, .32, [8, 8.5], 'rect', '', { level: 1 }), n('ch', .78, .14, [5, 5.5], 'pews', 'chest', { level: 2 }), n('ar', .2, .7, [5, 5.5], 'racks', '', { level: 2 }),
      n('kp', .6, .62, [6.5, 7], 'cross', '', { level: 3 }), n('b', .86, .86, 9, 'court', 'boss', { level: 4 })],
    edges: [e('e', 'ba', 'hall', 3.6), e('e', 'ms', 'hall', 3.6), e('ba', 'gs', 'hall', 3.8, null, STAIRS(3)), e('ms', 'gs', 'hall', 3.6, null, STAIRS(3)), e('gs', 'ch', 'hall', 3.6, null, STAIRS(3)),
      e('gs', 'ar', 'hall', 3.6, null, STAIRS(3)), e('ch', 'kp', 'hall', 3.6, null, STAIRS(3)), e('ar', 'kp', 'hall', 3.6, null, STAIRS(3)), e('kp', 'b', 'hall', 4, null, STAIRS(3))].map(x => Object.assign({ road: 1.1 }, x)),
    features: [{ t: 'structure', id: 'fs_banquet', x: .12, y: .38 }] });
})();
