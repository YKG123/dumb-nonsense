// ACT 6 "Frostfang" (levels 51-60; file keeps its old act2 name): enemies, bosses, zones. Ids and numbers only; names/dialogue live in js/text/en_act2.js
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const ICE = ['#e6faff', '#8fd8f8', '#4c94c8'], FIRE = ['#ffd87a', '#ff8a40', '#b02a3c'], STEEL = ['#eee9dc', '#a4aec0', '#5c6680'];
  const BLOOD = ['#e2584e', '#b02a3c', '#741a34'], SHARD = ['#e6faff', '#8fd8f8', '#2c5c94'], FUR = ['#eee9dc', '#b4b8cc', '#b02a3c'];

  // ------------------------------------------------------------ the Cult of the Red Dawn
  E.acolyte = { act: 2, spr: 'acolyte', ai: 'melee', hp: 1, dmg: 1, sp: 2.0, r: .32, elem: 'light',
    res: { light: 20, shadow: -15 }, atk: { range: .65, cd: .9, windup: .25 }, xp: 1, loot: 1, aggro: 8.5, blood: BLOOD };
  E.chanter = { act: 2, spr: 'chanter', ai: 'caster', hp: .8, dmg: 1.3, sp: 1.5, r: .32, elem: 'cold',
    res: { cold: 40, fire: -25 }, atk: { range: 8, cd: 3.2, delay: .9, r: 1.4, mult: 1.5, count: 1 },
    xp: 1.2, loot: 1.2, aggro: 9.5, light: ['#8fd8f8', 18, .4], blood: BLOOD };
  E.pyrecaller = { act: 2, spr: 'pyrecaller', ai: 'lobber', hp: .9, dmg: 1.1, sp: 1.5, r: .34, elem: 'fire',
    res: { fire: 40, cold: -20 }, atk: { range: 7, cd: 3.2, r: 1.2, mult: .8, pool: 3, poolMult: .5 },
    xp: 1.2, loot: 1.2, aggro: 9, light: ['#ff8a40', 22, .5], blood: BLOOD };
  E.crossbowman = { act: 2, spr: 'crossbowman', ai: 'ranged', hp: .8, dmg: 1.1, sp: 1.7, r: .32, elem: 'fire',
    res: { fire: 15 }, atk: { range: 7.5, keep: 4.5, cd: 2.4, speed: 7.5, count: 1, spread: 0, mult: 1, gfx: { c: ['#ffd0a0', '#ff7030', '#c82820'], size: 2, kind: 'bolt' } },
    xp: 1.1, loot: 1.1, aggro: 10, blood: BLOOD };
  E.zealot = { act: 2, spr: 'zealot', ai: 'exploder', hp: .6, dmg: 1.5, sp: 3.2, r: .3, elem: 'fire',
    res: { fire: 25, cold: -15 }, atk: { fuse: .65, r: 1.8, mult: 2 }, xp: 1, loot: .8, aggro: 9, light: ['#ff8a40', 16, .4], blood: BLOOD };
  E.bannerman = { act: 2, spr: 'bannerman', ai: 'healer', hp: 1.1, dmg: .6, sp: 1.6, r: .34, elem: 'phys',
    res: { cold: 15 }, atk: { cd: 4.5, heal: .15, r: 4 }, xp: 1.4, loot: 1.5, aggro: 9, light: ['#ffd87a', 16, .3], blood: BLOOD };

  // ------------------------------------------------------------ the mountain itself
  E.frosthound = { act: 2, spr: 'frosthound', ai: 'charger', hp: .9, dmg: 1.1, sp: 2.6, r: .36, elem: 'cold',
    res: { cold: 30, fire: -25 }, atk: { range: 6, cd: 3.4, windup: .6, speed: 11, mult: 1.5 }, xp: 1.1, loot: 1, aggro: 10, blood: FUR };
  E.yeti = { act: 2, spr: 'yeti', ai: 'melee', hp: 2.2, dmg: .7, sp: 1.25, r: .5, elem: 'phys', heavy: true,
    res: { cold: 50, fire: -30 }, atk: { range: .95, cd: 1.5, windup: .5 }, xp: 2, loot: 2, aggro: 8, blood: FUR };
  E.icewraith = { act: 2, spr: 'icewraith', ai: 'phaser', hp: .7, dmg: 1.2, sp: 2.2, r: .32, elem: 'cold',
    res: { cold: 60, phys: 20, fire: -30 }, atk: { range: .7, cd: 1.2, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9, light: ['#8fd8f8', 20, .4], blood: SHARD };
  E.frostsprite = { act: 2, spr: 'frostsprite', ai: 'swarm', hp: .4, dmg: .7, sp: 3.3, r: .22, elem: 'cold',
    res: { cold: 50, fire: -40 }, atk: { range: .6, cd: .7 }, xp: .5, loot: .4, aggro: 9, light: ['#8fd8f8', 10, .35], blood: SHARD };
  E.snowowl = { act: 2, spr: 'snowowl', ai: 'ranged', hp: .7, dmg: 1, sp: 2.4, r: .32, elem: 'cold',
    res: { cold: 30, fire: -20 }, atk: { range: 7, keep: 4, cd: 2.6, speed: 5.5, count: 3, spread: .35, mult: .6, gfx: { c: ICE, size: 2, kind: 'shard' } },
    xp: 1, loot: 1, aggro: 10, blood: FUR };
  E.frozendead = { act: 2, spr: 'frozendead', ai: 'melee', hp: 1.5, dmg: .9, sp: 1.1, r: .34, elem: 'cold',
    res: { cold: 50, fire: -35 }, atk: { range: .7, cd: 1.2, windup: .4 }, onDeath: { explode: { r: 1.4, mult: .9 } }, xp: 1.3, loot: 1.1, aggro: 7.5, blood: SHARD };
  E.rimecore = { act: 2, spr: 'rimecore', ai: 'turret', hp: 1.2, dmg: .8, sp: 0, r: .4, elem: 'cold',
    res: { cold: 75, fire: -40 }, atk: { cd: 2.8, pattern: 'ring', count: 8, speed: 4.2, mult: .8, gfx: { c: ICE, size: 2, kind: 'shard' } },
    xp: 1.3, loot: 1.3, aggro: 9, light: ['#8fd8f8', 24, .5], blood: SHARD };

  // ------------------------------------------------------------ minibosses
  // Inquisitor Varn (lvl 16): teaches "step out of the brand" - slow, heavy, burning ground, calls zealots.
  B.inquisitor = { act: 2, boss: true, idle: 'flicker', mini: true, spr: 'inquisitor', hp: .32, dmg: 1, sp: 1.8, r: .55, elem: 'fire', res: { fire: 40, cold: -15 },
    intro: 'a2_inq_intro', outro: 'a2_inq_outro', light: ['#ff8a40', 30, .5], blood: BLOOD,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'brand', w: 3, cd: 2.6, follow: 2.2, lock: .6, r: 2, mult: 2.2, elem: 'fire' },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 1.6, delay: .85, mult: 2, elem: 'fire' },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .6, speed: 6, mult: .7, elem: 'fire' },
        { use: 'charge', w: 1, cd: 2.6, windup: .8, speed: 11, mult: 1.6, trail: { elem: 'fire', dur: 2.5, mult: .4 } } ] },
      { at: .5, say: 'boss.inquisitor.p2', sp: 2.1, moves: [
        { use: 'brand', w: 3, cd: 2.6, n: 2, gap: 1, follow: 2, lock: .55, r: 2, mult: 2.3, elem: 'fire', pool: { dur: 4, mult: .45 } },
        { use: 'slam', w: 2, cd: 2, at: 'self', r: 2.4, delay: .9, mult: 2.4, elem: 'fire', shock: 1 },
        { use: 'summon', w: 1, cd: 2.5, id: 'zealot', n: 3, max: 5 },
        { use: 'volley', w: 2, cd: 1.7, n: 7, spread: .8, speed: 6.5, mult: .7, elem: 'fire', bursts: 2, gap: .3 },
        { use: 'charge', w: 1, cd: 2.2, windup: .7, speed: 12, mult: 1.7, trail: { elem: 'fire', dur: 3, mult: .4 } } ] } ] };

  // The Rime Wyrm (lvl 18): teaches "blink through the nova" before Yselde asks it for real.
  B.icewyrm = { act: 2, boss: true, idle: 'sway', mini: true, spr: 'icewyrm', hp: .36, dmg: 1, sp: 1.6, r: .7, elem: 'cold', res: { cold: 75, fire: -25 },
    intro: 'a2_wyrm_intro', outro: 'a2_wyrm_outro', light: ['#8fd8f8', 30, .4], blood: SHARD,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'burrow', w: 3, cd: 2.6, dur: 1.8, speed: 4.6, r: 2, delay: .75, mult: 2, elem: 'cold', ring: 10, ringMult: .6 },
        { use: 'volley', w: 2, cd: 2, n: 7, spread: .9, speed: 6, mult: .7, elem: 'cold' },
        { use: 'nova', w: 2, cd: 2.8, speed: 4.5, width: .8, mult: 1.6, elem: 'cold' },
        { use: 'rain', w: 1, cd: 2.6, n: 6, r: 1.1, delay: .9, spreadR: 4, dur: 1.5, mult: 1.5, elem: 'cold', track: true } ] },
      { at: .5, say: 'boss.icewyrm.p2', sp: 2, moves: [
        { use: 'burrow', w: 3, cd: 2.4, dur: 1.6, speed: 5.2, r: 2.2, delay: .7, mult: 2.2, elem: 'cold', ring: 14, ringMult: .6 },
        { use: 'charge', w: 2, cd: 2.2, windup: .75, speed: 13, mult: 1.8, trail: { elem: 'cold', dur: 3, mult: .4 } },
        { use: 'nova', w: 2, cd: 2.6, speed: 5, width: .8, mult: 1.6, elem: 'cold', n: 2, gap: .7 },
        { use: 'beam', w: 1, cd: 3, beams: 1, len: 9, dur: 2.5, rotSpeed: .9, windup: .9, mult: 1.6, elem: 'cold' },
        { use: 'summon', w: 1, cd: 2, id: 'frostsprite', n: 4, max: 8 } ] } ] };

  // ------------------------------------------------------------ act boss: Hierophant Yselde (lvl 20)
  // P1 Sermon: fans + icicle rain + single nova -> keep moving.  P2 Ritual: adds, double novas, pools, shield -> blink through.
  // P3 Red Dawn: sweeping blood beam, walls, triple novas, enrage -> everything at once, always with a gap.
  B.yselde = { act: 2, boss: true, idle: 'float', mini: false, spr: 'boss_yselde', hp: 1, dmg: 1, sp: 1.9, r: .65, elem: 'cold', res: { cold: 50, shadow: 25, fire: -10 },
    intro: 'a2_boss_intro', outro: 'a2_boss_outro', light: ['#ff4838', 44, .5], blood: BLOOD,
    phases: [
      // P1 THE CONGREGATION: she preaches from the back, shielded; her deacons flood the hall. One is ANOINTED (golden halo + pillar of light) and carries
      // her life: hurt it and you hurt her; kill it and a piece of her shatters, then the blessing hops to another. (Deacons of the Deep.)
      { at: 1, sp: 0, moves: [
        { use: 'congregation', w: 0, once: true, ids: [['acolyte', 4], ['chanter', 1]], n: 10, min: 8, max: 14, batch: 3, every: 2.4, hpMult: .7, vessel: .05, shatter: .03, splash: .1, wait: 1.3 },
        { use: 'sermon', w: 3, cd: 3.4, speed: 3.2, mult: .45, elem: 'cold', max: 12 },
        { use: 'rain', w: 2, cd: 2.8, n: 8, r: 1.1, delay: .9, spreadR: 4.5, dur: 2, mult: 1.5, elem: 'cold', track: true },
        { use: 'nova', w: 1, cd: 3, speed: 4.5, width: .8, mult: 1.6, elem: 'cold' } ] },
      // P2 she steps down from the pulpit herself
      { at: .66, say: 'boss.yselde.p2', sp: 2.1, moves: [
        { use: 'shield', w: 1, cd: 3, dur: 8, summon: { id: 'chanter', n: 2 } },
        { use: 'nova', w: 4, cd: 2.8, speed: 5, width: .8, mult: 1.8, elem: 'cold', n: 2, gap: .7 },
        { use: 'rain', w: 3, cd: 2.4, n: 12, r: 1.1, delay: .85, spreadR: 5.5, dur: 2.5, mult: 1.6, elem: 'cold', track: true },
        { use: 'sermon', w: 2, cd: 3.2, speed: 3.4, mult: .45, elem: 'cold', max: 10 },
        { use: 'orbs', w: 2, cd: 2.2, n: 3, speed: 2.6, life: 6, mult: 1.2, elem: 'light' },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 7, speed: 4.5, dur: 3, mult: .6, elem: 'light' },
        { use: 'summon', w: 2, cd: 2, id: 'zealot', n: 2, max: 6 },
        { use: 'teleport', w: 2, cd: 1.4, to: 'far', then: { use: 'volley', n: 7, spread: .7, speed: 6.5, mult: .7, elem: 'cold', bursts: 2, gap: .3 } } ] },
      { at: .33, say: 'boss.yselde.p3', sp: 2.4, moves: [
        { use: 'enrage', w: 0, cd: .5, sp: 1.1, cdMult: .85, dmgMult: 1.1, once: true },
        { use: 'beam', w: 4, cd: 3.2, beams: 1, len: 14, dur: 4, rotSpeed: .8, windup: 1, mult: 2.2, elem: 'shadow' },
        { use: 'nova', w: 4, cd: 3, speed: 5.5, width: .8, mult: 1.9, elem: 'cold', n: 3, gap: .65 },
        { use: 'wall', w: 3, cd: 3, gapW: 2.5, speed: 4, mult: 2.2, elem: 'shadow', dir: 'aim' },
        { use: 'rain', w: 3, cd: 2.2, n: 16, r: 1.1, delay: .8, spreadR: 6.5, dur: 3, mult: 1.7, elem: 'cold', track: true },
        { use: 'teleport', w: 3, cd: 1.6, to: 'center', then: { use: 'beam', beams: 2, len: 14, dur: 4.5, rotSpeed: .6, windup: 1.1, mult: 2.2, elem: 'shadow' } },
        { use: 'sermon', w: 2, cd: 3, speed: 3.6, mult: .45, elem: 'shadow', max: 10 },
        { use: 'summon', w: 2, cd: 2, id: 'bannerman', n: 1, max: 4 },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 2.2, delay: .8, mult: 2.6, elem: 'shadow', shock: 2 } ] } ] };

  // ------------------------------------------------------------ zones
  Z.a2camp = { act: 6, lvl: 51, theme: 'frostpine', next: 'a2z1', prev: 'flutia',
    layout: { type: 'camp', size: 28, seed: 201 }, packs: null, mini: null, boss: null,
    story: { enter: 'a2camp_enter', clear: null }, music: 'camp',
    npcs: [{ id: 'bram', role: 'vendor', dlg: 'bram_a2' }, { id: 'odile', role: 'talk', dlg: 'odile_a2' }] };
  Z.a2z1 = { act: 6, lvl: 51, theme: 'frostpine', next: 'a2z2', prev: 'a2camp',
    layout: { mapdef: 'pine_pass', type: 'path', size: 48, seed: 211, width: 4, rooms: 7 },
    packs: { n: 13, size: [3, 6], table: [['acolyte', 5], ['frosthound', 3], ['crossbowman', 3], ['frostsprite', 2], ['snowowl', 2]], magic: .16, rare: .05 },
    mini: null, boss: null, story: { enter: 'a2z1_enter', clear: 'a2z1_clear' }, music: 'frost' };
  Z.a2z2 = { act: 6, lvl: 53, theme: 'mirrorlake', next: 'a2z3', prev: 'a2z1',
    layout: { mapdef: 'frozen_lake', type: 'open', size: 50, seed: 223, rooms: 6, shapes: ['open', 'open', 'lakeside'] },   // the frozen lake: a wide open sheet of ice
    packs: { n: 23, size: [3, 6], table: [['frozendead', 4], ['snowowl', 3], ['frosthound', 3], ['chanter', 3], ['frostsprite', 2]], magic: .16, rare: .05 },
    mini: null, boss: null, story: { enter: 'a2z2_enter', clear: 'a2z2_clear' }, music: 'lake' };
  Z.a2z3 = { act: 6, lvl: 56, theme: 'monastery', next: 'a2z4', prev: 'a2z2',
    layout: { mapdef: 'monastery', type: 'rooms', size: 48, seed: 237, width: 3, rooms: 9 },
    packs: { n: 13, size: [3, 6], table: [['acolyte', 5], ['chanter', 3], ['pyrecaller', 3], ['crossbowman', 3], ['zealot', 2], ['bannerman', 1]], magic: .16, rare: .05 },
    mini: 'inquisitor', boss: null, story: { enter: 'a2z3_enter', clear: 'a2z3_clear' }, music: 'chant' };
  Z.a2z4 = { act: 6, lvl: 58, theme: 'glacier', next: 'a2boss', prev: 'a2z3',
    layout: { mapdef: 'cold_storage', type: 'cave', size: 52, seed: 241, width: 4, rooms: 8 },
    packs: { n: 12, size: [3, 6], table: [['icewraith', 4], ['yeti', 2], ['rimecore', 2], ['frozendead', 3], ['frostsprite', 3], ['chanter', 2]], magic: .16, rare: .05 },
    mini: 'icewyrm', boss: null, story: { enter: 'a2z4_enter', clear: 'a2z4_clear' }, music: 'glacier' };
  Z.a2boss = { act: 6, lvl: 60, theme: 'summit', next: 'a3camp', prev: 'a2z4',
    layout: { type: 'arena', size: 34, seed: 251 }, packs: null, mini: null, boss: 'yselde',
    story: { enter: 'a2boss_enter', clear: null }, music: 'summit' };
})();
