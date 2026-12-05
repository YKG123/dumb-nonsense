// Lanternwitch — more SET PIECES (engine: js/setpiece.js): the Letter Factory, the Ghast Hive, Castle Flutia, the Drowned Halls.
// Local frame: u along the facade (0..w, left -> right on screen), v away from the player (0 = facade line), z up. 1 unit = 16 px.
(function () {
  const LW = window.LW, SP = LW.SP, P = LW.Pat, vn = LW.vn, hash = LW.hash, fr = SP.fr, box = SP.box, inR = SP.inR;
  const reg = LW.Setpiece.reg;
  const lit = (o, ramp, base = .25, k = .55) => { o.m = ramp; o.s = base + k * P.slope(o.x, o.y) + (o.hp - .5) * .05; };
  // a string in the game's 3x5 pixel font painted on a face: returns the letter index at (a, z) or -1. a0/z0 = bottom-left, px = cell size
  const glyph = (str, a, z, a0, z0, px) => { const i = Math.floor((a - a0) / (px * 4)); if (i < 0 || i >= str.length) return -1; const cx = Math.floor((a - a0) / px) - i * 4, cy = 4 - Math.floor((z - z0) / px);
    if (cx > 2 || cy < 0 || cy > 4) return -1; const f = LW.FONT && LW.FONT[str[i]]; return f && f[cy * 3 + cx] === '1' ? i : -1; };
  // hexagonal comb: {e: distance to the cell edge 0..~.5, id: cell hash}
  const hex = (x, y, s) => { x /= s; y /= s; const q = x * 2 / 3, r = (-x / 3 + Math.sqrt(3) / 3 * y); let cx = Math.round(q), cz = Math.round(r), cy = Math.round(-q - r);
    const ex = Math.abs(cx - q), ez = Math.abs(cz - r), ey = Math.abs(cy + q + r); if (ex > ey && ex > ez) cx = -cy - cz; else if (ey <= ez) cz = -cx - cy;
    const hx = cx * 1.5, hy = Math.sqrt(3) * (cz + cx / 2), dx = x - hx, dy = y - hy;
    return { e: .866 - Math.max(Math.abs(dy), Math.abs(dx * .866 + dy * .5), Math.abs(dx * .866 - dy * .5)), id: hash(cx * 7 + 3, cz * 13 + 1) }; };   // e = distance to the cell's edge (0 .. .87)

  // ------------------------------------------------------------------------------------------------ THE LETTER FACTORY (end of the Kitty Crypt)
  // A grey works under a north-light sawtooth roof, two candy-striped smokestacks, a loading door with safety chevrons, and a
  // billboard on the roof spelling the product in giant candy letters.
  {
    const W = 23, DOOR = 11.5, FV = 1.4, CANDY = ['#f070a0', '#40b0ff', '#ffe040', '#60d060', '#ff8040', '#b080ff', '#f070a0'];
    const shed = (u, v) => inR(u, v, 1, FV, W - 1, 10.6) ? (v < FV + .6 ? 3.9 : 3.6 + 1.5 * (1 - fr((v - FV - .6) / 2.25))) : 0;
    const stack = (u, v) => SP.max(SP.cyl(u, v, 4, 8.6, .7, 10.5), SP.cyl(u, v, 19.2, 9.2, .6, 9.2));
    const board = (u, v) => u >= 5.6 && u < 17.4 && v >= 3.1 && v < 3.4 ? 7.3 : 0;
    const bay = (u, v) => Math.abs(u - DOOR) < 1.8 && v < FV + .35;
    reg('letter_factory', { zone: 'crypt', w: W, d: 11, door: DOOR, exitV: FV, pad: 6,
      ramps: {
        concrete: ['#141418', '#202026', '#2e2e36', '#40404a', '#56565e', '#6e6e74', '#88888c'],
        brick: ['#140a0a', '#261210', '#3a1c16', '#50281e', '#683628', '#824632'],
        steel: ['#0e1014', '#1a1e24', '#2a3038', '#3c4450', '#525c6a', '#6c7886'],
        safety: ['#2a2008', '#5a4810', '#9a7c18', '#d8b028', '#f0d040'],
        glass: ['#08182a', '#103050', '#1c5080', '#3480b0', '#70c0e0', '#c0ecff'],
        pink: ['#400c24', '#80184a', '#c02c70', '#f070a0', '#ffb8d0'], blue: ['#082040', '#104880', '#1c78c0', '#40b0ff', '#a8e0ff'],
        yellow: ['#403008', '#806010', '#c09818', '#ffe040', '#fff4a8'], green: ['#0c300c', '#186018', '#30a030', '#60d060', '#b0f0a0'],
        orange: ['#401808', '#803010', '#c05818', '#ff8040', '#ffc898'], violet: ['#200c40', '#401880', '#6c30c0', '#b080ff', '#dcc8ff'],
      },
      emissive: ['glass', 'pink', 'blue', 'yellow', 'green', 'orange', 'violet'],
      h(u, v) { if (bay(u, v)) return 0; return SP.max(shed(u, v), stack(u, v), board(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'concrete'; o.s = .45 + .1 * vn(u * 2, v * 2); if (Math.abs(u - DOOR) < 1.8 && fr((u - v) * 1.2) < .5) { o.m = 'safety'; o.s = .6; } return; }
        if (stack(u, v)) { const band = Math.floor(z / .9); if (face === 0) { o.m = 'steel'; o.s = .08; return; } o.m = ['pink', 'blue', 'yellow', 'green'][band & 3]; o.s = band & 1 ? .55 : .25; if (z > 8.6) { o.m = 'brick'; o.s = .45; } o.raw = 0; return; }
        if (board(u, v)) { if (face !== 1) { o.m = 'steel'; o.s = face ? .35 : .5; return; }
          if (z < 4.6) { o.m = 'steel'; o.s = fr(u * 1.5) < .15 ? .55 : .12; return; }   // legs + lattice
          const g = glyph('LETTERS', u, z, 5.9, 4.95, .4); if (g >= 0) { o.m = ['pink', 'blue', 'yellow', 'green', 'orange', 'violet', 'pink'][g]; o.s = .55 + .25 * (1 - fr((z - 4.95) / .4)); o.raw = 1; return; }
          o.m = 'concrete'; o.s = z > 7.1 || z < 4.8 || u < 5.75 || u > 17.25 ? .7 : .18; return; }
        if (face === 0) { if (z > 3.65) { o.m = 'steel'; o.s = .3 + .4 * P.slope(o.x, o.y); } else { o.m = 'concrete'; o.s = .5; } return; }
        const a = face === 2 ? v : u;
        if (z > 3.62) { o.m = 'glass'; o.s = .3 + .25 * vn(a * 2, z * 3) - (fr(a * 1.4) < .12 ? .25 : 0); if (face === 2) { o.m = 'steel'; o.s = .45; } return; }   // north-light glazing
        if (bay(u, v) || (face === 1 && Math.abs(u - DOOR) < 1.8 && v < FV + .5)) {   // roller door at the back of the bay
          if (Math.abs(u - DOOR) > 1.6) { o.m = 'safety'; o.s = fr(z * 1.6) < .5 ? .7 : .1; return; }
          o.m = 'steel'; o.s = .45 + (fr(z * 5) < .25 ? -.18 : 0); if (z > 2.9) { o.m = 'safety'; o.s = .65; } return; }
        o.m = 'brick'; P.brick(a, z, o, 'brick'); if (z > 3.3) { o.m = 'concrete'; o.s = .6; }
        if (face === 1 && z > 1.3 && z < 2.6 && fr(a / 1.8) > .25 && fr(a / 1.8) < .75) { o.m = 'glass'; o.s = .25 + .2 * hash(Math.floor(a / 1.8), 3); if (fr(a / 1.8 * 6) < .12 || fr(z * 3) < .1) { o.m = 'steel'; o.s = .3; } }
        if (vn(a * 1.6 + 2, z * 1.6) > .78 && z < 1.5) { o.m = CANDY[(hash(Math.floor(a), 5) * 6) | 0] === '#40b0ff' ? 'blue' : 'pink'; o.s = .35; }   // paint splashes
      },
      deco: [{ spr: 'prop_press', u: DOOR - 3.4, v: -.7, z: 0 }, { spr: 'prop_crate', u: DOOR + 3, v: -.5, z: 0 }, { spr: 'prop_crate', u: DOOR + 4.4, v: -.4, z: 0 }],
      lights: [{ u: 11.5, v: 3, z: 7, col: '#f070a0', r: 70, a: .45 }, { u: DOOR, v: FV, z: 2, col: '#f0d040', r: 36, a: .45 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ THE GHAST HIVE (end of the Weeping Forest)
  // A swollen wax mound of comb, lobes heaped on lobes, cells weeping red light; a torn mouth at its foot.
  {
    const W = 19, DOOR = 9.5;
    const lobe = (u, v, cu, cv, rx, ry, h) => { const q = ((u - cu) / rx) ** 2 + ((v - cv) / ry) ** 2; return q < 1 ? h * Math.pow(1 - q, .55) : 0; };
    const mound = (u, v) => SP.max(lobe(u, v, 9.5, 7, 6.2, 5, 8.6), lobe(u, v, 4.4, 5.2, 3.6, 3.4, 4.8), lobe(u, v, 14.8, 5.6, 3.8, 3.6, 5.6), lobe(u, v, 9.5, 3.4, 3.4, 2.6, 4.2), lobe(u, v, 12.5, 9.5, 3.5, 2.4, 6.5));
    const mouth = (u, v) => Math.abs(u - DOOR) < 1.3 - Math.max(0, v - 1.2) * .2 && v < 2.6;
    reg('ghast_hive', { zone: 'infestation', w: W, d: 12, door: DOOR, exitV: 1.2,
      ramps: {
        wax: ['#1c1614', '#2e2420', '#46382e', '#62503e', '#806a52', '#a08a6c', '#c0ac8c', '#e0d0b4'],
        blood: ['#1a0206', '#36040c', '#580a14', '#80121e', '#aa1e2a', '#d83a40', '#ff7870'],
        flesh: ['#2a1c20', '#46303a', '#644852', '#86666e', '#a8888c'],
        dark: ['#060404', '#0c0808', '#140e0c', '#1e1410'],
      },
      emissive: ['blood'],
      h(u, v) { if (mouth(u, v)) return 0; return mound(u, v); },
      shade(o, u, v, z, face) {
        if (z < .02) { o.m = 'flesh'; o.s = .25 + .2 * vn(u * 2, v * 2); if (vn(u * 4, v * 4) > .7) { o.m = 'blood'; o.s = .2; } return; }
        if (face && Math.abs(u - DOOR) < 1.4 && v < 2.8 && z < 3) { o.m = 'dark'; o.s = .3 + .2 * (z / 3); if (vn(u * 5, z * 3) > .72) { o.m = 'blood'; o.s = .45; } return; }   // inside the mouth
        const sl = face === 0 ? P.slope(o.x, o.y) : face === 1 ? .7 : .45, H = hex(u + v * .55, z * 1.15 + v * .45, .34);
        o.m = 'wax'; o.s = .25 + .6 * sl;
        if (H.e < .12) { o.s = o.s * 1.05 + .06; return; }   // comb walls: raised, catching the light
        if (H.e < .24) { o.s *= .5; return; }   // the cell's shadowed inner rim
        if (H.id > .88) { o.m = 'blood'; o.s = .35 + .5 * (H.e / .87) * (.6 + .4 * vn(u * 3, z * 3)); o.raw = 1; return; }   // cells weeping light
        if (H.id < .3) { o.m = 'dark'; o.s = .3 + .2 * sl; return; }   // empty cells
        o.s *= .72;   // capped cells sit lower than the walls
        if (vn(u * 1.3 + 7, z * .8 + v) > .74) { o.m = 'flesh'; o.s = .3 + .4 * sl; }
      },
      deco: [{ spr: 'prop_comb', u: DOOR - 3, v: -.6, z: 0 }, { spr: 'prop_comb', u: DOOR + 3.4, v: -.4, z: 0 }],
      lights: [{ u: DOOR, v: 1.8, z: .8, col: '#ff3040', r: 50, a: .6, flick: 1 }, { u: 9.5, v: 7, z: 8, col: '#ff4050', r: 70, a: .35 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ CASTLE FLUTIA (end of the Great Dungeon in the Sky)
  // A fairy-tale castle gone sour: slim round towers under steep venom-green cones with gold finials, a crenellated curtain wall
  // with a portcullis, the keep's needle spire rising behind, windows lit poison green.
  {
    const W = 21, DOOR = 10.5, WV = 1.2;
    const TOW = [[DOOR - 3.1, 1.7, 1.2, 5.6, 3.4], [DOOR + 3.1, 1.7, 1.2, 5.6, 3.4], [2.6, 6.8, 1.5, 6.4, 3.8], [18.3, 7.4, 1.5, 6.2, 3.6], [10.5, 7.4, .95, 9.6, 4.4]];   // u, v, r, wall h, cone h
    const tower = (u, v) => { let m = 0; for (const t of TOW) { const d = SP.dist(u, v, t[0], t[1]); if (d < t[2] + .2) m = Math.max(m, d < t[2] ? t[3] + t[4] * (1 - d / (t[2] + .2)) : t[3] + .1); } return m; };
    const wall = (u, v) => v >= WV && v < WV + 1.6 && u > .6 && u < W - .6 ? 3.4 + (v < WV + .35 && fr(u / 1.1) < .55 ? .45 : 0) : 0;
    const keep = (u, v) => inR(u, v, 6.5, 4.6, 14.5, 10.5) ? Math.max(6, SP.hip(u, v, 6.3, 4.4, 14.7, 10.7, 5.8, 8.2)) : 0;
    const gate = (u, v) => Math.abs(u - DOOR) < 1.2 && v < WV + .3;
    const towAt = (u, v) => TOW.find(t => SP.dist(u, v, t[0], t[1]) < t[2] + .2);
    reg('flutia_gate', { zone: 'skydungeon', w: W, d: 11, door: DOOR, exitV: WV - .2, pad: 6,
      ramps: {
        stone: ['#120e18', '#1e1828', '#2e2638', '#40364c', '#564a62', '#6e627a', '#8a7e94', '#a89cb0'],
        roof: ['#081004', '#122008', '#1e360c', '#2e5014', '#46701c', '#68942a'],
        venom: ['#081004', '#122008', '#2e5014', '#68942a', '#9cc440', '#d8f070'],
        gold: ['#2a1c08', '#4a3410', '#7a5818', '#b08428', '#e0b848', '#f8e088'],
        iron: ['#08080c', '#121218', '#1e1e28', '#2e2e3c', '#444456'],
        carpet: ['#14081c', '#240e34', '#36164e', '#4c2068', '#642e84'],
      },
      emissive: ['venom'],
      h(u, v) { if (gate(u, v)) return 0; return SP.max(tower(u, v), wall(u, v), keep(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .02) { P.flag(u, v, o, 'stone'); o.s *= .75; if (Math.abs(u - DOOR) < 1) { o.m = 'carpet'; o.s = .5; } return; }
        const t = towAt(u, v);
        if (t && z > t[3] + .05) { if (z > t[3] + t[4] - .35) { o.m = 'gold'; o.s = .75; return; } const row = Math.floor(z * 6); o.m = 'roof'; o.s = .25 + .6 * (face ? (face === 1 ? .8 : .5) : P.slope(o.x, o.y)) * (fr(z * 6) < .25 ? .7 : 1) + .06 * hash(Math.floor(Math.atan2(v - t[1], u - t[0]) * 4 + row * .5), row); return; }
        if (keep(u, v) && z > 6.05 && !t) { lit(o, 'roof', .2, .6); return; }
        if (face === 0) { o.m = 'stone'; o.s = .55; return; }
        const a = t ? Math.atan2(v - t[1], u - t[0]) * t[2] : face === 2 ? v : u;
        o.m = 'stone'; o.s = .5 + .18 * hash(Math.floor(a * 1.4 + (Math.floor(z * 3) & 1) * .5), Math.floor(z * 3)) + (o.hp - .5) * .05; if (fr(z * 3) < .1) o.s *= .7;
        if (t && z > t[3] - .4) { o.m = 'gold'; o.s = .55; return; }   // tower cornice
        if (t && fr(z / 1.7) > .45 && fr(z / 1.7) < .75 && fr(a / 1.2) < .22) { o.m = 'venom'; o.s = .45 + .3 * vn(a * 3, z * 3); return; }
        if (!t && keep(u, v) && z > 3.6 && fr(u / 1.4) > .35 && fr(u / 1.4) < .65 && fr(z / 1.4) > .3 && fr(z / 1.4) < .8) { o.m = 'venom'; o.s = .4 + .2 * vn(u * 2, z * 2); return; }
        if (face === 1 && !t && Math.abs(u - DOOR) < 1.2 && v < WV + .5) {   // portcullis + pointed arch
          const du = Math.abs(u - DOOR), top = 2.2 + .55 * Math.sqrt(Math.max(0, 1 - du * du / 1.44)); if (z > top) { if (z < top + .2) { o.m = 'gold'; o.s = .6; } return; }
          o.m = 'iron'; o.s = .05; if (fr(u * 3 + .15) < .28 || fr(z * 2.6) < .2) o.s = .5 + .2 * fr(z * 2.6); return; }
        if (face === 1 && !t && z > 2.4 && z < 3 && Math.abs(Math.abs(u - DOOR) - 1.6) < .25) { o.m = 'venom'; o.s = .6; }   // venom banners' sigils
      },
      deco: [{ spr: 'prop_banner_green', u: DOOR - 1.7, v: WV - .25, z: 0 }, { spr: 'prop_banner_green', u: DOOR + 1.7, v: WV - .25, z: 0 }],
      lights: [{ u: DOOR, v: WV, z: 1.5, col: '#90e040', r: 40, a: .45 }, { u: 10.5, v: 7.4, z: 9, col: '#9cc440', r: 50, a: .4 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ THE DROWNED HALLS (end of the Crystal Hollows)
  // A temple front half swallowed by black water: a flooded forecourt crossed by one causeway, a colonnade of verdigris-capped
  // columns before the cella wall, a pediment above, the doorway's threshold already under water.
  {
    const W = 19, DOOR = 9.5, CV = 2.6, CW = 3.4;   // column line v, cella wall v
    const pool = (u, v) => v >= .6 && v < CV - .55 && Math.abs(u - DOOR) > 1.2;
    const col = (u, v) => { if (Math.abs(v - CV) > .4) return 0; const k = Math.round((u - 1.5) / 2), c = 1.5 + k * 2; if (k < 0 || c > W - 1.4 || Math.abs(c - DOOR) < 1.5) return 0; const d = SP.dist(u, v, c, CV); return d < .34 ? 4.2 : 0; };
    const cella = (u, v) => inR(u, v, 1, CW, W - 1, 11) ? Math.max(4.6, SP.gable(u, v, .6, CW - .2, W - .6, 11.2, 4.6, 7.4, 'v')) : 0;
    const steps = (u, v) => Math.abs(u - DOOR) < 1.5 && v >= CV - .55 && v < CW;
    reg('drowned_portico', { zone: 'a7z3', w: W, d: 11, door: DOOR, exitV: CV - .1,
      kind: (u, v, h) => h < -.15 ? 'pit' : null,
      ramps: {
        stone: ['#0a1218', '#14222a', '#22363e', '#344e54', '#4c6a6c', '#6c8a86', '#94aca2', '#bccabc'],
        verd: ['#0c2a2c', '#145048', '#207a68', '#3aa888', '#74d0aa'],
        water: ['#010306', '#03080e', '#06121a', '#0c2230', '#1c4254', '#5a9ab0'],
        gold: ['#2a2010', '#5a4420', '#8a6c30', '#c0a048'],
        glow: ['#062030', '#0c4058', '#1a6c88', '#3aa0c0', '#8adcf0'],
      },
      emissive: ['glow'],
      h(u, v) { if (pool(u, v)) return -.45; if (steps(u, v)) return v > CV + .1 && Math.abs(u - DOOR) < 1.05 ? 0 : .02; return SP.max(col(u, v), cella(u, v)); },
      shade(o, u, v, z, face) {
        if (pool(u, v) && z < -.05) { if (face === 0) { P.water(u, v, o, 'water'); if (vn(u * 3, v * 3) > .72) { o.m = 'glow'; o.s = .25; } } else { o.m = 'stone'; o.s = .25; } return; }
        if (z < .05) { P.flag(u, v, o, 'stone'); o.s *= .7; if (vn(u * 1.5, v * 1.5) > .6) { o.m = 'verd'; o.s = .3; } if (v > CV - .6 && v < CW && fr(v * 3) < .2) o.s *= .6; return; }
        if (col(u, v)) { if (face === 0 || z > 3.75) { o.m = 'verd'; o.s = face === 0 ? .6 : .45 + .3 * (1 - fr((z - 3.75) * 4)); return; } o.m = 'stone'; o.s = .45 + .3 * Math.abs(Math.sin((u + v) * 9)) * .5 + (o.hp - .5) * .05; if (z < .9) { o.m = 'verd'; o.s = .35 + .15 * fr(z * 3); } return; }
        if (face === 0) { lit(o, 'stone', .2, .5); if (vn(u * 2, v * 2) > .65) o.m = 'verd'; return; }
        const a = face === 2 ? v : u, du = Math.abs(u - DOOR);
        if (face === 1 && z > 4.55) { o.m = 'stone'; o.s = .55; const tri = (z - 4.6) / 2.8 < 1 - Math.abs(u - W / 2) / (W / 2 - .6); if (z < 4.85 || !tri) { o.m = 'gold'; o.s = .45; return; }   // pediment + cornice
          if (Math.hypot((u - W / 2) / 1.2, z - 5.6) < .45) { o.m = 'glow'; o.s = .6; } return; }
        o.m = 'stone'; o.s = .45 + .15 * hash(Math.floor(a / 1.5 + (Math.floor(z * 2.5) & 1) * .5), Math.floor(z * 2.5)) + (o.hp - .5) * .05; if (fr(z * 2.5) < .08) o.s *= .65;
        if (z < 1.1) { o.m = 'verd'; o.s = .3 + .2 * vn(a * 3, z * 4); }   // waterline growth
        if (face === 1 && du < 1.05 && z < 2.9) { o.m = du > .9 || z > 2.75 ? 'gold' : 'water'; o.s = du > .9 || z > 2.75 ? .5 : .5 - z * .12; if (o.m === 'water' && z < .5) { o.m = 'glow'; o.s = .4; } return; }   // the doorway: dark water within
        if (fr(a / 2) < .1 && z > 1.1) o.s *= 1.2;   // pilaster lines
      },
      lights: [{ u: DOOR, v: CW, z: .5, col: '#3c88d8', r: 50, a: .55 }, { u: W / 2, v: CW - .1, z: 5.6, col: '#3aa0c0', r: 30, a: .4 }],
    });
  }
})();
