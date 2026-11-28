// Lanternwitch — ACT 6B "The Pantheon" (B-side, levels 51-60): enemies, bosses, zones. Ids + numbers only (text: js/text/en_pantheon.js).
// Rival #2: the animist pagans and their gods come for revenge (the Beast King was the Storm Father's son). Each area belongs to a
// god. Town: the Floating Market (river traders, neutral ground). The Poppy Field (Somna, god of sleep: drowsy = cold/chill; mini) ->
// the Sacred Grove (nature spirits, druids) -> the Vineyard (Vintus, god of wine; mini; a hillside of terraces and stairs) -> the High
// Gardens (hanging gardens of the gods; the love goddess Amarelle is met here) -> the Sunken City (Mareth, the sea goddess; mini) ->
// the Ziggurat (climb to the top) -> the Hurricane (act boss: Vorrun, the Storm Father). Afterwards the vampire lord turns on her.
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const POPPY = ['#ffb0a0', '#e03030', '#601010'], DREAM = ['#e8d8ff', '#a080e0', '#4a3080'], SAP = ['#e0f0a0', '#80a040', '#304010'], GOLD = ['#fff0a0', '#e0b030', '#6a4a10'],
    WINE = ['#e0a0e0', '#8a2a6a', '#3a0a2a'], PETAL = ['#ffe0f0', '#f080b0', '#803060'], SEA = ['#c0f0f0', '#40a0b0', '#104050'], STONE = ['#e8dcc0', '#a89878', '#5a4c36'], STORM = ['#e0f0ff', '#8090c0', '#303860'];
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });

  // ---------------------------------------------------------------- the Poppy Field (Somna: everything here makes you drowsy = cold / chill)
  E.poppysprite = { act: 6, spr: 'poppysprite', ai: 'swarm', hp: .4, dmg: 1.1, sp: 3.4, r: .24, elem: 'cold', fly: 6, atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 10.5, blood: POPPY };
  E.sleepwalker = { act: 6, spr: 'sleepwalker', ai: 'melee', hp: 1.3, dmg: 1.05, sp: 1.5, r: .34, elem: 'cold', res: { cold: 30 }, atk: { range: .75, cd: 1.1, windup: .35 }, xp: 1.2, loot: 1.1, aggro: 9, blood: DREAM };
  E.dreammoth = { act: 6, spr: 'dreammoth', ai: 'phaser', hp: .85, dmg: 1.15, sp: 2.1, r: .32, elem: 'cold', res: { cold: 30, fire: -25 }, fly: 8, atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5, light: ['#c0a0ff', 16, .3], blood: DREAM };
  E.sandman = { act: 6, spr: 'sandman', ai: 'lobber', hp: 1, dmg: 1, sp: 1.5, r: .34, elem: 'cold', res: { cold: 25 }, atk: { range: 7.5, cd: 2.8, r: 1.4, mult: .8, pool: 3.5, poolMult: .5 }, xp: 1.3, loot: 1.2, aggro: 9, blood: GOLD };
  E.lullaby = { act: 6, spr: 'lullaby', ai: 'caster', hp: .8, dmg: 1.1, sp: 1.6, r: .3, elem: 'cold', res: { cold: 40 }, atk: { range: 8.5, cd: 3, delay: 1, r: 1.5, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: DREAM };
  // ---------------------------------------------------------------- the Sacred Grove
  E.dryad = { act: 6, spr: 'dryad', ai: 'healer', hp: 1, dmg: .8, sp: 1.7, r: .3, elem: 'cold', atk: { cd: 4, heal: .15, r: 4 }, xp: 1.4, loot: 1.3, aggro: 9, blood: SAP };
  E.treant = { act: 6, spr: 'treant', ai: 'melee', hp: 2.6, dmg: .74, sp: 1.1, r: .52, elem: 'phys', res: { cold: 30, fire: -35 }, heavy: true, atk: { range: 1.1, cd: 1.8, windup: .6 }, xp: 2.3, loot: 2.1, aggro: 8, blood: SAP };
  E.spiritwisp = { act: 6, spr: 'spiritwisp', ai: 'ranged', hp: .7, dmg: 1.05, sp: 1.9, r: .26, elem: 'light', res: { light: 40 }, fly: 9, atk: { range: 8, keep: 5, cd: 2.1, speed: 7, count: 1, spread: 0, mult: 1, gfx: GFX(['#e0ffff', '#80e0ff', '#3080c0'], 3, 'orb') }, xp: 1.1, loot: 1, aggro: 10, light: ['#80e0ff', 22, .45], blood: ['#e0ffff', '#80e0ff', '#3080c0'] };
  E.druid = { act: 6, spr: 'druid', ai: 'summoner', hp: 1.2, dmg: .8, sp: 1.4, r: .32, elem: 'cold', res: { cold: 25 }, atk: { cd: 5.5, summon: 'thornling', n: 3, max: 7 }, xp: 1.7, loot: 1.6, aggro: 9, blood: SAP };
  E.thornling = { act: 6, spr: 'thornling', ai: 'swarm', hp: .35, dmg: 1, sp: 3.4, r: .22, elem: 'phys', atk: { range: .5, cd: .7 }, xp: .3, loot: .2, aggro: 10.5, blood: SAP };
  E.stagspirit = { act: 6, spr: 'stagspirit', ai: 'charger', hp: 1.2, dmg: 1.1, sp: 2.5, r: .42, elem: 'light', res: { light: 30 }, atk: { range: 7.5, cd: 3.2, windup: .6, speed: 12.5, mult: 1.6 }, xp: 1.4, loot: 1.3, aggro: 9.5, light: ['#c0f0ff', 20, .35], blood: GOLD };
  // ---------------------------------------------------------------- the Vineyard (Vintus)
  E.reveller = { act: 6, spr: 'reveller', ai: 'melee', hp: 1.1, dmg: 1.1, sp: 2.1, r: .34, elem: 'phys', atk: { range: .7, cd: .9, windup: .25 }, xp: 1.1, loot: 1.1, aggro: 9.5, blood: WINE };
  E.satyr = { act: 6, spr: 'satyr', ai: 'leaper', hp: 1.05, dmg: 1.2, sp: 2.3, r: .34, elem: 'phys', atk: { range: 5.5, cd: 2.8, r: 1.2, mult: 1.35, air: .55 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: WINE };
  E.maenad = { act: 6, spr: 'maenad', ai: 'ranged', hp: .85, dmg: 1, sp: 2, r: .3, elem: 'shadow', res: { shadow: 25 }, atk: { range: 8, keep: 5, cd: 2.1, speed: 7.5, count: 3, spread: .3, mult: .55, gfx: GFX(WINE, 3, 'orb') }, xp: 1.2, loot: 1.1, aggro: 10, blood: WINE };
  E.grapeslime = { act: 6, spr: 'grapeslime', ai: 'exploder', hp: .55, dmg: 1, sp: 2.8, r: .28, elem: 'shadow', atk: { fuse: .6, r: 1.8, mult: 1.9 }, xp: .6, loot: .5, aggro: 10, blood: WINE };
  E.amphoragolem = { act: 6, spr: 'amphoragolem', ai: 'melee', hp: 2.4, dmg: .74, sp: 1.15, r: .5, elem: 'phys', res: { fire: 25 }, heavy: true, atk: { range: 1, cd: 1.8, windup: .6 }, xp: 2.2, loot: 2.1, aggro: 8, onDeath: { pool: { r: 1.3, dur: 3, mult: .4 } }, blood: WINE };
  // ---------------------------------------------------------------- the High Gardens
  E.gardennymph = { act: 6, spr: 'gardennymph', ai: 'caster', hp: .8, dmg: 1.1, sp: 1.7, r: .3, elem: 'light', res: { light: 30 }, atk: { range: 8.5, cd: 3, delay: .95, r: 1.4, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: PETAL };
  E.peacock = { act: 6, spr: 'peacock', ai: 'ranged', hp: .95, dmg: 1, sp: 2, r: .34, elem: 'light', atk: { range: 8, keep: 5, cd: 2.4, speed: 8, count: 5, spread: .6, mult: .45, gfx: GFX(['#e0fff0', '#40c0a0', '#105a60'], 2, 'shard') }, xp: 1.3, loot: 1.2, aggro: 10, blood: ['#c0ffe0', '#20a080', '#0a4040'] };
  E.topiarybeast = { act: 6, spr: 'topiarybeast', ai: 'melee', hp: 2.4, dmg: .74, sp: 1.25, r: .5, elem: 'phys', res: { cold: 20, fire: -30 }, heavy: true, atk: { range: 1, cd: 1.7, windup: .55 }, xp: 2.2, loot: 2, aggro: 8.5, blood: SAP };
  E.beeswarm = { act: 6, spr: 'beeswarm', ai: 'swarm', hp: .4, dmg: 1.15, sp: 3.6, r: .24, elem: 'phys', fly: 7, atk: { range: .55, cd: .65 }, xp: .5, loot: .4, aggro: 11, blood: GOLD };
  E.bloomkeeper = { act: 6, spr: 'bloomkeeper', ai: 'healer', hp: 1.05, dmg: .8, sp: 1.6, r: .32, elem: 'light', atk: { cd: 4, heal: .15, r: 4 }, xp: 1.4, loot: 1.3, aggro: 9, blood: PETAL };
  // ---------------------------------------------------------------- the Sunken City (Mareth)
  E.merfolk = { act: 6, spr: 'merfolk', ai: 'melee', hp: 1.15, dmg: 1.1, sp: 2.2, r: .34, elem: 'cold', res: { cold: 30 }, atk: { range: .85, cd: .9, windup: .25 }, xp: 1.2, loot: 1.1, aggro: 9.5, blood: SEA };
  E.drownedpriest = { act: 6, spr: 'drownedpriest', ai: 'caster', hp: .85, dmg: 1.1, sp: 1.5, r: .32, elem: 'cold', res: { cold: 40 }, atk: { range: 8.5, cd: 3, delay: 1, r: 1.5, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: SEA };
  E.crabknight = { act: 6, spr: 'crabknight', ai: 'melee', hp: 2.5, dmg: .74, sp: 1.2, r: .5, elem: 'phys', res: { cold: 30, light: -25 }, heavy: true, atk: { range: 1.05, cd: 1.8, windup: .55 }, xp: 2.2, loot: 2, aggro: 8, blood: ['#ffb090', '#e05030', '#802010'] };
  E.siren = { act: 6, spr: 'siren', ai: 'ranged', hp: .85, dmg: 1, sp: 1.9, r: .3, elem: 'shadow', res: { shadow: 30 }, atk: { range: 8, keep: 5, cd: 2.3, speed: 6, count: 1, spread: 0, mult: 1.1, gfx: GFX(['#f0e0ff', '#b080e0', '#503080'], 4, 'orb') }, xp: 1.2, loot: 1.2, aggro: 10, blood: SEA };
  E.stormeel = { act: 6, spr: 'stormeel', ai: 'charger', hp: 1, dmg: 1.15, sp: 2.5, r: .32, elem: 'light', res: { light: 40 }, atk: { range: 7, cd: 3.2, windup: .55, speed: 12.5, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 9.5, light: ['#f8ec70', 14, .3], blood: SEA };
  // ---------------------------------------------------------------- the Ziggurat
  E.templeguard = { act: 6, spr: 'templeguard', ai: 'melee', hp: 1.4, dmg: 1.05, sp: 1.9, r: .36, elem: 'phys', res: { phys: 0, light: 15 }, atk: { range: .85, cd: 1, windup: .3 }, xp: 1.3, loot: 1.2, aggro: 9, blood: BLOODY() };
  E.sunpriest = { act: 6, spr: 'sunpriest', ai: 'ranged', hp: .85, dmg: 1, sp: 1.8, r: .3, elem: 'fire', res: { fire: 35 }, atk: { range: 8.5, keep: 5, cd: 2.2, speed: 7.5, count: 1, spread: 0, mult: 1.05, gfx: GFX(['#fff8d0', '#ffb030', '#c05010'], 3, 'orb') }, xp: 1.2, loot: 1.2, aggro: 10, light: ['#ffc060', 18, .35], blood: BLOODY() };
  E.stonelion = { act: 6, spr: 'stonelion', ai: 'leaper', hp: 1.3, dmg: 1.2, sp: 2.2, r: .4, elem: 'phys', res: { cold: 25, light: -20 }, atk: { range: 6, cd: 3, r: 1.3, mult: 1.4, air: .6 }, xp: 1.4, loot: 1.3, aggro: 9.5, blood: STONE };
  E.serpent = { act: 6, spr: 'serpent', ai: 'charger', hp: 1.1, dmg: 1.15, sp: 2.4, r: .36, elem: 'shadow', res: { shadow: 30 }, atk: { range: 7, cd: 3.2, windup: .6, speed: 12, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: ['#c0ffb0', '#40a040', '#104010'] };
  E.idol = { act: 6, spr: 'idol', ai: 'turret', hp: 1.6, dmg: .9, sp: 0, r: .4, elem: 'fire', res: { fire: 40 }, atk: { cd: 2.6, pattern: 'ring', count: 10, speed: 4.6, mult: .7, gfx: GFX(['#fff8d0', '#ffb030', '#c05010'], 3, 'orb') }, xp: 1.5, loot: 1.6, aggro: 9, light: ['#ffb030', 22, .4], blood: STONE };
  // ---------------------------------------------------------------- the Hurricane
  E.stormling = { act: 6, spr: 'stormling', ai: 'phaser', hp: .9, dmg: 1.15, sp: 2.2, r: .32, elem: 'light', res: { light: 40 }, fly: 8, atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5, light: ['#f8ec70', 18, .35], blood: STORM };
  E.thunderbird = { act: 6, spr: 'thunderbird', ai: 'swarm', hp: .45, dmg: 1.15, sp: 3.8, r: .26, elem: 'light', fly: 10, atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 11, blood: STORM };
  E.hailsprite = { act: 6, spr: 'hailsprite', ai: 'ranged', hp: .75, dmg: 1, sp: 2, r: .28, elem: 'cold', res: { cold: 40 }, fly: 7, atk: { range: 8, keep: 5, cd: 2, speed: 7.5, count: 3, spread: .3, mult: .55, gfx: GFX(['#ffffff', '#c0e0ff', '#6080c0'], 2, 'shard') }, xp: 1.1, loot: 1, aggro: 10, blood: STORM };
  E.cloudgiant = { act: 6, spr: 'cloudgiant', ai: 'melee', hp: 2.6, dmg: .74, sp: 1.15, r: .52, elem: 'cold', res: { cold: 30, light: 20 }, heavy: true, atk: { range: 1.1, cd: 1.8, windup: .6 }, xp: 2.3, loot: 2.1, aggro: 8, blood: STORM };
  function BLOODY() { return ['#ff8a80', '#c82838', '#6a1020']; }

  // ---------------------------------------------------------------- bosses
  // Somna (lvl 52, poppy field miniboss): the god of sleep, floating on a cloud of poppy pollen. Yawns slow you down.
  B.somna = { act: 6, boss: true, idle: 'float', mini: true, spr: 'boss_somna', hp: .34, dmg: 1, sp: 1.8, r: .6, elem: 'cold', res: { cold: 45, fire: -20 },
    intro: 'somna_intro', outro: 'somna_outro',
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'wail', w: 2, cd: 3, n: 1, mult: 1.2, slow: .4, slowDur: 2.2 },
        { use: 'orbs', w: 3, cd: 2.4, n: 4, speed: 2.2, life: 6, mult: .9, elem: 'cold' },
        { use: 'pools', w: 2, cd: 2.6, n: 4, r: 1.4, dur: 6, mult: .5, elem: 'cold', at: 'player' } ] },
      { at: .5, say: 'boss.somna.p2', sp: 2, moves: [
        { use: 'dreamswap', w: 1, cd: 3.2, windup: 1.1 },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 5, speed: 4, dur: 3, mult: .6, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'dreammoth', n: 2, max: 4 },
        { use: 'wail', w: 2, cd: 2.8, n: 2, mult: 1.3, slow: .45, slowDur: 2.4 } ] } ] };
  // Vintus (lvl 55, vineyard miniboss): the god of wine, enormous and jolly and absolutely smashed. Throws amphorae, spills wine everywhere.
  B.vintus = { act: 6, boss: true, idle: 'sway', mini: true, spr: 'boss_vintus', hp: .36, dmg: 1, sp: 1.9, r: .65, elem: 'shadow', res: { shadow: 35, fire: 15 },
    laugh: { snd: 'laugh', col: '#e0a0e0', p: .25 }, intro: 'vintus_intro', outro: 'vintus_outro',
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'toss', w: 3, cd: 2.4, obj: 'bottle', col: 'shadow', n: 4, r: 1.2, mult: 1.2, elem: 'shadow', snd: 'shatter', pool: { r: 1.3, dur: 5, mult: .45 } },
        { use: 'hose', w: 2, cd: 2.4, arc: 1.3, dur: 1.6, len: 6.5, mult: .3, elem: 'shadow', col: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'reveller', n: 3, max: 6 } ] },
      { at: .5, say: 'boss.vintus.p2', sp: 2.2, moves: [
        { use: 'whirl', w: 2, cd: 2.6, dur: 2.2, speed: 2.8, r: 1.5, mult: .7, spit: .5, spitMult: .55 },
        { use: 'toss', w: 3, cd: 2.2, obj: 'barrel', col: 'shadow', n: 5, r: 1.3, mult: 1.2, elem: 'shadow', snd: 'shatter', pool: { r: 1.4, dur: 6, mult: .5 } },
        { use: 'summon', w: 1, cd: 2.8, id: 'satyr', n: 2, max: 4 } ] } ] };
  // Mareth (lvl 58, sunken city miniboss): the sea goddess, risen from the drowned temple on a column of water.
  B.mareth = { act: 6, boss: true, idle: 'float', mini: true, spr: 'boss_mareth', hp: .36, dmg: 1, sp: 2, r: .6, elem: 'cold', res: { cold: 45, light: -20 },
    intro: 'mareth_intro', outro: 'mareth_outro',
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'wall', w: 2, cd: 3, gapW: 3, speed: 4.2, mult: 2, elem: 'cold', dir: 'aim' },
        { use: 'ring', w: 3, cd: 2.2, n: 16, speed: 4.4, mult: .7, elem: 'cold', rings: 2, gap: .5, twist: .2 },
        { use: 'summon', w: 1, cd: 3, id: 'merfolk', n: 2, max: 4 } ] },
      { at: .5, say: 'boss.mareth.p2', sp: 2.3, moves: [
        { use: 'pull', w: 2, cd: 2.8, dur: 1.8, str: 2.1, elem: 'cold', then: { use: 'nova', n: 2, speed: 5, mult: 1.8, elem: 'cold', gap: .7 } },
        { use: 'rain', w: 2, cd: 2.6, n: 9, r: 1.3, delay: 1, spreadR: 5.5, dur: 2.2, mult: 1.5, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 2.8, id: 'siren', n: 2, max: 3 } ] } ] };
  // VORRUN, THE STORM FATHER (lvl 60, act boss, the Hurricane): a towering bearded god of thunder in the eye of the storm.
  B.stormgod = { act: 6, boss: true, idle: 'float', mini: false, spr: 'boss_stormgod', hp: 1, dmg: 1, sp: 2.2, r: .75, elem: 'light', res: { light: 50, cold: 30, shadow: -15 },
    laugh: { snd: 'roar', col: '#f8ec70', p: .18 }, intro: 'storm_intro', outro: 'storm_outro',
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'lockon', w: 3, cd: 2.4, n: 1, track: 1.4, hold: .4, len: 16, mult: 2.4, elem: 'light' },
        { use: 'rain', w: 2, cd: 2.6, n: 8, r: 1.3, delay: 1, spreadR: 5.5, dur: 2, mult: 1.5, elem: 'light', track: true },
        { use: 'gust', w: 1, cd: 2.8, dur: 2, str: 2.4 },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .6, speed: 7.5, mult: .7, elem: 'cold' } ] },
      { at: .66, say: 'boss.stormgod.p2', sp: 2.5, moves: [
        { use: 'nova', w: 0, once: true, speed: 5, width: .8, mult: 2, elem: 'light', n: 2, gap: .8 },
        { use: 'beam', w: 2, cd: 3.2, beams: 3, len: 10, dur: 2.8, rotSpeed: 1.1, windup: 1, mult: 1.6, elem: 'light' },
        { use: 'lockon', w: 2, cd: 2.2, n: 2, track: 1.2, hold: .4, len: 16, mult: 2.2, elem: 'light' },
        { use: 'gust', w: 2, cd: 2.6, dur: 2.4, str: 2.8 },
        { use: 'summon', w: 1, cd: 2.8, id: 'stormling', n: 3, max: 6 } ] },
      { at: .33, say: 'boss.stormgod.p3', sp: 2.8, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'meteor', w: 2, cd: 2.4, n: 4, gap: .35, delay: 1.3, r: 2.4, mult: 2.4, elem: 'light' },
        { use: 'spiral', w: 2, cd: 3, arms: 4, rate: 7, speed: 4.6, dur: 3.5, mult: .6, elem: 'cold' },
        { use: 'wall', w: 2, cd: 3, gapW: 3, speed: 4.6, mult: 2.2, elem: 'light', dir: 'aim' },
        { use: 'gust', w: 1, cd: 2.4, dur: 2.6, str: 3 },
        { use: 'summon', w: 1, cd: 2.6, id: 'cloudgiant', n: 1, max: 2 } ] } ] };

  // ---------------------------------------------------------------- zones (route B)
  const NPCS = tag => [{ id: 'gil', role: 'vendor', dlg: 'gil_' + tag }, { id: 'neve', role: 'talk', dlg: 'neve_' + tag }, { id: 'bram', role: 'vendor', dlg: 'bram_' + tag }, { id: 'odile', role: 'talk', dlg: 'odile_' + tag }];
  const P = (n, table) => ({ n, size: [3, 6], table, magic: .14, rare: .04 });
  Z.b6camp = { act: 6, side: 'b', lvl: 51, theme: 'floatmarket', next: 'b6z1', prev: 'b5boss', camp: true,
    layout: { type: 'camp', size: 34, seed: 6201, radius: 7.5, water: true }, packs: null, mini: null, boss: null, story: { enter: 'b6camp_enter', clear: null }, music: 'hearth', npcs: NPCS('b6') };
  Z.b6z1 = { act: 6, side: 'b', lvl: 51, theme: 'poppies', next: 'b6z2', prev: 'b6camp',
    layout: { mapdef: 'b6_poppies', type: 'open', size: 58, seed: 6211, chests: 3 },
    packs: P(13, [['poppysprite', 4], ['sleepwalker', 3], ['dreammoth', 2], ['sandman', 2], ['lullaby', 2]]), mini: 'somna', boss: null, story: { enter: 'b6z1_enter', clear: 'b6z1_clear' }, music: 'dusk' };
  Z.b6z2 = { act: 6, side: 'b', lvl: 53, theme: 'grove', next: 'b6z3', prev: 'b6z1',
    layout: { mapdef: 'b6_grove', type: 'path', size: 58, seed: 6221, chests: 3 },
    packs: P(13, [['dryad', 1], ['treant', 2], ['spiritwisp', 3], ['druid', 2], ['stagspirit', 2]]), mini: null, boss: null, story: { enter: 'b6z2_enter', clear: 'b6z2_clear' }, music: 'graves' };
  Z.b6z3 = { act: 6, side: 'b', lvl: 54, theme: 'vineyard', next: 'b6z4', prev: 'b6z2',
    layout: { mapdef: 'b6_vineyard', type: 'open', size: 58, seed: 6231, chests: 3 },
    packs: P(13, [['reveller', 4], ['satyr', 3], ['maenad', 2], ['grapeslime', 2], ['amphoragolem', 1]]), mini: 'vintus', boss: null, story: { enter: 'b6z3_enter', clear: 'b6z3_clear' }, music: 'waltz' };
  Z.b6z4 = { act: 6, side: 'b', lvl: 55, theme: 'highgardens', next: 'b6z5', prev: 'b6z3',
    layout: { mapdef: 'b6_highgardens', type: 'open', size: 58, seed: 6241, chests: 3 },
    packs: P(13, [['gardennymph', 3], ['peacock', 2], ['topiarybeast', 2], ['beeswarm', 3], ['bloomkeeper', 1]]), mini: null, boss: null, story: { enter: 'b6z4_enter', clear: 'b6z4_clear' }, music: 'waltz' };
  Z.b6z5 = { act: 6, side: 'b', lvl: 57, theme: 'sunken', next: 'b6z6', prev: 'b6z4',
    layout: { mapdef: 'b6_sunken', type: 'open', size: 58, seed: 6251, chests: 3 },
    packs: P(13, [['merfolk', 4], ['drownedpriest', 2], ['crabknight', 2], ['siren', 2], ['stormeel', 2]]), mini: 'mareth', boss: null, story: { enter: 'b6z5_enter', clear: 'b6z5_clear' }, music: 'graves' };
  Z.b6z6 = { act: 6, side: 'b', lvl: 58, theme: 'ziggurat', next: 'b6boss', prev: 'b6z5',
    layout: { mapdef: 'b6_ziggurat', type: 'open', size: 58, seed: 6261, chests: 3, mobScale: .6 },   // open terraces: thinner packs
    packs: P(13, [['templeguard', 4], ['sunpriest', 3], ['stonelion', 2], ['serpent', 2], ['idol', 1]]), mini: null, boss: null, story: { enter: 'b6z6_enter', clear: 'b6z6_clear' }, music: 'sovereign' };
  Z.b6boss = { act: 6, side: 'b', lvl: 60, theme: 'hurricane', next: 'b7camp', prev: 'b6z6',
    layout: { mapdef: 'b6_hurricane', type: 'open', size: 56, seed: 6271, bossR: 10, chests: 2 },
    packs: P(13, [['stormling', 3], ['thunderbird', 4], ['hailsprite', 3], ['cloudgiant', 1]]), mini: null, boss: 'stormgod', story: { enter: 'b6boss_enter', clear: 'b6boss_clear' }, music: 'sovereign' };
})();
