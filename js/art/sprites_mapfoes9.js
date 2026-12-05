// Lanternwitch — MAP RULERS for the campaign maps, batch 4 sprites (reef .. alphabet). Data js/data/foes_maps9.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 idle/walk, 2 attack.
// g.p fills ONE colour char (shade codes are for g.e / g.r). g.l's 6th arg: 1 = double width, or a second colour char.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));
  const cs = Math.cos, sn = Math.sin;

  // THE GIANT CLAM: a clam as big as a boat, coral on its ridged shell, a glowing pearl between its lips
  R('boss_giantclam', F(62, 46, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, o = at ? 10 : 3 + s;
    g.p([[2, 30], [60, 30], [54, 44], [8, 44]], 'B'); for (let k = 0; k < 7; k++) g.l(31, 44, 6 + k * 8, 31, 'b');
    g.p([[2, 30 - o], [60, 30 - o], [52, 6 - o * .4], [10, 6 - o * .4]], 'B'); for (let k = 0; k < 7; k++) g.l(31, 6 - o * .4, 6 + k * 8, 29 - o, 'b');
    g.r(6, 30 - o, 50, o, 'm'); g.e(31, 30 - o * .5, 22, o * .5, 'M');
    g.e(30, 28 - o * .5, 5, 4.5, 'W'); g.e(29, 27 - o * .5, 2, 2, 'P'); g.px(28, 26 - o * .5, 'W');
    for (const [x, y, c] of [[14, 8, 'C'], [18, 5, 'c'], [44, 6, 'C'], [48, 9, 'O']]) { g.l(x, y - o * .4 + 2, x, y - o * .4 - 3, c); g.l(x, y - o * .4 - 1, x - 2, y - o * .4 - 4, c); g.l(x, y - o * .4 - 1, x + 2, y - o * .4 - 4, c); }
    g.e(12, 36, 1.6, 1.6, 'W').e(18, 37, 1.6, 1.6, 'W'); g.px(12, 36, 'x').px(18, 37, 'x');
    g.o('k'); }), { k: '#06040a', x: '#000000', W: '#ffffff', P: '#f0d0f8', B: '#9a8ab8', b: '#5a4a7a', m: '#3a1028', M: '#ff90a8', C: '#ff6080', c: '#ff9040', O: '#60e0c0' }, { glow: 'WP' });

  // THE COMBINE: a rusted combine harvester glowing with fallout, a header of spinning blades, a cab with a single green eye
  R('boss_combine', F(64, 52, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, o = f * 2;
    g.e(40, 44, 9, 7, 'x'); g.e(40, 44, 5, 4, 'n'); g.e(58, 46 + s, 5, 5, 'x');
    g.r(28, 18, 34, 22, 'Rrm'); g.r(28, 18, 34, 2, 'Y'); g.r(36, 6, 18, 13, 'R'); g.r(39, 8, 12, 8, 'G'); g.e(45, 12, 3, 3, 'L'); g.px(44, 11, 'W');
    g.r(56, 2, 3, 16, 'n'); g.e(57, 0 - s, 2.4, 2, 'L');
    // the header: blades on a reel, out front
    const hx = at ? 0 : 3; g.r(hx, 30, 28, 12, 'I'); g.r(hx, 30, 28, 2, 'W'); for (let k = 0; k < 7; k++) { const x = hx + 2 + k * 4, y = 34 + ((k + o) % 3) * 2; g.l(x, y, x + 3, y - 2, 'W'); }
    g.e(hx + 14, 36, 4, 4, 'n'); g.l(hx + 26, 34, 30, 30, 'r', 1);
    for (const [x, y] of [[32, 26], [50, 30], [42, 36]]) g.e(x, y, 2, 1.4, 'L');
    g.o('k'); }), { k: '#060a04', x: '#101008', W: '#e8ecf0', I: '#8a9098', n: '#3a3a3a', R: '#c87830', r: '#8a4818', m: '#4a2008', Y: '#ffd040', G: '#203a18', L: '#a0f040' }, { glow: 'L' });

  // THE HEAD CHEF: a towering chef in a tall toque, four arms, a cleaver in each, a wok slung on his back
  R('boss_headchef', F(48, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(36, 30, 9, 9, 'I'); g.e(36, 30, 7, 7, 'n');
    g.r(17, 48, 5, 14 - s, 'n').r(26, 48, 5, 14 + s - 1, 'n'); g.r(15, 61 - s, 8, 2, 'x').r(25, 60 + s, 8, 2, 'x');
    g.p([[12, 24], [36, 24], [38, 50], [10, 50]], 'W'); g.p([[12, 24], [20, 24], [18, 50], [10, 50]], 'w'); for (let y = 28; y < 46; y += 5) { g.px(21, y, 'n').px(27, y, 'n'); } g.r(12, 40, 26, 3, 'R');
    g.e(24, 17, 7, 7, 'Ss'); g.px(21, 16, 'x').px(27, 16, 'x'); g.l(19, 20, 23, 21, 'x').l(25, 21, 29, 20, 'x');
    g.r(17, 2, 14, 10, 'W'); for (let k = 0; k < 4; k++) g.e(18 + k * 4, 3, 3, 3, 'W'); g.r(17, 9, 14, 2, 'w');
    // four arms, four cleavers
    const up = at ? -8 : 0; for (const [ax, ay, ex, ey] of [[12, 28, 2, 22 + up], [12, 34, 0, 38], [36, 28, 46, 22 + up], [36, 34, 46, 40]]) { g.l(ax, ay, ex, ey, 'W', 1); g.r(ex - 3, ey - 5, 6, 5, 'I'); g.r(ex - 3, ey - 5, 6, 1, 'C'); g.l(ex, ey, ex, ey + 2, 'b'); }
    g.o('k'); }), { k: '#0a0606', x: '#000000', W: '#ffffff', w: '#c8ccd4', n: '#2a2a30', R: '#d02028', S: '#f0c8a0', s: '#c09070', I: '#c8ccd4', C: '#ffffff', b: '#6a4020' });

  // THE SIGIL ENGRAVER: a hunched scribe in shackles, a chisel and mallet, glowing runes carved up his arms
  R('boss_engraver', F(44, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(15, 44, 5, 10 - s, 'n').r(24, 44, 5, 10 + s - 1, 'n'); g.l(15, 52, 28, 52, 'I');
    g.p([[8, 22], [32, 18], [36, 46], [6, 46]], 'C'); g.p([[8, 22], [16, 20], [14, 46], [6, 46]], 'c');
    for (const [x, y] of [[20, 28], [26, 34], [14, 38], [28, 42]]) { g.l(x - 2, y, x + 2, y, 'G'); g.l(x, y - 2, x, y + 2, 'G'); g.px(x + 2, y - 2, 'G'); }
    g.e(14, 16, 7, 7, 'C'); g.e(12, 17, 4, 4, 'x'); g.e(10, 17, 1.4, 1.4, 'G').e(14, 17, 1.4, 1.4, 'G');
    // chisel and mallet: the mallet comes down on the attack
    g.l(10, 26, 4, 36, 'C', 1); g.l(2, 34, 6, 42, 'I'); g.px(1, 43, 'W');
    const my = at ? 30 : 22; g.l(32, 24, 26, my - 4, 'C', 1); g.l(26, my - 4, 12, my, 'w'); g.r(8, my - 3, 6, 6, 'w');
    g.l(10, 26, 30, 26, 'I'); g.e(10, 26, 2, 2, 'I'); g.e(30, 26, 2, 2, 'I');
    g.o('k'); }), { k: '#06040c', x: '#000000', W: '#ffffff', C: '#5a4a6a', c: '#3a2e48', n: '#1c1828', I: '#8a8ea0', G: '#a080ff', w: '#7a5a3a' }, { glow: 'G' });

  // THE HYENA MATRIARCH: a huge spotted hyena queen on all fours, a bone necklace and a crown of teeth, mouth open laughing
  R('boss_hyenaqueen', F(62, 48, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (const [x, d] of [[16, 0], [22, 1], [44, 1], [50, 0]]) g.l(x, 32, x + (d ? s : -s) * 2, 46, 'H', 1);
    g.p([[12, 18], [52, 26], [54, 34], [12, 36]], 'H'); g.p([[12, 18], [30, 20], [36, 12], [16, 10]], 'h'); for (const [x, y] of [[20, 24], [28, 28], [36, 26], [44, 30], [24, 32], [40, 33]]) g.e(x, y, 1.6, 1.2, 'v');
    g.l(52, 28, 60, 34 - s, 'h'); g.l(18, 12, 34, 10, 'v', 1);
    g.e(12, 18, 8, 7, 'Hh'); g.p([[6, 18], [0, 20], [6, 24]], 'H'); g.px(0, 20, 'x'); g.e(12, 10, 2.6, 3, 'h'); g.e(17, 10, 2.6, 3, 'h');
    if (at) { g.p([[0, 22], [10, 22], [8, 28], [1, 27]], 'm'); g.px(2, 23, 'W').px(5, 23, 'W').px(3, 26, 'W'); } else g.l(1, 22, 8, 23, 'x');
    g.e(10, 16, 1.6, 1.4, 'Y'); g.px(9, 16, 'x');
    for (let k = 0; k < 6; k++) g.p([[8 + k * 2, 8 - (k & 1)], [9 + k * 2, 8 - (k & 1)], [8.5 + k * 2, 4 - (k & 1)]], 'W');
    for (let k = 0; k < 5; k++) g.e(14 + k * 3, 26 + (k & 1), 1.2, 1.6, 'W');
    g.o('k'); }), { k: '#0a0604', x: '#000000', W: '#f8f0d8', H: '#c8a060', h: '#8a6a3a', v: '#3a2a14', Y: '#ffe060', m: '#5a1010' });

  // THE BROKEN MIRROR: a tall standing mirror cracked into seven shards, a different eye in each one
  R('boss_brokenmirror', F(44, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, sp = at ? 2 : 0;
    g.l(10, 52, 4, 61, 'G', 1); g.l(34, 52, 40, 61, 'G', 1);
    g.e(22, 28, 17, 26, 'G'); g.e(22, 28, 14, 23, 'M');
    const cracks = [[22, 28, 8, 8], [22, 28, 36, 12], [22, 28, 38, 34], [22, 28, 30, 50], [22, 28, 12, 50], [22, 28, 6, 30]];
    for (const [a, b, c, d] of cracks) g.l(a + (c - a) * .05 * sp, b, c + (c - a) * .05 * sp, d, 'k');
    for (const [x, y, k] of [[16, 16, 0], [28, 16, 1], [32, 28, 2], [26, 40, 0], [16, 40, 1], [12, 28, 2], [22, 28, 1]]) { const ex = x + (x - 22) * .06 * sp; g.e(ex, y, 2.4, 1.6, 'W'); g.px(ex - 1 + k, y, ['x', 'B', 'R'][k]); }
    g.e(22, 2, 6, 3, 'G'); g.px(22, 1, 'Y');
    g.o('k'); }), { k: '#06060c', x: '#000000', W: '#ffffff', G: '#c8a040', M: '#a8c8e8', B: '#3060ff', R: '#ff3050', Y: '#ffe060' }, { glow: 'M', fly: 4 });

  // THE WEATHERVANE: a giant iron rooster weathervane torn loose from its spire, N-E-S-W arms, spinning in every wind
  R('boss_weathervane', F(52, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, a0 = at ? .5 : 0;
    g.l(26, 30, 26, 57, 'I', 1); g.e(26, 57, 4, 1.6, 'I');
    for (let k = 0; k < 4; k++) { const a = a0 + k * 1.571, x = 26 + cs(a) * 18, y = 40 + sn(a) * 7; g.l(26, 40, x, y, 'I'); g.e(x, y, 2.4, 2.4, 'Y'); g.px(x, y, 'x'); }
    g.l(4, 26, 48, 26, 'I'); g.p([[2, 26], [8, 22], [8, 30]], 'I'); g.p([[44, 26], [50, 20], [50, 32], [46, 26]], 'I');
    g.p([[14, 22], [36, 24], [40, 10], [30, 4 + s], [34, 16], [22, 14], [18, 6], [12, 10]], 'R'); g.p([[30, 4 + s], [40, 10], [42, 2 + s], [36, 0]], 'r');
    g.p([[12, 10], [8, 12], [12, 13]], 'Y'); g.p([[16, 6], [18, 2], [20, 6]], 'C'); g.e(16, 10, 1.6, 1.6, 'W'); g.px(15, 10, 'x'); g.p([[14, 14], [12, 18], [16, 16]], 'C');
    g.o('k'); }), { k: '#06080a', x: '#000000', W: '#ffffff', I: '#5a606a', R: '#3a4048', r: '#2a2e36', Y: '#e8c050', C: '#d04030' }, { fly: 4 });

  // THE RAG-AND-BONE MAN: a junk collector buried under what he collects, riding his own handcart
  R('boss_ragbone', F(56, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(14, 50, 5, 5, 'w'); g.e(14, 50, 2, 2, 'n'); g.e(42, 50 + s, 5, 5, 'w'); g.e(42, 50 + s, 2, 2, 'n'); g.r(6, 40, 44, 6, 'w'); g.r(6, 40, 44, 1, 'W');
    for (const [x, y, w, h, c] of [[8, 30, 10, 10, 'I'], [20, 28, 8, 12, 'B'], [30, 32, 12, 8, 'r'], [40, 26, 8, 14, 'I'], [26, 22, 10, 8, 'G']]) g.r(x, y, w, h, c);
    g.e(18, 22, 4, 4, 'Y'); g.l(42, 26, 50, 16, 'I'); g.e(50, 15, 3, 2, 'I');
    g.p([[10, 10], [24, 10], [26, 30], [8, 30]], 'C'); g.e(16, 8, 6, 6, 'Ss'); g.r(9, 2, 14, 2, 'n'); g.p([[11, 2], [21, 2], [19, -2], [13, -2]], 'n');
    g.px(14, 8, 'x').px(19, 8, 'x'); g.l(12, 12, 20, 13, 'h'); g.l(13, 13, 19, 14, 'h');
    if (at) { g.l(10, 14, 0, 8, 'C', 1); g.r(-2, 4, 5, 5, 'I'); } else g.l(10, 16, 4, 26, 'C', 1);
    g.o('k'); }), { k: '#0a0806', x: '#000000', W: '#d8b888', w: '#8a6038', n: '#2a2420', I: '#8a8e96', B: '#3a5a8a', r: '#a04030', G: '#4a7a3a', Y: '#e8c050', C: '#6a5a48', S: '#e0c0a0', s: '#b09070', h: '#8a7a6a' });

  // THE HOA PRESIDENT: a beige cardigan, pearls, a lacquered helmet of hair, a clipboard of violations, a smile that does not move
  R('boss_hoa', F(40, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 44, 4, 12 - s, 'S').r(22, 44, 4, 12 + s - 1, 'S'); g.r(12, 55 - s, 7, 2, 'n').r(21, 54 + s, 7, 2, 'n');
    g.p([[10, 20], [30, 20], [31, 46], [9, 46]], 'B'); g.p([[10, 20], [16, 20], [14, 46], [9, 46]], 'b'); g.p([[16, 20], [24, 20], [22, 30], [18, 30]], 'W'); for (let y = 24; y < 44; y += 4) g.px(20, y, 'n');
    for (let k = 0; k < 6; k++) g.px(16 + k * 1.6, 21 + (k > 0 && k < 5 ? 1 : 0), 'W');
    g.e(20, 13, 5, 6, 'Ss'); g.e(20, 8, 8, 6, 'H'); g.e(14, 12, 3, 4, 'H').e(26, 12, 3, 4, 'H');
    g.px(18, 13, 'x').px(22, 13, 'x'); g.l(17, 16, 23, 16, 'R'); g.px(16, 15, 'R').px(24, 15, 'R');
    const cy = at ? 16 : 28, cx = at ? 0 : 4; g.l(10, 24, cx + 5, cy + 3, 'B', 1); g.r(cx, cy, 8, 11, 'w'); g.r(cx + 1, cy + 2, 6, 8, 'W'); for (let y = cy + 3; y < cy + 9; y += 2) g.l(cx + 2, y, cx + 5, y, 'R');
    g.l(30, 24, 33, 38, 'B', 1);
    g.o('k'); }), { k: '#0a0806', x: '#000000', W: '#ffffff', B: '#d8c8a0', b: '#a89870', S: '#f0d0b8', s: '#c0a090', H: '#e8d890', R: '#d03050', n: '#5a4a3a', w: '#c8a070' });

  // THE LAST PILGRIM: a frozen pilgrim in a snow-crusted cloak, an icicle beard, a staff topped with a burning star
  R('boss_lastpilgrim', F(40, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[10, 18], [30, 18], [36, 58], [4, 58]], 'C'); g.p([[10, 18], [18, 18], [12, 58], [4, 58]], 'c'); for (let k = 0; k < 9; k++) g.px(6 + k * 3.4, 56 - (k & 1), 'W');
    g.e(20, 18, 10, 3, 'W');
    g.e(20, 10, 7, 8, 'C'); g.e(19, 11, 4, 4, 'Ss'); g.px(17, 10, 'B').px(21, 10, 'B'); for (let k = 0; k < 5; k++) g.l(16 + k * 1.6, 14, 16 + k * 1.6, 18 + (k & 1) * 2, 'I');
    // the staff with its star
    const sx = at ? 2 : 6, sy = at ? 0 : 6; g.l(11, 24, sx + 1, sy + 18, 'C', 1); g.l(sx, sy + 4, sx + 2, 58, 'w', 1);
    for (let k = 0; k < 8; k++) { const a = k * .785 + f * .3; g.l(sx, sy + 2, sx + cs(a) * (k & 1 ? 3 : 5), sy + 2 + sn(a) * (k & 1 ? 3 : 5), 'Y'); } g.e(sx, sy + 2, 1.6, 1.6, 'W');
    g.o('k'); }), { k: '#060810', x: '#000000', W: '#ffffff', C: '#8aa0c0', c: '#5a7090', S: '#e8e0e8', s: '#b8a8c0', B: '#60c0ff', I: '#d0f0ff', w: '#7a5a3a', Y: '#fff0a0' }, { glow: 'YW' });

  // THE EMPTY CROWN: a crown floating over an empty cloak where a lord used to be, two red points where the eyes were
  R('boss_emptycrown', F(44, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, b = s;
    g.p([[12, 20 + b], [32, 20 + b], [42, 56], [36, 52], [30, 57], [22, 52], [14, 57], [8, 52], [2, 56]], 'C'); g.p([[12, 20 + b], [20, 20 + b], [14, 57], [8, 52], [2, 56]], 'c'); g.p([[14, 20 + b], [30, 20 + b], [26, 30 + b], [18, 30 + b]], 'R');
    g.e(22, 16 + b, 7, 6, 'x'); g.e(19, 16 + b, 1.4, 1, 'R').e(25, 16 + b, 1.4, 1, 'R');
    const cy = at ? -2 : 2 + b; g.r(14, cy + 6, 16, 4, 'Y'); for (let k = 0; k < 5; k++) g.p([[14 + k * 4, cy + 6], [16 + k * 4, cy + 6], [15 + k * 4, cy]], 'Y'); g.px(22, cy + 7, 'G').px(17, cy + 7, 'R').px(27, cy + 7, 'R');
    if (at) { g.l(12, 24 + b, 2, 16, 'C', 1); g.l(32, 24 + b, 42, 16, 'C', 1); } else { g.l(12, 24 + b, 6, 36, 'C', 1); g.l(32, 24 + b, 38, 36, 'C', 1); }
    g.o('k'); }), { k: '#0a0206', x: '#000000', C: '#3a1a30', c: '#200c1a', R: '#c01830', Y: '#ffd040', G: '#40e080' }, { glow: 'RG', fly: 4 });

  // THE LANDSHIP: a rhomboid tank of the old war, tracks caked in mud, a gun in each sponson, a periscope eye
  R('boss_landship', F(64, 44, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, o = f;
    g.p([[2, 30], [10, 10], [54, 10], [62, 30], [54, 42], [10, 42]], 'O'); g.p([[6, 30], [12, 14], [52, 14], [58, 30], [52, 38], [12, 38]], 'o');
    for (let k = 0; k < 14; k++) { const x = 6 + k * 4 + (o % 2) * 2; if (x < 60) g.px(x, 40, 'x').px(x, 12, 'x'); }
    g.r(20, 18, 24, 16, 'O'); g.r(20, 18, 24, 2, 'W'); for (let x = 22; x < 44; x += 5) g.px(x, 26, 'x');
    g.r(14, 24, 8, 8, 'O'); g.r(at ? 0 : 3, 26, 12, 3, 'n'); if (at) g.e(-1, 27, 2, 2, 'Y');
    g.r(42, 24, 8, 8, 'O'); g.r(48, 26, 10, 3, 'n');
    g.r(30, 4, 3, 14, 'n'); g.r(27, 3, 6, 3, 'n'); g.e(28, 4, 1.4, 1.4, 'Y');
    g.o('k'); }), { k: '#06060a', x: '#1a1a10', W: '#a8a870', O: '#7a7a48', o: '#4a4a28', n: '#2a2a1c', Y: '#ffd040' });

  // THE WINE PRESS: an old screw press on wooden legs, purple to the knees, a great wooden screw for a neck
  R('boss_winepress', F(52, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, d = at ? 6 : 0;
    g.l(10, 46, 6 - s, 59, 'W', 1); g.l(42, 46, 46 + s, 59, 'W', 1);
    g.r(6, 32, 40, 16, 'W'); for (let x = 8; x < 46; x += 5) g.l(x, 32, x, 48, 'w'); g.r(6, 36, 40, 2, 'I').r(6, 44, 40, 2, 'I');
    g.r(8, 28, 36, 5, 'P'); for (let k = 0; k < 9; k++) g.e(10 + k * 4, 28, 2, 2, 'p');
    g.r(4, 4, 44, 5, 'W'); g.l(6, 9, 6, 30, 'w', 1); g.l(46, 9, 46, 30, 'w', 1);
    for (let y = 9; y < 24 + d; y += 2) g.l(24, y, 28, y + 1, (y >> 1) & 1 ? 'W' : 'w'); g.r(14, 22 + d, 24, 5, 'W'); g.r(14, 22 + d, 24, 1, 'I');
    g.e(18, 15, 3, 3, 'P'); g.e(34, 15, 3, 3, 'P'); g.px(18, 15, 'x').px(34, 15, 'x');
    g.l(0, 6, 52, 6, 'w');
    g.o('k'); }), { k: '#0a0406', x: '#000000', W: '#b88a58', w: '#7a5430', I: '#5a5a60', P: '#a02870', p: '#e060a8' });

  // THE HAND DRYER: a wall-mounted hand dryer ripped off the wall, walking on its own plug and cable, nozzle roaring
  R('boss_handdryer', F(48, 52, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(20, 38, 14, 50 - s, 'n', 1); g.l(30, 38, 36, 50 + s - 1, 'n', 1); g.r(10, 49 - s, 7, 3, 'I'); g.r(34, 49 + s, 7, 3, 'I');
    g.r(8, 8, 34, 32, 'Wwv'); g.r(8, 8, 34, 3, 'W'); g.r(12, 14, 26, 4, 'v'); for (let x = 14; x < 36; x += 3) g.px(x, 15, 'x');
    g.e(18, 24, 3, 3, 'x'); g.e(32, 24, 3, 3, 'x'); g.px(18, 24, 'R').px(32, 24, 'R');
    g.r(16, 40, 18, 2, 'v');
    // the nozzle: points at you and roars on the attack
    const nx = at ? 0 : 4; g.p([[8, 28], [nx, 34], [nx, 40], [8, 38]], 'I'); if (at) for (let k = 0; k < 4; k++) g.l(nx - 1, 34 + k * 2, nx - 6 - k, 33 + k * 3, 'B');
    g.r(36, 30, 4, 4, 'G');
    g.o('k'); }), { k: '#04060a', x: '#000000', W: '#f4f6f8', w: '#c8ccd4', v: '#7a808a', n: '#2a2e36', I: '#a8b0bc', R: '#ff3040', B: '#c0e8ff', G: '#40ff80' });

  // THE MOURNER: a veiled figure in black lace whose tears never stop, a willow switch in her hand, floating
  R('boss_mourner', F(42, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, b = s;
    g.p([[12, 18 + b], [30, 18 + b], [38, 56], [4, 56]], 'C'); g.p([[12, 18 + b], [18, 18 + b], [12, 56], [4, 56]], 'c'); for (let k = 0; k < 6; k++) g.p([[5 + k * 5.6, 56], [8 + k * 5.6, 52], [10 + k * 5.6, 56]], 'k');
    g.p([[12, 4 + b], [30, 4 + b], [34, 30 + b], [8, 30 + b]], 'V');
    g.e(21, 12 + b, 5, 6, 'S'); g.l(18, 11 + b, 20, 12 + b, 'x').l(22, 12 + b, 24, 11 + b, 'x');
    for (let k = 0; k < 4; k++) { const y = 14 + b + ((f * 3 + k * 4) % 12); g.px(18, y, 'T').px(24, y + 2, 'T'); }
    const wy = at ? 10 : 26; g.l(12, 24 + b, 4, wy, 'C', 1); for (let k = 0; k < 5; k++) g.l(4, wy, 0 + k, wy + 10 + (k & 1) * 4, 'G');
    g.o('k'); }), { k: '#04040a', x: '#000000', C: '#1c1a28', c: '#0e0c16', V: '#3a3650', S: '#e0e0f0', T: '#a0d8ff', G: '#7a9a5a' }, { glow: 'T', fly: 4 });

  // THE IRON GENERAL: a general frozen into his plate armour, frost in the joints, a tattered standard on his back
  R('boss_irongeneral', F(48, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(34, 4, 34, 40, 'w'); g.p([[34, 4], [46, 6 + s], [44, 14], [46, 22 - s], [34, 20]], 'R'); g.px(40, 12, 'Y');
    g.r(15, 44, 6, 17 - s, 'Iiv').r(26, 44, 6, 17 + s - 1, 'Iiv');
    g.p([[10, 20], [36, 20], [34, 46], [12, 46]], 'I'); g.p([[10, 20], [18, 20], [16, 46], [12, 46]], 'i'); g.r(12, 32, 22, 2, 'Y'); g.e(9, 22, 5, 4, 'I').e(37, 22, 5, 4, 'I');
    g.e(23, 12, 7, 8, 'Iiv'); g.r(17, 12, 12, 2, 'x'); g.px(20, 12, 'B').px(26, 12, 'B'); for (let k = 0; k < 4; k++) g.l(19 + k * 3, 15, 19 + k * 3, 18, 'v'); g.p([[22, 4], [24, 4], [23, -2]], 'R');
    for (const [x, y] of [[12, 22], [36, 22], [14, 44], [30, 44]]) g.px(x, y, 'W');
    // the sword
    if (at) { g.l(8, 24, 2, 14, 'I', 1); g.l(2, 14, -2, 0, 'W'); g.l(0, 16, 6, 12, 'Y'); } else { g.l(8, 24, 4, 34, 'I', 1); g.l(4, 34, 2, 52, 'W'); g.l(0, 36, 8, 34, 'Y'); }
    g.o('k'); }), { k: '#06080a', x: '#000000', W: '#e8f8ff', I: '#9aa4b0', i: '#6a7480', v: '#3a4048', Y: '#d8b040', R: '#a02030', w: '#6a4a28', B: '#80d0ff' }, { glow: 'B' });

  // THE PERSONAL TRAINER: a wolf in a sweatband and a whistle, a tank top, a dumbbell in each paw. One more rep.
  R('boss_trainer', F(46, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(15, 44, 5, 12 - s, 'B').r(26, 44, 5, 12 + s - 1, 'B'); g.r(13, 56 - s, 8, 3, 'W').r(25, 55 + s, 8, 3, 'W');
    g.p([[12, 22], [34, 22], [32, 46], [14, 46]], 'R'); g.r(14, 22, 18, 3, 'F'); g.r(14, 40, 18, 2, 'W');
    g.e(23, 14, 8, 8, 'Ff'); g.p([[16, 14], [6, 16], [16, 19]], 'F'); g.px(6, 16, 'x'); g.p([[17, 8], [18, 1], [22, 7]], 'F').p([[26, 7], [29, 1], [30, 8]], 'F');
    g.r(15, 8, 16, 2, 'W'); g.px(18, 13, 'x'); g.l(9, 19, 15, 19, 'x'); g.l(21, 22, 23, 28, 'Y'); g.r(22, 28, 3, 2, 'I');
    // dumbbells: curled up on the attack
    const ay = at ? 16 : 34; g.l(12, 26, 6, ay, 'F', 1); g.r(-1, ay - 1, 14, 2, 'I'); g.r(-1, ay - 3, 3, 6, 'n'); g.r(10, ay - 3, 3, 6, 'n');
    g.l(34, 26, 40, ay, 'F', 1); g.r(34, ay - 1, 12, 2, 'I'); g.r(34, ay - 3, 3, 6, 'n'); g.r(43, ay - 3, 3, 6, 'n');
    g.o('k'); }), { k: '#0a0604', x: '#000000', W: '#ffffff', R: '#ff4060', B: '#2a3a8a', F: '#9a8a80', f: '#6a5a52', Y: '#ffd040', I: '#c8ccd4', n: '#2a2a30' });

  // KRAMPUS: shaggy and horned, a long red tongue, chains, a birch switch, a sack on his back that moves on its own
  R('boss_krampus', F(48, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(36, 28, 10, 12, 'B'); g.e(36, 28, 10, 12, 'b'); g.e(35, 26, 8, 10, 'B'); g.l(30, 18, 40, 16, 'b'); g.e(38 + s, 32, 2, 2, 'b');
    g.l(16, 44, 12, 60, 'F', 1); g.l(24, 44, 26 + s, 60, 'F', 1); g.p([[10, 58], [16, 58], [14, 61]], 'x').p([[24, 58], [30, 58], [28, 61]], 'x');
    g.p([[10, 20], [30, 20], [32, 48], [8, 48]], 'F'); g.p([[10, 20], [16, 20], [14, 48], [8, 48]], 'f'); for (let k = 0; k < 8; k++) g.l(9 + k * 3, 46, 8 + k * 3, 50, 'f');
    g.e(18, 12, 7, 7, 'Ff'); g.p([[12, 8], [4, 0], [8, 10]], 'H').p([[22, 6], [28, -2], [26, 8]], 'H');
    g.e(15, 11, 1.6, 1.6, 'Y').e(21, 11, 1.6, 1.6, 'Y'); g.px(15, 11, 'x').px(21, 11, 'x'); g.l(14, 16, 22, 16, 'x'); g.l(16, 16, 14, 26, 'T', 1);
    for (let k = 0; k < 6; k++) g.px(10 + k * 3, 30 + (k & 1), 'I');
    // the birch switch
    if (at) { g.l(10, 24, 2, 14, 'F', 1); for (let k = 0; k < 5; k++) g.l(2, 14, -2 + k * 2, 2 + (k & 1) * 2, 'w'); } else { g.l(10, 24, 4, 34, 'F', 1); for (let k = 0; k < 5; k++) g.l(4, 34, 0 + k * 2, 46 + (k & 1) * 2, 'w'); }
    g.o('k'); }), { k: '#0a0404', x: '#000000', F: '#5a3a2a', f: '#3a2418', H: '#d8c8a8', Y: '#ffd040', T: '#e02840', I: '#9aa0a8', B: '#a07040', b: '#6a4820', w: '#e8e0c8' });

  // THE SUN DISK: a golden disc with a stern carved face, rays all round, held up on a little stepped body of stone
  R('boss_sundisk', F(58, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, r = at ? 20 : 18;
    g.r(18, 46, 22, 5, 'S'); g.r(14, 51, 30, 5, 'S'); g.r(10, 56, 38, 5, 'S'); g.r(18, 46, 22, 1, 's').r(14, 51, 30, 1, 's').r(10, 56, 38, 1, 's');
    for (let k = 0; k < 16; k++) { const a = k * .3927 + f * .1; g.l(29 + cs(a) * 15, 24 + sn(a) * 15, 29 + cs(a) * (r + (k & 1) * 3), 24 + sn(a) * (r + (k & 1) * 3), k & 1 ? 'Y' : 'O'); }
    g.e(29, 24, 15, 15, 'Y'); g.e(29, 24, 12, 12, 'y'); g.e(29, 24, 15, 15, 'Y'); g.e(29, 24, 12, 12, 'y');
    g.r(21, 19, 6, 2, 'O').r(31, 19, 6, 2, 'O'); g.r(23, 21, 2, 2, at ? 'W' : 'x').r(33, 21, 2, 2, at ? 'W' : 'x'); g.l(29, 22, 29, 28, 'O'); g.r(24, 31, 10, 2, 'O');
    g.o('k'); }), { k: '#0a0602', x: '#2a1008', W: '#ffffff', Y: '#ffe060', y: '#e8a020', O: '#a05010', S: '#c8b088', s: '#e8d8b0' }, { glow: 'YyW', light: ['#ffd060', 70, .55] });

  // THE LOST LETTER: a dead-letter envelope the size of a door, stamped RETURN TO SENDER, flapping on wings of postage stamps
  R('boss_lostletter', F(56, 46, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, w = s ? -4 : 2;
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const x = 28 + sd * (24 + k * 3), y = 14 + w + k * 4; g.r(x - 3, y, 6, 6, ['R', 'B', 'G'][k]); g.r(x - 2, y + 1, 4, 4, 'W'); g.px(x, y + 3, ['R', 'B', 'G'][k]); }
    g.r(8, 12, 40, 26, 'P'); g.r(8, 12, 40, 26, 'p'); g.r(9, 13, 38, 24, 'P');
    const o = at ? -6 : 0; g.p([[8, 12], [48, 12], [28, 26 + o]], 'p'); g.l(8, 12, 28, 26 + o, 'q'); g.l(48, 12, 28, 26 + o, 'q');
    g.e(28, 26 + o, 3, 3, 'R'); g.px(28, 26 + o, 'r');
    g.r(38, 15, 7, 8, 'B'); g.r(39, 16, 5, 6, 'W'); g.e(41, 19, 1.4, 1.4, 'R');
    g.l(12, 30, 26, 30, 'q').l(12, 33, 22, 33, 'q');
    g.e(20, 20, 2, 2, 'W').e(36, 20, 2, 2, 'W'); g.px(19, 20, 'x').px(35, 20, 'x');
    g.o('k'); }), { k: '#0a0806', x: '#000000', W: '#ffffff', P: '#f4ecd8', p: '#d8ccb0', q: '#8a7a60', R: '#c02030', r: '#ff6070', B: '#3060c0', G: '#30a050' }, { fly: 6 });
})();
