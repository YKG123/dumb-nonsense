// Lanternwitch — ACT 4B "Time Off" (B-side, levels 31-40): enemies, bosses, zones. Ids + numbers only (text: js/text/en_timeoff.js).
// The vampire lord gives his new thrall the week off; she travels with Neve (the maid thrall). Town: the Airport. Paradise (a prismatic
// beach) -> the Aquarium (glass tanks, stairs up to the lake) -> the Golf Course (three real holes) -> the Christmas Village (mini: the
// Mall Santa) -> the Balloon Festival (paper lanterns at night; mini: the Balloon Dog) -> Arc-en-Ciel Avenue (the rainbow road over the
// clouds) -> Grandma's House (two floors; act boss: THE INTERVENTION — Cinder, with Bram and Odile linked to her. Cinder dies, Bram
// and Odile are enthralled).
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const BLOOD = ['#ff8a80', '#c82838', '#6a1020'], SHELL = ['#ffb090', '#e05030', '#802010'], WATER = ['#e0f8ff', '#80c8f0', '#3070b0'],
    GRASS = ['#d0f0a0', '#70b040', '#305818'], SNOW = ['#ffffff', '#c8d8f0', '#7890b8'], CANDY = ['#ffe0f0', '#ff80c0', '#a03070'], DUST = ['#e8e0d0', '#a09888', '#585048'],
    YARN = ['#ffc0d0', '#d06080', '#702040'], PRISM = ['#ffffff', '#c0a0ff', '#6040c0'];
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });

  // ---------------------------------------------------------------- Paradise (the beach)
  E.crab = { act: 4, spr: 'crab', ai: 'swarm', hp: .42, dmg: 1.1, sp: 3.4, r: .24, elem: 'phys', atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 10, blood: SHELL };
  E.seagull = { act: 4, spr: 'seagull', ai: 'swarm', hp: .38, dmg: 1.1, sp: 3.8, r: .24, elem: 'phys', fly: 9, atk: { range: .55, cd: .7 }, xp: .45, loot: .35, aggro: 11, blood: ['#ffffff', '#c8c8d0', '#606070'] };
  E.tourist = { act: 4, spr: 'tourist', ai: 'melee', hp: 1.1, dmg: 1.05, sp: 2, r: .34, elem: 'fire', res: { fire: 20, cold: -15 }, atk: { range: .7, cd: .9, windup: .25 }, xp: 1.1, loot: 1.1, aggro: 9, blood: BLOOD };
  E.jellyfish = { act: 4, spr: 'jellyfish', ai: 'phaser', hp: .8, dmg: 1.15, sp: 1.9, r: .3, elem: 'light', res: { light: 40 }, fly: 6, atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.1, loot: 1, aggro: 9.5, light: ['#f0a0ff', 16, .35], blood: WATER };
  E.coconutcrab = { act: 4, spr: 'coconutcrab', ai: 'melee', hp: 2.3, dmg: .74, sp: 1.25, r: .48, elem: 'phys', res: { cold: 20 }, heavy: true, atk: { range: 1, cd: 1.7, windup: .55 }, xp: 2.1, loot: 1.9, aggro: 8, blood: SHELL };
  E.lifeguard = { act: 4, spr: 'lifeguard', ai: 'ranged', hp: .85, dmg: 1, sp: 2.1, r: .3, elem: 'cold', atk: { range: 8, keep: 5, cd: 2.2, speed: 7.5, count: 1, spread: 0, mult: 1, gfx: GFX(['#fff0f0', '#ff6060', '#c02020'], 3, 'orb') }, xp: 1.1, loot: 1.1, aggro: 10, blood: BLOOD };
  // ---------------------------------------------------------------- Aquarium
  E.penguin = { act: 4, spr: 'penguin', ai: 'swarm', hp: .45, dmg: 1.1, sp: 3.3, r: .25, elem: 'cold', res: { cold: 30 }, atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 10.5, blood: SNOW };
  E.octopus = { act: 4, spr: 'octopus', ai: 'summoner', hp: 1.3, dmg: .8, sp: 1.3, r: .4, elem: 'shadow', res: { shadow: 30 }, atk: { cd: 5.5, summon: 'piranha', n: 2, max: 6 }, xp: 1.7, loot: 1.6, aggro: 9, blood: ['#e0c0ff', '#a050c0', '#502060'] };
  E.piranha = { act: 4, spr: 'piranha', ai: 'swarm', hp: .35, dmg: 1.15, sp: 3.6, r: .22, elem: 'phys', fly: 5, atk: { range: .5, cd: .65 }, xp: .4, loot: .3, aggro: 10.5, blood: WATER };
  E.eel = { act: 4, spr: 'eel', ai: 'charger', hp: 1, dmg: 1.15, sp: 2.4, r: .32, elem: 'light', res: { light: 40 }, atk: { range: 7, cd: 3.2, windup: .6, speed: 12, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 9.5, light: ['#f8ec70', 14, .3], blood: WATER };
  E.diver = { act: 4, spr: 'diver', ai: 'ranged', hp: .9, dmg: 1, sp: 1.8, r: .32, elem: 'phys', atk: { range: 8, keep: 5, cd: 2.3, speed: 9, count: 1, spread: 0, mult: 1.1, gfx: GFX(['#ffffff', '#b8b0a0', '#6a6258'], 2, 'shard') }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: BLOOD };
  E.sharkman = { act: 4, spr: 'sharkman', ai: 'melee', hp: 2.3, dmg: .76, sp: 1.35, r: .48, elem: 'phys', res: { cold: 25 }, heavy: true, atk: { range: 1, cd: 1.6, windup: .5 }, xp: 2.1, loot: 1.9, aggro: 8.5, blood: WATER };
  // ---------------------------------------------------------------- Golf Course
  E.golfer = { act: 4, spr: 'golfer', ai: 'ranged', hp: .85, dmg: 1, sp: 1.9, r: .3, elem: 'phys', atk: { range: 9, keep: 6, cd: 2.2, speed: 9, count: 1, spread: 0, mult: 1.1, gfx: GFX(['#ffffff', '#e8e8e8', '#a0a0a0'], 2, 'orb') }, xp: 1.1, loot: 1.1, aggro: 10, blood: BLOOD };
  E.golfcart = { act: 4, spr: 'golfcart', ai: 'charger', hp: 1.4, dmg: 1.05, sp: 1.8, r: .44, elem: 'phys', heavy: true, atk: { range: 7.5, cd: 3.4, windup: .65, speed: 11, mult: 1.7 }, xp: 1.4, loot: 1.3, aggro: 9, blood: DUST };
  E.gopher = { act: 4, spr: 'gopher', ai: 'leaper', hp: .9, dmg: 1.2, sp: 2.4, r: .3, elem: 'phys', atk: { range: 5.5, cd: 2.8, r: 1.1, mult: 1.3, air: .5 }, xp: 1.1, loot: 1, aggro: 9.5, blood: ['#d0a070', '#8a5a30', '#40280c'] };
  E.caddie = { act: 4, spr: 'caddie', ai: 'healer', hp: 1, dmg: .8, sp: 1.7, r: .3, elem: 'phys', atk: { cd: 4, heal: .15, r: 4 }, xp: 1.4, loot: 1.3, aggro: 9, blood: BLOOD };
  E.sprinkler = { act: 4, spr: 'sprinkler', ai: 'turret', hp: 1.4, dmg: .9, sp: 0, r: .34, elem: 'cold', res: { cold: 40 }, atk: { cd: 2.4, pattern: 'ring', count: 10, speed: 4.5, mult: .7, gfx: GFX(WATER, 2, 'orb') }, xp: 1.3, loot: 1.4, aggro: 9, blood: WATER };
  // ---------------------------------------------------------------- Christmas Village
  E.gingerbread = { act: 4, spr: 'gingerbread', ai: 'swarm', hp: .42, dmg: 1.1, sp: 3.5, r: .24, elem: 'phys', res: { fire: -25 }, atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 10.5, blood: ['#f0c080', '#b07030', '#603810'] };
  E.elf = { act: 4, spr: 'elf', ai: 'ranged', hp: .8, dmg: 1, sp: 2.2, r: .28, elem: 'cold', res: { cold: 30 }, atk: { range: 8, keep: 5, cd: 2.1, speed: 7.5, count: 2, spread: .2, mult: .65, gfx: GFX(SNOW, 3, 'orb') }, xp: 1.1, loot: 1.1, aggro: 10, blood: BLOOD };
  E.nutcracker = { act: 4, spr: 'nutcracker', ai: 'melee', hp: 1.3, dmg: 1.05, sp: 1.8, r: .34, elem: 'phys', res: { cold: 20 }, atk: { range: .8, cd: 1, windup: .3 }, xp: 1.3, loot: 1.2, aggro: 9, blood: ['#ffe080', '#c02030', '#401010'] };
  E.snowman = { act: 4, spr: 'snowman', ai: 'turret', hp: 1.5, dmg: .9, sp: 0, r: .4, elem: 'cold', res: { cold: 50, fire: -30 }, atk: { cd: 2.6, pattern: 'aim', count: 3, speed: 6.5, mult: .8, gfx: GFX(SNOW, 3, 'orb') }, xp: 1.5, loot: 1.6, aggro: 9, blood: SNOW };
  E.reindeer = { act: 4, spr: 'reindeer', ai: 'charger', hp: 1.2, dmg: 1.1, sp: 2.4, r: .4, elem: 'phys', atk: { range: 7, cd: 3.3, windup: .6, speed: 12, mult: 1.6 }, xp: 1.4, loot: 1.3, aggro: 9.5, blood: BLOOD };
  // ---------------------------------------------------------------- Balloon Festival (night)
  E.balloonanimal = { act: 4, spr: 'balloonanimal', ai: 'swarm', hp: .38, dmg: 1.1, sp: 3.5, r: .25, elem: 'phys', fly: 6, atk: { range: .55, cd: .7 }, xp: .45, loot: .35, aggro: 10.5, onDeath: { explode: { r: 1.2, mult: .5 } }, blood: CANDY };
  E.clown = { act: 4, spr: 'clown', ai: 'melee', hp: 1.15, dmg: 1.05, sp: 2.1, r: .34, elem: 'phys', atk: { range: .7, cd: .9, windup: .25 }, xp: 1.1, loot: 1.1, aggro: 9, blood: BLOOD };
  E.lanternspirit = { act: 4, spr: 'lanternspirit', ai: 'phaser', hp: .8, dmg: 1.15, sp: 2, r: .3, elem: 'fire', res: { fire: 40 }, fly: 8, atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.1, loot: 1, aggro: 9.5, light: ['#ff9040', 28, .5], blood: ['#fff0b0', '#ff9040', '#a03010'] };
  E.fireworker = { act: 4, spr: 'fireworker', ai: 'lobber', hp: .95, dmg: 1, sp: 1.5, r: .32, elem: 'fire', res: { fire: 30 }, atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 2.5, poolMult: .5 }, xp: 1.2, loot: 1.2, aggro: 9, blood: BLOOD };
  E.hotairballoon = { act: 4, spr: 'hotairballoon', ai: 'turret', hp: 1.6, dmg: .9, sp: 0, r: .45, elem: 'fire', res: { fire: 30 }, fly: 12, atk: { cd: 2.8, pattern: 'burst', count: 6, speed: 5, mult: .75, gfx: GFX(['#fff0b0', '#ff9040', '#c03010'], 3, 'orb') }, xp: 1.5, loot: 1.6, aggro: 10, light: ['#ff9040', 30, .5], blood: CANDY };
  // ---------------------------------------------------------------- Arc-en-Ciel Avenue (the rainbow road over the clouds)
  E.unicorn = { act: 4, spr: 'unicorn', ai: 'charger', hp: 1.2, dmg: 1.1, sp: 2.5, r: .4, elem: 'light', res: { light: 30 }, atk: { range: 7.5, cd: 3.2, windup: .6, speed: 12.5, mult: 1.6 }, xp: 1.4, loot: 1.3, aggro: 9.5, blood: PRISM };
  E.prismsprite = { act: 4, spr: 'prismsprite', ai: 'caster', hp: .75, dmg: 1.1, sp: 1.6, r: .3, elem: 'light', res: { light: 40 }, fly: 8, atk: { range: 8, cd: 3, delay: .95, r: 1.4, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5, light: ['#e0c0ff', 18, .4], blood: PRISM };
  E.cloudsheep = { act: 4, spr: 'cloudsheep', ai: 'melee', hp: 1.4, dmg: .95, sp: 1.6, r: .38, elem: 'cold', res: { cold: 30 }, atk: { range: .8, cd: 1.1, windup: .35 }, xp: 1.3, loot: 1.2, aggro: 8.5, blood: SNOW };
  E.rainbowslime = { act: 4, spr: 'rainbowslime', ai: 'swarm', hp: .5, dmg: 1.05, sp: 3, r: .28, elem: 'light', atk: { range: .55, cd: .75 }, xp: .55, loot: .45, aggro: 10, onDeath: { pool: { r: 1, dur: 2.5, mult: .35 } }, blood: PRISM };
  // ---------------------------------------------------------------- Grandma's House (two floors)
  E.housecat = { act: 4, spr: 'housecat', ai: 'swarm', hp: .42, dmg: 1.1, sp: 3.6, r: .24, elem: 'phys', atk: { range: .55, cd: .65 }, xp: .5, loot: .4, aggro: 10.5, blood: BLOOD };
  E.yarngolem = { act: 4, spr: 'yarngolem', ai: 'melee', hp: 2.3, dmg: .74, sp: 1.2, r: .48, elem: 'phys', res: { fire: -25 }, heavy: true, atk: { range: 1, cd: 1.7, windup: .55 }, xp: 2.1, loot: 1.9, aggro: 8, blood: YARN };
  E.cuckoo = { act: 4, spr: 'cuckoo', ai: 'turret', hp: 1.4, dmg: .9, sp: 0, r: .36, elem: 'phys', atk: { cd: 2.5, pattern: 'aim', count: 3, speed: 6.5, mult: .8, gfx: GFX(['#ffffff', '#f0d070', '#a07020'], 2, 'shard') }, xp: 1.4, loot: 1.5, aggro: 9, blood: DUST };
  E.dustball = { act: 4, spr: 'dustball', ai: 'swarm', hp: .35, dmg: 1, sp: 3.6, r: .22, elem: 'phys', atk: { range: .5, cd: .7 }, xp: .4, loot: .3, aggro: 10.5, blood: DUST };
  E.porcelaindoll = { act: 4, spr: 'porcelaindoll', ai: 'phaser', hp: .85, dmg: 1.2, sp: 2.1, r: .3, elem: 'shadow', res: { shadow: 35 }, atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5, blood: ['#ffffff', '#e0d0d8', '#806070'] };
  // the intervention: Bram and Odile fight beside Cinder, their damage taken feeds her bar (linked, js/bside.js 'party')
  E.int_bram = { act: 4, spr: 'int_bram', ai: 'ranged', hp: 1, dmg: 1, sp: 1.8, r: .34, elem: 'phys', atk: { range: 8, keep: 4.5, cd: 1.8, speed: 7.5, count: 3, spread: .35, mult: .55, gfx: GFX(['#fff0d0', '#c09060', '#604020'], 3, 'orb') }, xp: 0, loot: 0, aggro: 20, surrender: true, blood: BLOOD };
  E.int_odile = { act: 4, spr: 'int_odile', ai: 'caster', hp: 1, dmg: 1, sp: 1.6, r: .32, elem: 'light', atk: { range: 9, cd: 2.6, delay: .9, r: 1.5, mult: 1.4, count: 2 }, xp: 0, loot: 0, aggro: 20, light: ['#fff0b0', 22, .35], surrender: true, blood: BLOOD };

  // ---------------------------------------------------------------- bosses
  // The Mall Santa (lvl 35, Christmas Village miniboss): sack of coal, sleigh bells, a very fake beard.
  B.mallsanta = { act: 4, boss: true, idle: 'heave', mini: true, spr: 'mallsanta', hp: .34, dmg: 1, sp: 1.9, r: .6, elem: 'cold', res: { cold: 40, fire: -15 }, laugh: { snd: 'laugh', col: '#ff6060', p: .25 },
    intro: 'santa_intro', outro: 'santa_outro',
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'toss', w: 3, cd: 2.4, obj: 'rock', col: 'phys', n: 4, r: 1.1, mult: 1.2, elem: 'fire', snd: 'shatter', pool: { r: 1.1, dur: 4, mult: .4 } },
        { use: 'ring', w: 2, cd: 2.4, n: 14, speed: 4.4, mult: .7, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'gingerbread', n: 4, max: 8 } ] },
      { at: .5, say: 'boss.mallsanta.p2', sp: 2.2, moves: [
        { use: 'charge', w: 3, cd: 2.4, windup: .7, speed: 12, mult: 2, trail: { elem: 'cold', dur: 3, mult: .5 } },
        { use: 'rain', w: 2, cd: 2.6, n: 8, r: 1.2, delay: 1, spreadR: 5, dur: 2, mult: 1.4, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 2.8, id: 'reindeer', n: 2, max: 3 } ] } ] };
  // The Balloon Dog (lvl 37, festival miniboss): a giant twisted balloon animal. Bounces, squeaks, pops into smaller dogs.
  B.balloondog = { act: 4, boss: true, idle: 'float', mini: true, spr: 'balloondog', hp: .34, dmg: 1, sp: 2.2, r: .65, elem: 'phys', res: { phys: 0, fire: -20 },
    intro: 'bdog_intro', outro: 'bdog_outro',
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'leap', w: 3, cd: 2.4, windup: .45, air: .7, h: 3, r: 2.2, mult: 2.2, elem: 'phys' },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .7, speed: 6, mult: .7, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'balloonanimal', n: 4, max: 8 } ] },
      { at: .5, say: 'boss.balloondog.p2', sp: 2.6, moves: [
        { use: 'pounce', w: 3, cd: 2.2, n: 3, windup: .45, air: .5, r: 1.6, mult: 1.8, elem: 'phys' },
        { use: 'ring', w: 2, cd: 2.4, n: 16, speed: 4.6, mult: .7, elem: 'fire', rings: 2, gap: .5, twist: .2 },
        { use: 'summon', w: 1, cd: 2.6, id: 'balloonanimal', n: 5, max: 10 } ] } ] };
  // THE INTERVENTION (lvl 40, act boss, Grandma's House): Cinder, grown huge and furious, with Bram and Odile beside her (linked).
  B.intervention = { act: 4, boss: true, idle: 'flicker', mini: false, spr: 'boss_cinder', hp: 1, dmg: 1, sp: 2.2, r: .6, elem: 'fire', res: { fire: 50, cold: -20 },
    intro: 'int_intro', outro: 'int_outro',
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'party', w: 0, once: true, ids: ['int_bram', 'int_odile'], hp: .14, link: .5, dmg: .8 },
        { use: 'volley', w: 3, cd: 2, n: 5, spread: .55, speed: 7, mult: .7, elem: 'fire' },
        { use: 'meteor', w: 2, cd: 2.6, n: 2, gap: .45, delay: 1.4, r: 2.2, mult: 2.4, elem: 'fire', pool: { dur: 6, mult: .5 } },
        { use: 'orbs', w: 1, cd: 2.6, n: 3, speed: 2.5, life: 6, mult: 1, elem: 'fire' } ] },
      { at: .66, say: 'boss.intervention.p2', sp: 2.5, moves: [
        { use: 'nova', w: 0, once: true, speed: 5, width: .8, mult: 2, elem: 'fire', n: 2, gap: .8 },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 6, speed: 4.5, dur: 3, mult: .6, elem: 'fire' },
        { use: 'brand', w: 2, cd: 2.6, follow: 2.2, lock: .6, r: 2, mult: 2.2, elem: 'fire' },
        { use: 'chase', w: 2, cd: 2.4, n: 5, gap: .4, r: 1.1, delay: .6, mult: 1.5, elem: 'fire' },
        { use: 'volley', w: 2, cd: 1.8, n: 7, spread: .8, speed: 7, mult: .7, elem: 'fire' } ] },
      { at: .33, say: 'boss.intervention.p3', sp: 2.8, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'pull', w: 2, cd: 2.8, dur: 1.8, str: 2.1, elem: 'fire', then: { use: 'nova', n: 2, speed: 5, mult: 1.8, elem: 'fire', gap: .7 } },
        { use: 'meteor', w: 2, cd: 2.4, n: 4, gap: .4, delay: 1.3, r: 2.4, mult: 2.4, elem: 'fire', pool: { dur: 6, mult: .55 } },
        { use: 'beam', w: 2, cd: 3.2, beams: 3, len: 9, dur: 2.8, rotSpeed: 1.1, windup: 1, mult: 1.6, elem: 'fire' },
        { use: 'spiral', w: 1, cd: 3, arms: 4, rate: 7, speed: 4.6, dur: 3.5, mult: .6, elem: 'fire' } ] } ] };

  // ---------------------------------------------------------------- zones (route B)
  const NPCS = tag => [{ id: 'gil', role: 'vendor', dlg: 'gil_' + tag }, { id: 'neve', role: 'talk', dlg: 'neve_' + tag }];
  const P = (n, table) => ({ n, size: [3, 6], table, magic: .14, rare: .04 });
  Z.b4camp = { act: 4, side: 'b', lvl: 31, theme: 'airport', next: 'b4z1', prev: 'b3boss', camp: true,
    layout: { type: 'camp', size: 30, seed: 4201, radius: 7 }, packs: null, mini: null, boss: null, story: { enter: 'b4camp_enter', clear: null }, music: 'hearth', npcs: NPCS('b4') };
  Z.b4z1 = { act: 4, side: 'b', lvl: 31, theme: 'paradise', next: 'b4z2', prev: 'b4camp',
    layout: { mapdef: 'b4_paradise', type: 'open', size: 56, seed: 4211, chests: 3 },
    packs: P(13, [['crab', 4], ['seagull', 3], ['tourist', 3], ['jellyfish', 2], ['coconutcrab', 1], ['lifeguard', 2]]), mini: null, boss: null, story: { enter: 'b4z1_enter', clear: 'b4z1_clear' }, music: 'dusk' };
  Z.b4z2 = { act: 4, side: 'b', lvl: 33, theme: 'aquarium', next: 'b4z3', prev: 'b4z1',
    layout: { mapdef: 'b4_aquarium', type: 'rooms', size: 54, seed: 4221, chests: 3 },
    packs: P(13, [['penguin', 4], ['octopus', 1], ['eel', 2], ['diver', 3], ['sharkman', 1]]), mini: null, boss: null, story: { enter: 'b4z2_enter', clear: 'b4z2_clear' }, music: 'waltz' };
  Z.b4z3 = { act: 4, side: 'b', lvl: 34, theme: 'golf', next: 'b4z4', prev: 'b4z2',
    layout: { mapdef: 'b4_golf', type: 'open', size: 60, seed: 4231, chests: 3 },
    packs: P(13, [['golfer', 4], ['golfcart', 2], ['gopher', 3], ['caddie', 1], ['sprinkler', 1]]), mini: null, boss: null, story: { enter: 'b4z3_enter', clear: 'b4z3_clear' }, music: 'dusk' };
  Z.b4z4 = { act: 4, side: 'b', lvl: 35, theme: 'xmas', next: 'b4z5', prev: 'b4z3',
    layout: { mapdef: 'b4_xmas', type: 'open', size: 56, seed: 4241, chests: 3 },
    packs: P(13, [['gingerbread', 4], ['elf', 3], ['nutcracker', 3], ['snowman', 1], ['reindeer', 2]]), mini: 'mallsanta', boss: null, story: { enter: 'b4z4_enter', clear: 'b4z4_clear' }, music: 'waltz' };
  Z.b4z5 = { act: 4, side: 'b', lvl: 37, theme: 'festival', next: 'b4z6', prev: 'b4z4',
    layout: { mapdef: 'b4_festival', type: 'open', size: 56, seed: 4251, chests: 3 },
    packs: P(13, [['balloonanimal', 4], ['clown', 3], ['lanternspirit', 2], ['fireworker', 2], ['hotairballoon', 1]]), mini: 'balloondog', boss: null, story: { enter: 'b4z5_enter', clear: 'b4z5_clear' }, music: 'waltz' };
  Z.b4z6 = { act: 4, side: 'b', lvl: 38, theme: 'rainbow', next: 'b4boss', prev: 'b4z5',
    layout: { mapdef: 'b4_rainbow', type: 'path', size: 56, seed: 4261, chests: 3 },
    packs: P(12, [['unicorn', 3], ['prismsprite', 3], ['cloudsheep', 3], ['rainbowslime', 3]]), mini: null, boss: null, story: { enter: 'b4z6_enter', clear: 'b4z6_clear' }, music: 'dusk' };
  Z.b4boss = { act: 4, side: 'b', lvl: 40, theme: 'grandma', next: 'b5camp', prev: 'b4z6',
    layout: { type: 'tower', size: 70, seed: 4271, floors: 2, floor: 36 },
    packs: P(13, [['housecat', 4], ['yarngolem', 2], ['cuckoo', 1], ['dustball', 3], ['porcelaindoll', 2]]), mini: null, boss: 'intervention', story: { enter: 'b4boss_enter', clear: 'b4boss_clear' }, music: 'sovereign' };
})();
