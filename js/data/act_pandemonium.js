// ============================================================ ACT 8 — PANDEMONIUM (levels 71-82): enemies, bosses, zones
// Ids and numbers only; all names/dialogue live in js/text/en_pandemonium.js.
(function () {
  const LW = window.LW; LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const MEAT = ['#f08488', '#cc4c64', '#5c1836'], BILE = ['#ffe060', '#ff8a40', '#c84a20'], OIL = ['#b4c4cc', '#465468', '#0e121a'], CRYO = ['#d0fff8', '#40f0e0', '#1888a8'],
    VOLT = ['#fffbd0', '#f8ec70', '#c8a020'], GAZE = ['#e8d0ff', '#b88ae8', '#6a3ab0'], EMBER = ['#fff060', '#ff9a30', '#c8501c'], SAP = ['#b8f030', '#4e9a20', '#256028'], THORN = ['#ffffff', '#ff9ad0', '#a81878'], INK = ['#b88ae8', '#4a3a80', '#15102a'];

  // ---------------------------------------------------------------- the Flesh Pits
  E.hound = { act: 8, spr: 'hound', ai: 'charger', hp: .9, dmg: 1.2, sp: 2.6, r: .34, elem: 'phys', res: { fire: -15 },
    atk: { range: 6.5, cd: 3.2, windup: .6, speed: 12, mult: 1.6 }, xp: 1, loot: 1, heavy: false, aggro: 9.5, blood: MEAT };
  E.brute = { act: 8, spr: 'brute', ai: 'melee', hp: 2.3, dmg: .68, sp: 1.25, r: .5, elem: 'phys', res: { cold: 20, light: -15 },
    atk: { range: .9, cd: 1.5, windup: .5, mult: 2 }, xp: 1.8, loot: 1.6, heavy: true, aggro: 8, blood: MEAT };
  E.maw = { act: 8, spr: 'maw', ai: 'leaper', hp: 1, dmg: 1.1, sp: 2, r: .34, elem: 'phys', res: { shadow: 15 },
    atk: { range: 5.5, cd: 2.8, r: 1.1, mult: 1.3, air: .6 }, xp: 1, loot: 1, heavy: false, aggro: 9, blood: MEAT };
  E.pustule = { act: 8, spr: 'pustule', ai: 'exploder', hp: .5, dmg: 1.05, sp: 2.5, r: .28, elem: 'fire', res: { fire: 40, cold: -25 },
    atk: { fuse: .7, r: 1.8, mult: 2 }, onDeath: { pool: { r: 1.3, dur: 3.5, mult: .4 } }, xp: .8, loot: .6, heavy: false, aggro: 8.5,
    light: ['#ff8a40', 20, .4], blood: BILE };
  // ---------------------------------------------------------------- the Iron Choir
  E.impdrone = { act: 8, spr: 'impdrone', ai: 'ranged', hp: .6, dmg: 1, sp: 2.6, r: .28, elem: 'cold', res: { cold: 30, light: -30 },
    atk: { range: 7.5, keep: 4.5, cd: 2, speed: 9, count: 1, spread: 0, mult: 1, gfx: { c: CRYO, size: 2, kind: 'bolt' } },
    xp: .9, loot: .9, heavy: false, aggro: 9.5, light: ['#40f0e0', 18, .4], blood: OIL };
  E.trooper = { act: 8, spr: 'trooper', ai: 'melee', hp: 1.45, dmg: 1, sp: 1.9, r: .38, elem: 'light', res: { light: 20, cold: 20, shadow: -25 },
    atk: { range: .8, cd: 1, windup: .3 }, xp: 1.2, loot: 1.2, heavy: false, aggro: 8.5, blood: OIL };
  E.turretnode = { act: 8, spr: 'turretnode', ai: 'turret', hp: 1.2, dmg: .85, sp: 0, r: .36, elem: 'light', res: { light: 50, cold: -20 },
    atk: { cd: 2.8, pattern: 'burst', count: 4, speed: 7, mult: .7, gfx: { c: VOLT, size: 2, kind: 'bolt' } },
    xp: 1.1, loot: 1.1, heavy: false, aggro: 9, light: ['#f8ec70', 18, .4], blood: OIL };
  E.servitor = { act: 8, spr: 'servitor', ai: 'healer', hp: 1.1, dmg: .5, sp: 1.6, r: .34, elem: 'phys', res: { shadow: 25 },
    atk: { cd: 4, heal: .15, r: 4.5 }, xp: 1.3, loot: 1.3, heavy: false, aggro: 8, light: ['#7af040', 22, .4], blood: OIL };
  // ---------------------------------------------------------------- the Garden of Gazes
  E.gazer = { act: 8, spr: 'gazer', ai: 'ranged', hp: .9, dmg: 1.2, sp: 1.7, r: .36, elem: 'shadow', res: { shadow: 40, fire: -20 },
    atk: { range: 8, keep: 5, cd: 2.6, speed: 6, count: 3, spread: .28, mult: .7, gfx: { c: GAZE, size: 3, kind: 'orb' } },
    xp: 1.2, loot: 1.2, heavy: false, aggro: 10, light: ['#b88ae8', 26, .45], blood: ['#ffffff', '#d8c8e8', '#a81878'] };
  E.gazer2 = { act: 8, spr: 'gazer2', ai: 'ranged', hp: .9, dmg: 1.25, sp: 1.6, r: .36, elem: 'fire', res: { fire: 40, cold: -20 },
    atk: { range: 8.5, keep: 5.5, cd: 3, speed: 4.5, count: 1, spread: 0, mult: 1.3, gfx: { c: EMBER, size: 4, kind: 'orb' } },
    xp: 1.2, loot: 1.2, heavy: false, aggro: 10, light: ['#ff9a30', 26, .45], blood: ['#ffffff', '#d8c8e8', '#1888a8'] };
  E.sporefairy = { act: 8, spr: 'sporefairy', ai: 'swarm', hp: .42, dmg: .7, sp: 3.4, r: .24, elem: 'light', res: { light: 30, fire: -30 },
    atk: { range: .6, cd: .7 }, xp: .5, loot: .4, heavy: false, aggro: 9, light: ['#fff060', 14, .35], blood: VOLT };
  E.snapflower = { act: 8, spr: 'snapflower', ai: 'turret', hp: 1.3, dmg: .9, sp: 0, r: .36, elem: 'phys', res: { cold: -20, shadow: 20 },
    atk: { cd: 2.6, pattern: 'aim', count: 3, speed: 6.5, mult: .8, gfx: { c: THORN, size: 2, kind: 'shard' } },
    xp: 1.1, loot: 1.1, heavy: false, aggro: 8.5, blood: SAP };
  E.mantis = { act: 8, spr: 'mantis', ai: 'melee', hp: .8, dmg: 1.4, sp: 3.1, r: .32, elem: 'phys', res: { fire: -20 },
    atk: { range: .75, cd: .8, windup: .28 }, xp: 1, loot: 1, heavy: false, aggro: 9.5, blood: SAP };
  // ---------------------------------------------------------------- the Shattered Dream
  E.dreamshade = { act: 8, spr: 'dreamshade', ai: 'phaser', hp: .9, dmg: 1.25, sp: 2.1, r: .34, elem: 'shadow', res: { shadow: 50, light: -25 },
    atk: { range: .7, cd: 1.2, fade: 2 }, xp: 1.1, loot: 1.1, heavy: false, aggro: 10, light: ['#b88ae8', 20, .35], blood: INK };
  E.mirrorwitch = { act: 8, spr: 'mirrorwitch', ai: 'caster', hp: .85, dmg: 1.3, sp: 1.8, r: .32, elem: 'shadow', res: { shadow: 30, fire: 30 },
    atk: { range: 8, cd: 3, delay: .9, r: 1.4, mult: 1.5, count: 2 }, xp: 1.3, loot: 1.4, heavy: false, aggro: 9.5, light: ['#b88ae8', 24, .45], blood: INK };

  // ================================================================ minibosses
  B.amalgam = { act: 8, boss: true, idle: 'heave', mini: true, spr: 'amalgam', hp: .35, dmg: 1, sp: 1.5, r: .8, elem: 'phys', res: { cold: 20, light: -15 },
    intro: 'amalgam_intro', outro: 'amalgam_outro', blood: MEAT,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'spew', w: 3, cd: 2.6, windup: .85, dur: 1.4, cone: .55, len: 6.5, mult: .45, elem: 'phys', col: 'green' },   // ACID VOMIT
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 2.6, delay: .9, mult: 2.2, elem: 'phys' },
        { use: 'volley', w: 1, cd: 2, n: 5, spread: .7, speed: 6, mult: .7, elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'pustule', n: 3, max: 6 } ] },
      { at: .5, sp: 1.9, say: 'boss.amalgam.p2', moves: [
        { use: 'spew', w: 0, once: true, windup: .8, dur: 2.2, cone: .75, len: 7.5, mult: .45, elem: 'phys', col: 'green', poolEvery: 2 },
        { use: 'spew', w: 3, cd: 2.4, windup: .75, dur: 2, cone: .7, len: 7, mult: .45, elem: 'phys', col: 'green', poolEvery: 2 },
        { use: 'charge', w: 2, cd: 2.2, windup: .8, speed: 11, mult: 2, trail: { elem: 'phys', dur: 3, mult: .4 } },
        { use: 'slam', w: 2, cd: 2, at: 'self', r: 2.8, delay: .8, mult: 2.4, elem: 'phys', shock: 1 },
        { use: 'toss', w: 1, cd: 2.2, obj: 'glob', col: 'green', n: 4, r: 1.1, mult: 1.2, elem: 'phys', snd: 'retch', pool: { r: 1.2, dur: 5, mult: .45 } },
        { use: 'summon', w: 1, cd: 3, id: 'maw', n: 2, max: 5 } ] } ] };
  B.overseer = { act: 8, boss: true, idle: 'float', mini: true, spr: 'overseer', hp: .35, dmg: 1, sp: 1.8, r: .8, elem: 'light', res: { light: 40, fire: 20, cold: -20 },
    intro: 'overseer_intro', outro: 'overseer_outro', blood: OIL, light: ['#40f0e0', 40, .5],
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'lockon', w: 3, cd: 2.4, n: 1, track: 1.4, hold: .4, len: 16, mult: 2.6, elem: 'light' },
        { use: 'volley', w: 2, cd: 1.8, n: 3, spread: .3, speed: 9, mult: .8, elem: 'cold', bursts: 2, gap: .3 },
        { use: 'beam', w: 1, cd: 3, beams: 1, len: 9, dur: 2.5, rotSpeed: .9, windup: .9, mult: 1.6, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'turretnode', n: 2, max: 3 } ] },
      { at: .5, sp: 2.2, say: 'boss.overseer.p2', moves: [
        { use: 'lockon', w: 3, cd: 2.4, n: 3, gap: .75, track: 1.1, hold: .35, len: 16, mult: 2.4, elem: 'light' },
        { use: 'wall', w: 2, cd: 2.6, gapW: 2.5, speed: 4, mult: 1.6, elem: 'light', dir: 'aim' },
        { use: 'beam', w: 2, cd: 3, beams: 2, len: 10, dur: 3, rotSpeed: 1, windup: .9, mult: 1.6, elem: 'light' },
        { use: 'ring', w: 1, cd: 2, n: 12, speed: 5, mult: .7, elem: 'cold', rings: 2, gap: .5, twist: .26 },
        { use: 'shield', w: 1, cd: 2, dur: 6, summon: { id: 'servitor', n: 2 } } ] } ] };
  B.bloom = { act: 8, boss: true, idle: 'pulse', mini: true, spr: 'bloom', hp: .38, dmg: 1, sp: 0, r: .85, elem: 'shadow', res: { shadow: 40, fire: -20 },
    intro: 'bloom_intro', outro: 'bloom_outro', blood: SAP, light: ['#ff9a30', 44, .5],
    phases: [
      { at: 1, sp: 0, moves: [
        { use: 'chase', w: 3, cd: 2.4, n: 5, gap: .4, r: 1.1, delay: .6, mult: 1.5, elem: 'shadow' },   // eyes open under your feet
        { use: 'orbs', w: 2, cd: 2.6, n: 3, speed: 2.6, life: 6, mult: 1.2, elem: 'shadow' },
        { use: 'ring', w: 2, cd: 2.2, n: 14, speed: 4.5, mult: .7, elem: 'fire', rings: 2, gap: .6, twist: .22 },
        { use: 'summon', w: 1, cd: 3, id: 'sporefairy', n: 5, max: 10 } ] },
      { at: .55, sp: 0, say: 'boss.bloom.p2', moves: [
        { use: 'chase', w: 3, cd: 2.2, n: 7, gap: .32, r: 1.1, delay: .55, mult: 1.6, elem: 'shadow' },
        { use: 'lockon', w: 2, cd: 2.6, n: 2, gap: .8, track: 1.2, hold: .35, len: 14, mult: 2.2, elem: 'shadow' },   // the stare
        { use: 'spiral', w: 2, cd: 2.5, arms: 3, rate: 7, speed: 4.5, dur: 3.5, mult: .6, elem: 'shadow' },
        { use: 'beam', w: 1, cd: 3, beams: 1, len: 12, dur: 3, rotSpeed: 1.1, windup: 1, mult: 1.8, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'gazer', n: 2, max: 4 } ] } ] };

  // ================================================================ AZGOROTH, THE DREAMING KING
  // Never leaves the throne for two phases (sp 0): the fight is dream-logic bullet patterns + adds from the three nightmares.
  B.azgoroth = { act: 8, boss: true, idle: 'breathe', mini: false, spr: 'boss_azgoroth', hp: 1, dmg: 1, sp: 0, r: 1.3, elem: 'shadow', res: { shadow: 40, fire: 15, cold: 15, light: 15 },
    intro: 'azgoroth_intro', outro: 'azgoroth_outro', blood: INK, light: ['#b88ae8', 60, .5],
    phases: [
      { at: 1, sp: 0, moves: [   // drowsy: slow orbs, one lazy beam, flesh adds, and dream logic
        { use: 'orbs', w: 3, cd: 2.8, n: 4, speed: 2.4, life: 7, mult: 1.2, elem: 'shadow' },
        { use: 'ring', w: 2, cd: 2.4, n: 16, speed: 4, mult: .7, elem: 'shadow', rings: 2, gap: .7, twist: .2 },
        { use: 'beam', w: 2, cd: 3.2, beams: 2, len: 13, dur: 4, rotSpeed: .6, windup: 1, mult: 1.6, elem: 'fire' },
        { use: 'dreamswap', w: 1, cd: 3, windup: 1.1 },
        { use: 'summon', w: 1, cd: 3, id: 'hound', n: 3, max: 6 } ] },
      { at: .66, sp: 0, say: 'boss.azgoroth.p2', moves: [   // stirring
        { use: 'dreamswap', w: 2, cd: 2.8, windup: 1, then: { use: 'rain', n: 10, r: 1.3, delay: .9, spreadR: 5, dur: 2, mult: 1.7, elem: 'shadow', track: true } },
        { use: 'chase', w: 2, cd: 2.4, n: 6, gap: .36, r: 1.2, delay: .6, mult: 1.7, elem: 'shadow' },
        { use: 'beam', w: 2, cd: 3, beams: 3, len: 13, dur: 4.5, rotSpeed: .8, windup: .9, mult: 1.7, elem: 'fire' },
        { use: 'wall', w: 1, cd: 3, gapW: 2.5, speed: 3.5, mult: 1.8, elem: 'light', dir: 'x' },
        { use: 'spiral', w: 1, cd: 2.6, arms: 4, rate: 6, speed: 4.2, dur: 4, mult: .6, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'impdrone', n: 3, max: 6 },
        { use: 'summon', w: 1, cd: 3, id: 'gazer', n: 2, max: 4 } ] },
      { at: .33, sp: 1.6, say: 'boss.azgoroth.p3', moves: [   // awake: he stands
        { use: 'enrage', w: 0, cd: 0, sp: 1, cdMult: .85, dmgMult: 1.1 },
        { use: 'nova', w: 3, cd: 2.6, speed: 5, width: .9, mult: 2, elem: 'shadow', n: 3, gap: .8 },
        { use: 'beam', w: 2, cd: 3, beams: 4, len: 14, dur: 5, rotSpeed: .9, windup: .9, mult: 1.8, elem: 'fire' },
        { use: 'dreamswap', w: 2, cd: 2.6, windup: .9, then: { use: 'nova', n: 2, speed: 5, width: .9, mult: 2, elem: 'shadow', gap: .8 } },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 3, delay: 1, mult: 2.8, elem: 'phys', shock: 2 },
        { use: 'orbs', w: 2, cd: 2.2, n: 6, speed: 2.8, life: 7, mult: 1.2, elem: 'shadow' },
        { use: 'teleport', w: 1, cd: 2, to: 'center', then: { use: 'ring', n: 24, speed: 4.5, mult: .8, elem: 'light', rings: 3, gap: .6, twist: .13 } },
        { use: 'summon', w: 1, cd: 3, id: 'dreamshade', n: 3, max: 5 },
        { use: 'shield', w: 1, cd: 2, dur: 8, summon: { id: 'brute', n: 2 } } ] } ] };

  // ================================================================ MORCANT ASCENDANT — final boss
  // One phase per act, each using that act's vocabulary; the last mixes all four and enrages.
  // Fairness: every big hit has delay/windup >= .8 s, walls keep gapW >= 2.5, beams never exceed 4 arms.
  B.morcant_ascendant = { act: 8, boss: true, idle: 'float', laugh: { p: .2, cd: 7 }, mini: false, spr: 'boss_morcant2', hp: 1.3, dmg: 1.1, sp: 2.6, r: .8, elem: 'shadow', res: { shadow: 50, fire: 25, cold: 25, light: 25 },
    intro: 'morcant2_intro', outro: 'morcant2_outro', blood: ['#ff7050', '#d02c3c', '#3e1430'], light: ['#e02838', 64, .55],
    phases: [
      { at: 1, sp: 2.6, moves: [   // I. the Dark Kingdom: bats & blood
        { use: 'laugh', w: 0, once: true },
        { use: 'volley', w: 3, cd: 1.8, n: 7, spread: .7, speed: 7, mult: .7, elem: 'shadow', bursts: 2, gap: .3 },
        { use: 'batform', w: 3, cd: 1.8, to: 'far', n: 14, mult: .55, then: { use: 'ring', n: 18, speed: 5, mult: .7, elem: 'shadow', rings: 2, gap: .5, twist: .17 } },
        { use: 'drain', w: 2, cd: 2.6, windup: .5, dur: 3, len: 7.5, mult: 1.4, heal: .0025 },
        { use: 'pools', w: 1, cd: 2, n: 4, r: 1.5, dur: 6, mult: .6, elem: 'shadow', at: 'player' },
        { use: 'summon', w: 1, cd: 2.5, id: 'bat', n: 5, max: 8 } ] },
      { at: .75, sp: 2.8, say: 'boss.morcant_ascendant.p2', moves: [   // II. Frostfang: ice novas & icicle rain
        { use: 'nova', w: 3, cd: 2.6, speed: 5.5, width: .9, mult: 2, elem: 'cold', n: 2, gap: .8 },
        { use: 'rain', w: 3, cd: 2.6, n: 12, r: 1.2, delay: .9, spreadR: 6.5, dur: 3, mult: 1.8, elem: 'cold', track: true },
        { use: 'spiral', w: 2, cd: 2.6, arms: 3, rate: 7, speed: 5, dur: 3.5, mult: .6, elem: 'cold' },
        { use: 'batform', w: 2, cd: 1.6, to: 'behind', n: 12, mult: .55, then: { use: 'slam', at: 'self', r: 3, delay: .8, mult: 2.4, elem: 'cold', shock: 1 } },
        { use: 'volley', w: 2, cd: 1.6, n: 7, spread: .7, speed: 7.5, mult: .7, elem: 'shadow', bursts: 2, gap: .3 } ] },
      { at: .5, sp: 3, say: 'boss.morcant_ascendant.p3', moves: [   // III. the Underdeep: magma slams & lava trails
        { use: 'leap', w: 3, cd: 2.2, windup: .45, air: .7, h: 3, r: 2.4, mult: 2.6, elem: 'fire', pool: { r: 1.8, dur: 6, mult: .6 }, shock: 1 },
        { use: 'meteor', w: 2, cd: 2.6, n: 3, gap: .45, delay: 1.5, r: 2.6, mult: 2.8, elem: 'fire', pool: { dur: 8, mult: .55 } },
        { use: 'charge', w: 3, cd: 2, windup: .8, speed: 14, mult: 2.4, trail: { elem: 'fire', dur: 5, mult: .6 } },
        { use: 'fissure', w: 2, cd: 2.4, lines: 4, fan: 1.5708, len: 10, r: .8, mult: 2, elem: 'fire', h: 16 },
        { use: 'nova', w: 1, cd: 2.4, speed: 5.5, width: .9, mult: 2, elem: 'cold', n: 2, gap: .8 } ] },
      { at: .25, sp: 3.2, say: 'boss.morcant_ascendant.p4', moves: [   // IV. Pandemonium + everything, enraged
        { use: 'enrage', w: 0, cd: 0, sp: 1.1, cdMult: .8, dmgMult: 1.15 },
        { use: 'laugh', w: 0, once: true },
        { use: 'batform', w: 3, cd: 1.6, to: 'near', n: 16, mult: .6, then: { use: 'nova', speed: 6, width: .9, mult: 2.2, elem: 'cold', n: 3, gap: .7 } },
        { use: 'drain', w: 2, cd: 2.6, windup: .45, dur: 3.5, len: 8, mult: 1.5, heal: .003 },
        { use: 'beam', w: 2, cd: 3, beams: 4, len: 14, dur: 5, rotSpeed: 1, windup: .9, mult: 1.9, elem: 'light' },
        { use: 'wall', w: 2, cd: 2.6, gapW: 2.5, speed: 4.5, mult: 2, elem: 'light', dir: 'aim' },
        { use: 'orbs', w: 2, cd: 2, n: 6, speed: 3, life: 7, mult: 1.3, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 2.5, id: 'maw', n: 3, max: 6 },
        { use: 'summon', w: 1, cd: 2.5, id: 'gazer2', n: 2, max: 4 },
        { use: 'slam', w: 2, cd: 2.2, at: 'player', r: 3.2, delay: .9, mult: 3, elem: 'fire', shock: 2 },
        { use: 'volley', w: 2, cd: 1.5, n: 9, spread: .9, speed: 8, mult: .7, elem: 'shadow', bursts: 3, gap: .25 },
        { use: 'rain', w: 1, cd: 2.4, n: 14, r: 1.2, delay: .9, spreadR: 7, dur: 3, mult: 1.8, elem: 'cold', track: true } ] } ] };

  // ================================================================ zones
  const P = (n, table) => ({ n, size: [4, 7], table, magic: .2, rare: .07 });
  Z.a8camp = { act: 8, lvl: 71, theme: 'shattered', next: 'a8z1', prev: 'a7boss', layout: { type: 'camp', size: 28, seed: 401, radius: 6.5 },
    packs: null, mini: null, boss: null, story: { enter: 'a8camp_enter', clear: null }, music: 'camp',
    npcs: [{ id: 'bram', role: 'vendor', dlg: 'bram_a8' }, { id: 'odile', role: 'talk', dlg: 'odile_a8' }] };
  Z.a8z1 = { act: 8, lvl: 71, theme: 'flesh', next: 'a8z2', prev: 'a8camp', layout: { mapdef: 'flesh_pits', type: 'cave', size: 50, seed: 411, fill: .45, rocks: .05, pits: 6 },
    packs: P(12, [['hound', 4], ['maw', 3], ['pustule', 3], ['brute', 2]]), mini: 'amalgam', boss: null,
    story: { enter: 'a8z1_enter', clear: 'a8z1_clear' }, music: 'flesh' };
  Z.a8z2 = { act: 8, lvl: 73, theme: 'ironchoir', next: 'a8z3', prev: 'a8z1', layout: { mapdef: 'data_center', type: 'rooms', size: 52, seed: 422, rooms: 8, width: 3, pillars: true, pits: 4, rocks: .03 },
    packs: P(22, [['trooper', 4], ['impdrone', 4], ['turretnode', 2], ['servitor', 2], ['brute', 1]]), mini: 'overseer', boss: null,
    story: { enter: 'a8z2_enter', clear: 'a8z2_clear' }, music: 'choir' };
  Z.a8z3 = { act: 8, lvl: 75, theme: 'garden', next: 'a8z4', prev: 'a8z2', layout: { mapdef: 'psychic_gardens', type: 'open', size: 52, seed: 433, shapes: ['open', 'open', 'lakeside'], lows: 12, clumps: 6, rocks: .03 },
    packs: P(17, [['gazer', 4], ['gazer2', 2], ['sporefairy', 3], ['mantis', 3], ['snapflower', 2]]), mini: 'bloom', boss: null,
    story: { enter: 'a8z3_enter', clear: 'a8z3_clear' }, music: 'garden' };
  Z.a8z4 = { act: 8, lvl: 76, theme: 'shattered', next: 'subspace', prev: 'a8z3', layout: { mapdef: 'nightmare_vein', type: 'lanes', size: 70, seed: 444, chests: 2 },
    packs: P(17, [['dreamshade', 4], ['mirrorwitch', 3], ['gazer2', 2], ['impdrone', 2], ['hound', 2]]), mini: null, boss: null,
    story: { enter: 'a8z4_enter', clear: 'a8z4_clear' }, music: 'dream' };
  // the Gap: the dark between dreams, a ghost train running through it on the way to the Dream King's court   // 2026-12-05: every A-side act = town + 6 areas + act boss; new areas borrowed from the map-only places (native monsters: js/data/foes_maps*.js)
  Z.subspace = { act: 8, lvl: 78, theme: 'subspace', next: 'a8boss1', prev: 'a8z4', layout: { mapdef: 'subspace_drift', type: 'open', size: 52, seed: 449, chests: 2 },
    packs: P(15, [['ss_tick', 6], ['ss_passenger', 4], ['ss_eye', 3], ['ss_signal', 3]]), mini: null, boss: null,
    story: { enter: 'gap_enter', clear: null }, music: 'dream' };
  Z.a8boss1 = { act: 8, lvl: 80, theme: 'dreamthrone', next: 'a8boss2', prev: 'subspace', layout: { type: 'arena', size: 38, seed: 455, radius: 11, pillars: 6, approach: 6, width: 4 },
    packs: null, mini: null, boss: 'azgoroth', story: { enter: 'a8boss1_enter', clear: null }, music: 'throne' };
  Z.a8boss2 = { act: 8, lvl: 82, theme: 'eclipse', next: null, prev: 'a8boss1', layout: { type: 'arena', size: 38, seed: 466, radius: 12, pillars: 4, approach: 4, width: 5 },
    packs: null, mini: null, boss: 'morcant_ascendant', story: { enter: 'a8boss2_enter', clear: null }, music: 'eclipse', final: true };

  // ================================================================ ENDGAME — the town the campaign ends in (Rune Gate / maps).
  // act 5 = the 'Endgame' tab on the waypoint map. hub: no next zone, its exit portal opens the waypoint map. The Rune Gate stands here.
  Z.endcamp = { act: 9, lvl: 82, theme: 'cathedral', next: null, prev: null, camp: true, hub: true, layout: { type: 'camp', size: 32, seed: 501, radius: 8 },
    packs: null, mini: null, boss: null, story: { enter: 'endcamp_enter', clear: null }, music: 'hearth',
    npcs: [{ id: 'bram', role: 'vendor', dlg: 'bram_end' }, { id: 'odile', role: 'talk', dlg: 'odile_end' }] };
})();
