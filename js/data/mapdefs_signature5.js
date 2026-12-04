'use strict';
// Lanternwitch — MAP-ONLY signature templates, batch 5 (js/data/maps.js SIGNATURES; themes js/art/themes_sig_i.js, props
// js/art/sprites_signature5.js, live fx js/zonefx3.js). Same format + rules as the other templates (legend in js/terrain.js).
// The two VERTICAL maps (the Feral Tower, the Cascades) are bands of x+y = the screen's vertical, so they keep rot 'none' (mirror
// swaps x and y, which keeps the bands): level 0 at the bottom of the screen, the top terrace up at the top.
(function () {
  const M = LW.MAPDEFS = LW.MAPDEFS || {};
  const n = (id, x, y, r, shape, role, o) => Object.assign({ id, x, y, r, shape: shape || null, role: role || '' }, o || {});
  const e = (a, b, kind, w, pts, o) => Object.assign({ a, b, kind, w }, pts ? { pts } : {}, o || {});
  const TF = { rot: '90', mirror: true, squash: [.92, 1.1], jitter: 1 };
  const UP = { rot: 'none', mirror: true, squash: [.96, 1.04], jitter: .5 };
  const STAIRS = (len, at) => Object.assign({ ramp: 'stairs', rampLen: len || 2 }, at !== undefined ? { rampAt: at } : {});
  const add = def => { M[def.id] = Object.assign({ transform: TF, sig: true }, def); };
  // terraces stepping down the screen: levels[i] for x+y below s[i + 1] (painted lowest first, each a triangle over the last)
  const terr = (levels, s) => levels.map((L, i) => ({ t: 'height', level: L, pts: i === levels.length - 1 ? [[-.2, -.2], [1.2, -.2], [1.2, 1.2], [-.2, 1.2]] : [[-.2, -.2], [s[i + 1] + .2, -.2], [-.2, s[i + 1] + .2]] })).reverse();

  // ============================================================================================ 1. THE FERAL TOWER
  // Up a sand-choked tower: four storeys stepping up the screen (level 0 at the foot, the boss on the top floor). Brick halls run
  // between the rooms with stairs cut up each storey; quicksand pools sit at the front lip of the upper floors so they spill down
  // the face in sandfalls; sand heaps scattered (rocks).
  add({ id: 'feral_tower', sizeScale: 1.1, thick: 1.1, name: 'The Feral Tower', theme: 'feral', type: 'rooms', frontScale: .4, lh: 1.25, transform: UP,
    scatter: { rocks: .014, pits: 0, lows: 1 },
    nodes: [n('e', .86, .88, 4.5, 'rect', 'entry', { level: 0 }), n('a', .56, .9, [5.5, 6], 'court', '', { level: 0 }), n('c1', .92, .56, [4, 4.5], 'rect', 'chest', { level: 0 }),
      n('b1', .62, .58, [6, 6.5], 'hall', '', { level: 1 }), n('b2', .3, .84, [5, 5.5], 'rect', '', { level: 1 }), n('b3', .86, .3, [5, 5.5], 'rect', '', { level: 1 }),
      n('d1', .34, .5, [6, 6.5], 'court', '', { level: 2 }), n('d2', .6, .22, [5, 5.5], 'rect', '', { level: 2 }), n('c2', .1, .7, [4, 4.5], 'rect', 'chest', { level: 2 }),
      n('t1', .3, .14, [5, 5.5], 'rect', '', { level: 3 }), n('b', .12, .3, 8, 'court', 'boss', { level: 3 })],
    edges: [e('e', 'a', 'hall', 3.6), e('e', 'c1', 'hall', 3.4), e('a', 'b1', 'hall', 3.6, null, STAIRS(2)), e('a', 'b2', 'hall', 3.6, null, STAIRS(2)), e('c1', 'b3', 'hall', 3.4, null, STAIRS(2)),
      e('b1', 'b3', 'hall', 3.4, null, { opt: .7 }), e('b1', 'd1', 'hall', 3.8, null, STAIRS(2)), e('b2', 'd1', 'hall', 3.6, null, STAIRS(2)), e('b3', 'd2', 'hall', 3.6, null, STAIRS(2)),
      e('b2', 'c2', 'hall', 3.4, null, STAIRS(2)), e('d1', 'd2', 'hall', 3.4, null, { opt: .6 }), e('d1', 'b', 'hall', 4, null, STAIRS(2)), e('d2', 't1', 'hall', 3.6, null, STAIRS(2)), e('t1', 'b', 'hall', 4)],
    features: terr([3, 2, 1, 0], [0, .62, 1.06, 1.42, 2]).concat([
      { t: 'lake', c: [.42, .19], rx: .05, ry: .035, noise: .4 }, { t: 'lake', c: [.2, .41], rx: .04, ry: .04, noise: .4 },   // quicksand at the lips: sandfalls
      { t: 'lake', c: [.5, .54], rx: .05, ry: .04, noise: .4, opt: .8 }, { t: 'lake', c: [.75, .3], rx: .04, ry: .035, noise: .4, opt: .8 },
      { t: 'lake', c: [.75, .66], rx: .045, ry: .035, noise: .4 }, { t: 'lake', c: [.42, .78], rx: .04, ry: .04, noise: .4, opt: .7 }]) });

  // ============================================================================================ 2. THE GEOSPHERE
  // A scribble of hallways: many small junction rooms and long halls looping over and across each other (manhattan legs, so they
  // meet at right angles), a control room, two flooded wards (orange pools), the command centre at the end.
  add({ id: 'geosphere_halls', sizeScale: 1.15, thick: 1.15, name: 'The Geosphere', theme: 'geosphere', type: 'rooms', frontScale: .45,
    scatter: { rocks: .006, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4, 'rect', 'entry'), n('j1', .32, .08, 2.6, 'none'), n('j2', .58, .12, 2.6, 'none'), n('c1', .86, .08, [4, 4.5], 'rect', 'chest'),
      n('j3', .18, .3, 2.6, 'none'), n('w1', .44, .3, [5.5, 6], 'rect'), n('j4', .72, .3, 2.6, 'none'), n('j5', .92, .34, 2.6, 'none'),
      n('j6', .08, .56, 2.6, 'none'), n('cr', .3, .54, [6.5, 7], 'court'), n('j7', .56, .5, 2.6, 'none'), n('w2', .8, .56, [5, 5.5], 'rect'),
      n('c2', .1, .86, [4, 4.5], 'rect', 'chest'), n('j8', .34, .78, 2.6, 'none'), n('j9', .56, .72, 2.6, 'none'), n('j10', .58, .92, 2.6, 'none'), n('b', .84, .84, 8.5, 'court', 'boss')],
    edges: [e('e', 'j1', 'hall', 3), e('j1', 'j2', 'hall', 3), e('j2', 'c1', 'hall', 3), e('e', 'j3', 'hall', 3), e('j1', 'w1', 'hall', 3), e('j2', 'j4', 'hall', 3), e('c1', 'j5', 'hall', 3),
      e('j3', 'w1', 'hall', 3), e('w1', 'j4', 'hall', 3), e('j4', 'j5', 'hall', 3), e('j3', 'j6', 'hall', 3), e('j3', 'cr', 'hall', 3), e('w1', 'j7', 'hall', 3), e('j4', 'w2', 'hall', 3),
      e('j5', 'w2', 'hall', 3), e('j6', 'cr', 'hall', 3), e('cr', 'j7', 'hall', 3.4), e('j7', 'w2', 'hall', 3), e('j6', 'c2', 'hall', 3), e('cr', 'j8', 'hall', 3), e('j7', 'j9', 'hall', 3),
      e('c2', 'j8', 'hall', 3), e('j8', 'j9', 'hall', 3), e('j8', 'j10', 'hall', 3), e('j9', 'b', 'hall', 3.4), e('j10', 'b', 'hall', 3.4), e('w2', 'b', 'hall', 3.4),
      // the scribble: long halls cutting across the whole complex, bent and looping (square-brushed, so their walls step)
      e('e', 'j7', 'corridor', 3, [[.3, .2], [.36, .42]], { opt: .85 }), e('j1', 'j6', 'corridor', 3, [[.18, .18], [.24, .44]], { opt: .8 }), e('j2', 'j9', 'corridor', 3, [[.66, .3], [.48, .62]], { opt: .85 }),
      e('c1', 'j7', 'corridor', 3, [[.8, .2], [.62, .4]], { opt: .7 }), e('j3', 'j9', 'corridor', 3, [[.3, .4], [.44, .66]], { opt: .8 }), e('j5', 'j10', 'corridor', 3, [[.96, .6], [.7, .8]], { opt: .7 }),
      e('j6', 'j10', 'corridor', 3, [[.2, .68], [.44, .94]], { opt: .7 }), e('j4', 'j4', 'corridor', 3, [[.84, .2], [.9, .44], [.64, .4]], { opt: .6 }), e('cr', 'cr', 'corridor', 3, [[.14, .62], [.2, .76], [.4, .66]], { opt: .6 })],
    features: [{ t: 'lake', c: [.44, .3], rx: .035, ry: .025, noise: .2 }, { t: 'lake', c: [.8, .56], rx: .03, ry: .03, noise: .2, opt: .8 }, { t: 'lake', c: [.3, .54], rx: .025, ry: .02, noise: .2, opt: .5 }] });

  // ============================================================================================ 3. THE SWARMSPIRE
  // Floating brick ruins in the murk, joined by the branches of the bug stalk (winding plank-paths of crawling bodies); the stalk's
  // crown in the middle where the branches meet; the boss on the biggest slab.
  add({ id: 'swarm_spire', sizeScale: 1.1, thick: 1, name: 'The Swarmspire', theme: 'infestation', type: 'open', base: 'pit', frontScale: .55,
    scatter: { clumps: 0, rocks: .012, pits: 0, lows: 1 },
    nodes: [n('e', .1, .1, 4.5, 'rect', 'entry'), n('a', .4, .1, [5, 5.5], 'rect'), n('c1', .76, .1, [3.5, 4], 'rect', 'chest'), n('w', .12, .42, [5, 5.5], 'rect'),
      n('m', .46, .44, [6, 6.5], 'circle', '', { paint: 'path' }), n('r', .8, .36, [5, 5.5], 'rect'), n('c2', .1, .82, [3.5, 4], 'rect', 'chest'), n('s', .38, .78, [5, 5.5], 'rect'),
      n('t', .64, .64, [4, 4.5], 'rect'), n('b', .84, .86, 8.5, 'rect', 'boss')],
    edges: [e('e', 'a', 'plank', 2.8, null, { bend: .3 }), e('a', 'c1', 'plank', 2.4, null, { bend: -.3 }), e('e', 'w', 'plank', 2.8, null, { bend: -.3 }), e('a', 'm', 'plank', 3, null, { bend: .25 }),
      e('w', 'm', 'plank', 3, null, { bend: .3 }), e('m', 'r', 'plank', 3, null, { bend: -.25 }), e('c1', 'r', 'plank', 2.4, null, { bend: .35, opt: .6 }), e('w', 'c2', 'plank', 2.4, null, { bend: .3 }),
      e('m', 's', 'plank', 3, null, { bend: -.3 }), e('m', 't', 'plank', 3, null, { bend: .3 }), e('c2', 's', 'plank', 2.6, null, { bend: -.3 }), e('s', 'b', 'plank', 3, null, { bend: .25 }),
      e('t', 'b', 'plank', 3, null, { bend: -.3 }), e('r', 'b', 'plank', 2.6, null, { bend: .35, opt: .5 })],
    features: [{ t: 'area', fill: 'wall', c: [.62, .24], rx: .03, ry: .025, noise: .6 }, { t: 'area', fill: 'wall', c: [.26, .62], rx: .03, ry: .03, noise: .6 },
      { t: 'area', fill: 'wall', c: [.9, .6], rx: .025, ry: .03, noise: .6, opt: .7 }, { t: 'area', fill: 'wall', c: [.24, .26], rx: .02, ry: .02, noise: .6, opt: .7 }] });

  // ============================================================================================ 4. QUARANTINE
  // A big house eaten by mould. Wings of rooms off stone corridors (halls with a path strip), rot holes through some floors down to
  // the joists (pits), the sealed ward at the end.
  add({ id: 'quarantine_house', sizeScale: 1.15, thick: 1.1, name: 'Quarantine', theme: 'quarantine', type: 'rooms', frontScale: .45,
    scatter: { rocks: .012, pits: 0, lows: 3 },
    nodes: [n('e', .1, .1, 4.5, 'rect', 'entry'), n('fy', .4, .12, [6, 6.5], 'hall'), n('c1', .76, .1, [4.5, 5], 'rect', 'chest'), n('lb', .16, .44, [6, 6.5], 'rect'),
      n('gh', .5, .44, [7, 7.5], 'court'), n('wd', .84, .4, [5.5, 6], 'rect'), n('c2', .12, .84, [4.5, 5], 'rect', 'chest'), n('dn', .42, .8, [6, 6.5], 'hall'), n('b', .82, .82, 8.5, 'court', 'boss')],
    edges: [e('e', 'fy', 'hall', 3.4, null, { road: 1 }), e('fy', 'c1', 'hall', 3.2), e('e', 'lb', 'hall', 3.4, null, { road: 1 }), e('fy', 'gh', 'hall', 3.6, null, { road: 1 }), e('lb', 'gh', 'hall', 3.4, null, { road: 1, opt: .7 }),
      e('c1', 'wd', 'hall', 3.2), e('gh', 'wd', 'hall', 3.4, null, { road: 1 }), e('lb', 'c2', 'hall', 3.2), e('gh', 'dn', 'hall', 3.6, null, { road: 1 }), e('c2', 'dn', 'hall', 3.2, null, { opt: .7 }),
      e('dn', 'b', 'hall', 3.6, null, { road: 1 }), e('wd', 'b', 'hall', 3.6, null, { road: 1 })],
    features: [{ t: 'area', fill: 'pit', c: [.5, .44], rx: .045, ry: .03, noise: 1.2 }, { t: 'area', fill: 'pit', c: [.4, .12], rx: .03, ry: .025, noise: 1.2, opt: .7 },
      { t: 'area', fill: 'pit', c: [.42, .8], rx: .035, ry: .025, noise: 1.2, opt: .7 }, { t: 'area', fill: 'pit', c: [.16, .44], rx: .025, ry: .03, noise: 1.2, opt: .6 },
      { t: 'area', fill: 'pit', c: [.84, .4], rx: .025, ry: .025, noise: 1.2, opt: .5 }] });

  // ============================================================================================ 5. THE CASCADES
  // A STEEP gorge: six terraces stepping DOWN the screen, from the entry ledge at the top to the plunge pool at the foot. Three
  // streams run straight down the screen (x - y constant) through every terrace, so each ledge is a row of tall waterfalls; the ways
  // down are steep stone stairs (1 tile per level); bridges where the paths cross the streams.
  const riv = (d, w) => ({ t: 'river', w, bridges: 1, bw: 3, pts: [-.15, .5, 1, 1.5, 2.15].map(q => [(q + d) / 2, (q - d) / 2]) });   // straight down the screen (x - y = d)
  add({ id: 'cascades_gorge', sizeScale: 1.2, thick: 1.1, name: 'The Cascades', theme: 'cascades', type: 'open', frontScale: .5, lh: 1.45, transform: UP,
    scatter: { clumps: 2, rocks: .016, pits: 0, lows: 1 },
    nodes: [n('e', .08, .1, 4.5, 'clearing', 'entry', { level: 5 }), n('a', .38, .12, [4.5, 5], 'clearing', '', { level: 4 }), n('c1', .1, .42, [4, 4.5], 'clearing', 'chest', { level: 4 }),
      n('m1', .62, .25, [5, 5.5], 'clearing', '', { level: 3 }), n('m2', .25, .62, [5, 5.5], 'clearing', '', { level: 3 }),
      n('n1', .84, .36, [5, 5.5], 'clearing', '', { level: 2 }), n('n2', .45, .75, [5, 5.5], 'clearing', '', { level: 2 }), n('c2', .14, .96, [4, 4.5], 'clearing', 'chest', { level: 2 }),
      n('p1', .92, .62, [4.5, 5], 'clearing', '', { level: 1 }), n('p2', .62, .92, [4.5, 5], 'clearing', '', { level: 1 }), n('b', .84, .84, 8, 'clearing', 'boss', { level: 0 })],
    edges: [e('e', 'a', 'path', 3.6, null, STAIRS(1)), e('e', 'c1', 'path', 3.4, null, STAIRS(1)), e('a', 'm1', 'path', 3.6, null, STAIRS(1)), e('a', 'm2', 'path', 3.6, null, STAIRS(1)),
      e('c1', 'm2', 'path', 3.4, null, STAIRS(1)), e('m1', 'n1', 'path', 3.6, null, STAIRS(1)), e('m1', 'n2', 'path', 3.6, null, STAIRS(1)), e('m2', 'n2', 'path', 3.6, null, STAIRS(1)),
      e('m2', 'c2', 'path', 3.4, null, STAIRS(1)), e('n1', 'p1', 'path', 3.6, null, STAIRS(1)), e('n2', 'p2', 'path', 3.6, null, STAIRS(1)), e('n1', 'n2', 'path', 3.4, null, { opt: .6 }),
      e('p1', 'b', 'path', 4, null, STAIRS(1)), e('p2', 'b', 'path', 4, null, STAIRS(1)), e('m1', 'm2', 'path', 3.4, null, { opt: .5 })],
    features: [{ t: 'area', fill: 'floor', c: [.5, .5], rx: .46, ry: .46, noise: 1.6 }].concat(terr([5, 4, 3, 2, 1, 0], [0, .32, .64, .96, 1.28, 1.58, 2]), [
      riv(-.2, 3), riv(.16, 3.4), riv(.5, 2.6),
      { t: 'lake', c: [.94, .94], rx: .1, ry: .1, noise: .5 }, { t: 'lake', c: [.06, .06], rx: .04, ry: .04, noise: .5, opt: .6 },
      { t: 'area', fill: 'wall', c: [.3, .34], rx: .04, ry: .035, noise: 1.2, opt: .7 }, { t: 'area', fill: 'wall', c: [.66, .58], rx: .04, ry: .035, noise: 1.2, opt: .7 }]) });
})();
