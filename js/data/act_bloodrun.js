// Lanternwitch — ACT 3B "Blood Run" (B-side, levels 21-30): enemies, bosses, zones. Ids + numbers only (text: js/text/en_bloodrun.js).
// The witch sided with the vampire lord: the night is lifted (every B-side area is in DAYLIGHT) and her first job as his thrall is
// to fetch blood. Town: the Basement Apartments (the thralls' rented basement). The Hideout (black-market alleys) -> the Chinese
// restaurant (duck blood; mini: the Lion Dance) -> Delirium Brewery (blood beer; mini: the Pink Elephant) -> the Laundromat (inside the
// machines; the hospital sends its bloody sheets here) -> the hospital Cafeteria -> the Public Washroom (a quick stop; closed for cleaning) -> the Hospital
// (act boss: the Chief of Surgery, in the blood bank). Route B zones carry side:'b'; act 2's boss branches here (Z.a2boss.nextB).
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const BLOOD = ['#ff8a80', '#c82838', '#6a1020'], DUST = ['#e8e0d0', '#a09888', '#585048'], FOAM = ['#fffef0', '#f0e0a0', '#b89040'],
    PINK = ['#ffd0e8', '#f080b8', '#a04070'], SUDS = ['#f0fcff', '#a8e0f8', '#5090c0'], JELLO = ['#c0ffb0', '#50d040', '#207020'], LINT = ['#e0dcf0', '#a8a0c0', '#605878'];
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });

  // ---------------------------------------------------------------- The Hideout (black market alleys)
  E.thug = { act: 3, spr: 'thug', ai: 'melee', hp: 1.15, dmg: 1.05, sp: 2, r: .34, elem: 'phys', res: { cold: 10 },
    atk: { range: .7, cd: .9, windup: .25 }, xp: 1.1, loot: 1.1, aggro: 9, blood: BLOOD };
  E.lookout = { act: 3, spr: 'lookout', ai: 'ranged', hp: .75, dmg: 1, sp: 2.1, r: .3, elem: 'phys',
    atk: { range: 8, keep: 5, cd: 2.1, speed: 8, count: 1, spread: 0, mult: 1, gfx: GFX(DUST, 2, 'shard') }, xp: 1, loot: 1, aggro: 10, blood: BLOOD };
  E.bloodfence = { act: 3, spr: 'bloodfence', ai: 'lobber', hp: .95, dmg: 1, sp: 1.6, r: .32, elem: 'phys',
    atk: { range: 7, cd: 3, r: 1.2, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.3, aggro: 9, blood: BLOOD };
  E.alleycat = { act: 3, spr: 'alleycat', ai: 'swarm', hp: .42, dmg: 1.1, sp: 3.6, r: .24, elem: 'phys',
    atk: { range: .55, cd: .65 }, xp: .5, loot: .4, aggro: 10.5, blood: BLOOD };
  // ---------------------------------------------------------------- Chinese restaurant
  E.cleaver = { act: 3, spr: 'cleaver', ai: 'melee', hp: 1, dmg: 1.15, sp: 2.3, r: .32, elem: 'phys',
    atk: { range: .7, cd: .8, windup: .22 }, xp: 1.1, loot: 1, aggro: 9, blood: BLOOD };
  E.wokmaster = { act: 3, spr: 'wokmaster', ai: 'lobber', hp: .95, dmg: 1, sp: 1.5, r: .34, elem: 'fire', res: { fire: 40, cold: -15 },
    atk: { range: 7, cd: 3, r: 1.3, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, light: ['#ff9040', 20, .35], blood: BLOOD };
  E.dumpling = { act: 3, spr: 'dumpling', ai: 'swarm', hp: .38, dmg: 1.1, sp: 3.4, r: .24, elem: 'fire', res: { fire: 20 },
    atk: { range: .55, cd: .7 }, xp: .45, loot: .35, aggro: 10.5, blood: ['#fff8e8', '#e8d8b0', '#a08860'] };
  E.liondancer = { act: 3, spr: 'liondancer', ai: 'charger', hp: 1.2, dmg: 1.1, sp: 2.4, r: .42, elem: 'fire', res: { fire: 25 },
    atk: { range: 7, cd: 3.4, windup: .6, speed: 11, mult: 1.6 }, xp: 1.4, loot: 1.3, aggro: 9.5, blood: ['#ffe070', '#e03030', '#801818'] };
  // ---------------------------------------------------------------- Delirium Brewery
  E.brewer = { act: 3, spr: 'brewer', ai: 'melee', hp: 1.3, dmg: 1, sp: 1.7, r: .36, elem: 'phys', res: { cold: 15 },
    atk: { range: .75, cd: 1, windup: .3 }, xp: 1.2, loot: 1.2, aggro: 8.5, blood: FOAM };
  E.pinkelephant = { act: 3, spr: 'pinkelephant', ai: 'phaser', hp: .9, dmg: 1.15, sp: 2, r: .36, elem: 'shadow', res: { shadow: 40 }, fly: 6,
    atk: { range: .7, cd: 1.2, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5, light: ['#f080b8', 18, .35], blood: PINK };
  E.barrel = { act: 3, spr: 'barrel', ai: 'charger', hp: 1.4, dmg: 1, sp: 1.6, r: .4, elem: 'phys', heavy: true,
    atk: { range: 7, cd: 3.5, windup: .7, speed: 10, mult: 1.7 }, xp: 1.3, loot: 1.2, aggro: 9, blood: FOAM };
  E.foamling = { act: 3, spr: 'foamling', ai: 'exploder', hp: .5, dmg: 1, sp: 2.8, r: .28, elem: 'cold', res: { cold: 30 },
    atk: { fuse: .6, r: 1.7, mult: 1.8 }, xp: .6, loot: .5, aggro: 10, blood: FOAM };
  // ---------------------------------------------------------------- Laundromat (and inside the machines)
  E.lintbeast = { act: 3, spr: 'lintbeast', ai: 'melee', hp: 2.2, dmg: .75, sp: 1.25, r: .48, elem: 'phys', res: { fire: -25, cold: 20 }, heavy: true,
    atk: { range: 1, cd: 1.7, windup: .55 }, xp: 2, loot: 1.9, aggro: 8, blood: LINT };
  E.sock = { act: 3, spr: 'sock', ai: 'swarm', hp: .4, dmg: 1.1, sp: 3.5, r: .22, elem: 'phys',
    atk: { range: .55, cd: .7 }, xp: .45, loot: .35, aggro: 10.5, blood: LINT };
  E.suds = { act: 3, spr: 'suds', ai: 'lobber', hp: .85, dmg: 1, sp: 1.5, r: .32, elem: 'cold', res: { cold: 35, light: -15 },
    atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3.5, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, blood: SUDS };
  E.flatiron = { act: 3, spr: 'flatiron', ai: 'leaper', hp: 1.05, dmg: 1.2, sp: 2.2, r: .34, elem: 'fire', res: { fire: 30 },
    atk: { range: 5.5, cd: 3, r: 1.2, mult: 1.35, air: .55 }, xp: 1.3, loot: 1.2, aggro: 9.5, light: ['#ff8a40', 14, .3], blood: DUST };
  E.dryersheet = { act: 3, spr: 'dryersheet', ai: 'phaser', hp: .8, dmg: 1.15, sp: 2.1, r: .3, elem: 'cold', res: { cold: 30 }, fly: 6,
    atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.1, loot: 1, aggro: 9.5, blood: LINT };
  // ---------------------------------------------------------------- Public Washroom (closed for cleaning: the janitorial staff)
  E.janitor = { act: 3, spr: 'janitor', ai: 'melee', hp: 1.2, dmg: 1.05, sp: 1.9, r: .34, elem: 'phys',
    atk: { range: .75, cd: .95, windup: .28 }, xp: 1.2, loot: 1.1, aggro: 9, blood: BLOOD };
  E.sprayer = { act: 3, spr: 'sprayer', ai: 'ranged', hp: .8, dmg: 1, sp: 1.9, r: .3, elem: 'cold', res: { cold: 25 },
    atk: { range: 7.5, keep: 4.5, cd: 2.1, speed: 7, count: 3, spread: .25, mult: .5, gfx: GFX(['#e8fff0', '#80e8b0', '#30a070'], 2, 'orb') }, xp: 1.1, loot: 1, aggro: 9.5, blood: BLOOD };
  E.mopbucket = { act: 3, spr: 'mopbucket', ai: 'lobber', hp: .95, dmg: 1, sp: 1.5, r: .32, elem: 'cold', res: { cold: 30 },
    atk: { range: 7, cd: 2.8, r: 1.3, mult: .8, pool: 3.5, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, blood: SUDS };
  E.scrubber = { act: 3, spr: 'scrubber', ai: 'charger', hp: 1.3, dmg: 1.1, sp: 1.8, r: .4, elem: 'phys', heavy: true,
    atk: { range: 7, cd: 3.4, windup: .65, speed: 10.5, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 9, blood: DUST };
  E.headcustodian = { act: 3, spr: 'headcustodian', ai: 'melee', hp: 2.3, dmg: .74, sp: 1.2, r: .48, elem: 'phys', res: { cold: 20 }, heavy: true,
    atk: { range: 1, cd: 1.7, windup: .55 }, xp: 2.1, loot: 1.9, aggro: 8, blood: BLOOD };
  // ---------------------------------------------------------------- Cafeteria
  E.lunchlady = { act: 3, spr: 'lunchlady', ai: 'lobber', hp: 1.1, dmg: 1, sp: 1.6, r: .36, elem: 'fire', res: { fire: 20 },
    atk: { range: 7, cd: 2.8, r: 1.3, mult: .8, pool: 3, poolMult: .5 }, xp: 1.3, loot: 1.2, aggro: 9, blood: ['#fff0c0', '#d0a860', '#806030'] };
  E.jello = { act: 3, spr: 'jello', ai: 'swarm', hp: .55, dmg: 1, sp: 3, r: .28, elem: 'cold', res: { cold: 30 },
    atk: { range: .55, cd: .75 }, xp: .6, loot: .45, aggro: 10, onDeath: { spawn: { id: 'jellocube', n: 2 } }, blood: JELLO };
  E.jellocube = { act: 3, spr: 'jellocube', ai: 'swarm', hp: .2, dmg: .8, sp: 3.4, r: .2, elem: 'cold', atk: { range: .5, cd: .7 }, xp: .15, loot: .1, aggro: 10, blood: JELLO };
  E.mysterymeat = { act: 3, spr: 'mysterymeat', ai: 'melee', hp: 2.4, dmg: .72, sp: 1.15, r: .48, elem: 'phys', res: { shadow: 20, fire: -20 }, heavy: true,
    atk: { range: 1, cd: 1.8, windup: .6 }, xp: 2.2, loot: 2, aggro: 8, onDeath: { pool: { r: 1.2, dur: 3, mult: .4 } }, blood: BLOOD };
  E.vendbot = { act: 3, spr: 'vendbot', ai: 'turret', hp: 1.5, dmg: .9, sp: 0, r: .4, elem: 'light', res: { light: 40, cold: -20 },
    atk: { cd: 2.6, pattern: 'aim', count: 3, speed: 6.5, mult: .8, gfx: GFX(['#ffffe0', '#f8ec70', '#b8a0f0'], 2, 'bolt') }, xp: 1.5, loot: 1.8, aggro: 9, light: ['#a0e0ff', 18, .35], blood: DUST };
  // ---------------------------------------------------------------- Hospital
  E.nurse = { act: 3, spr: 'nurse', ai: 'healer', hp: 1, dmg: .8, sp: 1.7, r: .3, elem: 'phys',
    atk: { cd: 4, heal: .15, r: 4 }, xp: 1.4, loot: 1.3, aggro: 9, blood: BLOOD };
  E.orderly = { act: 3, spr: 'orderly', ai: 'melee', hp: 2.2, dmg: .76, sp: 1.3, r: .46, elem: 'phys', res: { cold: 15 }, heavy: true,
    atk: { range: .95, cd: 1.6, windup: .5 }, xp: 2, loot: 1.9, aggro: 8.5, blood: BLOOD };
  E.patient = { act: 3, spr: 'patient', ai: 'melee', hp: .9, dmg: 1.1, sp: 1.5, r: .3, elem: 'shadow', res: { shadow: 25 },
    atk: { range: .7, cd: 1, windup: .3 }, xp: .9, loot: .8, aggro: 9, blood: BLOOD };
  E.surgeon = { act: 3, spr: 'surgeon', ai: 'swarm', hp: .6, dmg: 1.2, sp: 3.2, r: .28, elem: 'phys',
    atk: { range: .6, cd: .65 }, xp: .8, loot: .7, aggro: 10, blood: BLOOD };
  E.defibot = { act: 3, spr: 'defibot', ai: 'caster', hp: .8, dmg: 1.1, sp: 1.6, r: .32, elem: 'light', res: { light: 45 },
    atk: { range: 8, cd: 3, delay: .95, r: 1.4, mult: 1.5, count: 1 }, xp: 1.2, loot: 1.2, aggro: 9.5, light: ['#f8ec70', 18, .35], blood: DUST };
  E.guard = { act: 3, spr: 'guard', ai: 'ranged', hp: .95, dmg: 1, sp: 1.9, r: .32, elem: 'light', res: { light: 15 },
    atk: { range: 8, keep: 5, cd: 2.2, speed: 8, count: 1, spread: 0, mult: 1, gfx: GFX(['#ffffe0', '#f8ec70', '#b8a0f0'], 2, 'bolt') }, xp: 1.2, loot: 1.2, aggro: 10, blood: BLOOD };

  // ---------------------------------------------------------------- bosses
  // The Lion Dance (lvl 23, restaurant miniboss): two dancers under one lion. Charges, firecrackers, the drum beat.
  B.liondance = { act: 3, boss: true, idle: 'sway', mini: true, spr: 'liondance', hp: .32, dmg: 1, sp: 2.4, r: .6, elem: 'fire', res: { fire: 35, cold: -15 },
    intro: 'lion_intro', outro: 'lion_outro',
    phases: [
      { at: 1, sp: 2.4, moves: [
        { use: 'flurry', w: 3, cd: 2.4, n: 2, windup: .6, speed: 13, len: 5.5, mult: 1.6 },
        { use: 'rain', w: 2, cd: 2.8, n: 7, r: 1, delay: .9, spreadR: 4.5, dur: 1.6, mult: 1.3, elem: 'fire', track: false },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .6, speed: 6.5, mult: .7, elem: 'fire' } ] },
      { at: .5, say: 'boss.liondance.p2', sp: 2.7, moves: [
        { use: 'flurry', w: 3, cd: 2.2, n: 3, windup: .55, speed: 14, len: 5.5, mult: 1.7 },
        { use: 'chase', w: 2, cd: 2.4, n: 6, gap: .35, r: 1.1, delay: .6, mult: 1.4, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'dumpling', n: 4, max: 8 } ] } ] };

  // The Pink Elephant (lvl 25, brewery miniboss): the brewery's mascot, or a hallucination of it. Stomps, sprays foam, flickers.
  B.pinkelephant_big = { act: 3, boss: true, idle: 'heave', mini: true, spr: 'pinkelephant_big', hp: .36, dmg: 1, sp: 1.8, r: .7, elem: 'shadow', res: { shadow: 40, light: -15 },
    intro: 'pinkel_intro', outro: 'pinkel_outro',
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'slam', w: 3, cd: 2.6, at: 'self', r: 2.6, delay: .9, mult: 2, elem: 'phys', shock: 1 },
        { use: 'hose', w: 2, cd: 2.4, arc: 1.2, dur: 1.6, len: 6, mult: .3, elem: 'cold', col: 'phys' },
        { use: 'teleport', w: 1, cd: 2.4, to: 'near', then: { use: 'ring', n: 14, speed: 4.4, mult: .7, elem: 'shadow' } } ] },
      { at: .5, say: 'boss.pinkelephant_big.p2', sp: 2.1, moves: [
        { use: 'leap', w: 2, cd: 2.4, windup: .5, air: .75, h: 3, r: 2.4, mult: 2.4, elem: 'phys', pool: { r: 1.8, dur: 5, mult: .5 } },
        { use: 'hose', w: 2, cd: 2.2, arc: 1.5, dur: 1.8, len: 6.5, mult: .32, elem: 'cold', col: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'pinkelephant', n: 2, max: 4 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'barrel', n: 3, r: 1.2, mult: 1.3, elem: 'phys', snd: 'shatter', pool: { r: 1.2, dur: 4, mult: .4 } } ] } ] };

  // The Chief of Surgery (lvl 30, act boss, the Hospital's blood bank): guards the blood supply. Scalpels, the defibrillator, transfusions.
  B.chiefsurgeon = { act: 3, boss: true, idle: 'breathe', mini: false, spr: 'boss_chiefsurgeon', hp: 1, dmg: 1, sp: 2.2, r: .6, elem: 'light', res: { light: 35, phys: 0, shadow: -15 },
    intro: 'chief_intro', outro: 'chief_outro',
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'volley', w: 3, cd: 2, n: 5, spread: .55, speed: 8, mult: .7, elem: 'phys', bursts: 2, gap: .25 },
        { use: 'slam', w: 2, cd: 2.6, at: 'player', r: 1.8, delay: .85, mult: 2, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'nurse', n: 1, max: 2 },
        { use: 'drain', w: 1, cd: 3, windup: .6, dur: 2.2, len: 7, mult: 1.1, heal: .003 } ] },
      { at: .66, say: 'boss.chiefsurgeon.p2', sp: 2.5, moves: [
        { use: 'nova', w: 0, once: true, speed: 5, width: .8, mult: 2, elem: 'light', n: 2, gap: .8 },
        { use: 'flurry', w: 3, cd: 2.4, n: 2, windup: .6, speed: 14, len: 5.5, mult: 1.7 },
        { use: 'nova', w: 2, cd: 2.8, speed: 5, width: .8, mult: 1.9, elem: 'light', n: 2, gap: .8 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'bottle', col: 'blood', n: 3, r: 1.1, mult: 1.2, elem: 'phys', snd: 'shatter', pool: { r: 1.2, dur: 5, mult: .45 } },
        { use: 'summon', w: 1, cd: 2.8, id: 'surgeon', n: 3, max: 6 } ] },
      { at: .33, say: 'boss.chiefsurgeon.p3', sp: 2.8, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'lockon', w: 2, cd: 2.6, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.4, elem: 'light' },
        { use: 'shield', w: 1, cd: 3, dur: 4, summon: { id: 'orderly', n: 2 } },
        { use: 'checker', w: 2, cd: 2.8, size: 3, cell: 1.7, gap: 1.05, delay: 1, mult: 1.5, elem: 'light' },
        { use: 'drain', w: 2, cd: 2.8, windup: .55, dur: 2.6, len: 7.5, mult: 1.2, heal: .004 },
        { use: 'volley', w: 2, cd: 1.8, n: 7, spread: .8, speed: 8, mult: .7, elem: 'phys' } ] } ] };

  // ---------------------------------------------------------------- zones (route B: side 'b')
  // Camp npcs: Neve (the maid thrall, lore) and Gil (the shop thrall, vendor). Bram and Odile are not around (they won't talk to her).
  const NPCS = tag => [{ id: 'gil', role: 'vendor', dlg: 'gil_' + tag }, { id: 'neve', role: 'talk', dlg: 'neve_' + tag }];
  const P = (n, table) => ({ n, size: [3, 6], table, magic: .14, rare: .04 });
  Z.b3camp = { act: 3, side: 'b', lvl: 21, theme: 'basement', next: 'b3z1', prev: 'a2boss', camp: true,
    layout: { type: 'camp', size: 28, seed: 3201, radius: 6.5 },
    packs: null, mini: null, boss: null, story: { enter: 'b3camp_enter', clear: null }, music: 'hearth', npcs: NPCS('b3') };
  Z.b3z1 = { act: 3, side: 'b', lvl: 21, theme: 'hideout', next: 'b3z2', prev: 'b3camp',
    layout: { mapdef: 'b3_hideout', type: 'rooms', size: 54, seed: 3211, chests: 3 },
    packs: P(13, [['thug', 4], ['lookout', 3], ['bloodfence', 2], ['alleycat', 3]]), mini: null, boss: null, story: { enter: 'b3z1_enter', clear: 'b3z1_clear' }, music: 'dusk' };
  Z.b3z2 = { act: 3, side: 'b', lvl: 23, theme: 'restaurant', next: 'b3z3', prev: 'b3z1',
    layout: { mapdef: 'b3_restaurant', type: 'rooms', size: 52, seed: 3221, chests: 3 },
    packs: P(13, [['cleaver', 4], ['wokmaster', 2], ['dumpling', 4], ['liondancer', 2]]), mini: 'liondance', boss: null, story: { enter: 'b3z2_enter', clear: 'b3z2_clear' }, music: 'waltz' };
  Z.b3z3 = { act: 3, side: 'b', lvl: 24, theme: 'brewery', next: 'b3z4', prev: 'b3z2',
    layout: { mapdef: 'b3_brewery', type: 'rooms', size: 54, seed: 3231, chests: 3 },
    packs: P(13, [['brewer', 4], ['pinkelephant', 2], ['barrel', 2], ['foamling', 3]]), mini: 'pinkelephant_big', boss: null, story: { enter: 'b3z3_enter', clear: 'b3z3_clear' }, music: 'waltz' };
  Z.b3z4 = { act: 3, side: 'b', lvl: 26, theme: 'laundromat', next: 'b3z5', prev: 'b3z3',
    layout: { mapdef: 'b3_laundromat', type: 'rooms', size: 54, seed: 3241, chests: 3 },
    packs: P(13, [['lintbeast', 2], ['sock', 4], ['suds', 2], ['flatiron', 2], ['dryersheet', 2]]), mini: null, boss: null, story: { enter: 'b3z4_enter', clear: 'b3z4_clear' }, music: 'dusk' };
  Z.b3z5 = { act: 3, side: 'b', lvl: 27, theme: 'cafeteria', next: 'b3z6', prev: 'b3z4',
    layout: { mapdef: 'b3_cafeteria', type: 'rooms', size: 52, seed: 3261, chests: 3 },
    packs: P(13, [['lunchlady', 3], ['jello', 3], ['mysterymeat', 2], ['vendbot', 1], ['patient', 2]]), mini: null, boss: null, story: { enter: 'b3z5_enter', clear: 'b3z5_clear' }, music: 'waltz' };
  Z.b3z6 = { act: 3, side: 'b', lvl: 28, theme: 'washroom', next: 'b3boss', prev: 'b3z5',
    layout: { mapdef: 'b3_washroom', type: 'rooms', size: 46, seed: 3251, chests: 2 },
    packs: P(11, [['janitor', 4], ['sprayer', 2], ['mopbucket', 2], ['scrubber', 2], ['headcustodian', 1]]), mini: null, boss: null, story: { enter: 'b3z6_enter', clear: 'b3z6_clear' }, music: 'graves' };
  Z.b3boss = { act: 3, side: 'b', lvl: 30, theme: 'hospital', next: 'b4camp', prev: 'b3z6',
    layout: { mapdef: 'b3_hospital', type: 'rooms', size: 56, seed: 3271, bossR: 9, chests: 3 },
    packs: P(15, [['nurse', 2], ['orderly', 2], ['patient', 4], ['surgeon', 3], ['defibot', 2], ['guard', 2]]), mini: null, boss: 'chiefsurgeon', story: { enter: 'b3boss_enter', clear: 'b3boss_clear' }, music: 'sovereign' };
})();
