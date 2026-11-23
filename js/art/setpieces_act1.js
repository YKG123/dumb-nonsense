// Lanternwitch — ACT 2 (the Dark Kingdom, old act1 files) SET PIECES (engine: js/setpiece.js).
// Local frame: u along the facade (0..w, left -> right on screen), v away from the player (0 = facade line), z up. 1 unit = 16 px.
// Master palette: plum / indigo night stone, moss, candle amber, blood red.
(function () {
  const LW = window.LW, SP = LW.SP, P = LW.Pat, vn = LW.vn, hash = LW.hash, fr = SP.fr, box = SP.box;
  const reg = LW.Setpiece.reg;
  const STONE = ['#16162a', '#24243e', '#383a58', '#525676', '#727896', '#969cb4', '#bcc2d0'];
  const PLUM = ['#170f20', '#261a30', '#3a2a42', '#544058', '#705a6e', '#927a86', '#b8a0a0'];
  const SLATE = ['#0c0c16', '#161624', '#222234', '#303046', '#42425a'];
  const IRON = ['#08080c', '#121218', '#1e1e28', '#2e2e3c', '#444456'];
  const MOSS = ['#0c1a1c', '#12282a', '#1a3a34', '#28503e', '#3c6a48'];
  const CANDLE = ['#401008', '#802010', '#c04818', '#f08a30', '#ffc860', '#fff0b0'];
  const BLOODGLASS = ['#3a0612', '#6a0c1c', '#a01828', '#d83038', '#f86a50', '#ffb080'];
  // ashlar blocks on a face: a = along, z up
  const ashlar = (a, z, o, m, rows = 3.2, len = 1.4) => { const r = Math.floor(z * rows), off = (r & 1) * .5, id = Math.floor(a / len + off); o.m = m; o.s = .5 + .22 * hash(id, r) + (o.hp - .5) * .05; if (fr(z * rows) < .12 || fr(a / len + off) < .05) o.s *= .62; };
  // crenellated wall top: merlons every `p` along a, notch depth n
  const cren = (a, p = 1.1) => fr(a / p) < .55 ? 1 : 0;
  // slate shingles on a sloped top
  const slate = (o, u, v, z, m) => { const row = Math.floor(z * 6); o.m = m; o.s = .25 + .55 * P.slope(o.x, o.y) * (fr(z * 6) < .22 ? .7 : 1) + .06 * hash(Math.floor(u * 2.5 + row * .5), row) + (o.hp - .5) * .05; };

  // ------------------------------------------------------------------------------------------------ CEMETERY GATE (end of the Dark Forest)
  // Two square gate piers with urns, an iron-railed wall, and behind it the old chapel: a steep slate roof and a needle spire.
  {
    const W = 19, DOOR = 9.5, PIER = [DOOR - 1.7, DOOR + 1.7], CH = [DOOR + .2, 4.2, 8.8];   // chapel: u centre, v0, v1
    const pier = (u, v) => { for (const c of PIER) if (Math.abs(u - c) < .55 && v >= .3 && v < 1.4) return Math.abs(u - c) < .3 && Math.abs(v - .85) < .3 ? 3 : 2.5; return 0; };
    const rail = (u, v) => v >= .7 && v < 1.05 && Math.abs(u - DOOR) > 2.2 && u > .5 && u < W - .5 ? (fr(u * 3.2) < .35 ? 1.7 : .55) : 0;   // low wall + iron bars
    const chapel = (u, v) => { const cu = CH[0]; if (Math.abs(u - cu) < 2.4 && v >= CH[1] && v < CH[2]) return SP.max(2.6, SP.gable(u, v, cu - 2.7, CH[1] - .2, cu + 2.7, CH[2] + .2, 2.4, 5, 'v')); return 0; };
    const spire = (u, v) => { const cu = CH[0], cv = CH[1] + .9, du = Math.abs(u - cu), dv = Math.abs(v - cv); if (du < .9 && dv < .9) { const m = Math.max(du, dv); return m < .75 ? 5.2 + (.75 - m) / .75 * 4.4 : 5.2; } return 0; };
    const graves = (u, v) => v > 1.8 && v < 3.6 && Math.abs(u - DOOR) > 3.5 && fr(u * .55) < .28 && fr(v * .8) < .4 ? .9 : 0;
    reg('cemetery_gate', { zone: 'a1z1', w: W, d: 9.5, door: DOOR, exitV: 1.1,
      ramps: { stone: STONE, plum: PLUM, slate: SLATE, iron: IRON, moss: MOSS, candle: CANDLE, glass: BLOODGLASS, earth: ['#120e1a', '#1e1826', '#2e2434', '#433344', '#5a4654'] },
      emissive: ['candle', 'glass'],
      h(u, v) { if (Math.abs(u - DOOR) < 1.15 && v < 2) return 0; return SP.max(pier(u, v), rail(u, v), chapel(u, v), spire(u, v), graves(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .05) { P.dirt(u, v, o, 'earth'); if (vn(u * 1.5, v * 1.5) > .6) { o.m = 'moss'; o.s *= .9; } return; }
        if (spire(u, v) && z > 5.15) { if (face === 0) slate(o, u, v, z, 'slate'); else { o.m = 'slate'; o.s = .45 + (fr(z * 6) < .2 ? -.15 : 0); } if (z > 9.4) { o.m = 'iron'; o.s = .8; } return; }
        if (chapel(u, v) && z > 2.45) { if (face === 0) { slate(o, u, v, z, 'slate'); return; }
          ashlar(face === 2 ? v : u, z, o, 'plum'); if (face === 1 && z > 2.7 && z < 4.3 && Math.abs(u - CH[0]) < (4.3 - z) * .8) { const d = SP.dist(u, z, CH[0], 3.4); if (d < .55) { o.m = 'glass'; o.s = .35 + .3 * fr(Math.atan2(z - 3.4, u - CH[0]) * 1.27) ; return; } } return; }   // rose window in the gable
        if (chapel(u, v)) { if (face === 0) { o.m = 'plum'; o.s = .4; return; } ashlar(face === 2 ? v : u, z, o, 'plum');
          if (face === 2 && z > .8 && z < 2 && fr(v * .7) > .4 && fr(v * .7) < .7) { o.m = 'candle'; o.s = .3 + .3 * vn(v * 3, z * 3); }
          if (face === 1 && Math.abs(u - CH[0]) < .55 && z < 1.6) { o.m = 'candle'; o.s = .25 + .2 * (1 - z / 1.6); } return; }
        if (graves(u, v)) { o.m = 'stone'; o.s = face === 0 ? .6 : .45 + (o.hp - .5) * .08; if (vn(u * 4, z * 4) > .7) o.m = 'moss'; return; }
        if (rail(u, v)) { if (z > .58) { o.m = 'iron'; o.s = face === 0 ? .7 : .35 + .2 * fr(u * 3.2) ; if (z > 1.55) o.s = .75; return; } ashlar(u, z, o, 'stone', 4, 1); if (vn(u * 2, z * 3) > .66) o.m = 'moss'; return; }
        if (pier(u, v)) { if (face === 0) { o.m = 'stone'; o.s = z > 2.9 ? .75 : .55; return; } if (z > 2.5) { o.m = 'stone'; o.s = .4 + .35 * (1 - Math.abs(fr((face === 2 ? v : u) * 3.3) - .5)); return; }   // urn
          ashlar(face === 2 ? v : u, z, o, 'stone', 3, .8); if (z > 2.25) o.s *= 1.15; if (vn(u * 3, z * 2 + v) > .68 && z < 1.4) o.m = 'moss'; return; }
        o.m = 'stone'; o.s = .4;
      },
      deco: [{ spr: 'prop_candles', u: DOOR - 1.7, v: .05, z: 0 }, { spr: 'prop_deadtree', u: 2.5, v: 3, z: 0 }, { spr: 'prop_grave1', u: W - 3, v: 2.4, z: 0 }],
      lights: [{ u: CH[0], v: CH[1] - .2, z: 1, col: '#ffbe6e', r: 40, a: .5, flick: 1 }, { u: CH[0], v: CH[1] - .3, z: 3.4, col: '#f86a50', r: 30, a: .45 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ CASTLE GATEHOUSE (end of the Graveyard)
  // The curtain wall of the ramparts: crenellated, with two round drum towers under conical slate caps and a portcullis between.
  {
    const W = 23, DOOR = 11.5, TWV = 1.6, TR = 1.9, TU = [DOOR - 3.2, DOOR + 3.2], WV0 = 1, WV1 = 3;
    const drum = (u, v) => { for (const c of TU) { const d = SP.dist(u, v, c, TWV); if (d < TR) return d < TR - .3 ? 4.6 + 3.2 * (1 - d / (TR - .3)) : 4.6 + .5 * cren(Math.atan2(v - TWV, u - c) * 2.2); } return 0; };
    const wall = (u, v) => v >= WV0 && v < WV1 && u > .3 && u < W - .3 ? (v < WV0 + .4 ? 3.3 + .5 * cren(u) : 3.3) : 0;
    const gate = (u, v) => Math.abs(u - DOOR) < 1.2 && v < WV0 + .3;   // a shallow arched recess; the portcullis is its back wall
    const keep = (u, v) => SP.max(box(u, v, DOOR - 3, 4.5, DOOR + 3, 8.5, 6.2), v >= 4.5 && v < 4.9 && Math.abs(u - DOOR) < 3 ? 6.2 + .5 * cren(u, 1) : 0);
    reg('castle_gate', { zone: 'a1z2', w: W, d: 9, door: DOOR, exitV: 1.6,
      ramps: { stone: STONE, plum: PLUM, slate: SLATE, iron: IRON, moss: MOSS, candle: CANDLE, earth: ['#120e1a', '#1e1826', '#2e2434', '#433344', '#5a4654'], blood: ['#1a040a', '#300610', '#500a18', '#7a1020', '#a81c2a'] },
      emissive: ['candle'],
      h(u, v) { if (gate(u, v)) return 0;
        return SP.max(drum(u, v), wall(u, v), keep(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .05) { P.cobble(u, v, o, 'stone', 'moss'); o.s *= .7; return; }
        const dr = TU.map(c => SP.dist(u, v, c, TWV)), di = dr[0] < TR ? 0 : dr[1] < TR ? 1 : -1;
        if (di >= 0) { const d = dr[di], ang = Math.atan2(v - TWV, u - TU[di]);
          if (d < TR - .3 && z > 4.65) { slate(o, u, v, z, 'slate'); if (z > 7.6) { o.m = 'blood'; o.s = .6; } return; }   // conical cap
          if (face === 0) { o.m = 'stone'; o.s = .55; return; }
          ashlar(ang * TR, z, o, 'stone', 3, 1.1); if (fr(z / 1.4) < .25 && fr(ang * 1.6) < .08) { o.m = 'iron'; o.s = .1; }   // arrow slits
          if (vn(ang * 3, z * 1.5) > .7 && z < 2) o.m = 'moss'; return; }
        if (keep(u, v) && z > 3.35) { if (face === 0) { o.m = 'stone'; o.s = .5; return; } ashlar(face === 2 ? v : u, z, o, 'plum', 3, 1.3); if (face === 1 && z > 4 && z < 5.3 && fr((u - DOOR) * .55 + .5) > .35 && fr((u - DOOR) * .55 + .5) < .65) { o.m = 'candle'; o.s = .4 + .2 * vn(u * 2, z * 3); } return; }
        if (gate(u, v)) {   // portcullis in the arch + dark passage
          ashlar(face === 2 ? v : u, z, o, 'stone', 3, .7); return; }
        if (face === 1 && Math.abs(u - DOOR) < 1.2 && v < WV0 + .4) {   // the back of the recess: a pointed arch, portcullis over the dark
          const du = Math.abs(u - DOOR), top = 2.3 + .5 * Math.sqrt(Math.max(0, 1 - du * du / 1.44)); if (z > top) { ashlar(u, z, o, 'stone', 3, .7); if (z < top + .2) o.s = .8; return; }
          o.m = 'iron'; o.s = .04; if (fr(u * 3 + .15) < .28 || fr(z * 2.6) < .2) { o.s = .45 + .2 * fr(z * 2.6); } if (z < .3 && fr(u * 3 + .15) < .28) { o.s = .7; } return; }
        if (face === 0) { o.m = 'stone'; o.s = .5 + .1 * hash(Math.floor(u * 1.1), 1); return; }
        ashlar(face === 2 ? v : u, z, o, 'stone'); if (face === 1 && Math.abs(u - DOOR) < 1.6 && z > 2.6 && z < 3.1) { o.m = 'stone'; o.s = .75; }   // arch voussoirs
        if (vn(u * 1.1, z * 1.4 + 3) > .7 && z < 2.4) { o.m = 'moss'; o.s = o.s * .9; }
        if (face === 1 && z > 2.2 && z < 2.9 && Math.abs(u - DOOR) > 1.4 && Math.abs(u - DOOR) < 1.9) { o.m = 'blood'; o.s = .55; }   // banners beside the gate
      },
      deco: [{ spr: 'prop_brazier', u: DOOR - 1.8, v: -.4, z: 0 }, { spr: 'prop_brazier', u: DOOR + 1.8, v: -.4, z: 0 }],
      lights: [{ u: DOOR, v: WV0 + .6, z: 1, col: '#ff9040', r: 36, a: .45, flick: 1 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ THE KEEP (end of the Ramparts)
  // The face of the Sanguine Halls: a tall gothic front with stepped buttresses, a pointed portal, a great blood-glass rose and
  // twin pinnacles, the roof ridge running back into the dark.
  {
    const W = 19, DOOR = 9.5, FV = 1.2, BU = [DOOR - 4.6, DOOR - 1.8, DOOR + 1.8, DOOR + 4.6];
    const butt = (u, v) => { for (const c of BU) if (Math.abs(u - c) < .4 && v < FV + .2) { if (v < FV - 1.4) return 0; return v < FV - .7 ? 2.6 : 4.4; } return 0; };
    const front = (u, v) => v >= FV && v < 9 && Math.abs(u - DOOR) < 6.3 ? (v < FV + 1.4 ? 5.6 + Math.max(0, 2.4 * (1 - Math.abs(u - DOOR) / 3)) : 5.6) : 0;
    const roof = (u, v) => SP.gable(u, v, DOOR - 6.5, FV + 1.4, DOOR + 6.5, 9.5, 5.6, 8.8, 'v');
    const pin = (u, v) => { for (const c of [DOOR - 5.6, DOOR + 5.6]) { const m = Math.max(Math.abs(u - c), Math.abs(v - FV - .5)); if (m < .7) return 7.2 + (.7 - m) / .7 * 2.6; } return 0; };
    const portal = (u, v) => Math.abs(u - DOOR) < 1 && v >= FV - .1 && v < FV + .8;
    reg('keep_front', { zone: 'a1z3', w: W, d: 10, door: DOOR, exitV: FV + .5,
      ramps: { stone: PLUM, slate: SLATE, iron: IRON, moss: MOSS, glass: BLOODGLASS, candle: CANDLE, earth: ['#120e1a', '#1e1826', '#2e2434', '#433344', '#5a4654'] },
      emissive: ['glass', 'candle'],
      h(u, v) { if (portal(u, v)) return 0; return SP.max(butt(u, v), front(u, v), roof(u, v), pin(u, v)); },
      shade(o, u, v, z, face) {
        if (z < .05) { P.flag(u, v, o, 'stone'); o.s *= .7; return; }
        if (pin(u, v) && z > 7.1) { slate(o, u, v, z, 'slate'); if (face) { o.m = 'stone'; o.s = .5 + (fr(z * 3) < .2 ? -.2 : 0); } return; }
        if (roof(u, v) && z > 5.65 && v > FV + 1.3 && face === 0) { slate(o, u, v, z, 'slate'); return; }
        if (face === 0) { o.m = 'stone'; o.s = .5 + (butt(u, v) ? .1 : 0); return; }
        const a = face === 2 ? v : u; ashlar(a, z, o, 'stone', 3.4, 1);
        if (butt(u, v)) { if (face === 1 && Math.abs(z - 2.6) < .12) o.s = .85; return; }
        if (face !== 1 || v > FV + 1.5) return;
        const du = Math.abs(u - DOOR);
        // pointed portal: dark, a sliver of candle light at the threshold
        if (portal(u, v) || (du < 1.25 && z < 2.1 - Math.pow(du / 1.25, 2) * .9 + .9 * (du < 1.05 ? 1 : 0) && v > FV - .05)) { if (du > 1.02) { o.m = 'stone'; o.s = .78; return; } o.m = 'iron'; o.s = .06; if (z < .25) { o.m = 'candle'; o.s = .35; } return; }
        // rose window
        const rz = 4.3, rd = SP.dist(u, z, DOOR, rz); if (rd < 1.35) { if (rd > 1.18) { o.m = 'stone'; o.s = .78; return; } const ang = Math.atan2(z - rz, u - DOOR), sp = fr(ang / (Math.PI * 2) * 12); if (sp < .12 || Math.abs(rd - .6) < .07) { o.m = 'stone'; o.s = .45; return; } o.m = 'glass'; o.s = .3 + .45 * (1 - rd / 1.2) + .1 * vn(u * 4, z * 4); return; }
        // lancet windows in the bays
        if (du > 2.4 && du < 4 && z > 1.6 && z < 4 - Math.pow((du - 3.2) / .5, 2) * .3) { if (Math.abs(du - 3.2) < .35) { o.m = 'glass'; o.s = .25 + .2 * vn(u * 3, z * 2); return; } }
        if (vn(u * 1.2, z * 1.6 + 7) > .72 && z < 1.8) { o.m = 'moss'; }
      },
      deco: [{ spr: 'prop_banner_red', u: DOOR - 3.2, v: FV - .3, z: 0 }, { spr: 'prop_banner_red', u: DOOR + 3.2, v: FV - .3, z: 0 }],
      lights: [{ u: DOOR, v: FV - .1, z: 4.3, col: '#f86a50', r: 60, a: .5 }, { u: DOOR, v: FV + .3, z: .4, col: '#ffbe6e', r: 30, a: .5, flick: 1 }],
    });
  }

  // ------------------------------------------------------------------------------------------------ THRONE DOORS (end of the Sanguine Halls)
  // Marble wall, a pair of colossal red-lacquered doors bound in gold, two kneeling stone guardians, braziers, the carpet running in.
  {
    const W = 17, DOOR = 8.5, FV = 1.6;
    const MARBLE = ['#0e0a18', '#181226', '#261c38', '#382a4e', '#4e3e66', '#6a5a82', '#8c7ea0', '#b4a8c0'];
    const statue = (u, v) => { for (const c of [DOOR - 3.4, DOOR + 3.4]) { const d = SP.dist(u, v, c, FV - .6); if (d < .75) return d < .45 ? 2.9 + (d < .25 ? .35 : 0) : 1.1; } return 0; };
    const wall = (u, v) => v >= FV && v < 5 ? (Math.abs(u - DOOR) < 2.2 && v < FV + .5 ? 6.4 + (Math.abs(u - DOOR) < 1.6 ? .7 : 0) : 5) : 0;
    const doorway = (u, v) => Math.abs(u - DOOR) < 1.5 && v >= FV - .05 && v < FV + .35;
    reg('throne_doors', { zone: 'a1z4', w: W, d: 5.5, door: DOOR, exitV: FV - .45,
      ramps: { marble: MARBLE, gold: ['#3a2410', '#644218', '#94682a', '#c49440', '#e8c060', '#fce8a0'], lacq: ['#1a040a', '#300610', '#500a18', '#7a1020', '#a81c2a', '#d83a3c'],
        carpet: ['#2a0610', '#480a18', '#6c1020', '#941a2a', '#bc2a36', '#de4a48'], candle: CANDLE },
      emissive: ['candle'],
      h(u, v) { if (doorway(u, v)) return .02; return SP.max(statue(u, v), wall(u, v)); },
      shade(o, u, v, z, face) {
        const du = Math.abs(u - DOOR);
        if (z < .06 && !statue(u, v)) { if (du < 1.3) { o.m = 'carpet'; o.s = du > 1.1 ? .75 : .45 + (o.hp - .5) * .06; return; } P.tiles(u, v, o, 'marble', null, 1); return; }
        if (statue(u, v)) { o.m = 'marble'; o.s = face === 0 ? .7 : .45 + .3 * (1 - Math.abs(fr(z * 1.7) - .5)) + (o.hp - .5) * .05; if (z < 1.15 && face) { o.m = 'gold'; o.s = .35; } return; }
        if (face === 0) { o.m = z > 5.5 ? 'gold' : 'marble'; o.s = .55; return; }
        if (face === 1 && du < 1.5 && v < FV + .5) {   // the doors
          if (du > 1.32 || z > 5.9 || Math.abs(u - DOOR) < .05) { o.m = 'gold'; o.s = .65 + .2 * fr(z * 2); return; }
          o.m = 'lacq'; o.s = .45 + (fr(z * .8) < .1 || fr(du * 1.4) < .1 ? .3 : 0) + (o.hp - .5) * .05;
          if (Math.abs(z - 2.4) < .18 && Math.abs(du - .35) < .18) { o.m = 'gold'; o.s = .85; }   // ring pulls
          return; }
        if (face === 1 && du < 2.2 && z > 5) { o.m = 'gold'; o.s = .4 + .3 * fr(u * 2); return; }
        o.m = 'marble'; o.s = .5 + .12 * vn(u * 1.5, z * 1.5) + (o.hp - .5) * .05; if (fr(z / 1.25) < .05 || fr(u * .5) < .03) o.s *= .7;
        if (fr(u / 2.2) < .14) { o.s = .65; if (face === 1 && Math.abs(z - 4.6) < .12) { o.m = 'gold'; o.s = .7; } }   // pilasters
      },
      deco: [{ spr: 'prop_brazier', u: DOOR - 2, v: FV - .9, z: 0 }, { spr: 'prop_brazier', u: DOOR + 2, v: FV - .9, z: 0 }],
      lights: [{ u: DOOR, v: FV - .3, z: 3, col: '#ffbe6e', r: 50, a: .35 }],
    });
  }
})();
