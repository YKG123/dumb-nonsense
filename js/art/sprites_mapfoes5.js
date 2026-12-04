// Lanternwitch — MAP FOES batch 3b sprites: monsters + rulers of Seedbed, Shadow Village, Crystal Dust (shardfield), Gap (subspace),
// Quarry (sunquarry), Astral Plane (timerift), Inferno (torment), Undergrowth, Abstract (vaporwave).
// Data js/data/foes_maps5.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 walk, 2 attack.
// g.l(x0,y0,x1,y1,c,th): th is 1 (double width) or a second colour char, never a number > 1.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));
  const cs = Math.cos, sn = Math.sin;
  // a simple walking body for the humanoids: legs (two frames), returns nothing
  const legs = (g, x, y, h, c, s) => { g.r(x, y, 2, h, c).r(x + 4, y, 2, h - s, c); };

  // ================================================================ SEEDBED: teal goo, eyes, toothed mouths, web
  const SB = { k: '#020a08', x: '#000000', G: '#8ae0c4', g: '#2e9076', h: '#0c3a30', E: '#ffffff', e: '#a0ff80', q: '#1a7a1a',
    M: '#ff8090', m: '#a01826', n: '#3a0408', T: '#fff4dc', t: '#d8ccaa', W: '#f4fff8', w: '#98aaa0', v: '#3a4440' };
  const eye = (g, x, y, r, look) => { g.e(x, y, r, r, 'E'); g.e(x + (look || 0), y, r * .55, r * .55, 'e'); g.px(x + (look || 0), y, 'x'); };
  // a blob of goo with one eye (swarm)
  R('sb_blob', F(12, 10, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 6 + s * .5, 5.5 + s * .5, 3.8 - s * .5, 'Ggh'); eye(g, 5, 5, 1.8, -.5); g.px(10, 9, 'g').px(2, 9, 'h'); g.o('k'); }), SB, { glow: 'e' });
  // an eye on a stalk, rooted in the goo (turret)
  R('sb_eye', F(12, 22, 3, (g, f) => { const w = sn(f * 2) * 1.5; g.e(6, 19, 5.5, 3, 'Ggh'); g.l(6, 18, 6 + w, 8, 'g', 1); g.px(7 + w, 12, 'G');
    eye(g, 6 + w, 5, 4.4, f === 2 ? -1.5 : -.8); g.px(3 + w, 3, 'M').px(9 + w, 7, 'M'); g.o('k'); }), SB, { glow: 'e' });
  // a mound of goo that is mostly a mouth (melee)
  R('sb_maw', F(18, 18, 3, (g, f) => { const at = f === 2, s = f === 1 ? 1 : 0; g.e(9, 10 + s * .5, 8, 7, 'Ggh');
    g.e(7, 11, 5.5, at ? 4.5 : 2.5, 'n'); for (let x = 3; x < 12; x += 2) { g.px(x, at ? 7 : 9, 'T'); g.px(x + 1, at ? 15 : 13, 'T'); } eye(g, 13, 4, 1.6, -.4); eye(g, 9, 3, 1.2, -.3); g.o('k'); }), SB);
  // a pale web spinner that lobs balls of silk (lobber)
  R('sb_spinner', F(18, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0; for (let k = 0; k < 4; k++) { const x = 4 + k * 3; g.l(x, 7, x - 3, 13 - ((k + s) & 1), 'w').l(x, 7, x - 1, 1 + ((k + s) & 1), 'w'); }
    g.e(13, 7, 4, 3.4, 'Wwv'); g.l(10, 5, 16, 9, 'v'); g.e(7, 7, 3.4, 3, 'Wwv'); for (const [x, y] of [[5, 6], [6, 5], [5, 8]]) g.px(x, y, 'e');
    if (f === 2) g.e(16, 2, 2, 2, 'W'); g.o('k'); }), SB, { glow: 'e' });
  // THE SEED MOTHER: a mountain of teal goo covered in eyes that all follow you, a toothed maw, tendrils, seed pods
  R('boss_seedmother', F(58, 52, 3, (g, f) => { const at = f === 2, s = f === 1 ? 1 : 0;
    for (const [x0, d] of [[6, -1], [52, 1]]) for (let y = 30; y < 52; y++) g.r(x0 + d * sn(y * .3 + f) * 3 + d * (y - 30) * .2, y, 2, 1, 'h');
    g.e(29, 32, 27, 19 + s * .5, 'Ggh'); g.e(29, 30, 20, 13, 'G'); g.e(29, 32, 27, 19, 'Ggh');
    for (const [x, y] of [[10, 36], [48, 38], [14, 46], [44, 47]]) { g.e(x, y, 2.6, 3.2, 'M'); g.px(x - 1, y - 1, 'T'); }
    for (const [x, y, r] of [[12, 26, 2], [44, 24, 2.4], [20, 20, 1.6], [38, 18, 1.8], [8, 34, 1.4], [50, 31, 1.6], [16, 40, 1.4], [42, 40, 1.8], [33, 26, 1.2], [24, 27, 1.2]]) eye(g, x, y, r, -r * .3);
    eye(g, 29, 16, at ? 7 : 6, -1.5); g.px(24, 12, 'M').px(34, 19, 'M');
    g.e(29, 37, 11, at ? 7 : 4, 'n'); for (let x = 20; x < 39; x += 3) { g.p([[x, at ? 31 : 34], [x + 2, at ? 31 : 34], [x + 1, at ? 34 : 36]], 'T'); g.p([[x + 1, at ? 43 : 41], [x + 3, at ? 43 : 41], [x + 2, at ? 40 : 39]], 'T'); }
    g.o('k'); }), SB, { glow: 'e', light: ['#40f080', 50, .35] });

  // ================================================================ SHADOW VILLAGE: midnight blue, lamplight yellow
  const SV = { k: '#04060e', x: '#000000', N: '#8090ff', n: '#2a3490', d: '#0a1040', Y: '#fffcd0', y: '#ffd860', q: '#c08a20',
    F: '#5a5a7a', f: '#24243a', W: '#ffffff', S: '#c8c0e0', s: '#8a80a8', R: '#ff4040', D: '#141420' };
  // a night crow (swarm)
  R('sv_crow', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0; g.p([[7, 5], [1, 1 + s * 4], [4, 7]], 'f'); g.p([[8, 5], [14, 1 + s * 4], [11, 7]], 'F');
    g.e(7, 6, 3.5, 2.5, 'Fff'); g.p([[1, 6], [4, 5], [4, 7]], 'y'); g.px(4, 5, 'y'); g.p([[10, 6], [13, 8], [10, 8]], 'f'); g.o('k'); }), SV, { fly: 9 });
  // a black alley cat with lamp-yellow eyes (leaper)
  R('sv_cat', F(16, 12, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(13, 6, 16, at ? 4 : 1 + s, 'f'); if (at) { g.e(8, 6, 7, 2.6, 'f'); g.l(2, 7, -1, 9, 'f').l(13, 7, 15, 10, 'f'); }
    else { g.e(8, 7, 6, 3, 'f'); for (const x of [4, 6, 10, 12]) g.r(x, 9, 1, 3 - ((x + s) & 1), 'f'); }
    g.e(3, 5, 2.6, 2.4, 'f'); g.p([[1, 4], [1, 0], [3, 3]], 'f').p([[4, 3], [5, 0], [6, 4]], 'f'); g.px(2, 5, 'y').px(4, 5, 'y'); g.o('k'); }), SV, { glow: 'y' });
  // a tall thin watcher with lit windows for eyes (phaser)
  R('sv_watcher', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[4, 8], [10, 8], [12, 26], [2, 26]], 'd'); g.l(7, 9, 7, 25, 'n'); g.e(7, 5, 3.4, 4, 'd'); g.r(3, 0, 8, 2, 'D').r(5, -1, 4, 2, 'D');
    g.r(5, 4, 1, 2, 'y').r(8, 4, 1, 2, 'y'); if (at) { g.l(3, 10, -1, 6, 'd').l(11, 10, 14, 7, 'd'); } else g.l(3, 10, 1, 21 + s, 'd').l(11, 10, 13, 21 - s, 'd'); g.o('k'); }), SV, { glow: 'y' });
  // a lamplighter with a long lighting pole (caster: fire)
  R('sv_lamplighter', F(16, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    legs(g, 6, 20, 8, 'D', s); g.r(4, 10, 10, 11, 'Nnd'); g.l(9, 10, 9, 20, 'd'); g.e(9, 7, 3.2, 3.2, 'Ss'); g.px(7, 7, 'x'); g.r(5, 3, 8, 2, 'n').l(4, 5, 13, 5, 'd');
    if (at) { g.l(4, 12, 0, 0, 'q'); g.e(0, -1, 1.6, 1.6, 'Y'); } else { g.l(4, 14, 2, 0, 'q'); g.px(2, -1, 'y'); } g.o('k'); }), SV, { glow: 'Yy' });
  // THE NIGHT MAYOR: a tall top hat, a midnight coat with lit-window buttons, a gold chain of office, a streetlamp for a staff
  R('boss_nightmayor', F(50, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(18, 50, 6, 7 - s, 'D').r(28, 50, 6, 7 + s - 1, 'D');
    g.p([[14, 20], [36, 20], [44, 52], [8, 52]], 'n'); g.l(26, 22, 26, 51, 'd'); for (let y = 26; y < 50; y += 6) { g.r(23, y, 2, 2, 'y'); g.r(28, y, 2, 2, (y / 6) & 1 ? 'y' : 'D'); }
    g.l(17, 22, 26, 30, 'y').l(35, 22, 26, 30, 'y'); g.e(26, 31, 2, 2, 'Y');
    g.l(36, 22, 42, 36 - s, 'n', 1); g.e(43, 37, 2, 2, 'Ss');
    const lx = at ? 6 : 8, ly = at ? 4 : 10; g.l(15, 24, lx + 2, at ? 22 : 30, 'n', 1); g.l(lx, ly + 4, lx + 1, 56, 'D', 1); g.p([[lx - 4, ly], [lx + 5, ly], [lx + 3, ly + 5], [lx - 2, ly + 5]], 'D');
    g.r(lx - 2, ly + 1, 5, 3, 'Y'); g.p([[lx - 3, ly], [lx + 4, ly], [lx + .5, ly - 3]], 'D');
    g.e(26, 13, 5.5, 6, 'Ss'); g.px(24, 12, 'x').px(28, 12, 'x'); g.l(20, 16, 25, 15, 'S').l(27, 15, 32, 16, 'S'); g.l(20, 17, 25, 16, 'W');
    g.r(19, 6, 14, 2, 'D'); g.r(21, -1, 10, 8, 'D'); g.r(21, 4, 10, 1, 'R'); g.o('k'); }), SV, { glow: 'Yy', light: ['#ffd860', 52, .45] });

  // ================================================================ CRYSTAL DUST: violet crystal, dust pinks, geode purples
  const SF = { k: '#100818', x: '#000000', W: '#ffffff', C: '#e0d0ff', c: '#c0a0ff', v: '#6040b0', D: '#fff0ff', d: '#d0b0e0', u: '#806090',
    G: '#e0c0ff', g: '#7a5aa0', h: '#3a2a50', Y: '#fff0a0', B: '#a0e0ff', P: '#ff90d0' };
  // a glittering mote of crystal (swarm)
  R('sf_mote', F(10, 10, 2, (g, f) => { g.p([[5, 0], [9, 5], [5, 10], [1, 5]], 'c'); g.p([[5, 0], [5, 10], [1, 5]], 'C'); g.px(4, 5, 'v').px(6, 5, 'v'); g.px(f ? 2 : 8, f ? 2 : 1, 'W'); g.o('k'); }), SF, { glow: 'cCW', fly: 8 });
  // a crab whose shell is a cracked-open geode (melee)
  R('sf_crab', F(20, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let x = 6; x < 16; x += 3) g.l(x, 10, x - 1 + ((x + s) & 1), 14, 'g'); g.e(10, 9, 7, 4.6, 'Ggh');
    g.p([[5, 7], [7, 1], [9, 7]], 'c').p([[8, 7], [11, 0], [13, 7]], 'C').p([[12, 7], [14, 3], [16, 7]], 'c'); g.l(11, 1, 11, 6, 'W');
    if (at) g.e(1, 4, 2.6, 2, 'g').e(-1, 3, 1, 1, 'h'); else g.e(2, 9, 2.4, 2, 'g'); g.px(4, 5, 'Y').px(6, 5, 'Y'); g.o('k'); }), SF);
  // a floating prism that splits light into a burst of shards (turret)
  R('sf_prism', F(16, 22, 3, (g, f) => { const b = sn(f * 2.1); g.e(8, 20, 4, 1.6, 'g');
    g.p([[8, 0 + b], [14, 16 + b], [2, 16 + b]], 'C'); g.p([[8, 0 + b], [8, 16 + b], [2, 16 + b]], 'c'); g.l(8, 1 + b, 8, 15 + b, 'W');
    g.l(11, 9 + b, 15, 10 + b, 'P').l(11, 10 + b, 15, 12 + b, 'Y').l(11, 11 + b, 15, 14 + b, 'B'); g.e(7, 10 + b, 1.6, 1.6, 'v'); g.px(7, 10 + b, f === 2 ? 'W' : 'x'); g.o('k'); }), SF, { glow: 'PYBW' });
  // a crystal knight with a lance of crystal (charger)
  R('sf_lancer', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    legs(g, 6, 19, 7, 'g', s); g.p([[5, 9], [13, 9], [12, 20], [6, 20]], 'c'); g.p([[5, 9], [9, 9], [9, 20], [6, 20]], 'C'); g.p([[6, 2], [12, 2], [13, 8], [9, 10], [5, 8]], 'C'); g.l(6, 5, 10, 5, 'v');
    g.p([[12, 0], [14, -1], [13, 3]], 'P'); const y = at ? 13 : 16; g.l(at ? -2 : 1, y, 13, y, 'c', 1); g.p([[at ? -4 : -1, y], [at ? 0 : 3, y - 2], [at ? 0 : 3, y + 3]], 'W'); g.o('k'); }), SF, { glow: 'W' });
  // THE REFRACTOR: a floating octahedron of crystal with a lens for an eye, shards orbiting it
  R('boss_refractor', F(54, 56, 3, (g, f) => { const at = f === 2;
    if (at) for (let k = 0; k < 8; k++) { const a = k * .785 + .4; g.l(27 + cs(a) * 18, 26 + sn(a) * 18, 27 + cs(a) * 27, 26 + sn(a) * 27, k & 1 ? 'Y' : 'P'); }
    g.p([[27, 2], [48, 26], [27, 50], [6, 26]], 'c'); g.p([[27, 2], [27, 50], [6, 26]], 'C'); g.p([[27, 26], [48, 26], [27, 50]], 'v'); g.l(6, 26, 48, 26, 'W'); g.l(27, 2, 27, 50, 'D');
    g.e(27, 26, 8, 8, 'W'); g.e(27, 26, 5, 5, 'B'); g.e(27, 26, 2, 2, 'x'); g.px(24, 23, 'W');
    for (let k = 0; k < 6; k++) { const a = k * 1.047 + f * .5, x = 27 + cs(a) * 24, y = 26 + sn(a) * 12; g.p([[x, y - 3], [x + 2, y], [x, y + 3], [x - 2, y]], k & 1 ? 'C' : 'c'); }
    g.e(27, 54, 8, 1.4, 'u'); g.o('k'); }), SF, { glow: 'WCcBPY', fly: 6, light: ['#e0c0ff', 54, .45] });

  // ================================================================ GAP: black slate, cold teal rims, red eyes
  const SS = { k: '#020306', x: '#000000', T: '#9ad8d0', t: '#2a4a50', d: '#0c1418', D: '#06080c', R: '#ff3040', r: '#a01020', n: '#400008',
    W: '#ffd0d0', w: '#e0e0e8', s: '#6a6a78', Y: '#ffe0a0' };
  // a void tick (swarm)
  R('ss_tick', F(12, 10, 2, (g, f) => { const s = f ? 1 : 0; for (let x = 2; x < 11; x += 3) g.l(x, 7, x - 1 + s, 10, 't'); g.e(6, 6, 5, 3.5, 'tdD'); g.l(2, 4, 9, 3, 'T'); g.px(2, 6, 'R').px(4, 6, 'R'); g.o('k'); }), SS, { glow: 'R' });
  // a red eye in the dark (phaser)
  R('ss_eye', F(16, 12, 3, (g, f) => { const at = f === 2; g.e(8, 6, 7, 4.6, 'D'); g.e(8, 6, 5.5, at ? 3.6 : 2.8, 'W'); g.e(7 - (f & 1), 6, 2.4, 2.4, 'R'); g.r(7 - (f & 1), 4, 1, 4, 'x');
    for (let x = 3; x < 14; x += 3) g.px(x, 1, 't'); g.o('k'); }), SS, { glow: 'RW', fly: 7 });
  // a signalman's ghost swinging a red lantern (ranged)
  R('ss_signal', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[4, 8], [10, 8], [12, 26], [2, 26]], 'd'); g.l(2, 26, 4, 8, 'T').l(12, 26, 10, 8, 't'); g.e(7, 5, 3.6, 4, 'd'); g.e(7, 5, 2.4, 2.8, 'D'); g.px(6, 5, 'R').px(8, 5, 'R');
    const y = at ? 4 : 15 + s; g.l(3, 10, 1, y, 'd'); g.r(-1, y, 4, 4, 'R'); g.px(0, y + 1, 'W'); g.l(-1, y - 1, 2, y - 1, 's'); g.o('k'); }), SS, { glow: 'RW' });
  // a lost passenger: hat, coat, case, no face (melee)
  R('ss_passenger', F(16, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    legs(g, 6, 20, 8, 'D', s); g.r(4, 9, 10, 12, 'tdD'); g.l(9, 9, 9, 20, 'D'); g.e(9, 6, 3.2, 3.4, 'd'); g.r(5, 1, 8, 2, 'D').r(4, 3, 10, 1, 'D');
    g.px(8, 6, 'R'); if (at) { g.l(4, 11, 0, 7, 't'); g.r(-2, 4, 4, 4, 's'); } else { g.l(4, 11, 3, 18, 't'); g.r(1, 18, 5, 4, 's'); g.l(3, 18, 4, 17, 'w'); } g.o('k'); }), SS, { glow: 'R' });
  // THE LAST CARRIAGE: the face of a ghost locomotive: red lamps for eyes, a cowcatcher of teeth, a stack breathing teal smoke
  R('boss_lastcarriage', F(54, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 3; k++) g.e(26 + k * 4 + f, 4 - k, 3 + k, 2.4, k ? 't' : 'T');
    g.r(21, 3, 9, 9, 'tdD'); g.r(20, 3, 11, 2, 'T');
    g.r(5, 11, 44, 32, 'tdD'); g.l(5, 11, 48, 11, 'T'); g.e(27, 25, 15, 12, 'd'); g.e(27, 25, 13, 10, 'D');
    for (const x of [20, 34]) { g.e(x, 23, at ? 4.6 : 4, at ? 4.6 : 4, 'R'); g.e(x, 23, 1.6, 1.6, 'W'); }
    g.r(22, 31, 10, 4, 'n'); g.d(24, 32, 'TT T'); g.l(10, 15, 10, 40, 'T').l(44, 15, 44, 40, 't');
    g.p([[3, 43], [51, 43], [43, 52], [11, 52]], 't'); for (let x = 8; x < 48; x += 4) g.l(x, 44, 27 + (x - 27) * .6, 51, 'D');
    for (const x of [8, 46]) { g.e(x, 46 + s, 5, 5, 'D'); g.e(x, 46 + s, 5, 5, 'D'); g.l(x - 4, 46 + s, x + 4, 46 + s, 'T'); g.l(x, 42 + s, x, 50 + s, 'T'); }
    g.o('k'); }), SS, { glow: 'RWT', light: ['#ff3040', 52, .45] });

  // ================================================================ QUARRY: sandstone gold, scorpion amber, sun fire, timber
  const SQ = { k: '#140c04', x: '#000000', Y: '#fff0c0', y: '#e0b060', q: '#906020', S: '#e8dcc0', s: '#a89870', u: '#5a4a30', O: '#ffd890', o: '#c88a30', n: '#6a4010',
    W: '#ffffff', F: '#ffe0a0', f: '#ff9a30', r: '#c04010', B: '#60a0e0', T: '#b07040', t: '#6a4020', C: '#f0c8a0', c: '#b08460' };
  // a quarry scorpion, tail curled (leaper)
  R('sq_scorpion', F(18, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let x = 5; x < 13; x += 2) g.l(x, 10, x - 1 + ((x + s) & 1), 13, 'n');
    const T = at ? [[12, 9], [15, 7], [15, 3], [11, 1], [7, 2]] : [[12, 9], [15, 7], [16, 4], [14, 1], [11, 1]]; T.forEach(([x, y], i) => g.e(x, y, 1.8 - i * .15, 1.6 - i * .15, 'Oon'));
    const [tx, ty] = T[4]; g.p([[tx, ty - 1], [tx - 3, ty + 1], [tx, ty + 1]], 'r'); g.e(8, 10, 5, 2.6, 'Oon'); g.e(2, 9, 2, 1.5, 'o').e(4, 12, 2, 1.4, 'o'); g.px(5, 9, 'x').px(6, 8, 'x'); g.o('k'); }), SQ);
  // a stonecutter with a pickaxe and a headscarf (melee)
  R('sq_cutter', F(18, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    legs(g, 6, 20, 8, 'u', s); g.r(4, 10, 10, 11, 'Cc'); g.r(4, 15, 10, 6, 's'); g.e(9, 7, 3.4, 3.4, 'Cc'); g.px(7, 7, 'x'); g.p([[5, 4], [13, 4], [15, 8], [12, 5]], 'B');
    if (at) { g.l(4, 11, 1, 22, 'T'); g.l(-1, 22, 4, 21, 's', 1); } else { g.l(4, 12, 2, 1, 'T'); g.p([[-1, 3], [2, 0], [5, 3], [2, 2]], 's'); } g.o('k'); }), SQ);
  // a dust devil: a funnel of sand with eyes (phaser)
  R('sq_devil', F(16, 22, 3, (g, f) => { for (let y = 0; y < 21; y++) { const w = 7 - y * .3, x = 8 + sn(y * .5 + f * 1.4) * 1.5; g.r(x - w, y, w * 2, 1, (y + f) % 3 ? 'y' : 'Y'); if (y % 3 === f % 3) g.px(x - w, y, 'q'); }
    g.px(6, 5, 'x').px(9, 5, 'x'); g.px(1 + f, 9, 'Y').px(14 - f, 14, 'y'); g.o('k'); }), SQ, { fly: 4 });
  // a slinger whirling a stone (lobber)
  R('sq_slinger', F(16, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    legs(g, 5, 20, 8, 'u', s); g.r(3, 10, 10, 11, 'Ssu'); g.l(3, 18, 12, 18, 'T'); g.e(8, 7, 3.2, 3.2, 'Cc'); g.px(6, 7, 'x'); g.r(4, 2, 8, 3, 'y');
    const a = f * 2.1, hx = 4, hy = at ? 2 : 9; g.l(3, 11, hx, hy, 'C'); g.l(hx, hy, hx + cs(a) * 4, hy + sn(a) * 4 - 2, 'T'); g.e(hx + cs(a) * 4, hy + sn(a) * 4 - 2, 1.4, 1.4, 's'); g.o('k'); }), SQ);
  // THE SUN COLOSSUS: half carved out of the quarry wall: a sun-disc head and carved shoulders above, still a rough block in its scaffold below
  R('boss_colossus', F(56, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 12; k++) { const a = k * .5236 + f * .1; g.l(28 + cs(a) * 13, 13 + sn(a) * 13, 28 + cs(a) * 17, 13 + sn(a) * 17, 'f'); }
    g.e(28, 13, 13, 13, 'F'); g.e(28, 13, 10, 10, 'f');
    g.r(9, 34, 38, 23, 'Ssu'); for (let k = 0; k < 14; k++) g.l(11 + (k * 7) % 34, 37 + (k * 5) % 18, 13 + (k * 7) % 34, 36 + (k * 5) % 18, 'u');
    g.l(7, 32, 7, 57, 'T').l(49, 32, 49, 57, 'T'); g.l(5, 44, 51, 44, 'T', 1); g.l(7, 38, 49, 50, 't');
    g.p([[12, 22], [44, 22], [47, 35], [9, 35]], 'y'); g.l(28, 24, 28, 34, 'q'); g.l(14, 23, 22, 30, 'Y');
    if (at) { g.l(11, 24, 4, 8, 'y', 1).l(45, 24, 52, 8, 'y', 1); g.e(4, 6, 4, 4, 'Yyq').e(52, 6, 4, 4, 'Yyq'); }
    else { g.l(11, 24, 5, 38 + s, 'y', 1).l(45, 24, 51, 38 - s, 'y', 1); g.e(5, 41 + s, 4, 4, 'Yyq').e(51, 41 - s, 4, 4, 'Yyq'); }
    g.e(28, 14, 7, 8, 'Ssu'); g.l(22, 10, 34, 10, 'u'); g.r(24, 12, 3, 2, 'r').r(30, 12, 3, 2, 'r'); g.px(25, 12, 'F').px(31, 12, 'F'); g.l(26, 19, 30, 19, 'u'); g.l(28, 13, 28, 17, 's'); g.l(23, 15, 22, 21, 's'); g.o('k'); }), SQ, { glow: 'Ff', light: ['#ffd070', 56, .45] });

  // ================================================================ ASTRAL PLANE: amber below, violet above, stars, red diamonds
  const TR = { k: '#06040c', x: '#000000', A: '#fff0c0', a: '#ffb040', o: '#a05010', V: '#f0d0ff', v: '#a060f0', p: '#401880',
    W: '#ffffff', S: '#c0d8ff', s: '#4060a0', R: '#ff3050', D: '#14101c', d: '#2a2238', G: '#e8f0ff' };
  // a clock hand spinning through the air (swarm)
  R('tr_hand', F(16, 16, 2, (g, f) => { const a = f ? .9 : -.6, x1 = 8 + cs(a) * 7, y1 = 8 + sn(a) * 7, x0 = 8 - cs(a) * 3, y0 = 8 - sn(a) * 3;
    g.l(x0, y0, x1, y1, 'a', 1); g.p([[x1 + cs(a) * 2, y1 + sn(a) * 2], [x1 + cs(a + 1.9) * 2.4, y1 + sn(a + 1.9) * 2.4], [x1 + cs(a - 1.9) * 2.4, y1 + sn(a - 1.9) * 2.4]], 'A');
    g.e(8, 8, 2, 2, 'A'); g.px(8, 8, 'x'); g.o('k'); }), TR, { glow: 'Aa', fly: 7 });
  // an hourglass with eyes in the glass, the sand running (turret: a ring of grains)
  R('tr_hourglass', F(12, 20, 3, (g, f) => { g.r(0, 0, 12, 2, 'o').r(0, 18, 12, 2, 'o'); g.l(1, 2, 1, 17, 'o').l(10, 2, 10, 17, 'o');
    g.p([[2, 2], [9, 2], [6, 9], [5, 9]], 'G'); g.p([[2, 17], [9, 17], [6, 10], [5, 10]], 'G'); const t = 4 - f; g.p([[3 + (4 - t) * .5, 2 + (4 - t)], [8 - (4 - t) * .5, 2 + (4 - t)], [6, 8], [5, 8]], 'a');
    g.p([[2, 17], [9, 17], [5.5, 17 - (2 + f)]], 'a'); g.l(5, 9, 5, 15, 'a'); g.px(4, 5, 'x').px(7, 5, 'x'); g.o('k'); }), TR, { glow: 'a' });
  // an echo: a violet afterimage of someone who was here a moment ago (phaser)
  R('tr_echo', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    const body = (dx, c) => { g.r(6 + dx, 19, 2, 7, c).r(10 + dx, 19, 2, 7 - s, c); g.r(5 + dx, 9, 8, 11, c); g.e(9 + dx, 5, 3.4, 3.6, c); g.l(5 + dx, 10, (at ? 0 : 3) + dx, at ? 6 : 18, c); };
    body(4, 'p'); body(2, 'v'); body(0, 'V'); g.px(7, 5, 'R').px(10, 5, 'R'); g.o('k'); }), TR, { glow: 'R' });
  // a star jelly drifting, full of stars (caster: cold)
  R('tr_jelly', F(14, 20, 3, (g, f) => { for (let i = 0; i < 5; i++) for (let y = 8; y < 19; y++) g.px(3 + i * 2 + sn(y * .6 + f + i) * 1, y, (y + i) % 3 ? 's' : 'S');
    g.e(7, 6, 6, 5, 'Sss'); g.r(1, 7, 13, 2, 's'); for (const [x, y] of [[4, 4], [8, 3], [10, 6], [6, 6]]) g.px(x, y, 'W'); g.px(5, 5, 'x').px(9, 5, 'x'); g.o('k'); }), TR, { glow: 'SW', fly: 8 });
  // THE HOUR THIEF: a clock face for a head, a cloak full of stars, long fingers dangling stolen pocket watches
  R('boss_hourthief', F(50, 58, 3, (g, f) => { const at = f === 2, s = f === 1 ? 1 : 0;
    g.p([[17, 19], [33, 19], [46, 54], [4, 54]], 'p'); for (let x = 4; x < 47; x += 3) g.p([[x, 54], [x + 3, 54], [x + 1.5, 57 - ((x / 3) & 1) * 2]], 'p'); g.l(4, 54, 46, 54, 'a');
    for (const [x, y] of [[12, 40], [20, 30], [34, 44], [28, 36], [38, 32], [16, 50], [24, 47], [41, 50]]) g.px(x, y, (x + y) & 1 ? 'W' : 'S');
    g.p([[20, 19], [25, 30], [30, 19]], 'v');
    const arm = (x0, dir) => { const hx = x0 + dir * (at ? 13 : 9), hy = at ? 8 : 38 + (dir < 0 ? s : -s); g.l(x0, 22, hx, hy, 'p', 1); for (let k = -1; k <= 1; k++) g.l(hx, hy, hx + dir * 2 + k, hy + 4, 'V');
      g.l(hx, hy + 4, hx + dir, hy + 9, 'a'); g.e(hx + dir, hy + 11, 2.4, 2.4, 'Aao'); g.px(hx + dir, hy + 11, 'x'); };
    arm(16, -1); arm(34, 1);
    g.e(25, 11, 9, 9, 'Aao'); g.e(25, 11, 7.4, 7.4, 'A'); for (let k = 0; k < 12; k++) { const a = k * .5236; g.px(25 + cs(a) * 6.4, 11 + sn(a) * 6.4, k % 3 ? 'o' : 'x'); }
    const h1 = -f * 1.3 - .4, h2 = f * 2.1 + 1; g.l(25, 11, 25 + cs(h1) * 3.5, 11 + sn(h1) * 3.5, 'x').l(25, 11, 25 + cs(h2) * 5.5, 11 + sn(h2) * 5.5, 'R'); g.px(25, 11, 'x');
    g.p([[25, -1], [27, 1], [25, 3], [23, 1]], 'R'); g.o('k'); }), TR, { glow: 'AaR', fly: 4, light: ['#ffb040', 46, .35] });

  // ================================================================ INFERNO: lava, raw red flesh, bloody steel
  const TM = { k: '#120404', x: '#000000', F: '#ffe0a0', f: '#ff6a20', r: '#a01808', R: '#ff9070', i: '#d02a1a', n: '#5a0a08',
    S: '#d0a0a0', s: '#7a3a3a', u: '#3a1010', D: '#1a0808', W: '#ffffff', Y: '#fff0a0', c: '#8a8a92' };
  // a pit imp with a little fork (swarm)
  R('tm_imp', F(14, 14, 2, (g, f) => { const s = f ? 1 : 0; g.p([[6, 5], [1, 1 + s * 3], [3, 8]], 'n').p([[9, 5], [14, 1 + s * 3], [12, 8]], 'n');
    g.e(7, 8, 3.4, 3.6, 'Rin'); g.e(7, 4, 3, 2.6, 'Ri'); g.l(5, 2, 4, 0, 'D').l(9, 2, 10, 0, 'D'); g.px(6, 4, 'Y').px(8, 4, 'Y');
    g.l(2, 4, 2, 13, 'c'); g.p([[1, 4], [2, 2], [3, 4]], 'c'); g.r(5, 11, 1, 3 - s, 'i').r(8, 11, 1, 2 + s, 'i'); g.o('k'); }), TM, { glow: 'Y', fly: 6 });
  // a chained sinner, shackles dragging (melee)
  R('tm_sinner', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    legs(g, 6, 18, 8, 'i', s); g.r(5, 9, 9, 10, 'Rin'); g.l(6, 13, 12, 13, 'n'); g.e(8, 7, 3.4, 3.4, 'Ri'); g.px(6, 7, 'Y'); g.l(5, 3, 11, 3, 'D');
    for (let k = 0; k < 6; k++) g.px(12 + k * 1.1, 19 + k * 1.2 + s, k & 1 ? 'c' : 's'); g.r(5, 25, 3, 1, 'c').r(11, 25 - s, 3, 1, 'c');
    if (at) { g.l(5, 10, 0, 4, 'R', 1); g.r(-1, 2, 4, 3, 'c'); } else { g.l(5, 11, 2, 18, 'R'); g.r(1, 18, 3, 2, 'c'); } g.o('k'); }), TM, { glow: 'Y' });
  // a spike hound, plated in bloody steel, mouth full of lava (charger)
  R('tm_hound', F(22, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (const x of [5, 8, 14, 17]) g.r(x, 11, 2, 5 - ((x + s) & 1), 'u'); g.e(12, 9, 8, 4, 'Ssu'); for (let x = 7; x < 19; x += 3) g.p([[x, 6], [x + 2, 1], [x + 2, 6]], 'c');
    g.e(4, 8, 4, 3, 'Ssu'); g.p([[0, 8], [5, 8], [4, at ? 13 : 11], [0, at ? 12 : 10]], 'f'); g.px(3, 6, 'Y'); g.l(19, 8, 22, 5 + s, 's'); g.o('k'); }), TM, { glow: 'fY' });
  // a lump of lava that spits lava (lobber)
  R('tm_spitter', F(16, 16, 3, (g, f) => { const at = f === 2; g.e(8, 10, 7, 5.6, 'Ffr'); for (const [x, y] of [[4, 8], [11, 12], [12, 7], [6, 13]]) g.e(x, y, 1.6, 1.2, 'D');
    g.e(5, 9, at ? 2.4 : 1.6, at ? 2 : 1.2, 'n'); if (at) g.e(4, 3, 2, 2, 'F'); g.px(7, 6, 'x').px(10, 6, 'x'); g.o('k'); }), TM, { glow: 'Ff' });
  // THE PIT WARDEN: bloody steel plate, a spiked helm with a slit of lava, a chain flail and a glowing branding iron
  R('boss_pitwarden', F(54, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(17, 46, 8, 11 - s, 'Ssu').r(30, 46, 8, 11 + s - 1, 'Ssu');
    g.p([[12, 20], [42, 20], [40, 47], [14, 47]], 's'); g.r(14, 22, 26, 22, 'Ssu'); g.l(27, 22, 27, 43, 'u'); g.r(14, 38, 26, 3, 'D');
    for (const [x, y] of [[16, 26], [37, 26], [16, 34], [37, 34]]) g.e(x, y, 1, 1, 'i'); for (let k = 0; k < 10; k++) g.px(16 + k * 2.4, 31 + sn(k) * 2, 'c');
    g.e(11, 22, 5, 4, 'Ssu').e(43, 22, 5, 4, 'Ssu'); for (const x of [8, 12, 42, 46]) g.p([[x - 1, 19], [x + 1, 19], [x, 14]], 'c');
    if (at) { g.l(9, 24, 3, 10, 's', 1); for (let k = 0; k < 6; k++) g.px(3 - k * .5, 9 - k * 1.5, 'c'); g.e(0, 0, 3.4, 3.4, 'Ssu'); for (let k = 0; k < 6; k++) { const a = k * 1.05; g.px(cs(a) * 4.5, sn(a) * 4.5, 'c'); } }
    else { g.l(9, 24, 4, 36 + s, 's', 1); for (let k = 0; k < 6; k++) g.px(4 - k * .3, 37 + k * 2, 'c'); g.e(2, 51, 3.4, 3.4, 'Ssu'); for (let k = 0; k < 6; k++) { const a = k * 1.05; g.px(2 + cs(a) * 4.5, 51 + sn(a) * 4.5, 'c'); } }
    g.l(45, 24, 50, 36 - s, 's', 1); g.l(50, 36 - s, 52, 50, 'u', 1); g.r(50, 50, 5, 4, 'F'); g.px(52, 52, 'f');
    g.e(27, 12, 8, 9, 'Ssu'); g.r(21, 12, 12, 2, 'f'); g.px(24, 12, 'F').px(30, 12, 'F'); for (const x of [20, 27, 34]) g.p([[x - 1.5, 5], [x + 1.5, 5], [x, -1]], 'c');
    g.o('k'); }), TM, { glow: 'Ff', light: ['#ff6a20', 50, .45] });

  // ================================================================ UNDERGROWTH: black-green moss, blood-red sap, gargoyle stone, bark
  const UG = { k: '#040804', x: '#000000', M: '#80a060', m: '#2a4a24', h: '#0a1808', R: '#ff9080', r: '#d02020', n: '#600808',
    G: '#a0a8a0', g: '#5a625a', u: '#24282a', B: '#7a5838', b: '#3a2818', Y: '#e0ff80', E: '#ff3020' };
  // a crawling heap of moss (swarm)
  R('ug_crawler', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0; for (let x = 3; x < 12; x += 2) g.l(x, 7, x - 1 + ((x + s) & 1), 10, 'h'); g.e(7, 6, 6, 3.4, 'Mmh');
    for (let k = 0; k < 5; k++) g.px(3 + k * 2, 3 + (k & 1), 'M'); g.px(2, 6, 'r').px(4, 6, 'r'); g.o('k'); }), UG);
  // a sap leech, a round mouth of teeth (leaper)
  R('ug_leech', F(16, 10, 3, (g, f) => { const at = f === 2, w = at ? 7.5 : f ? 5.5 : 6.5; g.e(8, 6, w, 3, 'Rrn'); for (let x = 4; x < 14; x += 3) g.l(x, 4, x, 8, 'n');
    g.e(8 - w + 1.5, 6, 1.8, 1.8, 'n'); g.px(8 - w + 1, 5, 'R').px(8 - w + 2, 7, 'R'); g.o('k'); }), UG);
  // a crouching gargoyle grown over with moss (melee)
  R('ug_gargoyle', F(22, 24, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[12, 8], [22, 2 + s], [20, 14]], 'g'); g.p([[13, 9], [20, 5 + s], [18, 13]], 'u');
    g.e(11, 15, 6, 6, 'Ggu'); g.r(6, 20, 3, 4, 'g').r(13, 20, 3, 4 - s, 'g'); g.e(7, 8, 4.4, 4, 'Ggu'); g.l(5, 4, 3, 1, 'g').l(9, 4, 11, 1, 'g');
    g.px(5, 8, 'E').px(8, 8, 'E'); g.r(4, 11, 5, 1, 'u'); g.e(14, 12, 3, 2, 'M').e(9, 18, 2, 1.4, 'm'); g.px(6, 4, 'M');
    if (at) { g.l(6, 14, 0, 10, 'g', 1); g.l(0, 10, -1, 8, 'G').l(1, 10, 1, 8, 'G'); } else g.l(6, 15, 3, 21, 'g', 1); g.o('k'); }), UG, { glow: 'E' });
  // a thornbush bleeding sap, eyes among the thorns (turret)
  R('ug_thorn', F(18, 18, 3, (g, f) => { g.e(9, 11, 8, 7, 'm'); for (let k = 0; k < 14; k++) { const a = k * .449 + f * .1, x = 9 + cs(a) * 6, y = 11 + sn(a) * 5; g.l(x, y, 9 + cs(a) * 9, 11 + sn(a) * 8, 'b'); }
    g.e(9, 11, 6, 5, 'Mmh'); for (const [x, y] of [[5, 9], [13, 13], [10, 7], [6, 15]]) g.e(x, y, 1, 1, 'r'); g.px(7, 10, f === 2 ? 'Y' : 'E').px(11, 10, f === 2 ? 'Y' : 'E'); g.o('k'); }), UG, { glow: 'EY' });
  // THE BLEEDING OAK: a walking trunk on its roots, the bark split and running with red sap, a face in the wood, mossy branches
  R('boss_bleedingoak', F(56, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (const [x0, d] of [[18, -1], [24, -.4], [32, .4], [38, 1]]) g.l(x0, 48, x0 + d * 10, 57 - ((x0 / 6 + s) & 1), 'b', 1);
    g.p([[16, 10], [40, 10], [42, 50], [14, 50]], 'B'); for (const x of [19, 25, 31, 37]) g.l(x, 12, x + sn(x) * 2, 48, 'b');
    for (const [x, y, h] of [[21, 26, 12], [34, 30, 10], [28, 40, 8]]) { g.l(x, y, x + 1, y + h, 'r'); g.px(x + 1, y + h + 1, 'n'); g.px(x, y + 3, 'R'); }
    const br = (x0, y0, dir) => { const hx = x0 + dir * (at ? 12 : 14), hy = at ? 2 : 22 + (dir < 0 ? s : -s); g.l(x0, y0, hx, hy, 'b', 1); g.l(hx, hy, hx + dir * 4, hy - 3, 'b').l(hx, hy, hx + dir * 3, hy + 4, 'b'); g.e(hx, hy - 1, 4, 3, 'Mmh'); };
    br(16, 20, -1); br(40, 20, 1);
    g.e(28, 8, 18, 9, 'Mmh'); for (let k = 0; k < 9; k++) g.px(12 + k * 4, 14 + (k & 1) * 2, 'M').px(13 + k * 4, 16 + (k & 1), 'h');
    g.e(23, 22, 3, 2.4, 'h').e(33, 22, 3, 2.4, 'h'); g.px(23, 22, 'E').px(33, 22, 'E'); g.e(28, 30, 4, at ? 4 : 2.4, 'n'); g.l(24, 18, 26, 20, 'b').l(32, 20, 34, 18, 'b');
    g.o('k'); }), UG, { glow: 'E' });

  // ================================================================ ABSTRACT: neon pink + teal, Win95 greys, marble busts
  const VW = { k: '#100818', x: '#000000', P: '#ff70d0', p: '#c040a0', q: '#7a2070', C: '#40e0d0', c: '#108080', W: '#ffffff', w: '#c0c0c0', v: '#808080',
    B: '#000080', b: '#1084d0', Y: '#ffe060', S: '#f8f0f0', s: '#d0c0d8', u: '#9a88a8', O: '#ff9a60', V: '#a060ff', R: '#ff2020' };
  // a mouse cursor scuttling about (swarm); the second frame is the busy hourglass
  R('vw_cursor', F(10, 14, 2, (g, f) => { if (f) { g.r(1, 1, 8, 1, 'x').r(1, 12, 8, 1, 'x'); g.p([[2, 2], [8, 2], [5, 7]], 'W'); g.p([[2, 12], [8, 12], [5, 7]], 'W'); g.px(5, 10, 'Y').px(4, 11, 'Y').px(6, 11, 'Y'); }
    else g.p([[0, 0], [0, 11], [3, 8], [5, 13], [7, 12], [5, 7], [9, 7]], 'W'); g.o('x'); }), VW);
  // a dolphin leaping out of the grid (leaper)
  R('vw_dolphin', F(22, 12, 3, (g, f) => { const at = f === 2, b = f === 1 ? 1 : 0;
    g.p([[17, 6 + b], [22, 2], [21, 6 + b], [22, 10]], 'c'); g.e(10, 6, 9, 3.6, 'Ccc'); g.e(9, 8, 6, 1.6, 'S'); g.p([[0, 6], [3, 5], [3, 7]], 'C');
    g.p([[9, 3], [12, -1 + b], [13, 3]], 'P'); g.p([[8, 8], [6, 11], [10, 9]], 'p'); g.px(4, 5, 'x'); if (at) g.px(1, 3, 'W').px(3, 1, 'W'); g.o('k'); }), VW);
  // a Win95 error box that keeps popping up (turret)
  R('vw_popup', F(20, 14, 3, (g, f) => { g.r(0, 0, 20, 14, 'Wwv'); g.r(1, 1, 18, 3, 'B'); g.r(2, 2, 6, 1, 'W'); g.r(15, 1, 3, 3, 'w'); g.px(16, 2, 'x');
    g.e(4, 8, 2.2, 2.2, 'R'); g.px(4, 8, 'W'); g.l(8, 7, 17, 7, 'v').l(8, 9, 14, 9, 'v'); g.r(9, 10, 6, 3, f === 2 ? 'v' : 'wvx'.slice(0, 1) + 'v' + 'x'); g.px(11, 11, 'x').px(12, 11, 'x'); g.o('k'); }), VW);
  // a marble bust with a pink censor bar, glitching sideways (phaser)
  R('vw_bust', F(16, 20, 3, (g, f) => { const o = f === 2 ? 2 : 0; g.r(3, 17, 10, 3, 'Ssu'); g.p([[2, 17], [14, 17], [12, 11], [4, 11]], 's');
    g.e(8, 7, 4.4, 5, 'Ssu'); g.l(4, 2, 12, 2, 'u').l(4, 3, 12, 3, 's'); g.r(3 + o, 5, 10, 2, 'P'); g.l(8, 8, 7, 10, 'u'); g.px(7, 11, 'u');
    if (f) g.r(2 + o * 2, 9, 12, 1, 'C'); g.o('k'); }), VW, { glow: 'PC' });
  // THE SCREENSAVER: a CRT monitor floating on its cable; the screen shows a smile and a logo disc that changes colour every bounce
  // (the disc is drawn in live by def.tint in js/data/foes_maps5.js -- keep the two in step)
  R('boss_screensaver', F(54, 50, 3, (g, f) => { const at = f === 2;
    for (let y = 42; y < 50; y++) g.px(27 + sn(y * .6 + f) * 2, y, 'v');
    g.r(17, 38, 20, 5, 'wv'); g.r(2, 0, 50, 40, 'Wwv'); g.r(5, 3, 44, 32, 'v'); g.r(6, 4, 42, 30, 'x');
    for (let y = 5; y < 34; y += 2) g.l(7, y, 47, y, 'q');
    g.r(17, 10, 3, at ? 2 : 4, 'C').r(34, 10, 3, at ? 2 : 4, 'C'); g.l(20, 19, 34, 19, 'C'); g.px(19, 18, 'C').px(35, 18, 'C');
    g.r(17, 26, 20, 1, 'w').r(14, 27, 26, 2, 'w').r(17, 29, 20, 1, 'w');
    g.r(44, 36, 3, 2, 'Y'); g.r(8, 36, 10, 1, 'v'); g.o('k'); }), VW, { glow: 'CY', fly: 6, light: ['#ff70d0', 52, .4] });
})();
