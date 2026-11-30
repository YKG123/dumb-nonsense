// DAWNMERE — the endgame town: a sunlit cathedral. Pale limestone walls with tall stained-glass lancets, polished marble floor,
// a crimson-and-gold aisle runner, marble columns, and shafts of morning sun slanting in through the windows (theme.beams,
// drawn by js/world.js). The camp's fire becomes a marble altar and the tents become pews (theme.campfire / theme.tent).
(function () {
  const LW = window.LW; if (!LW.Themes) return;
  const P = LW.Pat, vn = LW.vn, hash = LW.hash, fr = x => x - Math.floor(x), reg = LW.Sprites.reg;

  // ------------------------------------------------------------------ props
  // marble altar under a gold cloth, two tall candles
  reg('prop_dawn_altar', { r: .6, light: ['#ffe2a0', 70, .8, 1], flame: [{ x: -7, y: -21, size: 1 }, { x: 7, y: -21, size: 1 }],
    pal: { k: '#2a2430', m: '#d8d2dc', M: '#f4f0f4', s: '#a49cb0', S: '#787088', g: '#b08838', G: '#f0d060', r: '#9c2438', R: '#c03a40', w: '#f4ecd8', W: '#c8b898' }, frames: [[
      '...w.........w...',
      '...w.........w...',
      '...W.........W...',
      '..kgk.......kgk..',
      '..kGk.......kGk..',
      'kkkkkkkkkkkkkkkkk',
      'kMMMMMMMMMMMMMMMk',
      'kGGGGGGGGGGGGGGGk',
      'kgrRRRRRGRRRRRrgk',
      'kgrRRRRGGGRRRRrgk',
      'kgrRRRRRGRRRRRrgk',
      'kgrrrrrrGrrrrrrgk',
      'kgGgGgGgGgGgGgGgk',
      '.kmmmmmmmmmmmmsk.',
      '.kmMmmmmmmmmmssk.',
      '.kmmmmmmmmmmmssk.',
      '.kmMmmmmmmmmmssk.',
      'kkmmmmmmmmmmmsskk',
      'kMMMMMMMMMMMMMMSk',
      'kssssssssssssSSSk',
      'kkkkkkkkkkkkkkkkk']] });
  // a wooden pew, seen three-quarter
  reg('prop_dawn_pew', { r: .6, pal: { k: '#1a1018', w: '#6b4124', W: '#8a5a30', d: '#4a2a1c', g: '#b08840' }, frames: [[
      'kkkkkkkkkkkkkkkkkkkk',
      'kWWWWWWWWWWWWWWWWWWk',
      'kwwwwwwwwwwwwwwwwwwk',
      'kdddddddddddddddddgk',
      'kkkkkkkkkkkkkkkkkkkk',
      'kWWWWWWWWWWWWWWWWWWk',
      'kwwwwwwwwwwwwwwwwwwk',
      'kkkkkkkkkkkkkkkkkkkk',
      '.kd.............kd..',
      '.kd.............kd..']] });

  // ------------------------------------------------------------------ CATHEDRAL
  const STONE = ['#3a3440', '#5a5260', '#7a7280', '#9c94a0', '#bcb4b8', '#d8d0cc', '#eee8e0'];
  const MARBLE = ['#4a4654', '#6c6878', '#908c9c', '#b4b0bc', '#d4d0d8', '#ecebf0', '#fafaff'];
  const MARBLE2 = ['#2c2a36', '#403c4c', '#565266', '#6e6a80', '#8a869a', '#a8a4b8'];
  const RUG = ['#2a0a1a', '#4c1026', '#741a34', '#9c2438', '#c03a40', '#e2584e'];
  const GOLD = ['#3a2a20', '#6a4c2c', '#8c6a3c', '#b89048', '#d8b860', '#f4e090', '#fff8d0'];
  const GLASS = { gR: ['#3a0614', '#7a1028', '#c02040', '#f05060', '#ffa0a0'], gB: ['#061440', '#10308a', '#2060d0', '#50a0ff', '#a8d8ff'],
    gY: ['#3a2a06', '#8a6010', '#d8a020', '#ffd850', '#fff0a8'], gG: ['#062a14', '#10602c', '#28a048', '#60d878', '#b0f8c0'], gV: ['#200838', '#481478', '#7a30c0', '#b070f0', '#e0c0ff'] };
  const PANES = ['gR', 'gB', 'gB', 'gY', 'gG', 'gV', 'gR', 'gB'];
  // lancet window on a wall face: every 3 tiles, a pointed arch of leaded diamond panes with a mullion and a rose at the top
  function lancet(u, z, o) { const k = Math.floor(u / 3), fu = u - k * 3, dx = fu - 1.5, ax = Math.abs(dx);
    if (ax > .62 || z < .42) return false;
    const top = 1.5 + .38 * (1 - Math.pow(ax / .62, 1.4));                    // pointed arch
    if (z > top) return false;
    if (ax > .54 || z < .5 || z > top - .07) { o.m = 'stone'; o.s = .92; return true; }     // carved surround
    if (ax < .035) { o.m = 'lead'; o.s = .3; return true; }                                  // mullion
    const rz = z - 1.42, rr = Math.sqrt(dx * dx + rz * rz * 1.4);
    if (rr < .22) {                                                                          // rose in the head of the arch
      if (Math.abs(rr - .2) < .025 || rr < .05) { o.m = 'lead'; o.s = .3; return true; }
      const pet = fr(Math.atan2(rz, dx) / 6.2832 * 8);
      o.m = rr < .1 ? 'gY' : pet < .5 ? 'gR' : 'gV'; o.s = .75 + .2 * (1 - rr / .22); o.raw = 1; return true; }
    const a = (dx * 3.4 + z * 2.2), b = (-dx * 3.4 + z * 2.2), ia = Math.floor(a), ib = Math.floor(b);  // diamond lattice
    if (fr(a) < .07 || fr(b) < .07) { o.m = 'lead'; o.s = .25; return true; }
    o.m = PANES[Math.floor(hash(ia + k * 13, ib + 7) * PANES.length)]; o.s = .6 + .2 * hash(ia * 3 + 1, ib * 5 + k) + .12 * (z - .5) - .1 * Math.max(fr(a), fr(b)); o.raw = 1; return true; }

  LW.Themes.reg('cathedral', { cliff: 'low',   // terraces: stone ledges, not window walls
    portal: '#ffe0a0',
    ramps: Object.assign({ stone: STONE, marble: MARBLE, marble2: MARBLE2, rug: RUG, gold: GOLD, lead: ['#100c14', '#201a28', '#302838', '#403848'] }, GLASS),
    emissive: ['gR', 'gB', 'gY', 'gG', 'gV'], ambient: '#b4a8b4', bg: '#14101a', fogCol: '#fff0d0', blend: 0, frontScale: .3, smooth: {},   // pillars: real fluted sides
    hgt: { wall: () => 2.2, low: () => .45, pit: () => -.4, rock: (x, y, c) => P.pillar(x, y, c, .3, 2.2, .34) },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { P.water(x, y, o, 'gB'); o.s = o.s * .55 + .05; return; }   // a font of glowing holy water
      if (kind === 'path') {                                             // aisle runner: crimson, gold border + sun medallions
        const fx = fr(x), fy = fr(y), e = Math.min(fx, 1 - fx, fy, 1 - fy);
        o.m = 'rug'; o.s = .58 + .08 * hash(Math.floor(x * 8), Math.floor(y * 8)) + (o.hp - .5) * .06;
        const dm = Math.abs(fx - .5) + Math.abs(fy - .5);
        if (dm < .12) { o.m = 'gold'; o.s = .8; } else if (Math.abs(dm - .3) < .03) { o.m = 'gold'; o.s = .55; }
        if (e < .06) { o.m = 'gold'; o.s = .45; }
        return; }
      if (kind === 'wall' || kind === 'void') { o.m = 'lead'; o.s = .45 + .25 * vn(x * 1.5, y * 1.5); if (fr(x * .5) < .05 || fr(y * .5) < .05) o.s += .3; if (c.dist < 1) { o.m = 'stone'; o.s = .55; } return; }   // dark vaulted roof, ribs every 2 tiles
      if (kind === 'low') { o.m = 'marble'; o.s = .7; return; }
      if (kind === 'rock') { o.m = 'marble'; o.s = o.hh > 2 ? .95 : .75; return; }
      // floor: polished checkerboard marble with soft veins and a sheen
      P.tiles(x, y, o, 'marble', 'marble2', 1); o.s = o.s * .9 + .06;
      const v = vn(x * 1.6 + 3, y * 1.6), vein = Math.abs(v - .5);
      if (vein < .012) o.s -= .14; else if (vein < .025) o.s -= .06;
      const sh = fr((x + y) * .25 + vn(x * .4, y * .4) * .3); if (sh < .1) o.s += .08 * (1 - sh / .1);   // reflected window light
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'marble2'; o.s = .4 + z * .4; return; }
      if (kind === 'low') { o.m = 'marble'; o.s = .6; return; }
      if (kind === 'rock') { o.m = 'marble'; const fu = fr(u * 5); o.s = .62 + (z > 2.05 || z < .34 ? .2 : 0) - (fu < .18 ? .14 : 0); if (z > 2.05 && z < 2.12) { o.m = 'gold'; o.s = .7; } return; }
      if (z > 2.0) { o.m = 'stone'; o.s = .95; if (z < 2.06) { o.m = 'gold'; o.s = .65; } return; }   // cornice with a gilt band
      if (z < .22) { o.m = 'stone'; o.s = .45; return; }                                                 // plinth
      if (lancet(u, z, o)) return;
      P.brick(u, z, o, 'stone'); o.s = o.s * .7 + .3;
      const fu = fr(u / 3) * 3; if (fu < .22 || fu > 2.78) o.s += .1;                                     // pilasters between the windows
    },
    props: [
      { spr: 'prop_hl_candelabra', on: 'floor', near: 'wall', density: .05, r: .2 },
      { spr: 'prop_candles', on: 'floor', near: 'wall', density: .04, r: .15, fps: 6, glow: true, light: ['#ffd090', 40, .6] },
      { spr: 'prop_dawn_pew', on: 'floor', density: .01, r: .6 }
    ],
    lights: { path: ['#ffe0a0', 50, .25, .08] },
    beams: { col: '#fff2c8', chance: 1, reach: 2.6, alpha: .17, tints: ['#ff6070', '#5aa0ff', '#ffd060', '#70e090', '#b080ff'] },
    campfire: 'prop_dawn_altar', tent: 'prop_dawn_pew',
    sparkle: { ramp: 'gold', col: '#fff8d0', density: .01 },
    weather: { kind: 'mote', cols: ['#fff4d0', '#ffe090', '#ffffff'], rate: 5 },
    mini: { floor: '#b4b0bc', path: '#9c2438', wall: '#5a5260', pit: '#403c4c' }
  });
})();
