'use strict';
// Lanternwitch — CAMPAIGN map templates (2026-11-19 overhaul): one drawn template per campaign zone, plus the themed
// STRUCTURES and module TILESETS they use. Same format as js/data/mapdefs.js (legend + contract in js/terrain.js);
// open tools/terrain_editor.html to preview / tweak any of them.
// Design rules for every template here:
//   * one obvious way to the boss, with SHORT optional detours (a chest nook, a side room) - never a long dead end;
//   * side loops rejoin the main way (two ways round a pond, a ruin, a block) instead of branching off forever;
//   * no map-wide O / ring (that shape is reserved for endgame maps);
//   * crypt-style module mazes are braided (most dead ends get a second way out) and stay a part of the map, not all of it.
// Sizes are NOT fixed here: the zone's per-visit size roll (LW.Bal.zoneLayout) scales every template.
(function () {
  const M = LW.MAPDEFS = LW.MAPDEFS || {}, S = LW.STRUCTS = LW.STRUCTS || {}, TS = LW.TILESETS = LW.TILESETS || {};

  // ============================================================================================ STRUCTURES
  // legend: # wall  % broken wall  + wall that never decays  . floor  d door  _ rug/path  , yard (zone floor)
  //         = low (bench / tomb / rubble)  o post / stove / pillar  ~ water / pit   ' ' leave as is.
  // ---- campgrounds / farms (Basin)
  S.tent = { name: 'Tent', ruin: .1, rows: [
    ',,,,,,',
    ',#dd#,',
    ',#..#,',
    ',#==#,',
    ',####,',
    ',,,,,,'] };
  S.picnic = { name: 'Picnic tables', tall: false, rows: [
    ',,,,,,,,',
    ',==.==.,',
    ',......,',
    ',.==.==,',
    ',,,,,,,,'] };
  S.shed = { name: 'Tool shed', ruin: .25, rows: [
    ',,,,,,,',
    ',#####,',
    ',#.=.#,',
    ',#...d,',
    ',#o..#,',
    ',#####,',
    ',,,,,,,'] };
  S.silo = { name: 'Silo', ruin: .1, rows: [
    ',,,,,,,',
    ',,###,,',
    ',#...#,',
    ',#.o.d,',
    ',#...#,',
    ',,###,,',
    ',,,,,,,'] };
  S.hayfield = { name: 'Hay bales', tall: false, rows: [
    ',,,,,,,,,',
    ',==..=.=,',
    ',.......,',
    ',=.==..=,',
    ',,,,,,,,,'] };
  // ---- industrial (Reactor, factory, boiler)
  S.cooling_tower = { name: 'Cooling tower', ruin: .05, rows: [
    ',,,,,,,,,',
    ',,#####,,',
    ',##~~~##,',
    ',#~~~~~#,',
    ',#~~~~~#,',
    ',##~~~##,',
    ',,#####,,',
    ',,,,,,,,,'] };
  S.pipe_rack = { name: 'Pipe rack', tall: false, rows: [
    ',,,,,,,,,,,,',
    ',o==o==o==o,',
    ',,,,,,,,,,,,'] };
  S.press = { name: 'Letter press', rows: [
    ',,,,,,,,,,',
    ',++++====,',
    ',++++....,',
    ',++++====,',
    ',,,,,,,,,,'] };
  S.crates = { name: 'Crate stacks', tall: false, rows: [
    ',,,,,,,,',
    ',oo.=o.,',
    ',o..=..,',
    ',.=o..o,',
    ',,,,,,,,'] };
  S.control_room = { name: 'Control room', ruin: .1, rows: [
    ',,,,,,,,,,,',
    ',####d####,',
    ',#=======#,',
    ',#.......#,',
    ',d...o...d,',
    ',#.......#,',
    ',####d####,',
    ',,,,,,,,,,,'] };
  // ---- graveyards / churches (Dark Kingdom, monastery, crypt)
  S.mausoleum = { name: 'Mausoleum', ruin: .15, rows: [
    ',,,,,,,,,',
    ',###d###,',
    ',#.....#,',
    ',#.=.=.#,',
    ',#.....#,',
    ',#.=.=.#,',
    ',#######,',
    ',,,,,,,,,'] };
  S.grave_plot = { name: 'Fenced grave plot', tall: false, rows: [
    ',,,,,,,,,,,',
    ',====..===,',
    ',=.......=,',
    ',=.o.o.o.=,',
    ',=.......=,',
    ',=.o.o.o.=,',
    ',=.......=,',
    ',===..====,',
    ',,,,,,,,,,,'] };
  S.obelisk = { name: 'Obelisk', tall: false, rows: [
    ',,,,,',
    ',=.=,',
    ',.o.,',
    ',=.=,',
    ',,,,,'] };
  S.bell_tower = { name: 'Bell tower', ruin: .15, rows: [
    ',,,,,,,',
    ',##d##,',
    ',#...#,',
    ',d.o.d,',
    ',#...#,',
    ',##d##,',
    ',,,,,,,'] };
  S.cell_block = { name: 'Cell block', ruin: .2, rows: [
    ',,,,,,,,,,,,,,,',
    ',#############,',
    ',#.=#.=#.=#.=#,',
    ',#..#..#..#..#,',
    ',#d##d##d##d##,',
    ',d...........d,',
    ',#d##d##d##d##,',
    ',#..#..#..#..#,',
    ',#.=#.=#.=#.=#,',
    ',#############,',
    ',,,,,,,,,,,,,,,'] };
  // ---- fortifications (Ramparts, Castle Flutia)
  S.round_tower = { name: 'Round tower', ruin: .15, rows: [
    ',,,,,,,,,',
    ',,##d##,,',
    ',##...##,',
    ',#.....#,',
    ',d..o..d,',
    ',#.....#,',
    ',##...##,',
    ',,##d##,,',
    ',,,,,,,,,'] };
  S.guardhouse = { name: 'Guardhouse', ruin: .2, rows: [
    ',,,,,,,,,,,',
    ',####d####,',
    ',#.......#,',
    ',#.=...=.#,',
    ',d.......d,',
    ',#.o...o.#,',
    ',####d####,',
    ',,,,,,,,,,,'] };
  S.barricade = { name: 'Barricade', tall: false, rows: [
    ',,,,,,,,,,',
    ',=o==.=o=,',
    ',,,,,,,,,,'] };
  // ---- shopping / ship / highway (act 3)
  S.storefront = { name: 'Storefront', ruin: .05, rows: [
    ',,,,,,,,,,,,',
    ',##########,',
    ',#.=....=.#,',
    ',#.=....=.#,',
    ',#........#,',
    ',#.==..==.#,',
    ',###....###,',
    ',,,,,,,,,,,,'] };
  S.kiosk = { name: 'Kiosk', tall: false, rows: [
    ',,,,,,',
    ',=oo=,',
    ',=oo=,',
    ',,,,,,'] };
  S.fountain = { name: 'Fountain', tall: false, rows: [
    ',,,,,,,',
    ',.===.,',
    ',=~~~=,',
    ',=~o~=,',
    ',=~~~=,',
    ',.===.,',
    ',,,,,,,'] };
  S.pileup = { name: 'Car pile-up', tall: false, rows: [
    ',,,,,,,,,',
    ',oo.=.oo,',
    ',=o...o=,',
    ',..oo=..,',
    ',,,,,,,,,'] };
  S.toll_plaza = { name: 'Toll plaza', ruin: .1, rows: [
    ',,,,,,,,,,,,,,',
    ',o..o..o..o..,',
    ',#..#..#..#..,',
    ',o..o..o..o..,',
    ',,,,,,,,,,,,,,'] };
  S.shipwreck = { name: 'Shipwreck', ruin: .35, rows: [
    ',,,,,,,,,,,,,,,,',
    ',,,,#######,,,,,',
    ',,##.......##,,,',
    ',#....=.=....##,',
    ',d....o......o#,',
    ',#....=.=....##,',
    ',,##.......##,,,',
    ',,,,###d###,,,,,',
    ',,,,,,,,,,,,,,,,'] };
  S.deckhouse = { name: 'Deck house', ruin: .05, rows: [
    ',,,,,,,,,,,,,',
    ',#####d#####,',
    ',#=.......=#,',
    ',d....o....d,',
    ',#=.......=#,',
    ',#####d#####,',
    ',,,,,,,,,,,,,'] };
  S.lifeboat = { name: 'Lifeboat', tall: false, rows: [
    ',,,,,,,',
    ',.===.,',
    ',=====,',
    ',.===.,',
    ',,,,,,,'] };
  S.smokestack = { name: 'Smokestack', rows: [
    ',,,,,,',
    ',,++,,',
    ',++++,',
    ',++++,',
    ',,++,,',
    ',,,,,,'] };
  S.cabin_row = { name: 'Row of cabins', ruin: .05, rows: [
    ',,,,,,,,,,,,,,,,,,,',
    ',#################,',
    ',#=..#=..#=..#=..#,',
    ',#...#...#...#...#,',
    ',#.o.#.o.#.o.#.o.#,',
    ',##d###d###d###d##,',
    ',,,,,,,,,,,,,,,,,,,'] };
  // ---- gardens / manor
  S.gazebo = { name: 'Gazebo', tall: false, rows: [
    ',,,,,,,',
    ',o...o,',
    ',..=..,',
    ',o...o,',
    ',,,,,,,'] };
  S.hedge_square = { name: 'Hedge square', tall: false, rows: [
    ',,,,,,,,,,,',
    ',====.====,',
    ',=.......=,',
    ',=..o.o..=,',
    ',.........,',
    ',=..o.o..=,',
    ',=.......=,',
    ',====.====,',
    ',,,,,,,,,,,'] };
  // ---- wilds (sky, weeping forest, frost, caves)
  S.standing_stones = { name: 'Standing stones', tall: false, rows: [
    ',,,,,,,,,',
    ',,,.o.,,,',
    ',,o...o,,',
    ',.......,',
    ',o..=..o,',
    ',.......,',
    ',,o...o,,',
    ',,,.o.,,,',
    ',,,,,,,,,'] };
  S.sky_shrine = { name: 'Sky shrine (broken)', ruin: .45, rows: [
    ',,,,,,,,,,,',
    ',###...###,',
    ',#.......#,',
    ',#.o...o.#,',
    ',....=....,',
    ',#.o...o.#,',
    ',#.......#,',
    ',###...###,',
    ',,,,,,,,,,,'] };
  S.hive_mound = { name: 'Hive mound', ruin: .1, rows: [
    ',,,,,,,,,',
    ',,##d##,,',
    ',##...##,',
    ',#..=..#,',
    ',d.....d,',
    ',#..=..#,',
    ',##...##,',
    ',,##d##,,',
    ',,,,,,,,,'] };
  S.ice_hut = { name: 'Ice fishing hut', ruin: .1, rows: [
    ',,,,,,,',
    ',##d##,',
    ',#...#,',
    ',#.~.#,',
    ',#...#,',
    ',#####,',
    ',,,,,,,'] };
  S.cairn = { name: 'Cairn', tall: false, rows: [
    ',,,,,',
    ',.o.,',
    ',o=o,',
    ',.o.,',
    ',,,,,'] };
  S.headframe = { name: 'Mine headframe', ruin: .15, rows: [
    ',,,,,,,,,',
    ',#######,',
    ',#.~~~.#,',
    ',#.~~~.#,',
    ',#.....#,',
    ',###d###,',
    ',,,,,,,,,'] };
  S.ore_carts = { name: 'Ore carts', tall: false, rows: [
    ',,,,,,,,,,',
    ',_o__o__o,',
    ',________,',
    ',,,,,,,,,,'] };
  S.crystal_cluster = { name: 'Crystal cluster', tall: false, rows: [
    ',,,,,,,',
    ',.o.o.,',
    ',o...o,',
    ',..o..,',
    ',o...o,',
    ',.o.o.,',
    ',,,,,,,'] };
  S.mushroom_ring = { name: 'Mushroom ring', tall: false, rows: [
    ',,,,,,,,,',
    ',,o.o.o,,',
    ',o.....o,',
    ',...~...,',
    ',o.....o,',
    ',,o.o.o,,',
    ',,,,,,,,,'] };
  S.sunken_chapel = { name: 'Sunken chapel', ruin: .4, rows: [
    ',,,,,,,,,,,,,,,',
    ',######d######,',
    ',#...........#,',
    ',#.=.=.~.=.=.#,',
    ',#.....~.....#,',
    ',d.=.=.~.=.=.d,',
    ',#.....~.....#,',
    ',#.....o.....#,',
    ',#############,',
    ',,,,,,,,,,,,,,,'] };
  S.server_room = { name: 'Server room', ruin: .05, rows: [
    ',,,,,,,,,,,,,',
    ',#####d#####,',
    ',#.........#,',
    ',#.===.===.#,',
    ',d.........d,',
    ',#.===.===.#,',
    ',#.........#,',
    ',#####d#####,',
    ',,,,,,,,,,,,,'] };
  S.pustules = { name: 'Pustule cluster', tall: false, rows: [
    ',,,,,,,,',
    ',.~..o.,',
    ',o..~~.,',
    ',.~~..~,',
    ',,,,,,,,'] };

  // ============================================================================================ TILESETS (auto-generated module sets)
  // styles: hall chamber crypt pillars + racks bunks pool machine cave cells rubble (see LW.Terrain.autoTiles)
  TS.lodge = { name: 'Lodge rooms (auto, 9)', C: 9, auto: { C: 9, styles: ['bunks', 'chamber', 'hall'] } };
  TS.manor = { name: 'Manor rooms (auto, 9)', C: 9, auto: { C: 9, styles: ['chamber', 'pillars', 'bunks', 'hall'], w: { hall: 1.5 } } };
  TS.cellblock = { name: 'Cell block (auto, 9)', C: 9, auto: { C: 9, styles: ['cells', 'hall', 'chamber'] } };
  TS.warehouse = { name: 'Warehouse aisles (auto, 9)', C: 9, auto: { C: 9, styles: ['racks', 'racks', 'chamber', 'hall'], w: { hall: 1 } } };
  TS.works = { name: 'Machine works (auto, 9)', C: 9, auto: { C: 9, styles: ['machine', 'hall', 'rubble'], w: { hall: 1.2 } } };
  TS.servers = { name: 'Server halls (auto, 9)', C: 9, auto: { C: 9, styles: ['racks', 'machine', 'hall'] } };
  TS.caverns = { name: 'Cavern cells (auto, 9)', C: 9, auto: { C: 9, styles: ['cave', 'rubble'] } };
  TS.ruins = { name: 'Ruined rooms (auto, 9)', C: 9, auto: { C: 9, styles: ['rubble', 'chamber', 'pillars'] } };
  TS.baths = { name: 'Flooded baths (auto, 9)', C: 9, auto: { C: 9, styles: ['pool', 'chamber', 'pillars', 'hall'], w: { pool: 1.4 } } };
  TS.shipcabins = { name: 'Ship cabins (auto, 7)', C: 7, auto: { C: 7, styles: ['bunks', 'hall'] } };

  // ============================================================================================ MAPDEFS
  // n(id, x, y, r, shape, role, extra)   e(a, b, kind, w, pts, extra)
  const n = (id, x, y, r, shape, role, o) => Object.assign({ id, x, y, r, shape: shape || null, role: role || '' }, o || {});
  const e = (a, b, kind, w, pts, o) => Object.assign({ a, b, kind, w }, pts ? { pts } : {}, o || {});
  const chain = (ids, kind, w, o) => ids.slice(1).map((b, i) => e(ids[i], b, kind, w, null, o));
  const TF = { rot: '90', mirror: true, squash: [.88, 1.14], jitter: 1.5 };
  const L0 = { level: 0 }, L1 = { level: 1 }, L2 = { level: 2 }, L3 = { level: 3 }, RMP = { ramp: 'ramp', rampLen: 3 };   // elevation (js/elev.js)
  const add = def => { M[def.id] = Object.assign({ transform: TF }, def); };

  // =================================================================== ACT 1 — THE BASIN
  // The Basin: wash up on the lakeshore (south), follow the shore east; the woods side and the beach side split around a
  // wooded knoll and meet again at the old fishing dock; a creek comes down from the hills (bridged); the Thing waits in the shallows.
  add({ id: 'basin_shore', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4, 5.5], shape: ['grove', 'clearing', 'pond'] }, name: 'Basin lakeshore', theme: 'basin', type: 'path', transform: { rot: 'none', mirror: true, squash: [.9, 1.1], jitter: 1.2 },
    variants: [{ id: 'creek', name: 'Creek', w: 2 }, { id: 'reeds', name: 'Reed islands', w: 1 }],
    nodes: [n('e', .1, .78, 7, 'shore', 'entry'), n('a', .3, .6, [5.5, 6.5], 'grove'), n('up', .42, .36, [5, 6], 'clearing', 'chest'), n('lo', .55, .66, [5, 6], 'pond'),
      n('d', .66, .44, [6, 7], 'docks'), n('c', .8, .3, [5, 6], 'grove'), n('b', .88, .14, 9.5, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', [4.5, 5.5]), e('a', 'up', 'path', [3.8, 4.6]), e('a', 'lo', 'path', [3.8, 4.6]), e('up', 'd', 'path', [3.8, 4.6]), e('lo', 'd', 'path', [3.8, 4.6]),
      e('d', 'c', 'path', [4, 5]), e('c', 'b', 'path', [4.5, 5.5])],
    features: [{ t: 'border', side: 's', kind: 'lake', depth: .22, noise: .05 },
      { t: 'river', w: [2.4, 3.2], bridges: 1, pts: [[.38, -.05], [.46, .3], [.52, .5], [.62, .9]], v: ['creek'] },
      { t: 'lake', c: [.62, .82], rx: .1, ry: .07, island: .4, v: ['reeds'] },
      { t: 'structure', id: 'tent', x: .32, y: .58, count: 2, spread: .07 }, { t: 'structure', id: 'cairn', x: .74, y: .38, spread: .06 }] });

  // Jong Ai: campground loops - tents, picnic sites and ruined cabins around a swimming pond; the camp road runs through
  M.jongai_ruins.variants = [{ id: 'pond', name: 'Swimming pond', w: 1 }, { id: 'dry', name: 'Dry woods', w: 1 }, { id: 'tents', name: 'Tent village', w: 1 }];
  M.jongai_ruins.features.push({ t: 'structure', id: 'tent', x: .3, y: .3, count: 4, spread: .2 }, { t: 'structure', id: 'picnic', x: .7, y: .62, count: 2, spread: .15 },
    { t: 'structure', id: 'tent', x: .5, y: .7, count: 5, spread: .25, v: ['tents'] }, { t: 'structure', id: 'shed', x: .78, y: .3, spread: .1, opt: .6 });
  delete M.jongai_ruins.size;

  // Head Lodge: a lodge yard (cabins, sheds) then the lodge itself - a braided block of bunk rooms - and the great hall at the back
  add({ id: 'head_lodge', sizeScale: 1.16, thick: 1, name: 'Head Lodge', theme: 'lodge', type: 'rooms', frontScale: .8,
    variants: [{ id: 'lodge', name: 'One big lodge', w: 2 }, { id: 'wings', name: 'Two wings', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2, clumps: 0 },
    nodes: [n('e', .08, .14, 4, 'clearing', 'entry'), n('y', .24, .24, [5, 6], 'clearing'), n('g', .44, .4, 3, 'none'), n('b', .82, .8, 9, 'vault', 'boss'),
      n('c', .82, .2, 2, 'none', 'chest', { vary: { lodge: { x: .92, y: .4 } } }), n('c2', .2, .8, 2, 'none', 'chest', { vary: { lodge: { x: .45, y: .92 } } }), n('m', .62, .5, [5, 6], 'pews', '', { v: ['wings'] })],
    edges: [e('e', 'y', 'path', 4), e('y', 'g', 'road', 4), e('g', 'm', 'hall', 3.5, null, { v: ['wings'] }), e('m', 'b', 'hall', 3.5, null, { v: ['wings'] }),
      e('y', 'c', 'hall', 3, null, { v: ['wings'] }), e('m', 'c', 'hall', 3, null, { v: ['wings'] }), e('g', 'c2', 'hall', 3, null, { v: ['wings'] }), e('m', 'c2', 'hall', 3, null, { v: ['wings'] })],
    features: [{ t: 'area', fill: 'floor', noise: 2, pts: [[.03, .03], [.42, .03], [.3, .42], [.03, .35]] },
      { t: 'modules', x0: .36, y0: .3, x1: .97, y1: .97, set: 'lodge', braid: .9, choke: .15, v: ['lodge'] },
      { t: 'modules', pts: [[.5, .05], [.97, .05], [.97, .42], [.5, .42]], set: 'lodge', braid: .9, choke: .15, v: ['wings'] },
      { t: 'modules', pts: [[.05, .5], [.48, .5], [.48, .97], [.05, .97]], set: 'lodge', braid: .9, choke: .15, v: ['wings'] },
      { t: 'structure', id: 'shed', x: .16, y: .1, spread: .05 }, { t: 'structure', id: 'tent', x: .12, y: .3, count: 2, spread: .05 }] });

  // Fields of Regret: farmland split by hedgerows (each with a few gates), barns and pens, a ditch with footbridges
  add({ id: 'regret_fields', sizeScale: 1.08, thick: 1, name: 'Fields of Regret', theme: 'regret', type: 'open',
    variants: [{ id: 'hedges', name: 'Hedgerows', w: 2 }, { id: 'ditch', name: 'Irrigation ditch', w: 1 }, { id: 'orchard', name: 'Dead orchard', w: 1 }],
    scatter: { clumps: 2, rocks: .015, pits: 0, lows: 4 },
    nodes: [n('e', .07, .1, 4.5, 'clearing', 'entry'), n('f1', .3, .22, [6, 7], 'pens'), n('f2', .2, .55, [5, 6], 'clearing', 'chest'), n('f3', .55, .5, [6, 7], 'clearing'),
      n('f4', .72, .2, [5, 6], 'pens', 'chest'), n('f5', .5, .82, [5, 6], 'clearing'), n('b', .88, .86, 7.5, 'clearing', 'boss')],
    edges: [e('e', 'f1', 'road', 3.5), e('f1', 'f3', 'road', 3.5), e('f3', 'b', 'road', 3.5, [[.75, .7]]), e('f1', 'f4', 'path', 3.5), e('f4', 'f3', 'path', 3.5),
      e('e', 'f2', 'path', 3.5), e('f2', 'f5', 'path', 3.5), e('f5', 'b', 'path', 3.5)],
    features: [{ t: 'area', fill: 'floor', noise: 3, pts: [[.03, .03], [.97, .03], [.97, .97], [.03, .97]] },
      { t: 'wall', pts: [[.42, -.05], [.4, .4], [.36, 1.05]], w: 1.6, gaps: 3, v: ['hedges', 'orchard'] }, { t: 'wall', pts: [[-.05, .4], [.6, .34], [1.05, .45]], w: 1.6, gaps: 3, v: ['hedges'] },
      { t: 'wall', pts: [[.66, .4], [.7, 1.05]], w: 1.6, gaps: 2 },
      { t: 'river', w: [2, 2.6], bridges: 2, pts: [[-.05, .42], [.4, .36], [.62, .44], [1.05, .4]], v: ['ditch'] },
      { t: 'area', fill: 'rocks', density: .1, c: [.25, .75], rx: .2, ry: .2, v: ['orchard'] },
      { t: 'structure', id: 'barn', x: .2, y: .32, spread: .1 }, { t: 'structure', id: 'silo', x: .8, y: .1, spread: .08 }, { t: 'structure', id: 'hayfield', x: .5, y: .6, count: 3, spread: .3 },
      { t: 'structure', id: 'shed', x: .85, y: .5, spread: .1, opt: .7 }] });

  // Mau Sung Reactor: a fenced compound - turbine halls, cooling ponds and pipe racks; the two halves of the plant
  // are joined by two corridors (take either), the control room sits before the core
  add({ id: 'reactor_plant', sizeScale: 1.24, thick: 1.3, beads: { every: 16, r: [4, 5.5], shape: ['machines', 'racks', 'cross'] }, name: 'Mau Sung Reactor', theme: 'reactor', type: 'rooms',
    variants: [{ id: 'plant', name: 'Plant', w: 2 }, { id: 'meltdown', name: 'Meltdown (craters)', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 3 },
    nodes: [n('e', .07, .12, 4, 'hall', 'entry'), n('y', .25, .18, [6, 7], 'machines'), n('p', .22, .5, [5, 6], 'crater', 'chest'), n('t1', .5, .22, [6, 7], 'machines'),
      n('t2', .45, .55, [5, 6], 'racks'), n('k', .75, .45, [5, 6], 'court'), n('c', .72, .78, [4, 5], 'crater', 'chest'), n('b', .9, .88, 7.5, 'arena', 'boss')],
    edges: [e('e', 'y', 'hall', 3), e('y', 't1', 'hall', 3.5), e('y', 'p', 'hall', 3), e('p', 't2', 'hall', 3), e('t1', 'k', 'hall', 3.5), e('t2', 'k', 'hall', 3), e('t1', 't2', 'hall', 3),
      e('k', 'b', 'hall', 4, [[.88, .62]]), e('k', 'c', 'hall', 3)],
    features: [{ t: 'structure', id: 'cooling_tower', x: .38, y: .82, count: 2, spread: .12 }, { t: 'structure', id: 'pipe_rack', x: .62, y: .3, count: 2, spread: .15 },
      { t: 'structure', id: 'control_room', x: .62, y: .66, spread: .05 },
      { t: 'area', fill: 'floor', noise: 2, c: [.62, .6], rx: .12, ry: .08, v: ['meltdown'] }, { t: 'lake', c: [.6, .82], rx: .08, ry: .06, v: ['meltdown'] }] });

  // The Outer Darkness: shelves of rock adrift in the void, joined by thin ridges; a branch splits around a rift and rejoins
  add({ id: 'outer_dark', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4, 6], shape: ['cavern', 'spires', 'island'] }, name: 'The Outer Darkness', theme: 'outerdark', type: 'cave', base: 'pit',
    variants: [{ id: 'shelves', name: 'Shelves', w: 2 }, { id: 'shards', name: 'Shards', w: 1 }],
    scatter: { rocks: .02, pits: 0, lows: 0, clumps: 1 },
    nodes: [n('e', .08, .12, 5, 'cavern', 'entry'), n('a', .3, .2, [8, 9.5], 'spires'), n('b1', .2, .44, [7, 8], 'cavern', 'chest'), n('m', .55, .4, [8, 10], 'island'),
      n('c', .78, .2, [5.5, 7], 'cavern', 'chest'), n('d', .58, .72, [7.5, 9], 'spires'), n('b', .86, .84, 12, 'island', 'boss'),
      n('s1', .45, .1, [4, 5.5], 'island', '', { v: ['shards'] }), n('s2', .15, .8, [4.5, 5.5], 'island', 'chest', { v: ['shards'] })],
    edges: [e('e', 'a', 'path', [3.4, 4.2]), e('a', 'm', 'path', [3.4, 4.2]), e('a', 'b1', 'path', [3, 3.6]), e('m', 'd', 'path', [3.4, 4.2]),
      e('m', 'c', 'path', 3), e('d', 'b', 'path', [3.6, 4.4]), e('a', 's1', 'path', 2.6, null, { v: ['shards'] }), e('s1', 'c', 'path', 2.6, null, { v: ['shards'] }), e('b1', 's2', 'path', 2.6, null, { v: ['shards'] })],
    features: [] });

  // =================================================================== ACT 2 — THE DARK KINGDOM
  // Dark Forest: braided woodland trails - every fork meets again a bit further on; a stream with footbridges, a woodcutter's camp
  add({ id: 'dark_forest', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4, 5.5], shape: ['grove', 'clearing', 'ruin'] }, name: 'Dark Forest trails', theme: 'gloamwood', type: 'path',
    variants: [{ id: 'trails', name: 'Braided trails', w: 2 }, { id: 'stream', name: 'Stream', w: 1 }, { id: 'thicket', name: 'Thicket', w: 1 }],
    nodes: [n('e', .07, .1, 4, 'clearing', 'entry'), n('a', .25, .2, [4.5, 5.5], 'grove'), n('b1', .45, .12, [4, 5], 'clearing'), n('b2', .3, .45, [4, 5], 'pond', 'chest'),
      n('c', .52, .38, [5, 6], 'ruin'), n('d1', .78, .3, [4, 5], 'grove', 'chest'), n('d2', .5, .7, [4, 5], 'grove'), n('f', .72, .62, [5, 6], 'clearing'), n('b', .9, .88, 7, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', [4, 5]), e('a', 'b1', 'path', [3.6, 4.4]), e('a', 'b2', 'path', [3.6, 4.4]), e('b1', 'c', 'path', [3.6, 4.4]), e('b2', 'c', 'path', [3.6, 4.4]),
      e('c', 'd1', 'path', [3.6, 4.4]), e('c', 'd2', 'path', [3.6, 4.4]), e('d1', 'f', 'path', [3.6, 4.4]), e('d2', 'f', 'path', [3.6, 4.4]), e('f', 'b', 'path', [4, 5])],
    features: [{ t: 'river', w: [2.2, 3], bridges: 1, pts: [[.6, -.05], [.62, .4], [.4, .6], [.3, 1.05]], v: ['stream'] },
      { t: 'area', fill: 'rocks', density: .07, c: [.5, .5], rx: .45, ry: .45, v: ['thicket'] },
      { t: 'structure', id: 'cabin_ruin', x: .55, y: .4, spread: .05 }, { t: 'structure', id: 'standing_stones', x: .75, y: .62, spread: .06, opt: .5 },
      { t: 'height', level: 1, c: [.66, .33], rx: .2, ry: .15, noise: 1.2 }, { t: 'height', level: 2, c: [.79, .28], rx: .08, ry: .07, noise: .6 }] });   // a wooded hill

  // Graveyard: an old walled cemetery - fenced plots, mausoleums and a ruined chapel; the paths criss-cross between them
  add({ id: 'graveyard_plots', sizeScale: 1, thick: 1, name: 'Graveyard plots', theme: 'graveyard', type: 'open',
    variants: [{ id: 'walled', name: 'Walled cemetery', w: 2 }, { id: 'hill', name: 'Cemetery hill', w: 1 }],
    scatter: { clumps: 2, rocks: .02, pits: 1, lows: 6 },
    nodes: [n('e', .07, .1, 4, 'clearing', 'entry'), n('a', .3, .25, [5, 6], 'tombs'), n('b1', .6, .15, [4.5, 5.5], 'tombs', 'chest'), n('m', .5, .5, [6, 7], 'clearing'),
      n('b2', .2, .65, [4.5, 5.5], 'tombs', 'chest'), n('c', .78, .45, [5, 6], 'tombs'), n('d', .55, .8, [5, 6], 'tombs'), n('b', .88, .88, 7.5, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', 3.6), e('a', 'm', 'path', 3.6), e('a', 'b1', 'path', 3.2), e('b1', 'c', 'path', 3.2), e('m', 'c', 'path', 3.6), e('m', 'd', 'path', 3.6), e('a', 'b2', 'path', 3.2),
      e('b2', 'd', 'path', 3.2), e('c', 'b', 'path', 3.6), e('d', 'b', 'path', 3.6)],
    features: [{ t: 'area', fill: 'floor', noise: 2.5, pts: [[.03, .03], [.97, .03], [.97, .97], [.03, .97]] },
      { t: 'wall', pts: [[.02, .02], [.98, .02], [.98, .98], [.02, .98], [.02, .04]], w: 1.4, gaps: 0, v: ['walled'] },
      { t: 'border', side: 'n', kind: 'mountain', depth: .16, v: ['hill'] },
      { t: 'height', level: 1, pts: [[-.2, -.2], [1.1, -.2], [-.2, 1.1]], noise: 1.5, v: ['hill'] }, { t: 'height', level: 2, pts: [[-.2, -.2], [.62, -.2], [-.2, .62]], noise: 1.2, v: ['hill'] },
      { t: 'structure', id: 'grave_plot', x: .4, y: .4, count: 5, spread: .4 }, { t: 'structure', id: 'mausoleum', x: .6, y: .6, count: 3, spread: .35 },
      { t: 'structure', id: 'chapel_ruin', x: .55, y: .45, spread: .08 }, { t: 'structure', id: 'obelisk', x: .5, y: .5, count: 3, spread: .4 }] });

  // The Ramparts: three curtain walls across the hill, each with a gate at alternating ends - a switchback climb through
  // baileys of towers and guardhouses (or: full walls with two gates each, pick your gate)
  add({ id: 'ramparts_switchback', sizeScale: 1.08, thick: 1, name: 'Rampart switchbacks', theme: 'ramparts', type: 'open', frontScale: .7,
    transform: { rot: '90', mirror: true, squash: [.92, 1.08], jitter: 1 },
    variants: [{ id: 'zigzag', name: 'Switchback', w: 2 }, { id: 'gates', name: 'Gates', w: 1 }],
    scatter: { clumps: 0, rocks: .01, pits: 2, lows: 6 },
    nodes: [n('e', .1, .08, 4, 'clearing', 'entry'), n('a', .5, .12, [5, 6], 'ruin'), n('g1', .85, .25, 3, 'none', '', { level: 0 }), n('b2', .5, .38, [5, 6], 'court', 'chest'), n('g2', .14, .5, 3, 'none', '', { level: 1 }),
      n('c', .5, .64, [5, 6], 'ruin'), n('g3', .86, .75, 3, 'none', '', { level: 2 }), n('b', .5, .9, 7.5, 'court', 'boss')],
    edges: [e('e', 'a', 'path', 4), e('a', 'g1', 'path', 4), e('g1', 'b2', 'path', 4), e('b2', 'g2', 'path', 4), e('g2', 'c', 'path', 4), e('c', 'g3', 'path', 4), e('g3', 'b', 'path', 4)],
    features: [{ t: 'area', fill: 'floor', noise: 2, pts: [[.03, .02], [.97, .02], [.97, .98], [.03, .98]] },
      { t: 'wall', pts: [[-.05, .25], [.74, .25]], w: 2.2, v: ['zigzag'] }, { t: 'wall', pts: [[.26, .5], [1.05, .5]], w: 2.2, v: ['zigzag'] }, { t: 'wall', pts: [[-.05, .75], [.74, .75]], w: 2.2, v: ['zigzag'] },
      { t: 'wall', pts: [[-.05, .25], [1.05, .25]], w: 2.2, gaps: 2, v: ['gates'] }, { t: 'wall', pts: [[-.05, .5], [1.05, .5]], w: 2.2, gaps: 2, v: ['gates'] }, { t: 'wall', pts: [[-.05, .75], [1.05, .75]], w: 2.2, gaps: 2, v: ['gates'] },
      { t: 'structure', id: 'round_tower', x: .3, y: .25, count: 2, spread: .25, rot: 0 }, { t: 'structure', id: 'guardhouse', x: .3, y: .62, count: 2, spread: .2 },
      { t: 'structure', id: 'barricade', x: .5, y: .4, count: 3, spread: .35 },
      { t: 'height', level: 1, pts: [[-.2, .25], [1.2, .25], [1.2, 1.2], [-.2, 1.2]], noise: 0 }, { t: 'height', level: 2, pts: [[-.2, .5], [1.2, .5], [1.2, 1.2], [-.2, 1.2]], noise: 0 },
      { t: 'height', level: 3, pts: [[-.2, .75], [1.2, .75], [1.2, 1.2], [-.2, 1.2]], noise: 0 }] });   // the hill: every bailey a level above the last

  // The Sanguine Halls: a grand gallery of pillared naves strung on wide halls, with braided palace wings on both sides
  add({ id: 'sanguine_halls', sizeScale: 1.24, thick: 1.2, beads: { every: 15, r: [4, 5.5], shape: ['court', 'cross', 'vault'] }, name: 'Sanguine Halls', theme: 'halls', type: 'rooms', frontScale: .85,
    variants: [{ id: 'gallery', name: 'Gallery', w: 2 }, { id: 'twin', name: 'Twin galleries', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 4, 'hall', 'entry'), n('v1', .3, .2, [5.5, 6.5], 'vault'), n('ban', .55, .32, [6, 7], 'banquet'), n('v2', .62, .62, [5.5, 6.5], 'vault'),
      n('b', .88, .88, 8, 'court', 'boss'), n('c1', .85, .15, 2, 'none', 'chest'), n('c2', .15, .85, 2, 'none', 'chest')],
    edges: [e('e', 'v1', 'hall', 4), e('v1', 'ban', 'hall', 4), e('ban', 'v2', 'hall', 4), e('v2', 'b', 'hall', 4, null, { vary: { twin: { n: 2, sep: 2 } } })],
    features: [{ t: 'modules', pts: [[.42, .03], [.97, .03], [.97, .45], [.75, .45]], set: 'manor', braid: .75, choke: .2 },
      { t: 'modules', pts: [[.03, .4], [.4, .45], [.45, .97], [.03, .97]], set: 'manor', braid: .75, choke: .2 }] });

  // =================================================================== ACT 3 — TRANQUILITY
  // Whyi Shopping Center: wide concourses lined with storefronts; atriums with fountains, a food court, a department store
  // of shelving aisles; the concourse forks round the central atrium (take either side)
  add({ id: 'mall_concourse', sizeScale: 1.24, thick: 1.3, beads: { every: 16, r: [4.5, 6], shape: ['stalls', 'court'] }, name: 'Mall concourse', theme: 'mall', type: 'rooms', frontScale: .6,
    variants: [{ id: 'L', name: 'L-shaped', w: 1 }, { id: 'T', name: 'T with cinema', w: 1 }, { id: 'twin', name: 'Twin concourse', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 3 },
    nodes: [n('e', .07, .1, 4, 'hall', 'entry'), n('a1', .3, .14, [6, 7], 'court'), n('fc', .62, .16, [7, 8], 'stalls', 'chest'), n('a2', .6, .48, [6, 7], 'court'),
      n('dep', .3, .5, [7, 8], 'racks'), n('a3', .66, .82, [6, 7], 'stalls'), n('b', .9, .88, 7.5, 'court', 'boss'), n('cin', .22, .84, [6, 7], 'pews', 'chest', { v: ['T'] })],
    edges: [e('e', 'a1', 'corridor', 5), e('a1', 'fc', 'corridor', [6, 7]), e('fc', 'a2', 'corridor', [6, 7]), e('a1', 'dep', 'corridor', 5), e('dep', 'a2', 'corridor', 5),
      e('a2', 'a3', 'corridor', [6, 7], null, { vary: { twin: { n: 2, sep: 3, w: 4 } } }), e('a3', 'b', 'corridor', 5), e('dep', 'cin', 'corridor', 4, null, { v: ['T'] })],
    features: [{ t: 'structure', id: 'storefront', x: .45, y: .3, count: 6, spread: .45 }, { t: 'structure', id: 'fountain', x: .6, y: .48, spread: .03 },
      { t: 'structure', id: 'kiosk', x: .5, y: .5, count: 4, spread: .4 }] });

  // Whyi Highway: an interchange - twin carriageways with crossovers, an overpass, a pile-up to weave through and a toll plaza;
  // the off-ramp is a short cut through a service lot
  add({ id: 'highway_interchange', sizeScale: 1.16, thick: 1.3, name: 'Highway interchange', theme: 'highway', type: 'path',
    transform: { rot: '90', mirror: true },
    variants: [{ id: 'z', name: 'Z interchange', w: 2 }, { id: 'ramp', name: 'Off-ramp', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2, clumps: 0 },
    nodes: [n('a', .07, .08, 6, 'circle', 'entry'), n('o1', .5, .1, [5.5, 6.5], 'overpass'), n('b1', .9, .14, 3, 'none'), n('w', .55, .5, [6, 7], 'wreckyard', 'chest'),
      n('d1', .12, .55, 3, 'none'), n('t', .3, .88, [6, 7], 'wreckyard'), n('b', .9, .9, 7.5, 'circle', 'boss'), n('lot', .7, .32, [5, 6], 'stalls', '', { v: ['ramp'] })],
    edges: [e('a', 'o1', 'lane', 4.4, null, { n: 2, sep: 3, cross: true, debris: true, bend: 0 }), e('o1', 'b1', 'lane', 4.4, null, { n: 2, sep: 3, cross: 2, bend: 0 }),
      e('b1', 'w', 'road', 6), e('w', 'd1', 'road', 6), e('d1', 't', 'lane', 4.4, null, { n: 2, sep: 3, cross: true, debris: true, bend: 0 }), e('t', 'b', 'lane', 4.4, null, { n: 2, sep: 3, cross: 2, bend: 0 }),
      e('o1', 'lot', 'road', 4, null, { v: ['ramp'] }), e('lot', 'w', 'road', 4, null, { v: ['ramp'] })],
    features: [{ t: 'structure', id: 'pileup', x: .5, y: .5, count: 3, spread: .4 }, { t: 'structure', id: 'toll_plaza', x: .6, y: .9, spread: .05, rot: 0 }] });

  // Amber Reef: a dried sea bed - tide pools, coral ridges, a beached wreck to walk through, old docks over the last of the water
  add({ id: 'reef_flats', sizeScale: 0.7, thick: 1, name: 'Reef flats', theme: 'reef', type: 'open',
    variants: [{ id: 'pools', name: 'Tide pools', w: 2 }, { id: 'channel', name: 'Channel', w: 1 }],
    scatter: { clumps: 3, rocks: .02, pits: 2, lows: 3 },
    nodes: [n('e', .08, .1, 4.5, 'clearing', 'entry'), n('a', .3, .3, [5, 6], 'docks'), n('w', .55, .2, 3, 'none'), n('m', .5, .55, [6, 7], 'clearing', 'chest'),
      n('c', .25, .75, [5, 6], 'docks', 'chest'), n('d', .78, .5, [5, 6], 'spires'), n('b', .88, .88, 7.5, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', 4.5), e('a', 'w', 'path', 4), e('w', 'd', 'path', 4), e('a', 'm', 'path', 4.5), e('m', 'd', 'path', 4), e('m', 'c', 'path', 3.5), e('d', 'b', 'path', 4.5), e('m', 'b', 'path', 4)],
    features: [{ t: 'area', fill: 'floor', noise: 3.5, pts: [[.03, .04], [.7, .03], [.97, .4], [.96, .96], [.3, .97], [.03, .6]] },
      { t: 'lake', c: [.2, .5], rx: .08, ry: .1, v: ['pools'] }, { t: 'lake', c: [.72, .2], rx: .09, ry: .07, v: ['pools'] }, { t: 'lake', c: [.68, .74], rx: .08, ry: .07, v: ['pools'] },
      { t: 'river', w: [3.5, 4.5], bridges: 2, pts: [[-.05, .9], [.4, .62], [.62, .38], [1.05, .1]], v: ['channel'] },
      { t: 'area', fill: 'rocks', density: .16, pts: [[.38, .3], [.46, .26], [.5, .4], [.42, .44]] }, { t: 'area', fill: 'rocks', density: .16, c: [.75, .62], rx: .06, ry: .05 },
      { t: 'structure', id: 'shipwreck', x: .55, y: .22, spread: .03 }] });

  // The Tranquility (deck): the beached liner's open decks - a long hull with deck houses, lifeboats and the pool; sheer drops
  // over the side. Fore and aft decks, joined along both rails (port or starboard) past the funnels
  add({ id: 'ship_deck', sizeScale: 1.24, thick: 1, name: 'Liner decks', theme: 'shipdeck', type: 'rooms', base: 'pit', frontScale: .6,
    transform: { rot: '90', mirror: true, jitter: .5 },
    variants: [{ id: 'liner', name: 'Liner', w: 2 }, { id: 'listing', name: 'Listing (broken rail)', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2, clumps: 0 },
    nodes: [n('e', .12, .5, 4, 'hall', 'entry'), n('aft', .3, .5, [6, 7], 'pool'), n('p1', .5, .3, 3, 'none'), n('s1', .5, .7, 3, 'none'), n('mid', .66, .5, [5, 6], 'stalls', 'chest'),
      n('fore', .8, .5, [5, 6], 'court'), n('b', .92, .5, 6.5, 'circle', 'boss')],
    edges: [e('e', 'aft', 'corridor', 5), e('aft', 'p1', 'corridor', 5), e('aft', 's1', 'corridor', 5), e('p1', 'mid', 'corridor', 5), e('s1', 'mid', 'corridor', 5), e('mid', 'fore', 'corridor', 6), e('fore', 'b', 'corridor', 6)],
    features: [{ t: 'area', fill: 'floor', noise: .3, pts: [[.04, .36], [.7, .2], [.88, .3], [.99, .5], [.88, .7], [.7, .8], [.04, .64]] },
      { t: 'area', fill: 'pit', noise: 1.5, c: [.6, .78], rx: .08, ry: .05, v: ['listing'] },
      { t: 'structure', id: 'deckhouse', x: .5, y: .5, rot: 0, spread: .02 }, { t: 'structure', id: 'smokestack', x: .42, y: .5, spread: .02 }, { t: 'structure', id: 'smokestack', x: .58, y: .5, spread: .02 },
      { t: 'structure', id: 'lifeboat', x: .5, y: .5, count: 4, spread: .32 }] });

  // Boiler Rooms: two machine-hall blocks either side of a flooded pit; catwalks (plank bridges) carry you across
  add({ id: 'boiler_works', sizeScale: 1.24, thick: 1, beads: { every: 11, r: [3.5, 4.5], shape: ['island'] }, name: 'Boiler works', theme: 'boiler', type: 'rooms', frontScale: .8, transform: { rot: '90', mirror: true },
    variants: [{ id: 'catwalks', name: 'Three catwalks', w: 2 }, { id: 'sump', name: 'Sump island', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .08, .08, 3, 'none', 'entry'), n('c1', .94, .2, 2, 'none', 'chest'), n('a1', .12, .3, 2, 'none'), n('a2', .5, .3, 2, 'none'), n('a3', .88, .3, 2, 'none'),
      n('b1', .12, .7, 2, 'none'), n('b2', .5, .7, 2, 'none'), n('b3', .88, .7, 2, 'none'), n('mid', .5, .5, [4, 5], 'island', 'chest', { v: ['sump'] }),
      n('b', .86, .88, 7, 'machines', 'boss'), n('c2', .06, .8, 2, 'none', 'chest')],
    edges: [e('a1', 'b1', 'plank', 3, null, { bend: 0, v: ['catwalks'] }), e('a2', 'b2', 'plank', 3, null, { bend: 0, v: ['catwalks'] }), e('a3', 'b3', 'plank', 3, null, { bend: 0, v: ['catwalks'] }),
      e('a1', 'mid', 'plank', 3, null, { v: ['sump'] }), e('mid', 'b3', 'plank', 3, null, { v: ['sump'] }), e('a3', 'mid', 'plank', 2.6, null, { v: ['sump'] }), e('mid', 'b1', 'plank', 2.6, null, { v: ['sump'] })],
    features: [{ t: 'modules', x0: .03, y0: .03, x1: .97, y1: .37, set: 'works', braid: .9, choke: .1 },
      { t: 'modules', x0: .03, y0: .63, x1: .97, y1: .97, set: 'works', braid: .9, choke: .1 },
      { t: 'area', fill: 'pit', noise: 1, pts: [[.02, .4], [.98, .4], [.98, .6], [.02, .6]] }] });

  // Tranquility 1F: long twin passageways down the ship lined with rows of cabins, the dining room and lounge between
  add({ id: 'ship_cabins', sizeScale: 1.08, thick: 1.1, name: 'Cabin decks', theme: 'cabins', type: 'rooms', frontScale: .8,
    transform: { rot: '180', mirror: true, jitter: .3 },
    variants: [{ id: 'rows', name: 'Cabin rows', w: 2 }, { id: 'blocks', name: 'Cabin blocks', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .06, .3, 4, 'hall', 'entry'), n('st', .06, .7, [4.5, 5.5], 'stalls', 'chest'), n('p1', .3, .3, 2, 'none'), n('s1', .3, .7, 2, 'none'), n('d', .52, .5, [6.5, 7.5], 'banquet'),
      n('p2', .74, .3, 2, 'none'), n('s2', .74, .7, 2, 'none'), n('b', .92, .5, 7, 'court', 'boss'), n('c', .52, .1, 2, 'none', 'chest', { v: ['blocks'] })],
    edges: [e('e', 'st', 'hall', 3.5), e('e', 'p1', 'hall', 3), e('st', 's1', 'hall', 3), e('p1', 'p2', 'hall', 3), e('s1', 's2', 'hall', 3), e('p1', 'd', 'hall', 3), e('d', 's2', 'hall', 3),
      e('p2', 'b', 'hall', 3.5), e('s2', 'b', 'hall', 3.5)],
    features: [{ t: 'structure', id: 'cabin_row', x: .4, y: .16, count: 3, spread: .3, rot: 0, on: 'solid', v: ['rows'] }, { t: 'structure', id: 'cabin_row', x: .4, y: .84, count: 3, spread: .3, rot: 2, on: 'solid', v: ['rows'] },
      { t: 'structure', id: 'cabin_row', x: .3, y: .5, count: 1, spread: .05, rot: 0, on: 'solid' },
      { t: 'modules', x0: .12, y0: .03, x1: .88, y1: .25, set: 'shipcabins', braid: .85, choke: .4, v: ['blocks'] }, { t: 'modules', x0: .12, y0: .75, x1: .88, y1: .97, set: 'shipcabins', braid: .85, choke: .4, v: ['blocks'] }] });

  // Tranquility 2F: the existing casino template (big rooms joined by narrow halls), plus a bar/lounge variant
  M.casino_floor.variants.push({ id: 'lounge', name: 'Lounges', w: 1 });
  M.casino_floor.nodes.push(n('bar', .45, .5, [5, 6], 'stalls', 'chest', { v: ['lounge'] }));
  M.casino_floor.edges.push(e('c1', 'bar', 'hall', 3, null, { v: ['lounge'] }), e('bar', 'b2', 'hall', 3, null, { v: ['lounge'] }));
  delete M.casino_floor.size;

  // =================================================================== ACT 4 — THE DARKENED SUBURBS
  // Sascha Manor: the front gardens (hedge rings, a gazebo, a fountain), then the manor - braided rooms - and the ballroom
  add({ id: 'sascha_manor', sizeScale: 1.16, thick: 1, name: 'Sascha Manor', theme: 'manor', type: 'rooms', frontScale: .8,
    variants: [{ id: 'front', name: 'Front gardens', w: 2 }, { id: 'court', name: 'Inner courtyard', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2, clumps: 1 },
    nodes: [n('e', .07, .1, 4, 'clearing', 'entry'), n('g1', .3, .14, [5.5, 6.5], 'garden'), n('g2', .14, .38, [5, 6], 'garden', 'chest'), n('door', .4, .4, 3, 'none'),
      n('ct', .66, .66, [6, 7], 'garden', '', { v: ['court'] }), n('b', .88, .88, 8, 'banquet', 'boss'), n('c', .85, .3, 2, 'none', 'chest')],
    edges: [e('e', 'g1', 'path', 4), e('e', 'g2', 'path', 3.6), e('g1', 'door', 'path', 4), e('g2', 'door', 'path', 3.6)],
    features: [{ t: 'area', fill: 'floor', noise: 2, pts: [[.03, .03], [.55, .03], [.4, .4], [.03, .55]] },
      { t: 'modules', pts: [[.42, .2], [.97, .2], [.97, .97], [.2, .97], [.2, .42]], set: 'manor', braid: .75, choke: .2 },
      { t: 'structure', id: 'fountain', x: .22, y: .22, spread: .05 }, { t: 'structure', id: 'gazebo', x: .1, y: .2, spread: .05 }, { t: 'structure', id: 'hedge_square', x: .66, y: .66, spread: .02, v: ['court'] }] });

  // Kitty Crypt: the crypt maze (braided - most dead ends loop back), an ossuary of tombs on the way, Sascha in the sanctum
  add({ id: 'kitty_crypt', sizeScale: 1.16, thick: 1, name: 'Kitty Crypt', theme: 'crypt', type: 'rooms', frontScale: .85,
    variants: [{ id: 'catacomb', name: 'Catacomb', w: 2 }, { id: 'ossuary', name: 'Ossuary halls', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 0, clumps: 0 },
    nodes: [n('e', .1, .1, 3, 'none', 'entry'), n('o', .45, .45, [5, 6], 'tombs'), n('b', .86, .86, 9, 'shrine', 'boss'), n('c1', .86, .14, 2, 'none', 'chest'), n('c2', .14, .86, 2, 'none', 'chest'),
      n('o2', .7, .3, [5, 6], 'tombs', '', { v: ['ossuary'] }), n('o3', .3, .7, [5, 6], 'tombs', '', { v: ['ossuary'] })],
    edges: [e('e', 'o', 'hall', 3, null, { v: ['ossuary'] }), e('o', 'o2', 'hall', 3, null, { v: ['ossuary'] }), e('o', 'o3', 'hall', 3, null, { v: ['ossuary'] }), e('o2', 'b', 'hall', 3, null, { v: ['ossuary'] }), e('o3', 'b', 'hall', 3, null, { v: ['ossuary'] })],
    features: [{ t: 'modules', x0: .03, y0: .03, x1: .97, y1: .97, set: 'crypt', braid: .6, choke: .3, v: ['catacomb'] },
      { t: 'modules', pts: [[.03, .03], [.6, .03], [.03, .6]], set: 'crypt', braid: .6, choke: .3, v: ['ossuary'] },
      { t: 'modules', pts: [[.97, .97], [.4, .97], [.97, .4]], set: 'cloister', braid: .6, choke: .1, v: ['ossuary'] }] });

  // The Letter Factory: a big works floor - letter presses, shelving of finished letters, conveyor lanes; the loading yard outside
  add({ id: 'letter_factory', sizeScale: 1.24, thick: 1.1, beads: { every: 15, r: [4.5, 5.5], shape: ['machines', 'racks', 'stalls'] }, name: 'Letter factory', theme: 'factory', type: 'rooms', frontScale: .6,
    variants: [{ id: 'floor', name: 'Works floor', w: 2 }, { id: 'yard', name: 'Loading yard', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 4 },
    nodes: [n('e', .07, .1, 4.5, 'rect', 'entry'), n('p', .32, .2, [7, 8], 'machines'), n('sh', .66, .2, [6, 7], 'racks', 'chest'), n('m', .5, .5, [7, 8], 'machines'),
      n('s2', .25, .66, [6, 7], 'racks', 'chest'), n('q', .72, .62, [6, 7], 'machines'), n('b', .88, .9, 7.5, 'rect', 'boss')],
    edges: [e('e', 'p', 'corridor', 5), e('p', 'sh', 'lane', 4, null, { bend: 0 }), e('p', 'm', 'corridor', 5), e('sh', 'q', 'corridor', 4), e('m', 'q', 'lane', 4, null, { bend: 0 }), e('m', 's2', 'corridor', 4),
      e('s2', 'b', 'lane', 4, null, { bend: 0 }), e('q', 'b', 'corridor', 5)],
    features: [{ t: 'area', fill: 'floor', noise: 0, pts: [[.04, .04], [.96, .04], [.96, .96], [.04, .96]], v: ['yard'] },
      { t: 'structure', id: 'press', x: .5, y: .5, count: 4, spread: .4 }, { t: 'structure', id: 'crates', x: .5, y: .5, count: 4, spread: .45 }] });

  // =================================================================== ACT 5 — THE SKY REALM
  // The Sky Realm: big floating islands joined by wooden plank bridges (casino-style: rooms + narrow links), little islets
  // with a chest hang off the side; the way forks over two islands and meets again
  add({ id: 'sky_isles', sizeScale: 0.9, thick: 1, name: 'Sky isles', theme: 'skyisles', type: 'open', base: 'pit',
    transform: { rot: '90', mirror: true, squash: [.9, 1.12], jitter: 2 },
    variants: [{ id: 'chain', name: 'Island chain', w: 2 }, { id: 'archipelago', name: 'Archipelago', w: 1 }],
    scatter: { clumps: 1, rocks: .02, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, [6, 7], 'island', 'entry'), n('a', .32, .16, [9.5, 11], 'island'), n('b1', .66, .14, [8, 9.5], 'island'), n('b2', .36, .5, [8, 9.5], 'island'),
      n('c', .64, .48, [10, 12], 'island'), n('i1', .9, .3, [3.5, 4.5], 'island', 'chest'), n('i2', .12, .5, [3.5, 4.5], 'island', 'chest'),
      n('d', .5, .82, [8.5, 10], 'island'), n('b', .88, .86, 10, 'island', 'boss'), n('x', .9, .6, [4, 5], 'island', '', { v: ['archipelago'] })],
    edges: [e('e', 'a', 'plank', 3), e('a', 'b1', 'plank', 3), e('a', 'b2', 'plank', 3), e('b1', 'c', 'plank', 3), e('b2', 'c', 'plank', 3), e('b1', 'i1', 'plank', 2.4),
      e('b2', 'i2', 'plank', 2.4), e('c', 'd', 'plank', 3), e('d', 'b', 'plank', 3.4), e('c', 'x', 'plank', 2.6, null, { v: ['archipelago'] }), e('x', 'b', 'plank', 2.6, null, { v: ['archipelago'] })],
    features: [{ t: 'structure', id: 'sky_shrine', x: .64, y: .48, spread: .03 }, { t: 'structure', id: 'standing_stones', x: .32, y: .16, spread: .03, opt: .6 }] });

  // The Weeping Forest: the pool of tears in the woods, willow groves; braided trails run along one side of the pool and a
  // stream of tears (bridged) cuts across
  add({ id: 'weeping_willows', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4, 5.5], shape: ['grove', 'clearing', 'pond'] }, name: 'Weeping willows', theme: 'weeping', type: 'path',
    variants: [{ id: 'pool', name: 'Pool of tears', w: 2 }, { id: 'marsh', name: 'Marsh', w: 1 }],
    nodes: [n('e', .07, .1, 4, 'clearing', 'entry'), n('a', .3, .14, [6.5, 8], 'grove'), n('b1', .62, .12, [6, 7], 'grove', 'chest'), n('b2', .5, .34, [6.5, 8], 'pond'),
      n('c', .84, .38, [6.5, 8], 'clearing'), n('d', .8, .66, [6, 7], 'grove'), n('st', .6, .72, [6.5, 8], 'clearing', 'chest'), n('b', .9, .9, 10, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', [4, 5]), e('a', 'b1', 'path', 4), e('a', 'b2', 'path', 4), e('b1', 'c', 'path', 4), e('b2', 'c', 'path', 4), e('c', 'd', 'path', [4, 5]), e('d', 'b', 'path', [4, 5]), e('d', 'st', 'path', 3.6)],
    features: [{ t: 'lake', c: [.32, .68], rx: .22, ry: .2, v: ['pool'] }, { t: 'lake', c: [.32, .68], rx: .22, ry: .2, island: .3, v: ['marsh'] },
      { t: 'river', w: [2.2, 3], bridges: 1, pts: [[.45, .62], [.7, .5], [1.05, .45]] },
      { t: 'structure', id: 'standing_stones', x: .6, y: .72, spread: .03 }] });

  // Ghast Hive: a honeycomb of waxy chambers joined by short tunnels - a braided web, not a maze; the queen's chamber is the biggest cell
  { const nodes = [], edges = [], R = 4, C = 5, at = (r, c) => 'h' + r + '_' + c;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const x = .1 + c * .2 + (r & 1) * .08, y = .1 + r * .26; if (x > .95) continue; nodes.push(n(at(r, c), x, y, [4.5, 6], ['blobs', 'cavern', 'spires'])); }
    const has = id => nodes.some(q => q.id === id);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (!has(at(r, c))) continue; const nb = [[r, c + 1], [r + 1, c + (r & 1)], [r + 1, c - 1 + (r & 1)]];
      nb.forEach(([rr, cc], k) => { if (has(at(rr, cc))) edges.push(e(at(r, c), at(rr, cc), 'tunnel', [3.2, 4], null, k === 0 && r === 0 ? {} : { opt: .62 })); }); }
    nodes[0].role = 'entry'; nodes[0].r = 4.5; const last = nodes[nodes.length - 1]; last.role = 'boss'; last.r = 9.5; last.shape = 'cavern';
    nodes.find(q => q.id === at(R - 1, 0)).role = 'chest'; nodes.find(q => q.id === at(0, C - 1)).role = 'chest';
    // spine guarantee: the bottom row is always linked, and the right column zig-zags down
    for (let r = 0; r < R - 1; r++) edges.push(e(at(r, C - 2), at(r + 1, C - 2), 'tunnel', [3.2, 4]));
    add({ id: 'ghast_hive', sizeScale: 1.24, thick: 1.1, name: 'Ghast hive', theme: 'hive', type: 'cave', transform: { rot: '90', mirror: true, squash: [.9, 1.1], jitter: 2 },
      variants: [{ id: 'comb', name: 'Honeycomb', w: 1 }], nodes, edges,
      features: [{ t: 'structure', id: 'hive_mound', x: .5, y: .5, count: 3, spread: .4 }] }); }

  // Great Dungeon in the Sky: three cell-block fortresses on floating rocks, joined by plank bridges over the drop
  add({ id: 'sky_dungeon', sizeScale: 1.24, thick: 1.3, beads: { every: 14, r: [4, 5], shape: ['island'] }, name: 'Sky dungeon', theme: 'skydungeon', type: 'rooms', base: 'pit', frontScale: .8,
    transform: { rot: '90', mirror: true, jitter: 1 },
    variants: [{ id: 'three', name: 'Three blocks', w: 2 }, { id: 'yard', name: 'Exercise yard', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 1, clumps: 0 },
    nodes: [n('e', .08, .1, [5, 6], 'island', 'entry'), n('k1', .3, .32, 3, 'none'), n('o1', .44, .1, [4, 5], 'island', 'chest'), n('k2', .62, .38, 3, 'none'), n('k3', .5, .7, 3, 'none'),
      n('y', .2, .7, [6, 7], 'tombs', 'chest', { v: ['yard'] }), n('b', .88, .88, 8, 'island', 'boss')],
    edges: [e('e', 'k1', 'plank', 3), e('e', 'o1', 'plank', 2.6), e('o1', 'k2', 'plank', 2.6), e('k1', 'k2', 'plank', 3), e('k2', 'k3', 'plank', 3), e('k3', 'b', 'plank', 3.2),
      e('k1', 'y', 'plank', 3, null, { v: ['yard'] }), e('y', 'k3', 'plank', 3, null, { v: ['yard'] })],
    features: [{ t: 'modules', x0: .18, y0: .2, x1: .42, y1: .44, set: 'cellblock', braid: .8, choke: .2 }, { t: 'modules', x0: .52, y0: .26, x1: .76, y1: .5, set: 'cellblock', braid: .8, choke: .2 },
      { t: 'modules', x0: .38, y0: .58, x1: .64, y1: .82, set: 'cellblock', braid: .8, choke: .2 }] });

  // Castle Flutia: the outer bailey (barracks, towers) inside a moat, the keep's braided halls, the throne room at the back
  add({ id: 'castle_flutia', sizeScale: 1.16, thick: 1, name: 'Castle Flutia', theme: 'castle', type: 'rooms', frontScale: .8,
    variants: [{ id: 'moat', name: 'Moat', w: 2 }, { id: 'bailey', name: 'Bailey', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 3, clumps: 0 },
    nodes: [n('e', .07, .1, 4.5, 'clearing', 'entry'), n('gate', .3, .2, [5, 6], 'court'), n('bk', .2, .5, [5, 6], 'ruin', 'chest'), n('w', .5, .3, 3, 'none'),
      n('b', .86, .86, 9, 'vault', 'boss'), n('c', .55, .85, 2, 'none', 'chest')],
    edges: [e('e', 'gate', 'path', 4.5), e('gate', 'bk', 'path', 4), e('gate', 'w', 'road', 4), e('bk', 'c', 'path', 4)],
    features: [{ t: 'area', fill: 'floor', noise: 1.5, pts: [[.03, .03], [.55, .03], [.4, .4], [.03, .6]] },
      { t: 'river', w: [2.6, 3.2], bridges: 0, pts: [[.6, -.05], [.45, .42], [.42, .7], [.3, 1.05]], v: ['moat'] },
      { t: 'modules', pts: [[.5, .2], [.97, .2], [.97, .97], [.45, .97], [.42, .5]], set: 'cloister', braid: .7, choke: .15 },
      { t: 'structure', id: 'round_tower', x: .12, y: .3, count: 2, spread: .12 }, { t: 'structure', id: 'guardhouse', x: .3, y: .38, spread: .08 }] });

  // =================================================================== ACT 6 — FROSTFANG
  // Pine Forest: the snowy pass - mountains to the north, a frozen lake to the south; the trail switches back up between them,
  // past ice-fishing huts and cairns, with a high trail and a low trail around the middle rise
  add({ id: 'pine_pass', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4, 5.5], shape: ['grove', 'clearing', 'ruin'] }, name: 'Snowy pass', theme: 'frostpine', type: 'path', transform: { rot: 'none', mirror: true, squash: [.9, 1.1], jitter: 1.5 },
    variants: [{ id: 'pass', name: 'Pass', w: 2 }, { id: 'gorge', name: 'Gorge (chasm south)', w: 1 }],
    nodes: [n('e', .1, .88, 4.5, 'clearing', 'entry', L0), n('a', .28, .66, [5, 6], 'grove', '', L0), n('hi', .36, .4, [4.5, 5.5], 'clearing', 'chest', L2), n('lo', .55, .62, [4.5, 5.5], 'pond', '', L0),
      n('c', .6, .38, [5, 6], 'ruin', '', L1), n('d', .76, .3, [4.5, 5.5], 'grove', '', L1), n('b', .88, .12, 7.5, 'clearing', 'boss', L2)],   // the pass climbs away from the lake; the high road is above the low
    edges: [e('e', 'a', 'path', [4, 5]), e('a', 'hi', 'path', [3.6, 4.4]), e('a', 'lo', 'path', [3.6, 4.4]), e('hi', 'c', 'path', [3.6, 4.4]), e('lo', 'c', 'path', [3.6, 4.4]),
      e('c', 'd', 'path', [4, 5]), e('d', 'b', 'path', [4, 5])],
    features: [{ t: 'area', fill: 'floor', noise: 3, pts: [[.02, .76], [.24, .98], [.98, .24], [.76, .02]], opt: .5 },
      { t: 'border', side: 'n', kind: 'mountain', depth: .28, noise: .06 }, { t: 'border', side: 's', kind: 'lake', depth: .24, noise: .05, v: ['pass'] },
      { t: 'border', side: 's', kind: 'chasm', depth: .24, noise: .07, v: ['gorge'] },
      { t: 'structure', id: 'ice_hut', x: .4, y: .7, count: 2, spread: .1 }, { t: 'structure', id: 'cairn', x: .55, y: .5, count: 3, spread: .3 }, { t: 'structure', id: 'cabin_ruin', x: .7, y: .3, spread: .05, opt: .6 }] });

  // The Frozen Lake: a huge sheet of ice - holes, pressure cracks (bridged), wooded islets and fishing huts; cross however you like
  add({ id: 'frozen_lake', sizeScale: 1, thick: 1, name: 'Frozen lake', theme: 'mirrorlake', type: 'open',
    variants: [{ id: 'cracks', name: 'Pressure cracks', w: 2 }, { id: 'thaw', name: 'Thaw (open water)', w: 1 }],
    scatter: { clumps: 1, rocks: .01, pits: 5, lows: 2 },
    nodes: [n('e', .08, .12, 4.5, 'clearing', 'entry'), n('a', .3, .3, [6, 7], 'lake'), n('i1', .62, .2, [4, 5], 'grove', 'chest'), n('m', .55, .55, [7, 8], 'lake'),
      n('i2', .25, .72, [4, 5], 'grove', 'chest'), n('b', .88, .86, 8, 'clearing', 'boss')],
    edges: [e('e', 'a', 'field', 9), e('a', 'm', 'field', 10), e('m', 'b', 'field', 9), e('a', 'i1', 'path', 4), e('i1', 'b', 'path', 4, [[.86, .45]]), e('m', 'i2', 'path', 4)],
    features: [{ t: 'area', fill: 'floor', noise: 4, c: [.5, .5], rx: .47, ry: .46 },
      { t: 'river', w: [1.6, 2.2], bridges: 2, pts: [[.05, .55], [.4, .45], [.6, .3], [.95, .25]], v: ['cracks'] }, { t: 'river', w: [1.6, 2.2], bridges: 2, pts: [[.3, .95], [.5, .7], [.8, .62]], v: ['cracks'] },
      { t: 'lake', c: [.72, .4], rx: .1, ry: .08, v: ['thaw'] }, { t: 'lake', c: [.38, .5], rx: .08, ry: .1, v: ['thaw'] },
      { t: 'structure', id: 'ice_hut', x: .5, y: .5, count: 4, spread: .4 }] });

  // Red Dawn Cult: the monastery - an outer cloister court, cell blocks, the chapel of pews and the bell tower; the inquisitor
  // holds the chapter house. Two ways through: the cells or the cloister walk
  add({ id: 'monastery', sizeScale: 1.24, thick: 1.3, beads: { every: 15, r: [4.5, 5.5], shape: ['court', 'cells', 'shrine'] }, name: 'Red Dawn monastery', theme: 'monastery', type: 'rooms', frontScale: .8,
    variants: [{ id: 'cloister', name: 'Cloister', w: 2 }, { id: 'cells', name: 'Cell wings', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .07, .1, 4, 'court', 'entry', L0), n('cl', .32, .22, [6.5, 7.5], 'garden', '', L1), n('ch', .7, .2, [6, 7], 'pews', 'chest', L2), n('cb', .3, .6, [6, 7], 'cells', '', L1),
      n('ct', .62, .55, [6, 7], 'shrine', '', L2), n('b', .88, .88, 7.5, 'pews', 'boss', L3), n('c2', .2, .9, 2, 'none', 'chest', { v: ['cells'] })],
    edges: [e('e', 'cl', 'hall', 3.5), e('cl', 'ch', 'hall', 3.5), e('cl', 'cb', 'hall', 3.5), e('ch', 'ct', 'hall', 3.5), e('cb', 'ct', 'hall', 3.5), e('ct', 'b', 'hall', 4)],
    features: [{ t: 'structure', id: 'bell_tower', x: .5, y: .38, spread: .05 }, { t: 'structure', id: 'cell_block', x: .7, y: .78, spread: .08, v: ['cloister'] },
      { t: 'modules', pts: [[.04, .7], [.45, .7], [.45, .97], [.04, .97]], set: 'cellblock', braid: .8, choke: .2, v: ['cells'] }] });

  // Conestoga Cold Storage: a frozen industrial cold store (the map-only Deep Freezer's layout + theme, swapped in 2026-12-01). The loading dock,
  // the racked aisles, the coolant plant (slush pools under the pipes), the blast chiller, and the ice wyrm in the deep freeze.
  // Structures fz_racks / fz_tanks live in js/data/mapdefs_signature3.js (theme 'freezer': js/art/themes_sig_e.js)
  add({ id: 'cold_storage', sizeScale: 1.18, thick: 1.12, name: 'Conestoga Cold Storage', theme: 'freezer', type: 'rooms', frontScale: .4,
    scatter: { rocks: .012, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('dk', .34, .12, [6.5, 7], 'rect'), n('a1', .7, .14, [5.5, 6], 'racks', 'chest'), n('cp', .24, .48, [7.5, 8], 'machines'),
      n('a2', .58, .44, [6.5, 7], 'rect'), n('bc', .18, .84, [5, 5.5], 'racks', 'chest'), n('mid', .52, .78, [6, 6.5], 'cross'), n('b', .86, .8, 9, 'rect', 'boss')],
    edges: [e('e', 'dk', 'hall', 4), e('dk', 'a1', 'hall', 3.6), e('dk', 'cp', 'hall', 3.8), e('dk', 'a2', 'hall', 3.6, null, { opt: .6 }), e('a1', 'a2', 'corridor', 3.2), e('cp', 'a2', 'hall', 3.8),
      e('cp', 'bc', 'hall', 3.6), e('bc', 'mid', 'hall', 3.6), e('a2', 'mid', 'hall', 3.8), e('a2', 'b', 'hall', 4, [[.8, .5]]), e('mid', 'b', 'hall', 4)].map(x => Object.assign({ road: 1.1 }, x)),
    features: [{ t: 'structure', id: 'fz_racks', x: .7, y: .14 }, { t: 'structure', id: 'fz_racks', x: .18, y: .84 }, { t: 'structure', id: 'fz_tanks', x: .24, y: .48, count: 2, spread: .05 },
      { t: 'lake', c: [.24, .58], rx: .05, ry: .035, noise: .5 }, { t: 'lake', c: [.62, .62], rx: .035, ry: .03, noise: .5, opt: .6 }] });

  // =================================================================== ACT 7 — THE UNDERDEEP
  // Callander Mine: a mine of drifts and stopes - work chambers, the headframe shaft, cart track down the main drift;
  // the side drifts rejoin it
  add({ id: 'callander_mine', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4.5, 6], shape: ['cavern', 'machines', 'crater'] }, name: 'Callander Mine', theme: 'mine', type: 'cave',
    variants: [{ id: 'drifts', name: 'Drifts', w: 2 }, { id: 'quarry', name: 'Open quarry', w: 1 }],
    scatter: { rocks: .02, pits: 2, lows: 1, clumps: 1 },
    nodes: [n('e', .08, .1, 4, 'cavern', 'entry', L3), n('a', .3, .2, [6, 7], 'machines', '', L3), n('s1', .52, .1, [5, 6.5], 'cavern', 'chest', L3), n('m', .5, .45, [7, 8], 'crater', '', L1),
      n('s2', .22, .46, [5, 6.5], 'cavern', '', L2), n('c', .78, .42, [6, 7], 'cavern', '', L1), n('d', .45, .78, [6, 7], 'cavern', 'chest', L0), n('b', .88, .88, 8.5, 'cavern', 'boss', L0)],   // down into the pit
    edges: [e('e', 'a', 'road', 4.5), e('a', 'm', 'road', 4.5, null, RMP), e('m', 'c', 'road', 4.5), e('c', 'b', 'road', 4.5, null, RMP), e('a', 's1', 'tunnel', 3.4), e('a', 's2', 'tunnel', 3.6), e('s2', 'm', 'tunnel', 3.6),
      e('m', 'd', 'tunnel', 3.4), e('d', 'b', 'tunnel', 3.4, null, { v: ['quarry'] })],
    features: [{ t: 'area', fill: 'floor', noise: 3, c: [.5, .45], rx: .18, ry: .16, v: ['quarry'] },
      { t: 'structure', id: 'headframe', x: .3, y: .3, spread: .06 }, { t: 'structure', id: 'ore_carts', x: .5, y: .5, count: 2, spread: .3 }] });

  // The Fungal Grotto: caverns overgrown with giant mushrooms, spore pools, braided tunnels between them
  add({ id: 'fungal_grotto', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4.5, 6], shape: ['spires', 'cavern'] }, name: 'Fungal grotto', theme: 'fungal', type: 'cave',
    variants: [{ id: 'caverns', name: 'Caverns', w: 2 }, { id: 'pools', name: 'Spore pools', w: 1 }],
    scatter: { rocks: .03, pits: 2, lows: 0, clumps: 2 },
    nodes: [n('e', .08, .1, 4, 'cavern', 'entry'), n('a', .28, .26, [8, 9.5], 'spires'), n('b1', .52, .14, [7, 8], 'cavern', 'chest', L1), n('m', .5, .5, [9.5, 11], 'spires'),
      n('b2', .4, .36, [5.5, 7], 'cavern', '', L1), n('c', .25, .66, [6, 7.5], 'cavern', 'chest', L2), n('d', .74, .66, [7, 8], 'spires'), n('b', .9, .9, 10, 'cavern', 'boss')],
    edges: [e('e', 'a', 'tunnel', [3.6, 4.4]), e('a', 'm', 'tunnel', [3.8, 4.6]), e('a', 'b2', 'tunnel', 3.4), e('b2', 'm', 'tunnel', 3.4), e('a', 'b1', 'tunnel', 3.4),
      e('m', 'c', 'tunnel', 3.4), e('m', 'd', 'tunnel', [3.8, 4.6]), e('d', 'b', 'tunnel', [3.8, 4.6])],
    features: [{ t: 'lake', c: [.45, .38], rx: .07, ry: .06, v: ['pools'] }, { t: 'lake', c: [.55, .72], rx: .06, ry: .06, v: ['pools'] },
      { t: 'structure', id: 'mushroom_ring', x: .5, y: .5, count: 3, spread: .4 }] });

  // The Crystal Hollows: geodes strung along a chasm; cross it on natural bridges, crystal clusters everywhere
  add({ id: 'crystal_hollows', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4.5, 6], shape: ['spires', 'crater', 'cavern'] }, name: 'Crystal hollows', theme: 'crystal', type: 'cave',
    variants: [{ id: 'chasm', name: 'Chasm', w: 2 }, { id: 'geodes', name: 'Geodes', w: 1 }],
    scatter: { rocks: .03, pits: 1, lows: 0, clumps: 1 },
    nodes: [n('e', .08, .12, 4, 'cavern', 'entry'), n('g1', .3, .2, [7.5, 9], 'crater'), n('g2', .55, .14, [6, 7.5], 'spires', 'chest'), n('g3', .4, .46, [7.5, 9], 'spires'),
      n('g4', .72, .5, [7.5, 9], 'crater'), n('g5', .2, .7, [6, 7.5], 'spires', 'chest'), n('g6', .6, .8, [6, 7.5], 'spires'), n('b', .9, .88, 10, 'cavern', 'boss')],
    edges: [e('e', 'g1', 'tunnel', 4), e('g1', 'g3', 'tunnel', 4), e('g1', 'g2', 'tunnel', 3.6), e('g3', 'g4', 'tunnel', 4), e('g3', 'g5', 'tunnel', 3.6),
      e('g4', 'g6', 'tunnel', 4), e('g6', 'b', 'tunnel', 4.2), e('g4', 'b', 'tunnel', 3.4, null, { v: ['geodes'] })],
    features: [{ t: 'river', w: [3, 4], bridges: 0, pts: [[-.05, .38], [.4, .34], [.6, .66], [1.05, .62]], v: ['chasm'] },
      { t: 'structure', id: 'crystal_cluster', x: .5, y: .5, count: 5, spread: .45 }] });

  // The Drowned Halls: half-sunk halls - flooded baths (module rooms with pools), a sunken chapel, water lapping across the
  // halls in places (bridged)
  add({ id: 'drowned_halls', sizeScale: 1.24, thick: 1.3, beads: { every: 15, r: [4.5, 5.5], shape: ['pool', 'vault', 'court'] }, name: 'Drowned halls', theme: 'drowned', type: 'rooms', frontScale: .85,
    variants: [{ id: 'baths', name: 'Baths', w: 2 }, { id: 'flood', name: 'Flood', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 1 },
    nodes: [n('e', .07, .1, 4, 'hall', 'entry', L2), n('v1', .32, .18, [5.5, 6.5], 'vault', '', L2), n('p', .62, .2, [6, 7], 'pool', '', L1), n('j', .4, .48, 3, 'none', '', L1), n('v2', .72, .55, [5.5, 6.5], 'vault', 'chest', L1),
      n('b', .88, .88, 7.5, 'pool', 'boss', L0), n('c', .14, .86, 2, 'none', 'chest')],
    edges: [e('e', 'v1', 'hall', 3.5), e('v1', 'p', 'hall', 3.5), e('v1', 'j', 'hall', 3.5), e('p', 'v2', 'hall', 3.5), e('j', 'v2', 'hall', 3.5), e('v2', 'b', 'hall', 4)],
    features: [{ t: 'modules', pts: [[.04, .55], [.55, .62], [.6, .97], [.04, .97]], set: 'baths', braid: .75, choke: .1 },
      { t: 'river', w: [2.4, 3], bridges: 1, pts: [[.5, -.05], [.5, .4], [.9, .7], [1.05, .72]], v: ['flood'] },
      { t: 'height', level: 2, pts: [[-.2, -.2], [.56, -.2], [.5, .3], [-.2, .4]], noise: .5 }, { t: 'height', level: 1, pts: [[.56, -.2], [1.2, -.2], [1.2, .62], [.5, .62], [.5, .3]], noise: .5 },
      { t: 'structure', id: 'sunken_chapel', x: .4, y: .78, spread: .06 }] });

  // Lava Cave: magma rivers cut the cave into shelves; stone bridges where the way crosses, a magma lake at the edge
  add({ id: 'lava_cave', sizeScale: 1.24, thick: 1.3, beads: { every: 14, r: [4.5, 6], shape: ['cavern', 'spires'] }, name: 'Lava cave', theme: 'cindermaw', type: 'cave',
    variants: [{ id: 'rivers', name: 'Magma rivers', w: 2 }, { id: 'lake', name: 'Magma lake', w: 1 }],
    scatter: { rocks: .02, pits: 2, lows: 0, clumps: 1 },
    nodes: [n('e', .08, .1, 4.5, 'cavern', 'entry'), n('a', .3, .3, [6, 7], 'cavern'), n('b1', .62, .15, [5, 6], 'spires', 'chest'), n('m', .55, .52, [6, 7], 'crater'),
      n('c', .25, .75, [5, 6], 'cavern', 'chest'), n('d', .8, .55, [5, 6], 'cavern'), n('b', .88, .88, 8, 'cavern', 'boss')],
    edges: [e('e', 'a', 'tunnel', 4.2), e('a', 'b1', 'tunnel', 3.8), e('a', 'm', 'tunnel', 4.2), e('b1', 'd', 'tunnel', 3.8), e('m', 'd', 'tunnel', 4.2), e('m', 'c', 'tunnel', 3.6), e('d', 'b', 'tunnel', 4.2), e('c', 'b', 'tunnel', 3.6, [[.55, .9]])],
    features: [{ t: 'river', w: [2.6, 3.4], bridges: 1, pts: [[.45, -.05], [.4, .4], [.15, .55], [-.05, .6]], v: ['rivers'] }, { t: 'river', w: [2.6, 3.4], bridges: 1, pts: [[1.05, .35], [.7, .38], [.68, .7], [.6, 1.05]], v: ['rivers'] },
      { t: 'border', side: 'e', kind: 'lake', depth: .2, noise: .06, v: ['lake'] }, { t: 'lake', c: [.4, .62], rx: .1, ry: .08, v: ['lake'] },
      { t: 'height', level: 2, pts: [[-.2, -.2], [.45, -.2], [.4, .4], [.15, .55], [-.2, .6]], noise: .6 }, { t: 'height', level: 0, pts: [[1.2, .35], [.7, .38], [.68, .7], [.6, 1.2], [1.2, 1.2]], noise: .6 }],
    level: 1 });   // three shelves: upper (entry), middle, lower (boss)

  // =================================================================== ACT 8 — PANDEMONIUM
  // The Flesh Pits: organic chambers riddled with pits, veins of tunnel between them; the Amalgam's heart chamber
  add({ id: 'flesh_pits', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4.5, 6], shape: ['blobs', 'crater', 'cavern'] }, name: 'Flesh pits', theme: 'flesh', type: 'cave',
    variants: [{ id: 'chambers', name: 'Chambers', w: 2 }, { id: 'gut', name: 'The gut', w: 1 }],
    scatter: { rocks: .03, pits: 5, lows: 0, clumps: 2 },
    nodes: [n('e', .08, .1, 4, 'blobs', 'entry'), n('a', .3, .22, [7.5, 9], 'crater'), n('b1', .55, .12, [6, 7.5], 'blobs', 'chest'), n('b2', .22, .5, [7, 8], 'blobs'),
      n('h', .58, .5, [9, 10], 'crater'), n('c', .24, .8, [5.5, 7], 'blobs', 'chest'), n('d', .76, .68, [6, 7.5], 'blobs'), n('b', .88, .9, 9.5, 'blobs', 'boss')],
    edges: [e('e', 'a', 'tunnel', 4), e('a', 'b1', 'tunnel', 3.4), e('a', 'h', 'tunnel', 4), e('a', 'b2', 'tunnel', 3.6), e('b2', 'h', 'tunnel', 3.6, null, { v: ['gut'] }), e('b2', 'c', 'tunnel', 3.4),
      e('h', 'd', 'tunnel', 4), e('d', 'b', 'tunnel', 4)],
    features: [{ t: 'structure', id: 'pustules', x: .5, y: .5, count: 5, spread: .45 }] });

  // The Data Center: server halls (racks + machine modules), cooling halls with pools, the core room where the Overseer waits
  add({ id: 'data_center', sizeScale: 1.24, thick: 1.2, beads: { every: 15, r: [4.5, 5.5], shape: ['racks', 'machines'] }, name: 'Data center', theme: 'ironchoir', type: 'rooms', frontScale: .8,
    variants: [{ id: 'halls', name: 'Server halls', w: 2 }, { id: 'core', name: 'Core block', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 2 },
    nodes: [n('e', .07, .1, 4, 'hall', 'entry'), n('r1', .3, .14, [6.5, 7.5], 'racks'), n('cool', .62, .16, [6, 7], 'pool', 'chest'), n('r2', .32, .48, [6.5, 7.5], 'racks'),
      n('core', .64, .52, [7, 8], 'machines'), n('b', .88, .88, 8, 'shrine', 'boss'), n('c', .15, .86, 2, 'none', 'chest')],
    edges: [e('e', 'r1', 'corridor', 4), e('r1', 'cool', 'corridor', 4), e('r1', 'r2', 'corridor', 4), e('cool', 'core', 'corridor', 4), e('r2', 'core', 'corridor', 4), e('core', 'b', 'corridor', 5)],
    features: [{ t: 'modules', pts: [[.04, .64], [.5, .7], [.55, .97], [.04, .97]], set: 'servers', braid: .8, choke: .1 },
      { t: 'structure', id: 'server_room', x: .8, y: .3, spread: .08 }, { t: 'structure', id: 'server_room', x: .5, y: .8, spread: .08, v: ['core'] }] });

  // Psychic Gardens: dream-gardens adrift in nothing - hedge rings, reflecting pools, statues - joined by floating paths;
  // the garden path forks round the central dream and meets again
  add({ id: 'psychic_gardens', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4.5, 6], shape: ['island', 'garden'] }, name: 'Psychic gardens', theme: 'garden', type: 'open', base: 'pit',
    transform: { rot: '90', mirror: true, squash: [.9, 1.12], jitter: 2 },
    variants: [{ id: 'mandala', name: 'Mandala', w: 2 }, { id: 'drift', name: 'Drift', w: 1 }],
    scatter: { clumps: 1, rocks: .02, pits: 0, lows: 3 },
    nodes: [n('e', .08, .1, [6, 7], 'island', 'entry', L0), n('g1', .3, .22, [9.5, 11], 'garden', '', L1), n('g2', .6, .14, [8, 9.5], 'island', 'chest', L2), n('g3', .22, .55, [8, 9.5], 'island', '', L1),
      n('mid', .52, .5, [11, 12], 'garden', '', L2), n('g4', .8, .45, [8, 9.5], 'garden', '', L1), n('g5', .45, .84, [8, 9.5], 'island', 'chest', L0), n('b', .86, .86, 11.5, 'garden', 'boss', L2)],   // terraced islands
    edges: [e('e', 'g1', 'path', 3.6), e('g1', 'g2', 'path', 3.4), e('g1', 'g3', 'path', 3.4), e('g3', 'mid', 'path', 3.4), e('g2', 'mid', 'path', 3.4, null, { v: ['drift'] }), e('mid', 'g4', 'path', 3.6),
      e('g4', 'b', 'path', 3.6), e('g3', 'g5', 'path', 3.2, null, { v: ['drift'] }), e('mid', 'g5', 'path', 3.2)],
    features: [{ t: 'structure', id: 'hedge_square', x: .52, y: .5, spread: .02 }, { t: 'structure', id: 'fountain', x: .3, y: .22, spread: .02 }, { t: 'structure', id: 'gazebo', x: .8, y: .45, spread: .02 }] });

  // Nightmare Vein: the twin lanes of the rift (keeps the lane layout), torn across by a void rift - each lane crosses it on
  // its own bridge - with shattered islands in the void
  add({ id: 'nightmare_vein', sizeScale: 1.16, thick: 1.3, name: 'Nightmare vein', theme: 'shattered', type: 'path', transform: { rot: '90', mirror: true },
    variants: [{ id: 'rift', name: 'Rift', w: 2 }, { id: 'shards', name: 'Shards', w: 1 }],
    scatter: { rocks: 0, pits: 2, lows: 0, clumps: 0 },
    nodes: [n('a', .07, .07, 6.3, 'circle', 'entry'), n('b1', .93, .07, 3, 'none'), n('m', .55, .5, [5, 6], 'spires', 'chest'), n('c1', .07, .93, 3, 'none'), n('b', .93, .93, 7.5, 'circle', 'boss')],
    edges: [e('a', 'b1', 'lane', 4.4, null, { n: 2, sep: 3.2, cross: true, debris: true, bend: 0 }), e('b1', 'm', 'lane', 4.4, null, { n: 2, sep: 3.2, cross: 1, bend: .1 }),
      e('m', 'c1', 'lane', 4.4, null, { n: 2, sep: 3.2, cross: 1, bend: .1 }), e('c1', 'b', 'lane', 4.4, null, { n: 2, sep: 3.2, cross: true, debris: true, bend: 0 })],
    features: [{ t: 'river', w: [4, 5.5], bridges: 0, pts: [[-.05, .3], [.5, .26], [.75, .5], [.6, .8], [1.05, .74]] },
      { t: 'area', fill: 'pit', noise: 2, c: [.3, .55], rx: .1, ry: .1, v: ['shards'] }, { t: 'area', fill: 'pit', noise: 2, c: [.72, .25], rx: .08, ry: .07, v: ['shards'] }] });

  // size tuning for the two templates that live in js/data/mapdefs.js (walkable area ~1.75x the old zones; tools/layout_lab.js --fun)
  Object.assign(M.jongai_ruins, { sizeScale: 1, thick: 1 }); Object.assign(M.casino_floor, { sizeScale: 1.24, thick: 1.3 });
})();
