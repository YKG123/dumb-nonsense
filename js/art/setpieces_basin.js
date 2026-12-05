// Lanternwitch — ACT 1 (Basin) SET PIECES: the front of the next area, sculpted behind each campaign exit (engine: js/setpiece.js).
// Local frame: u along the facade (0..w, left -> right on screen), v away from the player (0 = facade line), z up. 1 unit = 16 px.
(function () {
  const LW = window.LW, SP = LW.SP, P = LW.Pat, vn = LW.vn, hash = LW.hash, fr = SP.fr, box = SP.box, inR = SP.inR;
  const reg = LW.Setpiece.reg;

  // ------------------------------------------------------------------------------------------------ HEAD LODGE (end of Jong Ai)
  // A big log lodge with a steep shingled gable, a stone chimney, glowing windows, a dark doorway between two porch posts.
  // The blight has got into it: web sheets in the corners, a sickly glow inside.
  {
    const W = 17, D0 = 2.2, D1 = 10.5, EAVE = 2.5, RIDGE = 5.4, DOOR = 8.5;
    const roof = (u, v) => SP.gable(u, v, .4, D0 - .5, W - .4, D1 + .5, EAVE - .2, RIDGE, 'u');
    const hall = (u, v) => box(u, v, 1, D0, W - 1, D1, EAVE);
    const doorway = (u, v) => Math.abs(u - DOOR) < 1.1 && v >= D0 - .01 && v < D0 + 1;      // recessed opening, walkable
    const chim = (u, v) => box(u, v, 3, 5.2, 4.4, 6.6, RIDGE + .9);
    const post = (u, v) => (Math.abs(u - (DOOR - 2.3)) < .22 || Math.abs(u - (DOOR + 2.3)) < .22) && Math.abs(v - .55) < .22 ? 2.3 : 0;
    const wing = (u, v) => SP.max(SP.gable(u, v, 0, D0 + 1.2, 3.4, D1 - .8, 1.7, 3, 'v'), SP.gable(u, v, W - 3.4, D0 + 1.2, W, D1 - .8, 1.7, 3, 'v'));
    reg('lodge_front', { zone: 'jongai', w: W, d: 11, door: DOOR, exitV: D0 + .45,
      kind: (u, v, h) => v < 1 && Math.abs(Math.abs(u - DOOR) - 2.3) < .5 ? 'wall' : null,   // the porch posts block their cells
      ramps: {
        log: ['#120806', '#22100a', '#341a10', '#4a2816', '#62381e', '#7c4a28', '#986034'],
        shingle: ['#0c0a0e', '#16121a', '#221c24', '#2e2630', '#3c323a', '#4c4046'],
        stone: ['#121016', '#1e1a20', '#2c282c', '#3e383a', '#544c4a', '#6c625c'],
        plank: ['#1a0e0c', '#2c1810', '#442414', '#5e341c', '#7a4826', '#965e32'],
        blight: ['#16121c', '#26202e', '#3a3244', '#524a5c', '#6e6676', '#8c8492'],
        moss: ['#0c1416', '#142420', '#1e3428', '#2c4630', '#3e5a36'],
        lamp: ['#401008', '#802010', '#c04818', '#f08a30', '#ffc860', '#fff0b0'],
        dark: ['#040203', '#0a0505', '#120a08', '#1c100c'],
      },
      emissive: ['lamp'],
      h(u, v) {
        if (doorway(u, v)) return 0;
        if (v < D0) { if (v < 1.2 && Math.abs(u - DOOR) < 3) return post(u, v); return v > D0 - .5 && u > .4 && u < W - .4 ? .12 : post(u, v); }
        return SP.max(hall(u, v), roof(u, v) * (u > 1 && u < W - 1 ? 1 : 0), chim(u, v), wing(u, v));
      },
      shade(o, u, v, z, face) {
        if (doorway(u, v) && z < 2) { o.m = 'dark'; o.s = .3 + .2 * (v - D0); if (face === 1 && v > D0 + .9) { o.m = 'lamp'; o.s = .15 + .2 * vn(u * 3, z * 2) * (1 - z / 2); } return; }
        if (chim(u, v) && z > EAVE - .1) { P.brick(face === 2 ? v : u, z, o, 'stone'); if (face === 0) { o.m = 'dark'; o.s = .4; } return; }
        if (face === 0) {   // roofs: shingle courses down the slope, lit by the slope
          if (z > EAVE - .3) { const sl = P.slope(o.x, o.y), row = Math.floor(z * 5); o.m = 'shingle'; o.s = .25 + .55 * sl * (fr(z * 5) < .2 ? .7 : 1) + .08 * hash(Math.floor(u * 2 + row * .5), row) + (o.hp - .5) * .05;
            if (vn(u * .7 + 3, v * .7) > .72) { o.m = 'moss'; o.s = o.s * .8 + .05; } if (Math.abs(z - RIDGE) < .12) o.s += .15; return; }
          if (v < D0) { P.planks(u, v, o, 'plank'); o.s *= .8; return; }
          o.m = 'log'; o.s = .5; return; }
        if (post(u, v)) { o.m = 'log'; o.s = .55 + .2 * fr(u * 4); return; }
        if (v < D0 && z < .2) { P.planks(u, z * 4, o, 'plank'); return; }
        // log walls: horizontal logs .4 tall with round shading, notched corners
        const a = face === 2 ? v : u, lz = z / .42, lf = fr(lz);
        o.m = 'log'; o.s = .35 + .5 * Math.sin(lf * Math.PI) * (lf < .5 ? 1.1 : .85) + .06 * vn(a * 2, Math.floor(lz) * 3.1) + (o.hp - .5) * .04;
        if (face === 1 && z < EAVE) {   // windows either side of the door: warm, cross-barred
          const wl = Math.abs(u - DOOR); if (wl > 2.6 && wl < 6.4 && z > .9 && z < 1.85) { const wu = fr((u - DOOR + 20) / 1.9); if (wu > .18 && wu < .82) {
            o.m = 'lamp'; o.s = .45 + .35 * vn(u * 1.3, z * 2) - (Math.abs(wu - .5) < .04 || Math.abs(z - 1.37) < .04 ? .4 : 0); return; } } }
        if (face === 1 && Math.abs(u - DOOR) < 1.35 && Math.abs(u - DOOR) > 1.05 && z < 2.1) { o.m = 'plank'; o.s = .7; return; }   // door frame
      },
      deco: [{ spr: 'prop_antlers', u: DOOR, v: D0 - .05, z: 2.55, dk: .6 }, { spr: 'prop_web', u: 1.5, v: D0 - .2, z: 0 }, { spr: 'prop_web', u: W - 1.6, v: D0 - .2, z: 0 }],
      lights: [{ u: DOOR, v: D0 + .6, z: .8, col: '#ff8a40', r: 46, a: .55, flick: 1 }, { u: DOOR - 4.5, v: D0 - .3, z: 1.4, col: '#ffb060', r: 30, a: .4 }, { u: DOOR + 4.5, v: D0 - .3, z: 1.4, col: '#ffb060', r: 30, a: .4 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ MAU SUNG REACTOR (end of the Fields of Regret)
  // The plant's perimeter block with a huge blast door (hazard chevrons), and behind it two hyperboloid cooling towers and the
  // reactor dome. The towers' mouths glow with the sick green-cyan of the coolant.
  {
    const W = 21, DOOR = 10.5, FW = 3.2;   // front block depth
    const T1 = [4.6, 9.2, 3.6], T2 = [16.6, 10.4, 3.3], DM = [10.6, 8.2, 3.4];   // towers [u, v, waist radius], dome [u, v, r]
    // hyperboloid cooling tower: outer wall rises from the base radius rb to the waist; the mouth is a thin rim around a deep throat
    // (a heightfield cannot overhang, so the flare above the waist is left out: the shell rises steep from a concave skirt)
    const tower = (u, v, T, H) => { const d = SP.dist(u, v, T[0], T[1]), rw = T[2], rb = rw * 1.42; if (d >= rb) return 0;
      if (d > rw) { const t = (d - rw) / (rb - rw); return H * Math.pow(1 - t, 1.7); }
      return d > rw - .4 ? H + .2 : H - 3.6; };
    const dome = (u, v) => SP.dome(u, v, DM[0], DM[1], DM[2], 2.4, 2.4) || 0;
    const block = (u, v) => { if (v < 0 || v >= FW || u < .5 || u >= W - .5) return 0; if (Math.abs(u - DOOR) < 1.6 && v < 1.1) return 0;   // door recess
      const tw = Math.abs(u - DOOR) < 2.6 ? 3.6 : 2.6; return tw + (Math.abs(u - DOOR) < 2.6 && v > 1.6 ? .0 : 0); };
    const stack = (u, v) => SP.cyl(u, v, 13.6, 12.6, .55, 8.6);
    reg('reactor_gate', { zone: 'quarantine', w: W, d: 14.5, door: DOOR, exitV: .55,
      ramps: {
        concrete: ['#121418', '#1e2126', '#2c3036', '#3e434a', '#545a60', '#6c7278', '#888c90', '#a8aaa8'],
        tower: ['#16181a', '#24272a', '#34383a', '#484c4c', '#5e6260', '#787a76', '#949488'],
        steel: ['#0e1014', '#1a1e24', '#2a3038', '#3c4450', '#525c6a', '#6c7886'],
        hazard: ['#2a2008', '#5a4810', '#9a7c18', '#d8b028', '#f0d040'],
        stain: ['#141208', '#22200c', '#343212', '#4a4618'],
        cool: ['#04100e', '#08201c', '#0e3a30', '#18584a', '#2a806a', '#50b098', '#a0f0d8'],
        red: ['#300808', '#601010', '#a02018', '#e04030', '#ff8060'],
        dark: ['#050608', '#0a0c10', '#101318', '#161a20'],
      },
      emissive: ['cool', 'red'],
      h(u, v) { return SP.max(block(u, v), tower(u, v, T1, 8.6), tower(u, v, T2, 7.6), dome(u, v), stack(u, v), v > FW && v < FW + 1.4 && u > 2 && u < W - 2 ? 1.6 : 0); },
      shade(o, u, v, z, face) {
        const t1 = SP.dist(u, v, T1[0], T1[1]), t2 = SP.dist(u, v, T2[0], T2[1]);
        // tower mouths: the coolant glow inside the throat
        if (face === 0 && ((t1 < T1[2] - .35 && z > 4.5) || (t2 < T2[2] - .35 && z > 3.8))) { o.m = 'cool'; const dd = (t1 < T1[2] ? t1 / T1[2] : t2 / T2[2]); o.s = .55 - .45 * dd + .2 * vn(u * 1.7, v * 1.7); if (dd > .8) { o.m = 'dark'; o.s = .5; } return; }
        if (face && ((t1 < T1[2] - .4 && z > 3) || (t2 < T2[2] - .4 && z > 3))) { o.m = 'cool'; o.s = Math.max(0, .5 - (8 - z) * .12) + .1 * vn(u * 3, z * 2); o.raw = 1; if (o.s < .12) { o.m = 'dark'; o.s = .4; } return; }   // the throat
        if ((t1 < T1[2] * 1.42 && z > .3 && v > FW + .5) || (t2 < T2[2] * 1.42 && z > .3 && v > FW + .5)) {   // tower shells: panel rings + rain streaks
          const T = t1 < T1[2] * 1.42 ? T1 : T2, ang = Math.atan2(v - T[1], u - T[0]);
          o.m = 'tower'; o.s = (face === 0 ? .35 + .5 * P.slope(o.x, o.y) : .62) + (fr(z * 1.6) < .08 ? -.18 : 0) - .14 * vn(ang * 9, z * .4) * (z / 7) + (o.hp - .5) * .05;
          if (face === 0 && SP.dist(u, v, T[0], T[1]) > T[2] - .4 && SP.dist(u, v, T[0], T[1]) < T[2] + .1) { o.m = 'concrete'; o.s = .8; }
          if (z > 6.4 && z < 6.8 && face) { o.m = 'red'; o.s = fr(ang * 2) < .1 ? .8 : o.s * .2 + .1; if (o.m === 'red' && o.s < .5) o.m = 'tower'; }
          return; }
        if (dome(u, v) && z > 2.3) { o.m = 'concrete'; o.s = .3 + .55 * P.slope(o.x, o.y) + (fr(z * 2.4) < .1 ? -.1 : 0); return; }
        if (stack(u, v)) { o.m = 'steel'; o.s = face === 0 ? .3 : .55 + (fr(z * 1.2) < .14 ? -.2 : 0); if (z > 7.9) { o.m = fr(z * 3) < .5 ? 'red' : 'concrete'; o.s = .7; } return; }
        // front block
        const ad = Math.abs(u - DOOR);
        if (face === 0) { o.m = 'concrete'; o.s = .42 + .1 * vn(u * 2, v * 2) + (o.hp - .5) * .05; if (fr(u * .5) < .05) o.s *= .7; if (z < .2) { P.tiles(u, v, o, 'concrete'); o.s *= .8; if (ad < 1.6) { o.m = 'hazard'; o.s = fr((u + v) * 1.2) < .5 ? .7 : .15; } } return; }
        if (ad < 1.6 && v > 1.05) {   // the blast door: steel slab, hazard chevrons along the foot, a red warning lamp strip
          o.m = 'steel'; o.s = .45 + (fr(u * 1.5) < .06 ? -.2 : 0) + (o.hp - .5) * .05;
          if (z < .55) { o.m = 'hazard'; o.s = fr(u * 1.4 + z * 1.4) < .5 ? .8 : .1; }
          if (Math.abs(u - DOOR) < .03) o.s = .1;
          if (z > 2.55 && z < 2.75) { o.m = 'red'; o.s = .55 + .3 * fr(u); }
          return; }
        if (ad < 1.6) { o.m = 'concrete'; o.s = .35; if (z > 3.2) { o.m = 'hazard'; o.s = fr(u * 1.4 - z * 1.4) < .5 ? .75 : .12; } return; }   // recess walls
        o.m = 'concrete'; o.s = .55 + .08 * hash(Math.floor((face === 2 ? v : u) * 1.2), Math.floor(z * 1.6)) + (o.hp - .5) * .05;
        if (fr(z * 1.6) < .05 || fr((face === 2 ? v : u) * 1.2) < .04) o.s *= .72;   // panel seams
        if (vn(u * 1.3, z * .8 + 5) > .64 && z < 1.6) { o.m = 'stain'; o.s = .5 + .2 * vn(u * 4, z * 4); }
        if (ad < 2.6 && z > 3.25 && z < 3.45) { o.m = 'hazard'; o.s = .7; }
        if (face === 1 && ad > 3 && ad < 9 && z > 1.6 && z < 2.1 && fr(u * .7) < .5) { o.m = 'cool'; o.s = .35 + .15 * vn(u * 3, z); }   // slit windows
      },
      deco: [{ spr: 'prop_sodium', u: DOOR - 2.2, v: -.3, z: 0 }, { spr: 'prop_sodium', u: DOOR + 2.2, v: -.3, z: 0 }, { spr: 'prop_radbarrel', u: DOOR + 4.4, v: -.6, z: 0 }, { spr: 'prop_radbarrel', u: DOOR + 5, v: -1.1, z: 0 }, { spr: 'prop_pipes', u: 3, v: -.4, z: 0 }],
      lights: [{ u: T1[0], v: T1[1], z: 6.5, col: '#50e0b0', r: 70, a: .5 }, { u: T2[0], v: T2[1], z: 5.8, col: '#50e0b0', r: 60, a: .45 }, { u: DOOR, v: .9, z: 2.7, col: '#ff4030', r: 34, a: .6, flick: 1 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ TWILIGHT ENCAMPMENT GATE (end of the Basin)
  // A sharpened-log palisade with a gatehouse: two lookout towers with plank roofs either side of an open gate, torches lit.
  // Through the gap you can see the camp's tents.
  {
    const W = 21, DOOR = 10.5, PV0 = 1, PV1 = 1.9, TW = [DOOR - 2.6, DOOR + 2.6];
    const stakes = (u, v) => v >= PV0 && v < PV1 && Math.abs(u - DOOR) > 1.2 ? 2.1 + .35 * (1 - Math.abs(fr(u * 2.2) - .5) * 2) + .15 * hash(Math.floor(u * 2.2), 3) : 0;
    const tower = (u, v) => { for (const c of TW) { if (Math.abs(u - c) < 1 && v >= .6 && v < 2.6) return 3.6 + (Math.abs(u - c) < .8 && v > .75 && v < 2.45 ? SP.hip(u, v, c - 1.05, .55, c + 1.05, 2.65, .05, 1.1) : 0); } return 0; };
    const tent = (u, v, cu, cv) => { const du = Math.abs(u - cu), dv = Math.abs(v - cv); return du < 1.3 && dv < 1.1 ? 1.5 * (1 - du / 1.3) : 0; };
    reg('camp_gate', { zone: 'basin', w: W, d: 7, door: DOOR, exitV: 1.4,
      ramps: {
        log: ['#100a0a', '#1e1410', '#2e1e16', '#42301e', '#5a4228', '#745834', '#907040'],
        roof: ['#0e0c10', '#1a1618', '#2a2222', '#3a302c', '#4c3e36'],
        canvas: ['#14141c', '#22222c', '#34343e', '#4a4a50', '#646262', '#828078'],
        mud: ['#0c0c12', '#16161e', '#22222a', '#30302e', '#403e38'],
        fire: ['#401008', '#802010', '#c04818', '#f08a30', '#ffd070', '#fff4c0'],
      },
      emissive: ['fire'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.2 && v < 3) return 0; return SP.max(stakes(u, v), tower(u, v), tent(u, v, DOOR - 3.5, 5), tent(u, v, DOOR + 3.2, 5.4), tent(u, v, DOOR + .2, 6)); },
      shade(o, u, v, z, face) {
        if (v > PV1 + .2 && z > .05 && !tower(u, v)) { o.m = 'canvas'; o.s = face === 0 ? .25 + .6 * P.slope(o.x, o.y) : .5; if (fr(u * 1.3) < .08) o.s *= .7; return; }   // tents behind the wall
        if (z < .05) { P.dirt(u, v, o, 'mud'); return; }
        const tw = tower(u, v);
        if (tw && z > 3.55) { const row = Math.floor(z * 6); o.m = 'roof'; o.s = .25 + .5 * P.slope(o.x, o.y) * (fr(z * 6) < .25 ? .7 : 1) + .05 * hash(Math.floor(u * 3), row); return; }
        if (face === 0) { o.m = 'log'; o.s = tw ? .45 : .3 + .4 * (1 - Math.abs(fr(u * 2.2) - .5) * 2); return; }
        if (tw) { P.planks(face === 2 ? v : u, z * 1.1, o, 'log'); if (face === 1 && z > 2.6 && z < 3.2 && fr(u * 1.2) > .3) { o.m = 'roof'; o.s = .1; } return; }   // lookout slit
        const a = face === 2 ? v : u, sf = fr(a * 2.2); o.m = 'log'; o.s = .3 + .45 * Math.sin(sf * Math.PI) + .06 * vn(a * 9, z * 2) + (o.hp - .5) * .05; if (z > 1.5 && z < 1.7) o.s *= .55;   // lashing rope
      },
      deco: [{ spr: 'prop_banner_red', u: TW[0], v: .4, z: 0 }, { spr: 'prop_banner_red', u: TW[1], v: .4, z: 0 }],
      lights: [{ u: DOOR - 1.6, v: .5, z: 1.6, col: '#ff9a40', r: 40, a: .6, flick: 1 }, { u: DOOR + 1.6, v: .5, z: 1.6, col: '#ff9a40', r: 40, a: .6, flick: 1 }, { u: DOOR, v: 4.5, z: .5, col: '#ffb060', r: 50, a: .4, flick: 1 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ CONTAINMENT SHAFT (end of the Reactor)
  // The demon is under the reactor: a ring-walled shaft in the floor, black all the way down, a violet breath rising out of it.
  // Two crane pylons stand over it; a flight of steps is cut through the collar and drops into the dark.
  {
    const W = 17, DOOR = 8.5, C = [8.5, 5.2], R0 = 3.4, R1 = 4.2;
    const pyl = (u, v) => (Math.abs(u - (C[0] - 5.4)) < .6 || Math.abs(u - (C[0] + 5.4)) < .6) && Math.abs(v - C[1]) < .6 ? 5.2 : 0;
    const stairs = (u, v) => Math.abs(u - DOOR) < 1 && v >= .4 && v < C[1] - R0 + 1.2;
    reg('reactor_shaft', { zone: 'reactor', w: W, d: 10.5, door: DOOR, exitV: .5,
      kind: (u, v, h) => h < -.15 ? 'pit' : null,
      ramps: {
        concrete: ['#121418', '#1e2126', '#2c3036', '#3e434a', '#545a60', '#6c7278', '#888c90'],
        steel: ['#0e1014', '#1a1e24', '#2a3038', '#3c4450', '#525c6a', '#6c7886'],
        hazard: ['#2a2008', '#5a4810', '#9a7c18', '#d8b028', '#f0d040'],
        abyss: ['#000000', '#030206', '#07040e', '#0e0818', '#1a0e2a'],
        breath: ['#0c0618', '#1c0e34', '#34185a', '#5a2c8c', '#8c58c8', '#c8a0f0'],
        red: ['#300808', '#601010', '#a02018', '#e04030', '#ff8060'],
      },
      emissive: ['breath', 'red'],
      h(u, v) { const d = SP.dist(u, v, C[0], C[1]);
        if (stairs(u, v)) return SP.down(v, .4, C[1] - R0 + 1.2, 1, 5);
        if (d < R0) return -1;
        if (d < R1) return 1.1;
        return SP.max(pyl(u, v), d < R1 + .6 ? .12 : 0); },
      shade(o, u, v, z, face) { const d = SP.dist(u, v, C[0], C[1]);
        if (stairs(u, v)) { o.m = 'concrete'; o.s = face ? .3 : .55 + z * .4; if (face === 0 && fr(v * 4.2) < .18) o.s *= .6; if (Math.abs(Math.abs(u - DOOR) - .9) < .1) { o.m = 'hazard'; o.s = .7; } return; }
        if (d < R0 + .02 && z < -.3 && face === 0) { o.m = 'abyss'; o.s = .4 - .3 * (1 - d / R0); if (vn(u * 1.3, v * 1.3) > .6) { o.m = 'breath'; o.s = .2 + .3 * (vn(u * 1.3, v * 1.3) - .6) * 3; } return; }
        if (z < 0) { o.m = 'abyss'; o.s = .45 + z * .3; if (fr(z * 3) < .15) { o.m = 'breath'; o.s = .25; } return; }   // shaft walls going down
        if (pyl(u, v)) { o.m = 'steel'; o.s = face === 0 ? .5 : .55 + (fr(z * 2.5) < .2 ? -.25 : 0) + (fr((u + v) * 3 + z * 3) < .12 ? .15 : 0); if (face === 0) { o.m = 'steel'; o.s = .45 + (SP.dist(u, v, Math.round(u - .5) + .5, C[1]) < .22 ? 0 : 0); if (Math.hypot(Math.abs(u - C[0]) - 5.4, v - C[1]) < .22) { o.m = 'red'; o.s = .9; } } else if (z > 4.7 && z < 4.95) { o.m = 'red'; o.s = .7; } return; }
        if (d < R1 && z > .05) { o.m = 'concrete'; o.s = face === 0 ? .55 + .1 * vn(u * 3, v * 3) : .5 + (fr(z * 3) < .1 ? -.15 : 0); if (face === 0 && d > R1 - .3) { o.m = 'hazard'; o.s = fr(Math.atan2(v - C[1], u - C[0]) * 5) < .5 ? .75 : .1; } return; }
        P.tiles(u, v, o, 'concrete'); o.s *= .8; if (d < R1 + .6) { o.m = 'hazard'; o.s = .3; }
      },
      lights: [{ u: C[0], v: C[1], z: 0, col: '#8c58e8', r: 90, a: .55 }, { u: C[0] - 5.4, v: C[1], z: 5.2, col: '#ff4030', r: 22, a: .7, flick: 1 }, { u: C[0] + 5.4, v: C[1], z: 5.2, col: '#ff4030', r: 22, a: .7, flick: 1 }],
    });
  }
})();
