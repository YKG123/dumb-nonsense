// Lanternwitch — MAP FOES batch 1: native monsters + rulers for 10 map-only areas. Ids + numbers only.
// Text (names, titles, phase lines): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes1.js.  Wired in js/data/maps.js AREA_DEFS
// (`extra` = the area's monster table, `bosses` = its ruler).  New boss moves (anchor, bubbles): js/boss_moves_maps.js.
// quiet: true = the ruler never shouts lines (user: they'd repeat every run). Map rulers are normalised (js/maps.js onSpawn): boss hp/dmg here are 1, the map sets the real numbers.
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {};
  const E = LW.ENEMIES, B = LW.BOSSES;
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });
  // common shapes (act 8: endgame)
  const swarm = (o) => Object.assign({ act: 8, ai: 'swarm', hp: .4, dmg: 1.05, sp: 3.3, r: .26, elem: 'phys', atk: { range: .55, cd: .7 }, xp: .45, loot: .4, aggro: 10 }, o);
  const melee = (o) => Object.assign({ act: 8, ai: 'melee', hp: 2.2, dmg: 1.1, sp: 1.2, r: .5, heavy: true, elem: 'phys', atk: { range: .9, cd: 1.3, windup: .4 }, xp: 1.7, loot: 1.5, aggro: 8.5 }, o);
  const ranged = (o) => Object.assign({ act: 8, ai: 'ranged', hp: .8, dmg: 1, sp: 2.1, r: .28, elem: 'phys', xp: .9, loot: .8, aggro: 9.5 }, o);
  const caster = (o) => Object.assign({ act: 8, ai: 'caster', hp: .8, dmg: 1.1, sp: 1.6, r: .3, elem: 'cold', atk: { range: 8.5, cd: 3, delay: 1, r: 1.5, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5 }, o);
  const lobber = (o) => Object.assign({ act: 8, ai: 'lobber', hp: .95, dmg: 1, sp: 1.5, r: .32, elem: 'phys', atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.2, aggro: 9 }, o);
  const charger = (o) => Object.assign({ act: 8, ai: 'charger', hp: 1.1, dmg: 1.1, sp: 2.4, r: .4, elem: 'phys', atk: { range: 7.5, cd: 3.2, windup: .6, speed: 12, mult: 1.6 }, xp: 1.4, loot: 1.3, aggro: 9.5 }, o);
  const leaper = (o) => Object.assign({ act: 8, ai: 'leaper', hp: 1.05, dmg: 1.2, sp: 2.3, r: .34, elem: 'phys', atk: { range: 5.5, cd: 2.8, r: 1.2, mult: 1.35, air: .55 }, xp: 1.3, loot: 1.2, aggro: 9.5 }, o);
  const phaser = (o) => Object.assign({ act: 8, ai: 'phaser', hp: .9, dmg: 1.15, sp: 2.1, r: .32, elem: 'shadow', atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5 }, o);
  const turret = (o) => Object.assign({ act: 8, ai: 'turret', hp: 1.4, dmg: .9, sp: 0, r: .38, elem: 'phys', xp: 1.4, loot: 1.5, aggro: 9.5 }, o);
  const exploder = (o) => Object.assign({ act: 8, ai: 'exploder', hp: .6, dmg: 1, sp: 3, r: .26, elem: 'fire', atk: { fuse: .6, r: 1.8, mult: 2 }, xp: .6, loot: .5, aggro: 10 }, o);
  const shot = (c, n, spread, mult, size, kind, speed) => ({ range: 7, keep: 4.5, cd: 2.2, speed: speed || 7, count: n, spread, mult, gfx: GFX(c, size || 2, kind || 'bolt') });

  // ================================================================ BLUFF
  const GOLD = ['#fff0a0', '#e8c050', '#a87a20'], SAND = ['#f4e2bc', '#c8a878', '#8a6a48'], WIND = ['#ffffff', '#c8e8ff', '#80b0e0'];
  E.af_hare = swarm({ spr: 'af_hare', sp: 3.6, blood: GOLD });
  E.af_kite = ranged({ spr: 'af_kite', elem: 'cold', fly: 8, atk: shot(WIND, 3, .35, .65, 2, 'shard'), light: ['#c8e8ff', 14, .25], blood: ['#ffd0c0', '#e86040', '#902818'] });
  E.af_tortoise = melee({ spr: 'af_tortoise', hp: 2.8, sp: .9, r: .55, res: { fire: 20, cold: 20 }, blood: SAND });
  E.af_reaper = charger({ spr: 'af_reaper', blood: GOLD });
  B.af_bluffram = { act: 8, boss: true, quiet: true, idle: 'breathe', spr: 'boss_bluffram', hp: 1, dmg: 1, sp: 2.4, r: .85, elem: 'phys', res: { fire: 20, cold: 25 }, blood: GOLD,
    phases: [
      { at: 1, sp: 2.4, moves: [
        { use: 'charge', w: 3, cd: 2.6, len: 11, windup: .8, mult: 2 },
        { use: 'fissure', w: 2, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'phys', col: 'gold' },
        { use: 'gust', w: 1, cd: 4, dur: 1.8, str: 2.2 } ] },
      { at: .6, sp: 2.7, moves: [
        { use: 'pounce', w: 3, cd: 3, n: 3, r: 1.8, mult: 1.6 },
        { use: 'rain', w: 2, cd: 3, n: 9, r: 1.2, delay: 1, spreadR: 4, dur: 1.6, mult: 1.5, elem: 'phys', track: true },
        { use: 'summon', w: 1, cd: 2.5, id: 'af_hare', n: 4, max: 8 },
        { use: 'charge', w: 2, cd: 2.4, len: 12, windup: .7, mult: 2 } ] },
      { at: .3, sp: 3, moves: [
        { use: 'meteor', w: 3, cd: 3, n: 3, gap: .5, r: 2.2, mult: 2.4, elem: 'phys', col: 'gold' },
        { use: 'charge', w: 3, cd: 2, len: 13, windup: .55, mult: 2.1 },
        { use: 'fissure', w: 2, cd: 2.6, lines: 5, fan: .4, len: 10, mult: 1.6, elem: 'phys', col: 'gold' },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  // ================================================================ BAMBOO FOREST
  const LEAF = ['#d0f490', '#80b848', '#3c6a20'], FUR = ['#f4f4ec', '#c0c0b8', '#2a2a30'], GLOW = ['#fff8a0', '#f0c040', '#a07010'];
  E.bf_shoot = leaper({ spr: 'bf_shoot', hp: .9, r: .3, blood: LEAF });
  E.bf_brawler = melee({ spr: 'bf_brawler', hp: 2.4, dmg: 1.15, sp: 1.4, blood: FUR });
  E.bf_frog = ranged({ spr: 'bf_frog', elem: 'shadow', atk: shot(['#e0ffe0', '#80b848', '#3c6a20'], 1, 0, 1, 2, 'bolt', 9), blood: ['#90e8a8', '#38a868', '#1a5a38'] });
  E.bf_lantern = caster({ spr: 'bf_lantern', elem: 'light', fly: 7, hp: .65, res: { light: 40 }, light: ['#fff0a0', 22, .4], blood: GLOW });
  B.bf_hollowculm = { act: 8, boss: true, quiet: true, idle: 'sway', spr: 'boss_hollowculm', hp: 1, dmg: 1, sp: 1.9, r: .8, elem: 'cold', res: { cold: 30, light: 15, fire: -15 }, blood: LEAF,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'volley', w: 3, cd: 2, n: 5, spread: .45, speed: 8, mult: .75, elem: 'phys', bursts: 2 },
        { use: 'fissure', w: 2, cd: 3, lines: 2, fan: .5, len: 9, mult: 1.6, elem: 'phys', col: 'green' },
        { use: 'wall', w: 1, cd: 3.4, gapW: 2.6, speed: 4, mult: 1.5, elem: 'cold', dir: 'aim' } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'spiral', w: 3, cd: 3, arms: 3, rate: 7, speed: 4.4, dur: 2.6, mult: .6, elem: 'cold' },
        { use: 'summon', w: 2, cd: 2.5, id: 'bf_shoot', n: 3, max: 6 },
        { use: 'flurry', w: 2, cd: 3, n: 3, speed: 14, len: 5.5, mult: 1.4 } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'beam', w: 3, cd: 3.4, beams: 4, len: 9, dur: 3, rotSpeed: .8, windup: 1, mult: 1.5, elem: 'cold' },
        { use: 'ring', w: 2, cd: 2.4, n: 20, speed: 4.2, mult: .7, rings: 3, gap: .45, twist: .2, elem: 'cold' },
        { use: 'fissure', w: 2, cd: 2.6, lines: 4, fan: .45, len: 10, mult: 1.6, elem: 'phys', col: 'green' },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  // ================================================================ BELLTOWER
  const IRON = ['#9aa0aa', '#5a5e68', '#2e3038'], BELL = ['#fff0a0', '#f0c040', '#6a420c'], VINE = ['#82c44a', '#3e8a2a', '#1e5418'];
  E.bt_clapper = swarm({ spr: 'bt_clapper', hp: .45, blood: IRON });
  E.bt_ringer = caster({ spr: 'bt_ringer', elem: 'cold', res: { cold: 30 }, blood: ['#6a5a78', '#4a3a58', '#2a2034'] });
  E.bt_handbells = ranged({ spr: 'bt_handbells', elem: 'light', fly: 7, res: { light: 30 }, atk: shot(['#fff8d0', '#f0c040', '#b07a1a'], 2, .25, .75, 3, 'orb', 6.5), blood: BELL });
  E.bt_vineknot = lobber({ spr: 'bt_vineknot', elem: 'shadow', res: { shadow: 25, fire: -20 }, blood: VINE });
  B.bt_carillon = { act: 8, boss: true, quiet: true, idle: 'heave', spr: 'boss_carillon', hp: 1, dmg: 1, sp: 2, r: .8, elem: 'cold', res: { cold: 30, light: 20 }, blood: BELL,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'toll', w: 3, cd: 3, n: 1, mult: 1.6, elem: 'cold' },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 2, delay: .9, mult: 2, elem: 'phys', shock: 1 },
        { use: 'ring', w: 2, cd: 2.6, n: 16, speed: 4, mult: .7, rings: 2, gap: .5, elem: 'light' } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'nova', w: 3, cd: 2.8, n: 2, speed: 4.5, width: .8, mult: 1.5, gaps: 3, elem: 'cold' },
        { use: 'summon', w: 2, cd: 2.5, id: 'bt_clapper', n: 4, max: 8 },
        { use: 'charge', w: 2, cd: 3, len: 9, windup: .8, mult: 1.9 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'toll', w: 3, cd: 2.6, n: 2, mult: 1.6, elem: 'cold' },
        { use: 'beam', w: 2, cd: 3.4, beams: 3, len: 9, dur: 2.8, rotSpeed: .9, windup: 1, mult: 1.5, elem: 'light' },
        { use: 'slam', w: 2, cd: 2.2, at: 'player', r: 2.4, delay: .8, mult: 2.2, elem: 'phys', shock: 2 },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  // ================================================================ GARDEN (bloomvine)
  const PINK = ['#ffb0d0', '#e85098', '#9a1a58'], SAP = ['#a8e870', '#4c9a38', '#1e5a24'], POLLEN = ['#fff070', '#e0b020', '#8a6a10'];
  E.bv_snapper = turret({ spr: 'bv_snapper', elem: 'shadow', res: { shadow: 30, fire: -25 }, atk: { cd: 2.3, pattern: 'aim', count: 3, speed: 7.5, mult: .8, gfx: GFX(SAP, 2, 'shard') }, blood: PINK });
  E.bv_crawler = swarm({ spr: 'bv_crawler', elem: 'shadow', blood: SAP });
  E.bv_moth = phaser({ spr: 'bv_moth', elem: 'shadow', fly: 7, light: ['#fff070', 14, .3], blood: POLLEN });
  E.bv_thornback = melee({ spr: 'bv_thornback', hp: 2.6, res: { fire: -20, cold: 20 }, blood: ['#c05080', '#7a2044', '#3a0820'] });
  B.bv_queenlily = { act: 8, boss: true, quiet: true, idle: 'sway', spr: 'boss_queenlily', hp: 1, dmg: 1, sp: 0, r: .9, elem: 'shadow', res: { shadow: 35, cold: 20, fire: -20 }, blood: PINK,
    phases: [
      { at: 1, sp: 0, moves: [
        { use: 'spew', w: 3, cd: 3, windup: .85, dur: 1.5, cone: .55, len: 7, mult: 1.2, elem: 'shadow', col: 'gold' },
        { use: 'web', w: 2, cd: 3.2, n: 3, r: 1.6, dur: 5 },
        { use: 'summon', w: 2, cd: 3, id: 'bv_snapper', n: 2, max: 4 },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .7, speed: 6.5, mult: .7, elem: 'shadow' } ] },
      { at: .6, sp: 0, moves: [
        { use: 'pools', w: 3, cd: 3, n: 4, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'shadow' },
        { use: 'spiral', w: 3, cd: 3, arms: 5, rate: 6, speed: 4, dur: 2.8, mult: .55, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'bv_crawler', n: 5, max: 10 },
        { use: 'spew', w: 2, cd: 3, windup: .7, dur: 1.6, cone: .6, len: 8, mult: 1.2, elem: 'shadow', col: 'gold' } ] },
      { at: .3, sp: 0, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 6, len: 9, dur: 3, rotSpeed: .7, windup: 1.1, mult: 1.4, elem: 'shadow' },
        { use: 'bloat', w: 2, cd: 3.4, windup: 1.2, r: 3, mult: 2, elem: 'shadow' },
        { use: 'ring', w: 2, cd: 2.2, n: 24, speed: 4, mult: .65, rings: 3, gap: .5, twist: .25, elem: 'shadow' },
        { use: 'enrage', w: 0, once: true, cdMult: .85 } ] } ] };

  // ================================================================ BRASSWORKS
  const BRASS = ['#ffe090', '#d8a040', '#8a5a18'], VERD = ['#90e8c8', '#3aa088', '#1a5a50'], STEAM = ['#ffffff', '#f0f4f8', '#b8c4cc'];
  E.br_gearling = swarm({ spr: 'br_gearling', hp: .45, res: { light: -20, fire: 15 }, blood: BRASS });
  E.br_diver = melee({ spr: 'br_diver', hp: 2.6, res: { cold: 30, light: -25 }, light: ['#ff6040', 12, .25], blood: VERD });
  E.br_rivet = turret({ spr: 'br_rivet', res: { light: -20 }, atk: { cd: 2.2, pattern: 'aim', count: 3, speed: 8, mult: .8, gfx: GFX(['#fff8e0', '#a8acb4', '#5a5e68'], 2, 'bolt') }, blood: BRASS });
  E.br_valvewitch = caster({ spr: 'br_valvewitch', elem: 'fire', res: { fire: 35 }, blood: STEAM });
  B.br_divingbell = { act: 8, boss: true, quiet: true, idle: 'heave', spr: 'boss_divingbell', hp: 1, dmg: 1, sp: 1.8, r: .9, elem: 'cold', res: { cold: 35, light: -15, fire: 15 }, blood: VERD,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'anchor', w: 3, cd: 2.8, len: 9, mult: 1.8 },
        { use: 'hose', w: 2, cd: 3.2, windup: .6, dur: 2, arc: 1.5, len: 6, mult: .55, elem: 'fire', col: 'steam' },
        { use: 'charge', w: 1, cd: 3.4, len: 9, windup: .9, mult: 1.8 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'pull', w: 2, cd: 4, dur: 1.6, str: 2 },
        { use: 'bubbles', w: 3, cd: 3, n: 7, speed: 2, pop: 1.1, r: 1.3, elem: 'cold' },
        { use: 'anchor', w: 3, cd: 2.6, len: 10, mult: 1.8, n: 2 } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'checker', w: 2, cd: 3.4, cell: 1.7, size: 3, mult: 1.6, elem: 'fire', col: 'steam' },
        { use: 'anchor', w: 3, cd: 2.2, len: 11, mult: 1.9, n: 3 },
        { use: 'spiral', w: 2, cd: 3, arms: 4, rate: 7, speed: 4.2, dur: 2.6, mult: .55, elem: 'cold' },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  // ================================================================ CONSTRUCT (brickworks)
  const BRICK = ['#ec7050', '#a83226', '#5e1410'], ACID = ['#d8ff70', '#78c828', '#3a6a10'], SPARK = ['#fff0a0', '#ff8030', '#c04010'];
  E.bk_brickling = swarm({ spr: 'bk_brickling', hp: .5, res: { fire: 25 }, blood: BRICK });
  E.bk_hod = lobber({ spr: 'bk_hod', elem: 'phys', atk: { range: 7.5, cd: 2.8, r: 1.3, mult: 1, pool: 0 }, blood: BRICK });
  E.bk_welder = ranged({ spr: 'bk_welder', elem: 'fire', res: { fire: 40 }, atk: shot(SPARK, 4, .3, .55, 2, 'shard', 7.5), light: ['#fff0a0', 12, .3], blood: ['#c4ccd6', '#7a8290', '#4e5662'] });
  E.bk_drum = exploder({ spr: 'bk_drum', elem: 'shadow', res: { shadow: 30 }, light: ['#d8ff70', 12, .3], blood: ACID });
  B.bk_mortarjaw = { act: 8, boss: true, quiet: true, idle: 'breathe', spr: 'boss_mortarjaw', hp: 1, dmg: 1, sp: 1.7, r: .95, elem: 'fire', res: { fire: 45, cold: -15 }, blood: BRICK,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'meteor', w: 3, cd: 3, n: 2, gap: .6, r: 2, mult: 2.2, elem: 'phys', col: 'brick' },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 2.6, delay: .9, mult: 2.1, elem: 'phys', shock: 1 },
        { use: 'wall', w: 2, cd: 3.4, gapW: 2.6, speed: 3.6, mult: 1.6, elem: 'phys', dir: 'aim' } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'spew', w: 3, cd: 3, windup: .9, dur: 1.6, cone: .5, len: 7, mult: 1.3, elem: 'fire', col: 'fire' },
        { use: 'checker', w: 2, cd: 3.2, cell: 1.7, size: 3, mult: 1.6, elem: 'fire' },
        { use: 'summon', w: 2, cd: 2.5, id: 'bk_brickling', n: 4, max: 8 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'typewriter', w: 3, cd: 3.6, rows: 3, cols: 10, mult: 1.5, elem: 'phys', col: 'brick' },
        { use: 'meteor', w: 2, cd: 2.6, n: 4, gap: .4, r: 2, mult: 2.2, elem: 'fire' },
        { use: 'spew', w: 2, cd: 2.8, windup: .7, dur: 1.8, cone: .6, len: 8, mult: 1.3, elem: 'fire', col: 'fire' },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  // ================================================================ BUBBLE BASIN
  const BLUE = ['#e0f2ff', '#90c0f8', '#4880dc'], FOAM = ['#ffffff', '#c8d8ec', '#90c0f8'], TAN = ['#f4d49a', '#b67a34', '#6e3e18'];
  E.bb_pop = exploder({ spr: 'bb_pop', elem: 'cold', res: { cold: 40 }, atk: { fuse: .5, r: 1.8, mult: 1.9 }, blood: BLUE });
  E.bb_froth = caster({ spr: 'bb_froth', elem: 'cold', hp: .9, res: { cold: 40, fire: -20 }, blood: FOAM });
  E.bb_tubefish = ranged({ spr: 'bb_tubefish', elem: 'cold', atk: shot(BLUE, 3, .3, .65, 3, 'orb', 6), blood: TAN });
  E.bb_soapcrab = melee({ spr: 'bb_soapcrab', hp: 2.5, res: { cold: 30, light: -25 }, blood: FOAM });
  B.bb_frothking = { act: 8, boss: true, quiet: true, idle: 'pulse', spr: 'boss_frothking', hp: 1, dmg: 1, sp: 1.6, r: .95, elem: 'cold', res: { cold: 40, light: -15 }, blood: FOAM,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'bubbles', w: 3, cd: 2.8, n: 6, speed: 1.8, pop: 1.1, r: 1.3, elem: 'cold' },
        { use: 'ring', w: 2, cd: 2.6, n: 16, speed: 3.6, mult: .7, rings: 2, gap: .55, elem: 'cold' },
        { use: 'pools', w: 2, cd: 3.2, n: 3, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'cold' } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'bloat', w: 2, cd: 3.4, windup: 1.2, r: 3, mult: 2, elem: 'cold' },
        { use: 'summon', w: 2, cd: 2.5, id: 'bb_pop', n: 4, max: 8 },
        { use: 'bubbles', w: 3, cd: 2.6, n: 10, speed: 2.1, pop: 1.1, r: 1.3, elem: 'cold', spread: 1.2 },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 6, speed: 3.8, dur: 2.6, mult: .55, elem: 'cold' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'bubbles', w: 3, cd: 2.2, n: 14, speed: 2.3, pop: 1.2, r: 1.4, elem: 'cold', spread: 3.14 },
        { use: 'nova', w: 2, cd: 2.8, n: 2, speed: 4.2, width: .8, mult: 1.4, gaps: 3, elem: 'cold' },
        { use: 'bloat', w: 2, cd: 3, windup: 1, r: 3.4, mult: 2.1, elem: 'cold' },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  // ================================================================ BURIAL BOG
  const MOSS = ['#4a7a30', '#1c3414', '#0a1408'], GHOST = ['#f0fff8', '#a8f8d0', '#40b080'], MUD = ['#6a5a3a', '#4a3a22', '#2a2014'];
  E.bg_wight = melee({ spr: 'bg_wight', hp: 1.5, sp: 1.6, r: .36, heavy: false, elem: 'shadow', res: { shadow: 30, cold: 20, fire: -20 }, blood: MOSS });
  E.bg_wisp = caster({ spr: 'bg_wisp', elem: 'cold', fly: 7, hp: .6, res: { cold: 50, fire: -25 }, light: ['#a8f8d0', 20, .45], blood: GHOST });
  E.bg_leech = swarm({ spr: 'bg_leech', elem: 'shadow', sp: 3, blood: MOSS });
  E.bg_digger = lobber({ spr: 'bg_digger', elem: 'shadow', res: { shadow: 30 }, atk: { range: 7.5, cd: 3, r: 1.4, mult: .8, pool: 3.5, poolMult: .5 }, blood: MUD });
  B.bg_mirelady = { act: 8, boss: true, quiet: true, idle: 'float', spr: 'boss_mirelady', hp: 1, dmg: 1, sp: 2, r: .8, elem: 'shadow', res: { shadow: 40, cold: 25, fire: -20 }, blood: GHOST,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'chase', w: 3, cd: 3, n: 5, gap: .38, r: 1.1, mult: 1.4, elem: 'shadow', col: 'green' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 6.5, mult: .75, elem: 'cold' },
        { use: 'summon', w: 2, cd: 3, id: 'bg_wisp', n: 2, max: 4 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'burrow', w: 3, cd: 3.6, mult: 1.8, r: 2 },
        { use: 'wail', w: 2, cd: 4, mult: 1.2 },
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'bg_wight', n: 2, max: 4 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'drain', w: 2, cd: 3.6, windup: .6, dur: 3, len: 7, elem: 'shadow' },
        { use: 'chase', w: 3, cd: 2.6, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'shadow', col: 'green' },
        { use: 'beam', w: 2, cd: 3.4, beams: 2, len: 9, dur: 2.8, rotSpeed: 1, windup: 1, mult: 1.5, elem: 'cold' },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  // ================================================================ CANOPY
  const DUSK = ['#ffb050', '#3a1a10', '#0e0606'], EMBER = ['#fff0b0', '#ffb050', '#e86820'], FROG = ['#90f0a0', '#20903a', '#0a4018'];
  E.cn_howler = leaper({ spr: 'cn_howler', blood: DUSK });
  E.cn_sunbird = ranged({ spr: 'cn_sunbird', elem: 'fire', fly: 8, res: { fire: 35, cold: -20 }, atk: shot(EMBER, 3, .3, .65, 2, 'orb', 7), light: ['#ffb050', 14, .3], blood: ['#f04030', '#e86820', '#901818'] });
  E.cn_frog = swarm({ spr: 'cn_frog', elem: 'shadow', sp: 3.6, blood: FROG });
  E.cn_stalker = phaser({ spr: 'cn_stalker', elem: 'shadow', res: { shadow: 40, fire: -20 }, blood: DUSK });
  B.cn_duskmane = { act: 8, boss: true, quiet: true, idle: 'breathe', spr: 'boss_duskmane', hp: 1, dmg: 1, sp: 2.8, r: .85, elem: 'fire', res: { fire: 30, shadow: 30, cold: -15 }, blood: DUSK,
    phases: [
      { at: 1, sp: 2.8, moves: [
        { use: 'pounce', w: 3, cd: 2.8, n: 3, r: 1.6, mult: 1.6 },
        { use: 'flurry', w: 2, cd: 3, n: 3, speed: 15, len: 6, mult: 1.4 },
        { use: 'volley', w: 1, cd: 2.4, n: 5, spread: .5, speed: 7, mult: .7, elem: 'fire' } ] },
      { at: .6, sp: 3, moves: [
        { use: 'lightsout', w: 2, cd: 9, dur: 5 },
        { use: 'meteor', w: 3, cd: 3, n: 3, gap: .5, r: 2.2, mult: 2.2, elem: 'fire' },
        { use: 'pounce', w: 3, cd: 2.6, n: 4, r: 1.6, mult: 1.6 } ] },
      { at: .3, sp: 3.2, moves: [
        { use: 'flurry', w: 3, cd: 2.4, n: 4, speed: 16, len: 6, mult: 1.5 },
        { use: 'ring', w: 2, cd: 2.4, n: 20, speed: 4.4, mult: .7, rings: 2, gap: .5, twist: .2, elem: 'fire' },
        { use: 'pounce', w: 2, cd: 2.4, n: 5, r: 1.7, mult: 1.6 },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };

  // ================================================================ CARPET STORE
  const RUG = ['#f8ecd0', '#d83a3a', '#8a1c24'], TASSEL = ['#ffe080', '#d8a030', '#7a5010'], SMOKE = ['#e0f4ff', '#a0e0ff', '#4aa0e0'];
  E.cp_rug = charger({ spr: 'cp_rug', hp: 1.3, r: .44, heavy: true, blood: RUG });
  E.cp_tassel = swarm({ spr: 'cp_tassel', hp: .35, sp: 3.7, r: .22, blood: TASSEL });
  E.cp_djinn = caster({ spr: 'cp_djinn', elem: 'fire', fly: 8, res: { fire: 40 }, light: ['#80c8ff', 20, .35], blood: SMOKE });
  E.cp_moth = phaser({ spr: 'cp_moth', elem: 'phys', fly: 7, blood: RUG });
  B.cp_weaver = { act: 8, boss: true, quiet: true, idle: 'sway', spr: 'boss_weaver', hp: 1, dmg: 1, sp: 1.9, r: .85, elem: 'phys', res: { fire: -15, light: 20, cold: 20 }, blood: RUG,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'typewriter', w: 3, cd: 3.4, rows: 3, cols: 9, mult: 1.4, elem: 'phys', col: 'gold' },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .6, speed: 7.5, mult: .7, elem: 'phys', bursts: 2 },
        { use: 'web', w: 2, cd: 3.2, n: 3, r: 1.6, dur: 5 } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'wall', w: 2, cd: 3.2, gapW: 2.4, speed: 4, mult: 1.5, elem: 'phys', dir: 'aim' },
        { use: 'summon', w: 2, cd: 2.6, id: 'cp_moth', n: 3, max: 6 },
        { use: 'whirl', w: 3, cd: 3.4, dur: 2.4 },
        { use: 'typewriter', w: 2, cd: 3.4, rows: 4, cols: 9, mult: 1.4, elem: 'phys', col: 'gold' } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'beam', w: 3, cd: 3.4, beams: 6, len: 9, dur: 3, rotSpeed: .8, windup: 1.1, mult: 1.4, elem: 'phys' },
        { use: 'checker', w: 2, cd: 3.2, cell: 1.7, size: 3, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'summon', w: 1, cd: 2.6, id: 'cp_tassel', n: 6, max: 10 },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 } ] } ] };
})();
