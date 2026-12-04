// Lanternwitch — MAP FOES batch 1: the monsters + rulers of 10 map-only areas (data js/data/foes_maps1.js, text js/text/en_mapfoes.js).
// Bluff, Bamboo Forest, Belltower, Garden (bloomvine), Brassworks, Construct (brickworks), Bubble Basin, Burial Bog, Canopy, Carpet Store.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 walk, 2 attack.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));

  // ================================================================ BLUFF (amberfall): golden grass, pale sandstone, wind
  const AF = { k: '#1a1008', x: '#100804', Y: '#fff0a0', y: '#e8c050', q: '#a87a20', z: '#5a3c10', S: '#f4e2bc', s: '#c8a878', t: '#8a6a48', u: '#4a3624',
    W: '#fffaf0', w: '#d8d0c0', B: '#90d0ff', b: '#3878c0', G: '#b8b4ae', g: '#6a6662', R: '#e86040', r: '#902818', L: '#ffd040' };
  // a hare of the golden grass, ears flat in the wind (swarm)
  R('af_hare', F(15, 12, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(9, 7 - s, 5, 3.4, 'Yyq'); g.e(4, 5 - s, 2.8, 2.5, 'Yyq'); g.l(6, 3 - s, 11, 1 - s, 'y').l(6, 4 - s, 12, 3 - s, 'q'); g.px(3, 5 - s, 'x').px(1, 6 - s, 'r');
    g.e(13, 6 - s, 1.5, 1.5, 'W'); g.l(6, 9, 4 - s * 2, 11, 'q').l(11, 9, 13 + s, 11, 'q'); g.o('k'); }), AF);
  // a paper kite with gold-leaf ribbons, a face painted on it (flying ranged: gusts of wind)
  R('af_kite', F(16, 24, 3, (g, f) => { const at = f === 2;
    g.p([[8, 0], [15, 7], [8, 15], [1, 7]], 'R').p([[8, 0], [8, 15], [1, 7]], 'r'); g.l(8, 0, 8, 15, 'W').l(1, 7, 15, 7, 'W');
    g.r(5, 4, 2, 2, at ? 'B' : 'x').r(10, 4, 2, 2, at ? 'B' : 'x'); g.l(6, 10, 10, 10, 'x');
    for (let i = 0; i < 8; i++) g.px(8 + Math.round(Math.sin(i * .9 + f * 1.7) * 2), 16 + i, i & 1 ? 'L' : 'y');
    if (at) g.px(2, 1, 'B').px(14, 1, 'B').px(0, 4, 'W'); g.o('k'); }), AF, { glow: 'B' });
  // a tortoise whose shell is a sandstone knoll, grass growing on top (tanky melee)
  R('af_tortoise', F(26, 18, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? -2 : 0;
    g.r(7, 12, 3, 5 + s, 'tu').r(18, 12, 3, 5 - s, 'tu');
    g.e(15, 9, 10, 7, 'Sst'); [[11, 6], [17, 5], [14, 10], [20, 9], [9, 10], [22, 5]].forEach(([x, y]) => g.e(x, y, 2.6, 2, 'Sst'));
    g.l(5, 13, 25, 13, 'u'); g.e(4 + at, 10, 3.4, 2.8, 'stu'); g.px(3 + at, 9, 'x'); if (f === 2) g.l(1 + at, 11, 3 + at, 12, 'x');
    g.l(13, 2, 12, -1, 'y').l(15, 2, 16, -1, 'Y').l(17, 2, 18, 0, 'q'); g.o('k'); }), AF);
  // a reaper made of a bound sheaf of straw, a stone sickle (charger)
  R('af_reaper', F(20, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, L = f === 2 ? -2 : 0;
    g.p([[6 + L, 7], [14 + L, 7], [16, 22], [4, 22]], 'y'); for (let x = 5; x < 16; x += 2) g.l(x + L * .5, 8, x, 22, x % 4 === 1 ? 'q' : 'Y');
    g.r(4, 14, 12, 2, 'r'); g.e(10 + L, 4, 3.6, 3.6, 'Yyq'); g.px(9 + L, 4, 'x').px(11 + L, 4, 'x');
    g.l(7, 22, 6 - s, 25, 'q').l(13, 22, 14 + s, 25, 'q');
    g.l(3 + L, 5, 3 + L, 21, 'u'); g.p([[3 + L, 4], [-1 + L, 7], [1 + L, 11]], 'G').l(3 + L, 4, -1 + L, 7, 'W'); g.o('k'); }), AF);
  // THE BLUFF RAM: a ram with a golden fleece and horns of curled sandstone; head down to charge in the attack frame
  R('boss_bluffram', F(58, 50, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, hx = at ? 11 : 14, hy = at ? 22 : 17;
    [[21, 0], [28, 1], [40, 0], [47, 1]].forEach(([x, k]) => { g.r(x, 37 + ((k + f) & 1) * s, 5, 11, 'stu'); g.r(x - 1, 46, 7, 3, 'u'); });
    [[34, 30, 16, 11], [24, 27, 8, 8], [44, 26, 9, 8], [33, 21, 11, 7], [47, 34, 7, 6], [22, 35, 7, 6], [40, 37, 8, 5]].forEach(([x, y, rx, ry]) => g.e(x, y + s, rx, ry, 'Yyq'));
    for (let i = 0; i < 18; i++) g.px(20 + (i * 11) % 32, 20 + (i * 7) % 20 + s, i % 3 ? 'q' : 'Y');
    g.e(hx + 3, hy + 6, 7, 9, 'Sst'); g.e(hx - 2, hy + 13, 4, 3, 'stu'); g.px(hx - 4, hy + 13, 'x');
    g.r(hx - 1, hy + 4, 3, 2, 'x').px(hx, hy + 4, at ? 'R' : 'L');
    // the far horn, then the near horn: a spiral of stone beads
    for (let a = 0; a < 5.6; a += .3) { const r = 8.5 - a * 1.1; g.e(hx + 11 + Math.cos(a + 3.6) * r, hy + 1 + Math.sin(a + 3.6) * r, 2.6 - a * .25, 2.6 - a * .25, 'stu'); }
    for (let a = 0; a < 5.6; a += .3) { const r = 9 - a * 1.1; g.e(hx + 7 + Math.cos(a + 3.3) * r, hy + 5 + Math.sin(a + 3.3) * r, 3 - a * .3, 3 - a * .3, 'Sst'); }
    g.l(54, 26 + s, 57, 22, 'y').l(55, 28, 57, 30, 'q');   // tail tuft
    if (at) { for (let i = 0; i < 6; i++) g.px(2 + i * 3, 46 + (i & 1), 's'); g.px(0, 44, 'S'); }
    g.o('k'); }), AF, { glow: 'L', light: ['#ffd070', 48, .35] });

  // ================================================================ BAMBOO FOREST
  const BF = { k: '#0c1408', x: '#060a04', G: '#d0f490', g: '#80b848', v: '#3c6a20', h: '#1e3a10', W: '#f4f4ec', w: '#c0c0b8', D: '#2a2a30', d: '#151518',
    F: '#90e8a8', f: '#38a868', n: '#1a5a38', L: '#fff8a0', l: '#f0c040', R: '#e04030', r: '#902018', T: '#d89a5a', t: '#8a5a30', P: '#f8e0c0' };
  // a bamboo shoot that bursts out of the ground (leaper)
  R('bf_shoot', F(12, 20, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? -2 : 0;
    g.p([[6, 0 + at], [11, 17], [1, 17]], 'g').p([[6, 0 + at], [6, 17], [1, 17]], 'G'); for (let y = 5; y < 17; y += 4) g.l(2 + (17 - y) * .2, y + at * .3, 10 - (17 - y) * .2, y + at * .3, 'v');
    g.p([[1, 17], [-1, 12 + s], [4, 14]], 'v').p([[11, 17], [12, 11 - s], [8, 14]], 'h'); g.px(4, 9 + at, 'x').px(7, 9 + at, 'x'); g.r(1, 17, 10, 2, 't'); g.o('k'); }), BF);
  // the bamboo brawler: a panda in a red headband with a staff (tanky melee)
  R('bf_brawler', F(24, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(8, 25 + s, 3.4, 3, 'Dd').e(17, 25 - s, 3.4, 3, 'Dd'); g.e(12, 17, 9, 9, 'Www'.slice(0, 2) + 'w'); g.e(12, 18, 6, 6, 'W');
    g.e(4, 15, 3, 4, 'Dd').e(20, 15, 3, 4, 'Dd'); g.e(12, 7, 7, 6.5, 'Ww'.concat('w')); g.e(7, 2, 2.4, 2.4, 'D').e(17, 2, 2.4, 2.4, 'D');
    g.e(9, 7, 2.2, 2, 'D').e(15, 7, 2.2, 2, 'D').px(9, 7, 'W').px(15, 7, 'W'); g.e(12, 10, 1.4, 1, 'D'); g.r(5, 3, 15, 2, 'Rr').l(19, 4, 22, 7, 'R');
    if (at) g.l(0, 0, 4, 24, 'g').l(1, 0, 5, 24, 'v'); else g.l(1, 12, 23, 20, 'G').l(1, 13, 23, 21, 'v'); g.o('k'); }), BF);
  // a frog with a bamboo blowgun (ranged: darts)
  R('bf_frog', F(18, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(10, 9, 6, 4.4, 'Ffn'); g.e(7, 6, 3, 2.6, 'Ff'); g.e(13, 6, 3, 2.6, 'Ff'); g.px(7, 5, 'x').px(13, 5, 'x').px(6, 5, 'W');
    g.l(4, 13, 2 - s, 13, 'f').l(15, 13, 17 + s, 13, 'f'); g.r(-1 + (at ? -1 : 0), 7, 7, 2, 'Gv'); if (at) g.px(-1, 6, 'L'); g.o('k'); }), BF);
  // a firefly asleep in a paper lantern that floats on its own (flying caster: sparks)
  R('bf_lantern', F(12, 20, 3, (g, f) => { const at = f === 2, s = f === 1 ? 1 : 0;
    g.l(6, 0, 6, 3, 't'); g.r(3, 2, 7, 2, 'Tt'); g.e(6, 9, 5, 6, at ? 'LlL' : 'Pll'.slice(0, 1) + 'lt'); for (let y = 5; y < 15; y += 3) g.l(2, y, 10, y, 'l');
    g.e(6, 9, 1.8, 1.8, 'L'); g.r(3, 15, 7, 2, 'Tt'); g.l(5, 17, 4, 19 + s, 'R').l(7, 17, 8, 19 - s, 'r'); g.o('k'); }), BF, { glow: 'L', light: ['#fff0a0', 22, .4] });
  // THE HOLLOW CULM: a giant made of bound bamboo, a carved wooden mask for a face, leaf hands, flute holes that glow when it plays
  R('boss_hollowculm', F(50, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let i = 0; i < 6; i++) { const x = 14 + i * 4, top = 14 + (i % 3) * 2 - (i === 2 || i === 3 ? 4 : 0); g.r(x, top, 4, 60 - top, i & 1 ? 'Ggv' : 'gvh'); for (let y = top + 6; y < 60; y += 8) g.r(x, y, 4, 1, 'h'); }
    g.r(14, 34, 24, 3, 'Tt'); g.r(14, 50, 24, 3, 'Tt');   // bindings
    for (let i = 0; i < 4; i++) g.e(19 + i * 5, 42, 1.2, 1.4, at ? 'L' : 'x');   // flute holes
    // leaf arms: fans of long leaves
    const arm = (x, y, dir, up) => { for (let k = 0; k < 4; k++) { const a = (up ? -1.9 : -.6) + k * .35, L = 14 - k; g.l(x, y, x + Math.cos(a) * L * dir, y + Math.sin(a) * L, k & 1 ? 'G' : 'g', 1); } };
    arm(14, 32, -1, at); arm(37, 32, 1, false);
    g.e(26, 22, 8, 9, 'TtT'.slice(0, 2) + 't'); g.p([[20, 18], [25, 21], [20, 22]], 'x').p([[32, 18], [27, 21], [32, 22]], 'x'); g.px(22, 20, at ? 'L' : 'R').px(30, 20, at ? 'L' : 'R');
    g.e(26, 27, 3, at ? 2.4 : 1.2, 'x'); g.l(18, 15, 34, 15, 'r');
    g.p([[22, 9], [26, 2 - s], [30, 9]], 'G').p([[26, 2 - s], [30, 9], [26, 9]], 'g');   // the crown shoot
    if (at) for (let i = 0; i < 5; i++) g.px(4 + i * 2, 6 + (i & 1) * 2, 'L');
    g.o('k'); }), BF, { glow: 'L', light: ['#d0f490', 50, .3] });

  // ================================================================ BELLTOWER
  const BT = { k: '#1a0e08', x: '#060403', Y: '#fff0a0', y: '#f0c040', Q: '#b07a1a', q: '#6a420c', I: '#9aa0aa', i: '#5a5e68', j: '#2e3038',
    W: '#a8784a', w: '#6a4422', h: '#3a2210', B: '#d48e6a', b: '#945034', n: '#5a2a18', G: '#82c44a', g: '#3e8a2a', v: '#1e5418',
    R: '#e04040', r: '#8a1c1c', C: '#f4ead0', c: '#c8b896', E: '#c0e8ff', M: '#4a3a58', m: '#2a2034' };
  // a bell's clapper, loose and hopping (swarm)
  R('bt_clapper', F(10, 15, 2, (g, f) => { const s = f ? 1 : 0; g.l(5, 0, 5, 5 - s, 'c'); g.r(4, 4 - s, 3, 2, 'i'); g.e(5, 10 - s, 3.6, 4.4, 'Iij'); g.px(3, 9 - s, 'x').px(6, 9 - s, 'x'); g.px(4, 8 - s, 'I'); g.o('k'); }), BT);
  // a hooded ringer with a handbell (caster: rings of sound)
  R('bt_ringer', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[4, 25], [14, 25], [13, 9], [5, 9]], 'M').p([[4, 25], [9, 25], [8, 9], [5, 9]], 'm'); g.e(9, 7, 5, 5.5, 'Mm'.concat('m')); g.e(9, 8, 3, 3.4, 'x'); g.px(8, 8, 'E').px(10, 8, 'E');
    g.r(6, 15, 7, 1, 'R'); const by = at ? 3 : 14; g.l(3, by + 4, 4, 18, 'c'); g.e(2, by + 2, 3, 3, 'YyQ').r(0, by + 4, 5, 1, 'Q'); if (at) g.px(0, 0, 'E').px(5, 0, 'E');
    g.l(6, 25, 6, 25 + s, 'm'); g.o('k'); }), BT, { glow: 'E' });
  // a pair of little gold handbells flying on their own (flying ranged)
  R('bt_handbells', F(16, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? 1 : 0;
    g.l(4, 0, 4, 4 + s, 'W').e(4, 8 + s, 3.4, 3.6, 'YyQ').r(1 - at, 11 + s, 7 + at * 2, 1, 'Q').px(4, 12 + s, 'q');
    g.l(11, 1, 11, 4 - s, 'W').e(11, 7 - s, 3.4, 3.6, 'YyQ').r(8 - at, 10 - s, 7 + at * 2, 1, 'Q').px(11, 11 - s, 'q'); g.px(3, 7 + s, 'Y').px(10, 6 - s, 'Y'); g.o('k'); }), BT, { glow: 'Y' });
  // a knot of vines that grew out of a broken terracotta pot (lobber: seed pods)
  R('bt_vineknot', F(18, 18, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[4, 10], [14, 10], [13, 17], [5, 17]], 'b').l(4, 10, 14, 10, 'B').l(6, 12, 11, 12, 'n'); g.p([[9, 10], [11, 12], [10, 14]], 'n');
    for (let k = 0; k < 5; k++) { const a = -2.6 + k * .55 + (at ? -.3 : 0), L = 7 + (k & 1) * 2; g.l(9, 9, 9 + Math.cos(a) * L, 9 + Math.sin(a) * L - s, k & 1 ? 'G' : 'g', 1); }
    g.e(6, 5, 1.6, 1.6, 'R').e(13, 4, 1.4, 1.4, 'R'); g.px(7, 9, 'x').px(11, 9, 'x'); g.o('k'); }), BT);
  // THE CARILLON: a knight whose head is the great gold bell (its clapper the tongue), brick armour run through with vines, an iron mallet
  R('boss_carillon', F(52, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(16, 46, 7, 14 + s, 'Bbn').r(29, 46, 7, 14 - s, 'Bbn'); g.r(14, 58, 10, 3, 'n').r(28, 58, 10, 3, 'n');
    g.p([[12, 26], [40, 26], [38, 48], [14, 48]], 'b'); for (let y = 28; y < 48; y += 3) for (let x = 13 + ((y / 3) & 1) * 3; x < 39; x += 6) g.r(x, y, 5, 2, 'Bb');
    g.l(14, 30, 24, 44, 'g', 1).l(36, 28, 30, 46, 'G').e(20, 36, 1.6, 1.6, 'R');
    g.e(10, 30, 5, 5, 'Bbn').e(42, 30, 5, 5, 'Bbn');
    // the bell head
    g.p([[17, 6], [35, 6], [40, 24], [12, 24]], 'y').p([[17, 6], [24, 6], [20, 24], [12, 24]], 'Y'); g.r(10, 23, 32, 3, 'YQq'); g.e(26, 6, 9, 4, 'yQ');
    g.r(24, 0, 4, 4, 'Iij'); g.e(26, 25 + (at ? 3 : 0), 2.4, 3, 'Iij');   // crown loop, clapper
    g.e(21, 15, 2, 2.4, 'x').e(31, 15, 2, 2.4, 'x'); g.px(21, 15, 'E').px(31, 15, 'E'); g.l(16, 10, 36, 10, 'Q');
    // the mallet
    if (at) { g.l(8, 28, 2, 4, 'w', 1); g.r(-1, 0, 9, 7, 'Iij'); } else { g.l(5, 32, 4, 56, 'w', 1); g.r(0, 52, 10, 7, 'Iij'); }
    g.o('k'); }), BT, { glow: 'E', light: ['#ffd070', 52, .4] });

  // ================================================================ GARDEN (bloomvine): a jungle tangle, maroon shade, pink lilies
  const GV = { k: '#160610', x: '#080204', G: '#a8e870', g: '#4c9a38', v: '#1e5a24', h: '#0e3014', M: '#7a2044', m: '#3a0820', P: '#ffb0d0', p: '#e85098', q: '#9a1a58',
    Y: '#fff070', y: '#e0b020', W: '#fff4f8', T: '#a06a3a', t: '#5a3418', B: '#c890ff' };
  // a pink lily star with teeth, rooted on a stalk (turret: spits thorns)
  R('bv_snapper', F(20, 22, 3, (g, f) => { const at = f === 2, s = f === 1 ? 1 : 0;
    g.l(10, 12, 10, 21, 'g', 1).p([[10, 18], [4, 14], [8, 19]], 'G').p([[10, 17], [16, 13], [12, 18]], 'g');
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57 + s * .1, L = at ? 9 : 7.5; g.p([[10, 9], [10 + Math.cos(a - .3) * 4, 9 + Math.sin(a - .3) * 4], [10 + Math.cos(a) * L, 9 + Math.sin(a) * L * .85], [10 + Math.cos(a + .3) * 4, 9 + Math.sin(a + .3) * 4]], k & 1 ? 'p' : 'P'); }
    g.e(10, 9, 3, 2.6, at ? 'x' : 'Yy'); if (at) for (let x = 8; x < 13; x += 2) g.px(x, 8, 'W'); else g.px(9, 8, 'x').px(11, 8, 'x'); g.o('k'); }), GV);
  // a vine caterpillar with pink spots (swarm)
  R('bv_crawler', F(16, 10, 2, (g, f) => { const s = f ? 1 : 0; for (let i = 0; i < 5; i++) g.e(13 - i * 2.4, 6 - ((i + s) & 1), 2.4, 2.4, 'Ggv'); g.e(3, 5, 3, 3, 'Ggv'); g.px(2, 4, 'x').px(4, 4, 'x');
    g.px(7, 4 - s, 'p').px(11, 4, 'p'); g.l(2, 2, 0, 0, 'q').l(4, 2, 5, 0, 'q'); g.o('k'); }), GV);
  // a pollen moth, fat and furry, shedding yellow dust (flying phaser)
  R('bv_moth', F(20, 16, 3, (g, f) => { const w = f === 1 ? -2 : f === 2 ? 3 : 1;
    g.p([[10, 8], [1, 2 + w], [3, 12]], 'P').p([[10, 8], [19, 2 + w], [17, 12]], 'p'); g.e(4, 6 + w * .5, 1.4, 1.4, 'M').e(16, 6 + w * .5, 1.4, 1.4, 'M');
    g.e(10, 9, 2.4, 5, 'Yy'); g.px(9, 5, 'x').px(11, 5, 'x'); g.l(9, 4, 7, 1, 'y').l(11, 4, 13, 1, 'y'); if (f === 2) g.px(10, 15, 'Y').px(6, 14, 'Y').px(14, 15, 'Y'); g.o('k'); }), GV, { glow: 'Y' });
  // a beetle with a maroon shell grown over with thorns (tanky melee)
  R('bv_thornback', F(24, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? -2 : 0;
    for (let i = 0; i < 3; i++) { g.l(8 + i * 5, 11, 6 + i * 5 - s * (i & 1 ? 1 : -1), 15, 'm'); }
    g.e(14, 8, 9, 6, 'Mmm'.slice(0, 2) + 'x'); g.l(14, 2, 14, 13, 'x'); for (let i = 0; i < 5; i++) g.p([[8 + i * 3, 4 + (i & 1)], [9 + i * 3, 0], [10 + i * 3, 4]], 'g');
    g.e(4 + at, 9, 3.4, 3, 'mx'); g.px(3 + at, 8, 'Y'); g.l(1 + at, 9, -1 + at, 7, 'T').l(1 + at, 10, -1 + at, 12, 'T'); g.o('k'); }), GV, { glow: 'Y' });
  // QUEEN LILY: a giant lily, her face in the yellow eye; vine arms, a skirt of roots and leaves. Rooted: she never walks.
  R('boss_queenlily', F(58, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 9; k++) { const x = 8 + k * 5.2; g.p([[x, 56], [x + 3, 40 + (k & 1) * 3], [x + 6, 56]], k & 1 ? 'g' : 'v'); }
    g.p([[18, 52], [40, 52], [33, 30], [25, 30]], 'v').l(29, 30, 29, 52, 'g');
    // vine arms
    const arm = (x, y, dir) => { for (let t = 0; t < 1; t += .05) { const ax = x + dir * t * 18, ay = y + Math.sin(t * 7 + s) * 3 - (at ? t * 14 : 0); g.e(ax, ay, 1.6, 1.6, 'Gg'); } g.e(x + dir * 18, y - (at ? 14 : 0), 2.6, 2.6, 'p'); };
    arm(24, 34, -1); arm(34, 34, 1);
    // the flower: six petals in two layers
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 - 1.57 + .26, L = at ? 21 : 18; g.p([[29, 20], [29 + Math.cos(a - .35) * 9, 20 + Math.sin(a - .35) * 8], [29 + Math.cos(a) * L, 20 + Math.sin(a) * L * .8], [29 + Math.cos(a + .35) * 9, 20 + Math.sin(a + .35) * 8]], 'p'); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 - 1.57 - .26, L = 13; g.p([[29, 20], [29 + Math.cos(a - .4) * 6, 20 + Math.sin(a - .4) * 6], [29 + Math.cos(a) * L, 20 + Math.sin(a) * L * .8], [29 + Math.cos(a + .4) * 6, 20 + Math.sin(a + .4) * 6]], k & 1 ? 'P' : 'W'); }
    g.e(29, 20, 6, 5.4, 'Yyy'); g.l(25, 18, 27, 19, 'x').l(33, 18, 31, 19, 'x'); g.px(26, 20, 'q').px(32, 20, 'q'); g.e(29, 23, 2, at ? 2 : .8, 'q');
    for (let k = 0; k < 6; k++) g.px(29 + Math.cos(k) * 4, 15 + Math.sin(k) * 1.5, 'y');
    if (at) for (let i = 0; i < 8; i++) g.px(10 + i * 5, 2 + (i * 7) % 5, 'Y');
    g.o('k'); }), GV, { glow: 'Y', light: ['#ffb0d0', 54, .35] });

  // ================================================================ BRASSWORKS: verdigris pipes, copper, chains, anchors
  const BR = { k: '#0a1210', x: '#040806', Y: '#ffe090', y: '#d8a040', q: '#8a5a18', z: '#4a2e0a', V: '#90e8c8', v: '#3aa088', n: '#1a5a50',
    I: '#a8acb4', i: '#5a5e68', j: '#2a2c34', W: '#f0f4f8', w: '#b8c4cc', R: '#ff6040', B: '#b0f0ff', b: '#4090c0', O: '#ffb040' };
  // a cog on four little legs with one round eye (swarm)
  R('br_gearling', F(13, 14, 2, (g, f) => { const s = f ? 1 : 0;
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + s * .4; g.r(6 + Math.cos(a) * 5.4 - 1, 6 + Math.sin(a) * 5.4 - 1, 2, 2, 'q'); } g.e(6, 6, 4.6, 4.6, 'Yyq'); g.e(6, 6, 2, 2, 'W').px(6, 6, 'x');
    g.l(3, 10, 2 - s, 13, 'j').l(9, 10, 10 + s, 13, 'j'); g.o('k'); }), BR);
  // a diver in a riveted brass suit, a round porthole for a face (tanky melee)
  R('br_diver', F(22, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 21, 4, 6 + s, 'vn').r(13, 21, 4, 6 - s, 'vn'); g.r(5, 26, 6, 2, 'j').r(12, 26, 6, 2, 'j');
    g.r(4, 12, 15, 10, 'Vvn'); for (let x = 5; x < 19; x += 3) g.px(x, 13, 'Y'); g.e(11, 7, 6.6, 6.6, 'Yyq'); g.e(10, 7, 3.4, 3.4, 'b'); g.px(9, 6, 'B').px(11, 8, 'R');
    g.l(17, 4, 21, 1, 'i'); if (at) { g.e(1, 13, 3.4, 3.4, 'Iij'); g.l(4, 15, 1, 13, 'i'); } else g.e(3, 18, 3, 3, 'Iij'); g.o('k'); }), BR, { glow: 'R' });
  // a rivet gun on a tripod (turret)
  R('br_rivet', F(18, 18, 3, (g, f) => { const at = f === 2;
    g.l(9, 10, 3, 17, 'i').l(9, 10, 15, 17, 'i').l(9, 10, 9, 17, 'j'); g.e(10, 8, 5, 4, 'Yyq'); g.r(at ? 0 : 1, 6, 8, 3, 'Iij'); g.e(12, 7, 1.4, 1.4, 'R'); if (at) g.px(-1, 7, 'O').px(0, 5, 'O'); g.o('k'); }), BR, { glow: 'RO' });
  // a witch with a valve wheel for a hat brim, steam pouring from her sleeves (caster: scalding steam)
  R('br_valvewitch', F(18, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[3, 27], [15, 27], [12, 11], [6, 11]], 'n').p([[3, 27], [9, 27], [9, 11], [6, 11]], 'v'); g.e(9, 9, 3.4, 3.6, 'Wwv'.slice(0, 2) + 'w'); g.px(8, 9, 'x').px(10, 9, 'x');
    g.e(9, 5, 7, 1.8, 'Yyq'); g.l(2, 5, 16, 5, 'q').l(9, 3, 9, 7, 'q'); g.p([[7, 4], [9, -1 + s], [11, 4]], 'y');
    if (at) for (let i = 0; i < 5; i++) g.e(1 + i * .5, 12 - i * 2, 1.6, 1.4, 'W'); else g.e(3, 18, 2, 1.6, 'w'); g.o('k'); }), BR);
  // THE DIVING BELL: a brass diving bell walking on iron crab legs, a glowing porthole face, an anchor on a chain in one claw
  R('boss_divingbell', F(56, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 3; k++) { g.l(16 - k * 3, 36, 4 - k * 2, 56 - ((k + f) & 1) * s, 'i', 1); g.l(40 + k * 3, 36, 52 + k * 2, 56 - ((k + f + 1) & 1) * s, 'i', 1); }
    g.p([[17, 8], [39, 8], [46, 40], [10, 40]], 'y').p([[17, 8], [26, 8], [20, 40], [10, 40]], 'Y'); g.r(8, 38, 40, 4, 'Yyq'); g.e(28, 9, 11, 4, 'yq');
    for (let y = 14; y < 38; y += 6) for (let x = 14 + (y % 12 ? 2 : 0); x < 44; x += 5) g.px(x - (y - 14) * .15, y, 'q');
    g.r(25, 0, 6, 6, 'Iij'); g.l(10, 30, 46, 30, 'v').l(10, 31, 46, 31, 'n');   // verdigris band
    g.e(28, 21, 8, 8, 'Iij'); g.e(28, 21, 6, 6, at ? 'R' : 'b'); g.e(26, 19, 2, 2, at ? 'O' : 'B'); g.l(22, 21, 34, 21, 'j').l(28, 15, 28, 27, 'j');
    // claw + chain + anchor
    const ax = at ? 6 : 5, ay = at ? 12 : 46; g.l(10, 32, ax + 4, ay - 4, 'j'); for (let t = 0; t < 1; t += .2) g.e(10 + (ax + 4 - 10) * t, 32 + (ay - 4 - 32) * t, 1.2, 1.2, 'I');
    g.r(ax + 3, ay - 6, 3, 13, 'Ij'.slice(0, 1) + 'j'); g.r(ax - 1, ay - 3, 11, 2, 'Ij'); g.e(ax + 4, ay - 8, 2.6, 2.6, 'Iij'); g.px(ax + 4, ay - 8, 'x');
    g.p([[ax - 4, ay + 1], [ax + 4, ay + 9], [ax + 12, ay + 1], [ax + 10, ay + 6], [ax + 4, ay + 7], [ax - 2, ay + 6]], 'I'); g.l(ax - 2, ay + 6, ax + 4, ay + 7, 'j').l(ax + 4, ay + 7, ax + 10, ay + 6, 'j'); g.p([[ax - 5, ay], [ax - 2, ay + 3], [ax - 4, ay + 3]], 'I').p([[ax + 13, ay], [ax + 10, ay + 3], [ax + 12, ay + 3]], 'I');
    g.p([[44, 30], [54, 26], [52, 34]], 'i'); g.o('k'); }), BR, { glow: 'RBO', light: ['#90e8c8', 52, .35] });

  // ================================================================ CONSTRUCT (brickworks): red brick, steel, acid
  const BK = { k: '#140606', x: '#060303', B: '#ec7050', b: '#a83226', n: '#5e1410', S: '#c4ccd6', s: '#7a8290', t: '#4e5662', u: '#262a30',
    A: '#d8ff70', a: '#78c828', c: '#3a6a10', O: '#ffc030', o: '#c07010', F: '#fff0a0', f: '#ff8030', W: '#f4f0e8', w: '#b0a898', D: '#3a3030' };
  // three bricks stacked into a little creature (swarm)
  R('bk_brickling', F(12, 14, 2, (g, f) => { const s = f ? 1 : 0; g.r(1, 9 - s, 10, 4, 'Bbn'); g.r(2, 5 - s, 8, 4, 'Bbn'); g.r(3, 1 - s, 6, 4, 'Bbn'); g.px(4, 6 - s, 'x').px(7, 6 - s, 'x').l(4, 8 - s, 7, 8 - s, 'n');
    g.l(3, 13, 2 - s, 14, 'n').l(9, 13, 10 + s, 14, 'n'); g.o('k'); }), BK);
  // a hod carrier in a hard hat, the hod full of bricks (lobber)
  R('bk_hod', F(20, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 18, 3, 7 + s, 'tu').r(11, 18, 3, 7 - s, 'tu'); g.r(5, 10, 10, 9, 'Ooo'.slice(0, 2) + 'n'); g.r(5, 13, 10, 1, 'W'); g.e(10, 7, 3.6, 3.6, 'Wwv'.slice(0, 2) + 'w'); g.px(9, 7, 'x').px(11, 7, 'x');
    g.e(10, 3, 5, 2.4, 'Oo'); g.r(5, 4, 10, 1, 'o'); const hy = at ? 0 : 6; g.p([[12, hy + 4], [20, hy], [20, hy + 6], [15, hy + 8]], 's'); g.r(14, hy - 1, 3, 2, 'B').r(17, hy - 2, 3, 2, 'b'); g.l(13, hy + 6, 9, 18, 't'); g.o('k'); }), BK);
  // a welder in a black mask, the torch spitting sparks (ranged: fire)
  R('bk_welder', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 18, 3, 7 + s, 'tu').r(10, 18, 3, 7 - s, 'tu'); g.r(4, 10, 10, 9, 's').r(4, 10, 10, 2, 'S'); g.e(9, 6, 4, 4.4, 'D'); g.r(6, 5, 6, 2, at ? 'F' : 'a');
    g.l(4, 14, 0, 12, 'u'); g.r(-1, 11, 2, 3, 'S'); if (at) { g.px(-1, 10, 'F').px(0, 8, 'f').px(2, 9, 'F'); } g.o('k'); }), BK, { glow: 'Fa' });
  // a drum of acid with hazard stripes, rolling at you to burst (exploder)
  R('bk_drum', F(14, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(2, 2, 10, 13, 'Ssu'.slice(0, 2) + 't'); for (let i = 0; i < 4; i++) g.l(2 + i * 3 + s, 6, 4 + i * 3 + s, 8, 'O'); g.r(2, 6, 10, 1, 'o');
    g.e(7, 2, 5, 1.6, at ? 'A' : 'a'); if (at) g.px(4, 0, 'A').px(9, -1, 'A'); g.px(5, 11, 'x').px(8, 11, 'x'); g.o('k'); }), BK, { glow: 'A' });
  // MORTARJAW: a brick kiln walking on steel girders, a chimney smoking on its head, a furnace mouth full of fire
  R('boss_mortarjaw', F(56, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 42, 7, 15 + s, 'Sst').r(34, 42, 7, 15 - s, 'Sst'); for (let y = 44; y < 56; y += 4) { g.l(14, y, 20, y + 3, 't'); g.l(34, y, 40, y + 3, 't'); } g.r(12, 55, 11, 3, 'u').r(32, 55, 11, 3, 'u');
    g.e(27, 30, 18, 16, 'Bbn'); for (let y = 16; y < 46; y += 3) for (let x = 10 + ((y / 3) & 1) * 3; x < 46; x += 6) if (Math.hypot((x - 27) / 18, (y - 30) / 16) < .92) g.r(x, y, 5, 1, 'n');
    g.r(22, 4, 10, 12, 'Bbn'); g.r(21, 3, 12, 2, 'S'); if (!at) g.e(27 + s, 0, 3, 2, 'w');
    g.e(27, 33, 9, at ? 7 : 5, 'x'); g.e(27, 34, 7, at ? 5 : 3, at ? 'F' : 'f'); for (let x = 20; x < 35; x += 3) g.px(x, 28, 'S');
    g.e(20, 22, 2.4, 2, 'F').e(34, 22, 2.4, 2, 'F'); g.l(17, 19, 23, 21, 'n').l(37, 19, 31, 21, 'n');
    // girder arms
    const arm = (x, dir) => { const ex = x + dir * (at ? 16 : 12), ey = at ? 14 : 40; g.l(x, 26, ex, ey, 's', 1).l(x, 25, ex, ey - 1, 'S'); g.r(ex - 4, ey - 3, 8, 7, 'Sst'); };
    arm(10, -1); arm(44, 1); g.o('k'); }), BK, { glow: 'Ff', light: ['#ff8030', 56, .45] });

  // ================================================================ BUBBLE BASIN: blue + brown bubbles, gold tubes, foam
  const BB = { k: '#06081a', x: '#02030a', Y: '#fff4c0', y: '#f6d868', Q: '#dcae2e', q: '#865c0e', C: '#e0f2ff', c: '#90c0f8', B: '#4880dc', b: '#1e4a9c', n: '#0e2560',
    W: '#ffffff', w: '#c8d8ec', T: '#f4d49a', t: '#b67a34', r: '#6e3e18', P: '#ffa0c0' };
  // a bubble with a face, ready to pop (exploder)
  R('bb_pop', F(12, 13, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? 1 : 0;
    g.e(6, 6 + s, 5 + at, 5 + at - s * .5, 'cBb'); g.e(4, 4 + s, 1.6, 1.4, 'C'); g.px(4, 7 + s, 'n').px(8, 7 + s, 'n'); g.l(5, 9 + s, 7, 9 + s, at ? 'n' : 'b'); g.o('k'); }), BB, { glow: 'C' });
  // a heap of foam with two eyes peering out (caster: freezing foam)
  R('bb_froth', F(20, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    [[6, 11, 5, 4], [14, 11, 5, 4], [10, 7, 6, 5], [4, 7 + s, 3, 3], [16, 6 - s, 3, 3]].forEach(([x, y, rx, ry]) => g.e(x, y, rx, ry, 'Wwc'));
    g.e(8, 8, 1.4, 1.8, 'n').e(12, 8, 1.4, 1.8, 'n'); if (at) for (let i = 0; i < 4; i++) g.e(2 + i * 5, 1, 1.2, 1.2, 'C'); g.o('k'); }), BB);
  // a fish in a gold diving tube, spitting bubbles (ranged)
  R('bb_tubefish', F(20, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[15, 7], [19, 3 + s], [19, 11 - s]], 't'); g.e(10, 7, 7, 5, 'Ttr'); g.r(4, 2, 2, 10, 'Qq'); g.e(5, 6, 2.6, 2.6, 'c'); g.px(5, 6, 'x');
    g.l(10, 2, 13, 0, 'Q').l(10, 12, 12, 13, 'q'); if (at) { g.e(0, 6, 1.6, 1.6, 'C'); g.px(-1, 3, 'C'); } g.o('k'); }), BB);
  // a crab wearing a bubble for a shell (tanky melee)
  R('bb_soapcrab', F(24, 18, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 3; k++) { g.l(8 + k * 3, 13, 5 + k * 2 - s, 17, 'r'); g.l(14 + k * 3, 13, 17 + k * 2 + s, 17, 'r'); }
    g.e(12, 12, 8, 4, 'Ttr'); g.e(12, 6, 7, 6, 'cBb'); g.e(9, 3, 2, 1.6, 'C'); g.px(8, 12, 'x').px(11, 12, 'x');
    const cy = at ? 4 : 10; g.e(2, cy, 3, 2.4, 'Tt'); g.l(1, cy - 1, -1, cy - 3, 't').l(5, cy + 1, 7, 12, 't'); g.o('k'); }), BB);
  // THE FROTHKING: a walrus king with a foam beard, a crown of gold tubes, blowing bubbles from a gold pipe
  R('boss_frothking', F(58, 52, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(32, 34, 22, 16, 'Ttr'); g.e(28, 30, 14, 10, 'T'); g.e(14, 48, 6, 3, 'tr').e(48, 48, 6, 3, 'tr');
    g.e(22, 18, 12, 11, 'Ttr'); g.px(17, 14, 'x').px(25, 14, 'x').px(16, 13, 'W');
    [[13, 24], [19, 26], [25, 26], [31, 24], [16, 30], [22, 31], [28, 30]].forEach(([x, y]) => g.e(x, y + s, 3.4, 3, 'Wwc'));   // foam beard
    g.p([[15, 26], [13, 38], [17, 28]], 'Y').p([[27, 26], [29, 38], [25, 28]], 'Y');   // tusks
    for (let i = 0; i < 5; i++) g.r(13 + i * 4, 3 - (i & 1) * 2, 3, 6 + (i & 1) * 2, 'Qq'); g.r(12, 8, 21, 3, 'Yyq'); for (let i = 0; i < 5; i++) g.e(14.5 + i * 4, 3 - (i & 1) * 2, 1.4, 1.4, 'c');
    g.l(10, 22, 2, at ? 14 : 20, 'Q', 1); g.e(2, at ? 13 : 20, 2.4, 2.4, 'Qq');
    if (at) { g.e(4, 6, 4, 4, 'cBb').e(10, 2, 2.4, 2.4, 'cB'); g.px(3, 5, 'C'); }
    g.o('k'); }), BB, { glow: 'C', light: ['#90c0f8', 52, .35] });

  // ================================================================ BURIAL BOG: black water, boardwalks, headstones, ghost-green light
  const BG = { k: '#0a0c08', x: '#020302', W: '#8a7a5a', w: '#5a4c34', h: '#342a1c', S: '#b0b8aa', s: '#707a70', t: '#3a423c', M: '#4a7a30', m: '#1c3414',
    G: '#a8f8d0', g: '#40b080', e: '#f0fff8', U: '#4a3a22', u: '#2a2014', O: '#d8d4c0', o: '#8a8670', N: '#2a3a30', n: '#141e18', V: '#e8f0ec' };
  // a drowned wight, moss for hair, eyes the colour of marsh light (melee)
  R('bg_wight', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(4, 17, 3, 8 + s, 'Nn').r(9, 17, 3, 8 - s, 'Nn'); g.p([[3, 9], [13, 9], [12, 19], [4, 19]], 'N'); for (let y = 11; y < 19; y += 3) g.l(4, y, 12, y, 'o');
    g.e(8, 6, 4, 4.6, 'son'.slice(0, 2) + 'n'); g.px(6, 6, 'G').px(9, 6, 'G'); g.r(6, 8, 4, 1, 'x'); g.p([[3, 4], [8, 0], [13, 4], [12, 10], [10, 5], [6, 5], [4, 11]], 'M');
    if (at) g.l(3, 11, -1, 7, 's').l(-1, 7, -2, 5, 'O'); else g.l(3, 11, 1, 18, 's'); g.o('k'); }), BG, { glow: 'G' });
  // a will-o'-the-wisp (flying caster)
  R('bg_wisp', F(10, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0; g.p([[5, 0 + s], [9, 8], [5, 13], [1, 8]], 'g'); g.e(5, 8, 3.4, 4, 'Gg'); g.e(5, 8, 1.8, 2.4, 'e'); if (f === 2) g.px(0, 2, 'G').px(9, 1, 'G'); g.o('k'); }), BG, { glow: 'Gge', light: ['#a8f8d0', 20, .45] });
  // a bog leech (swarm)
  R('bg_leech', F(14, 8, 2, (g, f) => { const s = f ? 1 : 0; g.e(7 + s, 4, 6 - s, 2.4 + s * .5, 'Mmm'.slice(0, 2) + 'x'); g.e(2 + s, 4, 2, 2, 'm'); g.e(2 + s, 4, .8, .8, 'G'); for (let x = 4; x < 12; x += 3) g.px(x + s, 3, 'g'); g.o('k'); }), BG);
  // a hunched gravedigger flinging bog mud with a shovel (lobber)
  R('bg_digger', F(20, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 18, 3, 7 + s, 'hu').r(11, 18, 3, 7 - s, 'hu'); g.p([[4, 9], [15, 7], [16, 19], [5, 19]], 'w').p([[4, 9], [10, 8], [9, 19], [5, 19]], 'W');
    g.e(6, 7, 3.4, 3.4, 'So'.concat('t')); g.px(5, 7, 'x'); g.p([[2, 5], [10, 3], [11, 5]], 'h'); g.r(4, 2, 5, 3, 'h');
    const sy = at ? 0 : 10; g.l(14, 20, 2, sy, 'W', 1); g.p([[0, sy - 2], [4, sy - 2], [3, sy + 3], [1, sy + 3]], 's'); if (at) g.e(1, sy - 4, 2, 1.6, 'U'); g.o('k'); }), BG);
  // LADY OF THE MIRE: a drowned bride rising out of the bog, veil and lantern, her skirt sinking into reeds and black water
  R('boss_mirelady', F(48, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    // black water + reeds she rises out of
    g.e(24, 56, 20, 5, 'Nnx'); for (let k = 0; k < 9; k++) g.l(6 + k * 4.5, 58, 5 + k * 4.5 + (k & 1), 46 - (k % 3) * 3, k & 1 ? 'M' : 'm');
    // the veil hangs BEHIND her, from the crown down past the shoulders, torn at the hem
    g.p([[17, 9], [31, 9], [37, 40 + s], [33, 38], [30, 42 - s], [18, 42 + s], [15, 38], [11, 40 - s]], 'g'); g.l(17, 10, 12, 38, 'G').l(31, 10, 36, 38, 'n').l(24, 10, 24, 40, 'G');
    // the dress: a narrow bodice, a skirt that flares and sinks into the bog, green marsh-light in its folds
    g.p([[20, 25], [28, 25], [27, 33], [21, 33]], 'e').l(24, 26, 24, 32, 'G');
    g.p([[21, 33], [27, 33], [36, 54], [12, 54]], 'e').p([[21, 33], [24, 33], [19, 54], [12, 54]], 'V'); for (let y = 38; y < 54; y += 5) g.l(14 + (54 - y) * .3, y, 34 - (54 - y) * .3, y, 'G');
    g.r(20, 32, 8, 2, 'O');   // a sash of old lace
    // arms: one at her side, the other holding the lantern out (raised high in the attack frame)
    g.l(20, 26, 16, 36, 'S').l(19, 26, 15, 36, 's'); const lx = at ? 6 : 8, ly = at ? 8 : 26; g.l(28, 26, lx + 3, ly + 6, 'S');
    g.l(lx + 2, ly - 2, lx + 2, ly, 'o'); g.r(lx, ly, 5, 7, 'ts'.slice(0, 1) + 's'); g.r(lx + 1, ly + 1, 3, 5, 'G'); g.px(lx + 2, ly + 2, 'e');
    // head: grey-green drowned skin, dark wet hair framing it, marsh-light eyes, a crown of bog flowers
    g.e(24, 16, 4.6, 5.6, 'Sst'); g.p([[19, 12], [24, 9], [29, 12], [29, 20], [27, 14], [21, 14], [19, 20]], 'N');
    g.px(22, 16, at ? 'e' : 'G').px(26, 16, at ? 'e' : 'G'); g.l(23, 19, 25, 19, at ? 'x' : 't'); if (at) g.px(24, 20, 'x');
    for (let i = 0; i < 5; i++) g.px(20 + i * 2, 10 - (i & 1), i & 1 ? 'O' : 'M');
    g.o('k'); }), BG, { glow: 'Gge', light: ['#a8f8d0', 56, .45] });

  // ================================================================ CANOPY: sunset silhouettes rim-lit orange, wet green undergrowth
  const CN = { k: '#0a0404', x: '#000000', D: '#1a0e0c', d: '#0e0606', O: '#ffb050', o: '#e86820', Y: '#fff0b0', G: '#80d860', g: '#3a8a30', v: '#1a4a1c',
    R: '#f04030', r: '#901818', B: '#40a0f0', b: '#1a5aa0', W: '#ffffff', E: '#ff3030', F: '#60e070', f: '#20903a' };
  // a howler monkey, a black silhouette with an orange rim (leaper)
  R('cn_howler', F(20, 20, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(11, 11, 5, 4.4, 'D'); g.e(5, 8 - (at ? 2 : 0), 3.6, 3.4, 'D'); g.px(4, 7 - (at ? 2 : 0), 'E'); if (at) g.e(3, 9 - 2, 1.4, 1.6, 'x');
    g.l(8, 14, 5, 19 - s, 'D', 1).l(14, 14, 17, 19 + s, 'D', 1); g.l(15, 9, 19, 4, 'D').l(19, 4, 17, 1, 'D'); g.l(7, 10, 2, at ? 3 : 15, 'D', 1);
    g.l(7, 7, 15, 7, 'O').l(3, 5 - (at ? 2 : 0), 6, 5 - (at ? 2 : 0), 'O').px(11, 7, 'Y'); g.o('k'); }), CN, { glow: 'E' });
  // a sunbird: red and orange, spits embers (flying ranged)
  R('cn_sunbird', F(18, 14, 3, (g, f) => { const w = f === 1 ? -3 : 1, at = f === 2;
    g.p([[9, 7], [4, 1 + w], [13, 4]], 'o').p([[9, 7], [16, 2 + w], [14, 7]], 'R'); g.e(9, 8, 4.4, 2.8, 'Ror'.slice(0, 3)); g.e(4, 6, 2.4, 2.2, 'R'); g.p([[2, 6], [-1, at ? 5 : 7], [2, 7]], 'Y'); g.px(4, 5, 'x');
    g.l(13, 9, 17, 12, 'O').l(13, 10, 16, 13, 'R'); if (at) g.px(-1, 4, 'O').px(-1, 8, 'Y'); g.o('k'); }), CN, { glow: 'OY' });
  // a tree frog with red eyes (swarm)
  R('cn_frog', F(11, 9, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 6 - s, 4, 2.6, 'Ffg'); g.e(4, 3 - s, 1.6, 1.6, 'R').e(8, 3 - s, 1.6, 1.6, 'R'); g.px(4, 3 - s, 'x').px(8, 3 - s, 'x'); g.l(2, 8, 0, 8 - s, 'f').l(10, 8, 11, 8 - s, 'f'); g.o('k'); }), CN);
  // a dusk stalker: a tall shadow that only shows its eyes and its rim of sunset (phaser)
  R('cn_stalker', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[4, 25], [12, 25], [11, 8], [5, 8]], 'D'); g.e(8, 6, 3.6, 4.4, 'D'); g.px(6, 5, 'E').px(9, 5, 'E'); g.l(5, 8, 5, 25, 'O').l(4, 4, 6, 2, 'O');
    if (at) { g.l(5, 11, 0, 6, 'D', 1); g.l(0, 6, -1, 3, 'O'); } else g.l(5, 11, 2, 20, 'D'); g.l(7, 25, 6 - s, 25, 'd'); g.o('k'); }), CN, { glow: 'EO' });
  // DUSKMANE: a black jaguar rim-lit by the sunset, a mane of leaves, eyes like coals
  R('boss_duskmane', F(60, 44, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, hx = at ? 8 : 12, hy = at ? 18 : 12;
    [[20, 0], [27, 1], [42, 0], [49, 1]].forEach(([x, k]) => g.l(x, 26, x - 2 + ((k + f) & 1) * s * 2, 42, 'D', 1));
    g.e(36, 24, 18, 9, 'D'); g.l(52, 20, 58, 10 + s * 2, 'D', 1).l(58, 10 + s * 2, 59, 4, 'D', 1); for (let x = 22; x < 52; x += 5) g.e(x, 22 + (x % 2), 1.2, 1, 'd');
    for (let k = 0; k < 9; k++) { const a = -2.4 + k * .45; g.p([[hx + 9, hy + 6], [hx + 9 + Math.cos(a - .2) * 8, hy + 6 + Math.sin(a - .2) * 8], [hx + 9 + Math.cos(a) * 13, hy + 6 + Math.sin(a) * 12], [hx + 9 + Math.cos(a + .2) * 8, hy + 6 + Math.sin(a + .2) * 8]], k & 1 ? 'g' : 'v'); }
    g.e(hx + 6, hy + 7, 8, 7, 'D'); g.e(hx + 1, hy + 10, 4, 3, 'D'); g.p([[hx + 4, hy], [hx + 6, hy - 4], [hx + 8, hy + 1]], 'D');
    g.px(hx + 3, hy + 6, 'E').px(hx + 4, hy + 6, 'O').px(hx + 8, hy + 6, 'E'); if (at) { g.r(hx - 3, hy + 11, 8, 3, 'x'); for (let i = 0; i < 4; i++) g.px(hx - 2 + i * 2, hy + 11, 'W'); }
    // the sunset rim along the back, the head, the tail
    g.l(22, 15, 50, 15, 'O').l(50, 15, 53, 18, 'o').l(hx + 1, hy + 1, hx + 6, hy - 3, 'O').l(56, 8 + s * 2, 58, 4, 'O'); g.o('k'); }), CN, { glow: 'EO', light: ['#ff9040', 50, .3] });

  // ================================================================ CARPET STORE: rugs, tassels, lamps, moths
  const CP = { k: '#140808', x: '#060202', R: '#d83a3a', r: '#8a1c24', s: '#4a0c14', Y: '#ffe080', y: '#d8a030', q: '#7a5010', B: '#4a7ae0', b: '#243e90', n: '#121e48',
    C: '#f8ecd0', c: '#c8b48a', T: '#b07848', t: '#6a4022', L: '#a0e0ff', l: '#4aa0e0', M: '#a89a8a', m: '#6a5e50', O: '#ffb040' };
  // a rolled rug crawling on its tassels, the roll's end a mouth (charger)
  R('cp_rug', F(24, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 4, 18, 9, 'Rrs'); for (let x = 7; x < 22; x += 4) g.l(x, 4, x + 1, 12, 'Y'); g.l(5, 8, 22, 8, 'B');
    g.e(5, 8, 4, 4.6, 'rs'.concat('x')); g.e(5, 8, 2.4, at ? 3 : 1.6, 'x'); g.px(4, 6, 'C'); for (let x = 7; x < 22; x += 3) g.l(x, 13, x - 1 + ((x + f) & 1) * s, 15, 'Y'); g.o('k'); }), CP);
  // a gold tassel scuttling about (swarm)
  R('cp_tassel', F(8, 11, 2, (g, f) => { const s = f ? 1 : 0; g.e(4, 2, 2, 2, 'Yyq'); g.r(2, 4, 5, 2, 'y'); for (let x = 1; x < 8; x++) g.l(x, 6, x + (x & 1 ? s : -s), 10, x & 1 ? 'Y' : 'y'); g.px(3, 2, 'x').px(5, 2, 'x'); g.o('k'); }), CP);
  // a brass oil lamp, its smoke a little djinn with ember eyes (flying caster: fire)
  R('cp_djinn', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(9, 22, 6, 3, 'Yyq'); g.p([[2, 21], [-1, 19], [3, 23]], 'y'); g.l(14, 21, 17, 18, 'q');
    for (let i = 0; i < 6; i++) g.e(9 + Math.sin(i * 1.1 + f) * 2, 18 - i * 2.4, 2 + i * .45, 1.6, i & 1 ? 'L' : 'l'); g.e(9, 5, 4, 4, 'Ll'); g.px(7, 5, 'O').px(10, 5, 'O');
    if (at) { g.l(5, 8, 0, 4, 'l', 1); g.px(-1, 3, 'O'); } g.o('k'); }), CP, { glow: 'OL', light: ['#80c8ff', 20, .35] });
  // a carpet moth whose wings carry a rug's pattern (flying phaser)
  R('cp_moth', F(18, 14, 3, (g, f) => { const w = f === 1 ? -2 : 1;
    g.p([[9, 7], [1, 1 + w], [2, 12]], 'R').p([[9, 7], [17, 1 + w], [16, 12]], 'r'); g.p([[9, 7], [4, 4 + w * .5], [5, 9]], 'Y').p([[9, 7], [14, 4 + w * .5], [13, 9]], 'y');
    g.e(9, 8, 1.8, 4.4, 'Mm'); g.px(8, 4, 'x').px(10, 4, 'x'); g.l(8, 3, 6, 0, 'm').l(10, 3, 12, 0, 'm'); g.o('k'); }), CP);
  // THE GRAND WEAVER: a tall figure swathed in rugs, a woven mask for a face, six thin arms each holding a shuttle; threads in the attack frame
  R('boss_weaver', F(56, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[16, 22], [40, 22], [46, 58], [10, 58]], 'R'); g.p([[16, 22], [28, 22], [24, 58], [10, 58]], 'r');
    for (let y = 28; y < 58; y += 6) { g.l(12 + (y - 28) * .05, y, 44 - (y - 28) * .05, y, 'Y'); g.l(14, y + 2, 42, y + 2, 'B'); }
    for (let x = 14; x < 44; x += 6) g.p([[x, 40], [x + 3, 36], [x + 6, 40], [x + 3, 44]], 'b');
    for (let x = 11; x < 46; x += 2) g.l(x, 58, x + ((x + f) & 1) * s, 60, 'Y');
    // arms: three a side, each with a shuttle
    for (let k = 0; k < 3; k++) { const y = 26 + k * 6, L = at ? 20 : 14, a = at ? -.9 + k * .35 : -.2 + k * .35;
      const lx = 18 - Math.cos(a) * L, ly = y + Math.sin(a) * L * (at ? 1 : .6), rx = 38 + Math.cos(a) * L, ry = y + Math.sin(a) * L * (at ? 1 : .6);
      g.l(18, y, lx, ly, 'T').l(38, y, rx, ry, 't'); g.r(lx - 3, ly - 1, 5, 2, 'Yq'.slice(0, 1) + 'q'); g.r(rx - 2, ry - 1, 5, 2, 'yq');
      if (at) { g.l(lx, ly, 28, 4, 'C'); g.l(rx, ry, 28, 4, 'c'); } }
    g.e(28, 14, 8, 9, 'Ccq'.slice(0, 2) + 't'); for (let y = 8; y < 22; y += 2) g.l(21, y, 35, y, y % 4 ? 'c' : 'C'); for (let x = 22; x < 35; x += 3) g.l(x, 7, x, 21, 'q');
    g.r(23, 13, 4, 2, 'x').r(30, 13, 4, 2, 'x'); g.px(24, 13, 'O').px(31, 13, 'O'); g.p([[19, 8], [28, 0 - s], [37, 8]], 'B').l(28, 0 - s, 28, 6, 'Y');
    g.o('k'); }), CP, { glow: 'O', light: ['#ffb040', 48, .35] });
})();
