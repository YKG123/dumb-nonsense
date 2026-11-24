// Lanternwitch — ACT 5B "The Beast King" (B-side, levels 41-49): enemies, bosses, zones. Ids + numbers only (text: js/text/en_beastking.js).
// Rival #1: Brock the Beast King, a juiced-up werewolf gym bro (and the storm god's son). A rainy gothic Britain with muscle-bro
// energy. Town: the Granary (a farm town the wolves keep raiding; the bat familiar's first stop). The Scottish Highlands (weresheep,
// kelpies, highland bulls: not just wolves) -> Scarland (claw-scarred hills where the beastfolk packs fight) -> Rainy London (old
// streets, werewolves in waistcoats) -> the Slums (mini: the Mudlord) -> the Drain (culverts and catwalks high over the water) ->
// the Werewolf Den (home gym, steroid lab; mini: the Alpha Trainer) -> the Hockey Arena (act boss: the Beast King and his team).
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const BLOOD = ['#ff8a80', '#c82838', '#6a1020'], FUR = ['#c8b8a0', '#8a7860', '#40362a'], WOOL = ['#ffffff', '#d8d4c8', '#8a8478'], MUD = ['#a08860', '#6a5438', '#302414'],
    STONE = ['#c8c8d0', '#8a8a98', '#484858'], WATER = ['#c0e0f0', '#5a90b0', '#24485a'], TOXIC = ['#d0ff90', '#70c030', '#2a5a10'];
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });

  // ---------------------------------------------------------------- Scottish Highlands
  E.weresheep = { act: 5, spr: 'weresheep', ai: 'swarm', hp: .5, dmg: 1.1, sp: 3.2, r: .28, elem: 'phys', atk: { range: .6, cd: .7 }, xp: .55, loot: .45, aggro: 10, blood: WOOL };
  E.highlandbull = { act: 5, spr: 'highlandbull', ai: 'charger', hp: 2, dmg: .9, sp: 1.6, r: .5, elem: 'phys', heavy: true, atk: { range: 7.5, cd: 3.6, windup: .75, speed: 10.5, mult: 1.9 }, xp: 2, loot: 1.8, aggro: 8.5, blood: FUR };
  E.kelpie = { act: 5, spr: 'kelpie', ai: 'charger', hp: 1.1, dmg: 1.15, sp: 2.4, r: .4, elem: 'cold', res: { cold: 40 }, atk: { range: 7, cd: 3.2, windup: .6, speed: 12, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: WATER };
  E.haggis = { act: 5, spr: 'haggis', ai: 'exploder', hp: .55, dmg: 1, sp: 2.9, r: .28, elem: 'fire', atk: { fuse: .6, r: 1.7, mult: 1.9 }, xp: .6, loot: .5, aggro: 10, blood: BLOOD };
  E.piper = { act: 5, spr: 'piper', ai: 'caster', hp: .8, dmg: 1.1, sp: 1.6, r: .32, elem: 'shadow', res: { shadow: 30 }, atk: { range: 8.5, cd: 3, delay: 1, r: 1.5, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: BLOOD };
  E.moorwolf = { act: 5, spr: 'moorwolf', ai: 'melee', hp: 1, dmg: 1.15, sp: 2.6, r: .34, elem: 'phys', atk: { range: .7, cd: .85, windup: .22 }, xp: 1.1, loot: 1, aggro: 9.5, blood: FUR };
  // ---------------------------------------------------------------- Scarland (the beastfolk war)
  E.hyenaman = { act: 5, spr: 'hyenaman', ai: 'melee', hp: .95, dmg: 1.15, sp: 2.6, r: .32, elem: 'phys', atk: { range: .7, cd: .8, windup: .2 }, xp: 1.1, loot: 1, aggro: 10, blood: FUR };
  E.boarman = { act: 5, spr: 'boarman', ai: 'charger', hp: 1.6, dmg: 1, sp: 1.8, r: .44, elem: 'phys', heavy: true, atk: { range: 7, cd: 3.4, windup: .65, speed: 11, mult: 1.7 }, xp: 1.6, loot: 1.5, aggro: 9, blood: BLOOD };
  E.ratman = { act: 5, spr: 'ratman', ai: 'swarm', hp: .42, dmg: 1.1, sp: 3.5, r: .24, elem: 'shadow', atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 10.5, blood: BLOOD };
  E.werebear = { act: 5, spr: 'werebear', ai: 'melee', hp: 2.5, dmg: .74, sp: 1.2, r: .52, elem: 'phys', res: { cold: 25 }, heavy: true, atk: { range: 1.05, cd: 1.8, windup: .6 }, xp: 2.3, loot: 2.1, aggro: 8, blood: FUR };
  E.packshaman = { act: 5, spr: 'packshaman', ai: 'summoner', hp: 1.2, dmg: .8, sp: 1.4, r: .34, elem: 'shadow', res: { shadow: 30 }, atk: { cd: 5.5, summon: 'wolfpup', n: 3, max: 7 }, xp: 1.7, loot: 1.6, aggro: 9, blood: FUR };
  E.wolfpup = { act: 5, spr: 'wolfpup', ai: 'swarm', hp: .3, dmg: .9, sp: 3.6, r: .22, elem: 'phys', atk: { range: .5, cd: .7 }, xp: .25, loot: .15, aggro: 10.5, blood: FUR };
  // ---------------------------------------------------------------- Rainy London
  E.gentwolf = { act: 5, spr: 'gentwolf', ai: 'melee', hp: 1.15, dmg: 1.1, sp: 2.3, r: .34, elem: 'phys', atk: { range: .8, cd: .9, windup: .25 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: FUR };
  E.bobbywolf = { act: 5, spr: 'bobbywolf', ai: 'melee', hp: 1.4, dmg: 1, sp: 2, r: .36, elem: 'phys', res: { cold: 15 }, atk: { range: .8, cd: 1, windup: .3 }, xp: 1.3, loot: 1.2, aggro: 9, blood: FUR };
  E.sweep = { act: 5, spr: 'sweep', ai: 'lobber', hp: .9, dmg: 1, sp: 1.6, r: .3, elem: 'fire', res: { fire: 25 }, atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, blood: BLOOD };
  E.lamplighter = { act: 5, spr: 'lamplighter', ai: 'ranged', hp: .85, dmg: 1, sp: 1.9, r: .3, elem: 'fire', res: { fire: 30 }, atk: { range: 8, keep: 5, cd: 2.2, speed: 7.5, count: 1, spread: 0, mult: 1, gfx: GFX(['#fff0b0', '#ff9040', '#c03010'], 3, 'orb') }, xp: 1.1, loot: 1.1, aggro: 10, light: ['#ffb050', 18, .35], blood: BLOOD };
  E.stonewolf = { act: 5, spr: 'stonewolf', ai: 'leaper', hp: 1.2, dmg: 1.2, sp: 2.2, r: .36, elem: 'phys', res: { cold: 25, light: -20 }, atk: { range: 5.5, cd: 3, r: 1.2, mult: 1.35, air: .6 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: STONE };
  // ---------------------------------------------------------------- the Slums
  E.slumrat = { act: 5, spr: 'slumrat', ai: 'swarm', hp: .38, dmg: 1.1, sp: 3.6, r: .22, elem: 'shadow', atk: { range: .5, cd: .65 }, xp: .45, loot: .35, aggro: 10.5, blood: BLOOD };
  E.feraldog = { act: 5, spr: 'feraldog', ai: 'swarm', hp: .5, dmg: 1.15, sp: 3.3, r: .28, elem: 'phys', atk: { range: .55, cd: .7 }, xp: .55, loot: .45, aggro: 10.5, blood: FUR };
  E.scavenger = { act: 5, spr: 'scavenger', ai: 'ranged', hp: .85, dmg: 1, sp: 2, r: .3, elem: 'phys', atk: { range: 7.5, keep: 4.5, cd: 2.2, speed: 7, count: 2, spread: .25, mult: .65, gfx: GFX(['#e0d0b0', '#8a7860', '#40362a'], 3, 'shard') }, xp: 1.1, loot: 1.1, aggro: 9.5, blood: BLOOD };
  E.mudling = { act: 5, spr: 'mudling', ai: 'melee', hp: 1.3, dmg: 1, sp: 1.6, r: .36, elem: 'phys', res: { fire: 20, light: -15 }, atk: { range: .75, cd: 1, windup: .3 }, xp: 1.2, loot: 1.1, aggro: 9, onDeath: { pool: { r: 1.2, dur: 3, mult: .4 } }, blood: MUD };
  E.trashgolem = { act: 5, spr: 'trashgolem', ai: 'melee', hp: 2.4, dmg: .74, sp: 1.15, r: .5, elem: 'phys', heavy: true, atk: { range: 1, cd: 1.8, windup: .6 }, xp: 2.2, loot: 2.2, aggro: 8, blood: MUD };
  // ---------------------------------------------------------------- the Drain
  E.drainrunner = { act: 5, spr: 'drainrunner', ai: 'charger', hp: 1, dmg: 1.15, sp: 2.5, r: .34, elem: 'phys', atk: { range: 7, cd: 3.2, windup: .55, speed: 12.5, mult: 1.6 }, xp: 1.2, loot: 1.1, aggro: 10, blood: FUR };
  E.sewergator = { act: 5, spr: 'sewergator', ai: 'melee', hp: 2.3, dmg: .76, sp: 1.3, r: .5, elem: 'phys', res: { cold: 20 }, heavy: true, atk: { range: 1.05, cd: 1.7, windup: .55 }, xp: 2.1, loot: 1.9, aggro: 8.5, blood: WATER };
  E.drainslime = { act: 5, spr: 'drainslime', ai: 'lobber', hp: .9, dmg: 1, sp: 1.4, r: .32, elem: 'shadow', res: { shadow: 30 }, atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3.5, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, blood: TOXIC };
  E.pipewolf = { act: 5, spr: 'pipewolf', ai: 'ranged', hp: .9, dmg: 1, sp: 2.1, r: .32, elem: 'phys', atk: { range: 7.5, keep: 4.5, cd: 2.1, speed: 8, count: 1, spread: 0, mult: 1.1, gfx: GFX(['#e0e0e8', '#8a8a98', '#484858'], 2, 'shard') }, xp: 1.1, loot: 1.1, aggro: 10, blood: FUR };
  // ---------------------------------------------------------------- the Werewolf Den (gym + steroid lab)
  E.gymwolf = { act: 5, spr: 'gymwolf', ai: 'melee', hp: 1.3, dmg: 1.1, sp: 2.1, r: .38, elem: 'phys', atk: { range: .8, cd: .9, windup: .25 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: FUR };
  E.proteinbro = { act: 5, spr: 'proteinbro', ai: 'melee', hp: 2.6, dmg: .76, sp: 1.25, r: .52, elem: 'phys', heavy: true, atk: { range: 1.05, cd: 1.7, windup: .55 }, xp: 2.3, loot: 2.1, aggro: 8.5, blood: FUR };
  E.labwolf = { act: 5, spr: 'labwolf', ai: 'lobber', hp: .9, dmg: 1, sp: 1.5, r: .32, elem: 'shadow', res: { shadow: 30 }, atk: { range: 7.5, cd: 2.8, r: 1.3, mult: .8, pool: 3.5, poolMult: .5 }, xp: 1.2, loot: 1.2, aggro: 9, blood: TOXIC };
  E.juicehound = { act: 5, spr: 'juicehound', ai: 'swarm', hp: .5, dmg: 1.2, sp: 3.6, r: .26, elem: 'phys', atk: { range: .55, cd: .65 }, xp: .55, loot: .45, aggro: 10.5, blood: TOXIC };
  E.spotter = { act: 5, spr: 'spotter', ai: 'healer', hp: 1.1, dmg: .8, sp: 1.7, r: .34, elem: 'phys', atk: { cd: 4, heal: .15, r: 4 }, xp: 1.4, loot: 1.3, aggro: 9, blood: FUR };
  // ---------------------------------------------------------------- the Hockey Arena (the Beast King's team: a bit stronger than rares, js/bside.js 'party')
  E.hockeywolf = { act: 5, spr: 'hockeywolf', ai: 'charger', hp: 1, dmg: 1.1, sp: 2.6, r: .38, elem: 'cold', res: { cold: 30 }, atk: { range: 7, cd: 2.8, windup: .5, speed: 13, mult: 1.5 }, xp: 0, loot: 0, aggro: 20, surrender: true, blood: FUR };
  E.goaliewolf = { act: 5, spr: 'goaliewolf', ai: 'turret', hp: 1, dmg: 1, sp: 0, r: .5, elem: 'cold', res: { cold: 30, phys: 0 }, atk: { cd: 2.2, pattern: 'aim', count: 3, speed: 7.5, mult: .8, gfx: GFX(['#ffffff', '#202024', '#000000'], 3, 'orb') }, xp: 0, loot: 0, aggro: 20, surrender: true, blood: FUR };
  E.enforcerwolf = { act: 5, spr: 'enforcerwolf', ai: 'melee', hp: 1, dmg: 1.1, sp: 2, r: .46, elem: 'phys', heavy: true, atk: { range: 1, cd: 1.3, windup: .4 }, xp: 0, loot: 0, aggro: 20, surrender: true, blood: FUR };

  // ---------------------------------------------------------------- bosses
  // The Mudlord (lvl 46, slums miniboss): a hill of mud and junk risen out of the brown water.
  B.mudlord = { act: 5, boss: true, idle: 'heave', mini: true, spr: 'mudlord', hp: .36, dmg: 1, sp: 1.6, r: .7, elem: 'phys', res: { fire: 25, light: -20 },
    intro: 'mudlord_intro', outro: 'mudlord_outro',
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'toss', w: 3, cd: 2.4, obj: 'glob', col: 'phys', n: 4, r: 1.2, mult: 1.2, elem: 'phys', snd: 'retch', pool: { r: 1.3, dur: 5, mult: .45 } },
        { use: 'slam', w: 2, cd: 2.6, at: 'self', r: 2.8, delay: .9, mult: 2, elem: 'phys', shock: 1 },
        { use: 'summon', w: 1, cd: 3, id: 'mudling', n: 2, max: 4 } ] },
      { at: .5, say: 'boss.mudlord.p2', sp: 1.9, moves: [
        { use: 'burrow', w: 3, cd: 2.6, dur: 1.8, speed: 4.6, r: 2.2, delay: .75, mult: 2, elem: 'phys', ring: 10, ringMult: .55 },
        { use: 'spew', w: 2, cd: 2.6, windup: .85, dur: 1.4, cone: .55, len: 6.5, mult: .45, elem: 'phys', col: 'phys' },
        { use: 'summon', w: 1, cd: 2.8, id: 'trashgolem', n: 1, max: 2 } ] } ] };
  // The Alpha Trainer (lvl 47, den miniboss): the pack's personal trainer. Screams reps, throws plates.
  B.alphatrainer = { act: 5, boss: true, idle: 'breathe', mini: true, spr: 'alphatrainer', hp: .36, dmg: 1, sp: 2.3, r: .6, elem: 'phys', res: { phys: 0, cold: 15 },
    intro: 'trainer_intro', outro: 'trainer_outro',
    phases: [
      { at: 1, sp: 2.3, moves: [
        { use: 'toss', w: 3, cd: 2.2, obj: 'rock', col: 'phys', n: 3, r: 1.2, mult: 1.3, elem: 'phys', snd: 'shatter' },
        { use: 'flurry', w: 2, cd: 2.4, n: 2, windup: .55, speed: 14, len: 5.5, mult: 1.7 },
        { use: 'shield', w: 1, cd: 3, dur: 3, summon: { id: 'spotter', n: 1 } } ] },
      { at: .5, say: 'boss.alphatrainer.p2', sp: 2.6, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .85, dmgMult: 1.1 },
        { use: 'leap', w: 3, cd: 2.2, windup: .45, air: .7, h: 3, r: 2.4, mult: 2.4, elem: 'phys' },
        { use: 'summon', w: 1, cd: 2.8, id: 'juicehound', n: 3, max: 6 } ] } ] };
  // BROCK, THE BEAST KING (lvl 49, act boss, the Hockey Arena): a juiced werewolf in a captain's jersey, with his team on the ice.
  B.beastking = { act: 5, boss: true, idle: 'breathe', mini: false, spr: 'boss_beastking', hp: 1, dmg: 1, sp: 2.4, r: .7, elem: 'phys', res: { phys: 0, cold: 30, fire: -15 },
    laugh: { snd: 'roar', col: '#ff8040', p: .2 }, intro: 'bk_intro', outro: 'bk_outro',
    phases: [
      { at: 1, sp: 2.4, moves: [
        { use: 'party', w: 0, once: true, ids: ['hockeywolf', 'hockeywolf', 'enforcerwolf', 'goaliewolf'], hp: .075, link: .25, dmg: .85 },
        { use: 'charge', w: 3, cd: 2.3, windup: .6, speed: 13, mult: 2, trail: { elem: 'cold', dur: 3, mult: .5 } },
        { use: 'volley', w: 2, cd: 2, n: 3, spread: .3, speed: 9, mult: .8, elem: 'phys', bursts: 2, gap: .3 },
        { use: 'slam', w: 2, cd: 2.6, at: 'player', r: 2, delay: .85, mult: 2.1, elem: 'phys' } ] },
      { at: .66, say: 'boss.beastking.p2', sp: 2.7, moves: [
        { use: 'flurry', w: 3, cd: 2.3, n: 3, windup: .5, speed: 15, len: 5.5, mult: 1.7 },
        { use: 'pounce', w: 2, cd: 2.4, n: 3, windup: .45, air: .5, r: 1.7, mult: 1.9, elem: 'phys' },
        { use: 'ring', w: 1, cd: 2.4, n: 18, speed: 4.6, mult: .7, elem: 'cold', rings: 2, gap: .5, twist: .2 },
        { use: 'party', w: 1, cd: 3, ids: ['hockeywolf', 'hockeywolf'], hp: .05, link: .25, dmg: .85 } ] },
      { at: .33, say: 'boss.beastking.p3', sp: 3, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .8, dmgMult: 1.15 },
        { use: 'leap', w: 3, cd: 2.2, windup: .45, air: .65, h: 3.5, r: 2.6, mult: 2.6, elem: 'phys', pool: { r: 1.8, dur: 5, mult: .5 } },
        { use: 'flurry', w: 2, cd: 2.2, n: 4, windup: .45, speed: 16, len: 5.5, mult: 1.7 },
        { use: 'wall', w: 2, cd: 3, gapW: 3, speed: 4.4, mult: 2.2, elem: 'cold', dir: 'aim' },
        { use: 'nova', w: 1, cd: 2.6, speed: 5, width: .8, mult: 2, elem: 'phys', n: 2, gap: .8 } ] } ] };

  // ---------------------------------------------------------------- zones (route B)
  // camp npcs from here on: Gil (vendor), Neve (lore), Bram (enthralled: a second vendor, his old stock), Odile (enthralled: lore)
  const NPCS = tag => [{ id: 'gil', role: 'vendor', dlg: 'gil_' + tag }, { id: 'neve', role: 'talk', dlg: 'neve_' + tag }, { id: 'bram', role: 'vendor', dlg: 'bram_' + tag }, { id: 'odile', role: 'talk', dlg: 'odile_' + tag }];
  const P = (n, table) => ({ n, size: [3, 6], table, magic: .14, rare: .04 });
  Z.b5camp = { act: 5, side: 'b', lvl: 41, theme: 'granary', next: 'b5z1', prev: 'b4boss', camp: true,
    layout: { type: 'camp', size: 30, seed: 5201, radius: 7.5 }, packs: null, mini: null, boss: null, story: { enter: 'b5camp_enter', clear: null }, music: 'hearth', npcs: NPCS('b5') };
  Z.b5z1 = { act: 5, side: 'b', lvl: 41, theme: 'highland', next: 'b5z2', prev: 'b5camp',
    layout: { mapdef: 'b5_highland', type: 'open', size: 58, seed: 5211, chests: 3 },
    packs: P(13, [['weresheep', 4], ['highlandbull', 2], ['kelpie', 2], ['haggis', 2], ['piper', 2], ['moorwolf', 2]]), mini: null, boss: null, story: { enter: 'b5z1_enter', clear: 'b5z1_clear' }, music: 'dusk' };
  Z.b5z2 = { act: 5, side: 'b', lvl: 43, theme: 'scarland', next: 'b5z3', prev: 'b5z1',
    layout: { mapdef: 'b5_scarland', type: 'open', size: 58, seed: 5221, chests: 3 },
    packs: P(13, [['hyenaman', 4], ['boarman', 2], ['ratman', 3], ['werebear', 1], ['packshaman', 2]]), mini: null, boss: null, story: { enter: 'b5z2_enter', clear: 'b5z2_clear' }, music: 'graves' };
  Z.b5z3 = { act: 5, side: 'b', lvl: 44, theme: 'london', next: 'b5z4', prev: 'b5z2',
    layout: { mapdef: 'b5_london', type: 'open', size: 58, seed: 5231, chests: 3 },
    packs: P(13, [['gentwolf', 4], ['bobbywolf', 3], ['sweep', 2], ['lamplighter', 2], ['stonewolf', 2]]), mini: null, boss: null, story: { enter: 'b5z3_enter', clear: 'b5z3_clear' }, music: 'waltz' };
  Z.b5z4 = { act: 5, side: 'b', lvl: 45, theme: 'slums', next: 'b5z5', prev: 'b5z3',
    layout: { mapdef: 'b5_slums', type: 'open', size: 56, seed: 5241, chests: 3 },
    packs: P(13, [['slumrat', 4], ['feraldog', 3], ['scavenger', 3], ['mudling', 2], ['trashgolem', 1]]), mini: 'mudlord', boss: null, story: { enter: 'b5z4_enter', clear: 'b5z4_clear' }, music: 'graves' };
  Z.b5z5 = { act: 5, side: 'b', lvl: 46, theme: 'drain', next: 'b5z6', prev: 'b5z4',
    layout: { mapdef: 'b5_drain', type: 'path', size: 58, seed: 5251, chests: 3 },
    packs: P(12, [['drainrunner', 3], ['sewergator', 2], ['drainslime', 2], ['pipewolf', 3], ['slumrat', 2]]), mini: null, boss: null, story: { enter: 'b5z5_enter', clear: 'b5z5_clear' }, music: 'dusk' };
  Z.b5z6 = { act: 5, side: 'b', lvl: 47, theme: 'wolfden', next: 'b5boss', prev: 'b5z5',
    layout: { mapdef: 'b5_wolfden', type: 'rooms', size: 56, seed: 5261, chests: 3 },
    packs: P(13, [['gymwolf', 4], ['proteinbro', 2], ['labwolf', 2], ['juicehound', 3], ['spotter', 1]]), mini: 'alphatrainer', boss: null, story: { enter: 'b5z6_enter', clear: 'b5z6_clear' }, music: 'redmoon' };
  Z.b5boss = { act: 5, side: 'b', lvl: 49, theme: 'hockey', next: 'b6camp', prev: 'b5z6',
    layout: { mapdef: 'b5_hockey', type: 'rooms', size: 54, seed: 5271, bossR: 11, chests: 2 },
    packs: P(12, [['gymwolf', 3], ['juicehound', 3], ['bobbywolf', 2], ['gentwolf', 2]]), mini: null, boss: 'beastking', story: { enter: 'b5boss_enter', clear: 'b5boss_clear' }, music: 'sovereign' };
})();
