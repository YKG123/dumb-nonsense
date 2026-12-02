'use strict';
// Lanternwitch — MAP-ONLY signature templates, batch 4 (js/data/maps.js SIGNATURES; themes js/art/themes_sig_{g,h}.js, props
// js/art/sprites_signature4.js, live fx js/zonefx2.js + js/zonefx_vapor.js, the keyboard js/art/setpieces_signature4.js).
// Same format + rules as the other templates (legend in js/terrain.js). New here: { t:'rail' } tracks (trains), see js/terrain.js.
(function () {
  const M = LW.MAPDEFS = LW.MAPDEFS || {}, S = LW.STRUCTS = LW.STRUCTS || {};
  const n = (id, x, y, r, shape, role, o) => Object.assign({ id, x, y, r, shape: shape || null, role: role || '' }, o || {});
  const e = (a, b, kind, w, pts, o) => Object.assign({ a, b, kind, w }, pts ? { pts } : {}, o || {});
  const TF = { rot: '90', mirror: true, squash: [.92, 1.1], jitter: 1 };
  const STAIRS = (len, at) => Object.assign({ ramp: 'stairs', rampLen: len || 2 }, at !== undefined ? { rampAt: at } : {});
  const add = def => { M[def.id] = Object.assign({ transform: TF, sig: true }, def); };
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // ============================================================================================ STRUCTURES
  S.ss_monolith = { name: 'Monoliths', tall: true, rows: [
    ',,,,,,,',
    ',o,,,o,',
    ',,,#,,,',
    ',o,,,o,',
    ',,,,,,,'] };
  S.mp_screens = { name: 'Mirror screens', tall: true, rows: [
    ',,,,,,,,,,,',
    ',###,,,###,',
    ',,,,,,,,,,,',
    ',,,,#o#,,,,',
    ',,,,,,,,,,,',
    ',###,,,###,',
    ',,,,,,,,,,,'] };
  S.mp_gallery = { name: 'Mirror gallery', tall: true, rows: [
    ',,,,,,,,,',
    ',#,#,#,#,',
    ',,,,,,,,,',
    ',,,,,,,,,',
    ',#,#,#,#,',
    ',,,,,,,,,'] };
  S.vw_block = { name: 'City block', tall: true, rows: [
    ',,,,,,',
    ',###,,',
    ',####,',
    ',,##,,',
    ',,,,,,'] };
  S.vw_colonnade = { name: 'Colonnade', tall: false, rows: [
    ',,,,,,,,,',
    ',o,o,o,o,',
    ',,,,,,,,,',
    ',o,o,o,o,',
    ',,,,,,,,,'] };
  S.cn_trunks = { name: 'Great trunks', tall: true, rows: [
    ',,,,,,,',
    ',o,,,,,',
    ',,,,o,,',
    ',,o,,,,',
    ',,,,,o,',
    ',,,,,,,'] };
  S.cn_thicket = { name: 'Thicket', tall: true, rows: [
    ',,,,,,',
    ',,##,,',
    ',####,',
    ',###,,',
    ',,,,,,'] };
  S.fs_spires = { name: 'Spires', tall: true, rows: [
    ',,,,,,',
    ',o,,o,',
    ',,,,,,',
    ',,o,,,',
    ',,,,,,'] };
  S.rs_cargo = { name: 'Cargo stack', tall: true, rows: [
    ',,,,,,,',
    ',##,,=,',
    ',##,,,,',
    ',,,,##,',
    ',=,,##,',
    ',,,,,,,'] };
  S.rs_masts = { name: 'Masts', tall: true, rows: [
    ',,,,,,,',
    ',o,,,o,',
    ',,,=,,,',
    ',,,,,,,'] };
  S.cc_pillars = { name: 'Column row', tall: true, rows: [
    ',,,,,,,,,,,',
    ',o,,o,,o,,o',
    ',,,,,,,,,,,'] };
  S.cc_benches = { name: 'Benches', tall: false, rows: [
    ',,,,,,,,',
    ',==,,==,',
    ',,,,,,,,'] };

  // ============================================================================================ 1. THE GRAND CONCOURSE
  // A huge subway station. You come in on the mezzanine (up top), go DOWN stairs to the north platform. Two tracks run across the
  // station east-west in their trenches with the island platform between them; a third line crosses both at the east end. To get
  // anywhere you cross the tracks: down the stairs into the trench, over the rails, up the other side - and the trains come through
  // (warned: the chevrons light, the signals go red, the horn). The boss waits UP on the far concourse beyond the south platform.
  const R1 = .355, R2 = .645, R3 = .885, P1 = [.06, R3], NP = [.205, R1], IP = [R1, R2], SP = [R2, .795];   // platforms run right up to the rails (the rails carve their trench out of them)
  add({ id: 'grand_concourse', sizeScale: 1.15, thick: 1.1, name: 'The Grand Concourse', theme: 'concourse', type: 'rooms', frontScale: .45,
    transform: { rot: '90', mirror: true, squash: [.95, 1.05], jitter: 0 },
    scatter: { rocks: 0, pits: 0, lows: 0 },
    nodes: [n('e', .14, .09, 4.5, 'hall', 'entry', { level: 2 }), n('m', .5, .09, [6, 6.5], 'hall', '', { level: 2 }), n('c1', .78, .09, [4, 4.5], 'hall', 'chest', { level: 2 }),
      n('np', .44, .26, [4.5, 5], 'hall', '', { level: 1 }), n('i1', .24, .5, [6, 6.5], 'hall', '', { level: 1 }), n('i2', .64, .5, [6, 6.5], 'hall', 'chest', { level: 1 }),
      n('sp', .44, .74, [4.5, 5], 'hall', '', { level: 1 }), n('ex', .955, .5, [3.2, 3.5], 'hall', 'chest', { level: 1 }), n('b', .42, .91, 8, 'hall', 'boss', { level: 2 })],
    edges: [e('e', 'm', 'hall', 5), e('m', 'c1', 'hall', 4), e('m', 'np', 'hall', 5, null, STAIRS(3, .45)), e('np', 'i1', 'hall', 4), e('np', 'i2', 'hall', 4),
      e('i1', 'i2', 'hall', 5), e('i1', 'sp', 'hall', 4), e('i2', 'sp', 'hall', 4), e('i2', 'ex', 'hall', 3.6), e('sp', 'b', 'hall', 5, null, STAIRS(3, .55))],
    features: [
      // the station box: platforms + mezzanine + far concourse carved as floor, then walls between the tracks' ends
      { t: 'area', fill: 'floor', pts: rect(.03, .02, .84, .16) }, { t: 'height', level: 2, pts: rect(0, 0, .845, .175), noise: 0 },
      { t: 'area', fill: 'floor', pts: rect(P1[0], NP[0], P1[1], NP[1]) }, { t: 'height', level: 1, pts: rect(P1[0], NP[0] - .03, P1[1], NP[1]), noise: 0 },
      { t: 'area', fill: 'floor', pts: rect(P1[0], IP[0], P1[1], IP[1]) }, { t: 'height', level: 1, pts: rect(P1[0], IP[0], P1[1], IP[1]), noise: 0 },
      { t: 'area', fill: 'floor', pts: rect(P1[0], SP[0], P1[1], SP[1]) }, { t: 'height', level: 1, pts: rect(P1[0], SP[0], P1[1], SP[1] + .03), noise: 0 },
      { t: 'area', fill: 'floor', pts: rect(.12, .83, .76, .98) }, { t: 'height', level: 2, pts: rect(0, .825, .845, 1), noise: 0 },
      { t: 'area', fill: 'floor', pts: rect(R3, .42, .99, .58) }, { t: 'height', level: 1, pts: rect(R3, .4, 1, .6), noise: 0 },
      // the tracks
      { t: 'rail', pts: [[0, R1], [1, R1]], w: 2.6, level: 0 }, { t: 'rail', pts: [[0, R2], [1, R2]], w: 2.6, level: 0 }, { t: 'rail', pts: [[R3, .19], [R3, .81]], w: 2.6, level: 0 },
      // stairs down into the trenches and up the other side, at each crossing
      { t: 'ramp', pts: [[.24, NP[1] - .035], [.24, R1 - .012]], w: 3, style: 'stairs', from: 1, to: 0 }, { t: 'ramp', pts: [[.24, IP[0] + .035], [.24, R1 + .012]], w: 3, style: 'stairs', from: 1, to: 0 },
      { t: 'ramp', pts: [[.64, NP[1] - .035], [.64, R1 - .012]], w: 3, style: 'stairs', from: 1, to: 0 }, { t: 'ramp', pts: [[.64, IP[0] + .035], [.64, R1 + .012]], w: 3, style: 'stairs', from: 1, to: 0 },
      { t: 'ramp', pts: [[.24, IP[1] - .035], [.24, R2 - .012]], w: 3, style: 'stairs', from: 1, to: 0 }, { t: 'ramp', pts: [[.24, SP[0] + .035], [.24, R2 + .012]], w: 3, style: 'stairs', from: 1, to: 0 },
      { t: 'ramp', pts: [[.64, IP[1] - .035], [.64, R2 - .012]], w: 3, style: 'stairs', from: 1, to: 0 }, { t: 'ramp', pts: [[.64, SP[0] + .035], [.64, R2 + .012]], w: 3, style: 'stairs', from: 1, to: 0 },
      { t: 'ramp', pts: [[P1[1] - .035, .5], [R3 - .014, .5]], w: 3, style: 'stairs', from: 1, to: 0 }, { t: 'ramp', pts: [[.955, .47], [R3 + .014, .47]], w: 3, style: 'stairs', from: 1, to: 0 },
      { t: 'structure', id: 'cc_pillars', x: .44, y: .5, rot: 0 }, { t: 'structure', id: 'cc_benches', x: .3, y: .26, opt: .7 }, { t: 'structure', id: 'cc_benches', x: .58, y: .74, opt: .7 },
      { t: 'structure', id: 'cc_pillars', x: .5, y: .9, rot: 0, opt: .6 }] });

  // ============================================================================================ 2. SUBSPACE
  // Islands of dark slate in a black nothing, joined by narrow walks. The eyes are in the dark around everything. Halfway, the long
  // walk west -> east is crossed by the ghost train's line: it comes out of a tear in the dark, over the walk, into another tear.
  add({ id: 'subspace_drift', sizeScale: 1.1, thick: 1, name: 'Subspace', theme: 'subspace', type: 'open', base: 'pit', frontScale: .5,
    scatter: { clumps: 0, rocks: .012, pits: 0, lows: 1 },
    nodes: [n('e', .1, .12, 5, 'octo', 'entry'), n('a', .34, .16, [6, 6.5], 'island'), n('c1', .66, .1, [4, 4.5], 'octo', 'chest'), n('w', .16, .5, [6.5, 7], 'octo'),
      n('m', .72, .48, [7, 7.5], 'island'), n('c2', .12, .86, [4, 4.5], 'octo', 'chest'), n('s', .44, .8, [6, 6.5], 'island'), n('b', .84, .86, 9, 'octo', 'boss')],
    edges: [e('e', 'a', 'plank', 3), e('a', 'c1', 'plank', 2.6), e('e', 'w', 'plank', 3), e('w', 'm', 'plank', 3.2, [[.44, .5]]), e('a', 'm', 'plank', 2.8, null, { opt: .5 }),
      e('w', 'c2', 'plank', 2.6), e('w', 's', 'plank', 3), e('s', 'b', 'plank', 3), e('m', 'b', 'plank', 3.2)],
    features: [{ t: 'rail', pts: [[.44, .43], [.44, .57]], carve: false, w: 2 }, { t: 'structure', id: 'ss_monolith', x: .72, y: .48, opt: .7 }, { t: 'structure', id: 'ss_monolith', x: .84, y: .86, opt: .5 }] });

  // ============================================================================================ 3. THE TIME RIFT
  // Floating framed platforms in the black, joined by star-panel walks (the path cells: the stars scroll). Only what is near you shows.
  add({ id: 'time_rift', sizeScale: 1, thick: 1, name: 'The Time Rift', theme: 'timerift', type: 'open', base: 'pit', frontScale: .3,
    scatter: { clumps: 0, rocks: .008, pits: 0, lows: 0 },
    nodes: [n('e', .1, .1, 4.5, 'rect', 'entry'), n('a', .38, .12, [5, 5.5], 'circle'), n('p1', .7, .18, [4, 4.5], 'rect', 'chest', { paint: 'path' }), n('w', .18, .44, [5, 5.5], 'rect', '', { paint: 'path' }),
      n('m', .5, .48, [6.5, 7], 'circle'), n('c2', .86, .48, [3.5, 4], 'rect', 'chest'), n('s', .22, .82, [5, 5.5], 'circle'), n('t', .56, .84, [4.5, 5], 'rect', '', { paint: 'path' }), n('b', .86, .86, 8, 'circle', 'boss')],
    edges: [e('e', 'a', 'plank', 2.6), e('a', 'p1', 'plank', 2.4), e('e', 'w', 'plank', 2.6), e('a', 'm', 'plank', 2.6), e('w', 'm', 'plank', 2.4, null, { opt: .6 }), e('m', 'c2', 'plank', 2.2),
      e('w', 's', 'plank', 2.6), e('s', 't', 'plank', 2.6), e('m', 't', 'plank', 2.6), e('t', 'b', 'plank', 2.8), e('c2', 'b', 'plank', 2.4, null, { opt: .5 })],
    features: [] });

  // ============================================================================================ 5. THE PALACE OF MIRRORS
  // Galleries walled in glass, courts with mirror screens standing in them, a mirror pool in the great hall, the boss in the hall of
  // a thousand reflections at the end.
  add({ id: 'mirror_palace', sizeScale: 1.15, thick: 1.1, name: 'The Palace of Mirrors', theme: 'mirrors', type: 'rooms', frontScale: .55,
    scatter: { rocks: .01, pits: 0, lows: 1 },
    nodes: [n('e', .1, .1, 4.5, 'rect', 'entry'), n('g1', .36, .12, [6, 6.5], 'hall'), n('c1', .68, .1, [4.5, 5], 'rect', 'chest'), n('h', .24, .46, [8, 8.5], 'court'),
      n('g2', .62, .42, [6.5, 7], 'cross'), n('c2', .1, .84, [4.5, 5], 'rect', 'chest'), n('g3', .42, .8, [6, 6.5], 'hall'), n('b', .82, .82, 9, 'court', 'boss')],
    edges: [e('e', 'g1', 'hall', 4), e('g1', 'c1', 'hall', 3.4), e('g1', 'h', 'hall', 4.2), e('e', 'h', 'hall', 3.6, null, { opt: .5 }), e('h', 'g2', 'hall', 4), e('c1', 'g2', 'hall', 3.4, null, { opt: .6 }),
      e('h', 'c2', 'hall', 3.4), e('h', 'g3', 'hall', 4), e('g2', 'g3', 'hall', 3.6, null, { opt: .5 }), e('g2', 'b', 'hall', 4.2), e('g3', 'b', 'hall', 4.2)].map(x => Object.assign({ road: 1.2 }, x)),
    features: [{ t: 'lake', c: [.24, .46], rx: .045, ry: .04, noise: .3 }, { t: 'structure', id: 'mp_screens', x: .62, y: .42 }, { t: 'structure', id: 'mp_gallery', x: .36, y: .12, rot: 0 },
      { t: 'structure', id: 'mp_gallery', x: .42, y: .8, rot: 0 }, { t: 'structure', id: 'mp_screens', x: .82, y: .82, opt: .6 }] });

  // ============================================================================================ 6. RGB
  // Lattice platforms in a nebula strung together by fibre bundles; in the middle, the keyboard, big enough to walk across.
  add({ id: 'rgb_lattice', sizeScale: 1.1, thick: 1, name: 'RGB', theme: 'rgb', type: 'open', base: 'pit', frontScale: .6,
    scatter: { clumps: 0, rocks: .01, pits: 0, lows: 1 },
    nodes: [n('e', .1, .12, 4.5, 'rect', 'entry'), n('a', .4, .14, [5.5, 6], 'island'), n('c1', .74, .12, [4, 4.5], 'rect', 'chest'), n('w', .14, .5, [5.5, 6], 'island'),
      n('kb', .5, .5, 11, 'rect'), n('c2', .88, .5, [4, 4.5], 'island', 'chest'), n('s', .3, .86, [5.5, 6], 'island'), n('b', .82, .84, 8.5, 'rect', 'boss')],
    edges: [e('e', 'a', 'plank', 3), e('a', 'c1', 'plank', 2.6), e('e', 'w', 'plank', 3), e('a', 'kb', 'plank', 3.2), e('w', 'kb', 'plank', 3.2), e('kb', 'c2', 'plank', 2.8),
      e('kb', 's', 'plank', 3, null, { opt: .6 }), e('w', 's', 'plank', 3), e('s', 'b', 'plank', 3.2), e('kb', 'b', 'plank', 3.2)],
    features: [] });

  // ============================================================================================ 7. VAPORWAVE
  // Neon-grid plazas over a synth abyss; checker walkways; city blocks with checker caps; colonnades of ionic columns.
  add({ id: 'vapor_plaza', sizeScale: 1.1, thick: 1.05, name: 'Vaporwave', theme: 'vaporwave', type: 'open', base: 'pit', frontScale: .5,
    scatter: { clumps: 0, rocks: .012, pits: 0, lows: 2 },
    nodes: [n('e', .1, .12, 5, 'rect', 'entry'), n('a', .38, .14, [6.5, 7], 'court'), n('c1', .72, .1, [4.5, 5], 'octo', 'chest'), n('w', .16, .5, [6.5, 7], 'octo'),
      n('m', .56, .48, [8, 8.5], 'court'), n('c2', .9, .5, [4, 4.5], 'rect', 'chest'), n('s', .32, .84, [6, 6.5], 'rect'), n('b', .82, .84, 9, 'octo', 'boss')],
    edges: [e('e', 'a', 'plank', 3.2), e('a', 'c1', 'plank', 2.8), e('e', 'w', 'plank', 3.2), e('a', 'm', 'plank', 3.4), e('w', 'm', 'plank', 3, null, { opt: .6 }), e('m', 'c2', 'plank', 2.8),
      e('w', 's', 'plank', 3.2), e('s', 'b', 'plank', 3.4), e('m', 'b', 'plank', 3.4)],
    features: [{ t: 'structure', id: 'vw_colonnade', x: .56, y: .48 }, { t: 'structure', id: 'vw_block', x: .38, y: .14, opt: .7 }, { t: 'structure', id: 'vw_block', x: .16, y: .5, opt: .7 },
      { t: 'structure', id: 'vw_colonnade', x: .82, y: .84, opt: .6 }] });

  // ============================================================================================ 8. THE SUNSET CANOPY
  // Decks and huts high in the trees, rope bridges between; banks of foliage and great trunks. Sunset and undergrowth fall where
  // the theme's biome noise puts them, so every visit splits differently.
  add({ id: 'sunset_canopy', sizeScale: 1.15, thick: 1.05, name: 'The Sunset Canopy', theme: 'canopy', type: 'open', base: 'pit', frontScale: .55,
    scatter: { clumps: 2, rocks: .012, pits: 0, lows: 1 },
    nodes: [n('e', .1, .12, 5, 'island', 'entry'), n('a', .38, .16, [6.5, 7], 'island'), n('c1', .72, .1, [4.5, 5], 'island', 'chest'), n('w', .16, .5, [6.5, 7], 'island'),
      n('m', .56, .5, [8, 8.5], 'island'), n('c2', .9, .46, [4, 4.5], 'island', 'chest'), n('s', .3, .84, [6, 6.5], 'island'), n('b', .82, .84, 9, 'island', 'boss')],
    edges: [e('e', 'a', 'plank', 3), e('a', 'c1', 'plank', 2.6), e('e', 'w', 'plank', 3), e('a', 'm', 'plank', 3), e('w', 'm', 'plank', 3, null, { opt: .6 }), e('m', 'c2', 'plank', 2.6),
      e('w', 's', 'plank', 3), e('s', 'b', 'plank', 3.2), e('m', 'b', 'plank', 3.2)],
    features: [{ t: 'structure', id: 'cn_trunks', x: .56, y: .5 }, { t: 'structure', id: 'cn_thicket', x: .38, y: .16, opt: .7 }, { t: 'structure', id: 'cn_thicket', x: .16, y: .5, opt: .7 },
      { t: 'structure', id: 'cn_trunks', x: .82, y: .84, opt: .6 }, { t: 'area', fill: 'wall', c: [.6, .2], rx: .06, ry: .05, noise: 1.2 }, { t: 'area', fill: 'wall', c: [.12, .72], rx: .05, ry: .05, noise: 1.2 }] });

  // ============================================================================================ 9. THE FOGSPIRES
  // Tower tops in the cloud, a long way down. Narrow walks spire to spire; the spires themselves stand up out of the fog around you.
  add({ id: 'fog_spires', sizeScale: 1.1, thick: 1, name: 'The Fogspires', theme: 'fogspire', type: 'open', base: 'pit', frontScale: .55,
    scatter: { clumps: 0, rocks: .016, pits: 0, lows: 1 },
    nodes: [n('e', .1, .12, 4.5, 'rect', 'entry'), n('a', .34, .1, [5, 5.5], 'rect'), n('c1', .62, .08, [3.5, 4], 'rect', 'chest'), n('w', .14, .42, [5, 5.5], 'rect'),
      n('m', .46, .4, [6, 6.5], 'rect'), n('r', .78, .32, [4.5, 5], 'rect'), n('c2', .1, .8, [3.5, 4], 'rect', 'chest'), n('s', .4, .74, [5, 5.5], 'rect'), n('t', .66, .62, [4.5, 5], 'rect'),
      n('b', .86, .86, 8, 'rect', 'boss')],
    edges: [e('e', 'a', 'plank', 2.4), e('a', 'c1', 'plank', 2.2), e('e', 'w', 'plank', 2.4), e('a', 'm', 'plank', 2.4), e('w', 'm', 'plank', 2.2, null, { opt: .6 }), e('m', 'r', 'plank', 2.2),
      e('c1', 'r', 'plank', 2.2, null, { opt: .5 }), e('w', 'c2', 'plank', 2.2), e('w', 's', 'plank', 2.4), e('m', 't', 'plank', 2.4), e('s', 't', 'plank', 2.2), e('t', 'b', 'plank', 2.6), e('r', 'b', 'plank', 2.4, null, { opt: .5 })],
    features: [{ t: 'structure', id: 'fs_spires', x: .46, y: .4, opt: .8 }, { t: 'structure', id: 'fs_spires', x: .86, y: .86, opt: .6 }, { t: 'area', fill: 'wall', c: [.62, .3], rx: .03, ry: .03, noise: .6 },
      { t: 'area', fill: 'wall', c: [.26, .62], rx: .03, ry: .025, noise: .6 }, { t: 'area', fill: 'wall', c: [.82, .56], rx: .025, ry: .03, noise: .6 }] });

  // ============================================================================================ 10. THE REDSTEEL FLEET
  // Riveted decks hanging from the sky on chains: ships' hulls joined by grated catwalks, cargo stacked on them, the flagship last.
  add({ id: 'redsteel_fleet', sizeScale: 1.15, thick: 1, name: 'The Redsteel Fleet', theme: 'redsteel', type: 'open', base: 'pit', frontScale: .55,
    scatter: { clumps: 0, rocks: .008, pits: 0, lows: 1 },
    nodes: [n('e', .1, .12, 5, 'ship', 'entry'), n('a', .4, .14, [6.5, 7], 'ship'), n('c1', .74, .1, [4.5, 5], 'ship', 'chest'), n('w', .14, .5, [6.5, 7], 'ship'),
      n('m', .54, .48, [8, 8.5], 'ship'), n('c2', .9, .5, [4, 4.5], 'rect', 'chest'), n('s', .32, .84, [6.5, 7], 'ship'), n('b', .82, .84, 9.5, 'ship', 'boss')],
    edges: [e('e', 'a', 'plank', 2.8), e('a', 'c1', 'plank', 2.4), e('e', 'w', 'plank', 2.8), e('a', 'm', 'plank', 2.8), e('w', 'm', 'plank', 2.6, null, { opt: .6 }), e('m', 'c2', 'plank', 2.4),
      e('w', 's', 'plank', 2.8), e('s', 'b', 'plank', 3), e('m', 'b', 'plank', 3)],
    features: [{ t: 'structure', id: 'rs_cargo', x: .54, y: .48 }, { t: 'structure', id: 'rs_masts', x: .4, y: .14, opt: .7 }, { t: 'structure', id: 'rs_cargo', x: .82, y: .84, opt: .7 },
      { t: 'structure', id: 'rs_masts', x: .14, y: .5, opt: .6 }] });

  // ============================================================================================ THE RICE PADDIES
  // A VERTICAL DESCENT (2026-12-02): five terraces of flooded paddies stepping DOWN THE SCREEN. The terraces are bands of x+y (the
  // screen's vertical in iso), entry on the top terrace (level 4), the boss on the valley floor by the pond (level 0); each band's
  // front edge is a dry-stone terrace wall (lh 1.5: tall enough to read), stone stairs cut down it where the paths cross.
  add({ id: 'rice_paddies', sizeScale: 1.1, thick: 1.1, name: 'The Rice Paddies', theme: 'paddy', type: 'open', frontScale: .45, lh: 1.5,
    transform: { rot: 'none', mirror: true, squash: [.96, 1.04], jitter: .5 },
    scatter: { clumps: 1, rocks: .01, pits: 0, lows: 1 },
    nodes: [n('e', .07, .08, 4.5, 'clearing', 'entry', { level: 4 }), n('a1', .27, .07, [5.5, 6], 'rect', '', { level: 4 }), n('c1', .07, .28, [4, 4.5], 'clearing', 'chest', { level: 4 }),
      n('b1', .44, .16, [6, 6.5], 'rect', '', { level: 3 }), n('b2', .18, .42, [6, 6.5], 'rect', '', { level: 3 }),
      n('c2', .76, .1, [4.5, 5], 'clearing', 'chest', { level: 2 }), n('m1', .47, .48, [7, 7.5], 'rect', '', { level: 2 }), n('m2', .12, .82, [4.5, 5], 'clearing', 'chest', { level: 2 }),
      n('d1', .76, .54, [6, 6.5], 'rect', '', { level: 1 }), n('d2', .52, .78, [6, 6.5], 'rect', '', { level: 1 }),
      n('b', .84, .84, 8.5, 'clearing', 'boss', { level: 0 })],
    edges: [e('e', 'a1', 'path', 3.8), e('e', 'c1', 'path', 3.4), e('a1', 'b1', 'path', 3.8, null, STAIRS(3)), e('c1', 'b2', 'path', 3.6, null, STAIRS(3)), e('b1', 'b2', 'path', 3.8, null, { opt: .7 }),
      e('b1', 'c2', 'path', 3.4, null, STAIRS(3)), e('b1', 'm1', 'path', 4, null, STAIRS(3)), e('b2', 'm1', 'path', 4, null, STAIRS(3)), e('b2', 'm2', 'path', 3.4, null, STAIRS(3)),
      e('m1', 'd1', 'path', 4, null, STAIRS(3)), e('m1', 'd2', 'path', 4, null, STAIRS(3)), e('d1', 'd2', 'path', 3.6, null, { opt: .6 }),
      e('d1', 'b', 'path', 4.2, null, STAIRS(3)), e('d2', 'b', 'path', 4.2, null, STAIRS(3))],
    features: [
      { t: 'area', fill: 'floor', pts: [[0.05, 0.05], [0.355, 0.05], [0.05, 0.355]], noise: .3 },
      { t: 'height', pts: [[0, 0], [0.42, 0], [0, 0.42]], level: 4 },
      { t: 'area', fill: 'floor', pts: [[0.385, 0.05], [0.715, 0.05], [0.05, 0.715], [0.05, 0.385]], noise: .3 },
      { t: 'height', pts: [[0.42, 0], [0.78, 0], [0, 0.78], [0, 0.42]], level: 3 },
      { t: 'area', fill: 'floor', pts: [[0.745, 0.05], [0.95, 0.05], [0.95, 0.175], [0.175, 0.95], [0.05, 0.95], [0.05, 0.745]], noise: .3 },
      { t: 'height', pts: [[0.78, 0], [1, 0], [1, 0.14], [0.14, 1], [0, 1], [0, 0.78]], level: 2 },
      { t: 'area', fill: 'floor', pts: [[0.95, 0.205], [0.95, 0.535], [0.535, 0.95], [0.205, 0.95]], noise: .3 },
      { t: 'height', pts: [[1, 0.14], [1, 0.5], [0.5, 1], [0.14, 1]], level: 1 },
      { t: 'area', fill: 'floor', pts: [[0.95, 0.565], [0.95, 0.95], [0.565, 0.95]], noise: .3 },
      { t: 'lake', c: [.62, .96], rx: .07, ry: .03, noise: .5 }, { t: 'area', fill: 'wall', c: [.62, .3], rx: .05, ry: .04, noise: 1, opt: .6 }, { t: 'area', fill: 'wall', c: [.3, .64], rx: .05, ry: .04, noise: 1, opt: .6 }] });

  // ============================================================================================ THE SALT WORKS
  // A salt factory. The intake hall, the evaporation pans (a sunk pool of brine), the machine hall of presses, the packing warehouse
  // (racks of sacks); stairs up to the raised steel deck (level 1) with the conveyor hall and the crusher hall where the boss waits.
  // Halls carry a conveyor down the middle (road -> belt); pipe runs and boilers stand in the bigger rooms.
  add({ id: 'salt_works', sizeScale: 1.15, thick: 1.1, name: 'The Salt Works', theme: 'saltworks', type: 'rooms', frontScale: .45,
    scatter: { rocks: .012, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4.5, 'rect', 'entry', { level: 0 }), n('ev', .36, .16, [7, 7.5], 'pool', '', { level: 0 }), n('c1', .72, .1, [4.5, 5], 'stalls', 'chest', { level: 0 }),
      n('mh', .18, .5, [7, 7.5], 'machines', '', { level: 0 }), n('cv', .56, .46, [7, 7.5], 'rect', '', { level: 1 }), n('c2', .88, .42, [4.5, 5], 'rect', 'chest', { level: 1 }),
      n('pk', .3, .84, [6, 6.5], 'racks', '', { level: 0 }), n('b', .8, .8, 9, 'court', 'boss', { level: 1 })],
    edges: [e('e', 'ev', 'hall', 4, null, { road: 1.4 }), e('ev', 'c1', 'hall', 3.6), e('ev', 'mh', 'hall', 4, null, { road: 1.4 }), e('ev', 'cv', 'hall', 4, null, Object.assign({ road: 1.4 }, STAIRS(3))),
      e('c1', 'c2', 'hall', 3.6, null, Object.assign({ opt: .5 }, STAIRS(3))), e('mh', 'cv', 'hall', 3.8, null, Object.assign({ opt: .6 }, STAIRS(3))), e('mh', 'pk', 'hall', 4, null, { road: 1.4 }),
      e('cv', 'c2', 'hall', 3.6), e('cv', 'b', 'hall', 4.2, null, { road: 1.4 }), e('pk', 'b', 'hall', 4, null, Object.assign({ road: 1.4 }, STAIRS(3)))],
    features: [{ t: 'structure', id: 'bs_pipes', x: .56, y: .46 }, { t: 'structure', id: 'bs_boiler', x: .18, y: .5, opt: .6 }, { t: 'structure', id: 'bs_pipes', x: .8, y: .8, opt: .6 },
      { t: 'lake', c: [.36, .16], rx: .04, ry: .03, noise: .3, opt: .6 }] });
})();
