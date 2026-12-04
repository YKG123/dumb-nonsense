// Lanternwitch — MAP FOES batch 2a: monsters + rulers of Waterfall (cascades), Sky Temple (celestial), Silicon (circuit), Concourse,
// Confectionery, Dichromatic (downpour), Esports, Feral Tower, Spire (fogspire), Gallery.  Data js/data/foes_maps2.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 walk, 2 attack.
// g.l(x0,y0,x1,y1,c,th): th is 1 (double width) or a second colour char, never a number > 1.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));

  // ================================================================ WATERFALL (cascades): pale stone, white water, bright moss, dark boulders
  const WF = { k: '#08121a', x: '#02060a', W: '#ffffff', w: '#c8ecff', B: '#7cc8f0', b: '#3a88c0', n: '#1a4a78', S: '#e8e4d8', s: '#aaa69a', t: '#6a6860', u: '#3a3a36',
    M: '#b8f060', m: '#58b030', v: '#2a6a20', O: '#d88a50', o: '#a05a28', Y: '#fff070', R: '#e05040', G: '#c0c8cc', g: '#808a90' };
  // a silver trout that leaps out of the falls (leaper)
  R('wf_trout', F(18, 12, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? -1 : 0;
    g.p([[14, 6], [18, 2 + s], [18, 10 - s]], 'g'); g.e(8, 6 + at, 7, 3.6, 'Gg'.concat('t')); g.l(3, 5 + at, 13, 5 + at, 'B'); for (let x = 5; x < 13; x += 2) g.px(x, 7 + at, 'R');
    g.px(3, 5 + at, 'x').px(2, 4 + at, 'W'); g.l(1, 7 + at, 3, 7 + at, 'u'); g.p([[8, 3 + at], [11, 0 + at], [11, 3 + at]], 'g'); if (f === 2) g.px(0, 2, 'w').px(16, 0, 'w'); g.o('k'); }), WF);
  // a grey heron that stabs with its beak (melee)
  R('wf_heron', F(18, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(9, 18, 8, 27, 'o').l(12, 18, 13 - s, 27, 'o'); g.e(11, 15, 5, 5, 'SGg'); g.p([[14, 13], [17, 20], [12, 19]], 'g');
    const hx = at ? 3 : 7, hy = at ? 9 : 4; g.l(9, 12, hx + 2, hy + 3, 'S', 1); g.e(hx + 2, hy + 2, 2.4, 2, 'S'); g.px(hx + 1, hy + 1, 'x'); g.l(hx + 2, hy, hx + 5, hy - 2, 'u');
    g.l(hx, hy + 2, hx - (at ? 5 : 4), hy + 3, 'Y'); g.o('k'); }), WF);
  // a slick otter in a hurry (swarm)
  R('wf_otter', F(16, 10, 2, (g, f) => { const s = f ? 1 : 0; g.e(9, 6 - s, 6, 2.8, 'Oo'.concat('u')); g.e(3, 5 - s, 2.8, 2.4, 'O'); g.px(2, 4 - s, 'x').px(1, 6 - s, 'S'); g.l(14, 6, 16, 8 - s, 'o');
    g.l(5, 8, 4 - s, 9, 'u').l(12, 8, 13 + s, 9, 'u'); g.o('k'); }), WF);
  // a mist sprite: a girl of spray with a mossy crown (flying caster: cold)
  R('wf_mist', F(14, 22, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[3, 8], [11, 8], [13, 18 + s], [9, 16], [7, 21 - s], [5, 16], [1, 18 + s]], 'w'); g.p([[3, 8], [7, 8], [5, 16], [1, 18 + s]], 'W'); g.l(4, 11, 10, 11, 'B');
    g.e(7, 5, 3.4, 3.6, 'Wwb'); g.px(6, 5, 'b').px(8, 5, 'b'); g.p([[3, 3], [5, 0], [7, 2], [9, 0], [11, 3]], 'M');
    if (at) { g.l(3, 9, 0, 4, 'w'); g.px(0, 2, 'W').px(2, 1, 'B'); } g.o('k'); }), WF, { glow: 'W' });
  // MOSSBACK: an ancient salamander as big as a boulder, moss and ferns on its back, a waterfall pouring off its shoulders
  R('boss_mossback', F(62, 44, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, hx = at ? 4 : 8;
    [[18, 0], [26, 1], [42, 0], [50, 1]].forEach(([x, k]) => { const y = 34 + ((k + f) & 1) * s; g.l(x, 28, x - 3, y + 6, 'u', 1); g.e(x - 4, y + 7, 3.4, 1.8, 't'); });
    g.p([[52, 26], [61, 30 + s], [60, 35], [50, 32]], 't');   // tail
    g.e(34, 26, 20, 9, 'stu'); for (let x = 20; x < 50; x += 4) g.e(x, 31, 1.2, 1, 'O');   // belly spots
    g.e(hx + 9, 26, 9, 7, 'stu'); g.e(hx + 3, 29, 5, at ? 4 : 2.6, 'st'); if (at) g.r(hx, 29, 7, 2, 'x'); g.e(hx + 9, 22, 2.4, 2, 'Y'); g.px(hx + 9, 22, 'x');
    // the mossy back: boulders + moss + ferns
    [[22, 16, 6, 5], [32, 14, 8, 6], [43, 16, 7, 5], [28, 18, 4, 3]].forEach(([x, y, rx, ry]) => g.e(x, y, rx, ry, 'tuu'.slice(0, 2) + 'u'));
    [[20, 13, 6, 3], [31, 10, 8, 3], [43, 12, 6, 3], [37, 18, 5, 2]].forEach(([x, y, rx, ry]) => g.e(x, y, rx, ry, 'Mmv'));
    for (let k = 0; k < 4; k++) g.l(26 + k * 6, 10, 24 + k * 6 + (k & 1) * 3, 3 + (k & 1), 'm');
    // the water off its shoulders
    for (let i = 0; i < 4; i++) g.l(14 + i * 2, 16, 13 + i * 2 + ((i + f) & 1), 26, i & 1 ? 'w' : 'B');
    g.e(15, 33, 5, 1.6, 'W'); if (at) for (let i = 0; i < 5; i++) g.px(i * 2, 31 + (i & 1) * 2, 'w');
    g.o('k'); }), WF, { light: ['#7cc8f0', 46, .3] });

  // ================================================================ SKY TEMPLE (celestial): gold sun side, violet moon side, starry abyss
  const CE = { k: '#100818', x: '#04020a', Y: '#fff8c0', y: '#f8d050', q: '#c08a20', z: '#6a4410', V: '#e0c8ff', v: '#9a70e0', p: '#5a3aa0', P: '#2a1a5a',
    W: '#ffffff', w: '#d8d8f0', S: '#c8c0d8', s: '#8a82a0', t: '#4e4864', C: '#80f0ff', R: '#ff7060', E: '#ffe0f0' };
  // a cherub of gilt with violet wings that shoots sun darts (flying ranged)
  R('ce_cherub', F(18, 16, 3, (g, f) => { const w = f === 1 ? -2 : 1, at = f === 2;
    g.p([[9, 7], [1, 1 + w], [3, 10]], 'v').p([[9, 7], [17, 1 + w], [15, 10]], 'V'); g.e(9, 9, 3.6, 4, 'Yyq'); g.e(9, 4, 3, 3, 'Yyq'); g.px(8, 4, 'x').px(10, 4, 'x');
    g.e(9, 0, 3, 1, 'Y'); if (at) { g.l(5, 9, 1, 8, 'q'); g.px(0, 8, 'Y'); } g.o('k'); }), CE, { glow: 'Y' });
  // a violet stone gargoyle with a gold halo cracked in two (tanky melee)
  R('ce_gargoyle', F(22, 24, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[11, 8], [1, 2], [4, 13]], 'p').p([[11, 8], [21, 2], [18, 13]], 'P'); g.e(11, 15, 6, 6, 'Sst'); g.r(7, 19, 3, 5 + s, 'st').r(13, 19, 3, 5 - s, 'st');
    g.e(10 + (at ? -2 : 0), 8, 4, 4, 'Sst'); g.p([[7, 5], [6, 1], [9, 4]], 's').p([[13, 5], [14, 1], [11, 4]], 's'); g.px(8 + (at ? -2 : 0), 8, 'R').px(11 + (at ? -2 : 0), 8, 'R');
    g.l(5, 2, 9, 0, 'y').l(13, 0, 17, 2, 'q'); if (at) { g.l(5, 14, 0, 12, 's', 1); g.p([[0, 10], [-1, 14], [2, 12]], 'W'); } g.o('k'); }), CE, { glow: 'R' });
  // a moon acolyte in a violet robe, a sun disc for a face (caster: light)
  R('ce_acolyte', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[3, 25], [13, 25], [12, 10], [4, 10]], 'p').p([[3, 25], [8, 25], [8, 10], [4, 10]], 'v'); g.l(8, 12, 8, 25, 'y');
    g.e(8, 6, 5, 5, 'Yyq'); g.e(8, 6, 3, 3, 'Y'); g.px(7, 6, 'z').px(9, 6, 'z'); for (let k = 0; k < 8; k++) g.px(8 + Math.cos(k * .785) * 6, 6 + Math.sin(k * .785) * 6, 'y');
    if (at) g.l(3, 13, 0, 8, 'V').px(0, 7, 'W'); g.l(5, 25, 5, 25 + s, 'P'); g.o('k'); }), CE, { glow: 'Y' });
  // a little star that fell and wants to go home (swarm)
  R('ce_starling', F(11, 11, 2, (g, f) => { const s = f ? 1 : 0; g.p([[5, 0 + s], [7, 4], [11, 4], [8, 7], [9, 11 - s], [5, 8], [1, 11 - s], [2, 7], [-1, 4], [3, 4]], 'y');
    g.p([[5, 1 + s], [6, 4], [5, 7], [3, 5]], 'Y'); g.px(4, 5, 'x').px(6, 5, 'x'); g.o('k'); }), CE, { glow: 'yY' });
  // THE TWIN SERAPH: one angel, the left half gold (sun), the right half violet (moon); six wings, a halo that is half sun, half crescent
  R('boss_twinseraph', F(58, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 3; k++) { const L = 20 - k * 3, a = (at ? -1.2 : -.9) + k * .5;
      g.p([[26, 22 + k * 4], [26 - Math.cos(a) * L, 22 + Math.sin(a) * L - s], [26 - Math.cos(a + .3) * (L - 4), 26 + k * 4 + Math.sin(a + .3) * (L - 4)]], k & 1 ? 'y' : 'Y');
      g.p([[32, 22 + k * 4], [32 + Math.cos(a) * L, 22 + Math.sin(a) * L + s], [32 + Math.cos(a + .3) * (L - 4), 26 + k * 4 + Math.sin(a + .3) * (L - 4)]], k & 1 ? 'v' : 'V'); }
    g.p([[23, 22], [29, 22], [29, 54], [18, 54]], 'y').p([[29, 22], [35, 22], [40, 54], [29, 54]], 'p'); g.l(29, 22, 29, 54, 'W');
    for (let y = 30; y < 54; y += 6) { g.l(20 + (54 - y) * .1, y, 28, y, 'q'); g.l(30, y, 38 - (54 - y) * .1, y, 'P'); }
    g.e(29, 15, 6, 7, 'Wwt'.slice(0, 2) + 's'); g.p([[29, 8], [35, 12], [35, 20], [29, 22]], 'w'); g.px(26, 15, 'q').px(32, 15, 'v'); g.l(27, 19, 31, 19, 't');
    // halo: sun rays on the left, crescent on the right
    for (let k = 0; k < 5; k++) { const a = Math.PI * (.6 + k / 5); g.l(25 + Math.cos(a) * 6, 4 + Math.sin(a) * 2.4, 25 + Math.cos(a) * 9, 4 + Math.sin(a) * 4, 'Y'); }
    g.e(29, 4, 9, 2.6, 'y'); g.e(29, 4, 7, 1.2, '.');   // a ring halo above her head (sun rays on the left, crescent moon on the right)
    g.e(37, 2, 3.4, 3.4, 'V'); g.e(38.6, 1.2, 2.6, 2.6, '.');
    if (at) { g.l(23, 28, 12, 18, 'Y'); g.e(11, 17, 3, 3, 'Y'); g.l(35, 28, 46, 18, 'V'); g.e(47, 17, 3, 3, 'V'); }
    g.o('k'); }), CE, { glow: 'YV', light: ['#f8d0ff', 54, .4] });

  // ================================================================ SILICON (circuit): green board, copper traces, black chips, live current
  const CI = { k: '#02100a', x: '#000000', G: '#70e070', g: '#2a9a40', n: '#0e5024', O: '#ffc070', o: '#c87a30', D: '#3a3a44', d: '#1a1a22', I: '#c8ccd4', i: '#7a8090',
    C: '#a0fff8', c: '#30c8e0', Y: '#fff080', R: '#ff4040', r: '#a01818', W: '#ffffff', B: '#4080ff' };
  // a software bug: a beetle whose shell is a little chip (swarm)
  R('ci_bug', F(13, 11, 2, (g, f) => { const s = f ? 1 : 0; for (let k = 0; k < 3; k++) { g.l(4 + k * 3, 3, 3 + k * 3 - s, 0, 'i'); g.l(4 + k * 3, 9, 3 + k * 3 + s, 11, 'i'); }
    g.r(3, 2, 9, 7, 'Dd'); g.l(3, 5, 11, 5, 'd'); g.px(5, 3, 'O').px(9, 3, 'O'); g.e(2, 5, 2, 2, 'D'); g.px(1, 4, 'R'); g.o('k'); }), CI, { glow: 'R' });
  // a capacitor that rolls at you and blows (exploder)
  R('ci_cap', F(12, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(2, 2, 9, 11, 'cBb'.slice(0, 1) + 'Bn'.slice(0, 1) + 'D'); g.r(2, 2, 9, 11, 'B'); g.r(2, 2, 2, 11, 'C'); g.r(2, 2, 9, 2, 'I'); g.l(8, 4, 8, 12, 'I');
    g.l(4, 13, 4 - s, 15, 'i').l(8, 13, 8 + s, 15, 'i'); g.px(4, 7, 'x').px(7, 7, 'x'); if (at) { g.px(1, 0, 'Y').px(11, 0, 'Y').px(6, -1, 'W'); } g.o('k'); }), CI, { glow: 'Y' });
  // a little quad-drone with a red lens (flying ranged: light)
  R('ci_drone', F(18, 12, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(2, 3, 16, 3, 'i'); g.e(2, 2, 2.4, .8, s ? 'I' : 'i').e(16, 2, 2.4, .8, s ? 'i' : 'I'); g.r(5, 4, 9, 5, 'Ddd'.slice(0, 2) + 'd'); g.e(9, 9, 2.4, 2, at ? 'Y' : 'R'); g.px(8, 8, 'W');
    g.l(6, 9, 4, 11, 'i').l(12, 9, 14, 11, 'i'); g.o('k'); }), CI, { glow: 'RY' });
  // a spark of live current that jumps along the traces (phaser: light)
  R('ci_spark', F(12, 16, 3, (g, f) => { const at = f === 2, o = f === 1 ? 1 : 0;
    g.p([[6 + o, 0], [10, 5], [7, 6], [11, 11], [5, 8], [7, 15], [1, 7], [5, 6], [2, 3]], 'c'); g.p([[6 + o, 2], [8, 5], [6, 7], [8, 10], [5, 8], [3, 6], [5, 5]], 'C');
    g.px(5, 5, 'x').px(7, 5, 'x'); if (at) g.px(0, 0, 'W').px(11, 2, 'W').px(1, 14, 'C'); g.o('k'); }), CI, { glow: 'Cc', light: ['#80f0ff', 16, .4] });
  // OVERCLOCK: a giant processor walking on its pins, heat-sink fins on its back, a die that glows white-hot
  R('boss_overclock', F(58, 48, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 5; k++) { const x = 12 + k * 8; g.l(x, 32, x - 4 + ((k + f) & 1) * s * 2, 44, 'I', 1); g.l(x - 4 + ((k + f) & 1) * s * 2, 44, x - 6, 47, 'i'); }
    for (let k = 0; k < 8; k++) g.r(10 + k * 5, 4, 3, 10, 'Iii'.slice(0, 2) + 'D');   // heat sink fins
    g.r(6, 12, 46, 22, 'Dd'); g.r(6, 12, 46, 2, 'i'); for (let x = 8; x < 52; x += 3) { g.px(x, 12, 'O'); g.px(x, 33, 'O'); }
    g.r(18, 16, 22, 14, at ? 'WYo'.slice(0, 1) + 'Y' : 'Cc'); g.r(20, 18, 18, 10, at ? 'W' : 'c'); g.l(20, 23, 38, 23, at ? 'Y' : 'C').l(29, 18, 29, 28, at ? 'Y' : 'C');
    g.r(21, 20, 4, 3, 'x').r(33, 20, 4, 3, 'x'); g.px(22, 21, 'R').px(34, 21, 'R'); g.r(24, 25, 10, 2, 'x');
    g.l(8, 15, 16, 15, 'G').l(42, 30, 50, 30, 'G'); g.px(48, 16, 'R').px(50, 16, 'g');
    if (at) for (let i = 0; i < 6; i++) g.px(4 + i * 9, 1 - (i & 1), 'Y');
    g.o('k'); }), CI, { glow: 'CcWYR', light: ['#80f0ff', 50, .4] });

  // ================================================================ CONCOURSE: grey tile, yellow line, the trains
  const CC = { k: '#0c0c10', x: '#000000', G: '#c8ccd4', g: '#8a8e98', t: '#545862', u: '#2c2e36', Y: '#ffe040', y: '#c8a020', B: '#3a68c8', b: '#203a80',
    S: '#f0d0b0', s: '#c09070', R: '#e03a3a', r: '#8a1a1a', W: '#ffffff', w: '#d8d8d8', O: '#ff9a30', N: '#6a4a30', n: '#3a2818' };
  // a faceless commuter in a grey coat, swinging a briefcase (melee)
  R('cc_commuter', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(4, 18, 2, 8, 'u').r(8, 18, 2, 8 - s, 'u'); g.p([[2, 9], [12, 9], [11, 20], [3, 20]], 'g').p([[2, 9], [7, 9], [7, 20], [3, 20]], 'G'); g.l(7, 9, 7, 20, 't');
    g.e(7, 5, 3.4, 4, 'Sss'.slice(0, 2) + 's'); g.r(4, 1, 7, 2, 'n'); g.l(5, 9, 9, 9, 'R');
    if (at) { g.l(3, 11, -1, 8, 'g'); g.r(-3, 4, 5, 4, 'Nn'); } else { g.l(11, 11, 12, 17, 'g'); g.r(10, 17, 5, 4, 'Nn'); } g.o('k'); }), CC);
  // a subway rat (swarm)
  R('cc_rat', F(14, 8, 2, (g, f) => { const s = f ? 1 : 0; g.e(8, 4, 5, 2.6, 'gt'.concat('u')); g.e(3, 4, 2.4, 2, 'g'); g.px(2, 3, 'R').px(0, 4, 'S'); g.e(5, 2, 1.2, 1.2, 'S');
    g.l(13, 4, 14, 1 + s, 'S'); g.l(5, 6, 4 - s, 7, 'u').l(10, 6, 11 + s, 7, 'u'); g.o('k'); }), CC, { glow: 'R' });
  // a ticket inspector who punches tickets at you (ranged)
  R('cc_inspector', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(4, 18, 2, 8, 'u').r(8, 18, 2, 8 - s, 'u'); g.r(2, 9, 10, 10, 'Bbb'.slice(0, 2) + 'b'); for (let y = 11; y < 18; y += 3) g.px(7, y, 'Y');
    g.e(7, 6, 3.4, 3.6, 'Ss'.concat('s')); g.px(6, 6, 'x').px(8, 6, 'x'); g.l(5, 8, 9, 8, 'n'); g.r(3, 1, 9, 3, 'b'); g.r(2, 3, 11, 1, 'u'); g.px(7, 2, 'Y');
    if (at) { g.l(3, 12, 0, 10, 'b'); g.r(-2, 8, 3, 2, 'W'); } g.o('k'); }), CC);
  // a busker whose violin wails at you (caster: phys sound)
  R('cc_busker', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 18, 2, 8, 'n').r(9, 18, 2, 8 - s, 'n'); g.p([[3, 9], [13, 9], [12, 19], [4, 19]], 'O').p([[3, 9], [8, 9], [8, 19], [4, 19]], 'Y');
    g.e(8, 5, 3.4, 3.6, 'Ss'.concat('s')); g.p([[4, 3], [8, 0], [12, 3], [12, 5], [4, 5]], 'R'); g.px(7, 5, 'x').px(9, 5, 'x');
    g.e(3, 12, 2.4, 3, 'Nn'); g.l(1, 8, 6, 14, at ? 'Y' : 'w'); if (at) g.px(0, 5, 'Y').px(-1, 8, 'W'); g.o('k'); }), CC);
  // THE CONDUCTOR: a towering figure in a conductor's coat whose head is the lit front of a subway train
  R('boss_conductor', F(48, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(15, 44, 7, 16 + s, 'tu').r(26, 44, 7, 16 - s, 'tu'); g.r(13, 58, 10, 3, 'u').r(25, 58, 10, 3, 'u');
    g.p([[10, 22], [38, 22], [40, 48], [8, 48]], 'b').p([[10, 22], [24, 22], [22, 48], [8, 48]], 'B'); for (let y = 26; y < 46; y += 5) { g.px(22, y, 'Y'); g.px(26, y, 'Y'); }
    g.l(10, 34, 38, 34, 'y'); g.r(17, 20, 14, 3, 'Y');
    // the train-front head: grey front, two windows, the destination board, headlights
    g.r(10, 2, 28, 19, 'Ggt'); g.r(12, 4, 24, 3, 'x'); g.d(14, 5, at ? 'RRRRRRRRRR' : 'OOO  OO  O'); g.r(12, 8, 11, 6, 'u').r(25, 8, 11, 6, 'u'); g.px(13, 9, 'w').px(26, 9, 'w');
    g.e(15, 17, 2.2, 2, at ? 'W' : 'Y').e(33, 17, 2.2, 2, at ? 'W' : 'Y'); g.r(20, 16, 8, 3, 'tu');
    // arms: one holding a lantern, one the whistle
    if (at) { g.l(10, 26, 2, 14, 'b', 1); g.r(0, 8, 4, 6, 'Yy'); g.px(1, 9, 'W'); } else { g.l(10, 26, 6, 40, 'b', 1); g.r(3, 40, 5, 6, 'Yy'); }
    g.l(38, 26, 42, 38, 'b', 1); g.e(42, 40, 2, 2, 'G'); g.o('k'); }), CC, { glow: 'YWO', light: ['#fff0a0', 50, .45] });

  // ================================================================ CONFECTIONERY: cake, frosting, chocolate, candy cane
  const CF = { k: '#2a0e14', x: '#140408', P: '#ffd0e4', p: '#ff88b8', q: '#d04880', C: '#a06040', c: '#6a3820', h: '#3a1a0c', W: '#fff8f0', w: '#f0d8d0',
    R: '#ff4050', r: '#b01830', G: '#80e070', g: '#38a838', Y: '#ffe060', y: '#e0a020', B: '#80c8ff', V: '#c080ff', O: '#ff9040', T: '#e8b070', t: '#b07838' };
  // a gummy bear, see-through red (swarm)
  R('cf_gummy', F(11, 13, 2, (g, f) => { const s = f ? 1 : 0; g.e(5, 8, 4, 4.4, 'PRr'.slice(0, 1) + 'Rr'); g.e(5, 3, 3, 2.6, 'Rr'); g.e(5, 8, 4, 4.4, 'R'); g.e(4, 7, 1.6, 2, 'P'); g.e(5, 3, 3, 2.6, 'R');
    g.e(2, 1, 1.2, 1.2, 'r').e(8, 1, 1.2, 1.2, 'r'); g.px(4, 3, 'x').px(6, 3, 'x'); g.l(3, 12, 2 - s, 13, 'r').l(7, 12, 8 + s, 13, 'r'); g.o('k'); }), CF);
  // a cupcake that lobs dollops of frosting (lobber)
  R('cf_cupcake', F(16, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[2, 9], [14, 9], [12, 16], [4, 16]], 'C'); for (let x = 4; x < 13; x += 2) g.l(x, 10, x - (x - 8) * .2, 15, 'c');
    g.e(8, 7 - (at ? 1 : 0), 7, 3.4, 'Pp'.concat('q')); g.e(8, 4 - (at ? 2 : 0), 4, 2.6, 'P'); g.e(8, 1 - (at ? 3 : 0), 1.6, 1.6, 'R'); g.px(6, 8, 'x').px(10, 8, 'x');
    [[3, 7], [12, 6], [6, 5], [10, 3]].forEach(([x, y]) => g.px(x, y - (at ? 1 : 0), 'B')); g.l(6, 16, 6, 16 + s, 'c'); g.o('k'); }), CF);
  // a candy cane that hops, crook first, and spears you (charger)
  R('cf_cane', F(12, 24, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2 ? -2 : 0;
    for (let y = 6; y < 23; y++) g.r(6 + at * (y / 23), y, 3, 1, ((y >> 1) & 1) ? 'R' : 'W');
    for (let a = 0; a < 3.3; a += .2) { const x = 4 + Math.cos(a + 3.14) * -3 + at, y = 5 - Math.sin(a) * 4; g.r(x, y, 2, 2, ((a * 3) | 0) & 1 ? 'R' : 'W'); }
    g.px(2 + at, 4, 'x'); g.l(7, 23, 6 - s, 24, 'r'); g.o('k'); }), CF);
  // a gingerbread brute with icing buttons and a candy club (tanky melee)
  R('cf_ginger', F(22, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(8, 23, 3.6, 3.6, 'TtC').e(15, 23 + s, 3.6, 3.6, 'TtC'); g.e(11, 15, 7, 7, 'TtC'); g.e(11, 6, 5, 5, 'TtC');
    g.px(9, 5, 'h').px(13, 5, 'h'); g.l(9, 8, 13, 8, 'W'); g.px(11, 13, 'R').px(11, 16, 'G').px(11, 19, 'B'); g.l(5, 11, 17, 11, 'W'); g.l(6, 23, 10, 23, 'W');
    if (at) { g.l(5, 13, 1, 2, 'p', 1); g.e(1, 1, 3, 3, 'Ppq'); } else { g.l(4, 15, 1, 24, 'p', 1); g.e(1, 24, 2.6, 2.6, 'Ppq'); } g.o('k'); }), CF);
  // MADAME FONDANT: a tiered wedding-cake lady, her skirt three cake tiers dripping frosting, a candle crown, a cake knife
  R('boss_fondant', F(52, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    const tier = (y, w, h, c) => { g.r(26 - w / 2, y, w, h, c); for (let x = 26 - w / 2; x < 26 + w / 2; x += 3) g.l(x, y, x, y + 2 + ((x * 7) % 4), 'W'); g.l(26 - w / 2, y, 26 + w / 2 - 1, y, 'W'); };
    tier(46, 44, 12, 'Ppq'); tier(36, 34, 10, 'Ccc'.slice(0, 2) + 'h'); tier(28, 24, 8, 'Ppq');
    for (let x = 6; x < 48; x += 6) g.e(x, 46, 1.6, 1.6, 'R'); for (let x = 12; x < 42; x += 5) g.px(x, 37, 'Y');
    // her torso + head
    g.p([[20, 16], [32, 16], [31, 28], [21, 28]], 'W'); g.e(26, 10, 5, 6, 'P'); g.e(26, 10, 4.6, 5.6, 'Wwp'.slice(0, 2) + 'w'); g.px(24, 10, at ? 'R' : 'x').px(28, 10, at ? 'R' : 'x'); g.e(26, 13, 1.6, .8, 'R');
    g.e(26, 5, 6, 2, 'Pp'.concat('q')); for (let k = 0; k < 5; k++) { g.r(21 + k * 2.5, 0, 1, 4, 'B'); g.px(21 + k * 2.5, -1 + (k + f) % 2, 'Y'); }
    if (at) { g.l(20, 18, 8, 8, 'P', 1); g.p([[8, 8], [2, 0], [6, 0], [10, 6]], 'w'); g.l(8, 8, 2, 0, 'W'); } else { g.l(20, 18, 14, 28, 'P', 1); g.p([[14, 28], [8, 36], [10, 38], [16, 30]], 'w'); }
    g.l(32, 18, 37, 26, 'P', 1); g.o('k'); }), CF, { glow: 'Y', light: ['#ffd0e4', 50, .35] });

  // ================================================================ DICHROMATIC (downpour): red half, blue half, rain, crosses
  const DP = { k: '#0a0610', x: '#020104', R: '#ff6070', r: '#c81c34', q: '#6a0a1c', B: '#80b8ff', b: '#2c5ac8', n: '#142a64', S: '#c8c4cc', s: '#827c8a', t: '#4a4652',
    W: '#ffffff', w: '#d0d4e0', M: '#3a3040', m: '#1e1826', Y: '#ffe080', G: '#c0a060' };
  // a penitent monk who scourges you with a cross (melee)
  R('dp_penitent', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[2, 25], [14, 25], [12, 9], [4, 9]], 'M').p([[2, 25], [8, 25], [8, 9], [4, 9]], 's'); g.e(8, 7, 4.6, 5, 'Msm'.slice(0, 1) + 'm'); g.e(8, 8, 2.6, 3, 'x'); g.px(7, 8, 'R').px(9, 8, 'B');
    g.l(4, 15, 12, 15, 'G'); if (at) { g.l(3, 12, -1, 2, 'G'); g.l(-3, 4, 1, 4, 'G'); } else { g.l(3, 14, 2, 22, 'G'); g.l(0, 18, 4, 18, 'G'); } g.l(5, 25, 5, 25 + s, 'm'); g.o('k'); }), DP);
  // a raindrop come alive, red on one side and blue on the other (swarm)
  R('dp_drop', F(10, 13, 2, (g, f) => { const s = f ? 1 : 0; g.p([[5, 0 + s], [9, 8], [5, 12], [1, 8]], 'b'); g.e(5, 8, 4, 4, 'b'); g.p([[5, 0 + s], [5, 12], [1, 8]], 'r'); g.e(3, 8, 2, 4, 'r');
    g.px(3, 7, 'W').px(7, 7, 'W'); g.px(4, 4 + s, 'R'); g.o('k'); }), DP);
  // a priest swinging a censer of blood smoke (lobber)
  R('dp_censer', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[4, 25], [14, 25], [13, 9], [5, 9]], 'r').p([[4, 25], [9, 25], [9, 9], [5, 9]], 'R'); g.l(9, 11, 9, 24, 'Y'); g.l(6, 15, 12, 15, 'Y');
    g.e(9, 6, 3.6, 4, 'Sst'); g.px(8, 6, 'x').px(10, 6, 'x'); g.e(9, 2, 4, 2, 'Rr');
    const cx = at ? 2 : 3, cy = at ? 4 : 18; g.l(5, 12, cx + 1, cy, 'G'); g.e(cx, cy + 2, 2.4, 2.4, 'YGG'.slice(0, 1) + 'G'); g.e(cx - 1, cy - 1, 1.6, 1.4, 'r'); g.l(7, 25, 7, 25 + s, 'q'); g.o('k'); }), DP);
  // a blue-glass saint stepped down from a window (caster: cold)
  R('dp_saint', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[2, 25], [12, 25], [11, 9], [3, 9]], 'b'); for (let y = 11; y < 25; y += 4) g.l(3, y, 11, y + 1, 'n'); g.l(7, 9, 7, 25, 'n'); g.p([[3, 13], [7, 9], [11, 13], [7, 17]], 'B');
    g.e(7, 5, 3.4, 3.6, 'Bb'.concat('n')); g.e(7, 5, 5.6, 5.6, 'Y'); g.e(7, 5, 4.4, 4.4, 'Bwb'.slice(0, 1) + 'B'); g.e(7, 5, 3.2, 3.6, 'Bbn'); g.px(6, 5, 'W').px(8, 5, 'W');
    if (at) { g.l(2, 12, -1, 6, 'b'); g.px(-1, 5, 'W'); } g.l(4, 25, 4, 25 + s, 'n'); g.o('k'); }), DP, { glow: 'W' });
  // THE TWO-TIDE ABBESS: an abbess split down the middle -- red habit and weeping blood on one side, blue and weeping rain on the other
  R('boss_abbess', F(48, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[12, 22], [24, 22], [24, 60], [4, 60]], 'r').p([[24, 22], [36, 22], [44, 60], [24, 60]], 'b');
    for (let y = 28; y < 60; y += 6) { g.l(8 + (60 - y) * .1, y, 23, y + 2, 'q'); g.l(25, y + 2, 40 - (60 - y) * .1, y, 'n'); }
    g.l(24, 22, 24, 60, 'W'); g.r(20, 30, 8, 3, 'Y'); g.r(23, 24, 2, 14, 'Y');   // the cross on her breast
    // wimple + face
    g.p([[14, 8], [24, 4], [34, 8], [36, 24], [12, 24]], 'm'); g.p([[24, 4], [34, 8], [36, 24], [24, 24]], 'M'); g.e(24, 15, 6, 7, 'W'); g.e(24, 15, 5, 6, 'Ssw'.slice(0, 1) + 'ws'.slice(0, 1) + 's');
    g.px(21, 14, 'R').px(27, 14, 'B'); g.l(21, 15, 21, 21 + s, 'r').l(27, 15, 27, 21 - s, 'b'); g.l(22, 19, 26, 19, 't');
    // rain over her (red drops on the left, blue on the right)
    for (let i = 0; i < 6; i++) { g.l(4 + i * 3, 2 + ((i + f) % 3) * 4, 4 + i * 3, 4 + ((i + f) % 3) * 4, 'R'); g.l(30 + i * 3, 2 + ((i + f + 1) % 3) * 4, 30 + i * 3, 4 + ((i + f + 1) % 3) * 4, 'B'); }
    if (at) { g.l(12, 26, 2, 16, 'r', 1); g.l(36, 26, 46, 16, 'b', 1); g.e(2, 15, 2.4, 2.4, 'R'); g.e(46, 15, 2.4, 2.4, 'B'); } else { g.l(12, 26, 8, 38, 'r', 1); g.l(36, 26, 40, 38, 'b', 1); }
    g.o('k'); }), DP, { glow: 'Y', light: ['#c8a0ff', 50, .35] });

  // ================================================================ ESPORTS: black stage, RGB light, neon cyan / magenta
  const ES = { k: '#04040c', x: '#000000', C: '#60f8ff', c: '#18a8c8', M: '#ff60e0', m: '#a01890', Y: '#fff060', G: '#60ff80', D: '#3a3a4a', d: '#1c1c26',
    W: '#ffffff', w: '#c0c4d0', S: '#f0c8a0', s: '#b08060', R: '#ff4040', B: '#5060ff', O: '#ff9a30', h: '#5a3a28' };
  // a noob in a too-big headset, raging (swarm)
  R('es_noob', F(11, 15, 2, (g, f) => { const s = f ? 1 : 0; g.r(3, 8 - s, 6, 5, 'C'); g.l(4, 13, 3 - s, 15, 'd').l(8, 13, 9 + s, 15, 'd'); g.e(6, 5 - s, 3.4, 3.4, 'S');
    g.px(5, 5 - s, 'x').px(7, 5 - s, 'x'); g.l(5, 7 - s, 7, 7 - s, 'R'); g.l(2, 4 - s, 6, 1 - s, 'D').l(6, 1 - s, 10, 4 - s, 'D'); g.r(1, 4 - s, 2, 3, 'M').r(9, 4 - s, 2, 3, 'M'); g.o('k'); }), ES, { glow: 'M' });
  // a sniper in a hood, a laser rifle (ranged)
  R('es_sniper', F(18, 24, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 16, 2, 8, 'd').r(10, 16, 2, 8 - s, 'd'); g.p([[4, 7], [14, 7], [13, 17], [5, 17]], 'D'); g.l(5, 12, 13, 12, 'C');
    g.e(9, 5, 4, 4.4, 'Dd'.concat('d')); g.e(8, 6, 2.6, 2.4, 'x'); g.l(6, 6, 9, 6, 'R');
    g.r(at ? -3 : -1, 9, 12, 2, 'w'); g.r(3, 11, 2, 2, 'D'); g.px(at ? -4 : -2, 9, at ? 'R' : 'C'); if (at) g.l(-4, 10, -6, 10, 'R'); g.o('k'); }), ES, { glow: 'RC' });
  // a gamer in a racing chair that rolls at you, a tank of a man (tanky melee)
  R('es_tank', F(24, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(6, 24, 18, 24, 'D').l(12, 20, 12, 24, 'D'); g.e(6, 25, 1.4, 1.4, s ? 'w' : 'D').e(18, 25, 1.4, 1.4, s ? 'D' : 'w');
    g.r(14, 2, 8, 18, 'Mm'); g.l(15, 4, 15, 18, 'C'); g.e(11, 15, 8, 6, 'Dd'.concat('d')); g.l(5, 12, 17, 12, 'G');
    g.e(10, 6, 4.6, 4.6, 'S'); g.px(8, 6, 'x').px(11, 6, 'x'); g.l(8, 9, 11, 9, 'h'); g.r(6, 2, 9, 2, 'h');
    if (at) { g.l(4, 12, 0, 6, 'S', 1); g.r(-2, 2, 4, 4, 'D'); } else g.e(3, 15, 2.6, 2.6, 'S'); g.o('k'); }), ES, { glow: 'CG' });
  // a lag spike: a glitchy torn shape that skips frames (phaser)
  R('es_lag', F(14, 22, 3, (g, f) => { const o = f === 1 ? 2 : 0, at = f === 2;
    for (let y = 0; y < 22; y += 2) { const dx = ((y * 7 + f * 5) % 5) - 2, w = 6 + ((y * 3) % 4); g.r(4 + dx + (y > 10 ? o : 0), y, w, 2, y % 4 ? 'M' : 'C'); }
    g.r(5, 4, 2, 2, 'W').r(9, 4, 2, 2, 'W'); g.r(5 + o, 13, 6, 1, 'x'); if (at) g.r(0, 8, 14, 1, 'G'); g.o('k'); }), ES, { glow: 'MC' });
  // THE REIGNING CHAMPION: a giant in RGB plate armour, a headset with a boom mic, a trophy held up like a mace
  R('boss_champion', F(52, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, cyc = ['C', 'M', 'G', 'Y'];
    g.r(15, 44, 8, 16 + s, 'Ddd'.slice(0, 2) + 'd').r(29, 44, 8, 16 - s, 'Ddd'.slice(0, 2) + 'd'); g.r(13, 57, 11, 4, 'D').r(28, 57, 11, 4, 'D');
    g.l(15, 50, 22, 50, cyc[f]).l(29, 50, 36, 50, cyc[(f + 1) % 4]);
    g.p([[10, 22], [42, 22], [38, 46], [14, 46]], 'D'); g.p([[10, 22], [26, 22], [24, 46], [14, 46]], 'w'); g.l(12, 30, 40, 30, cyc[(f + 2) % 4]).l(13, 38, 39, 38, cyc[f]);
    g.e(26, 34, 4, 4, 'x'); g.e(26, 34, 2.6, 2.6, cyc[(f + 3) % 4]);
    g.e(7, 26, 6, 5, 'wD'.slice(0, 1) + 'D').e(45, 26, 6, 5, 'D'); g.l(2, 24, 12, 24, 'C').l(40, 24, 50, 24, 'M');
    // helmet with a visor, headset + mic
    g.e(26, 12, 9, 10, 'wDd'); g.r(18, 10, 16, 5, 'x'); g.r(19, 11, 14, 3, at ? 'R' : 'C'); g.e(16, 12, 3, 5, 'M').e(36, 12, 3, 5, 'M'); g.l(16, 16, 22, 21, 'D'); g.e(23, 21, 1.6, 1.6, 'R');
    // the trophy
    if (at) { g.l(8, 28, 4, 8, 'D', 1); g.p([[-1, 0], [9, 0], [7, 6], [1, 6]], 'Y'); g.r(3, 6, 2, 3, 'Y'); } else { g.l(6, 30, 4, 44, 'D', 1); g.p([[-1, 42], [9, 42], [7, 48], [1, 48]], 'Y'); g.r(3, 48, 2, 4, 'Y'); g.r(0, 52, 8, 2, 'O'); }
    g.o('k'); }), ES, { glow: 'CMGYR', light: ['#a0a0ff', 54, .45] });

  // ================================================================ FERAL TOWER: dark purple brick, rust-brown bear-faced grotesques, sand, red sky
  const FE = { k: '#120608', x: '#040102', P: '#8a5a9a', p: '#5a3466', q: '#321a3a', O: '#d08a5a', o: '#9a5a32', u: '#5a3018', S: '#f0d8a0', s: '#c8a868',
    R: '#ff5030', r: '#a01818', Y: '#ffe070', W: '#fff4e0', T: '#e8c8b0', t: '#a07868', N: '#3a2418' };
  // a sand jackal (swarm)
  R('fe_jackal', F(16, 12, 2, (g, f) => { const s = f ? 1 : 0; g.e(9, 6 - s, 5.4, 3, 'Sso'); g.e(3, 4 - s, 2.6, 2.4, 'S'); g.p([[2, 2 - s], [2, -1 - s], [4, 2 - s]], 's').p([[4, 2 - s], [5, -1 - s], [6, 2 - s]], 's');
    g.px(2, 4 - s, 'x').px(0, 5 - s, 'N'); g.l(14, 5, 16, 3 + s, 's'); g.l(6, 9, 5 - s, 11, 'o').l(12, 9, 13 + s, 11, 'o'); g.o('k'); }), FE);
  // a grotesque: one of the carved bear faces, walking on stubby stone legs (tanky melee)
  R('fe_grotesque', F(24, 22, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 16, 4, 6 + s, 'ou').r(14, 16, 4, 6 - s, 'ou'); g.e(12, 10, 11, 9, 'Oou'); g.e(4, 2, 3, 3, 'Oo').e(20, 2, 3, 3, 'Oo');
    g.l(5, 6, 10, 7, 'u').l(14, 7, 19, 6, 'u'); g.e(8, 9, 2.4, 2.4, 'Y').e(16, 9, 2.4, 2.4, 'Y'); g.px(8, 9, 'x').px(16, 9, 'x'); g.e(12, 12, 3, 2, 'u'); g.px(11, 12, 'x').px(13, 12, 'x');
    g.e(12, 16, 6, at ? 3.4 : 1.6, 'x'); if (at) { for (let x = 7; x < 18; x += 2) g.px(x, 14, 'W'); g.e(12, 18, 2.4, 1.4, 'r'); } else for (let x = 8; x < 17; x += 2) g.px(x, 16, 'W'); g.o('k'); }), FE, { glow: 'Y' });
  // a sand witch in a purple shawl who calls sandstorms (caster: phys)
  R('fe_sandwitch', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[2, 25], [14, 25], [12, 9], [4, 9]], 'p').p([[2, 25], [8, 25], [8, 9], [4, 9]], 'P'); for (let x = 3; x < 14; x += 2) g.px(x, 24, 'Y');
    g.e(8, 6, 3.4, 3.6, 'Tt'.concat('t')); g.px(7, 6, 'x').px(9, 6, 'x'); g.p([[2, 7], [8, 0], [14, 7], [12, 9], [4, 9]], 'q'); g.l(4, 7, 12, 7, 'Y');
    if (at) for (let i = 0; i < 6; i++) g.px(i * 2 - 1, 4 + (i * 5) % 7, 'S'); else g.e(2, 16, 2, 2, 'S'); g.l(5, 25, 5, 25 + s, 'q'); g.o('k'); }), FE);
  // a roaring head on a pole that spits stones (ranged)
  R('fe_roarer', F(16, 24, 3, (g, f) => { const at = f === 2, s = f === 1 ? 1 : 0;
    g.l(8, 12, 8, 23, 'N', 1); g.r(4, 21, 9, 3, 'p'); g.e(8, 7, 7, 6.6, 'Oou'); g.e(3, 1, 2, 2, 'o').e(13, 1, 2, 2, 'o');
    g.px(5, 6, 'Y').px(11, 6, 'Y'); g.e(8, 8, 2, 1.4, 'u'); g.e(8, 11, 3.4, at ? 2.6 : 1.4 + s * .4, 'x'); if (at) { g.e(0, 10, 1.6, 1.6, 's'); g.px(-1, 7, 's'); } g.o('k'); }), FE, { glow: 'Y' });
  // THE GREAT GROTESQUE: a giant whose body is a column of purple brick and whose head is the biggest bear face in the tower
  R('boss_grotesque', F(56, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 46, 9, 13 + s, 'Ppq').r(33, 46, 9, 13 - s, 'Ppq'); g.r(12, 26, 32, 22, 'Ppq'); for (let y = 28; y < 48; y += 3) for (let x = 13 + ((y / 3) & 1) * 3; x < 44; x += 6) g.r(x, y, 5, 1, 'q');
    // arms: stone fists
    const fx = at ? 4 : 6, fy = at ? 16 : 42; g.l(12, 30, fx + 4, fy, 'p', 1); g.e(fx + 3, fy + 2, 5, 4.4, 'Oou'); g.l(44, 30, 50, 42, 'p', 1); g.e(50, 44, 5, 4.4, 'Oou');
    // the face
    g.e(28, 15, 17, 14, 'Oou'); g.e(13, 4, 5, 5, 'Oou').e(43, 4, 5, 5, 'Oou'); g.e(13, 4, 2, 2, 'u').e(43, 4, 2, 2, 'u');
    g.p([[15, 9], [26, 12], [26, 14], [15, 12]], 'u').p([[41, 9], [30, 12], [30, 14], [41, 12]], 'u');
    g.e(21, 14, 4, 3.4, 'Y').e(35, 14, 4, 3.4, 'Y'); g.e(21, 14, 2, 2, 'r').e(35, 14, 2, 2, 'r'); g.px(21, 14, 'x').px(35, 14, 'x');
    g.e(28, 18, 4, 3, 'o'); g.px(26, 18, 'x').px(30, 18, 'x');
    g.e(28, 24, 9, at ? 4.4 : 2.4, 'x'); for (let x = 20; x < 37; x += 2) { g.px(x, 22, 'W'); if (at) g.px(x, 27, 'W'); } if (at) g.e(28, 26, 3, 1.6, 'r');
    g.o('k'); }), FE, { glow: 'Y', light: ['#ff8040', 50, .35] });

  // ================================================================ SPIRE (fogspire): pink fog, pale stone tower tops, wind
  const FG = { k: '#1a0c18', x: '#06020a', P: '#ffd8ec', p: '#f0a0c8', q: '#b0608a', z: '#6a3050', S: '#e8e0e0', s: '#aaa0a8', t: '#6a6070', W: '#ffffff', w: '#e0e4f0',
    G: '#d0d0d0', g: '#909090', Y: '#ffe070', B: '#a0d8ff', R: '#e04060', N: '#3a3040' };
  // a fog gull that dives (swarm)
  R('fg_gull', F(16, 10, 2, (g, f) => { const w = f ? 3 : 0; g.p([[8, 5], [1, 1 + w], [5, 6]], 'W').p([[8, 5], [15, 1 + w], [11, 6]], 'w'); g.e(8, 6, 3.6, 2, 'Ww'.concat('g')); g.e(5, 5, 1.6, 1.6, 'W');
    g.px(4, 5, 'x'); g.l(3, 6, 1, 6, 'Y'); g.l(11, 7, 13, 7, 'g'); g.o('k'); }), FG);
  // a cloud ray gliding in the fog, it spits wind (flying ranged)
  R('fg_ray', F(24, 14, 3, (g, f) => { const w = f === 1 ? -1 : 1, at = f === 2;
    g.p([[12, 3], [1, 6 + w], [12, 11], [23, 6 + w]], 'p'); g.p([[12, 3], [1, 6 + w], [12, 7]], 'P'); g.l(12, 11, 12, 14, 'q').l(12, 14, 14, 15, 'q');
    g.px(9, 5, 'x').px(15, 5, 'x'); g.e(12, 8, 2, at ? 1.6 : .6, 'z'); if (at) g.px(11, 0, 'W').px(13, -1, 'W'); g.o('k'); }), FG);
  // a steeplejack: a tower climber with a pickaxe and a rope (melee)
  R('fg_steeplejack', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 18, 2, 8, 'N').r(9, 18, 2, 8 - s, 'N'); g.r(3, 9, 10, 10, 'qz'); g.l(3, 10, 12, 18, 'S'); g.e(8, 5, 3.4, 3.6, 'Sst'); g.px(7, 5, 'x').px(9, 5, 'x'); g.r(4, 1, 8, 2, 'R'); g.r(3, 2, 10, 1, 'z');
    if (at) { g.l(3, 11, 0, 2, 't'); g.p([[-3, 2], [3, 0], [4, 2]], 'G'); } else { g.l(3, 12, 1, 20, 't'); g.p([[-2, 20], [4, 19], [3, 21]], 'G'); } g.o('k'); }), FG);
  // a fog wraith: a hooded shape of pink mist (phaser)
  R('fg_wraith', F(14, 24, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[3, 6], [11, 6], [13, 20 + s], [10, 17], [7, 23 - s], [4, 17], [1, 20 + s]], 'p'); g.p([[3, 6], [7, 6], [4, 17], [1, 20 + s]], 'P');
    g.e(7, 5, 4, 4.6, 'Ppq'); g.e(7, 6, 2.4, 2.6, 'z'); g.px(6, 6, 'W').px(8, 6, 'W'); if (at) { g.l(2, 9, -1, 4, 'p'); g.px(-1, 3, 'W'); } g.o('k'); }), FG, { glow: 'W' });
  // THE SPIRE WYRM: a long cloud serpent coiled around a broken spire top, a mane of fog, pale gold eyes
  R('boss_spirewyrm', F(58, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(22, 30, 14, 28, 'Sst'); for (let y = 34; y < 58; y += 5) g.l(22, y, 35, y, 't'); g.p([[20, 30], [38, 30], [36, 26], [22, 26]], 's');   // the spire stub
    // the coils: a chain of beads around the spire
    for (let t = 0; t < 1; t += .02) { const a = t * 13 + f * .3, x = 29 + Math.cos(a) * (14 - t * 4), y = 50 - t * 34 + Math.sin(a) * 4; const front = Math.sin(a) > 0;
      if (!front) g.e(x, y, 4.4 - t * 1.4, 3.6 - t, 'qz'); }
    for (let t = 0; t < 1; t += .02) { const a = t * 13 + f * .3, x = 29 + Math.cos(a) * (14 - t * 4), y = 50 - t * 34 + Math.sin(a) * 4; if (Math.sin(a) > 0) g.e(x, y, 4.4 - t * 1.4, 3.6 - t, 'Ppq'); }
    // head
    const hx = at ? 8 : 13, hy = at ? 12 : 8; g.e(hx + 6, hy + 4, 8, 6, 'Ppq'); g.e(hx, hy + 6, 5, 3.4, 'Pp'.concat('q')); g.e(hx + 5, hy + 2, 2.4, 2, 'Y'); g.px(hx + 5, hy + 2, 'x');
    g.l(hx + 8, hy - 1, hx + 14, hy - 6, 'S').l(hx + 11, hy, hx + 18, hy - 3, 'S');   // horns
    for (let k = 0; k < 5; k++) { g.e(hx + 13 + k * 2, hy + 3 + k * 3, 2.6, 2.2, 'P'); g.px(hx + 12 + k * 2, hy + 2 + k * 3, 'W'); }   // fog mane
    if (at) { g.e(hx - 2, hy + 8, 4, 2, 'x'); for (let i = 0; i < 5; i++) g.px(hx - 6 - i * 2, hy + 8 + (i & 1), 'W'); }
    g.o('k'); }), FG, { glow: 'Y', light: ['#ffc0e0', 50, .35] });

  // ================================================================ GALLERY: pale oak, white walls, framed abstract paintings, gilt frames
  const GA = { k: '#141008', x: '#060402', Y: '#ffe890', y: '#d8a840', q: '#8a6018', W: '#ffffff', w: '#e8e4dc', S: '#d0ccc4', s: '#9a968e', t: '#5e5a54',
    R: '#ff4a3a', B: '#2a6aff', G: '#30c060', P: '#ff70c0', O: '#ff9a20', V: '#8040e0', N: '#2a2a2a', T: '#c89060', h: '#7a5432' };
  // a walking picture frame with an abstract painting for a body (melee)
  R('ga_frame', F(18, 24, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(5, 18, 4 - s, 24, 'h').l(13, 18, 14 + s, 24, 'h'); g.r(1, 1, 16, 18, 'Yyq'); g.r(3, 3, 12, 14, 'W');
    g.r(4, 4, 5, 6, 'R'); g.e(11, 11, 3, 3, 'B'); g.l(4, 15, 14, 10, 'N'); g.r(9, 4, 5, 2, 'Y');
    g.px(6, 13, 'x').px(9, 13, 'x'); if (at) { g.l(1, 8, -2, 4, 'y'); g.l(17, 8, 19, 4, 'y'); } g.o('k'); }), GA);
  // a paint pot that hurls splats (lobber)
  R('ga_paintpot', F(14, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, c = ['R', 'B', 'G'][f];
    g.r(2, 6, 10, 10, 'Sst'); g.e(7, 6, 5, 1.6, c); g.l(2, 6, 0, 3, 'S'); g.l(12, 6, 14, 3, 'S'); g.l(0, 3, 14, 3, 's');
    g.l(4, 8, 4, 12 + s, c).l(9, 8, 9, 10, c); g.px(5, 11, 'x').px(8, 11, 'x'); if (at) { g.e(5, 0, 2, 1.6, c); g.px(9, -1, c); } g.o('k'); }), GA);
  // a marble bust on a plinth whose eyes shoot (turret: light)
  R('ga_bust', F(14, 22, 3, (g, f) => { const at = f === 2;
    g.r(2, 13, 10, 9, 'wSs'); g.r(1, 12, 12, 2, 'W'); g.e(7, 9, 5, 3, 'Ws'.concat('s')); g.e(7, 4, 3.4, 4, 'Wws'); g.p([[3, 2], [7, -1], [11, 2], [10, 4], [4, 4]], 'w');
    g.px(6, 4, at ? 'Y' : 's').px(8, 4, at ? 'Y' : 's'); g.l(6, 7, 8, 7, 's'); if (at) g.l(5, 4, 0, 4, 'Y'); g.o('k'); }), GA, { glow: 'Y' });
  // a paintbrush hopping on its bristles (swarm)
  // a paintbrush hopping on its bristles: black lacquered handle, silver ferrule (its eyes), pale bristles dipped in paint.
  // The dipped tip is painted live in the brush's own colour (def.tint in foes_maps2.js; drawEnemy in js/combat.js)
  R('ga_brush', F(10, 22, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(4, 0 + s, 3, 11, 'N'); g.r(4, 1 + s, 1, 9, 't'); g.px(5, 0 + s, 't');
    g.r(3, 11 + s, 5, 3, 'S'); g.r(3, 11 + s, 1, 3, 'w'); g.r(3, 13 + s, 5, 1, 's'); g.px(4, 12 + s, 'x').px(6, 12 + s, 'x');
    g.r(3, 14 + s, 4, 2 - s, 'w'); g.r(2, 16, 6, 1, 'w'); g.r(1, 17, 8, 3, 'w'); g.r(2, 20, 6, 1, 'w'); g.r(4, 21, 2, 1, 'w');
    g.px(3, 16, 's').px(5, 15 + s, 's');
    g.o('k'); }), GA);
  // THE MASTERPIECE: a huge gilt-framed abstract painting that stepped off the wall; its colours swirl; long arms of frame moulding
  R('boss_masterpiece', F(54, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(16, 46, 13, 57 - s, 'q', 1).l(36, 46, 39, 57 + s - 1, 'q', 1); g.r(10, 56, 8, 2, 'q').r(34, 56, 8, 2, 'q');
    g.r(6, 4, 40, 44, 'Yyq'); for (let x = 8; x < 44; x += 4) { g.px(x, 5, 'Y'); g.px(x, 46, 'q'); } g.r(10, 8, 32, 36, 'W');
    // the painting: bold abstract shapes that shift each frame
    const o = f * 2; g.r(11, 9, 12, 14, 'R'); g.e(32 - o, 19, 7, 7, 'B'); g.p([[11, 43], [26, 26 + o], [41, 43]], 'Y'); g.r(28, 30, 13, 4, 'G'); g.l(11, 24, 41, 34 - o, 'N', 1); g.e(18, 34, 3, 3, 'P'); g.r(34, 9, 7, 5, 'V');
    // a face in the painting
    g.e(21, 19, 2.4, 2.4, 'W').e(31, 19, 2.4, 2.4, 'W'); g.px(21, 19, 'x').px(31, 19, 'x'); g.e(26, 27, 4, at ? 3 : 1.4, 'x');
    // arms of gilt moulding with brushes for hands
    if (at) { g.l(6, 16, 0, 2, 'y', 1); g.r(-1, -1, 3, 4, 'N'); g.l(46, 16, 52, 2, 'y', 1); g.r(50, -1, 3, 4, 'N'); } else { g.l(6, 20, 1, 36, 'y', 1); g.r(0, 36, 3, 5, 'N'); g.l(46, 20, 51, 36, 'y', 1); g.r(50, 36, 3, 5, 'N'); }
    g.o('k'); }), GA, { light: ['#fff0d0', 50, .35] });
})();
