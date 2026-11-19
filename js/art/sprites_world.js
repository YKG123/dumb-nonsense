'use strict';
// Shared world props (used by js/world.js and by zone/game code). Anchor = bottom-centre.
// Extra fields on a sprite (light, flame, glow, r, fps) are picked up by LW.World.addProp as defaults.
(function () {
  const LW = window.LW, reg = LW.Sprites.reg, hash = LW.hash, clamp = LW.clamp;

  // ---------------------------------------------------------------- portal / zone gate (2 frames, procedural)
  // Stone arch with a swirling veil. The exit gate is lit warm + self-glowing, the entry gate is left dim.
  function mkPortal(fr, VE) {
    const w = 22, h = 30, c = LW.mk(w, h), g = c.getContext('2d');
    const ST = ['#1a1626', '#2c2838', '#474256', '#6a6478', '#8f8a98', '#b4b0b4'];
    VE = VE || ['#3a1c10', '#8a3c14', '#d87a24', '#f8b848', '#ffe890', '#fff8d8'];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = x - 10.5, dy = y - 11, ro = y < 11 ? Math.hypot(dx, dy) : Math.abs(dx);
      if (ro > 10.6 || y > 29) continue;
      const inner = ro < 6.6 && y < 29;
      if (!inner) { // stone ring, voussoir joints, lit from the upper-left
        const edge = ro > 9.6 || y === 29 || (ro < 7.4 && y < 29), ang = y < 11 ? Math.atan2(dy, dx) : y / 3.2, joint = Math.abs((ang * (y < 11 ? 2.6 : 1)) % 1) < .16;
        let s = 3.2 - dx * .16 - (y < 11 ? dy * .12 : 0) + (hash(x, y) - .5) * .8; if (joint) s -= 1.4; if (edge) s = Math.min(s, 1) - (ro > 9.6 ? 1 : 0);
        if (y >= 27) s += dx < 0 ? .8 : 0;
        g.fillStyle = ST[clamp(Math.round(s), 0, 5)];
      } else { // veil: spiral bands
        const r = Math.hypot(dx, (y - 15) * .7), a = Math.atan2(y - 15, dx), v = Math.sin(a * 2 + r * .9 - fr * 1.6) * .5 + .5;
        g.fillStyle = VE[clamp(Math.round(v * 3.2 + (1 - r / 12) * 2.2 + (hash(x + fr * 7, y) - .5)), 0, 5)];
      }
      g.fillRect(x, y, 1, 1);
    }
    // keystone rune
    g.fillStyle = VE[4]; g.fillRect(10, 1, 2, 1); g.fillRect(10, 2, 1, 1 + fr);
    return c;
  }
  LW.Sprites.regCanvas('prop_portal', [mkPortal(0), mkPortal(1)], { fps: 3 });
  // LW.portalSprite('#rrggbb') -> a portal whose veil swirls in that colour (shadowed toward black, highlights toward white). Cached.
  LW.portalSprite = col => { const id = 'prop_portal@' + col; if (LW.SPR[id]) return LW.SPR[id];
    const [r, g, b] = LW.hex(col), mix = (k, t) => '#' + [r, g, b].map(v => Math.round(k ? v + (255 - v) * t : v * t).toString(16).padStart(2, '0')).join('');
    const VE = [mix(0, .22), mix(0, .48), mix(0, .78), mix(1, 0), mix(1, .5), mix(1, .86)];
    return LW.Sprites.regCanvas(id, [mkPortal(0, VE), mkPortal(1, VE)], { fps: 3 }); };

  // ---------------------------------------------------------------- tower stairs: the portal's stone arch with a stairway inside
  // Up = steps climbing toward a pale lit landing; down = steps sinking into the dark. An arrow on the keystone says which.
  function mkStairs(up) {
    const w = 22, h = 30, c = LW.mk(w, h), g = c.getContext('2d');
    const ST = ['#1a1626', '#2c2838', '#474256', '#6a6478', '#8f8a98', '#b4b0b4'];
    const SP = ['#0c0c18', '#1c2236', '#2e3c58', '#4a6488', '#7aa4c8', '#c8ecff'];   // stairwell: dark -> lit
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = x - 10.5, dy = y - 11, ro = y < 11 ? Math.hypot(dx, dy) : Math.abs(dx);
      if (ro > 10.6 || y > 29) continue;
      const inner = ro < 6.6 && y < 29;
      if (!inner) {
        const edge = ro > 9.6 || y === 29 || (ro < 7.4 && y < 29), ang = y < 11 ? Math.atan2(dy, dx) : y / 3.2, joint = Math.abs((ang * (y < 11 ? 2.6 : 1)) % 1) < .16;
        let s = 3.2 - dx * .16 - (y < 11 ? dy * .12 : 0) + (hash(x, y) - .5) * .8; if (joint) s -= 1.4; if (edge) s = Math.min(s, 1) - (ro > 9.6 ? 1 : 0);
        if (y >= 27) s += dx < 0 ? .8 : 0;
        g.fillStyle = ST[clamp(Math.round(s), 0, 5)];
      } else {
        // steps: 3px bands counted from the threshold (y=28) inward; each recedes and narrows toward the vanishing point
        const k = Math.floor((28 - y) / 3), sub = (28 - y) % 3, half = 6.4 - k * .95, depth = k / 8;
        let v;
        if (k > 6) v = up ? 5 : 0.2;                                                            // beyond the flight: the lit landing / the pit
        else if (Math.abs(dx) > half) v = up ? .9 + depth * 1.5 : 0.4;                           // stairwell walls
        else {
          const tread = up ? sub === 2 : sub === 0;                                            // up: tread on top of each riser; down: treads face us at the bottom
          v = up ? 2 + depth * 2.2 : 3.4 - depth * 3;
          if (tread) v += 1.1;
          if (Math.abs(dx) > half - 1) v -= .9;                                                // shaded stair walls
        }
        g.fillStyle = SP[clamp(Math.round(v + (hash(x, y) - .5) * .4), 0, 5)];
      }
      g.fillRect(x, y, 1, 1);
    }
    // keystone arrow
    const AR = up ? ['..##..', '.####.', '######', '..##..'] : ['..##..', '######', '.####.', '..##..'];
    g.fillStyle = '#1a1626'; AR.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') g.fillRect(7 + i, j, 3, 3); }));   // dark outline
    g.fillStyle = up ? '#e8fcff' : '#9fd8ff'; AR.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') g.fillRect(8 + i, 1 + j, 1, 1); }));
    return c;
  }
  LW.Sprites.regCanvas('prop_stairs_up', [mkStairs(true)]);
  LW.Sprites.regCanvas('prop_stairs_down', [mkStairs(false)]);

  // ---------------------------------------------------------------- chest / open chest
  const CH = { k: '#1c1018', w: '#6b4124', W: '#8a5a30', d: '#4a2a1c', D: '#2e1a16', g: '#b08840', G: '#f0d060', e: '#120c12' };
  reg('prop_chest', { r: .35, pal: CH, frames: [[
    '..kkkkkkkkkkkk..',
    '.kWWWWWgGWWWWdk.',
    'kWWwwwwgGwwwwwdk',
    'kWwwwwwgGwwwwddk',
    'kggggggGGggggggk',
    'kGGGGGkGGkGGGGgk',
    'kWwwwwkGgkwwwddk',
    'kWwwwwwkkwwwwddk',
    'kWwwwwwwwwwwdddk',
    'kwwwwwwwwwwddddk',
    'kdddddddddddDDDk',
    '.kkkkkkkkkkkkkk.']] });
  reg('prop_chest_open', { r: .35, pal: CH, frames: [[
    '..kkkkkkkkkkkk..',
    '.kddddddgdddddk.',
    '.kdDDDDDgDDDDdk.',
    '.kdDDDDDgDDDDdk.',
    '.kWWWWWWGWWWWwk.',
    'kkkkkkkkkkkkkkkk',
    'keeeGeeeeeGeeeek',
    'keGeeeeGeeeeeGek',
    'kggggggGGggggggk',
    'kWwwwwkGgkwwwddk',
    'kWwwwwwkkwwwwddk',
    'kWwwwwwwwwwwdddk',
    'kdddddddddddDDDk',
    '.kkkkkkkkkkkkkk.']] });

  // ---------------------------------------------------------------- urn (breakable)
  reg('prop_urn', { r: .28, pal: { k: '#1c1420', L: '#c89a78', m: '#96705c', d: '#6a4a44', D: '#45303a', r: '#c8283a' }, frames: [[
    '...kkkk...',
    '..kLLmdk..',
    '...kmdk...',
    '..kLmmdk..',
    '.kLLmmmdk.',
    'kLLmmmmddk',
    'kLmrrrrrDk',
    'kLmmmmmdDk',
    'kLmmmmddDk',
    '.kmmmmdDk.',
    '.kmmmddDk.',
    '..kmddDk..',
    '...kkkk...']] });

  // ---------------------------------------------------------------- campfire (2 frames; flame is drawn by the engine)
  const CF = { k: '#1a1018', s: '#57504a', S: '#7d7258', b: '#372018', B: '#6b4124', r: '#9a3a14', o: '#d86a1c', y: '#f5a83a', Y: '#ffe07a' };
  reg('prop_campfire', { r: .4, fps: 6, light: ['#ff9a48', 78, .8, .5], flame: [{ x: 0, y: -6, size: 2 }, { x: -3, y: -4, size: 1 }, { x: 3, y: -4, size: 1 }], pal: CF, frames: [[
    '.......y........',
    '......yYy.......',
    '.....yoYoy......',
    '....kooyooy.....',
    '..kkbroYorbkk...',
    '.kSkBbrorbBkSk..',
    'kSskkBbbbBkksSk.',
    'kssSkkkkkkkSssk.',
    '.kkkssSsSsskkk..',
    '....kkkkkkk.....'], [
    '........y.......',
    '.......yY.......',
    '.....yoYYoy.....',
    '....koyooyo.....',
    '..kkbrooYrbkk...',
    '.kSkBbroobBkSk..',
    'kSskkBbbbBkksSk.',
    'kssSkkkkkkkSssk.',
    '.kkkssSsSsskkk..',
    '....kkkkkkk.....']] });

  // ---------------------------------------------------------------- tent (procedural A-frame, patched canvas)
  (function () {
    const w = 38, h = 28, c = LW.mk(w, h), g = c.getContext('2d');
    const A = [13, 2], B = [1, 21], C = [14, 27], D = [29, 5], E = [37, 20];   // ridge A-D, door triangle A-B-C, right slope A-D-E-C
    const side = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const inTri = (p, a, b, cc) => { const d1 = side(p, a, b), d2 = side(p, b, cc), d3 = side(p, cc, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
    const CL = ['#2a1c22', '#4a3030', '#6e4a3c', '#96705c', '#b89472', '#d4b890'], SH = ['#1a1420', '#2e2430', '#453844', '#5e4c54', '#7a6464'];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = [x + .5, y + .5];
      if (inTri(p, A, B, C)) { // lit front with a dark door slit
        const t = (y - 2) / 25, cx = 13 + (t * -5.5), door = Math.abs(x - cx - 1) < t * 3.2 && y > 9;
        let s = 4.2 - (x - 2) * .1 + (hash(x >> 1, y) - .5) * .7; if (door) { g.fillStyle = y > 11 ? '#120c12' : '#2a1c22'; } else g.fillStyle = CL[clamp(Math.round(s), 1, 5)];
        g.fillRect(x, y, 1, 1);
      } else if (inTri(p, A, D, E) || inTri(p, A, E, C)) { // shaded long slope with seams and a patch
        let s = 2.6 - (y - 4) * .06 + (hash(x, y >> 1) - .5) * .6; if ((x - y * .5) % 9 < 1) s -= 1; if (x > 22 && x < 28 && y > 12 && y < 17) s += 1;
        g.fillStyle = SH[clamp(Math.round(s), 0, 4)]; g.fillRect(x, y, 1, 1);
      }
    }
    LW.pline(g, A[0], A[1], D[0], D[1], '#d4b890'); LW.pline(g, B[0], B[1], C[0], C[1], '#1c1018'); LW.pline(g, C[0], C[1], E[0], E[1], '#1c1018'); LW.pline(g, A[0], A[1] - 1, A[0], A[1] - 3, '#6b4124');
    LW.Sprites.regCanvas('prop_tent', c, { r: .8, oy: 4 });
  })();

  // ---------------------------------------------------------------- signpost
  reg('prop_signpost', { r: .2, pal: { k: '#1c1018', W: '#a8773f', w: '#8a5a30', d: '#4f2e1c', t: '#2e1a16' }, frames: [[
    '......kk.....',
    '.kkkkkWwkkkk.',
    'kWWWWWWWWWWdk',
    'kwttwtttwtwdk',
    'kwwwwwwwwwwdk',
    '.kkkkkWwkkkk.',
    '......Wwk....',
    '.kkkkkWwkkk..',
    'kkWWWWWWWWdk.',
    '.kwwttwtwwdk.',
    '..kkkkWwkkk..',
    '......Wwk....',
    '......Wwk....',
    '......Wwk....',
    '......Wwk....',
    '......Wwk....',
    '.....kWwdk...',
    '.....kkkkk...']] });

  // ---------------------------------------------------------------- waypoint (glowing rune stone)
  reg('prop_waypoint', { r: .35, glow: false, light: ['#7fe0d0', 40, .55, .6], pal: { k: '#14121e', L: '#8f8a98', m: '#5e5a6c', d: '#3c3a4c', D: '#262434', c: '#9ff8e8', C: '#4ac0b8' }, frames: [[
    '....kkkkk.....',
    '...kLLLmmk....',
    '..kLLmmmmdk...',
    '..kLmmcmmdk...',
    '.kLLmcCcmddk..',
    '.kLmmmcmmddk..',
    '.kLmcmcmcmdk..',
    '.kLmmcCcmmdk..',
    '.kLmmmcmmmdk..',
    '.kLmmmcmmddk..',
    '.kLmcmmmcmdk..',
    '.kLmmcCcmddk..',
    '.kLmmmmmmddk..',
    '.kLmmmmmdddk..',
    'kkLmmmmmdddkk.',
    'kLLLmmmmddddk.',
    'kLmmmmmddddDDk',
    'kmmmmddddDDDDk',
    '.kkkkkkkkkkkk.']] });

  // ---------------------------------------------------------------- crate
  reg('prop_crate', { r: .38, pal: { k: '#1c1018', W: '#a8773f', w: '#8a5a30', d: '#6b4124', D: '#4f2e1c', e: '#372018' }, frames: [[
    '.kkkkkkkkkkkk.',
    'kWWWWWWWWWWWdk',
    'kWeeeeeeeeeeDk',
    'kWewwdwwwdweDk',
    'kWewdwwwdwweDk',
    'kWedwwwdwwweDk',
    'kWewwwdwwwdeDk',
    'kWewwdwwwdweDk',
    'kWewdwwwdwweDk',
    'kWeeeeeeeeeeDk',
    'kwddddddddddDk',
    '.kkkkkkkkkkkk.']] });

  // ---------------------------------------------------------------- candle (legacy) — flame + light supplied by defaults
  reg('prop_candle', { r: .15, light: ['#ffbe6e', 34, .55, .5], flame: { x: 0, y: -8, size: 1 }, pal: { w: '#f0e0c0', W: '#c8a888', k: '#3a2a18', b: '#b08840' }, frames: [[
    '.www.', '.wWw.', '.wWw.', '.wWw.', 'kbbbk', '.kbk.', '.kbk.', 'kbbbk']] });
})();
