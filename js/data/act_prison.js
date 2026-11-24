// Lanternwitch — ACT 7B "The Prison Break" (B-side, levels 61-70): enemies, bosses, zones. Ids + numbers only (text: js/text/en_prison.js).
// The vampire lord got scared of how strong his thrall became and sealed her in a prison of ancient runes in another dimension.
// Town: the Penitentiary Dimension (fellow inmates). The Ancient Rune Prison (mini: the Rune Warden) -> the Salt Flat (wide open,
// white) -> the Ossuary (bone pits) -> the Trench (a muddy warzone; ranged) -> the Planetarium (planets, stars; the coordinates home
// are on an old .doc) -> Microsoft Word (mini: the Living Cursor) -> the Shadow Realm (act boss: the Jailer of Shadows, attacked from
// every side by teleporting shades). Then out, back to the real world, in time for a wedding.
(function () {
  const LW = window.LW;
  LW.ENEMIES = LW.ENEMIES || {}; LW.BOSSES = LW.BOSSES || {}; LW.ZONES = LW.ZONES || {};
  const E = LW.ENEMIES, B = LW.BOSSES, Z = LW.ZONES;
  const RUNE = ['#c0ffe8', '#40c0a0', '#105a48'], SALT = ['#ffffff', '#d8d8e0', '#8a8a98'], BONE = ['#f0e8d0', '#b8ac90', '#605440'], MUD = ['#a08860', '#6a5438', '#302414'],
    STAR = ['#ffffff', '#a0c0ff', '#3050a0'], INK = ['#ffffff', '#4060c0', '#102050'], SHADE = ['#e0c8ff', '#7a4ab8', '#24103a'];
  const GFX = (c, size, kind) => ({ c, size: size || 3, kind: kind || 'orb' });

  // ---------------------------------------------------------------- the Ancient Rune Prison
  E.runewarden = { act: 7, spr: 'runewarden', ai: 'melee', hp: 1.4, dmg: 1.05, sp: 1.9, r: .36, elem: 'light', res: { light: 30 }, atk: { range: .85, cd: 1, windup: .3 }, xp: 1.3, loot: 1.2, aggro: 9, blood: RUNE };
  E.chaingolem = { act: 7, spr: 'chaingolem', ai: 'melee', hp: 2.5, dmg: .74, sp: 1.15, r: .5, elem: 'phys', res: { cold: 25 }, heavy: true, atk: { range: 1.1, cd: 1.8, windup: .6 }, xp: 2.3, loot: 2.1, aggro: 8, blood: RUNE };
  E.sigileye = { act: 7, spr: 'sigileye', ai: 'turret', hp: 1.4, dmg: .9, sp: 0, r: .38, elem: 'light', res: { light: 40 }, fly: 6, atk: { cd: 2.5, pattern: 'aim', count: 3, speed: 7, mult: .8, gfx: GFX(RUNE, 2, 'bolt') }, xp: 1.4, loot: 1.5, aggro: 9.5, light: ['#40c0a0', 22, .4], blood: RUNE };
  E.shackled = { act: 7, spr: 'shackled', ai: 'phaser', hp: .9, dmg: 1.15, sp: 2, r: .32, elem: 'shadow', res: { shadow: 35 }, fly: 5, atk: { range: .7, cd: 1.1, fade: 2 }, xp: 1.2, loot: 1.1, aggro: 9.5, blood: SHADE };
  E.runeimp = { act: 7, spr: 'runeimp', ai: 'swarm', hp: .42, dmg: 1.1, sp: 3.5, r: .24, elem: 'light', atk: { range: .55, cd: .7 }, xp: .5, loot: .4, aggro: 10.5, blood: RUNE };
  // ---------------------------------------------------------------- the Salt Flat
  E.saltelemental = { act: 7, spr: 'saltelemental', ai: 'melee', hp: 1.5, dmg: 1, sp: 1.7, r: .4, elem: 'cold', res: { cold: 35, fire: -15 }, atk: { range: .9, cd: 1.1, windup: .35 }, xp: 1.4, loot: 1.3, aggro: 9, blood: SALT };
  E.brineshrimp = { act: 7, spr: 'brineshrimp', ai: 'swarm', hp: .38, dmg: 1.1, sp: 3.7, r: .22, elem: 'phys', atk: { range: .5, cd: .65 }, xp: .45, loot: .35, aggro: 11, blood: ['#ffd0d0', '#e08080', '#803030'] };
  E.mirage = { act: 7, spr: 'mirage', ai: 'phaser', hp: .85, dmg: 1.2, sp: 2.2, r: .32, elem: 'fire', res: { fire: 35 }, atk: { range: .7, cd: 1.1, fade: 2.4 }, xp: 1.2, loot: 1.1, aggro: 10, blood: SALT };
  E.saltstrider = { act: 7, spr: 'saltstrider', ai: 'charger', hp: 1.2, dmg: 1.1, sp: 2.6, r: .4, elem: 'phys', atk: { range: 8, cd: 3.2, windup: .6, speed: 13, mult: 1.6 }, xp: 1.4, loot: 1.3, aggro: 10.5, blood: SALT };
  E.sunbleached = { act: 7, spr: 'sunbleached', ai: 'ranged', hp: .85, dmg: 1, sp: 1.9, r: .3, elem: 'fire', atk: { range: 8.5, keep: 5, cd: 2.2, speed: 8, count: 1, spread: 0, mult: 1.05, gfx: GFX(['#ffffff', '#ffe0a0', '#c08040'], 3, 'orb') }, xp: 1.2, loot: 1.1, aggro: 10.5, blood: BONE };
  // ---------------------------------------------------------------- the Ossuary
  E.bonegolem = { act: 7, spr: 'bonegolem', ai: 'melee', hp: 2.6, dmg: .74, sp: 1.15, r: .52, elem: 'phys', res: { shadow: 25, light: -20 }, heavy: true, atk: { range: 1.1, cd: 1.8, windup: .6 }, xp: 2.3, loot: 2.1, aggro: 8, onDeath: { spawn: { id: 'skullswarm', n: 2 } }, blood: BONE };
  E.skullswarm = { act: 7, spr: 'skullswarm', ai: 'swarm', hp: .38, dmg: 1.1, sp: 3.6, r: .22, elem: 'shadow', fly: 5, atk: { range: .5, cd: .65 }, xp: .4, loot: .3, aggro: 10.5, blood: BONE };
  E.bonepriest = { act: 7, spr: 'bonepriest', ai: 'summoner', hp: 1.2, dmg: .8, sp: 1.4, r: .32, elem: 'shadow', res: { shadow: 35 }, atk: { cd: 5.5, summon: 'skullswarm', n: 3, max: 7 }, xp: 1.7, loot: 1.6, aggro: 9, blood: BONE };
  E.ribcrawler = { act: 7, spr: 'ribcrawler', ai: 'leaper', hp: 1.1, dmg: 1.2, sp: 2.3, r: .36, elem: 'phys', atk: { range: 5.5, cd: 2.8, r: 1.2, mult: 1.35, air: .55 }, xp: 1.3, loot: 1.2, aggro: 9.5, blood: BONE };
  E.ossuarist = { act: 7, spr: 'ossuarist', ai: 'lobber', hp: .95, dmg: 1, sp: 1.5, r: .32, elem: 'shadow', res: { shadow: 30 }, atk: { range: 7.5, cd: 3, r: 1.3, mult: .8, pool: 3.5, poolMult: .5 }, xp: 1.2, loot: 1.2, aggro: 9, blood: BONE };
  // ---------------------------------------------------------------- the Trench (ranged)
  E.rifleghost = { act: 7, spr: 'rifleghost', ai: 'ranged', hp: .85, dmg: 1, sp: 1.8, r: .3, elem: 'phys', atk: { range: 10, keep: 6.5, cd: 2.2, speed: 11, count: 1, spread: 0, mult: 1.15, gfx: GFX(['#fff8d0', '#d0b080', '#605030'], 2, 'shard') }, xp: 1.2, loot: 1.2, aggro: 11, blood: MUD };
  E.grenadier = { act: 7, spr: 'grenadier', ai: 'lobber', hp: .95, dmg: 1, sp: 1.6, r: .32, elem: 'fire', atk: { range: 8.5, cd: 3, r: 1.5, mult: .9, pool: 2.5, poolMult: .5 }, xp: 1.3, loot: 1.2, aggro: 10, blood: MUD };
  E.gascloud = { act: 7, spr: 'gascloud', ai: 'phaser', hp: .8, dmg: 1.1, sp: 1.6, r: .4, elem: 'shadow', res: { shadow: 40, fire: -25 }, atk: { range: .8, cd: 1.1, fade: 2 }, xp: 1.1, loot: 1, aggro: 9, onDeath: { pool: { r: 1.6, dur: 4, mult: .45 } }, blood: ['#e0ffb0', '#a0c060', '#405020'] };
  E.wirecrawler = { act: 7, spr: 'wirecrawler', ai: 'swarm', hp: .45, dmg: 1.15, sp: 3.4, r: .26, elem: 'phys', atk: { range: .55, cd: .65 }, xp: .5, loot: .4, aggro: 10.5, blood: MUD };
  E.trenchbrute = { act: 7, spr: 'trenchbrute', ai: 'charger', hp: 1.8, dmg: .95, sp: 1.7, r: .46, elem: 'phys', heavy: true, atk: { range: 7.5, cd: 3.4, windup: .7, speed: 11, mult: 1.8 }, xp: 1.8, loot: 1.7, aggro: 9, blood: MUD };
  // ---------------------------------------------------------------- the Planetarium
  E.starsprite = { act: 7, spr: 'starsprite', ai: 'swarm', hp: .4, dmg: 1.1, sp: 3.6, r: .22, elem: 'light', fly: 8, atk: { range: .55, cd: .65 }, xp: .45, loot: .35, aggro: 11, light: ['#c0d0ff', 12, .35], blood: STAR };
  E.orbitdrone = { act: 7, spr: 'orbitdrone', ai: 'turret', hp: 1.4, dmg: .9, sp: 0, r: .38, elem: 'light', res: { light: 40 }, fly: 8, atk: { cd: 2.6, pattern: 'ring', count: 10, speed: 4.6, mult: .7, gfx: GFX(STAR, 2, 'orb') }, xp: 1.4, loot: 1.5, aggro: 9.5, light: ['#a0c0ff', 22, .4], blood: STAR };
  E.astronomer = { act: 7, spr: 'astronomer', ai: 'caster', hp: .85, dmg: 1.1, sp: 1.6, r: .32, elem: 'light', res: { light: 30 }, atk: { range: 9, cd: 3, delay: 1, r: 1.5, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: STAR };
  E.constellation = { act: 7, spr: 'constellation', ai: 'melee', hp: 1.5, dmg: 1.05, sp: 2, r: .42, elem: 'light', res: { light: 40, shadow: -20 }, atk: { range: .9, cd: 1, windup: .3 }, xp: 1.4, loot: 1.3, aggro: 9.5, light: ['#a0c0ff', 18, .35], blood: STAR };
  E.meteorite = { act: 7, spr: 'meteorite', ai: 'charger', hp: 1.1, dmg: 1.15, sp: 2.2, r: .38, elem: 'fire', res: { fire: 40 }, atk: { range: 8, cd: 3.2, windup: .6, speed: 13, mult: 1.7, }, xp: 1.3, loot: 1.2, aggro: 10, light: ['#ff9040', 18, .4], blood: ['#ffe0b0', '#ff7030', '#802010'] };
  // ---------------------------------------------------------------- Microsoft Word
  E.squiggle = { act: 7, spr: 'squiggle', ai: 'swarm', hp: .4, dmg: 1.1, sp: 3.6, r: .22, elem: 'fire', atk: { range: .55, cd: .65 }, xp: .45, loot: .35, aggro: 10.5, blood: ['#ffb0b0', '#ff2020', '#801010'] };
  E.clipart = { act: 7, spr: 'clipart', ai: 'melee', hp: 1.2, dmg: 1.1, sp: 2, r: .36, elem: 'phys', atk: { range: .8, cd: .95, windup: .28 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: INK };
  E.autocorrect = { act: 7, spr: 'autocorrect', ai: 'caster', hp: .85, dmg: 1.1, sp: 1.7, r: .32, elem: 'light', res: { light: 30 }, atk: { range: 9, cd: 2.8, delay: .9, r: 1.4, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 9.5, blood: INK };
  E.fontgolem = { act: 7, spr: 'fontgolem', ai: 'melee', hp: 2.5, dmg: .74, sp: 1.15, r: .5, elem: 'phys', heavy: true, atk: { range: 1.05, cd: 1.8, windup: .6 }, xp: 2.3, loot: 2.1, aggro: 8, blood: INK };
  E.wordart = { act: 7, spr: 'wordart', ai: 'ranged', hp: .9, dmg: 1, sp: 1.9, r: .34, elem: 'light', atk: { range: 8.5, keep: 5, cd: 2.2, speed: 7.5, count: 3, spread: .35, mult: .55, gfx: GFX(['#ffff80', '#ff80ff', '#4080ff'], 3, 'orb') }, xp: 1.2, loot: 1.2, aggro: 10, blood: INK };
  // ---------------------------------------------------------------- the Shadow Realm (teleporting ranged shades from every side)
  E.shade = { act: 7, spr: 'shade', ai: 'ranged', hp: .8, dmg: 1.05, sp: 2.2, r: .3, elem: 'shadow', res: { shadow: 40 }, fly: 5, atk: { range: 9, keep: 5.5, cd: 2, speed: 7, count: 1, spread: 0, mult: 1, gfx: GFX(SHADE, 3, 'orb') }, xp: 1.1, loot: 1, aggro: 13, blood: SHADE };
  E.voidblink = { act: 7, spr: 'voidblink', ai: 'phaser', hp: .85, dmg: 1.2, sp: 2.4, r: .3, elem: 'shadow', res: { shadow: 40 }, fly: 6, atk: { range: .7, cd: 1, fade: 1.4 }, xp: 1.2, loot: 1.1, aggro: 13, blood: SHADE };
  E.gloomhound = { act: 7, spr: 'gloomhound', ai: 'swarm', hp: .5, dmg: 1.15, sp: 3.8, r: .26, elem: 'shadow', atk: { range: .55, cd: .65 }, xp: .55, loot: .45, aggro: 13, blood: SHADE };
  E.shadowcaster = { act: 7, spr: 'shadowcaster', ai: 'caster', hp: .85, dmg: 1.1, sp: 1.8, r: .32, elem: 'shadow', res: { shadow: 40 }, atk: { range: 10, cd: 2.8, delay: .95, r: 1.5, mult: 1.5, count: 2 }, xp: 1.2, loot: 1.2, aggro: 13, blood: SHADE };

  // ---------------------------------------------------------------- bosses
  // The Rune Warden (lvl 62, rune prison miniboss): the prison's keeper, a statue of runes with a ring of keys that are also runes.
  B.runekeeper = { act: 7, boss: true, idle: 'pulse', mini: true, spr: 'runekeeper', hp: .36, dmg: 1, sp: 1.8, r: .65, elem: 'light', res: { light: 40, shadow: -15 },
    intro: 'rk_intro', outro: 'rk_outro',
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'checker', w: 3, cd: 2.8, size: 3, cell: 1.7, gap: 1.05, delay: 1, mult: 1.5, elem: 'light' },
        { use: 'brand', w: 2, cd: 2.6, follow: 2.2, lock: .6, r: 2, mult: 2.2, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'runeimp', n: 4, max: 8 } ] },
      { at: .5, say: 'boss.runekeeper.p2', sp: 2.1, moves: [
        { use: 'beam', w: 2, cd: 3.2, beams: 4, len: 9, dur: 2.8, rotSpeed: 1, windup: 1, mult: 1.6, elem: 'light' },
        { use: 'checker', w: 2, cd: 2.6, size: 4, cell: 1.6, gap: 1, delay: .95, mult: 1.5, elem: 'light' },
        { use: 'shield', w: 1, cd: 3, dur: 4, summon: { id: 'chaingolem', n: 1 } } ] } ] };
  // The Living Cursor (lvl 68, Word miniboss): a giant blinking text cursor and its I-beam. Types you out of existence.
  B.cursor = { act: 7, boss: true, idle: 'jitter', mini: true, spr: 'boss_cursor', hp: .36, dmg: 1, sp: 2.4, r: .55, elem: 'phys', res: { phys: 0, light: 20 },
    intro: 'cursor_intro', outro: 'cursor_outro',
    phases: [
      { at: 1, sp: 2.4, moves: [
        { use: 'typewriter', w: 3, cd: 2.8, rows: 2, cols: 10, rowGap: 2.4, mult: 1.6, elem: 'phys' },
        { use: 'teleport', w: 2, cd: 2.2, to: 'near', then: { use: 'slam', at: 'self', r: 2.2, delay: .7, mult: 2, elem: 'phys' } },
        { use: 'summon', w: 1, cd: 3, id: 'squiggle', n: 5, max: 10 } ] },
      { at: .5, say: 'boss.cursor.p2', sp: 2.7, moves: [
        { use: 'typewriter', w: 3, cd: 2.4, rows: 3, cols: 12, rowGap: 2.2, mult: 1.6, elem: 'phys' },
        { use: 'pages', w: 2, cd: 2.4, n: 5, speed: 2.6, life: 6, mult: .9 },
        { use: 'wall', w: 2, cd: 3, gapW: 3, speed: 4.4, mult: 2.2, elem: 'phys', dir: 'aim' } ] } ] };
  // THE JAILER OF SHADOWS (lvl 70, act boss, the Shadow Realm): the dark that the vampire lord bound to keep his prison. It fights
  // from everywhere at once: blinks, swarms of shades, lights out.
  B.jailer = { act: 7, boss: true, idle: 'flicker', mini: false, spr: 'boss_jailer', hp: 1, dmg: 1, sp: 2.4, r: .7, elem: 'shadow', res: { shadow: 50, light: -25 },
    laugh: { snd: 'laugh', col: '#b88ae8', p: .2 }, intro: 'jailer_intro', outro: 'jailer_outro',
    phases: [
      { at: 1, sp: 2.4, moves: [
        { use: 'teleport', w: 3, cd: 2, to: 'far', then: { use: 'volley', n: 7, spread: .8, speed: 7, mult: .7, elem: 'shadow', bursts: 2, gap: .3 } },
        { use: 'chase', w: 2, cd: 2.4, n: 6, gap: .35, r: 1.1, delay: .6, mult: 1.5, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 2.8, id: 'shade', n: 3, max: 8 },
        { use: 'orbs', w: 1, cd: 2.6, n: 4, speed: 2.4, life: 7, mult: 1, elem: 'shadow' } ] },
      { at: .66, say: 'boss.jailer.p2', sp: 2.7, moves: [
        { use: 'lightsout', w: 0, once: true, dur: 6 },
        { use: 'batform', w: 2, cd: 2.4, to: 'behind', n: 8, mult: .45, then: { use: 'slam', at: 'self', r: 2.4, delay: .7, mult: 2.2, elem: 'shadow' } },
        { use: 'nova', w: 2, cd: 2.6, speed: 5, width: .8, mult: 1.9, elem: 'shadow', n: 2, gap: .8 },
        { use: 'summon', w: 1, cd: 2.4, id: 'voidblink', n: 3, max: 8 } ] },
      { at: .33, say: 'boss.jailer.p3', sp: 3, moves: [
        { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .8, dmgMult: 1.1 },
        { use: 'spiral', w: 2, cd: 3, arms: 5, rate: 7, speed: 4.6, dur: 3.5, mult: .6, elem: 'shadow' },
        { use: 'teleport', w: 2, cd: 1.8, to: 'near', then: { use: 'nova', n: 1, speed: 5.5, mult: 1.8, elem: 'shadow', gap: .7 } },
        { use: 'rain', w: 2, cd: 2.4, n: 10, r: 1.3, delay: 1, spreadR: 6, dur: 2.2, mult: 1.5, elem: 'shadow', track: true },
        { use: 'summon', w: 1, cd: 2.2, id: 'gloomhound', n: 5, max: 12 } ] } ] };

  // ---------------------------------------------------------------- zones (route B)
  // the prison town: no thralls here. A fellow inmate runs the commissary (Shiv) and an old lifer knows the prison (Mott).
  const NPCS = tag => [{ id: 'shiv', role: 'vendor', dlg: 'shiv_' + tag }, { id: 'mott', role: 'talk', dlg: 'mott_' + tag }];
  const P = (n, table) => ({ n, size: [3, 6], table, magic: .14, rare: .04 });
  Z.b7camp = { act: 7, side: 'b', lvl: 61, theme: 'penitentiary', next: 'b7z1', prev: 'b6boss', camp: true,
    layout: { type: 'camp', size: 30, seed: 7201, radius: 7 }, packs: null, mini: null, boss: null, story: { enter: 'b7camp_enter', clear: null }, music: 'graves', npcs: NPCS('b7') };
  Z.b7z1 = { act: 7, side: 'b', lvl: 61, theme: 'runeprison', next: 'b7z2', prev: 'b7camp',
    layout: { mapdef: 'b7_runeprison', type: 'rooms', size: 58, seed: 7211, chests: 3 },
    packs: P(13, [['runewarden', 4], ['chaingolem', 2], ['sigileye', 1], ['shackled', 3], ['runeimp', 3]]), mini: 'runekeeper', boss: null, story: { enter: 'b7z1_enter', clear: 'b7z1_clear' }, music: 'graves' };
  Z.b7z2 = { act: 7, side: 'b', lvl: 63, theme: 'saltflat', next: 'b7z3', prev: 'b7z1',
    layout: { mapdef: 'b7_saltflat', type: 'open', size: 56, seed: 7221, chests: 3, mobScale: .4 },
    packs: P(13, [['saltelemental', 3], ['brineshrimp', 4], ['mirage', 2], ['saltstrider', 2], ['sunbleached', 2]]), mini: null, boss: null, story: { enter: 'b7z2_enter', clear: 'b7z2_clear' }, music: 'dusk' };
  Z.b7z3 = { act: 7, side: 'b', lvl: 64, theme: 'ossuary', next: 'b7z4', prev: 'b7z2',
    layout: { mapdef: 'b7_ossuary', type: 'cave', size: 58, seed: 7231, chests: 3 },
    packs: P(13, [['bonegolem', 2], ['skullswarm', 4], ['bonepriest', 2], ['ribcrawler', 3], ['ossuarist', 2]]), mini: null, boss: null, story: { enter: 'b7z3_enter', clear: 'b7z3_clear' }, music: 'graves' };
  Z.b7z4 = { act: 7, side: 'b', lvl: 65, theme: 'trench', next: 'b7z5', prev: 'b7z3',
    layout: { mapdef: 'b7_trench', type: 'open', size: 58, seed: 7241, chests: 3 },
    packs: P(13, [['rifleghost', 4], ['grenadier', 3], ['gascloud', 2], ['wirecrawler', 3], ['trenchbrute', 1]]), mini: null, boss: null, story: { enter: 'b7z4_enter', clear: 'b7z4_clear' }, music: 'redmoon' };
  Z.b7z5 = { act: 7, side: 'b', lvl: 66, theme: 'planetarium', next: 'b7z6', prev: 'b7z4',
    layout: { mapdef: 'b7_planetarium', type: 'rooms', size: 58, seed: 7251, chests: 3 },
    packs: P(13, [['starsprite', 4], ['orbitdrone', 1], ['astronomer', 2], ['constellation', 2], ['meteorite', 2]]), mini: null, boss: null, story: { enter: 'b7z5_enter', clear: 'b7z5_clear' }, music: 'waltz' };
  Z.b7z6 = { act: 7, side: 'b', lvl: 68, theme: 'msword', next: 'b7boss', prev: 'b7z5',
    layout: { mapdef: 'b7_msword', type: 'rooms', size: 58, seed: 7261, chests: 3 },
    packs: P(13, [['squiggle', 4], ['clipart', 3], ['autocorrect', 2], ['fontgolem', 1], ['wordart', 2]]), mini: 'cursor', boss: null, story: { enter: 'b7z6_enter', clear: 'b7z6_clear' }, music: 'waltz' };
  Z.b7boss = { act: 7, side: 'b', lvl: 70, theme: 'shadowrealm', next: 'b8camp', prev: 'b7z6',
    layout: { mapdef: 'b7_shadowrealm', type: 'open', size: 58, seed: 7271, bossR: 12, chests: 2 },
    packs: P(14, [['shade', 4], ['voidblink', 3], ['gloomhound', 4], ['shadowcaster', 2]]), mini: null, boss: 'jailer', story: { enter: 'b7boss_enter', clear: 'b7boss_clear' }, music: 'sovereign' };
})();
