'use strict';
// ============================================================ Item icons (16x16), currency icons (12x12), gold, flask.
// Shapes are drawn once and palette-swapped per base tier. Ids: icon_<baseId>, icon_u_<uniqueId>, icon_cur_<currencyId>, icon_gold, icon_flask(_empty).
// Palette letters: k outline · a/b/c material dark→light · m/n trim metal light/dark · w highlight · f/g/h glow dark→light · d lining · x/y grip dark/light.
(function () {
  const R = (id, rows, pal) => LW.Sprites.reg(id, { rows, pal });
  const P = (...p) => Object.assign({}, ...p);
  const ramp = (keys, cols) => { const o = {}; [...keys].forEach((ch, i) => { o[ch] = cols[i]; }); return o; };
  // glows (f dark, g mid = the element accent colour, h light, w hot core)
  const GL = {
    fire: ramp('fghw', ['#b23a1e', '#ff8a40', '#ffd27a', '#fff6d8']), cold: ramp('fghw', ['#3a78b8', '#8fd8f8', '#d0f2ff', '#ffffff']),
    light: ramp('fghw', ['#b08a1c', '#f8ec70', '#fff8b8', '#ffffff']), shadow: ramp('fghw', ['#6a3aa8', '#b88ae8', '#e0c8ff', '#fbf4ff']),
    blood: ramp('fghw', ['#7a1420', '#d83a48', '#ff8a8a', '#ffe0d8']), moth: ramp('fghw', ['#4e8a6a', '#a8e0b0', '#e0ffe0', '#ffffff']),
    dream: ramp('fghw', ['#a83a8a', '#f078c8', '#a8f0e8', '#ffffff']),
  };
  // trim metals (m light, n dark)
  const MT = { iron: ramp('mn', ['#9aa4b8', '#565e78']), tin: ramp('mn', ['#b8c0c0', '#6a7880']), brass: ramp('mn', ['#e0b050', '#96642a']), bone: ramp('mn', ['#e8e0c8', '#a09078']),
    dark: ramp('mn', ['#6e6488', '#3a3452']), gold: ramp('mn', ['#ffd860', '#b88220']), copper: ramp('mn', ['#e08a58', '#8a4a30']), wicker: ramp('mn', ['#b8905a', '#6e4a2c']) };
  const W = { w: '#fff8e8' };

  // ================================================================ WEAPONS
  const STAFF_A = [
    '..........kkk...', '.........kcbbk..', '........kck.kak.', '........kk.gkak.', '...........kbak.', '..........kcbk..', '.........kcbk...', '........kcbk....',
    '.......kcbk.....', '......kcbk......', '.....kcbk.......', '....kcbk........', '...kcbk.........', '..kcbk..........', '.kbak...........', '..kk............'];
  const STAFF_B = [
    '..........kkk...', '.........khhgk..', '........kwhhggk.', '........khhggfk.', '........kkgffkk.', '.......kcbkkk...', '......kcbk......', '.....kcbk.......',
    '....kcbk........', '...kcbk.........', '..kcbk..........', '.kcbk...........', 'kcbk............', 'kbk.............', '.k..............', '................'];
  const STAFF_C = [
    '........k.....k.', '.......kmk...kmk', '.......kmk.g.knk', '.......kmkgwgknk', '.......kmnkgknk.', '........kmnnnk..', '.......kcbkk....', '......kcbk......',
    '.....kcbk.......', '....kcbk........', '...kcbk.........', '..kcbk..........', '.kcbk...........', 'kcbk............', 'kbk.............', '.k..............'];
  const WAND_A = [
    '.............g..', '............gwg.', '...........kcg..', '..........kck...', '.........kck....', '........kck.....', '.......kck......', '......kbk.......',
    '.....kabk.......', '....kabk........', '...kabk.........', '..kabk..........', '..kbk...........', '...k............', '................', '................'];
  const WAND_B = [
    '...........kkk..', '..........kwhgk.', '..........khgfk.', '.........kckkk..', '........kck.....', '.......kck......', '......kck.......', '.....kmk........',
    '....kabk........', '...kabk.........', '..kmnk..........', '.kabk...........', '.kbk............', '..k.............', '................', '................'];
  const WAND_C = [
    '............kk..', '...........kwhk.', '..........kwhgk.', '.........kwhgk..', '........khhgk...', '.......khgfk....', '.......kgfk.....', '......kmnk......',
    '.....kabk.......', '....kabk........', '...kabk.........', '..kabk..........', '..kbk...........', '...k............', '................', '................'];
  const ATH_A = [
    '..............k.', '.............kwk', '............kwck', '...........kwcbk', '..........kwcbk.', '.........kwcbk..', '........kwcbk...', '.....k.kccbk....',
    '....kmkkcbk.....', '.....kmmkk......', '....kyxknk......', '...kyxk.knk.....', '..kyxk...k......', '.kgxk...........', '.kkk............', '................'];
  const ATH_B = [
    '......kkkkk.....', '....kkwwwcck....', '...kwwkkkkcbk...', '...kk.....kcbk..', '...........kcbk.', '...........kcbk.', '..........kcbk..', '.........kmnk...',
    '........kyxk....', '.......kyxk.....', '......kyxk......', '.....kyxk.......', '....kgxk........', '....kkk.........', '................', '................'];
  const ATH_C = [
    '............kkk.', '..........kkwck.', '.........kwwcbk.', '........kwwcbbk.', '.......kwwcbbk..', '.......kwcbbk...', '....kk.kcbbk....', '....kmkkbbk.....',
    '.....kmgnk......', '....kyxknnk.....', '...kyxk..kk.....', '..kyxk..........', '.kgxk...........', '.kkk............', '................', '................'];
  const WOOD = { ash: ['#2a1c1c', '#5a3c2a', '#86603c', '#b88c58'], dark: ['#1c1418', '#40282a', '#643e34', '#8e6044'], grave: ['#141c1c', '#2e423c', '#4a6454', '#7a9478'], pale: ['#30281c', '#7a6644', '#a8906a', '#d8c49a'],
    ember: ['#2a0e10', '#6a1e1c', '#9c3a24', '#d06a38'], void: ['#0c0a16', '#221c38', '#3a3058', '#5e5088'], bone: ['#2c2820', '#8a7e64', '#b8ae90', '#e8e0c4'], ice: ['#142438', '#3a6a98', '#6aa4d0', '#b8e0f8'],
    crystal: ['#201638', '#4e3a80', '#7a60b8', '#b49ae8'], rowan: ['#2a1210', '#6a2c1c', '#96482a', '#c47a44'], dream: ['#28103a', '#6a2a78', '#a04aa0', '#e088c8'] };
  const wood = n => ramp('kabc', WOOD[n]);
  const STAFFS = [[STAFF_A, 'ash', 'iron', 'fire'], [STAFF_A, 'dark', 'iron', 'moth'], [STAFF_B, 'grave', 'iron', 'cold'], [STAFF_B, 'pale', 'brass', 'light'], [STAFF_C, 'ember', 'brass', 'fire'], [STAFF_C, 'void', 'dark', 'shadow']];
  const WANDS = [[WAND_A, 'ash', 'iron', 'fire'], [WAND_A, 'bone', 'iron', 'moth'], [WAND_B, 'rowan', 'brass', 'fire'], [WAND_B, 'ice', 'tin', 'cold'], [WAND_C, 'crystal', 'gold', 'shadow'], [WAND_C, 'dream', 'gold', 'dream']];
  STAFFS.forEach((s, i) => R('icon_staff_' + (i + 1), s[0], P(wood(s[1]), MT[s[2]], GL[s[3]])));
  WANDS.forEach((s, i) => R('icon_wand_' + (i + 1), s[0], P(wood(s[1]), MT[s[2]], GL[s[3]])));
  // athame: blade w/c/b, grip y/x, guard m/n, pommel g
  const BLADE = { flint: ['#1c1e24', '#4e5460', '#7c8490', '#b4bcc4'], iron: ['#161a26', '#56607a', '#8e9ab4', '#d4dcec'], brass: ['#2a1c0c', '#8a5e24', '#c8963c', '#f8dc80'], fang: ['#2a2418', '#9a8c6c', '#cec4a4', '#fbf6e4'],
    obsid: ['#0c0a14', '#2a2440', '#4a4270', '#9a8ed8'], voidb: ['#14061c', '#4a1458', '#8a2a8a', '#f078c8'] };
  const blade = n => ({ k: BLADE[n][0], b: BLADE[n][1], c: BLADE[n][2], w: BLADE[n][3] });
  const GRIP = { leather: { x: '#5a3424', y: '#8e5c3a' }, red: { x: '#6a1c24', y: '#a83a3a' }, black: { x: '#2a2434', y: '#4c4460' } };
  const ATHS = [[ATH_A, 'flint', 'leather', 'iron', 'moth'], [ATH_A, 'iron', 'leather', 'brass', 'fire'], [ATH_B, 'brass', 'red', 'brass', 'blood'], [ATH_B, 'fang', 'leather', 'iron', 'cold'], [ATH_C, 'obsid', 'black', 'dark', 'shadow'], [ATH_C, 'voidb', 'black', 'gold', 'dream']];
  ATHS.forEach((s, i) => R('icon_athame_' + (i + 1), s[0], P(blade(s[1]), GRIP[s[2]], MT[s[3]], { g: GL[s[4]].g })));

  // ================================================================ LANTERNS
  const LAN_F = [
    '.......kk.......', '......k..k......', '......k..k......', '.....kkkkkk.....', '....kmmmnnnk....', '...kkkkkkkkkk...', '....kfghhgfk....', '....kghwhgfk....',
    '....kghwwhgk....', '....kghwwhgk....', '....kfghhgfk....', '....kffggffk....', '...kkkkkkkkkk...', '...kmmmmmnnnk...', '....kkkkkkkk....', '................'];
  const LAN_M = [
    '......kkkk......', '.....kmmnnk.....', '....kkkkkkkk....', '...kfgghhggfk...', '..kfghhwwhhgfk..', '..kghhwwwwhhgk..', '..kghkkwwkkhgk..', '..kghhkkkkhhgk..',
    '..kghhwkkwhhgk..', '..kfghhwwhhgfk..', '...kfgghhggfk...', '....kkkkkkkk....', '.....kmmnnk.....', '......kkkk......', '.......kk.......', '.......kk.......'];
  const LAN_W = [
    '.......kk.......', '......kmnk......', '.....kkmnkk.....', '...kkmmmmnnkk...', '..kmddmddnddnk..', '..kmddmhhnddnk..', '..kmdgmwwngdnk..', '..kmdgmwwngdnk..',
    '..kmddmhhnddnk..', '..kmddmggnddnk..', '..kmddmddnddnk..', '..kkkkkkkkkkkk..', '..kmmmmmmnnnnk..', '...kkkkkkkkkk...', '................', '................'];
  const LK = { k: '#1c1622', d: '#241c34' };
  const LANS = { f: [['tin', 'fire'], ['tin', 'fire'], ['brass', 'fire'], ['copper', 'fire'], ['dark', 'fire'], ['gold', 'light']],
    m: [['tin', 'moth'], ['bone', 'moth'], ['brass', 'moth'], ['iron', 'cold'], ['bone', 'shadow'], ['gold', 'cold']],
    w: [['wicker', 'moth'], ['iron', 'cold'], ['bone', 'moth'], ['dark', 'shadow'], ['iron', 'fire'], ['gold', 'dream']] };
  const LSH = { f: LAN_F, m: LAN_M, w: LAN_W };
  for (const f in LANS) LANS[f].forEach((s, i) => (f === 'f' && !i) || R('icon_lantern_' + f + '_' + (i + 1), LSH[f], P(LK, MT[s[0]], GL[s[1]])));
  // tier 1 flame lantern is a humble tallow lamp: dimmer glass
  R('icon_lantern_f_1', LAN_F, P(LK, MT.wicker, ramp('fghw', ['#8a4a20', '#d08a40', '#f0c070', '#fff0c0'])));

  // ================================================================ ARMOUR
  const HAT_A = [
    '................', '........kkk.....', '.......kcbbk....', '......kccbbak...', '......kcbbbak...', '.....kccbbbak...', '.....kcbbbaak...', '....kmmmmnnnnk..',
    '....kmmmwmnnnk..', '..kkkccbbbbakkk.', '.kccccbbbbbbaaak', '.kbbbbbbbbaaaaak', '..kkkaaaaaaakkk.', '.....kkkkkkk....', '................', '................'];
  const HAT_W = [
    '...........kk...', '.........kkcck..', '........kccbkk..', '.......kccbk....', '.......kcbbk....', '......kccbbk....', '......kcbbak....', '.....kccbbak....',
    '.....kcbbbaak...', '....kgggggggk...', '..kkkcbbbbaakkk.', '.kccccbbbbbaaaak', '.kkbbbbbbbaaakk.', '...kkkkkkkkkk...', '................', '................'];
  const HAT_H = [
    '................', '....kkk.........', '...kcckkk.......', '...kkcccbk......', '.....kccbbk.....', '.....kcbbbak....', '....kccbbbak....', '....kcbbbbaak...',
    '....kaamgmaak...', '.kkkkcbbbbbakkkk', 'kcccccbbbbbbaaak', 'kkbbbbbbbbbaaakk', '..kkkkaaaaakkk..', '......kkkkk.....', '................', '................'];
  const ROBE_A = [
    '................', '....kkkk.kkkk...', '..kkmmck.kbnnkk.', '.kmmmcckkkbbnnnk', '.kmmkccbbbbaknnk', '.kcckccbmbbakaak', '.kcbkccbbbbakbak', '.kcbkcbbmbbakbak',
    '.kkk.kcbbbak.kkk', '.....kcbmbak....', '....kccbbbbak...', '....kcbbbbaak...', '...kccbbbbbaak..', '...kcbbbbbaaak..', '...kkkkkkkkkkk..', '................'];
  const ROBE_W = [
    '................', '....kkk..kkk....', '..kkccckkbbbkk..', '.kccccbkkbbbaak.', '.kcckcbbbbbkaak.', 'kccckcbbbbakaaak', 'kcckkggggggkkaak', 'kcck.kcbbbak.kak',
    '.kk..kcbbbak..kk', '.....kcbbbak....', '....kccbbbaak...', '....kcbbbbaak...', '...kccbbbbaaak..', '..kccbbbbbbaaak.', '..kkkkkkkkkkkkk.', '................'];
  const ROBE_H = [
    '................', '....kkkk.kkkk...', '..kkcccdkdbbbkk.', '.kccccbdkdbbbaak', '.kcckcbddbbakaak', '.kcbkcbbddbakbak', '.kcbkmmmgmmmkbak', '.kcbkcbbdbbakbak',
    '.kkk.kcbdbak.kkk', '.....kcbdbak....', '....kccbdbbak...', '....kcbbdbbak...', '...kccbbdbbaak..', '...kcbbbdbbaak..', '...kkkkkkkkkkk..', '................'];
  const GLV_A = [
    '................', '......kk.kk.kk..', '.....kcbkcbkcbk.', '.....kcbkcbkcbk.', '.kk..kcbkcbkcbk.', 'kcbk.kccccbbbak.', 'kccbkkccbbbbbak.', '.kccbcccbbbbbak.',
    '..kccccbbbbbaak.', '...kcccbbbbaak..', '...kkkkkkkkkkk..', '..kmmmmmmnnnnnk.', '..kmwmmmmnnnwnk.', '.kmmmmmmmnnnnnnk', '.kkkkkkkkkkkkkkk', '................'];
  const GLV_W = [
    '................', '.......kkkkk....', '......kccbbbk...', '.....kcccbbbak..', '.kk..kccbbbbak..', 'kcbk.kccbbbbak..', 'kccbkkccbbbbak..', '.kccbcccbbbbak..',
    '..kccccbbbbaak..', '...kgggggggggk..', '...kccbbbbbak...', '...kccbbbbbak.k.', '...kcbbbbbaakgk.', '...kcbbbbbaak.k.', '...kkkkkkkkkk...', '................'];
  const GLV_H = [
    '................', '......kk.kk.kk..', '.....kstkstkstk.', '.....kcbkcbkcbk.', '.kk..kcbkcbkcbk.', 'kstk.kccccbbbak.', 'kccbkkccbbbbbak.', '.kccbcccbbbbbak.',
    '..kccccbbbbbaak.', '...kcccbbbbaak..', '...kmmmgmmnnnk..', '...kccbbbbbaak..', '..kcccbbbbbaaak.', '..kkkkkkkkkkkkk.', '................', '................'];
  const BOOT_A = [
    '................', '......kkkkkkk...', '......kcccbbak..', '......kccbbbak..', '......kccbbbak..', '......kcbbbbak..', '......kccbbbak..', '.....kcccbbbak..',
    '...kkccccbbbak..', '..kmmkcccbbbbak.', '.kmmmmkccbbbbak.', '.kmnnnnkbbbbaak.', '.kkkkkkkkkkkkkk.', '.knnnnnnnnkknnk.', '.kkkkkkkkk.kkkk.', '................'];
  const BOOT_W = [
    '................', '................', '................', '..........kkkk..', '.kk......kccbak.', 'kcbk.....kcbbak.', 'kbbk....kgggggk.', '.kcbkkkkkccbbak.',
    '.kccccccccbbbak.', '..kcbbbbbbbbaak.', '..kkkkkkkkkkkkk.', '..kaaaaaak.kaak.', '..kkkkkkkk.kkkk.', '................', '................', '................'];
  const BOOT_H = [
    '................', '.....kkkkkkkkk..', '.....kccccbbbak.', '.....kkkkkkkkak.', '......kccbbbak..', '......kcbbbbak..', '......kmmgmnnk..', '.....kcccbbbak..',
    '...kkccccbbbak..', '..kcccccbbbbbak.', '.kccccbbbbbbbak.', '.kcbbbbbbbbbaak.', '.kkkkkkkkkkkkkk.', '.kaaaaaaakkaaak.', '.kkkkkkkkk.kkkk.', '................'];
  const CLOTH = {
    a: [['#221a1c', '#4a3c38', '#6e5a50', '#94806c'], ['#141e1c', '#2e4a3c', '#44705a', '#6a9a78'], ['#14142a', '#2c2e5e', '#40488a', '#6272b8'], ['#2a0e14', '#6a1c28', '#9a2e36', '#cc5248'], ['#0c1c22', '#1c4450', '#2c6a74', '#52989a'], ['#1c1028', '#40245e', '#643a8c', '#9060c0']],
    w: [['#3a3228', '#8a7c64', '#b8a888', '#e0d4b4'], ['#243248', '#5878a0', '#88a8cc', '#c0d8f0'], ['#32284a', '#7a64a8', '#a890d0', '#d8c4f4'], ['#1c3a34', '#4a8a78', '#7cc0a8', '#b8ecd4'], ['#44202e', '#a85a74', '#d88aa0', '#f8c4cc'], ['#4a3a20', '#b89a58', '#ead8a0', '#fffae0']],
    h: [['#2a1a14', '#5e3c28', '#8a5c3a', '#b8875a'], ['#2a1410', '#6a2e1c', '#9a4a28', '#c8703c'], ['#1c1e10', '#444a24', '#6a7038', '#96985a'], ['#161a22', '#343e50', '#506078', '#7a8ea8'], ['#240c18', '#541a34', '#7e2c4c', '#aa4c6a'], ['#0e0c12', '#2a2630', '#443e4c', '#6a6274']] };
  const TRIM = { a: ['tin', 'iron', 'iron', 'brass', 'dark', 'gold'], w: ['bone', 'tin', 'gold', 'tin', 'gold', 'gold'], h: ['iron', 'brass', 'iron', 'tin', 'brass', 'gold'] };
  const ACC = { a: ['#c8b890', '#c8b890', '#f8ec70', '#ffd27a', '#8fd8f8', '#ffd860'], w: ['#a86a4a', '#3a78b8', '#ffd860', '#f8ffe8', '#d83a48', '#8fd8f8'], h: ['#e0b050', '#f8ec70', '#b88ae8', '#ff8a40', '#ffd860', '#d83a48'] };
  const SKIN = { s: '#f0c8a0', t: '#c08a68', d: '#1a1420' };
  // mouse cursor: a pointing hand drawn with the same palette letters as the glove icons (k outline, c/b/a light->dark,
  // m/n cuff, x = cuff accent). LW.Game.cursor recolours it with the equipped glove's own palette; hotspot = fingertip.
  // the normal (not-over-anything-clickable) cursor: a plain arrow in the glove's colours, stem in its cuff colour; hotspot = the tip
  LW.HAND_ARROW = [
    'k...........', 'kk..........', 'kck.........', 'kcbk........', 'kcbbk.......', 'kcbbbk......', 'kcbbbbk.....', 'kcbbbbbk....', 'kcbbbbbbk...', 'kcbbbbbbbk..',
    'kcbbbbbbbbk.', 'kcbbbbbkkkkk', 'kcbkmmak....', 'kck.kmmak...', 'kk..kmmak...', 'k....kmmak..', '.....kmnak..', '......kkk...'];
  LW.HAND_POINTER = [
    '....kkk.......', '...kccbk......', '...kcbak......', '...kcbak......', '...kcbak......', '...kcbakkkkkk.', '...kcbakcbkcbk', '.kkkcbakcbkcbk',
    'kccbcbabbabbak', 'kcbbcbbbbbbbak', '.kcbbbbbbbbbak', '.kcbbbbbbbbbak', '..kcbbbbbbbak.', '..kcbbbbbbaak.', '...kmmxmmmnk..', '...kmmmmmmnk..', '...kkkkkkkkk..'];
  const ARM = { hat: { a: HAT_A, w: HAT_W, h: HAT_H }, robe: { a: ROBE_A, w: ROBE_W, h: ROBE_H }, gloves: { a: GLV_A, w: GLV_W, h: GLV_H }, boots: { a: BOOT_A, w: BOOT_W, h: BOOT_H } };
  const armPal = (f, i) => P(ramp('kabc', CLOTH[f][i]), MT[TRIM[f][i]], W, SKIN, { g: ACC[f][i] });
  for (const s in ARM) for (const f in ARM[s]) for (let i = 0; i < 6; i++) R('icon_' + s + '_' + f + '_' + (i + 1), ARM[s][f], armPal(f, i));

  // ================================================================ JEWELLERY
  const RING_LOW = ['..kcck....kbak..', '..kcbk....kbak..', '..kcbk....kbak..', '...kbbkkkkbak...', '....kkbbaakk....', '......kkkk......', '................', '................', '................'];
  const RING_BAND = [
    '................', '................', '................', '.....kkkkkk.....', '...kkwccccbkk...', '..kwcckkkkbbak..', '.kwck......kbak.', '.kcck......kbak.',
    '.kcbk......kbak.', '..kbbbkkkkbaak..', '...kkbbbbaakk...', '.....kkkkkk.....', '................', '................', '................', '................'];
  const RING_GEM = ['................', '......kkkk......', '.....kwhhgk.....', '.....khhggk.....', '.....khggfk.....', '....kkkgfkkk....', '...kcckkkkbbk...'].concat(RING_LOW);
  const RING_MOTH = ['................', '..kk........kk..', '.kwhk......khgk.', '.khhgk....khggk.', '..khggkkkkhggk..', '...kkgkwhkgkk...', '...kcckkkkbbk...'].concat(RING_LOW);
  const RING_SIG = ['................', '....kkkkkkkk....', '...kmmmmmnnnk...', '...kmmmgmnnnk...', '...kmmgwgnnnk...', '...kkmmgmnnkk...', '...kcckkkkbbk...'].concat(RING_LOW);
  const BAND = { iron: ['#1a1c28', '#4e566e', '#808aa4', '#b8c2d8'], gold: ['#2a1c0c', '#96642a', '#d8a440', '#ffe488'], silver: ['#20242e', '#6a7488', '#a4aec0', '#e4ecf8'], copper: ['#2a1410', '#8a4a30', '#c87a4c', '#f4b080'], dark: ['#120e1c', '#3a3452', '#5e5680', '#9088b8'] };
  const band = n => ramp('kabc', BAND[n]);
  R('icon_ring_iron', RING_BAND, P(band('iron'), W));
  R('icon_ring_gilt', RING_BAND, P(band('gold'), W));
  R('icon_ring_ember', RING_GEM, P(band('copper'), GL.fire));
  R('icon_ring_frost', RING_GEM, P(band('silver'), GL.cold));
  R('icon_ring_storm', RING_GEM, P(band('gold'), GL.light));
  R('icon_ring_dusk', RING_GEM, P(band('dark'), GL.shadow));
  R('icon_ring_blood', RING_GEM, P(band('iron'), GL.blood));
  R('icon_ring_moth', RING_MOTH, P(band('silver'), GL.moth));
  R('icon_ring_prism', RING_MOTH, P(band('gold'), GL.dream));
  R('icon_ring_signet', RING_SIG, P(band('gold'), MT.dark, GL.fire));
  const CORD = ['.kk..........kk.', '.kck........kak.', '..kck......kak..', '...kck....kak...', '....kck..kak....', '.....kckkak.....'];
  const AMU_TOOTH = CORD.concat(['......kmnk......', '.....kmmnnk.....', '.....kwccbk.....', '.....kwcbbk.....', '.....kccbbk.....', '......kcbbk.....', '......kcbk......', '.......kbk......', '.......kk.......', '................']);
  const AMU_LOCK = CORD.concat(['.....kkmnkk.....', '....kmmmmnnk....', '...kmmwhhgnnk...', '...kmmhhggnnk...', '...kmnhggfnnk...', '...kmnnnnnnnk...', '....knnnnnnk....', '.....kkkkkk.....', '................', '................']);
  const AMU_EYE = CORD.concat(['......kkkk......', '....kkmmnnkk....', '...kmwwwwwwnk...', '..kmwwghhgwwnk..', '..kmwwgkkgwwnk..', '...kmwwggwwnk...', '....kkmnnnkk....', '......kkkk......', '................', '................']);
  const AMU_MOTH = CORD.concat(['..kk..kmnk..kk..', '.kwhk.kmnk.khgk.', '.khhgkkwhkkhggk.', '.khgggkhgkgggfk.', '..kgggkhgkggfk..', '...kgfkggkgfk...', '....kk.kk.kk....', '................', '................', '................']);
  const cord = (a, c) => ({ k: '#1c1620', c, a });
  R('icon_amulet_tooth', AMU_TOOTH, P(cord('#6e4a2c', '#b8905a'), MT.iron, { w: '#fffbe8', c: '#e8dcc0', b: '#b0a080', a: '#6e4a2c' }));
  R('icon_amulet_locket', AMU_LOCK, P(cord('#565e78', '#9aa4b8'), MT.tin, GL.moth));
  R('icon_amulet_cage', AMU_LOCK, P(cord('#3a3452', '#6e6488'), MT.dark, GL.cold));
  R('icon_amulet_ember', AMU_LOCK, P(cord('#96642a', '#e0b050'), MT.brass, GL.fire));
  R('icon_amulet_star', AMU_LOCK, P(cord('#b88220', '#ffd860'), MT.gold, GL.dream));
  R('icon_amulet_eye', AMU_EYE, P(cord('#96642a', '#e0b050'), MT.brass, { w: '#fff8e8', g: '#3a8a78', h: '#7cd8b8' }));
  R('icon_amulet_moth', AMU_MOTH, P(cord('#6e4a2c', '#b8905a'), MT.bone, GL.moth));
  R('icon_amulet_thorn', AMU_TOOTH, P(cord('#2e4a3c', '#44705a'), MT.dark, { w: '#c8e0a0', c: '#7a9a5a', b: '#4a6a3c', a: '#2e4a3c' }));

  // ================================================================ UNIQUES
  const diag = (x0, n) => { const o = []; for (let i = 0; i < n; i++) { const x = x0 - i; o.push('.'.repeat(x) + 'kcbk' + '.'.repeat(12 - x)); } return o; };
  const U_SPLIT = ['........kgk..kgk', '........khk..khk', '........kck.kck.', '........kcbkcbk.', '.........kccbk..', '........kcbk....'].concat(diag(7, 8), ['kbk.............', '.k..............']);
  const U_ECLIPSE = ['.........kkkk...', '........kghhgk..', '.......kgkkkkgk.', '.......khkddkhk.', '.......khkddkgk.', '.......kgkkkkfk.', '........kggffk..', '.......kcbkkk...'].concat(diag(6, 7), ['.kk.............']);
  const U_HIVE = [
    '.......kk.......', '......k..k......', '......kkkk......', '.....kcccbk.....', '....kaaaaaak....', '....kccccbbk....', '...kaaaaaaaak...', '...kcccwwbbbk...',
    '..kaaaakhhkaaak.', '..kccckwwkbbbk..', '..kaaaaaaaaaak..', '..kcccccbbbbbk..', '...kkkkkkkkkk...', '...kaaaaaaaak...', '....kkkkkkkk....', '................'];
  const U_CANDLE = ['.......k........', '......kgk.......', '......kghk......', '.....kghwgk.....', '.....kghwgk.....', '....kkkggkkk....', '...kcckkkkbbk...'].concat(RING_LOW);
  const U_HEART = ['................', '.....kk.kk......', '....kwgkggk.....', '....kgggggk.....', '.....kgggk......', '....kkkgkkkk....', '...kcckkkkbbk...'].concat(RING_LOW);
  const U_KETTLE = [
    '................', '................', '......kkkk......', '.....k....k.....', '.....kkkkkk.....', '....kmmmnnnk....', '...kmwmmmnnnk...', '..kmwmmmmnnnnk.k',
    '..kmmmmmmnnnnkkk', '..kmmmmmnnnnnnk.', '..kmmkkmmnkknnk.', '..kmmkkmnnkknnk.', '..kmmmmnnnnnnnk.', '..kkkkkkkkkkkkk.', '................', '................'];
  const U_BELL = [
    '......kkkk......', '.....k....k.....', '......kkkk......', '.....kmmnnk.....', '....kmwmmnnk....', '....kmwmmnnk....', '...kmwmmmnnnk...', '...kmmmmmnnnk...',
    '...kmmmmnnnnk...', '..kmmmmmnnnnnk..', '.kmmmmmmnnnnnnk.', '.kkkkkkkkkkkkkk.', '......kghk......', '......kggk......', '.......kk.......', '................'];
  const u = (id, rows, pal) => R('icon_u_' + id, rows, pal);
  u('firstspark', WAND_A, P(wood('pale'), MT.gold, GL.light, { g: '#ff8a40' }));
  u('mothcowl', HAT_W, P(ramp('kabc', ['#1c241c', '#4a5c48', '#7a8c6c', '#b4c4a0']), MT.bone, W, { g: '#e0ffe0' }));
  u('gravewax', RING_BAND, P(ramp('kabc', ['#1c2a22', '#5a7a5e', '#94b48c', '#d4ecc0']), W));
  u('scorchedheels', BOOT_H, P(ramp('kabc', ['#140c0c', '#ff8a40', '#3a2a2a', '#5e4844']), { m: '#ffd27a', n: '#b23a1e', g: '#fff6d8' }));
  u('splitbough', U_SPLIT, P(wood('pale'), GL.light));
  u('candlesgrudge', U_CANDLE, P(band('gold'), GL.fire));
  u('rimeglass', RING_GEM, P(ramp('kabc', ['#142438', '#3a6a98', '#8fd8f8', '#e8faff']), GL.cold));
  u('redledger', ROBE_H, P(ramp('kabc', ['#2a060c', '#7a1420', '#b42430', '#e85a50']), MT.gold, W, { d: '#1a0408', g: '#fff6d8' }));
  u('zealotsgrasp', GLV_W, P(ramp('kabc', ['#2a060c', '#7a1420', '#b42430', '#e85a50']), W, { g: '#ffd860' }));
  u('mirrorlake', AMU_EYE, P(cord('#6a7488', '#e4ecf8'), MT.tin, { w: '#ffffff', g: '#3a78b8', h: '#8fd8f8' }));
  u('stormdebt', RING_SIG, P(band('silver'), MT.dark, GL.light));
  u('hivelamp', U_HIVE, P(ramp('kabc', ['#2a1808', '#8a5a1c', '#d0902c', '#f8c850']), { h: '#e0ffe0', w: '#ffffff' }));
  u('kettle', U_KETTLE, P({ k: '#1a1410' }, MT.copper, W));
  u('stillwater', ROBE_W, P(ramp('kabc', ['#0c1a2a', '#1c4a6a', '#2e7a9a', '#6ac0d0']), W, { g: '#e8faff' }));
  u('pyreheart', AMU_LOCK, P(cord('#3a2a2a', '#6e5a50'), { m: '#5e4844', n: '#2e2222' }, GL.fire));
  u('stormneedle', ATH_A, P(blade('iron'), GRIP.black, MT.gold, { g: '#f8ec70', w: '#fff8b8', c: '#f8ec70' }));
  u('echobell', U_BELL, P({ k: '#2a1c0c' }, MT.gold, W, GL.shadow));
  u('magmatread', BOOT_A, P(ramp('kabc', ['#140c0c', '#2e2222', '#4a3a38', '#6e5a54']), { m: '#ffd27a', n: '#ff8a40' }));
  u('fleshloom', ROBE_A, P(ramp('kabc', ['#2a0c18', '#8a3a4e', '#c86a78', '#f0a0a0']), { m: '#e8e0c8', n: '#a09078' }));
  u('ironchoir', GLV_A, P(ramp('kabc', ['#0e1216', '#2e3840', '#4c5a64', '#7a8a94']), { m: '#6a7880', n: '#3a444c', w: '#70ffb0' }));
  u('gazingeye', AMU_EYE, P(cord('#40245e', '#9060c0'), MT.dark, { w: '#ffe8e0', g: '#d83a48', h: '#ff8a40' }));
  u('dreamshard', WAND_C, P(wood('dream'), MT.gold, GL.dream, { g: '#a8f0e8', f: '#48b0b8', h: '#e0fffa' }));
  u('eclipse', U_ECLIPSE, P(wood('void'), GL.blood, { d: '#08040c' }));
  u('crimsoncoronet', HAT_H, P(ramp('kabc', ['#2a060c', '#7a1420', '#b42430', '#e85a50']), MT.gold, W, { g: '#fff6d8' }));
  u('heartdrinker', U_HEART, P(band('dark'), GL.blood));

  // ================================================================ CURRENCY (12x12) — a lanternwitch's reagents
  const CK = { k: '#1c1622' };
  R('icon_cur_transmute', ['...kk..kk...', '..kcbkkbak..', '...kcbbak...', '...kggggk...', '..kccbbbak..', '.kccwcbbbak.', '.kcwwwbbbak.', '.kccwcbbbak.', '.kccbbbbaak.', '.kcbbbbaaak.', '..kbbaaaak..', '...kkkkkk...'],
    P(CK, ramp('abc', ['#5e5080', '#8a7ab0', '#b8a8dc']), { w: '#f4ecff', g: '#e0b050' }));
  R('icon_cur_augment', ['.....kk.....', '.....kck....', '....kcck....', '....kcbk....', '...kccbbk...', '...kcwbbk...', '..kcwcbbak..', '..kcwbbbak..', '..kccbbbak..', '..kcbbbaak..', '...kbbaak...', '....kkkk....'],
    P({ k: '#2a1c0c' }, ramp('abc', ['#b87a2c', '#e8b050', '#f8dc90']), { w: '#fffbe8' }));
  R('icon_cur_alchemy', ['.....kk.....', '....khwk....', '....kghk....', '..kkkkkkkk..', '..kwccccbk..', '..kccccbbk..', '..kmmmmnnk..', '..kmwmmnnk..', '..kmmmmnnk..', '..kccccbbk..', '..kccbbbbk..', '..kkkkkkkk..'],
    P({ k: '#2a1c0c' }, ramp('bc', ['#c8b890', '#f0e8cc']), MT.gold, { w: '#fffbe8', g: '#ff8a40', h: '#ffd27a' }));
  R('icon_cur_regal', ['.........kk.', '........khwk', '........kghk', '.......kckk.', '......kbck..', '.....kcbck..', '....kbcbk...', '...kcbck....', '..kbcbk.....', '.kcbck......', 'kbcbk.......', 'kkkk........'],
    P({ k: '#221a2a' }, ramp('bc', ['#a890d0', '#f0e8ff']), { w: '#fff6d8', g: '#ff8a40', h: '#ffd27a' }));
  R('icon_cur_chaos', ['...kkk.kk...', '..kbbakbak..', '.kbbgaabgak.', '.kbghbaghak.', 'kbbahgbhaaak', 'kbaaaghgaaak', 'kbbaghahgaak', '.kaghaaahak.', '.kagaaaagak.', '..kkaaaakk..', '....kkkk....', '............'],
    P({ k: '#120c10' }, ramp('ab', ['#2e2228', '#54444a']), { g: '#d8401e', h: '#ffa040' }));
  R('icon_cur_exalt', ['.....kk.....', '....kwhk....', '....kwhk....', '...kwwhgk...', 'kkkwwwhggkkk', 'kwwwwwhhgggk', 'khhhhhhgggfk', 'kkkhhggggkkk', '...khggfk...', '....kgfk....', '....kgfk....', '.....kk.....'],
    P({ k: '#2a1c0c' }, { w: '#fffbe8', h: '#ffe888', g: '#f0b040', f: '#b87a2c' }));
  R('icon_cur_annul', ['..........kk', '.........kmk', '........kmk.', '.......kmk..', '...kk.kmk...', '..kmnkmk....', '.kmmnnk.....', '.kmmnnk.....', 'kmmmnnnk....', 'kmwmnnnk....', 'kmmmnnnk....', 'kkkkkkkk....'],
    P({ k: '#2a1c0c' }, MT.brass, W));
  R('icon_cur_scour', ['............', '......kk....', '.....kcck...', '......kck...', '.....kkk....', '....kccbk...', '...kccbbbk..', '..kcwcbbak..', '.kccbbbbaak.', '.kcbbcbbaak.', 'kcbbbbbaaaak', 'kkkkkkkkkkkk'],
    P({ k: '#1a1a20' }, ramp('abc', ['#4a4a56', '#7a7a86', '#aaaab4']), { w: '#e0e0e8' }));
  R('icon_cur_divine', ['...kkkkk....', '..kmmmmnk...', '.kmdddgdnk..', '.kmddghdnk..', '.kmdghwgnk..', '.kmdghhgnk..', '.kmddggdnk..', '..knnnnnk...', '...kkmkk....', '....kmk.....', '....kmk.....', '....kkk.....'],
    P({ k: '#1c1622', d: '#1c2a4a' }, MT.gold, GL.cold));
  R('icon_cur_kindle', ['.......kk...', '......kwhk..', '.....kwhgk..', '.....kwhgk..', '....kwhhgk..', '....kwhggk..', '...kwhhgfk..', '...khhggfk..', '...khggffk..', '....kggfk...', '....kgfk....', '.....kk.....'],
    P({ k: '#2a0e10' }, GL.fire));

  // ================================================================ GOLD + FLASK
  R('icon_gold', ['...kkkkkk...', '..kwhhhhgk..', '.kwhhhhhhgk.', 'kwhhhgghhhgk', 'khhhgffghhgk', 'khhhgffghggk', 'khhhgffghggk', 'khhhhgghgggk', 'khhhhhhggggk', '.kghhgggggk.', '..kggggggk..', '...kkkkkk...'],
    { k: '#2a1c0c', w: '#fffbe8', h: '#ffe070', g: '#e0a030', f: '#a86a1c' });
  const FLASK = ['....kkkk....', '....kcck....', '...kkkkkk...', '....kwek....', '....kwek....', '...kweeek...', '..kwerrrrk..', '.kwsrrrrrrk.', '.kssrrrrrtk.', '.ksrrrrrttk.', '.krrrrrtttk.', '..krrttttk..', '...kkkkkk...'];
  R('icon_flask', FLASK, { k: '#1c1622', c: '#b8875a', w: '#f0f8ff', e: '#7a94a8', s: '#ff9a90', r: '#d83a48', t: '#8a1c2c' });
  R('icon_flask_empty', FLASK, { k: '#1c1622', c: '#b8875a', w: '#c8d8e4', e: '#5a7084', s: '#5a7084', r: '#3c4c60', t: '#2c3848' });
})();
