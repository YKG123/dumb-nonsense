'use strict';
// Lanternwitch — B-SIDE campaign map templates (acts 3b-8b). Same format + rules as js/data/mapdefs_campaign.js (legend in js/terrain.js):
// one clear way to the boss, short side detours, local loops only, braided module mazes. Elevation (node.level / edge.ramp) where
// the place really has height (catwalks, terraced vineyards, temple steps).
(function () {
  const M = LW.MAPDEFS = LW.MAPDEFS || {}, S = LW.STRUCTS = LW.STRUCTS || {}, TS = LW.TILESETS = LW.TILESETS || {};
  const n = (id, x, y, r, shape, role, o) => Object.assign({ id, x, y, r, shape: shape || null, role: role || '' }, o || {});
  const e = (a, b, kind, w, pts, o) => Object.assign({ a, b, kind, w }, pts ? { pts } : {}, o || {});
  const TF = { rot: '90', mirror: true, squash: [.9, 1.12], jitter: 1.2 };
  const STAIRS = (len, at) => Object.assign({ ramp: 'stairs', rampLen: len || 2 }, at !== undefined ? { rampAt: at } : {});
  const add = def => { M[def.id] = Object.assign({ transform: TF }, def); };

  // ============================================================================================ STRUCTURES
  // legend: # wall  % broken wall  + wall that never decays  . floor  d door  _ rug/path  , yard (zone floor)  = low  o post  ~ water
  S.dumpster_nook = { name: 'Dumpster nook', tall: false, rows: [
    ',,,,,,,',
    ',==.==,',
    ',.....,',
    ',,,,,,,'] };
  S.round_tables = { name: 'Round tables', tall: false, rows: [
    ',,,,,,,,,',
    ',=...=..,',
    ',...=...,',
    ',.=...=.,',
    ',,,,,,,,,'] };
  S.koi_pond = { name: 'Koi pond', tall: false, rows: [
    ',,,,,,,,',
    ',.====.,',
    ',=~~~~=,',
    ',=~~o~=,',
    ',.====.,',
    ',,,,,,,,'] };
  S.vat = { name: 'Open vat', tall: false, rows: [
    ',,,,,,,',
    ',.===.,',
    ',=~~~=,',
    ',=~~~=,',
    ',.===.,',
    ',,,,,,,'] };
  S.cask_rows = { name: 'Cask rows', tall: false, rows: [
    ',,,,,,,,,,',
    ',========,',
    ',........,',
    ',========,',
    ',,,,,,,,,,'] };
  S.washer_row = { name: 'Washer row', tall: false, rows: [
    ',,,,,,,,,,,',
    ',=========,',
    ',.........,',
    ',,,,,,,,,,,'] };
  S.dryer_stack = { name: 'Dryer stack', tall: false, rows: [
    ',,,,,,,',
    ',ooooo,',
    ',.....,',
    ',,,,,,,'] };
  S.stall_row = { name: 'Stall row', rows: [
    ',,,,,,,,,,,,,',
    ',#=#=#=#=#=#,',
    ',#.#.#.#.#.#,',
    ',...........,',
    ',,,,,,,,,,,,,'] };
  S.sink_bank = { name: 'Sink bank', tall: false, rows: [
    ',,,,,,,,,',
    ',=.=.=.=,',
    ',.......,',
    ',,,,,,,,,'] };
  S.long_tables = { name: 'Long tables', tall: false, rows: [
    ',,,,,,,,,,,',
    ',=====.===,',
    ',.........,',
    ',===.=====,',
    ',,,,,,,,,,,'] };
  S.nurse_station = { name: "Nurses' station", tall: false, rows: [
    ',,,,,,,',
    ',=====,',
    ',=...=,',
    ',=.o.d,',
    ',,,,,,,'] };
  S.ward = { name: 'Ward (beds)', ruin: .05, rows: [
    ',,,,,,,,,,,',
    ',#########,',
    ',#=.=.=.=#,',
    ',#.......#,',
    ',#=.=.=.=#,',
    ',####d####,',
    ',,,,,,,,,,,'] };

  // ---- tilesets: the washroom's stall maze, the hospital's patient rooms
  TS.stalls = { name: 'Washroom stalls (auto, 7)', C: 7, auto: { C: 7, styles: ['cells', 'hall'] } };
  TS.wards = { name: 'Hospital rooms (auto, 8)', C: 8, auto: { C: 8, styles: ['bunks', 'chamber', 'hall'], w: { bunks: 1.4 } } };

  // ============================================================================================ ACT 3B — BLOOD RUN
  // The Hideout: tenement blocks you have to go THROUGH. Up one alley, in a side door, across the building, out another door into
  // the next alley running the other way, into the next building... A black-market courtyard and a dumpster nook on the side.
  add({ id: 'b3_hideout', sizeScale: 1.34, thick: 1, name: 'Hideout alleys', theme: 'hideout', type: 'rooms', frontScale: .5,
    transform: { rot: '180', mirror: true, squash: [.92, 1.1], jitter: .6 },
    variants: [{ id: 'blocks', name: 'Blocks', w: 2 }, { id: 'market', name: 'Night market court', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .07, .92, 3.5, 'none', 'entry'), n('a1', .3, .93, 2, 'none'), n('h1', .42, .8, [4.5, 5], ['racks', 'rect'], '', { paint: 'path' }),
      n('a2', .62, .74, 2, 'none'), n('a2b', .86, .74, 2, 'none'), n('h2', .86, .56, [4.5, 5], ['stalls', 'rect'], 'chest', { paint: 'path' }), n('a3', .7, .43, 2, 'none'), n('a4', .3, .43, 2, 'none'),
      n('h3', .14, .28, [4.5, 5], ['rect', 'racks'], '', { paint: 'path' }), n('a5', .3, .12, 2, 'none'), n('h4', .58, .15, [4.5, 5.5], ['stalls', 'rect'], '', { paint: 'path' }),
      n('b', .9, .1, 6.5, 'court', 'boss'), n('nook', .12, .62, 3, 'clearing', 'chest'), n('mk', .5, .6, [4.5, 5], 'stalls', '', { v: ['market'] })],
    edges: [e('e', 'a1', 'corridor', 2.6), e('a1', 'h1', 'corridor', 2.2), e('h1', 'a2', 'corridor', 2.2), e('a2', 'a2b', 'corridor', 2.6), e('a2b', 'h2', 'corridor', 2.2), e('h2', 'a3', 'corridor', 2.2),
      e('a3', 'a4', 'corridor', 2.6), e('a4', 'h3', 'corridor', 2.2), e('h3', 'a5', 'corridor', 2.2), e('a5', 'h4', 'corridor', 2.6), e('h4', 'b', 'corridor', 2.6),
      e('h1', 'nook', 'corridor', 2.2), e('nook', 'a4', 'corridor', 2.2), e('a3', 'mk', 'corridor', 2.4, null, { v: ['market'] }), e('mk', 'h1', 'corridor', 2.2, null, { v: ['market'] })].map(x => Object.assign(x, { road: 0 })),
    features: [{ t: 'structure', id: 'dumpster_nook', x: .5, y: .43, count: 2, spread: .2 }] });

  // Golden Lotus: in off the street through the lobby, the big dining hall (round tables), a koi-pond courtyard to one side, through
  // the swing doors into the white-tiled kitchens and the cold room, out the back into the delivery alley. The lion dance holds the hall.
  add({ id: 'b3_restaurant', sizeScale: 1.32, thick: 1.18, name: 'Golden Lotus restaurant', theme: 'restaurant', type: 'rooms', frontScale: .45,
    variants: [{ id: 'banquet', name: 'Banquet', w: 2 }, { id: 'garden', name: 'Garden court', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 3.0, 'hall', 'entry'), n('lob', .25, .2, [3.5, 4.0], 'cross'), n('din', .48, .32, [6.0, 6.5], 'tombs'), n('vip', .2, .5, [3.5, 4.5], 'banquet', 'chest'),
      n('koi', .78, .2, [3.5, 4.5], 'pool', '', { vary: { garden: { r: [7, 8], shape: 'garden' } } }), n('kit', .58, .62, [4.5, 5.0], 'machines', '', { paint: 'path' }),
      n('cold', .3, .8, [3.0, 3.5], 'racks', 'chest', { paint: 'path' }), n('dish', .82, .58, [3.0, 3.5], 'hall', '', { paint: 'path' }), n('b', .88, .88, 7, 'court', 'boss')],
    edges: [e('e', 'lob', 'hall', 4), e('lob', 'din', 'hall', 4.5), e('din', 'vip', 'hall', 3), e('din', 'koi', 'hall', 3.5), e('koi', 'dish', 'corridor', 3),
      e('din', 'kit', 'hall', 3.6), e('kit', 'dish', 'corridor', 3), e('kit', 'cold', 'corridor', 3), e('dish', 'b', 'corridor', 3.6), e('vip', 'cold', 'corridor', 2.6, null, { opt: .5 })].map(x => Object.assign({ road: 0 }, x)),
    features: [{ t: 'structure', id: 'round_tables', x: .48, y: .32, count: 2, spread: .08 }, { t: 'structure', id: 'koi_pond', x: .78, y: .2, v: ['banquet'] }] });

  // Delirium Brewery: VERTICAL. The malt floor (level 0), stairs up to the brewhouse with its copper kettles (1), up again onto the
  // catwalks over the open fermenting vats (2), then back down through the cask cellar to the bottling hall and the loading dock.
  // Two ways down from the catwalks: the main stair, or a long ramp past the vats.
  add({ id: 'b3_brewery', sizeScale: 1.32, thick: 1.18, name: 'Delirium Brewery', theme: 'brewery', type: 'rooms', frontScale: .5,
    variants: [{ id: 'tall', name: 'Tall brewhouse', w: 2 }, { id: 'yard', name: 'Barrel yard', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .08, .12, 3.0, 'hall', 'entry', { level: 0 }), n('malt', .28, .16, [4.5, 5.0], 'racks', '', { level: 0 }), n('kett', .3, .44, [4.5, 5.5], 'machines', '', { level: 1 }),
      n('cat1', .55, .34, [4.0, 4.5], 'pool', '', { level: 2 }), n('cat2', .78, .3, [3.5, 4.5], 'pool', 'chest', { level: 2 }), n('mash', .1, .5, [3.0, 3.5], 'hall', 'chest', { level: 1 }),
      n('cell', .6, .62, [4.5, 5.0], 'tombs', '', { level: 1 }), n('bott', .3, .8, [4.5, 5.0], 'machines', '', { level: 0 }), n('b', .82, .84, 7, 'court', 'boss', { level: 0 }),
      n('yd', .86, .56, [3.5, 4.5], 'clearing', '', { v: ['yard'], level: 1 })],
    edges: [e('e', 'malt', 'hall', 4), e('malt', 'kett', 'hall', 4, null, STAIRS(3)), e('kett', 'mash', 'corridor', 3), e('kett', 'cat1', 'hall', 3.4, null, STAIRS(3)),
      e('cat1', 'cat2', 'hall', 3), e('cat1', 'cell', 'hall', 3.6, null, STAIRS(3)), e('cat2', 'cell', 'corridor', 3, null, { ramp: 'ramp', rampLen: 4 }),
      e('cell', 'bott', 'hall', 4, null, STAIRS(3)), e('bott', 'b', 'hall', 4.4), e('cell', 'yd', 'corridor', 3.2, null, { v: ['yard'] }), e('yd', 'b', 'corridor', 3.2, null, { v: ['yard'], ramp: 'stairs', rampLen: 3 })],
    features: [{ t: 'structure', id: 'vat', x: .66, y: .32, count: 2, spread: .1 }, { t: 'structure', id: 'cask_rows', x: .6, y: .64, count: 2, spread: .08 }] });

  // Spin Cycle Laundromat (reworked 2026-11-27: the old one was long hallways). ONE big fluorescent shop floor: rows of washers
  // with aisles between them, a bank of dryers along the wall, the folding tables, the change machine corner and the back office
  // behind a door. Two giant washers stand open at the back of the floor: the way INTO the machines, a tight cluster of drum rooms
  // (perforated steel, soapy puddles) joined by short lint hoses, out through the big industrial dryer.
  S.washer_bank = { name: 'Washer bank', tall: false, rows: [
    ',,,,,,,,,,,,,',
    ',===========,',
    ',===========,',
    ',,,,,,,,,,,,,'] };
  S.fold_table = { name: 'Folding table', tall: false, rows: [
    ',,,,,,,',
    ',=====,',
    ',,,,,,,'] };
  add({ id: 'b3_laundromat', sizeScale: .98, thick: 1.05, name: 'Spin Cycle Laundromat', theme: 'laundromat', type: 'rooms', frontScale: .45,
    variants: [{ id: 'drums', name: 'Drum cluster', w: 2 }, { id: 'twin', name: 'Three drums', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 0 },
    nodes: [n('e', .12, .1, 3.5, 'hall', 'entry'), n('shop', .34, .24, [8, 9], 'racks'), n('dry', .6, .12, [4.5, 5], 'machines', '', { paint: 'path' }), n('fold', .64, .32, [4.5, 5], 'stalls', 'chest'),
      n('off', .1, .4, [3.5, 4], 'cross', 'chest'),
      n('wm1', .36, .45, 2, 'none'), n('wm2', .58, .48, 2, 'none'),   // the giant washers stand here (landmarks giant_washer_a/b): the way into the drums
      n('d1', .37, .59, [4.5, 5], 'ring', '', { paint: 'path' }), n('d2', .59, .61, [4.5, 5], 'crater', '', { paint: 'path' }), n('d3', .45, .79, [4, 4.5], 'ring', 'chest', { paint: 'path', v: ['twin'] }),
      n('b', .8, .8, 7, 'circle', 'boss', { paint: 'path' })],
    edges: [e('e', 'shop', 'hall', 5), e('shop', 'dry', 'hall', 5.5), e('shop', 'fold', 'hall', 6), e('dry', 'fold', 'hall', 5), e('shop', 'off', 'corridor', 3),
      e('shop', 'wm1', 'hall', 5), e('fold', 'wm2', 'hall', 5), e('wm1', 'd1', 'tunnel', 3.2), e('wm2', 'd2', 'tunnel', 3.2), e('d1', 'd2', 'tunnel', 3.4),
      e('d2', 'b', 'tunnel', 3.6), e('d1', 'd3', 'tunnel', 3, null, { v: ['twin'] }), e('d3', 'b', 'tunnel', 3, null, { v: ['twin'] })].map(x => Object.assign({ road: 0 }, x)),
    features: [{ t: 'area', fill: 'floor', pts: [[.06, .06], [.74, .06], [.74, .4], [.06, .4]], noise: .4 },   // the shop floor is one room
      { t: 'structure', id: 'washer_bank', x: .32, y: .24, count: 5, spread: .14, on: 'open' }, { t: 'structure', id: 'dryer_stack', x: .6, y: .1, count: 3, spread: .08, on: 'open' },
      { t: 'structure', id: 'fold_table', x: .64, y: .32, count: 3, spread: .06, on: 'open' }, { t: 'structure', id: 'washer_row', x: .2, y: .2, count: 2, spread: .06, on: 'open' }] });

  // Public Washroom: huge (as they are). The entry with a bank of sinks, then a braided maze of stall rows to the far end, a
  // shower room off to the side, the janitor's closet. Smallish map.
  add({ id: 'b3_washroom', sizeScale: 1.05, thick: 1, name: 'Public washroom', theme: 'washroom', type: 'rooms', frontScale: .55,
    variants: [{ id: 'maze', name: 'Stall maze', w: 2 }, { id: 'rows', name: 'Stall rows', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 0 },
    nodes: [n('e', .08, .1, 4, 'hall', 'entry'), n('sinks', .3, .18, [6, 7], 'hall'), n('show', .7, .14, [5, 6], 'pool', 'chest'), n('jan', .1, .55, [3.5, 4], 'racks', 'chest'),
      n('mid', .48, .5, [4, 5], 'court', '', { v: ['rows'] }), n('b', .86, .86, 7, 'hall', 'boss')],
    edges: [e('e', 'sinks', 'hall', 4), e('sinks', 'show', 'hall', 3.4), e('sinks', 'jan', 'corridor', 2.6), e('sinks', 'b', 'hall', 3.4, [[.3, .5], [.6, .62]], { v: ['rows'] }),
      e('mid', 'b', 'hall', 3, null, { v: ['rows'] }), e('sinks', 'mid', 'hall', 3, null, { v: ['rows'] })],
    features: [{ t: 'modules', pts: [[.2, .32], [.97, .3], [.97, .97], [.2, .97]], set: 'stalls', braid: .8, choke: .25, v: ['maze'] },
      { t: 'structure', id: 'sink_bank', x: .3, y: .16, spread: .04 }, { t: 'structure', id: 'stall_row', x: .5, y: .55, count: 3, spread: .3, v: ['rows'] }] });

  // Cafeteria: the serving line along one side, a sea of long tables, a sunny atrium with ficus trees, the dish return and the
  // staff corridor that leads on to the hospital proper. Two ways across the tables.
  add({ id: 'b3_cafeteria', sizeScale: 1.32, thick: 1.18, name: 'Hospital cafeteria', theme: 'cafeteria', type: 'rooms', frontScale: .4,
    variants: [{ id: 'hall', name: 'Dining hall', w: 2 }, { id: 'court', name: 'Food court', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 3.0, 'hall', 'entry'), n('line', .3, .14, [4.5, 5.0], 'stalls', '', { paint: 'path' }), n('t1', .3, .45, [5.0, 6.0], 'tombs'), n('t2', .62, .3, [5.0, 6.0], 'tombs'),
      n('atr', .62, .62, [4.5, 5.0], 'garden', 'chest'), n('dish', .12, .76, [3.0, 3.5], 'machines', 'chest', { paint: 'path' }), n('b', .88, .86, 7, 'court', 'boss')],
    edges: [e('e', 'line', 'hall', 4, null, { road: 1.2 }), e('line', 't1', 'hall', 4.5), e('line', 't2', 'hall', 4.5), e('t1', 'atr', 'hall', 4), e('t2', 'atr', 'hall', 4),
      e('t1', 'dish', 'corridor', 3), e('atr', 'b', 'corridor', 3.6, null, { road: 1.2 })],
    features: [{ t: 'structure', id: 'long_tables', x: .45, y: .38, count: 3, spread: .18 }] });

  // St. Clement Hospital: the main corridor with its coloured lines, wards of beds off both sides, a nurses' station hub, a braided
  // block of patient rooms, radiology; down the service stairs to the blood bank (boss), one level below.
  add({ id: 'b3_hospital', sizeScale: 1.32, thick: 1.18, name: 'St. Clement Hospital', theme: 'hospital', type: 'rooms', frontScale: .5,
    variants: [{ id: 'wings', name: 'Two wings', w: 2 }, { id: 'atrium', name: 'Atrium', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .07, .1, 3.0, 'hall', 'entry', { level: 1 }), n('lobby', .25, .14, [4.5, 4.5], 'cross', '', { level: 1 }), n('st', .5, .3, [3.5, 4.5], 'court', '', { level: 1 }),
      n('w1', .78, .16, [4.5, 5.0], 'tombs', 'chest', { level: 1 }), n('w2', .22, .46, [4.5, 5.0], 'tombs', '', { level: 1 }), n('rad', .5, .58, [3.5, 4.5], 'machines', 'chest', { level: 1 }),
      n('sv', .78, .56, 2.0, 'none', '', { level: 1 }), n('b', .82, .86, 6.5, 'vault', 'boss', { level: 0 }),
      n('atr', .5, .3, [6.0, 6.5], 'garden', '', { v: ['atrium'], level: 1 })],
    edges: [e('e', 'lobby', 'hall', 4.4, null, { road: 1.3 }), e('lobby', 'st', 'hall', 4.4, null, { road: 1.3 }), e('st', 'w1', 'hall', 3.6), e('st', 'w2', 'hall', 3.6),
      e('st', 'rad', 'hall', 4, null, { road: 1.3 }), e('rad', 'sv', 'hall', 3.6), e('sv', 'b', 'hall', 4, null, STAIRS(3, .4)), e('w2', 'rad', 'corridor', 3)],
    features: [{ t: 'modules', pts: [[.6, .3], [.97, .3], [.97, .48], [.6, .48]], set: 'wards', braid: .75, choke: .2, v: ['wings'] },
      { t: 'structure', id: 'nurse_station', x: .5, y: .3, spread: .02, v: ['wings'] }] });

  // ============================================================================================ ACT 4B — TIME OFF
  S.cottage = { name: 'Cottage', ruin: 0, rows: [
    ',,,,,,,,,',
    ',#######,',
    ',#.....#,',
    ',#..=..#,',
    ',###d###,',
    ',,,,,,,,,'] };
  S.cottage_long = { name: 'Long cottage', ruin: 0, rows: [
    ',,,,,,,,,,,,,',
    ',###########,',
    ',#..=...=..#,',
    ',#.........#,',
    ',#####d#####,',
    ',,,,,,,,,,,,,'] };
  S.stall_pair = { name: 'Festival stalls', tall: false, rows: [
    ',,,,,,,,,,',
    ',===..===,',
    ',........,',
    ',,,,,,,,,,'] };
  S.balloon_field = { name: 'Tethered balloons', tall: false, rows: [
    ',,,,,,,,,',
    ',o..o..o,',
    ',.......,',
    ',..o..o.,',
    ',,,,,,,,,'] };
  const R0 = { road: 0 };
  // Paradise: the resort walk down to the beach, a long crescent of prismatic sand along the sea, two lagoons with wading shallows
  // (PATH) round deep blue middles, palm-covered dunes between, a rocky point with tide pools, the pier at the far end.
  add({ id: 'b4_paradise', sizeScale: 1.3, thick: 1.35, name: 'Paradise beach', theme: 'paradise', type: 'open', frontScale: .55,
    variants: [{ id: 'crescent', name: 'Crescent', w: 2 }, { id: 'isles', name: 'Sandbar isles', w: 1 }],
    scatter: { clumps: 3, rocks: .02, pits: 0, lows: 3 },
    nodes: [n('e', .1, .1, 4, 'clearing', 'entry'), n('a', .28, .22, [5, 6], 'grove'), n('lag1', .3, .5, [7, 8], 'pond', 'chest', { paint: 'path' }), n('mid', .52, .4, [5.5, 6.5], 'clearing'),
      n('lag2', .62, .7, [7, 8], 'pond', '', { paint: 'path' }), n('pt', .8, .38, [5, 6], 'spires', 'chest'), n('b', .88, .86, 7, 'clearing', 'boss'),
      n('bar', .2, .8, [4, 5], 'island', '', { v: ['isles'], paint: 'path' })],
    edges: [e('e', 'a', 'path', [4.5, 5.5]), e('a', 'lag1', 'path', [4, 5]), e('a', 'mid', 'path', [4, 5]), e('lag1', 'mid', 'path', 4), e('mid', 'pt', 'path', [4, 5]), e('mid', 'lag2', 'path', [4.5, 5.5]),
      e('pt', 'b', 'path', 4), e('lag2', 'b', 'path', [4.5, 5.5]), e('lag1', 'bar', 'path', 3.6, null, { v: ['isles'] }), e('bar', 'lag2', 'path', 3.6, null, { v: ['isles'] })].map(x => Object.assign(x, R0)),
    features: [{ t: 'border', side: 'sw', kind: 'lake', depth: .16, noise: 2 }, { t: 'border', side: 's', kind: 'lake', depth: .12, noise: 2 }] });

  // Deep Blue Aquarium: the lobby, a glass tunnel walk, the shark hall of round column tanks, the jelly room and the octopus den
  // (all ground floor, every wall a tank); then the grand stair UP to the rooftop lake: open water full of fish, boardwalks around it.
  add({ id: 'b4_aquarium', sizeScale: 1.26, thick: 1.15, name: 'Deep Blue Aquarium', theme: 'aquarium', type: 'rooms', frontScale: .45,
    variants: [{ id: 'tour', name: 'Grand tour', w: 2 }, { id: 'loop', name: 'Two wings', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 3, 'hall', 'entry', { level: 0 }), n('lob', .25, .16, [5, 5.5], 'cross', '', { level: 0 }), n('tun', .5, .14, [3.5, 4], 'hall', '', { level: 0 }),
      n('shark', .74, .2, [5.5, 6], 'vault', 'chest', { level: 0 }), n('jel', .3, .44, [4.5, 5], 'octo', '', { level: 0 }), n('oct', .14, .7, [4, 4.5], 'cover', 'chest', { level: 0 }),
      n('st', .55, .46, 2.6, 'none', '', { level: 0 }), n('lake', .7, .68, [8, 9], 'lake', '', { level: 1, water: true }), n('b', .88, .9, 6.5, 'clearing', 'boss', { level: 1 }),
      n('w2', .48, .78, [4, 4.5], 'pool', '', { v: ['loop'], level: 0 })],
    edges: [e('e', 'lob', 'hall', 4, null, R0), e('lob', 'tun', 'hall', 3, null, R0), e('tun', 'shark', 'hall', 3.4, null, R0), e('lob', 'jel', 'hall', 3.4, null, R0), e('jel', 'oct', 'corridor', 3, null, R0),
      e('shark', 'st', 'hall', 3.4, null, R0), e('jel', 'st', 'hall', 3.4, null, R0), e('st', 'lake', 'hall', 3.6, null, Object.assign({ road: 1.2 }, STAIRS(3, .35))), e('lake', 'b', 'path', 4, null, { road: 1.3 }),
      e('oct', 'w2', 'corridor', 3, null, { v: ['loop'], road: 0 }), e('w2', 'lake', 'hall', 3.2, null, { v: ['loop'], road: 1.2, ramp: 'stairs', rampLen: 3 })] });

  // Sunny Pines: THREE REAL HOLES. Each: a raised tee box -> a mown fairway (striped PATH down the middle of the rough) -> bunkers
  // guarding a putting green with the flagstick in the cup. Hole 1 plays downhill from the clubhouse terrace, hole 2 is a dogleg
  // round the trees, hole 3 carries a creek (auto footbridge) to an island-ish green. Tree lines frame every hole.
  const TEE = (id, x, y, lv) => n(id, x, y, 2.3, 'rect', '', { skin: 'golf_tee', level: lv }), GREEN = (id, x, y, lv, ex) => n(id, x, y, [4.4, 5], 'circle', ex || '', { skin: 'golf_green', post: true, level: lv }),
    BUNK = (id, x, y, lv) => n(id, x, y, [1.8, 2.3], 'circle', '', { skin: 'golf_sand', level: lv }), FAIR = (a, b, pts, o) => e(a, b, 'field', [10, 11], pts, Object.assign({ road: 3, bend: 0 }, o || {}));
  add({ id: 'b4_golf', sizeScale: 1.26, thick: 1, name: 'Sunny Pines (three holes)', theme: 'golf', type: 'open', frontScale: .55,
    transform: { rot: '180', mirror: true, squash: [.95, 1.05], jitter: .4 },
    scatter: { clumps: 1, rocks: .01, pits: 0, lows: 1 },
    nodes: [n('e', .06, .08, 4, 'clearing', 'entry', { level: 2 }),
      TEE('t1', .16, .14, 2), GREEN('g1', .46, .2, 1, 'chest'), BUNK('b1a', .5, .13, 1), BUNK('b1b', .42, .27, 1),
      TEE('t2', .58, .3, 1), GREEN('g2', .84, .5, 1), BUNK('b2a', .78, .44, 1), BUNK('b2b', .9, .57, 1),
      TEE('t3', .72, .64, 1), GREEN('g3', .3, .82, 0, 'chest'), BUNK('b3a', .36, .76, 0), BUNK('b3b', .23, .88, 0),
      n('b', .1, .92, 6, 'clearing', 'boss', { level: 0 }), n('pond', .64, .42, 3, 'pond', '', { level: 1 })],
    edges: [e('e', 't1', 'path', 3.4, null, R0), FAIR('t1', 'g1', null, { ramp: 'ramp', rampLen: 4, rampAt: .5 }), e('g1', 't2', 'path', 3.4, null, R0),
      FAIR('t2', 'g2', [[.78, .3]]), e('g2', 't3', 'path', 3.4, null, R0), FAIR('t3', 'g3', [[.5, .72]], { ramp: 'ramp', rampLen: 4, rampAt: .3 }), e('g3', 'b', 'path', 3.6, null, R0),
      e('t2', 'pond', 'path', 3, null, R0)],
    features: [{ t: 'river', w: [2.4, 3], pts: [[.36, .56], [.46, .7], [.56, 1.02]] }],
    level: 0 });

  // Christmas Village: cobbled lanes between timbered cottages strung with lights, a big town square with THE TREE (landmark set piece
  // 'xmas_tree' on node 'sq'), a frozen pond with a skating rink edge, the market lane, the church gate out of town.
  add({ id: 'b4_xmas', sizeScale: 1.24, thick: 1.15, name: 'Christmas Village', theme: 'xmas', type: 'open', frontScale: .55,
    variants: [{ id: 'square', name: 'Square', w: 2 }, { id: 'pond', name: 'Skating pond', w: 1 }],
    scatter: { clumps: 0, rocks: .015, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 4, 'clearing', 'entry'), n('l1', .3, .2, 3, 'none'), n('sq', .48, .44, [9, 10], 'circle'), n('mk', .78, .22, [5, 6], 'stalls', 'chest'),
      n('pd', .2, .62, [6, 7], 'clearing', 'chest'), n('l2', .7, .66, 3, 'none'), n('b', .88, .88, 7, 'clearing', 'boss'),
      n('yard', .32, .86, [4, 5], 'clearing', '', { opt: .6 })],
    edges: [e('e', 'l1', 'road', 6, null, { road: 2 }), e('l1', 'sq', 'road', 6, null, { road: 2 }), e('l1', 'mk', 'road', 5.4, null, { road: 1.8 }), e('mk', 'sq', 'road', 5.4, null, { road: 1.8 }),
      e('sq', 'pd', 'road', 5.4, null, { road: 1.8 }), e('sq', 'l2', 'road', 6, null, { road: 2 }), e('pd', 'l2', 'road', 4.6, [[.42, .76]], { road: 1.6, opt: .6 }), e('l2', 'b', 'road', 6, null, { road: 2 }),
      e('pd', 'yard', 'road', 4, null, { road: 1.4 })],
    features: [{ t: 'structure', id: 'cottage', x: .5, y: .5, count: 5, spread: .4, on: 'open' }, { t: 'lake', c: [.2, .64], rx: .05, ry: .045, v: ['pond'] }] });

  // Balloon Festival (night): the meadow fairground. Lantern-lined boardwalks, two rows of food stalls, the balloon launch field with
  // tethered balloons glowing, the lake of floating lanterns (walk its shore), the stage at the end.
  add({ id: 'b4_festival', sizeScale: 1.24, thick: 1.2, name: 'Balloon Festival', theme: 'festival', type: 'open', frontScale: .55,
    variants: [{ id: 'lake', name: 'Lantern lake', w: 2 }, { id: 'field', name: 'Launch field', w: 1 }],
    scatter: { clumps: 2, rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 4, 'clearing', 'entry'), n('st1', .3, .16, [5, 6], 'stalls'), n('st2', .2, .42, [5, 6], 'stalls', 'chest'), n('lf', .55, .3, [7, 8], 'clearing'),
      n('lk', .45, .64, [8, 9], 'lake', '', { water: true }), n('fl', .8, .5, [5, 6], 'clearing', 'chest'), n('b', .86, .86, 7.5, 'clearing', 'boss')],
    edges: [e('e', 'st1', 'path', 4, null, { road: 1.5 }), e('st1', 'lf', 'path', 4, null, { road: 1.5 }), e('st1', 'st2', 'path', 4, null, { road: 1.5 }), e('st2', 'lk', 'path', 4, null, { road: 1.5 }),
      e('lf', 'lk', 'path', 4, null, { road: 1.5 }), e('lf', 'fl', 'path', 4, null, { road: 1.5 }), e('lk', 'b', 'path', 4.4, null, { road: 1.6 }), e('fl', 'b', 'path', 4, null, { road: 1.5 })],
    features: [{ t: 'structure', id: 'stall_pair', x: .26, y: .28, count: 3, spread: .14 }, { t: 'structure', id: 'balloon_field', x: .56, y: .3, count: 2, spread: .08 }] });

  // Arc-en-Ciel Avenue: a rainbow road winding over open sky between cloud islands (everything else is a long drop); a fork where
  // the road splits round a big cloud and meets again; a lookout cloud off the side; grandma's cloud at the end.
  add({ id: 'b4_rainbow', sizeScale: 1.24, thick: 1.1, name: 'Arc-en-Ciel Avenue', theme: 'rainbow', type: 'path', frontScale: 1, base: 'pit',
    variants: [{ id: 'wind', name: 'Winding', w: 2 }, { id: 'fork', name: 'Fork', w: 1 }],
    scatter: { clumps: 0, rocks: .01, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4.5, 'island', 'entry'), n('c1', .3, .26, [5, 6], 'island'), n('c2', .62, .16, [5, 6], 'island', 'chest'), n('c3', .5, .5, [6.5, 7.5], 'island'),
      n('c4', .2, .66, [5, 6], 'island', 'chest'), n('c5', .74, .7, [5, 6], 'island'), n('b', .88, .9, 7.5, 'island', 'boss'), n('lk', .9, .38, [4, 4.5], 'island', '', { v: ['fork'] })],
    edges: [e('e', 'c1', 'road', 4.6, [[.2, .12]], { road: 2 }), e('c1', 'c2', 'road', 4.4, [[.45, .3]], { road: 1.9 }), e('c2', 'c3', 'road', 4.4, [[.68, .36]], { road: 1.9 }), e('c3', 'c4', 'road', 4.4, [[.32, .5]], { road: 1.9 }),
      e('c4', 'c5', 'road', 4.4, [[.45, .82]], { road: 1.9 }), e('c5', 'b', 'road', 4.6, null, { road: 2 }), e('c1', 'c3', 'road', 4, null, { road: 1.7, v: ['fork'] }), e('c2', 'lk', 'road', 3.6, null, { road: 1.5, v: ['fork'] })] });

  // ============================================================================================ ACT 5B — THE BEAST KING
  S.drystone = { name: 'Drystone wall', tall: false, rows: [
    ',,,,,,,,,,,',
    ',====.====,',
    ',,,,,,,,,,,'] };
  S.shack = { name: 'Shack', ruin: .15, rows: [
    ',,,,,,,',
    ',#####,',
    ',#.=.#,',
    ',##d##,',
    ',,,,,,,'] };
  S.shack_row = { name: 'Shack row', ruin: .15, rows: [
    ',,,,,,,,,,,,',
    ',####,#####,',
    ',#..#,#.=.#,',
    ',#d##,##d##,',
    ',,,,,,,,,,,,'] };
  S.weight_rack = { name: 'Weight benches', tall: false, rows: [
    ',,,,,,,,,',
    ',=.o.o.=,',
    ',.......,',
    ',=.o.o.=,',
    ',,,,,,,,,'] };
  S.lockers = { name: 'Lockers', rows: [
    ',,,,,,,,,',
    ',#######,',
    ',.......,',
    ',==...==,',
    ',,,,,,,,,'] };
  // The Highlands: a rolling moor in the rain. Up from the glen over two terraces of heather, round a peaty loch, past a stone
  // circle, along drystone walls, down to the pass where the wolves come from. Two ways round the loch.
  add({ id: 'b5_highland', sizeScale: 1.24, thick: 1.25, beads: { every: 12, r: [4, 5.5], shape: ['clearing', 'grove', 'spires'] }, name: 'Highland moor', theme: 'highland', type: 'open', frontScale: .6,
    variants: [{ id: 'loch', name: 'Loch', w: 2 }, { id: 'glen', name: 'Glen', w: 1 }],
    scatter: { clumps: 3, rocks: .02, pits: 1, lows: 2 },
    nodes: [n('e', .08, .9, 4.5, 'clearing', 'entry', { level: 0 }), n('a', .25, .72, [5.5, 6.5], 'clearing', '', { level: 0 }), n('c1', .2, .42, [5, 6], 'spires', 'chest', { level: 1 }),
      n('c2', .5, .6, [5, 6], 'clearing', '', { level: 1 }), n('st', .45, .3, [5.5, 6], 'shrine', '', { level: 2 }), n('d', .74, .42, [5, 6], 'clearing', 'chest', { level: 1 }),
      n('b', .88, .12, 7, 'clearing', 'boss', { level: 2 })],
    edges: [e('e', 'a', 'path', [4, 5]), e('a', 'c1', 'path', [3.6, 4.4], null, { ramp: 'ramp', rampLen: 3 }), e('a', 'c2', 'path', [3.6, 4.4], null, { ramp: 'ramp', rampLen: 3 }),
      e('c1', 'st', 'path', [3.6, 4.4], null, { ramp: 'stairs', rampLen: 2 }), e('c2', 'd', 'path', [3.6, 4.4]), e('st', 'b', 'path', [4, 5]), e('d', 'b', 'path', [3.6, 4.4], null, { ramp: 'ramp', rampLen: 3 })],
    features: [{ t: 'lake', c: [.38, .5], rx: .1, ry: .08, v: ['loch'] }, { t: 'river', w: [2, 2.6], pts: [[.62, -.02], [.6, .3], [.4, .5]], v: ['glen'] },
      { t: 'structure', id: 'standing_stones', x: .45, y: .3, spread: .02 }, { t: 'structure', id: 'drystone', x: .6, y: .7, count: 4, spread: .25 },
      { t: 'border', side: 'ne', kind: 'mountain', depth: .14 }] });

  // Scarland: red badlands. A canyon floor between claw-scarred ridges, up onto a mesa, the fighting pit where the packs settle
  // things (a crater ringed with bones), down a ravine to the old road south.
  add({ id: 'b5_scarland', sizeScale: 1.22, thick: 1.25, name: 'Scarland badlands', theme: 'scarland', type: 'open', frontScale: .32,
    variants: [{ id: 'canyon', name: 'Canyon', w: 2 }, { id: 'mesa', name: 'Mesa', w: 1 }],
    scatter: { clumps: 4, rocks: .025, pits: 1, lows: 2 },
    nodes: [n('e', .14, .15, 6, 'clearing', 'entry', { level: 0 }), n('a', .3, .2, [5, 6], 'spires', '', { level: 0 }), n('m', .55, .35, [6, 7], 'clearing', 'chest', { level: 1 }),
      n('pit', .38, .6, [7, 8], 'crater', '', { level: 0 }), n('r', .7, .66, [4.5, 5.5], 'spires', 'chest', { level: 0 }), n('b', .9, .9, 7.5, 'clearing', 'boss', { level: 1 })],
    edges: [e('e', 'a', 'path', [5.5, 6.5]), e('a', 'm', 'path', [4, 4.6], null, { ramp: 'stairs', rampLen: 2 }), e('a', 'pit', 'tunnel', [4, 5]), e('m', 'pit', 'path', 4, null, { ramp: 'ramp', rampLen: 3 }),
      e('pit', 'r', 'tunnel', [4, 5]), e('m', 'r', 'path', 3.6, null, { ramp: 'ramp', rampLen: 3, v: ['mesa'] }), e('r', 'b', 'path', [4, 5], null, { ramp: 'stairs', rampLen: 2 })],
    features: [{ t: 'height', level: 1, pts: [[.45, .2], [.75, .2], [.78, .5], [.45, .48]], noise: 1, v: ['mesa'] }, { t: 'border', side: 'nw', kind: 'mountain', depth: .06 }, { t: 'border', side: 'se', kind: 'mountain', depth: .12 }] });

  // Rainy London: a grid of cobbled streets with flagstone pavements between terraces of townhouses (the walls ARE the houses), a
  // square with the clock tower (landmark 'clock_tower' on node 'sq'), the river with two bridges, a crescent of grand houses.
  add({ id: 'b5_london', sizeScale: 1.26, thick: 1.1, name: 'Rainy London', theme: 'london', type: 'open', frontScale: .55,
    transform: { rot: '90', mirror: true, squash: [.95, 1.05], jitter: .4 },
    variants: [{ id: 'grid', name: 'Grid', w: 2 }, { id: 'crescent', name: 'Crescent', w: 1 }],
    scatter: { clumps: 0, rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('x1', .32, .1, 2.5, 'none'), n('x2', .08, .36, 2.5, 'none'), n('sq', .36, .38, [7.5, 8], 'rect'), n('x3', .64, .36, 2.5, 'none'),
      n('x4', .36, .64, 2.5, 'none'), n('mk', .66, .12, [4, 4.5], 'stalls', 'chest'), n('x5', .64, .66, 2.5, 'none'), n('cr', .12, .7, [5, 6], 'circle', 'chest', { v: ['crescent'] }), n('b', .9, .9, 6.5, 'rect', 'boss')],
    edges: [e('e', 'x1', 'road', 5.6, null, { road: 1.9, bend: 0 }), e('e', 'x2', 'road', 5.6, null, { road: 1.9, bend: 0 }), e('x1', 'sq', 'road', 5.6, null, { road: 1.9, bend: 0 }), e('x2', 'sq', 'road', 5.6, null, { road: 1.9, bend: 0 }),
      e('x1', 'mk', 'road', 5, null, { road: 1.7, bend: 0 }), e('mk', 'x3', 'road', 5, null, { road: 1.7, bend: 0 }), e('sq', 'x3', 'road', 5.6, null, { road: 1.9, bend: 0 }), e('sq', 'x4', 'road', 5.6, null, { road: 1.9, bend: 0 }),
      e('x3', 'x5', 'road', 5.6, null, { road: 1.9, bend: 0 }), e('x4', 'x5', 'road', 5.6, null, { road: 1.9, bend: 0 }), e('x5', 'b', 'road', 5.6, null, { road: 1.9, bend: 0 }), e('x4', 'cr', 'road', 5, null, { road: 1.7, v: ['crescent'] })],
    features: [{ t: 'river', w: [3.6, 4.4], pts: [[-.05, .52], [.3, .5], [.6, .78], [1.05, .76]], bridges: 1, bw: 5 }] });

  // The Slums: shanties packed along brown canals. Narrow lanes twisting between tin shacks, plank footbridges over the canals,
  // a scrap market, the dump hill. The canals drain into a big MUD POND (2026-11-27) lying between the market and the Mudlord's pool
  // by the big drain: no way across it, so the way to the exit goes round, along the east shacks or the south shore.
  add({ id: 'b5_slums', sizeScale: 1.16, thick: 1.1, beads: { every: 10, r: [3, 4], shape: ['clearing', 'stalls'] }, name: 'The Slums', theme: 'slums', type: 'open', frontScale: .55,
    variants: [{ id: 'canals', name: 'Canals', w: 2 }, { id: 'dump', name: 'Dump hill', w: 1 }],
    scatter: { clumps: 0, rocks: .02, pits: 1, lows: 4 },
    nodes: [n('e', .08, .1, 4, 'clearing', 'entry'), n('a', .3, .14, [4, 5], 'stalls'), n('b1', .14, .42, [4, 4.5], 'clearing', 'chest'), n('m', .42, .36, [6, 7], 'stalls'),
      n('c', .78, .18, [4, 4.5], 'clearing', 'chest'), n('f', .9, .5, [4, 4.5], 'stalls'), n('d', .26, .72, [4.5, 5], 'clearing'), n('b', .88, .9, 7.5, 'pond', 'boss'),
      n('dh', .12, .88, [4.5, 5.5], 'crater', '', { v: ['dump'] })],
    edges: [e('e', 'a', 'path', 3.2), e('a', 'b1', 'path', 3), e('a', 'm', 'path', 3.2), e('b1', 'm', 'path', 3), e('m', 'c', 'path', 3), e('c', 'f', 'path', 3.2),
      e('f', 'b', 'path', 3.2, [[.94, .72]]), e('m', 'd', 'path', 3.2), e('b1', 'd', 'path', 3, null, { opt: .6 }), e('d', 'b', 'path', 3.2, [[.42, .94], [.66, .96]]),
      e('d', 'dh', 'path', 3, null, { v: ['dump'] })].map(x => Object.assign({ road: 0 }, x)),
    features: [{ t: 'lake', c: [.62, .66], rx: .21, ry: .17, shore: 1, noise: 1.4 },   // the mud pond
      { t: 'river', w: [2.6, 3.2], pts: [[.46, -.05], [.52, .2], [.56, .48]], bridges: 1, bw: 2.6 }, { t: 'river', w: [2.2, 2.6], pts: [[-.05, .58], [.24, .56], [.44, .62]], bridges: 1, bw: 2.4, v: ['canals'] },
      { t: 'structure', id: 'shack', x: .5, y: .5, count: 10, spread: .45, on: 'solid' }, { t: 'structure', id: 'shack_row', x: .5, y: .5, count: 4, spread: .4, on: 'solid' },
      { t: 'structure', id: 'shack', x: .5, y: .5, count: 18, spread: .48, on: 'open' }, { t: 'structure', id: 'shack_row', x: .5, y: .5, count: 7, spread: .45, on: 'open' }] });   // shacks crammed into every open patch: the lanes run between them

  // The Drain: everything flows to the middle. Concrete platforms high up (level 2) joined by grating catwalks over channels of
  // running water far below; the channels pour in WATERFALLS into the central settling lake (level 0), ringed by a low walkway you
  // reach by long stairs. Out through the far culvert.
  add({ id: 'b5_drain', sizeScale: 1.2, thick: 1.15, name: 'The Drain', theme: 'drain', type: 'path', frontScale: .55, level: 2, base: 'pit',
    transform: { rot: '90', mirror: true, squash: [.95, 1.05], jitter: .4 },
    scatter: { clumps: 0, rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry', { level: 2 }), n('p1', .3, .14, [4.5, 5], 'rect', '', { level: 2 }), n('p2', .12, .44, [4.5, 5], 'rect', 'chest', { level: 2 }),
      n('p3', .78, .16, [4.5, 5], 'rect', '', { level: 2 }), n('ring', .5, .52, [7.5, 8.5], 'lake', '', { level: 0, water: true }), n('p4', .2, .82, [4.5, 5], 'rect', 'chest', { level: 2 }),
      n('p5', .84, .6, [4.5, 5], 'rect', '', { level: 2 }), n('b', .88, .9, 6.5, 'rect', 'boss', { level: 2 }),
      n('s1', .36, .36, 2.4, 'rect', '', { level: 2 }), n('s2', .66, .68, 2.4, 'rect', '', { level: 2 })],
    edges: [e('e', 'p1', 'corridor', 3.6), e('p1', 'p2', 'plank', 3), e('p1', 'p3', 'plank', 3), e('p1', 's1', 'plank', 3), e('s1', 'ring', 'corridor', 3.4, null, STAIRS(5, .5)), e('p2', 'p4', 'plank', 3),
      e('p3', 'p5', 'plank', 3), e('ring', 's2', 'corridor', 3.4, null, STAIRS(5, .5)), e('s2', 'p5', 'plank', 3), e('p4', 's2', 'plank', 3, null, { opt: .6 }), e('p5', 'b', 'plank', 3.2), e('p2', 's1', 'plank', 2.8, null, { opt: .5 })].map(x => Object.assign({ road: 0 }, x)),
    features: [{ t: 'height', level: 0, c: [.5, .52], rx: .2, ry: .19, noise: .5 }] });

  // The Werewolf Den (Iron Pack Gym): the front desk, the weights floor (benches + racks), the cardio row, the locker room, through
  // the back to the steroid LAB (white tile, green spills: PATH rooms), the Alpha Trainer's ring, and the pack's lair behind.
  add({ id: 'b5_wolfden', sizeScale: 1.28, thick: 1.15, name: 'Iron Pack Gym', theme: 'wolfden', type: 'rooms', frontScale: .45,
    variants: [{ id: 'gym', name: 'Gym', w: 2 }, { id: 'lab', name: 'Big lab', w: 1 }],
    scatter: { rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 3, 'hall', 'entry'), n('desk', .25, .14, [4, 4.5], 'cross'), n('wt', .5, .2, [6, 7], 'machines'), n('card', .82, .14, [4, 5], 'racks', 'chest'),
      n('lock', .22, .44, [4, 5], 'cells'), n('lab1', .5, .52, [5, 5.5], 'machines', '', { paint: 'path' }), n('lab2', .76, .46, [4, 5], 'pool', 'chest', { paint: 'path' }),
      n('lair', .3, .8, [5, 6], 'cavern'), n('b', .86, .86, 7, 'court', 'boss')],
    edges: [e('e', 'desk', 'hall', 3.6), e('desk', 'wt', 'hall', 4), e('wt', 'card', 'hall', 3.4), e('desk', 'lock', 'corridor', 3), e('wt', 'lab1', 'hall', 3.4), e('lock', 'lab1', 'corridor', 3),
      e('lab1', 'lab2', 'hall', 3.2), e('lab1', 'lair', 'corridor', 3.2), e('lab2', 'b', 'hall', 3.6), e('lair', 'b', 'corridor', 3.2, null, { opt: .6 })].map(x => Object.assign({ road: 0 }, x)),
    features: [{ t: 'structure', id: 'weight_rack', x: .5, y: .2, count: 2, spread: .07 }, { t: 'structure', id: 'lockers', x: .22, y: .44, spread: .03 }] });

  // Fang Arena: a bowl. You come in high up on the CONCOURSE, a ring corridor running all the way round the top of the stands, and
  // look down over tiers of seats (LOW: no walking, and far too wide to blink across) at the ICE in the middle where the Beast King
  // and his team wait. The only way down is the players' stair on the far side: round the ring either way, then a steep flight
  // (3 levels in 2 tiles) dropping through the seats to the rink. Concession stand, locker rooms and the press box hang off the ring.
  // Levels: concourse 3, seat tiers 2 / 1, ice 0 (lh 1.2). The seats are an area fill on whatever is still solid between the ice and
  // the ring, keeping a 1-tile wall rim against every walkway (the dasher boards + glass round the ice, the concourse rail).
  {
    const RC = .37, ring = [], ang = k => (k / 8) * Math.PI * 2 + Math.PI / 4;   // k 0 = toward +x+y (screen bottom), k 4 = top
    for (let k = 0; k < 8; k++) ring.push(n('r' + k, .5 + Math.cos(ang(k)) * RC, .5 + Math.sin(ang(k)) * RC, 2.6, 'none', '', { level: 3 }));
    add({ id: 'b5_hockey', sizeScale: .92, thick: 1, name: 'Fang Arena', theme: 'hockey', type: 'rooms', frontScale: .45, lh: 1.2, level: 3,
      transform: { rot: 'none', mirror: true, squash: [1, 1], jitter: 0 },
      scatter: { rocks: 0, pits: 0, lows: 0 },
      nodes: ring.concat([
        n('e', .93, .93, 3.2, 'hall', 'entry', { level: 3 }),                       // the gate, behind the ring at the bottom of the screen
        n('con', .93, .07, [3.5, 4], 'stalls', 'chest', { level: 3 }),              // concession stand
        n('lk', .07, .93, [3.5, 4], 'cells', 'chest', { level: 3 }),                // locker rooms
        n('b', .5, .5, 8.5, 'rect', 'boss', { paint: 'path', level: 0 })]),        // the ice
      edges: ring.map((r, k) => e(r.id, ring[(k + 1) % 8].id, 'hall', 3.6)).concat([
        e('e', 'r0', 'hall', 3.4), e('con', 'r6', 'hall', 3), e('lk', 'r2', 'hall', 3),
        e('r4', 'b', 'hall', 3.4, null, { ramp: 'stairs', rampLen: .67, rampAt: .62 })]).map(x => Object.assign({ road: 0 }, x)),   // the players' stair, opposite the gate: it drops TOWARD the camera, so the risers show
      features: [
        { t: 'height', c: [.5, .5], r: .3, level: 2, noise: 0 }, { t: 'height', c: [.5, .5], r: .22, level: 1, noise: 0 },   // the seat tiers
        { t: 'area', c: [.5, .5], r: .42, fill: 'low', on: 'wall', rim: 1, noise: 0 }] });   // the seats (out to the ring's corners)
  }

  // ============================================================================================ ACT 6B — THE PANTHEON
  S.vine_rows = { name: 'Vine rows', tall: false, rows: [
    ',,,,,,,,,,,',
    ',=========,',
    ',.........,',
    ',=========,',
    ',.........,',
    ',=========,',
    ',,,,,,,,,,,'] };
  S.villa = { name: 'Villa', ruin: 0, rows: [
    ',,,,,,,,,,,',
    ',#########,',
    ',#.......#,',
    ',#..=.=..#,',
    ',####d####,',
    ',,,,,,,,,,,'] };
  S.colonnade = { name: 'Colonnade', tall: false, rows: [
    ',,,,,,,,,,,',
    ',o.o.o.o.o,',
    ',.........,',
    ',o.o.o.o.o,',
    ',,,,,,,,,,,'] };
  S.hedge_bed = { name: 'Flower beds', tall: false, rows: [
    ',,,,,,,,,',
    ',==.=.==,',
    ',=.....=,',
    ',==.=.==,',
    ',,,,,,,,,'] };
  // The Poppy Field: a dreamy rolling meadow. Soft hills of poppies (walls) part around winding paths, violet ponds, a sleeping
  // stone circle, Somna asleep on the far hill.
  add({ id: 'b6_poppies', sizeScale: 1.24, thick: 1.3, beads: { every: 12, r: [4, 5.5], shape: ['clearing', 'pond'] }, name: 'Poppy Field', theme: 'poppies', type: 'open', frontScale: .6,
    variants: [{ id: 'hills', name: 'Hills', w: 2 }, { id: 'ponds', name: 'Ponds', w: 1 }],
    scatter: { clumps: 0, rocks: .006, pits: 1, lows: 3 },
    nodes: [n('e', .08, .12, 4.5, 'clearing', 'entry'), n('a', .3, .2, [5.5, 6.5], 'clearing'), n('b1', .2, .5, [5, 6], 'pond', 'chest'),
      n('m', .52, .42, [6, 7], 'clearing'), n('c', .8, .3, [5, 6], 'pond', 'chest'), n('d', .5, .74, [5, 6], 'shrine'), n('b', .86, .86, 7.5, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', [4, 5]), e('a', 'b1', 'path', 4), e('a', 'm', 'path', 4), e('b1', 'd', 'path', 4), e('m', 'c', 'path', 4),
      e('m', 'd', 'path', 4), e('c', 'b', 'path', 4), e('d', 'b', 'path', 4)],
    features: [{ t: 'lake', c: [.66, .58], rx: .07, ry: .06, v: ['ponds'] }, { t: 'structure', id: 'standing_stones', x: .5, y: .74, spread: .02 }] });

  // The Sacred Grove: a ring of trails through white-barked, gold-crowned trees round the heart of the grove, where the ELDEST TREE
  // stands (landmark 'eldest_tree' on node 'heart'); spring pools, mossy shrines, a stream with stepping stones.
  add({ id: 'b6_grove', sizeScale: 1.24, thick: 1.3, beads: { every: 11, r: [4, 5], shape: ['grove', 'clearing', 'shrine'] }, name: 'The Sacred Grove', theme: 'grove', type: 'path', frontScale: .6,
    variants: [{ id: 'heart', name: 'Heart tree', w: 2 }, { id: 'stream', name: 'Stream', w: 1 }],
    scatter: { clumps: 3, rocks: .03, pits: 1, lows: 2 },
    nodes: [n('e', .08, .1, 4.5, 'clearing', 'entry'), n('a', .28, .22, [5, 6], 'grove'), n('heart', .5, .48, [8.5, 9.5], 'clearing'), n('c1', .78, .2, [5, 6], 'pond', 'chest'),
      n('c2', .2, .7, [5, 6], 'shrine', 'chest'), n('d', .74, .66, [5, 6], 'grove'), n('b', .88, .9, 7, 'clearing', 'boss')],
    edges: [e('e', 'a', 'path', [4, 5]), e('a', 'heart', 'path', [4, 5]), e('a', 'c1', 'path', [3.6, 4.4]), e('c1', 'heart', 'path', [3.6, 4.4]), e('heart', 'c2', 'path', [3.6, 4.4]),
      e('heart', 'd', 'path', [4, 5]), e('d', 'b', 'path', [4, 5]), e('c2', 'd', 'path', 3.6, null, { opt: .5 })],
    features: [{ t: 'river', w: [2, 2.6], bridges: 1, pts: [[.62, -.05], [.66, .3], [.84, .5], [1.05, .56]], v: ['stream'] }, { t: 'lake', c: [.32, .5], rx: .05, ry: .05 }] });

  // The Vineyard: a HILLSIDE. Terraces stacked one above the next (levels 0-4) like contour lines across the slope, each a long shelf
  // of vine rows held up by dry-stone walls; steep stairs zig-zag up between them; villas and the winery cling to the slope; Vintus's
  // party on the top terrace. A second, longer stair down the far flank to the press house.
  add({ id: 'b6_vineyard', sizeScale: 1.26, thick: 1.1, name: 'Hillside vineyard', theme: 'vineyard', type: 'open', frontScale: .6,
    transform: { rot: 'none', mirror: true, squash: [.95, 1.05], jitter: .5 },
    scatter: { clumps: 0, rocks: .012, pits: 0, lows: 2 },
    nodes: [n('e', .1, .92, 4, 'rect', 'entry', { level: 0 }), n('t0', .5, .88, [5, 6], 'rect', '', { level: 0 }), n('s1', .84, .8, 2.6, 'none', '', { level: 0 }),
      n('t1', .7, .66, [5, 6], 'rect', 'chest', { level: 1 }), n('s2', .2, .62, 2.6, 'none', '', { level: 1 }), n('t2', .36, .46, [5, 6], 'rect', '', { level: 2 }),
      n('s3', .82, .42, 2.6, 'none', '', { level: 2 }), n('t3', .62, .26, [5, 6], 'rect', 'chest', { level: 3 }), n('s4', .16, .22, 2.6, 'none', '', { level: 3 }),
      n('b', .4, .08, 7, 'court', 'boss', { level: 4 })],
    edges: [e('e', 't0', 'path', 4), e('t0', 's1', 'path', 4), e('s1', 't1', 'path', 3.4, null, STAIRS(3)), e('t1', 's2', 'path', 4), e('s2', 't2', 'path', 3.4, null, STAIRS(3)),
      e('t2', 's3', 'path', 4), e('s3', 't3', 'path', 3.4, null, STAIRS(3)), e('t3', 's4', 'path', 4), e('s4', 'b', 'path', 3.6, null, STAIRS(3)), e('t2', 't3', 'path', 3, null, Object.assign({ opt: .5 }, STAIRS(3)))],
    features: [{ t: 'height', level: 1, pts: [[-.2, -.2], [1.2, -.2], [1.2, .76], [-.2, .74]], noise: .3 }, { t: 'height', level: 2, pts: [[-.2, -.2], [1.2, -.2], [1.2, .55], [-.2, .53]], noise: .3 },
      { t: 'height', level: 3, pts: [[-.2, -.2], [1.2, -.2], [1.2, .35], [-.2, .33]], noise: .3 }, { t: 'height', level: 4, pts: [[-.2, -.2], [1.2, -.2], [1.2, .15], [-.2, .14]], noise: .3 },
      { t: 'structure', id: 'vine_rows', x: .5, y: .5, count: 8, spread: .4 }, { t: 'structure', id: 'villa', x: .5, y: .5, count: 4, spread: .42, on: 'solid' }],
    level: 0 });

  // The High Gardens: terraced gardens of the gods on a cliff in the sky. Marble walks between lawns and flower beds on four levels,
  // every terrace face draped with hanging plants (theme), streams running off each terrace in WATERFALLS to the pool below, the
  // sky all round (void = drop). The Goddess of Love's rose court at the top.
  add({ id: 'b6_highgardens', sizeScale: 1.26, thick: 1.2, name: 'The High Gardens', theme: 'highgardens', type: 'open', frontScale: .6,
    variants: [{ id: 'falls', name: 'Falls', w: 2 }, { id: 'spiral', name: 'Spiral', w: 1 }],
    scatter: { clumps: 0, rocks: .008, pits: 0, lows: 1 },
    nodes: [n('e', .08, .9, 4.5, 'rect', 'entry', { level: 0 }), n('p0', .32, .78, [5.5, 6.5], 'garden', '', { level: 0 }), n('l1', .62, .7, [5, 6], 'garden', 'chest', { level: 1 }),
      n('w1', .86, .56, [4, 5], 'pool', '', { level: 1 }), n('l2', .52, .44, [5.5, 6.5], 'garden', '', { level: 2 }), n('w2', .2, .44, [4.5, 5], 'pool', 'chest', { level: 2 }),
      n('l3', .3, .2, [5, 6], 'garden', '', { level: 3 }), n('b', .7, .12, 7, 'court', 'boss', { level: 3 })],
    edges: [e('e', 'p0', 'path', 4, null, { road: 1.5 }), e('p0', 'l1', 'path', 4, null, Object.assign({ road: 1.5 }, STAIRS(3))), e('l1', 'w1', 'path', 3.6, null, { road: 1.3 }), e('l1', 'l2', 'path', 4, null, Object.assign({ road: 1.5 }, STAIRS(3))),
      e('l2', 'w2', 'path', 3.6, null, { road: 1.3 }), e('l2', 'l3', 'path', 4, null, Object.assign({ road: 1.5 }, STAIRS(3))), e('w2', 'l3', 'path', 3.4, null, Object.assign({ road: 1.2, opt: .5 }, STAIRS(3))), e('l3', 'b', 'path', 4, null, { road: 1.5 })],
    features: [{ t: 'height', level: 1, pts: [[-.2, -.2], [1.2, -.2], [1.2, .66], [.4, .7], [-.2, .62]], noise: .5 }, { t: 'height', level: 2, pts: [[-.2, -.2], [1.2, -.2], [1.2, .48], [.6, .56], [-.2, .5]], noise: .5 },
      { t: 'height', level: 3, pts: [[-.2, -.2], [1.2, -.2], [1.2, .26], [.5, .3], [-.2, .3]], noise: .5 },
      { t: 'river', w: [2, 2.6], pts: [[.72, .02], [.62, .3], [.56, .5], [.46, .72], [.4, .96]], bridges: 2, bw: 3.4 }, { t: 'river', w: [1.8, 2.2], pts: [[.1, .3], [.18, .44], [.24, .6]], v: ['falls'] },
      { t: 'structure', id: 'hedge_bed', x: .5, y: .5, count: 5, spread: .4 }, { t: 'border', side: 'w', kind: 'chasm', depth: .1 }, { t: 'border', side: 's', kind: 'chasm', depth: .08 }],
    level: 0 });

  // The Sunken City: a drowned classical city. Wade the flooded forum and streets (PATH = shallow water), climb the dry temple steps
  // and colonnades above the water (floor), the deep drowned quarters all round (pit); Mareth's sea temple at the end.
  add({ id: 'b6_sunken', sizeScale: 1.24, thick: 1.2, name: 'The Sunken City', theme: 'sunken', type: 'open', frontScale: .55, base: 'pit',
    variants: [{ id: 'forum', name: 'Forum', w: 2 }, { id: 'canals', name: 'Canals', w: 1 }],
    scatter: { clumps: 0, rocks: .015, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 4.5, 'rect', 'entry'), n('fo', .32, .26, [7, 8], 'court', '', { paint: 'path' }), n('tm1', .7, .16, [5, 6], 'vault', 'chest'), n('st', .2, .58, [5, 6], 'court', '', { paint: 'path' }),
      n('ba', .56, .52, [6, 7], 'cross', '', { paint: 'path' }), n('tm2', .3, .86, [5, 5.5], 'vault', 'chest'), n('b', .84, .84, 7.5, 'court', 'boss')],
    edges: [e('e', 'fo', 'road', 4.6, null, { road: 1.8 }), e('fo', 'tm1', 'road', 4, null, { road: 1.6 }), e('fo', 'st', 'road', 4.2, null, { road: 1.7 }), e('fo', 'ba', 'road', 4.6, null, { road: 1.8 }),
      e('tm1', 'ba', 'road', 4, null, { road: 1.6, opt: .6 }), e('st', 'tm2', 'road', 4, null, { road: 1.6 }), e('ba', 'b', 'road', 4.6, null, { road: 1.8 }), e('tm2', 'b', 'road', 4, null, { road: 1.6 })],
    features: [{ t: 'structure', id: 'colonnade', x: .5, y: .5, count: 4, spread: .35 }] });

  // The Ziggurat (reworked 2026-11-27, after the dev_peak climb; the old one was a string of halls): a stepped temple you CLIMB.
  // A jungle plaza round its foot, then four broad open terraces, each a full ring you can walk all the way round; one flight of
  // stairs per face, turning a quarter round the temple each level, so the climb spirals up to the summit shrine and the storm.
  add({ id: 'b6_ziggurat', sizeScale: .62, thick: .9, name: 'The Ziggurat', theme: 'ziggurat', type: 'open', frontScale: .7,
    transform: { rot: 'none', mirror: true, squash: [1, 1], jitter: 0 },
    scatter: { clumps: 0, rocks: .008, pits: 0, lows: 2 },
    nodes: [n('e', .93, .9, 4, 'clearing', 'entry', { level: 0 }), n('c0', .07, .93, 3, 'clearing', 'chest', { level: 0 }), n('a0', .5, .955, 3, 'clearing', '', { level: 0 }),
      n('a1', .5, .845, 2.6, 'none', '', { level: 1 }), n('b1', .16, .5, 2.6, 'none', '', { level: 1 }),
      n('b2', .24, .5, 2.6, 'none', '', { level: 2 }), n('c2', .5, .24, 2.6, 'none', 'chest', { level: 2 }),
      n('c3', .5, .32, 2.4, 'none', '', { level: 3 }), n('d3', .68, .5, 2.4, 'none', '', { level: 3 }),
      n('d4', .605, .5, 2.2, 'none', '', { level: 4 }), n('e4', .5, .605, 2.2, 'none', '', { level: 4 }),
      n('b', .5, .5, 4.5, 'shrine', 'boss', { level: 5 })],
    edges: [e('e', 'a0', 'path', 4, [[.75, .96]]), e('e', 'c0', 'path', 3.5, [[.5, .97]], { opt: .7 }), e('a0', 'a1', 'path', 3.6, null, STAIRS(3)),
      e('a1', 'b1', 'path', 3, [[.16, .84]]), e('b1', 'b2', 'path', 3.2, null, STAIRS(3)), e('b2', 'c2', 'path', 3, [[.24, .24]]), e('c2', 'c3', 'path', 3, null, STAIRS(3)),
      e('c3', 'd3', 'path', 3, [[.68, .32]]), e('d3', 'd4', 'path', 2.8, null, STAIRS(3)), e('d4', 'e4', 'path', 2.6, [[.605, .605]]), e('e4', 'b', 'path', 2.8, null, STAIRS(3))].map(x => Object.assign({ road: 0 }, x)),
    features: [{ t: 'area', fill: 'floor', pts: [[.02, .04], [.98, .04], [.98, .99], [.02, .99]], noise: 1.2 },   // the plaza round its foot
      { t: 'height', level: 1, pts: [[.12, .12], [.88, .12], [.88, .88], [.12, .88]], noise: 0 }, { t: 'height', level: 2, pts: [[.2, .2], [.8, .2], [.8, .8], [.2, .8]], noise: 0 },
      { t: 'height', level: 3, pts: [[.28, .28], [.72, .28], [.72, .72], [.28, .72]], noise: 0 }, { t: 'height', level: 4, pts: [[.36, .36], [.64, .36], [.64, .64], [.36, .64]], noise: 0 },
      { t: 'height', level: 5, pts: [[.43, .43], [.57, .43], [.57, .57], [.43, .57]], noise: 0 }, { t: 'structure', id: 'colonnade', x: .5, y: .5, count: 3, spread: .36 }],
    level: 0 });

  // The Eye of the Hurricane: the temple's top floats in the eye of the storm. A ring of black basalt islands joined by narrow
  // rune-lit causeways, the Storm Father waiting on the great central platform; nothing but cloud and lightning beyond.
  add({ id: 'b6_hurricane', sizeScale: 1.1, thick: 1.15, name: 'Eye of the Hurricane', theme: 'hurricane', type: 'open', frontScale: 1, base: 'pit',
    scatter: { clumps: 0, rocks: .01, pits: 0, lows: 0 },
    nodes: [n('e', .1, .1, 4.5, 'island', 'entry'), n('i1', .38, .14, [4, 5], 'island'), n('i2', .14, .42, [4, 5], 'island', 'chest'), n('b', .58, .58, 10, 'circle', 'boss'), n('i3', .86, .3, [4, 4.5], 'island', 'chest')],
    edges: [e('e', 'i1', 'path', 3.2, null, { road: 1 }), e('e', 'i2', 'path', 3.2, null, { road: 1 }), e('i1', 'b', 'path', 3.4, null, { road: 1 }), e('i2', 'b', 'path', 3.4, null, { road: 1 }), e('i1', 'i3', 'path', 3, null, { road: 1 }), e('i3', 'b', 'path', 3, null, { road: 1, opt: .5 })] });

  // ============================================================================================ ACT 7B — THE PRISON BREAK
  S.rune_cells = { name: 'Rune cells', rows: [
    ',,,,,,,,,,,,,',
    ',###########,',
    ',#..#..#..#.,',
    ',#.=#.=#.=#.,',
    ',##d##d##d##,',
    ',...........,',
    ',,,,,,,,,,,,,'] };
  S.wire_line = { name: 'Barbed wire', tall: false, rows: [
    ',,,,,,,,,,,,',
    ',===.=====.,',
    ',,,,,,,,,,,,'] };
  // The Ancient Rune Prison: hexagonal guard halls, rune-locked cell rows on both sides of long galleries, a braided block of cells,
  // the Rune Warden in the great octagonal lock-room at the end.
  add({ id: 'b7_runeprison', sizeScale: 1.26, thick: 1.15, name: 'Ancient Rune Prison', theme: 'runeprison', type: 'rooms', frontScale: .45,
    variants: [{ id: 'galleries', name: 'Galleries', w: 2 }, { id: 'maze', name: 'Cell maze', w: 1 }],
    scatter: { rocks: 0, pits: 1, lows: 1 },
    nodes: [n('e', .08, .1, 3, 'hall', 'entry'), n('g1', .3, .16, [5, 5.5], 'octo'), n('c1', .56, .1, [4.5, 5], 'cells', 'chest'), n('g2', .5, .4, [5.5, 6], 'octo'),
      n('c2', .2, .5, [4.5, 5], 'cells'), n('pit', .78, .34, [4, 4.5], 'crater', 'chest'), n('g3', .44, .7, [5, 5.5], 'octo'), n('b', .86, .86, 7.5, 'octo', 'boss')],
    edges: [e('e', 'g1', 'hall', 3.4), e('g1', 'c1', 'hall', 3), e('g1', 'g2', 'hall', 3.6), e('c1', 'pit', 'hall', 3), e('g2', 'pit', 'hall', 3), e('g2', 'c2', 'hall', 3), e('g2', 'g3', 'hall', 3.6),
      e('c2', 'g3', 'corridor', 3, null, { opt: .6 }), e('g3', 'b', 'hall', 3.6)],
    features: [{ t: 'structure', id: 'rune_cells', x: .5, y: .5, count: 4, spread: .4, on: 'solid' }, { t: 'modules', pts: [[.6, .55], [.97, .55], [.97, .75], [.6, .75]], set: 'cellblock', braid: .8, choke: .2, v: ['maze'] }] });

  // The Salt Flat: BIG and OPEN. A vast pale plain with a handful of salt mounds and bones; brine pools here and there; the way across
  // is wherever you want it. (One wide ellipse of floor: monster count follows the area, so it is not the whole square.)
  add({ id: 'b7_saltflat', sizeScale: 1.2, thick: 1, name: 'The Salt Flat', theme: 'saltflat', type: 'open', frontScale: .6,
    scatter: { clumps: 0, rocks: .003, pits: 0, lows: 1 },
    nodes: [n('e', .1, .12, 4, 'clearing', 'entry'), n('m', .5, .5, 4, 'clearing'), n('c1', .82, .2, 3, 'clearing', 'chest'), n('c2', .18, .8, 3, 'clearing', 'chest'), n('b', .88, .88, 7, 'clearing', 'boss')],
    edges: [e('e', 'm', 'field', 8), e('m', 'b', 'field', 8), e('m', 'c1', 'field', 6), e('m', 'c2', 'field', 6)].map(x => Object.assign({ road: 0 }, x)),
    features: [{ t: 'area', fill: 'floor', c: [.5, .5], rx: .43, ry: .4, noise: 2 }] });   // one huge open plain (zone layout.mobScale keeps the monster count sane)

  // The Ossuary: tunnels through walls of skulls opening into caverns with bone PITS in the middle; a long gallery of niches; the
  // charnel heap at the end.
  add({ id: 'b7_ossuary', sizeScale: 1.24, thick: 1.25, beads: { every: 11, r: [3.5, 4.5], shape: ['cavern', 'crater'] }, name: 'The Ossuary', theme: 'ossuary', type: 'cave', frontScale: .5,
    scatter: { clumps: 2, rocks: .03, pits: 2, lows: 3 },
    nodes: [n('e', .08, .1, 4, 'cavern', 'entry'), n('a', .3, .2, [5.5, 6.5], 'crater'), n('b1', .16, .5, [5, 6], 'cavern', 'chest'), n('m', .52, .46, [6.5, 7.5], 'crater'),
      n('c', .8, .24, [5, 6], 'cavern', 'chest'), n('d', .5, .8, [5, 6], 'crater'), n('b', .86, .86, 7, 'cavern', 'boss')],
    edges: [e('e', 'a', 'tunnel', [3.6, 4.2]), e('a', 'b1', 'tunnel', 3.6), e('a', 'm', 'tunnel', [3.6, 4.2]), e('m', 'c', 'tunnel', 3.6), e('b1', 'd', 'tunnel', 3.6), e('m', 'd', 'tunnel', [3.6, 4.2]), e('d', 'b', 'tunnel', [3.6, 4.2])],
    features: [{ t: 'lake', c: [.3, .2], rx: .028, ry: .024, noise: .8 }, { t: 'lake', c: [.52, .46], rx: .034, ry: .03, noise: .8 }, { t: 'lake', c: [.5, .8], rx: .026, ry: .024, noise: .8 }] });   // the bone pits in the middle of each crater cavern

  // The Trench: a zig-zag trench network cut a level BELOW no-man's-land. Walk the duckboards in the trenches (level 0), climb the
  // ladders (ramps) up into the cratered open (level 1) to cross between lines under fire, drop back in. Barbed wire everywhere.
  add({ id: 'b7_trench', sizeScale: 1.26, thick: 1, name: 'The Trench', theme: 'trench', type: 'open', frontScale: .6, level: 1,
    transform: { rot: '90', mirror: true, squash: [.95, 1.05], jitter: .5 },
    scatter: { clumps: 2, rocks: .012, pits: 3, lows: 3 },
    nodes: [n('e', .08, .1, 3.5, 'rect', 'entry', { level: 0 }), n('t1', .3, .1, 2.4, 'none', '', { level: 0 }), n('t2', .2, .3, 2.4, 'none', '', { level: 0 }), n('t3', .42, .3, 2.4, 'none', '', { level: 0 }),
      n('nm1', .6, .2, [5, 6], 'crater', 'chest', { level: 1 }), n('t4', .8, .4, 2.4, 'none', '', { level: 0 }), n('t5', .6, .52, 2.4, 'none', '', { level: 0 }), n('nm2', .3, .6, [5.5, 6.5], 'crater', '', { level: 1 }),
      n('t6', .44, .8, 2.4, 'none', '', { level: 0 }), n('t7', .7, .78, 2.4, 'none', '', { level: 0 }), n('bk', .16, .86, [4, 4.5], 'rect', 'chest', { level: 0 }), n('b', .9, .9, 6.5, 'crater', 'boss', { level: 1 })],
    edges: [e('e', 't1', 'corridor', 3, null, { road: 1 }), e('t1', 't3', 'corridor', 3, null, { road: 1 }), e('e', 't2', 'corridor', 3, null, { road: 1 }), e('t2', 't3', 'corridor', 3, null, { road: 1 }),
      e('t3', 'nm1', 'path', 3.4, null, { ramp: 'ramp', rampLen: 2, road: 0 }), e('nm1', 't4', 'path', 3.4, null, { ramp: 'ramp', rampLen: 2, road: 0 }), e('t3', 't5', 'corridor', 3, null, { road: 1 }), e('t5', 't4', 'corridor', 3, null, { road: 1 }),
      e('t5', 'nm2', 'path', 3.4, null, { ramp: 'ramp', rampLen: 2, road: 0 }), e('nm2', 't6', 'path', 3.4, null, { ramp: 'ramp', rampLen: 2, road: 0 }), e('t5', 't7', 'corridor', 3, null, { road: 1 }), e('t6', 't7', 'corridor', 3, null, { road: 1 }),
      e('t6', 'bk', 'corridor', 3, null, { road: 1 }), e('t7', 'b', 'path', 3.4, null, { ramp: 'ramp', rampLen: 2, road: 0 })],
    features: [{ t: 'height', level: 1, pts: [[-.2, -.2], [1.2, -.2], [1.2, 1.2], [-.2, 1.2]], noise: 0 }, { t: 'area', fill: 'floor', c: [.6, .2], rx: .12, ry: .1 }, { t: 'area', fill: 'floor', c: [.3, .6], rx: .14, ry: .12 },
      { t: 'structure', id: 'wire_line', x: .45, y: .45, count: 6, spread: .4 }] });

  // The Planetarium: a domed observatory adrift in space. Brass walks and constellation floors on platforms over the open starry sky,
  // three PLANETS on display (landmarks on nodes 'pl1' 'pl2' 'pl3'), orreries, telescopes; the computer room at the end.
  add({ id: 'b7_planetarium', sizeScale: 1.28, thick: 1.2, name: 'The Planetarium', theme: 'planetarium', type: 'rooms', frontScale: .4, base: 'pit',
    scatter: { rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 3.5, 'circle', 'entry'), n('pl1', .3, .22, [8, 8.5], 'circle'), n('a', .56, .12, [4, 4.5], 'circle', 'chest'), n('pl2', .66, .44, [8.5, 9], 'circle'),
      n('c', .22, .52, [4, 4.5], 'circle', 'chest'), n('pl3', .36, .8, [7.5, 8], 'circle'), n('b', .86, .86, 6.5, 'circle', 'boss')],
    edges: [e('e', 'pl1', 'path', 3.6, null, { road: 1.4 }), e('pl1', 'a', 'path', 3.2, null, { road: 1.2 }), e('a', 'pl2', 'path', 3.4, null, { road: 1.3 }), e('pl1', 'c', 'path', 3.2, null, { road: 1.2 }),
      e('pl2', 'pl3', 'path', 3.4, null, { road: 1.3 }), e('c', 'pl3', 'path', 3.2, null, { road: 1.2, opt: .6 }), e('pl3', 'b', 'path', 3.6, null, { road: 1.4 }), e('pl2', 'b', 'path', 3.2, null, { road: 1.2, opt: .5 })] });

  // Microsoft Word: several big DOCUMENTS (rectangular pages) laid side by side on the teal desktop, joined by narrow scroll bars;
  // the Living Cursor waits on the last page.
  add({ id: 'b7_msword', sizeScale: 1.24, thick: 1, name: 'Microsoft Word', theme: 'msword', type: 'rooms', frontScale: .35, base: 'pit',
    transform: { rot: '180', mirror: true, squash: [1, 1], jitter: 0 },
    scatter: { rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .08, .12, 3.5, 'rect', 'entry'), n('d1', .3, .2, [7.5, 8], 'rect'), n('d2', .72, .2, [7, 7.5], 'rect', 'chest'), n('d3', .3, .62, [7, 7.5], 'rect', 'chest'),
      n('d4', .72, .6, [7.5, 8], 'rect'), n('b', .5, .9, 6.5, 'rect', 'boss')],
    edges: [e('e', 'd1', 'hall', 3), e('d1', 'd2', 'hall', 3, null, { road: 0 }), e('d1', 'd3', 'hall', 3, null, { road: 0 }), e('d2', 'd4', 'hall', 3, null, { road: 0 }), e('d3', 'd4', 'hall', 3, null, { road: 0, opt: .6 }),
      e('d3', 'b', 'hall', 3, null, { road: 0 }), e('d4', 'b', 'hall', 3, null, { road: 0 })] });

  // The Shadow Realm: a wide open plain of black glass floating in nothing, ringed and studded with crystal spires; you are attacked
  // from every side at once. The Jailer waits at the heart.
  add({ id: 'b7_shadowrealm', sizeScale: 1.1, thick: 1, name: 'The Shadow Realm', theme: 'shadowrealm', type: 'open', frontScale: .8, base: 'pit',
    scatter: { clumps: 3, rocks: .02, pits: 0, lows: 0 },
    nodes: [n('e', .1, .1, 4, 'island', 'entry'), n('a', .34, .3, [7, 8], 'island'), n('b', .62, .62, 12, 'circle', 'boss'), n('c1', .8, .22, [4, 5], 'island', 'chest'), n('c2', .2, .78, [4, 5], 'island', 'chest')],
    edges: [e('e', 'a', 'field', 9), e('a', 'b', 'field', 11), e('a', 'c1', 'field', 7), e('a', 'c2', 'field', 7), e('c1', 'b', 'field', 6, null, { opt: .6 })].map(x => Object.assign({ road: 0 }, x)) });

  // ============================================================================================ ACT 8B — THE WEDDING
  S.shelves = { name: 'Bookshelves', rows: [
    ',,,,,,,,,,,,',
    ',##########,',
    ',..........,',
    ',##########,',
    ',,,,,,,,,,,,'] };
  S.reading = { name: 'Reading tables', tall: false, rows: [
    ',,,,,,,,,',
    ',==.==.==,',
    ',........,',
    ',==.==.==,',
    ',,,,,,,,,'] };
  // Monument Square: a great PLUS-shaped plaza: four colonnaded arms meeting at the centre where HIS statue stands (landmark
  // 'vamp_statue' on node 'sq'); a red carpet runs down the processional arm; hedge gardens fill the corners.
  add({ id: 'b8_monument', sizeScale: 1.24, thick: 1.05, name: 'Monument Square', theme: 'monument', type: 'open', frontScale: .55,
    transform: { rot: '90', mirror: true, squash: [1, 1], jitter: 0 },
    scatter: { clumps: 0, rocks: .004, pits: 0, lows: 1 },
    nodes: [n('e', .5, .94, 4, 'rect', 'entry'), n('s', .5, .74, [5, 5.5], 'rect'), n('sq', .5, .5, [10, 11], 'circle'), n('w', .2, .5, [5.5, 6], 'rect', 'chest'), n('ea', .8, .5, [5.5, 6], 'rect', 'chest'),
      n('nn', .5, .26, [5, 5.5], 'rect'), n('b', .5, .07, 6.5, 'rect', 'boss')],
    edges: [e('e', 's', 'hall', 6, null, { road: 1.6 }), e('s', 'sq', 'hall', 7, null, { road: 1.6 }), e('sq', 'w', 'hall', 7, null, { road: 0 }), e('sq', 'ea', 'hall', 7, null, { road: 0 }),
      e('sq', 'nn', 'hall', 7, null, { road: 1.6 }), e('nn', 'b', 'hall', 6, null, { road: 1.6 }), e('w', 'nn', 'path', 3.4, [[.24, .28]], { road: 0 }), e('ea', 's', 'path', 3.4, [[.76, .72]], { road: 0 })] });

  // The Winter Siege: a snowy hill crowned by the fortress. Three palisade lines cross the slope, each one a terrace higher, each with
  // its gate at the opposite end from the last: fight up the switchbacks under the crossbows, through the last gate to the keep.
  add({ id: 'b8_wintersiege', sizeScale: .74, thick: 1, name: 'The Winter Siege', theme: 'wintersiege', type: 'open', frontScale: .7,
    transform: { rot: '90', mirror: true, squash: [.92, 1.08], jitter: 1 },
    scatter: { clumps: 0, rocks: .012, pits: 1, lows: 4 },
    nodes: [n('e', .1, .08, 4, 'clearing', 'entry'), n('a', .5, .12, [5, 6], 'ruin'), n('g1', .86, .25, 3, 'none', '', { level: 0 }), n('b2', .5, .38, [5, 6], 'court', 'chest'), n('g2', .14, .5, 3, 'none', '', { level: 1 }),
      n('c', .5, .64, [5, 6], 'ruin'), n('g3', .86, .75, 3, 'none', '', { level: 2 }), n('b', .5, .9, 7.5, 'court', 'boss')],
    edges: [e('e', 'a', 'path', 4), e('a', 'g1', 'path', 4), e('g1', 'b2', 'path', 4), e('b2', 'g2', 'path', 4), e('g2', 'c', 'path', 4), e('c', 'g3', 'path', 4), e('g3', 'b', 'path', 4)],
    features: [{ t: 'area', fill: 'floor', noise: 2, pts: [[.03, .02], [.97, .02], [.97, .98], [.03, .98]] },
      { t: 'wall', pts: [[-.05, .25], [.74, .25]], w: 1.6 }, { t: 'wall', pts: [[.26, .5], [1.05, .5]], w: 1.6 }, { t: 'wall', pts: [[-.05, .75], [.74, .75]], w: 1.6 },
      { t: 'structure', id: 'round_tower', x: .3, y: .25, count: 2, spread: .25, rot: 0 }, { t: 'structure', id: 'barricade', x: .5, y: .4, count: 3, spread: .35 },
      { t: 'height', level: 1, pts: [[-.2, .25], [1.2, .25], [1.2, 1.2], [-.2, 1.2]], noise: 0 }, { t: 'height', level: 2, pts: [[-.2, .5], [1.2, .5], [1.2, 1.2], [-.2, 1.2]], noise: 0 },
      { t: 'height', level: 3, pts: [[-.2, .75], [1.2, .75], [1.2, 1.2], [-.2, 1.2]], noise: 0 }] });

  // The Armada: the wedding fleet moored in the sky. Each airship is a long deck (with a raised quarterdeck), gangplanks bridge ship to
  // ship over the clouds; the flagship at the end docks against his tower.
  add({ id: 'b8_armada', sizeScale: 1.24, thick: 1.1, name: 'The Armada', theme: 'armada', type: 'path', frontScale: .7, base: 'pit',
    scatter: { clumps: 0, rocks: 0, pits: 0, lows: 2 },
    nodes: [n('e', .08, .1, 4, 'ship', 'entry'), n('s1', .3, .18, [5.5, 6], 'ship', '', { post: true }), n('s1q', .4, .1, 3, 'rect', 'chest', { level: 1 }), n('s2', .66, .2, [5, 5.5], 'ship', '', { post: true }),
      n('s3', .3, .52, [6, 6.5], 'ship', '', { post: true }), n('s4', .7, .56, [5, 5.5], 'ship', 'chest', { post: true }), n('s5', .42, .84, [5.5, 6], 'ship', '', { post: true }), n('b', .86, .88, 7, 'ship', 'boss')],
    edges: [e('e', 's1', 'plank', 3), e('s1', 's1q', 'corridor', 3, null, STAIRS(2)), e('s1', 's2', 'plank', 3), e('s1', 's3', 'plank', 3), e('s2', 's4', 'plank', 3), e('s3', 's4', 'plank', 2.8, null, { opt: .6 }),
      e('s3', 's5', 'plank', 3), e('s5', 'b', 'plank', 3), e('s4', 'b', 'plank', 3, null, { opt: .5 })] });

  // The Balcony: high up the face of his tower. A chain of stone balconies clings to the wall, joined by iron catwalks across the
  // gaps and by stairs up to the next storey; the city is a long way down.
  add({ id: 'b8_balcony', sizeScale: 1.22, thick: 1.25, name: 'The Balcony', theme: 'balcony', type: 'path', frontScale: .7, base: 'pit',
    transform: { rot: 'none', mirror: true, squash: [.95, 1.05], jitter: .4 },
    scatter: { clumps: 0, rocks: .006, pits: 0, lows: 1 },
    nodes: [n('e', .08, .9, 3.5, 'rect', 'entry', { level: 0, backdrop: 3 }), n('b1', .22, .62, [4, 4.5], 'rect', '', { level: 0, backdrop: 3 }), n('b2', .42, .7, [4, 4.5], 'rect', 'chest', { level: 0, backdrop: 3 }),
      n('b3', .52, .48, [4, 4.5], 'rect', '', { level: 1, backdrop: 3 }), n('b4', .74, .56, [4, 4.5], 'rect', '', { level: 1, backdrop: 3 }), n('b5', .3, .34, [4, 4.5], 'rect', 'chest', { level: 1, backdrop: 3 }),
      n('b6', .62, .26, [4, 4.5], 'rect', '', { level: 2, backdrop: 3 }), n('b', .86, .22, 6, 'rect', 'boss', { level: 2, backdrop: 3 })],
    edges: [e('e', 'b1', 'plank', 3), e('b1', 'b2', 'plank', 3), e('b2', 'b3', 'corridor', 3, null, STAIRS(3)), e('b3', 'b4', 'plank', 3), e('b3', 'b5', 'plank', 3), e('b4', 'b6', 'corridor', 3, null, STAIRS(3)),
      e('b5', 'b6', 'corridor', 3, null, Object.assign({ opt: .5 }, STAIRS(3))), e('b6', 'b', 'plank', 3)],
    features: [{ t: 'area', fill: 'wall', pts: [[-.1, -.1], [1.1, -.1], [1.1, .12], [.6, .16], [.2, .2], [-.1, .25]], noise: 0 }] });

  // The Library: two storeys of books. Reading halls of shelving rows on the ground floor, a long gallery up a stair (level 1) that
  // runs above them with a balustrade, the archive of his plans at the far end, back down to the doors of the ballroom.
  add({ id: 'b8_library', sizeScale: 1.26, thick: 1.15, name: 'The Library', theme: 'library', type: 'rooms', frontScale: .4,
    scatter: { rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 3, 'hall', 'entry', { level: 0 }), n('h1', .3, .2, [6, 6.5], 'racks', '', { level: 0 }), n('h2', .24, .52, [5.5, 6], 'racks', 'chest', { level: 0 }),
      n('gal', .6, .3, [5, 5.5], 'vault', '', { level: 1 }), n('arc', .82, .14, [4.5, 5], 'racks', 'chest', { level: 1 }), n('rd', .56, .64, [6, 6.5], 'court', '', { level: 0 }), n('b', .86, .86, 6.5, 'hall', 'boss', { level: 0 })],
    edges: [e('e', 'h1', 'hall', 3.6, null, { road: 1.2 }), e('h1', 'h2', 'hall', 3.4, null, { road: 1.2 }), e('h1', 'gal', 'hall', 3.4, null, Object.assign({ road: 1.2 }, STAIRS(3))), e('gal', 'arc', 'hall', 3, null, { road: 1 }),
      e('gal', 'rd', 'hall', 3.4, null, Object.assign({ road: 1.2 }, STAIRS(3))), e('h2', 'rd', 'hall', 3.4, null, { road: 1.2 }), e('rd', 'b', 'hall', 3.6, null, { road: 1.2 })],
    features: [{ t: 'structure', id: 'shelves', x: .3, y: .3, count: 4, spread: .2 }, { t: 'structure', id: 'reading', x: .56, y: .64, count: 2, spread: .06 }] });

  // The Ballroom: the reception. Through the hall of mirrors into the great ballroom (dancers everywhere), the banquet room beside it,
  // a winter-garden conservatory, and the grand stair to the oratory.
  add({ id: 'b8_ballroom', sizeScale: 1.22, thick: 1.15, name: 'The Ballroom', theme: 'ballroom', type: 'rooms', frontScale: .35,
    scatter: { rocks: 0, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 3, 'hall', 'entry'), n('mir', .3, .14, [4.5, 5], 'vault'), n('ball', .5, .46, [10, 11], 'court'), n('ban', .16, .6, [5, 5.5], 'banquet', 'chest'),
      n('con', .84, .26, [4.5, 5], 'garden', 'chest'), n('b', .86, .86, 6.5, 'hall', 'boss')],
    edges: [e('e', 'mir', 'hall', 3.4, null, { road: 0 }), e('mir', 'ball', 'hall', 4, null, { road: 0 }), e('ball', 'ban', 'hall', 3.4, null, { road: 0 }), e('ball', 'con', 'hall', 3.4, null, { road: 0 }), e('ball', 'b', 'hall', 4, null, { road: 0 })] });

  // The Oratory: the ceremony. The narthex, the long nave of pews down the crimson aisle, side chapels full of candles, and the
  // altar under the rose window where the vampire lord and his bride stand.
  add({ id: 'b8_oratory', sizeScale: 1.2, thick: 1.1, name: 'The Oratory', theme: 'oratory', type: 'rooms', frontScale: .35,
    transform: { rot: '180', mirror: true, squash: [1, 1], jitter: 0 },
    scatter: { rocks: 0, pits: 0, lows: 0 },
    nodes: [n('e', .1, .9, 3, 'hall', 'entry'), n('nar', .24, .76, [4, 4.5], 'cross'), n('nave', .48, .52, [7, 7.5], 'pews'), n('ch1', .26, .4, [3.5, 4], 'shrine', 'chest'), n('ch2', .7, .7, [3.5, 4], 'shrine', 'chest'),
      n('b', .76, .2, 11, 'court', 'boss')],
    edges: [e('e', 'nar', 'hall', 3.4, null, { road: 1.4 }), e('nar', 'nave', 'hall', 4, null, { road: 1.6 }), e('nave', 'ch1', 'corridor', 3, null, { road: 0 }), e('nave', 'ch2', 'corridor', 3, null, { road: 0 }), e('nave', 'b', 'hall', 4.4, null, { road: 1.8 })] });

  // ============================================================================================ MAP-ONLY: THE GALLERY (signature endgame map)
  // a real art gallery: a lobby, a run of white exhibition rooms opening into each other (with benches + plinths), a sculpture court
  // under the skylights, the big hall at the end
  add({ id: 'gallery_halls', sizeScale: 1.2, thick: 1.15, name: 'The Gallery', theme: 'gallery', type: 'rooms', frontScale: .35,
    scatter: { rocks: .01, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 3.5, 'rect', 'entry'), n('r1', .28, .14, [5, 5.5], 'rect'), n('r2', .52, .2, [5, 5.5], 'rect', 'chest'), n('r3', .24, .44, [5, 5.5], 'rect'),
      n('ct', .52, .5, [6.5, 7], 'shrine'), n('r4', .8, .36, [5, 5.5], 'rect'), n('r5', .36, .78, [5, 5.5], 'rect', 'chest'), n('b', .82, .82, 9, 'rect', 'boss')],
    edges: [e('e', 'r1', 'hall', 3.4), e('r1', 'r2', 'hall', 3.4), e('r1', 'r3', 'hall', 3.4), e('r2', 'ct', 'hall', 3.6), e('r3', 'ct', 'hall', 3.6), e('r2', 'r4', 'hall', 3.4),
      e('ct', 'r5', 'hall', 3.4), e('r4', 'b', 'hall', 3.6), e('r5', 'b', 'hall', 3.6)].map(x => Object.assign({ road: 0 }, x)) });

  // ============================================================================================ MAP-ONLY: THE ESPORTS ARENA
  // a tournament venue on finals night. Ticket plaza -> the merch concourse -> the food court; the team practice booths (rows of PCs)
  // and the green room down the west side; the casters' booth and the players' tunnel down the east. Both ways open into THE BOWL:
  // the stage (landmark 'esports_stage', anchored against the top wall of node 'b': two opposing team desks, the giant screen wall,
  // the trophy), a lit RUNWAY (bleachers runway) down the middle from the stage to the centre of the floor, banks of seating both sides. Fixed orientation (rot none)
  // so the stage always faces the camera and the runway always runs down-screen.
  add({ id: 'esports_arena', sizeScale: 1.24, thick: 1.15, name: 'The Esports Arena', theme: 'esports', type: 'rooms', frontScale: .3,
    transform: { rot: 'none', mirror: false, squash: [.96, 1.04], jitter: .5 },
    scatter: { rocks: 0, pits: 0, lows: 0 },
    nodes: [n('e', .1, .1, 3.5, 'rect', 'entry'), n('con', .34, .12, [5, 5.5], 'stalls'), n('food', .64, .1, [4.5, 5], 'tables', 'chest', { gap: 3 }),
      n('pr', .14, .38, [5.5, 6], 'booths', '', { axis: 'y', bw: 3, bd: 3 }), n('cb', .88, .3, [4, 4.5], 'rect', 'chest'), n('tun', .88, .56, 2.4, 'none'),
      n('gr', .14, .7, [4, 4.5], 'rect', 'chest'),
      n('b', .54, .68, [11, 11.5], 'bleachers', 'boss', { axis: 'y', rows: 3, runway: 2, runTo: .2 })],
    edges: [e('e', 'con', 'hall', 4), e('con', 'food', 'hall', 3.6), e('con', 'pr', 'hall', 3.4), e('food', 'cb', 'hall', 3.4), e('cb', 'tun', 'corridor', 3),
      e('tun', 'b', 'hall', 3.6), e('pr', 'gr', 'corridor', 3), e('gr', 'b', 'hall', 4)].map(x => Object.assign({ road: 0 }, x)),
    });

  // ============================================================================================ MAP-ONLY: THE MAHJONG PARLOUR
  // an all-night automatic-table mahjong cafe. The reception off the street, the main floor packed with autotables, the free-play
  // room, the VIP wing of small private playing rooms, the grand hall around the golden championship table (landmark
  // 'mj_grandtable' on node 'grand'), the snack bar + tile shop, the high-rollers' rooms, and the back room where a YAKUMAN waits.
  add({ id: 'mahjong_parlor', sizeScale: 1.22, thick: 1.1, name: 'The Mahjong Parlour', theme: 'mahjong', type: 'rooms', frontScale: .3,
    scatter: { rocks: 0, pits: 0, lows: 0 },
    nodes: [n('e', .08, .1, 3.5, 'rect', 'entry'), n('h1', .3, .2, [6.5, 7], 'tables', '', { gap: 3 }), n('h2', .68, .14, [5.5, 6], 'tables', 'chest', { gap: 3 }),
      n('vip', .2, .54, [7, 7.5], 'booths', '', { bw: 3, bd: 3 }), n('grand', .54, .46, [7, 7.5], 'tables', '', { gap: 4 }),
      n('bar', .86, .42, [4, 4.5], 'stalls', 'chest'), n('hr', .46, .82, [5, 5.5], 'booths', 'chest', { bw: 4, bd: 3 }), n('b', .84, .84, 9, 'rect', 'boss')],
    edges: [e('e', 'h1', 'hall', 3.6), e('h1', 'h2', 'hall', 3.4), e('h1', 'vip', 'hall', 3.4), e('h1', 'grand', 'hall', 3.6), e('h2', 'bar', 'hall', 3),
      e('grand', 'bar', 'hall', 3, null, { opt: .6 }), e('grand', 'hr', 'hall', 3.4), e('vip', 'hr', 'corridor', 3), e('hr', 'b', 'hall', 3.6), e('bar', 'b', 'hall', 3.4, null, { opt: .5 })] });

  // ============================================================================================ MAP-ONLY: THE CARPET EMPORIUM
  // an oriental rug house. Every floor is laid with carpets (no two alike: medallions, guls, kilims, prayer rugs, florals) and every
  // wall and display rail is hung with them. The showroom, the hanging-rug aisles, the weaving hall around the great loom (landmark
  // 'carpet_loom' on node 'loom'), the stockroom of rolled piles, the antique aisles, the tea room, the grand salon at the back.
  add({ id: 'carpet_bazaar', sizeScale: 1.22, thick: 1.1, name: 'The Carpet Emporium', theme: 'carpets', type: 'rooms', frontScale: .3,
    scatter: { rocks: 0, pits: 0, lows: 0 },
    nodes: [n('e', .08, .1, 3.5, 'rect', 'entry', { paint: 'path' }), n('s1', .32, .16, [6.5, 7], 'rect', '', { paint: 'path' }), n('a1', .64, .16, [6, 6.5], 'aisles', '', { gap: 3 }),
      n('loom', .5, .46, [6, 6.5], 'rect', '', { paint: 'path' }), n('st', .16, .5, [5, 5.5], 'racks', 'chest'), n('a2', .26, .82, [5.5, 6], 'aisles', '', { gap: 3 }),
      n('tea', .86, .44, [4, 4.5], 'stalls', 'chest', { paint: 'path' }), n('b', .84, .84, 9, 'rect', 'boss', { paint: 'path' })],
    edges: [e('e', 's1', 'hall', 3.6), e('s1', 'a1', 'hall', 3.4), e('s1', 'st', 'hall', 3.4), e('s1', 'loom', 'hall', 3.6), e('a1', 'tea', 'hall', 3),
      e('loom', 'tea', 'hall', 3, null, { opt: .6 }), e('st', 'a2', 'hall', 3.2), e('loom', 'a2', 'hall', 3.4), e('a2', 'b', 'hall', 3.6), e('loom', 'b', 'hall', 3.6, null, { opt: .5 })].map(x => Object.assign({ road: 1.2 }, x)) });
})();
