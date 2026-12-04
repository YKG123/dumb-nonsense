// Lanternwitch — MAP FOES batch 2b: monsters + rulers of Headquarters (geosphere), Glacier, Greenhouse, Grotto, Hoard, Infestation,
// Karst (jade), Locked City (lockcity), Reflection (mirrors), Terrace (mosaic).  Data js/data/foes_maps3.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 walk, 2 attack.
// g.l(x0,y0,x1,y1,c,th): th is 1 (double width) or a second colour char, never a number > 1.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));

  // ================================================================ HEADQUARTERS (geosphere): pale green panels, coloured stripes, fluorescent light, orange pools
  const GS = { k: '#0a120e', x: '#000000', G: '#d8f0d8', g: '#98c0a0', h: '#5a8068', n: '#2e4a3a', O: '#ff9a30', o: '#c85a10', P: '#ff70a0', W: '#ffffff', w: '#e8f0ff',
    D: '#3a4048', d: '#1e2228', S: '#f0c8a0', s: '#b08460', R: '#ff3030', Y: '#fff070', B: '#4a8aff', b: '#2a4a90', T: '#c8b890' };
  // a security guard with a stun pistol (ranged: light)
  R('gs_guard', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(4, 18, 2, 8, 'd').r(8, 18, 2, 8 - s, 'd'); g.r(2, 9, 10, 10, 'bb'.slice(0, 1) + 'n'); g.r(2, 9, 10, 10, 'b'); g.px(4, 11, 'Y'); g.l(2, 15, 11, 15, 'd');
    g.e(7, 6, 3.4, 3.6, 'Ss'.concat('s')); g.px(6, 6, 'x').px(8, 6, 'x'); g.r(3, 1, 9, 3, 'b'); g.r(2, 3, 11, 1, 'd');
    if (at) { g.l(2, 12, -1, 11, 'b'); g.r(-3, 10, 3, 2, 'D'); g.px(-4, 10, 'Y'); } else g.r(0, 14, 3, 2, 'D'); g.o('k'); }), GS, { glow: 'Y' });
  // a maintenance bot on treads, mopping orange goo (swarm)
  R('gs_bot', F(12, 12, 2, (g, f) => { const s = f ? 1 : 0; g.r(1, 8, 10, 3, 'D'); for (let x = 2; x < 11; x += 2) g.px(x + s, 9, 'd'); g.r(2, 2, 8, 6, 'Ggh'); g.r(3, 3, 6, 3, 'x'); g.px(4, 4, 'O').px(7, 4, 'O');
    g.l(6, 2, 6, 0, 'h'); g.px(6, -1, f ? 'R' : 'n'); g.o('k'); }), GS, { glow: 'OR' });
  // a hazmat worker lobbing canisters of orange goo (lobber)
  R('gs_hazmat', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(4, 18, 3, 8, 'Yy'.slice(0, 1) + 'o').r(9, 18, 3, 8 - s, 'Yo'); g.e(8, 13, 6, 6, 'Yoo'.slice(0, 1) + 'Yo'); g.e(8, 13, 6, 6, 'Y'); g.l(3, 13, 13, 13, 'o');
    g.e(8, 5, 4.4, 4.4, 'Y'); g.e(7, 5, 3, 2.4, 'w'); g.px(6, 5, 'x').px(8, 5, 'x'); g.e(12, 8, 1.6, 1.6, 'D');
    const cy = at ? 0 : 14; g.r(at ? 0 : 0, cy, 3, 4, 'O'); g.px(1, cy, 'R'); g.o('k'); }), GS);
  // a security camera that hops off the wall on its bracket legs (turret? no: phaser that blinks out of the feed)
  R('gs_camera', F(16, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(8, 9, 4, 15, 'D').l(8, 9, 12, 15 + s - s, 'D'); g.r(4, 2, 10, 6, 'Ggh'); g.e(3, 5, 2.4, 2.4, 'D'); g.e(2, 5, 1.4, 1.4, at ? 'Y' : 'R'); g.px(12, 3, 'R');
    if (at) g.l(1, 5, -2, 5, 'Y'); g.o('k'); }), GS, { glow: 'RY' });
  // THE DIRECTOR: a mainframe on caterpillar treads, a huge alarm screen for a face (it shows a face, then ALERT), cable arms with clamps
  R('boss_director', F(56, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 46, 44, 9, 'Dd'); for (let x = 8; x < 48; x += 4) g.r(x + (s ? 2 : 0), 47, 2, 7, 'd'); g.e(8, 50, 4, 4, 'D').e(48, 50, 4, 4, 'D');
    g.r(10, 18, 36, 28, 'Ggh'); g.r(10, 28, 36, 4, at ? 'R' : 'P'); for (let y = 34; y < 44; y += 3) for (let x = 14; x < 44; x += 4) g.px(x, y, (x + y + f) % 3 ? 'h' : 'O');
    g.r(8, 2, 40, 18, 'Dd'); g.r(10, 4, 36, 14, at ? 'R' : 'n');
    if (at) { g.d(15, 8, 'WW WW WWW WWW W W'); g.d(15, 10, 'W  W  W   W W WW '); g.d(15, 12, 'WW W  WW  WW  W W'); }
    else { g.r(18, 8, 5, 3, 'O').r(33, 8, 5, 3, 'O'); g.px(20, 9, 'x').px(35, 9, 'x'); g.r(21, 14, 14, 1, 'O'); }
    // cable arms
    for (const [x0, dir] of [[10, -1], [46, 1]]) { let px = x0, py = 24; for (let k = 1; k <= 6; k++) { const nx = x0 + dir * k * (at ? 1.4 : 1), ny = 24 + (at ? -k * 2.4 : k * 3) + Math.sin(k + f) ; g.l(px, py, nx, ny, 'D', 1); px = nx; py = ny; } g.p([[px - 2, py], [px + 2, py], [px + dir * 3, py + 3], [px, py + 1], [px - dir * 3, py + 3]], 'g'); }
    g.e(46, 2, 1.4, 1.4, f & 1 ? 'R' : 'Y'); g.o('k'); }), GS, { glow: 'ROYP', light: ['#ffb070', 52, .4] });

  // ================================================================ GLACIER: deep blue ice vaults
  const GL = { k: '#020818', x: '#000208', W: '#ffffff', w: '#e8fcff', I: '#b0e4f8', i: '#70bce6', j: '#3c90cc', n: '#14447e', N: '#0a2450', S: '#c8d0e0', s: '#8a96b0', t: '#4e5a78',
    C: '#a0fff8', B: '#405a90', Y: '#fff0a0' };
  // an ice mite: a crawling chip of ice (swarm)
  R('gl_mite', F(12, 9, 2, (g, f) => { const s = f ? 1 : 0; g.p([[1, 5], [5, 1 + s], [11, 3], [10, 7], [4, 8]], 'i'); g.p([[1, 5], [5, 1 + s], [6, 5]], 'w'); g.px(4, 5, 'n').px(7, 5, 'n');
    g.l(3, 8, 2 - s, 9, 'j').l(8, 8, 9 + s, 9, 'j'); g.o('k'); }), GL, { glow: 'w' });
  // a shardling: a cluster of ice spikes that cracks and bursts (exploder)
  R('gl_shard', F(14, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? 1 : 0;
    g.p([[7, 0 - at], [10, 9], [4, 9]], 'w').p([[2, 3 + s], [6, 12], [1, 11]], 'i').p([[12, 2 - s], [13, 12], [8, 11]], 'I'); g.e(7, 12, 5, 3, 'Iij'); g.px(5, 12, 'N').px(9, 12, 'N');
    if (at) g.l(4, 6, 10, 10, 'n').l(9, 4, 6, 9, 'n'); g.o('k'); }), GL, { glow: 'w' });
  // a frost drake hatchling, wings of thin ice (flying ranged: cold)
  R('gl_drake', F(20, 16, 3, (g, f) => { const w = f === 1 ? -3 : 1, at = f === 2;
    g.p([[10, 8], [3, 1 + w], [8, 11]], 'I').p([[12, 8], [19, 1 + w], [15, 11]], 'i'); g.e(11, 10, 5, 3, 'Iij'); g.e(5, 7, 3, 2.6, 'Iij'); g.l(2, 6, 0, 4, 'w').l(4, 5, 4, 2, 'w');
    g.px(4, 7, 'n'); g.l(15, 11, 19, 14, 'j'); if (at) g.e(0, 8, 1.6, 1.4, 'C'); g.o('k'); }), GL, { glow: 'C' });
  // an ice knight frozen into his armour (tanky melee)
  R('gl_knight', F(20, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 20, 3, 8 + s, 'st').r(11, 20, 3, 8 - s, 'st'); g.r(4, 10, 12, 11, 'Sst'); g.p([[4, 10], [16, 10], [16, 14], [4, 18]], 'I');
    g.e(10, 6, 4.4, 5, 'Sst'); g.r(7, 6, 6, 1, 'x'); g.px(8, 6, 'C').px(11, 6, 'C'); g.p([[6, 3], [10, -1], [14, 3]], 'w');
    if (at) { g.l(4, 12, 1, 0, 'w', 1); g.p([[-1, 0], [1, -3], [3, 0]], 'W'); } else { g.l(4, 14, 1, 26, 'w', 1); } g.r(14, 12, 5, 8, 'Iij'); g.o('k'); }), GL, { glow: 'C' });
  // THE GLACIER HEART: a crystal giant, the heart of the vault: a body of stacked blue ice blocks around a glowing core, shard crown
  R('boss_glacierheart', F(56, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[16, 46], [24, 46], [22, 59 + s], [14, 59]], 'j').p([[32, 46], [40, 46], [42, 59], [34, 59 - s]], 'j');
    g.p([[12, 20], [44, 20], [48, 36], [38, 48], [18, 48], [8, 36]], 'i'); g.p([[12, 20], [28, 20], [24, 48], [18, 48], [8, 36]], 'I'); g.l(28, 20, 24, 48, 'w');
    g.p([[14, 30], [20, 26], [18, 40]], 'j').p([[40, 28], [44, 34], [36, 40]], 'n');
    g.e(28, 33, 6, 6, 'Ww'.concat('C')); g.e(28, 33, 4 + (f === 1 ? 1 : 0), 4 + (f === 1 ? 1 : 0), at ? 'W' : 'C');
    // arms of ice blocks
    const ax = at ? 4 : 2, ay = at ? 6 : 34; g.l(12, 24, ax + 4, ay, 'j', 1); g.p([[ax - 2, ay - 4], [ax + 8, ay - 6], [ax + 9, ay + 4], [ax, ay + 6]], 'I'); g.l(44, 24, 52, 36, 'j', 1); g.p([[48, 32], [56, 34], [54, 44], [46, 42]], 'i');
    g.p([[18, 20], [28, 10], [38, 20]], 'i'); g.e(28, 15, 5, 4, 'Iij'); g.r(25, 14, 2, 2, 'N').r(30, 14, 2, 2, 'N'); g.px(25, 14, 'C').px(31, 14, 'C');
    for (let k = 0; k < 5; k++) g.p([[20 + k * 4, 10], [22 + k * 4, 0 + (k % 2) * 4 - (at ? 2 : 0)], [24 + k * 4, 10]], k & 1 ? 'w' : 'I');
    g.o('k'); }), GL, { glow: 'CW', light: ['#a0e8ff', 56, .45] });

  // ================================================================ GREENHOUSE (permafrost plantation): glass houses in snow, frozen plants
  const GH = { k: '#081210', x: '#020604', G: '#a8f080', g: '#50a840', v: '#246a24', W: '#ffffff', w: '#e0f0f8', B: '#a0d0f0', b: '#5a90c0', T: '#c89a60', t: '#8a6034', u: '#4a3018',
    R: '#ff4a5a', r: '#a01a2a', Y: '#fff070', O: '#ff9a40', S: '#f0c8a0', s: '#b08460', D: '#4a4a52', P: '#ffb0e0' };
  // a flytrap in a pot (turret: frost seeds)
  R('gh_flytrap', F(18, 22, 3, (g, f) => { const at = f === 2, s = f === 1 ? 1 : 0;
    g.p([[4, 15], [14, 15], [13, 22], [5, 22]], 'T').l(4, 15, 14, 15, 'W'); g.l(9, 15, 9, 10, 'g', 1);
    const o = at ? 4 : 2; g.p([[9, 9], [1, 3 - o], [3, 9 - s]], 'g').p([[9, 9], [1, 11 + o], [3, 9]], 'g'); g.p([[8, 9], [3, 4 - o], [3, 9]], 'R').p([[8, 9], [3, 10 + o], [3, 9]], 'r');
    for (let k = 0; k < 4; k++) { g.px(2 + k, 3 - o + k, 'W'); g.px(2 + k, 11 + o - k, 'W'); } g.p([[10, 13], [16, 10], [12, 14]], 'G'); g.l(4, 15, 14, 15, 'w'); g.o('k'); }), GH);
  // a frost beetle with a seed-shell (swarm)
  R('gh_beetle', F(12, 9, 2, (g, f) => { const s = f ? 1 : 0; g.e(7, 4, 5, 3.6, 'Gg'.concat('v')); g.l(7, 1, 7, 8, 'v'); g.e(2, 5, 2, 2, 'D'); g.px(1, 4, 'B'); g.px(5, 2, 'w').px(9, 3, 'w');
    g.l(4, 8, 3 - s, 9, 'D').l(9, 8, 10 + s, 9, 'D'); g.o('k'); }), GH);
  // a frozen gardener with hedge shears (melee)
  R('gh_gardener', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 18, 3, 8, 'u').r(10, 18, 3, 8 - s, 'u'); g.r(3, 9, 12, 10, 'gv'); g.r(5, 11, 8, 8, 'b'); g.l(5, 11, 4, 8, 'b').l(12, 11, 13, 8, 'b');
    g.e(9, 6, 3.4, 3.6, 'wB'.slice(0, 1) + 'B'); g.px(8, 6, 'b').px(10, 6, 'b'); g.p([[3, 4], [9, 0], [15, 4], [14, 5], [4, 5]], 'T'); g.l(3, 4, 15, 4, 't');
    if (at) { g.l(3, 12, -2, 6, 'D'); g.l(3, 12, -2, 10, 'D'); } else { g.l(3, 13, 0, 20, 'D'); g.l(3, 13, -1, 18, 'D'); } g.e(4, 13, 1.4, 1.4, 'R'); g.o('k'); }), GH);
  // a spore pod that drifts over and bursts in a frosty puff (exploder: cold)
  R('gh_pod', F(12, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? 1 : 0;
    g.e(6, 7, 5 + at, 5.4 + at, 'Ppq'.slice(0, 2) + 'r'); g.e(6, 7, 5 + at, 5.4 + at, 'P'); g.e(4, 5, 1.6, 1.6, 'W'); for (let k = 0; k < 4; k++) g.px(3 + k * 2, 9 + (k & 1), 'r');
    g.l(6, 1, 6, -1 + s, 'g'); g.px(4, 7, 'x').px(8, 7, 'x'); g.o('k'); }), GH);
  // THE HEAD GARDENER: a giant scarecrow of frozen straw in a gardener's coat, shears for one hand, a watering can for the other
  R('boss_headgardener', F(54, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(24, 40, 22, 60, 'T', 1).l(30, 40, 33, 60, 'T', 1); for (let k = 0; k < 4; k++) g.l(20 + k * 2, 58, 18 + k * 3, 62, 'Y');   // straw feet
    g.p([[14, 20], [40, 20], [44, 46], [10, 46]], 'g').p([[14, 20], [26, 20], [24, 46], [10, 46]], 'G'); g.r(18, 30, 6, 6, 'v').r(30, 30, 6, 6, 'v'); for (let x = 12; x < 44; x += 3) g.l(x, 46, x - 1 + (x & 1) * 2, 50, 'Y');
    g.l(14, 22, 40, 22, 'T', 1);   // the crossbar
    g.e(27, 13, 7, 7, 'Tt'.concat('u')); g.e(27, 13, 6, 6, 'T'); g.p([[22, 9], [24, 12], [21, 12]], 'x').p([[32, 9], [30, 12], [33, 12]], 'x'); g.px(23, 11, 'B').px(31, 11, 'B'); g.l(22, 17, 32, 17, 'u');
    for (let x = 22; x < 33; x += 2) g.px(x, 17 + (x & 1), 'x');
    g.p([[16, 7], [27, -1], [38, 7], [42, 9], [12, 9]], 'tu'.slice(0, 1)); g.l(12, 9, 42, 9, 'u'); g.r(22, 4, 10, 2, 'R');
    // frost on him
    for (let i = 0; i < 9; i++) g.px(14 + (i * 13) % 28, 22 + (i * 7) % 22, 'W');
    // shears + watering can
    if (at) { g.l(14, 22, 4, 10, 'G', 1); g.l(4, 10, -1, 0, 'D', 1); g.l(4, 10, 6, -1, 'D', 1); } else { g.l(14, 22, 6, 34, 'G', 1); g.l(6, 34, 1, 44, 'D', 1); g.l(6, 34, 4, 46, 'D', 1); }
    g.l(40, 22, 46, 32, 'G', 1); g.r(42, 32, 10, 8, 'Bbb'.slice(0, 2) + 'b'); g.l(51, 34, 54, 30, 'b'); g.px(54, 29, 'W');
    g.o('k'); }), GH, { light: ['#c8f0ff', 50, .3] });

  // ================================================================ GROTTO: mottled violet rock, cyan grass, glowing runes, starlit water
  const GT = { k: '#0a0618', x: '#020108', V: '#b098e0', v: '#7058b0', p: '#43327a', P: '#241a48', C: '#80fff0', c: '#30c8c0', n: '#147a78', W: '#ffffff', w: '#e0e8ff',
    S: '#a8a4c0', s: '#6a6888', t: '#3a3858', Y: '#fff8b0', M: '#ff90e0', G: '#60e0a0' };
  // a rune moth whose wings carry a glowing glyph (flying phaser)
  R('gt_moth', F(18, 14, 3, (g, f) => { const w = f === 1 ? -2 : 1;
    g.p([[9, 7], [1, 1 + w], [3, 12]], 'v').p([[9, 7], [17, 1 + w], [15, 12]], 'p'); g.l(4, 4 + w * .6, 6, 8, 'C').l(5, 6, 3, 8, 'C').l(14, 4 + w * .6, 12, 8, 'C').l(13, 6, 15, 8, 'C');
    g.e(9, 8, 1.8, 4.4, 'Ss'.concat('t')); g.px(8, 4, 'C').px(10, 4, 'C'); g.l(8, 3, 6, 0, 's').l(10, 3, 12, 0, 's'); g.o('k'); }), GT, { glow: 'C' });
  // a moss toad that spits starlit slime (lobber)
  R('gt_toad', F(18, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(10, 9, 7, 5, 'Vvp'); g.e(6, 5, 3, 2.6, 'Vv'.concat('p')); g.e(13, 5, 3, 2.6, 'Vv'.concat('p')); g.px(6, 4, 'C').px(13, 4, 'C');
    g.l(2, 8, 18, 8, 'c'); for (let x = 5; x < 16; x += 3) g.px(x, 11, 'C'); g.e(4, 10, 2.4, at ? 2 : 1, 'x'); g.l(3, 13, 1 - s, 14, 'p').l(16, 13, 18 + s, 14, 'p'); g.o('k'); }), GT, { glow: 'C' });
  // a will-o-wisp of starlight (flying caster: light)
  R('gt_wisp', F(10, 14, 3, (g, f) => { const s = f === 1 ? 1 : 0; g.p([[5, 0 + s], [9, 8], [5, 13], [1, 8]], 'c'); g.e(5, 8, 3.4, 4, 'Cc'); g.e(5, 8, 1.8, 2.4, 'W');
    if (f === 2) g.px(0, 2, 'Y').px(9, 1, 'Y'); g.o('k'); }), GT, { glow: 'CcW', light: ['#80fff0', 20, .45] });
  // a rune golem: a slab of violet stone, the glyph on its chest alight (tanky melee)
  R('gt_golem', F(22, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 19, 5, 7 + s, 'vp').r(12, 19, 5, 7 - s, 'vp'); g.p([[3, 6], [19, 6], [20, 20], [2, 20]], 'v'); g.p([[3, 6], [11, 6], [10, 20], [2, 20]], 'V'); for (let x = 4; x < 19; x += 4) g.px(x, 16, 'p');
    g.l(8, 10, 14, 10, 'C').l(11, 8, 11, 16, 'C').l(8, 15, 14, 13, 'C'); g.r(7, 1, 8, 6, 'Vvp'); g.px(9, 3, 'C').px(13, 3, 'C'); g.l(6, 2, 7, 0, 'G').l(15, 1, 16, -1, 'G');
    if (at) { g.l(3, 8, -1, 2, 'v', 1); g.r(-3, -1, 5, 5, 'Vvp'); } else g.r(-1, 12, 5, 6, 'Vvp'); g.o('k'); }), GT, { glow: 'C' });
  // THE STARLIT STAG: a great stag of violet stone; its antlers are branches of glowing runes, stars caught between the tines
  R('boss_starstag', F(58, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, hx = at ? 8 : 12, hy = at ? 26 : 20;
    [[24, 0], [30, 1], [42, 0], [48, 1]].forEach(([x, k]) => { g.l(x, 40, x - 1 + ((k + f) & 1) * s * 2, 53, 'p', 1); g.r(x - 1 + ((k + f) & 1) * s * 2, 53, 3, 2, 'P'); });
    g.e(36, 34, 16, 9, 'Vvp'); for (let i = 0; i < 6; i++) g.px(26 + i * 4, 32 + (i & 1) * 3, 'C');   // runes along the flank
    g.l(52, 30, 56, 27, 'v'); g.e(56, 28, 2, 2, 'w');
    g.p([[hx + 6, hy + 6], [hx + 14, hy + 2], [28, 28], [24, 38]], 'v'); g.e(hx + 6, hy + 6, 6, 5, 'Vvp'); g.e(hx + 1, hy + 9, 3, 2.4, 'v'); g.px(hx - 1, hy + 9, 'x');
    g.px(hx + 5, hy + 5, 'C'); g.l(hx + 8, hy + 1, hx + 10, hy - 1, 'v');   // ear
    // antlers: rune branches
    const ant = (x, y, dir) => { g.l(x, y, x + dir * 4, y - 12, 'C'); g.l(x + dir * 2, y - 6, x - dir * 4, y - 12, 'C'); g.l(x + dir * 4, y - 12, x + dir * 10, y - 18, 'C'); g.l(x + dir * 4, y - 12, x + dir * 2, y - 20, 'C'); g.l(x + dir * 7, y - 15, x + dir * 12, y - 12, 'c'); };
    ant(hx + 6, hy, 1); ant(hx + 4, hy + 1, -1);
    for (let i = 0; i < 4; i++) g.px(hx + 2 + i * 4, hy - 16 - ((i + f) % 3), 'Y');
    if (at) g.e(hx - 2, hy + 12, 3, 1.4, 'C');
    g.o('k'); }), GT, { glow: 'CcY', light: ['#80fff0', 52, .45] });

  // ================================================================ HOARD: gold coin, gilt, black rock with lava, chests and crowns
  const HO = { k: '#140804', x: '#040100', Y: '#fff2a0', y: '#f0c040', q: '#b07a18', z: '#5a3a08', D: '#3a3030', d: '#1c1616', L: '#ffb030', l: '#e05010', R: '#ff3a20', r: '#a01810',
    T: '#b07a48', t: '#6a4020', G: '#50c060', g: '#2a7a30', W: '#ffffff', V: '#c060ff', B: '#40a0ff', S: '#e8c8a0' };
  // a kobold coin-thief with a sack (swarm)
  R('ho_kobold', F(12, 14, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 9 - s, 3.4, 3.4, 'Gg'); g.e(4, 5 - s, 3, 2.6, 'G'); g.p([[5, 3 - s], [8, 0 - s], [7, 4 - s]], 'g'); g.px(3, 5 - s, 'Y').px(1, 6 - s, 'x');
    g.e(10, 7, 2.4, 3, 'T'); g.px(10, 4, 'y'); g.l(4, 12, 3 - s, 14, 'g').l(8, 12, 9 + s, 14, 'g'); g.o('k'); }), HO, { glow: 'Y' });
  // a mimic chest with a lolling tongue (tanky melee)
  R('ho_mimic', F(20, 18, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, o = at ? 5 : 1 + s;
    g.r(2, 9, 16, 8, 'Tt'.concat('t')); g.r(2, 9, 16, 2, 'y'); g.r(9, 11, 2, 3, 'y'); g.p([[2, 9 - o], [18, 9 - o], [18, 2 - o], [2, 2 - o]], 'T'); g.r(2, 2 - o, 16, 2, 'q');
    g.r(3, 9 - o, 14, o, 'x'); for (let x = 3; x < 17; x += 2) { g.px(x, 9 - o, 'W'); g.px(x + 1, 8, 'W'); } if (at) g.p([[4, 8], [0, 12], [-2, 9], [2, 6]], 'R');
    g.px(6, 5 - o, 'Y').px(13, 5 - o, 'Y'); g.o('k'); }), HO, { glow: 'Y' });
  // a little red drake that spits fire (flying ranged: fire)
  R('ho_drake', F(20, 16, 3, (g, f) => { const w = f === 1 ? -3 : 1, at = f === 2;
    g.p([[10, 8], [3, 1 + w], [8, 11]], 'r').p([[12, 8], [19, 1 + w], [15, 11]], 'R'); g.e(11, 10, 5, 3, 'Rr'.concat('r')); g.e(5, 7, 3, 2.6, 'R'); g.l(3, 5, 2, 3, 'y').l(5, 5, 6, 2, 'y');
    g.px(4, 7, 'Y'); g.l(15, 11, 19, 14, 'r'); if (at) { g.e(0, 8, 2, 1.4, 'L'); g.px(-1, 7, 'Y'); } g.o('k'); }), HO, { glow: 'YL' });
  // a hoard cultist, a coin mask and a censer of embers (caster: fire)
  R('ho_cultist', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[2, 25], [14, 25], [12, 9], [4, 9]], 'r').p([[2, 25], [8, 25], [8, 9], [4, 9]], 'R'); g.l(4, 15, 12, 15, 'y');
    g.e(8, 6, 4, 4.4, 'rr'.slice(0, 1) + 'r'); g.e(8, 7, 3, 3, 'Yyq'); g.px(7, 7, 'x').px(9, 7, 'x');
    if (at) { g.l(3, 12, 0, 5, 'R'); g.e(0, 4, 2, 2, 'L'); g.px(-1, 2, 'Y'); } else g.e(2, 16, 2, 2, 'y'); g.l(5, 25, 5, 25 + s, 'r'); g.o('k'); }), HO, { glow: 'L' });
  // GOLDMAW: the hoard dragon, scales crusted with coins, a crown jammed on one horn, lava in the cracks of its jaw
  R('boss_goldmaw', F(62, 50, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, hx = at ? 4 : 8, hy = at ? 22 : 16;
    [[22, 0], [30, 1], [44, 0], [52, 1]].forEach(([x, k]) => { g.l(x, 36, x - 2 + ((k + f) & 1) * s * 2, 47, 'r', 1); g.e(x - 3 + ((k + f) & 1) * s * 2, 48, 3, 1.6, 'D'); });
    g.p([[28, 22], [36, 4 - s], [50, 2], [44, 14], [56, 10 - s], [48, 24]], 'r'); g.p([[28, 22], [36, 4 - s], [40, 14]], 'R');   // wing
    g.e(38, 32, 17, 10, 'Rrr'.slice(0, 2) + 'z'); for (let i = 0; i < 20; i++) g.px(24 + (i * 7) % 28, 26 + (i * 5) % 12, i % 3 ? 'y' : 'Y');   // coin crust
    g.p([[52, 32], [62, 36 + s], [60, 40], [50, 38]], 'r');
    g.p([[hx + 10, hy + 8], [hx + 18, hy + 4], [28, 26], [26, 36]], 'r');   // neck
    g.e(hx + 8, hy + 6, 8, 6, 'Rrz'); g.p([[hx - 2, hy + 6], [hx + 6, hy + 2], [hx + 6, hy + 12], [hx - 2, hy + 10]], 'r');
    g.l(hx - 1, hy + 9, hx + 8, hy + (at ? 13 : 10), 'L'); if (at) { g.p([[hx - 2, hy + 10], [hx + 6, hy + 12], [hx - 1, hy + 15]], 'x'); g.e(hx - 4, hy + 12, 3, 2, 'L'); g.px(hx - 7, hy + 12, 'Y'); }
    g.px(hx + 5, hy + 4, 'Y').px(hx + 6, hy + 4, 'x'); g.l(hx + 10, hy + 1, hx + 16, hy - 6, 'S').l(hx + 13, hy + 2, hx + 20, hy - 3, 'S');
    g.p([[hx + 13, hy - 5], [hx + 21, hy - 6], [hx + 20, hy - 1], [hx + 14, hy]], 'y'); g.px(hx + 15, hy - 6, 'B').px(hx + 18, hy - 7, 'R').px(hx + 20, hy - 6, 'G');   // the crown
    g.o('k'); }), HO, { glow: 'YL', light: ['#ffb040', 56, .45] });

  // ================================================================ INFESTATION: olive stalk, black oil with rainbow sheen, bugs
  const IN = { k: '#0a0a04', x: '#000000', O: '#c8c070', o: '#8a8a3a', q: '#4e4e1c', z: '#26260a', D: '#2a2a2e', d: '#121216', M: '#ff60c0', C: '#60e8ff', Y: '#ffe060',
    G: '#a0e040', g: '#5a9a20', R: '#ff4030', r: '#901a10', W: '#ffffff', T: '#b08a50', t: '#6a5028' };
  // a locust (flying swarm)
  R('in_locust', F(14, 10, 2, (g, f) => { const w = f ? 2 : 0; g.p([[7, 4], [2, 0 + w], [10, 3]], 'O').p([[7, 4], [13, 0 + w], [11, 4]], 'o'); g.e(7, 6, 5, 2, 'Oo'.concat('q')); g.e(2, 5, 1.8, 1.8, 'O');
    g.px(1, 5, 'R'); g.l(3, 7, 1, 10, 'q').l(9, 7, 11, 10, 'q'); g.o('k'); }), IN);
  // an oil beetle, black with a rainbow sheen (tanky melee)
  R('in_beetle', F(24, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? -2 : 0;
    for (let i = 0; i < 3; i++) g.l(8 + i * 5, 11, 6 + i * 5 - s * (i & 1 ? 1 : -1), 15, 'd');
    g.e(14, 8, 9, 6, 'Dd'); g.l(14, 2, 14, 13, 'x'); g.l(8, 4, 12, 3, 'M').l(16, 3, 20, 5, 'C').l(9, 6, 11, 5, 'Y');
    g.e(4 + at, 9, 3.4, 3, 'Dd'); g.px(3 + at, 8, 'R'); g.l(1 + at, 9, -2 + at, 4, 'D').l(-2 + at, 4, -1 + at, 2, 'D'); g.o('k'); }), IN, { glow: 'R' });
  // a spitter grub reared up to spit acid (ranged)
  R('in_spitter', F(14, 22, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let i = 0; i < 5; i++) g.e(7 + (i > 2 ? 1 : 0) * s, 20 - i * 3.4, 4.4 - i * .3, 2.6, i & 1 ? 'Oo' .concat('q'): 'O'.concat('oq'));
    g.e(6, 4, 3.4, 3.4, 'Ooq'); g.e(4, 5, 2, at ? 2 : 1, 'x'); g.px(5, 2, 'R').px(8, 2, 'R'); if (at) { g.e(0, 5, 1.6, 1.4, 'G'); g.px(-1, 3, 'G'); } g.o('k'); }), IN, { glow: 'G' });
  // a fat larva that bursts in acid (exploder)
  R('in_larva', F(14, 10, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? 1 : 0; for (let i = 0; i < 4; i++) g.e(11 - i * 3, 6 - at, 3 + at, 3.4 + at - ((i + s) & 1) * .6, 'Ooq');
    g.e(2, 6, 2.4, 2.4, 'T'); g.px(1, 5, 'x'); if (at) for (let i = 0; i < 4; i++) g.px(3 + i * 3, 2, 'G'); g.o('k'); }), IN, { glow: 'G' });
  // THE LOCUST QUEEN: a huge bloated locust with a crown of feelers, wings like stained glass smeared in oil, an egg sac dragging behind
  R('boss_locustqueen', F(60, 50, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(48, 34, 12, 10, 'Oo'.concat('q')); for (let i = 0; i < 6; i++) g.e(42 + (i % 3) * 5, 30 + ((i / 3) | 0) * 6, 2, 1.6, 'T');   // egg sac
    for (let k = 0; k < 3; k++) { g.l(18 + k * 7, 34, 12 + k * 7 - s, 46, 'q', 1); g.l(12 + k * 7 - s, 46, 10 + k * 7, 49, 'z'); }
    g.p([[26, 22], [8, 2 + s * 2], [40, 6], [42, 20]], 'O'); g.p([[30, 22], [20, 0 - s * 2], [54, 4], [46, 22]], 'o');   // wings
    g.l(26, 20, 12, 4, 'q').l(32, 20, 26, 2, 'q').l(38, 20, 46, 6, 'q'); g.l(16, 8, 22, 12, 'M').l(30, 6, 36, 10, 'C').l(42, 10, 46, 14, 'Y');
    g.e(28, 30, 13, 7, 'Ooq'); for (let x = 18; x < 40; x += 4) g.l(x, 25, x, 36, 'q');
    g.e(12, 28, 7, 6, 'Ooq'); g.e(8, 26, 3, 3, 'R'); g.px(7, 25, 'W'); g.l(6, 32, 4, at ? 38 : 35, 'z').l(10, 33, 10, at ? 40 : 36, 'z');
    for (let k = 0; k < 4; k++) g.l(12 + k, 22, 6 + k * 4, 12 - (k & 1) * 3 - s, 'q');   // feelers (a crown)
    if (at) for (let i = 0; i < 5; i++) g.px(0 + i * 2, 36 + (i & 1) * 3, 'G');
    g.o('k'); }), IN, { glow: 'R', light: ['#e0e080', 52, .3] });

  // ================================================================ KARST (jade): pink crags, moss, cherry blossom, bamboo, jade shrines
  const JD = { k: '#140810', x: '#060204', P: '#ffd0e0', p: '#f098b8', q: '#b05a80', J: '#a0f0c0', j: '#40b080', n: '#186048', S: '#e8c8b8', s: '#b08878', t: '#6a4a40',
    W: '#ffffff', w: '#f8e8f0', Y: '#ffe070', y: '#c89a20', R: '#e83a3a', r: '#901818', G: '#90d050', g: '#4a8a28', D: '#2a1a20', O: '#d89050' };
  // a crag monkey (leaper)
  R('jd_monkey', F(16, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(9, 9, 4.4, 4, 'Oo'.slice(0, 1) + 'tt'.slice(0, 1) + 't'); g.e(5, 6 - (at ? 2 : 0), 3.6, 3.4, 'O'); g.e(4, 7 - (at ? 2 : 0), 2.2, 2, 'P'); g.px(3, 6 - (at ? 2 : 0), 'x').px(5, 6 - (at ? 2 : 0), 'x');
    g.l(7, 12, 5, 15 - s, 't', 1).l(11, 12, 13, 15 + s, 't', 1); g.l(13, 8, 16, 4, 't').l(16, 4, 14, 1, 't'); g.l(6, 9, 2, at ? 3 : 13, 't'); g.o('k'); }), JD);
  // a red-crowned crane that flings blossom darts (flying ranged)
  R('jd_crane', F(22, 16, 3, (g, f) => { const w = f === 1 ? -3 : 1, at = f === 2;
    g.p([[11, 8], [2, 1 + w], [8, 10]], 'W').p([[13, 8], [21, 1 + w], [16, 10]], 'w'); g.l(2, 1 + w, 5, 3 + w, 'D').l(21, 1 + w, 18, 3 + w, 'D');
    g.e(12, 9, 5, 2.6, 'W'); g.l(8, 8, 4, 4, 'W', 1); g.e(4, 4, 2, 1.6, 'W'); g.px(4, 3, 'R'); g.l(2, 4, at ? -2 : -1, at ? 3 : 5, 'Y'); g.l(16, 10, 21, 13, 'D'); if (at) g.px(-3, 2, 'P'); g.o('k'); }), JD);
  // a jade guardian lion statue come awake (tanky melee)
  R('jd_guardian', F(24, 20, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? -2 : 0;
    g.r(7, 14, 4, 6 + s, 'jn').r(16, 14, 4, 6 - s, 'jn'); g.e(14, 11, 8, 5, 'Jjn'); g.e(6 + at, 8, 6, 6, 'Jjn'); for (let k = 0; k < 7; k++) g.e(6 + at + Math.cos(k) * 5, 8 + Math.sin(k) * 5, 1.6, 1.6, 'j');
    g.e(5 + at, 8, 3.4, 3.4, 'J'); g.px(4 + at, 7, 'x').px(7 + at, 7, 'x'); g.l(3 + at, 10, 7 + at, 10, f === 2 ? 'R' : 'n'); g.e(22, 8, 2, 2, 'jn'); g.e(14, 16, 2, 1.6, 'R'); g.o('k'); }), JD);
  // a swirl of cherry petals with a face (swarm)
  R('jd_petal', F(11, 11, 2, (g, f) => { const s = f ? 1 : 0; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + s * .6; g.e(5 + Math.cos(a) * 3, 5 + Math.sin(a) * 3, 2, 1.6, k & 1 ? 'p' : 'P'); }
    g.e(5, 5, 1.6, 1.6, 'Y'); g.px(4, 5, 'x').px(6, 5, 'x'); g.o('k'); }), JD);
  // THE STONE SAGE: an ancient monk of pink karst stone, floating cross-legged, moss and blossom on his shoulders, long jade beard, a staff
  R('boss_stonesage', F(52, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(26, 54, 14, 3, 'D');   // shadow far below (he floats)
    g.e(26, 42, 16, 7, 'Ppq'); g.e(16, 43, 6, 3, 'p').e(36, 43, 6, 3, 'p');   // crossed legs
    g.p([[16, 22], [36, 22], [40, 42], [12, 42]], 'p'); g.p([[16, 22], [26, 22], [24, 42], [12, 42]], 'P'); g.l(26, 24, 26, 40, 'q');
    for (let i = 0; i < 6; i++) g.px(14 + i * 5, 22 + (i & 1), 'G'); g.e(14, 22, 4, 2, 'Gg'); g.e(38, 22, 4, 2, 'Gg'); g.px(13, 20, 'P').px(39, 20, 'W');
    g.e(26, 14, 7, 8, 'Ppq'); g.r(22, 13, 3, 1, 'x').r(28, 13, 3, 1, 'x'); g.l(20, 10, 24, 11, 'W').l(32, 10, 28, 11, 'W');   // long brows
    g.p([[22, 18], [30, 18], [28, 34 + s], [26, 38 + s], [24, 34 + s]], 'J'); g.l(26, 20, 26, 36 + s, 'j');   // jade beard
    g.e(26, 6, 5, 2, 'q'); g.px(26, 3, 'J');
    if (at) { g.l(14, 26, 4, 14, 'p', 1); g.l(4, 2, 4, 30, 't', 1); g.e(4, 2, 3, 3, 'J'); g.px(4, 2, 'W'); for (let i = 0; i < 4; i++) g.px(-1 + i * 3, -1 + (i & 1) * 2, 'P'); }
    else { g.l(14, 26, 8, 34, 'p', 1); g.l(8, 14, 8, 50, 't', 1); g.e(8, 14, 3, 3, 'J'); }
    g.o('k'); }), JD, { glow: 'J', light: ['#ffc0d8', 50, .35] });

  // ================================================================ LOCKED CITY: bright block houses, stepped gables, keyhole windows, doors
  const LK = { k: '#100810', x: '#040204', Y: '#ffe890', y: '#e0b030', q: '#9a6a10', z: '#4a3008', I: '#d0d4dc', i: '#8a8e98', j: '#4a4e58', R: '#ff4a4a', r: '#b01c2c',
    B: '#4a9aff', b: '#2050b0', G: '#50d070', M: '#ff60d0', O: '#ff9a30', W: '#ffffff', T: '#b07848', t: '#6a4020', S: '#f0c8a0', s: '#b08460', D: '#2a2a34' };
  // a key on two little legs (swarm)
  R('lk_key', F(10, 18, 2, (g, f) => { const s = f ? 1 : 0; g.e(5, 4, 4, 4, 'Yyq'); g.e(5, 4, 1.6, 1.6, 'x'); g.r(4, 7, 3, 8, 'y'); g.r(7, 10, 2, 1, 'y').r(7, 13, 3, 1, 'y');
    g.px(3, 3, 'W'); g.l(4, 15, 3 - s, 18, 'q').l(6, 15, 7 + s, 18, 'q'); g.o('k'); }), LK);
  // a padlock brute: a huge iron lock with arms, the shackle its horns (tanky melee)
  R('lk_padlock', F(22, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 20, 3, 6 + s, 'ij').r(13, 20, 3, 6 - s, 'ij'); g.p([[5, 10], [5, 2], [8, -1], [14, -1], [17, 2], [17, 10], [14, 10], [14, 3], [8, 3], [8, 10]], 'I');
    g.r(3, 9, 16, 13, 'Iij'); g.e(11, 14, 2, 2, 'x'); g.p([[10, 15], [12, 15], [12, 19], [10, 19]], 'x'); g.px(7, 12, 'R').px(15, 12, 'R');
    if (at) { g.l(3, 12, -1, 4, 'i', 1); g.e(-1, 3, 2.4, 2.4, 'Iij'); } else g.e(1, 17, 2.6, 2.6, 'Iij'); g.o('k'); }), LK, { glow: 'R' });
  // a locksmith flinging lockpicks (ranged)
  R('lk_smith', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(4, 18, 2, 8, 't').r(8, 18, 2, 8 - s, 't'); g.r(2, 9, 10, 10, 'Tt'); g.r(3, 13, 8, 6, 't'); for (let x = 4; x < 11; x += 3) g.px(x, 14, 'I');
    g.e(7, 6, 3.4, 3.6, 'Ss'.concat('s')); g.r(5, 5, 4, 2, 'B'); g.px(5, 6, 'W').px(8, 6, 'W'); g.p([[2, 3], [7, 0], [12, 3], [11, 4], [3, 4]], 'D');
    if (at) { g.l(2, 12, -1, 9, 'T'); g.l(-2, 9, -4, 7, 'I'); g.l(-1, 10, -4, 10, 'I'); } g.o('k'); }), LK);
  // a front door that bursts off its hinges and charges (charger)
  R('lk_door', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, c = ['R', 'B', 'G'][f];
    g.r(2, 2, 12, 22, c + c + 't'); g.r(2, 2, 12, 22, c); g.l(2, 12, 13, 12, 't'); g.r(4, 4, 8, 6, 'x').r(5, 5, 6, 4, 'Y'); g.e(11, 15, 1.4, 1.4, 'y');
    g.px(6, 6, 'x').px(9, 6, 'x'); g.l(4, 24, 3 - s, 26, 't').l(11, 24, 12 + s, 26, 't'); if (at) g.l(2, 9, 6, 7, 'x'); g.o('k'); }), LK, { glow: 'Y' });
  // THE KEYHOLDER: a towering doorman with a giant padlock for a head (its keyhole glows), a ring of a hundred keys, a key the size of a sword
  R('boss_keyholder', F(52, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(15, 44, 7, 16 + s, 'bD'.slice(0, 1) + 'D').r(29, 44, 7, 16 - s, 'bD'.slice(0, 1) + 'D'); g.r(13, 58, 10, 3, 'D').r(28, 58, 10, 3, 'D');
    g.p([[10, 22], [42, 22], [40, 48], [12, 48]], 'r'); g.p([[10, 22], [26, 22], [24, 48], [12, 48]], 'R'); for (let y = 25; y < 46; y += 5) { g.px(23, y, 'Y'); g.px(29, y, 'Y'); }
    // the key ring on his belt
    g.e(26, 42, 8, 4, 'y'); g.e(26, 42, 6, 2.6, 'r'); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; g.l(26 + Math.cos(a) * 7, 42 + Math.sin(a) * 3.4, 26 + Math.cos(a) * 9, 46 + Math.sin(a) * 3, k & 1 ? 'Y' : 'y'); }
    // padlock head with shackle
    g.p([[17, 10], [17, 2], [21, -1], [31, -1], [35, 2], [35, 10], [31, 10], [31, 4], [21, 4], [21, 10]], 'I'); g.r(14, 8, 24, 16, 'Iij');
    g.e(26, 14, 2.6, 2.6, at ? 'Y' : 'O'); g.p([[25, 15], [27, 15], [28, 21], [24, 21]], at ? 'Y' : 'O'); g.px(18, 11, 'x').px(34, 11, 'x');
    // the sword-key
    if (at) { g.l(10, 26, 4, 14, 'r', 1); g.l(4, 14, 4, -1, 'y', 1); g.e(4, 18, 3.4, 3.4, 'Yyq'); g.e(4, 18, 1.4, 1.4, 'x'); g.r(5, 0, 4, 2, 'y').r(5, 4, 3, 2, 'y'); }
    else { g.l(10, 26, 6, 36, 'r', 1); g.l(6, 36, 6, 58, 'y', 1); g.e(6, 33, 3.4, 3.4, 'Yyq'); g.e(6, 33, 1.4, 1.4, 'x'); g.r(7, 52, 4, 2, 'y').r(7, 56, 3, 2, 'y'); }
    g.l(42, 26, 46, 38, 'r', 1); g.e(46, 40, 2.4, 2.4, 'S'); g.o('k'); }), LK, { glow: 'YO', light: ['#ffd070', 50, .4] });

  // ================================================================ REFLECTION (mirrors): silver frames, mirror glass, glitter, shards
  const MR = { k: '#0a0a14', x: '#000004', W: '#ffffff', w: '#e8f0ff', C: '#c8e8ff', c: '#90b8e8', b: '#5a78b0', n: '#2a3a68', S: '#d8dce8', s: '#9aa0b4', t: '#5a6078',
    Y: '#ffe890', y: '#d8a840', q: '#8a6018', P: '#ffb0f0', V: '#b090ff', R: '#ff5a7a' };
  // a mirror shard with legs (swarm)
  R('mr_shard', F(10, 14, 2, (g, f) => { const s = f ? 1 : 0; g.p([[2, 1], [8, 0], [9, 9], [3, 11]], 'c'); g.p([[2, 1], [5, 1], [4, 10], [3, 11]], 'W'); g.l(3, 6, 8, 3, 'C');
    g.px(4, 5, 'n').px(7, 5, 'n'); g.l(4, 11, 3 - s, 14, 's').l(7, 10, 8 + s, 14, 's'); g.o('k'); }), MR, { glow: 'W' });
  // a reflection: a glassy, back-to-front silhouette of someone (phaser: light)
  R('mr_reflection', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[3, 9], [11, 9], [12, 25], [2, 25]], 'c'); g.p([[3, 9], [7, 9], [6, 25], [2, 25]], 'C'); g.l(4, 14, 10, 20, 'W').l(3, 18, 8, 24, 'w');
    g.e(7, 5, 3.6, 4, 'Ccb'); g.px(6, 5, 'W').px(8, 5, 'W'); if (at) { g.l(2, 11, -1, 6, 'c'); g.px(-1, 5, 'W'); } g.l(4, 25, 4, 25 + s, 'b'); g.o('k'); }), MR, { glow: 'W' });
  // a hanging mirror that throws beams of light (turret: light)
  R('mr_framed', F(16, 24, 3, (g, f) => { const at = f === 2;
    g.l(8, 0, 4, 5, 's').l(8, 0, 12, 5, 's'); g.e(8, 13, 7, 8.6, 'Yyq'); g.e(8, 13, 5, 6.6, at ? 'W' : 'C'); g.l(5, 9, 9, 17, 'W'); g.e(8, 13, 1.6, 1.6, at ? 'Y' : 'b'); g.l(8, 21, 8, 24, 'q');
    if (at) g.l(1, 13, -2, 13, 'W'); g.o('k'); }), MR, { glow: 'WY' });
  // a knight of silvered glass (tanky melee)
  R('mr_knight', F(20, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 20, 3, 8 + s, 'st').r(11, 20, 3, 8 - s, 'st'); g.r(4, 10, 12, 11, 'Sst'); g.l(5, 11, 15, 19, 'W'); g.e(10, 6, 4.4, 5, 'Sst'); g.r(7, 6, 6, 1, 'x'); g.px(8, 6, 'V').px(11, 6, 'V');
    g.p([[8, 1], [10, -2], [12, 1]], 'P'); if (at) { g.l(4, 12, 0, 0, 'C', 1); g.p([[-1, 0], [1, -3], [2, 0]], 'W'); } else g.l(4, 14, 0, 26, 'C', 1); g.r(14, 11, 5, 9, 'Ccb'); g.o('k'); }), MR, { glow: 'V' });
  // THE LOOKING-GLASS QUEEN: a queen whose gown is a tall hall mirror in a gilt frame; her face is cracked glass; a crown of shards
  R('boss_glassqueen', F(50, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[14, 24], [36, 24], [44, 60], [6, 60]], 'y'); g.p([[16, 26], [34, 26], [41, 58], [9, 58]], 'c'); g.p([[16, 26], [25, 26], [20, 58], [9, 58]], 'C');
    g.l(14, 32, 34, 52, 'W').l(12, 42, 26, 56, 'w'); for (let y = 30; y < 58; y += 7) g.px(25 + ((y * 3) % 7) - 3, y, 'P');
    g.e(25, 40, 4, 4, 'b'); g.e(24, 39, 1.6, 1.6, 'W');   // her reflection's eye in the glass
    g.p([[18, 16], [32, 16], [36, 26], [14, 26]], 'V'); g.e(25, 10, 6, 7, 'Wwc'); g.l(21, 5, 24, 10, 's').l(24, 10, 22, 15, 's').l(24, 10, 29, 12, 's');   // cracked face
    g.px(22, 10, at ? 'R' : 'n').px(28, 10, at ? 'R' : 'n'); g.l(23, 14, 27, 14, 't');
    for (let k = 0; k < 5; k++) g.p([[18 + k * 3, 4], [19 + k * 3, -2 - (k % 2) * 2 + s], [21 + k * 3, 4]], k & 1 ? 'C' : 'W');
    if (at) { g.l(16, 20, 6, 8, 'V', 1); g.p([[2, 2], [8, 0], [10, 8], [4, 10]], 'W'); g.l(34, 20, 44, 8, 'V', 1); g.p([[42, 2], [48, 0], [48, 8], [42, 10]], 'C'); }
    else { g.l(16, 20, 10, 32, 'V', 1); g.l(34, 20, 40, 32, 'V', 1); }
    g.o('k'); }), MR, { glow: 'WR', light: ['#e0e8ff', 54, .45] });

  // ================================================================ TERRACE (mosaic): ochre boulders, sandstone, gilt, blue + green mosaic, water
  const MO = { k: '#140c04', x: '#060402', S: '#f4dcb0', s: '#d0a870', t: '#9a7040', u: '#5a3e1c', Y: '#ffe890', y: '#e0b040', q: '#9a6a10', B: '#4ab0e8', b: '#1a6aa8', n: '#0e3a68',
    G: '#40c8a0', g: '#1a8a6a', W: '#ffffff', R: '#d84a30', O: '#e0902a', D: '#3a2a18', P: '#f0e0f0' };
  // a scarab with a mosaic shell (swarm)
  R('mo_scarab', F(12, 10, 2, (g, f) => { const s = f ? 1 : 0; g.e(7, 5, 5, 3.6, 'B'); g.l(7, 2, 7, 8, 'n'); g.px(5, 3, 'G').px(9, 3, 'G').px(4, 6, 'Y').px(9, 6, 'B').px(10, 5, 'G');
    g.e(2, 5, 2, 2, 'y'); g.px(1, 4, 'x'); g.l(4, 8, 3 - s, 10, 'u').l(9, 8, 10 + s, 10, 'u'); g.o('k'); }), MO);
  // a potter hurling urns (lobber)
  R('mo_potter', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 18, 2, 8, 'u').r(9, 18, 2, 8 - s, 'u'); g.p([[3, 9], [13, 9], [12, 20], [4, 20]], 'S'); g.l(3, 14, 13, 14, 'B'); g.e(8, 6, 3.4, 3.6, 'tu'.slice(0, 1) + 'u'); g.px(7, 6, 'x').px(9, 6, 'x');
    g.r(4, 1, 9, 3, 'W'); g.l(4, 4, 12, 4, 'B'); const uy = at ? -2 : 11; g.e(at ? 4 : 2, uy + 3, 3, 3.4, 'Oo'.slice(0, 1) + 'Ru'.slice(1)); g.l(at ? 2 : 0, uy + 3, at ? 6 : 4, uy + 3, 'b'); g.o('k'); }), MO);
  // a sandstone guardian with a gilt shield inlaid with mosaic (tanky melee)
  R('mo_guardian', F(22, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(7, 20, 3, 8 + s, 'st').r(12, 20, 3, 8 - s, 'st'); g.r(5, 10, 12, 11, 'Sst'); g.l(5, 12, 16, 12, 'y'); g.e(11, 6, 4.4, 5, 'Sst'); g.r(8, 6, 6, 1, 'x'); g.px(9, 6, 'B').px(12, 6, 'B');
    g.p([[7, 2], [11, -1], [15, 2]], 'y'); const sx = at ? -1 : 1; g.e(sx + 2, 15, 4, 5, 'Yyq'); g.e(sx + 2, 15, 2.6, 3.6, 'B'); g.px(sx + 1, 14, 'G').px(sx + 3, 16, 'G').px(sx + 2, 13, 'W');
    g.l(17, 12, 21, at ? 2 : 22, 'y'); g.o('k'); }), MO);
  // an ibis with a mosaic collar (flying ranged)
  R('mo_ibis', F(20, 16, 3, (g, f) => { const w = f === 1 ? -3 : 1, at = f === 2;
    g.p([[10, 8], [2, 1 + w], [7, 10]], 'W').p([[12, 8], [19, 1 + w], [15, 10]], 'P'); g.l(2, 1 + w, 4, 3 + w, 'D').l(19, 1 + w, 17, 3 + w, 'D');
    g.e(11, 9, 5, 2.6, 'W'); g.l(7, 8, 4, 5, 'B'); g.e(4, 5, 1.6, 1.4, 'D'); g.px(4, 4, 'Y'); g.l(3, 6, at ? -2 : -1, at ? 6 : 9, 'D'); g.l(7, 7, 7, 9, 'G'); g.o('k'); }), MO);
  // THE MOSAIC SPHINX: a sandstone sphinx inlaid with blue and green mosaic, a gilt headdress, eyes of lapis
  R('boss_sphinx', F(62, 48, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, hx = at ? 8 : 12, hy = at ? 10 : 6;
    [[22, 0], [30, 1], [46, 0], [54, 1]].forEach(([x, k]) => { g.r(x, 36 + ((k + f) & 1) * s, 5, 10, 'Sst'); g.r(x - 2, 44, 8, 3, 's'); });
    g.e(40, 32, 18, 9, 'Sst'); for (let i = 0; i < 12; i++) g.r(26 + (i % 6) * 5, 28 + ((i / 6) | 0) * 4, 3, 2, (i * 7) % 3 ? 'B' : 'G');   // mosaic flank
    g.l(56, 30, 61, 22, 't').l(61, 22, 60, 18, 't'); g.e(60, 18, 2, 2, 'y');
    g.p([[hx + 4, hy + 4], [hx + 20, hy + 4], [hx + 22, hy + 26], [hx + 2, hy + 26]], 'y'); for (let y = hy + 8; y < hy + 26; y += 3) g.l(hx + 3, y, hx + 21, y, 'B');   // the headdress lappets
    g.e(hx + 12, hy + 10, 7, 8, 'Sst'); g.px(hx + 9, hy + 9, 'b').px(hx + 15, hy + 9, 'b'); g.l(hx + 8, hy + 9, hx + 6, hy + 10, 'n').l(hx + 16, hy + 9, hx + 18, hy + 10, 'n'); g.e(hx + 12, hy + 15, 2, at ? 2 : 1, 'u');
    g.p([[hx + 4, hy + 4], [hx + 12, hy - 4], [hx + 20, hy + 4]], 'y'); g.e(hx + 12, hy - 2, 2, 2, 'G'); g.r(hx + 6, hy + 2, 13, 2, 'B');
    g.p([[hx + 8, hy + 26], [hx + 16, hy + 26], [hx + 12, hy + 32]], 'G');   // the beard
    if (at) for (let i = 0; i < 5; i++) g.px(hx - 6 + i * 2, hy + 14 + (i & 1) * 2, 'B');
    g.o('k'); }), MO, { glow: 'B', light: ['#ffe0a0', 52, .35] });
})();
