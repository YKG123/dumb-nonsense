// Lanternwitch — ACT 4 "The Darkened Suburbs" (levels 31-40): enemies, bosses, zones. Ids + numbers only (text: js/text/en_suburbs.js).
// Town: a boarded-up house in the dark suburbs. Lost Subdivision (street grid, night creatures) -> Sascha Manor (zombie catgirl
// maids, miniboss) -> Kitty Crypt (feral cat-undead, boss: Lady Sascha) -> the Letter Factory (giant colourful letters) ->
// Assembly Line (two lanes, crossovers, debris) -> Netsu Networks (office tower: floors joined by stairs, fire elementals, boss on top).
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const BLOOD = ['#ee3a4a', '#9c1c32', '#50122a'], NIGHT = ['#9a8ab8', '#4a3a6a', '#1a1428'], PALE = ['#e8e0e8', '#a898b0', '#584868'],
    OIL = ['#5a5a6a', '#2a2a36', '#101018'], PAINT = ['#ff6070', '#40b0ff', '#ffe040'], EMBER = ['#ffe0a0', '#ff8a40', '#a02810'];

  // ---------------------------------------------------------------- Lost Subdivision
  E.streetghoul = { act: 4, spr: 'streetghoul', ai: 'melee', hp: 1, dmg: 1.05, sp: 1.9, r: .32, elem: 'phys', res: { fire: -15 },
    atk: { range: .65, cd: .9, windup: .28 }, xp: 1, loot: 1, aggro: 8.5, blood: BLOOD };
  E.skinwalker = { act: 4, spr: 'skinwalker', ai: 'charger', hp: 1.1, dmg: 1.15, sp: 2.6, r: .36, elem: 'shadow', res: { shadow: 35 },
    atk: { range: 7, cd: 3.2, windup: .65, speed: 12, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 10, blood: NIGHT };
  E.porchmoth = { act: 4, spr: 'porchmoth', ai: 'swarm', hp: .4, dmg: 1.1, sp: 3.2, r: .24, elem: 'light', fly: 9,
    atk: { range: .6, cd: .8 }, xp: .5, loot: .4, aggro: 10, light: ['#fff0a0', 14, .35], blood: PALE };
  E.nightdog = { act: 4, spr: 'nightdog', ai: 'swarm', hp: .5, dmg: 1.15, sp: 3.4, r: .27, elem: 'phys',
    atk: { range: .6, cd: .75 }, xp: .6, loot: .5, aggro: 10, blood: BLOOD };
  E.lurkerneighbour = { act: 4, spr: 'neighbour', ai: 'ranged', hp: .85, dmg: 1, sp: 1.6, r: .3, elem: 'shadow', res: { shadow: 30 },
    atk: { range: 7.5, keep: 4.5, cd: 2.4, speed: 6, count: 1, spread: 0, mult: 1, gfx: { c: ['#e0c8ff', '#9a6ad8', '#4a2a7a'], size: 3, kind: 'orb' } },
    xp: 1.1, loot: 1.1, aggro: 9.5, blood: NIGHT };
  // ---------------------------------------------------------------- Sascha Manor + Kitty Crypt
  E.catmaid = { act: 4, spr: 'catmaid', ai: 'melee', hp: .9, dmg: 1.15, sp: 2.4, r: .3, elem: 'phys', res: { shadow: 25 },
    atk: { range: .65, cd: .75, windup: .2 }, xp: 1.1, loot: 1.1, aggro: 9, blood: BLOOD };
  E.platethrower = { act: 4, spr: 'platemaid', ai: 'ranged', hp: .8, dmg: 1, sp: 1.8, r: .3, elem: 'cold',
    atk: { range: 7, keep: 4.5, cd: 2.2, speed: 6.5, count: 2, spread: .25, mult: .65, gfx: { c: ['#f0fcff', '#8fd8f8', '#4a90c8'], size: 3, kind: 'orb' } },
    xp: 1.1, loot: 1.1, aggro: 9.5, blood: BLOOD };
  E.dustbunny = { act: 4, spr: 'dustbunny', ai: 'exploder', hp: .5, dmg: 1.2, sp: 2.8, r: .26, elem: 'light',
    atk: { fuse: .6, r: 1.7, mult: 1.8 }, xp: .7, loot: .6, aggro: 9, blood: PALE };
  E.feral = { act: 4, spr: 'feral', ai: 'swarm', hp: .45, dmg: 1.15, sp: 3.5, r: .25, elem: 'shadow',
    atk: { range: .6, cd: .7 }, xp: .5, loot: .5, aggro: 10, blood: NIGHT };
  E.cryptcat = { act: 4, spr: 'cryptcat', ai: 'leaper', hp: 1.05, dmg: 1.2, sp: 2.3, r: .34, elem: 'shadow', res: { shadow: 30, fire: -20 },
    atk: { range: 5.5, cd: 3, r: 1.2, mult: 1.35, air: .55 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: NIGHT };
  E.catmummy = { act: 4, spr: 'catmummy', ai: 'caster', hp: .75, dmg: 1.1, sp: 1.5, r: .3, elem: 'shadow', res: { shadow: 40, fire: -30 },
    atk: { range: 8, cd: 3, delay: 1, r: 1.4, mult: 1.45, count: 1 }, xp: 1.2, loot: 1.1, aggro: 9.5, light: ['#b88ae8', 20, .4], blood: PALE };
  E.sphinxguard = { act: 4, spr: 'sphinxguard', ai: 'melee', hp: 2.3, dmg: .72, sp: 1.2, r: .46, elem: 'phys', res: { shadow: 30, light: -20 },
    atk: { range: .95, cd: 1.7, windup: .55 }, xp: 2.1, loot: 1.9, heavy: true, aggro: 8, blood: PALE };
  // ---------------------------------------------------------------- the Letter Factory / Assembly Line
  E.letterling = { act: 4, spr: 'letterling', ai: 'swarm', hp: .45, dmg: 1.1, sp: 3.1, r: .26, elem: 'phys',
    atk: { range: .6, cd: .8 }, xp: .5, loot: .5, aggro: 10, blood: PAINT };
  E.pressbot = { act: 4, spr: 'pressbot', ai: 'melee', hp: 2.4, dmg: .72, sp: 1.15, r: .48, elem: 'phys', res: { cold: 20, light: -25 },
    atk: { range: .95, cd: 1.8, windup: .6 }, xp: 2.2, loot: 2, heavy: true, aggro: 8, blood: OIL };
  E.welder = { act: 4, spr: 'welder', ai: 'ranged', hp: .85, dmg: 1, sp: 1.6, r: .3, elem: 'fire', res: { fire: 40 },
    atk: { range: 7, keep: 4.5, cd: 2.2, speed: 7, count: 1, spread: 0, mult: 1, gfx: { c: ['#ffffd0', '#ffb040', '#d04010'], size: 2, kind: 'bolt' } },
    xp: 1.1, loot: 1.1, aggro: 9.5, light: ['#ffd080', 18, .4], blood: OIL };
  E.inkblot = { act: 4, spr: 'inkblot', ai: 'lobber', hp: .9, dmg: 1, sp: 1.4, r: .34, elem: 'cold', res: { cold: 40 },
    atk: { range: 7, cd: 3.1, r: 1.2, mult: .8, pool: 3, poolMult: .5 }, xp: 1.2, loot: 1.1, aggro: 9, blood: ['#6080ff', '#2840c0', '#101860'] };
  E.forkbot = { act: 4, spr: 'forkbot', ai: 'charger', hp: 1.1, dmg: 1.1, sp: 2.2, r: .4, elem: 'light', res: { light: 20, cold: -20 },
    atk: { range: 7, cd: 3.4, windup: .7, speed: 11, mult: 1.6 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: OIL };
  // ---------------------------------------------------------------- Netsu Networks (fire elementals in office wear)
  E.flameclerk = { act: 4, spr: 'flameclerk', ai: 'melee', hp: 1, dmg: 1.1, sp: 2, r: .32, elem: 'fire', res: { fire: 60, cold: -30 },
    atk: { range: .65, cd: .85, windup: .25 }, xp: 1.1, loot: 1.1, aggro: 9, light: ['#ff8a40', 24, .45], blood: EMBER };
  E.emberintern = { act: 4, spr: 'emberintern', ai: 'swarm', hp: .4, dmg: 1.15, sp: 3.3, r: .24, elem: 'fire', res: { fire: 60, cold: -30 },
    atk: { range: .6, cd: .75 }, xp: .5, loot: .4, aggro: 10, light: ['#ffb060', 16, .4], blood: EMBER };
  E.firewall = { act: 4, spr: 'firewall', ai: 'turret', hp: 1.6, dmg: .9, sp: 0, r: .42, elem: 'fire', res: { fire: 70, cold: -25 },
    atk: { cd: 2.6, pattern: 'burst', count: 5, speed: 5, mult: .75, gfx: { c: ['#ffe0a0', '#ff7030', '#c02818'], size: 3, kind: 'orb' } },
    xp: 1.6, loot: 1.8, aggro: 8.5, light: ['#ff7030', 30, .55], blood: EMBER };
  E.heatsink = { act: 4, spr: 'heatsink', ai: 'caster', hp: .75, dmg: 1.1, sp: 1.5, r: .3, elem: 'fire', res: { fire: 60, cold: -30 },
    atk: { range: 8, cd: 3, delay: .95, r: 1.5, mult: 1.45, count: 2 }, xp: 1.3, loot: 1.2, aggro: 9.5, light: ['#ff9a40', 24, .5], blood: EMBER };
  E.pyrotech = { act: 4, spr: 'pyrotech', ai: 'healer', hp: 1, dmg: .8, sp: 1.6, r: .3, elem: 'fire', res: { fire: 60 },
    atk: { cd: 4, heal: .15, r: 4 }, xp: 1.4, loot: 1.3, aggro: 9, light: ['#ffd080', 20, .45], blood: EMBER };

  // ---------------------------------------------------------------- bosses
  // Head Maid Pellucia (lvl 33, manor miniboss): spotless and furious. Sweeps (walls of suds), thrown silverware, more maids.
  B.headmaid = { act: 4, boss: true, idle: 'sway', mini: true, spr: 'headmaid', hp: .32, dmg: 1, sp: 2.3, r: .6, elem: 'phys', res: { shadow: 30 },
    intro: 'maid_intro', outro: 'maid_outro',
    phases: [
      { at: 1, sp: 2.3, moves: [
        { use: 'volley', w: 3, cd: 2, n: 5, spread: .7, speed: 7, mult: .7, elem: 'phys' },
        { use: 'whirl', w: 2, cd: 2.4, dur: 2, speed: 2.8, r: 1.4, mult: .7, spit: .5, spitMult: .55 },
        { use: 'charge', w: 1, cd: 2.4, windup: .7, speed: 12, mult: 1.9 },
        { use: 'summon', w: 1, cd: 3, id: 'catmaid', n: 2, max: 4 } ] },
      { at: .5, say: 'boss.headmaid.p2', sp: 2.6, moves: [
        { use: 'whirl', w: 3, cd: 2.2, dur: 2.6, speed: 3.2, r: 1.5, mult: .75, spit: .35, spitMult: .55 },
        { use: 'wall', w: 2, cd: 3, gapW: 3, speed: 4.2, mult: 2.1, elem: 'cold', dir: 'aim' },
        { use: 'volley', w: 2, cd: 1.8, n: 7, spread: .9, speed: 7, mult: .7, elem: 'phys', bursts: 2, gap: .3 },
        { use: 'summon', w: 1, cd: 2.6, id: 'dustbunny', n: 3, max: 5 } ] } ] };

  // Lady Sascha (lvl 35, boss, Kitty Crypt): the manor's mistress, a vampire countess gone feral. Pounces, nine lives, a ring of ferals.
  B.sascha = { act: 4, boss: true, idle: 'breathe', laugh: { snd: 'hiss', p: .18 }, mini: false, spr: 'boss_sascha', hp: .9, dmg: 1, sp: 2.4, r: .6, elem: 'shadow', res: { shadow: 40, light: 20, fire: -15 },
    intro: 'sascha_intro', outro: 'sascha_outro',
    phases: [
      { at: 1, sp: 2.4, moves: [
        { use: 'pounce', w: 3, cd: 2.4, n: 3, windup: .5, air: .55, r: 1.6, mult: 1.9, elem: 'shadow' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .6, speed: 6.5, mult: .7, elem: 'light' },
        { use: 'summon', w: 2, cd: 2.6, id: 'feral', n: 4, max: 8 },
        { use: 'charge', w: 1, cd: 2.2, windup: .7, speed: 13, mult: 2, elem: 'light' } ] },
      // nine lives: at each phase she drops dead... and gets back up
      { at: .66, say: 'boss.sascha.p2', sp: 2.7, moves: [
        { use: 'ninelives', w: 0, once: true, dur: 2, id: 'cryptcat', n: 2 },
        { use: 'pounce', w: 3, cd: 2.2, n: 3, windup: .45, air: .5, r: 1.8, mult: 2, elem: 'shadow' },
        { use: 'batform', w: 2, cd: 2.2, to: 'behind', n: 9, mult: .5, then: { use: 'slam', at: 'self', r: 2.4, delay: .7, mult: 2.3, elem: 'shadow' } },
        { use: 'drain', w: 1, cd: 3, windup: .6, dur: 2.5, len: 6.5, mult: 1.2, heal: .003 },
        { use: 'ring', w: 1, cd: 2.4, n: 14, speed: 4.6, mult: .7, elem: 'light', rings: 2, gap: .6, twist: .25 },
        { use: 'summon', w: 1, cd: 2.6, id: 'cryptcat', n: 2, max: 4 } ] },
      { at: .33, say: 'boss.sascha.p3', sp: 3, moves: [
        { use: 'ninelives', w: 0, once: true, dur: 1.8, id: 'feral', n: 4 },
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .85, dmgMult: 1.1 },
        { use: 'pounce', w: 3, cd: 2, n: 4, windup: .4, air: .5, r: 1.8, mult: 2.1, elem: 'shadow', shock: 1 },
        { use: 'nova', w: 2, cd: 2.6, speed: 5.2, width: .8, mult: 2, elem: 'shadow', n: 2, gap: .9 },
        { use: 'batform', w: 2, cd: 2, to: 'far', n: 10, mult: .5, then: { use: 'volley', n: 7, spread: .9, speed: 7, mult: .7, elem: 'light', bursts: 2, gap: .3 } },
        { use: 'rain', w: 1, cd: 2.8, n: 8, r: 1.3, delay: 1, spreadR: 5, dur: 2, mult: 1.6, elem: 'light', track: true },
        { use: 'summon', w: 1, cd: 2.4, id: 'feral', n: 5, max: 10 } ] } ] };

  // The Foreman (lvl 38, assembly-line miniboss): a press with a hard hat. Stamps the floor in lines.
  B.foreman = { act: 4, boss: true, idle: 'jitter', mini: true, spr: 'foreman', hp: .34, dmg: 1, sp: 1.6, r: .65, elem: 'phys', res: { cold: 25, light: -20 },
    intro: 'foreman_intro', outro: 'foreman_outro',
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'typewriter', w: 3, cd: 2.8, rows: 2, cols: 10, rowGap: 2.4, mult: 1.6, elem: 'phys' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'letter', n: 3, r: 1, mult: 1.4, elem: 'phys', air: .8 },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 2.5, delay: .9, mult: 2.2, elem: 'phys', shock: 1 },
        { use: 'summon', w: 1, cd: 3, id: 'letterling', n: 4, max: 8 } ] },
      { at: .5, say: 'boss.foreman.p2', sp: 1.9, moves: [
        { use: 'typewriter', w: 3, cd: 2.6, rows: 3, cols: 11, rowGap: 2.3, gap: .075, mult: 1.6, elem: 'phys' },
        { use: 'toss', w: 2, cd: 2.2, obj: 'letter', n: 5, r: 1, mult: 1.4, elem: 'phys', air: .8, gap: .12 },
        { use: 'wall', w: 1, cd: 3.2, gapW: 3, speed: 3.8, mult: 2, elem: 'phys', dir: 'aim' },
        { use: 'charge', w: 1, cd: 2.4, windup: .8, speed: 10, mult: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'forkbot', n: 1, max: 2 } ] } ] };

  // Netsu, Chief Executive Flame (lvl 40, boss, top floor of Netsu Networks): a bonfire in a suit. Quarterly firestorm.
  B.netsu = { act: 4, boss: true, idle: 'flicker', laugh: { p: .2, cd: 8 }, mini: false, spr: 'boss_netsu', hp: 1, dmg: 1, sp: 2.1, r: .65, elem: 'fire', res: { fire: 60, cold: -20 },
    intro: 'netsu_intro', outro: 'netsu_outro',
    phases: [
      { at: 1, sp: 2.1, moves: [
        { use: 'volley', w: 3, cd: 2.1, n: 5, spread: .6, speed: 6.5, mult: .75, elem: 'fire' },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 1.8, delay: .9, mult: 2.1, elem: 'fire' },
        { use: 'brand', w: 1, cd: 2.6, follow: 2, lock: .6, r: 1.8, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 2.8, id: 'emberintern', n: 4, max: 8 } ] },
      // P2 hostile takeover: drags you in, then the flames go out in a ring
      { at: .66, say: 'boss.netsu.p2', sp: 2.4, moves: [
        { use: 'pull', say: 'fx.pull', w: 3, cd: 2.8, dur: 1.8, str: 2.1, elem: 'fire', then: { use: 'nova', n: 2, speed: 5, mult: 1.8, elem: 'fire', gap: .7 } },
        { use: 'beam', w: 2, cd: 3.2, beams: 3, len: 9, dur: 2.6, rotSpeed: 1.2, windup: .9, mult: 1.6, elem: 'fire' },
        { use: 'teleport', w: 2, cd: 2.2, to: 'far', then: { use: 'volley', n: 7, spread: .9, speed: 7, mult: .7, elem: 'fire', bursts: 2, gap: .35 } },
        { use: 'pools', w: 1, cd: 2.2, n: 3, r: 1.4, dur: 6, mult: .6, elem: 'fire', at: 'player' },
        { use: 'summon', w: 1, cd: 2.6, id: 'flameclerk', n: 2, max: 4 } ] },
      // P3 the quarterly firestorm
      { at: .33, say: 'boss.netsu.p3', sp: 2.7, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.1, cdMult: .85, dmgMult: 1.1 },
        { use: 'laugh', w: 0, once: true },
        { use: 'meteor', w: 3, cd: 2.6, n: 3, gap: .5, delay: 1.5, r: 2.4, mult: 2.6, elem: 'fire', pool: { dur: 6, mult: .5 } },
        { use: 'pull', say: 'fx.pull', w: 2, cd: 2.8, dur: 1.6, str: 2.3, elem: 'fire', then: { use: 'ring', n: 18, speed: 4.6, mult: .7, elem: 'fire', rings: 2, gap: .45, twist: .2 } },
        { use: 'teleport', w: 2, cd: 2, to: 'center', then: { use: 'spiral', arms: 4, rate: 7, speed: 4.6, dur: 3.5, mult: .6, elem: 'fire' } },
        { use: 'nova', w: 1, cd: 2.6, speed: 5, width: .8, mult: 2, elem: 'fire', n: 2, gap: .9 },
        { use: 'wall', w: 1, cd: 3, gapW: 3, speed: 4.2, mult: 2.4, elem: 'fire', dir: 'aim' },
        { use: 'summon', w: 1, cd: 2.4, id: 'heatsink', n: 1, max: 2 } ] } ] };

  // ---------------------------------------------------------------- zones
  const NPCS = tag => [{ id: 'bram', role: 'vendor', dlg: 'bram_' + tag }, { id: 'odile', role: 'talk', dlg: 'odile_' + tag }];
  Z.safehouse = { act: 4, lvl: 31, theme: 'suburbs', next: 'subdivision', prev: 'sundeck', camp: true,
    layout: { type: 'camp', size: 28, seed: 3101, radius: 6.5 },
    packs: null, mini: null, boss: null, story: { enter: 'safehouse_enter', clear: null }, music: 'hearth', npcs: NPCS('safe') };
  Z.subdivision = { act: 4, lvl: 31, theme: 'suburbs', next: 'manor', prev: 'safehouse',
    layout: { type: 'suburb', size: 44, seed: 3111, chests: 3 },
    packs: { n: 12, size: [3, 6], table: [['streetghoul', 4], ['skinwalker', 2], ['porchmoth', 3], ['nightdog', 3], ['lurkerneighbour', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'subdiv_enter', clear: null }, music: 'dusk' };
  Z.manor = { act: 4, lvl: 33, theme: 'manor', next: 'crypt', prev: 'subdivision',
    layout: { mapdef: 'sascha_manor', type: 'rooms', size: 52, seed: 3121, shapes: ['halls', 'halls', 'grid'], chests: 3 },
    packs: { n: 12, size: [3, 6], table: [['catmaid', 5], ['platethrower', 3], ['dustbunny', 2]], magic: .14, rare: .04 },
    mini: 'headmaid', boss: null, story: { enter: 'manor_enter', clear: 'manor_clear' }, music: 'waltz' };
  Z.crypt = { act: 4, lvl: 34, theme: 'crypt', next: 'letters', prev: 'manor',
    layout: { mapdef: 'kitty_crypt', type: 'cave', size: 50, seed: 3131, shapes: ['cave', 'loop'], bossR: 9, chests: 2 },
    packs: { n: 12, size: [3, 6], table: [['feral', 4], ['cryptcat', 3], ['catmummy', 2], ['sphinxguard', 1]], magic: .14, rare: .04 },
    mini: null, boss: 'sascha', story: { enter: 'crypt_enter', clear: 'crypt_clear' }, music: 'graves' };
  Z.letters = { act: 4, lvl: 35, theme: 'factory', next: 'assembly', prev: 'crypt',
    layout: { mapdef: 'letter_factory', type: 'open', size: 46, seed: 3141, shapes: ['open'], rocks: .045, lows: 16, chests: 3 },
    packs: { n: 12, size: [3, 6], table: [['letterling', 4], ['pressbot', 2], ['welder', 3], ['inkblot', 2], ['forkbot', 2]], magic: .14, rare: .04 },
    mini: null, boss: null, story: { enter: 'letters_enter', clear: null }, music: 'redmoon' };
  Z.assembly = { act: 4, lvl: 37, theme: 'assembly', next: 'parkinggarage', prev: 'letters',
    layout: { type: 'lanes', size: 70, seed: 3151, chests: 2 },
    packs: { n: 12, size: [3, 6], table: [['letterling', 3], ['pressbot', 2], ['welder', 2], ['forkbot', 3], ['inkblot', 1]], magic: .14, rare: .04 },
    mini: 'foreman', boss: null, story: { enter: 'assembly_enter', clear: 'assembly_clear' }, music: 'redmoon' };
  // the parking garage under Netsu Networks: the way up into the tower   // 2026-12-05: every A-side act = town + 6 areas + act boss; new areas borrowed from the map-only places (native monsters: js/data/foes_maps*.js)
  Z.parkinggarage = { act: 4, lvl: 38, theme: 'parkinggarage', next: 'netsu', prev: 'assembly',
    layout: { type: 'tower', floors: 3, floor: 30, size: 50, seed: 3155 },
    packs: { n: 12, size: [3, 6], table: [['pg_cone', 6], ['pg_hubcap', 4], ['pg_meter', 3], ['pg_fumes', 3]], magic: 0.14, rare: 0.04 },
    mini: null, boss: null, story: { enter: 'garage_enter', clear: null }, music: 'redmoon' };
  Z.netsu = { act: 4, lvl: 40, theme: 'netsu', next: 'alphabet', prev: 'parkinggarage',
    layout: { type: 'tower', size: 76, seed: 3161, floors: 4, floor: 32 },
    packs: { n: 12, size: [3, 6], table: [['flameclerk', 5], ['emberintern', 3], ['firewall', 1], ['heatsink', 2], ['pyrotech', 1]], magic: .14, rare: .04 },
    mini: null, boss: 'netsu', story: { enter: 'netsu_enter', clear: 'netsu_clear' }, music: 'sovereign' };
})();
