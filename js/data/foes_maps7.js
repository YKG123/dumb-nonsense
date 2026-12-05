// Lanternwitch — MAP RULERS for the campaign maps, batch 2 (floatmarket .. ironchoir in AREA_IDS order). Wired in js/data/maps.js M.CAMP_RULERS.
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes7.js.  quiet: true = never shouts. hp/dmg normalised (js/maps.js).
// New moves here: wake (Ferry Grandmother), drift (Puffball, Anaesthetist), ricochet (Club Pro, Enforcer), yarn (Nana): js/boss_moves_maps.js.
(function () {
  const LW = window.LW;
  LW.BOSSES = LW.BOSSES || {};
  const B = LW.BOSSES;
  const boss = (o) => Object.assign({ act: 8, boss: true, quiet: true, hp: 1, dmg: 1 }, o);
  const ENRAGE = { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 };
  const RIVER = ['#e0f0d0', '#80a860', '#2a4a28'], ICE = ['#f0fcff', '#a0d8f0', '#3a6890'], FROST = ['#ffffff', '#c8e0f0', '#5a7890'], SPORE = ['#fff0d0', '#d8b890', '#6a5030'],
    PETAL = ['#ffd0e0', '#e04880', '#601030'], BARK = ['#d0c0a8', '#6a5040', '#201810'], GRASS = ['#e8ffd0', '#70c040', '#204a10'], STRAW = ['#fff0b0', '#d8b050', '#6a4a18'],
    WOOL = ['#ffe0f0', '#e090c0', '#803060'], EARTH = ['#c0b8a8', '#6a6050', '#2a2418'], BIRCH = ['#ffffff', '#d8d8c8', '#3a3a30'], BLOOD = ['#ff8a80', '#c82838', '#6a1020'],
    EMBER = ['#ffd890', '#ff6020', '#401008'], RAT = ['#c0b0a0', '#6a5a50', '#2a2020'], LOCH = ['#a0d0c0', '#3a7a6a', '#0a2a24'], DIESEL = ['#e0e0e0', '#6a6a70', '#1a1a20'],
    GHAST = ['#f0f0d0', '#b0b080', '#4a4a30'], JERSEY = ['#ffffff', '#d02030', '#4a0810'], GAS = ['#e0fff0', '#90d0b0', '#3a6a58'], CHROME = ['#e8f0ff', '#8090b0', '#202838'];
  const TRUCK = { body: '#c8c8cc', hi: '#f0f0f4', lo: '#8a8a90', dark: '#2a2a30', stripe: '#d03020', stripe2: '#ff6040', win: '#a8d8ff', winLo: '#304050', roof: '#b0b0b4', face: '#e02820', lamp: '#fff8d0', tail: '#ff3020' };

  // FLOATING MARKET: THE FERRY GRANDMOTHER -- a tiny old woman in a conical hat standing in a sampan heaped with fruit, a long oar
  B.nr_ferrygran = boss({ idle: 'float', spr: 'boss_ferrygran', sp: 1.6, r: .95, elem: 'cold', res: { cold: 35, phys: 15, fire: -20 }, blood: RIVER,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'wake', w: 3, cd: 2.6, windup: .65, len: 9, speed: 9, every: .18, bmult: .5, mult: 1.6 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'glob', n: 4, r: 1.3, mult: 1.2, elem: 'cold', col: 'gold', snd: 'swing' },
        { use: 'summon', w: 1, cd: 3, id: 'spiritwisp', n: 2, max: 4 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'wake', w: 3, cd: 2.4, windup: .55, len: 11, speed: 10, every: .15, bmult: .5, mult: 1.6 },
        { use: 'boomerang', w: 2, cd: 2.6, n: 2, spread: .5, len: 7, speed: 9, mult: 1.3, col: 'cold' },
        { use: 'bubbles', w: 2, cd: 2.6, n: 5, speed: 1.8, mult: .4, pop: 1.1, r: 1.3, elem: 'cold' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'wake', w: 3, cd: 2.2, windup: .5, len: 12, speed: 11, every: .12, bmult: .5, mult: 1.6 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'glob', n: 6, r: 1.3, mult: 1.2, elem: 'cold', col: 'gold', snd: 'swing' },
        { use: 'boomerang', w: 2, cd: 2.4, n: 3, spread: .6, len: 7.5, speed: 9.5, mult: 1.3, col: 'cold' }, ENRAGE ] } ] });

  // FREEZER: THE WALK-IN -- a walk-in freezer come alive, its door a mouth, icicle teeth, frozen cuts hanging inside
  B.nr_walkin = boss({ idle: 'heave', spr: 'boss_walkin', sp: 1.2, r: 1.05, elem: 'cold', res: { cold: 50, phys: 20, fire: -30 }, blood: ICE,
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'spiral', w: 3, cd: 3, arms: 4, rate: 7, speed: 4.2, dur: 2.6, mult: .55, elem: 'cold' },
        { use: 'splitter', w: 2, cd: 2.6, n: 1, speed: 6, mult: 1.2, split: 8, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'frostsprite', n: 4, max: 8 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'wall', w: 3, cd: 3.4, gapW: 2.6, speed: 3.6, mult: 1.5, elem: 'cold', dir: 'aim' },
        { use: 'pull', w: 2, cd: 4, dur: 1.6, str: 2.2, then: { use: 'nova', n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'cold' } },
        { use: 'splitter', w: 2, cd: 2.4, n: 2, spread: .8, speed: 6, mult: 1.2, split: 8, elem: 'cold' } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'wall', w: 3, cd: 3, gapW: 2.4, speed: 3.8, mult: 1.5, elem: 'cold', dir: 'aim' },
        { use: 'spiral', w: 2, cd: 2.8, arms: 5, rate: 8, speed: 4.4, dur: 2.8, mult: .55, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'yeti', n: 1, max: 2 }, ENRAGE ] } ] });

  // FROSTPINE: THE WHITE STAG -- a huge pale stag, its antlers a thicket of icicles, breath smoking
  B.nr_whitestag = boss({ idle: 'breathe', spr: 'boss_whitestag', sp: 2.2, r: 1, elem: 'cold', res: { cold: 45, light: 15, fire: -25 }, blood: FROST,
    phases: [
      { at: 1, sp: 2.2, moves: [
        { use: 'charge', w: 3, cd: 3, len: 10, windup: .8, mult: 1.9 },
        { use: 'chase', w: 2, cd: 3, n: 5, gap: .38, r: 1.1, mult: 1.4, elem: 'cold', col: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'frosthound', n: 3, max: 6 } ] },
      { at: .6, sp: 2.4, moves: [
        { use: 'charge', w: 3, cd: 2.6, len: 11, windup: .7, mult: 2 },
        { use: 'ring', w: 2, cd: 2.4, n: 18, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'cold' },
        { use: 'leap', w: 2, cd: 3, r: 2.2, mult: 2, air: .8 } ] },
      { at: .3, sp: 2.6, moves: [
        { use: 'charge', w: 3, cd: 2.4, len: 12, windup: .65, mult: 2 },
        { use: 'chase', w: 2, cd: 2.8, n: 8, gap: .3, r: 1.1, mult: 1.4, elem: 'cold', col: 'cold' },
        { use: 'fissure', w: 2, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'cold', col: 'cold' }, ENRAGE ] } ] });

  // FUNGUS: THE PUFFBALL -- a vast cracked puffball mushroom on a root-foot, breathing out spore clouds that follow you
  B.nr_puffball = boss({ idle: 'pulse', spr: 'boss_puffball', sp: 1.1, r: 1.05, elem: 'phys', res: { phys: 20, cold: 20, fire: -30 }, blood: SPORE,
    phases: [
      { at: 1, sp: 1.1, moves: [
        { use: 'drift', w: 3, cd: 2.8, n: 3, r: 1.4, life: 6, speed: 1.1, mult: .35, col: 'sand' },
        { use: 'toss', w: 2, cd: 2.6, obj: 'glob', n: 4, r: 1.3, mult: 1.2, elem: 'phys', col: 'sand', snd: 'slurp' },
        { use: 'summon', w: 1, cd: 3, id: 'spiderling', n: 5, max: 10 } ] },
      { at: .6, sp: 1.3, moves: [
        { use: 'drift', w: 3, cd: 2.6, n: 4, r: 1.5, life: 6.5, speed: 1.2, mult: .35, col: 'sand' },
        { use: 'bloat', w: 2, cd: 3.4, windup: 1.2, r: 3, mult: 2, elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'myconid', n: 1, max: 2 } ] },
      { at: .3, sp: 1.5, moves: [
        { use: 'drift', w: 3, cd: 2.4, n: 5, r: 1.5, life: 7, speed: 1.3, mult: .35, col: 'sand' },
        { use: 'bloat', w: 2, cd: 3, windup: 1, r: 3.4, mult: 2.1, elem: 'phys' },
        { use: 'ring', w: 2, cd: 2.4, n: 20, speed: 4, mult: .7, rings: 2, gap: .4, twist: .2, elem: 'phys' }, ENRAGE ] } ] });

  // PHANTASMAGORIA (garden): THE VENUS QUEEN -- a flytrap the size of a carriage, a ring of eyes round its jaws, vines for legs
  B.nr_venusqueen = boss({ idle: 'sway', spr: 'boss_venusqueen', sp: 1.4, r: 1, elem: 'phys', res: { phys: 20, light: 20, fire: -30 }, blood: PETAL,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'burrow', w: 3, cd: 3.6, mult: 1.8, r: 2 },
        { use: 'spew', w: 2, cd: 3, windup: .85, dur: 1.5, cone: .55, len: 7, mult: 1.1, elem: 'phys', col: 'pink' },
        { use: 'summon', w: 1, cd: 3, id: 'snapflower', n: 2, max: 4 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'tongue', w: 3, cd: 2.6, windup: .6, len: 8, mult: 1, col: 'green', then: { use: 'slam', at: 'self', r: 2.4, delay: .75, mult: 2 } },
        { use: 'chase', w: 2, cd: 3, n: 6, gap: .34, r: 1.1, mult: 1.4, elem: 'phys', col: 'green' },
        { use: 'orbs', w: 2, cd: 2.6, n: 4, speed: 2.6, life: 6, mult: 1.1, elem: 'light' } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'tongue', w: 3, cd: 2.4, windup: .55, len: 9, mult: 1, col: 'green', then: { use: 'slam', at: 'self', r: 2.6, delay: .72, mult: 2.1, shock: 1 } },
        { use: 'burrow', w: 2, cd: 3.2, mult: 1.9, r: 2.2 },
        { use: 'summon', w: 1, cd: 3, id: 'sporefairy', n: 4, max: 8 }, ENRAGE ] } ] });

  // GLOAMWOOD: THE LANTERN-EATER -- a gaunt grey thing on stilt legs; a swallowed lantern burns in its ribs
  B.nr_lanterneater = boss({ idle: 'sway', spr: 'boss_lanterneater', sp: 1.9, r: .85, elem: 'shadow', res: { shadow: 40, fire: 15, light: -30 }, blood: BARK, light: ['#ffb040', 36, .4],
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'pounce', w: 3, cd: 2.8, n: 3, r: 1.7, mult: 1.6 },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'bat', n: 4, max: 8 } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'lightsout', w: 2, cd: 9, dur: 5 },
        { use: 'pounce', w: 3, cd: 2.6, n: 4, r: 1.7, mult: 1.6 },
        { use: 'orbs', w: 2, cd: 2.6, n: 4, speed: 2.6, life: 6, mult: 1.1, elem: 'fire' } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'lockon', w: 3, cd: 2.6, n: 3, gap: .7, track: 1.1, hold: .35, len: 15, mult: 2.1, elem: 'fire' },
        { use: 'lightsout', w: 1, cd: 8, dur: 5 },
        { use: 'summon', w: 2, cd: 3, id: 'wolf', n: 2, max: 4 }, ENRAGE ] } ] });

  // GOLF COURSE: THE CLUB PRO -- a sunburnt golf pro in plus-fours and a visor, a bag of clubs, balls that bounce off everything
  B.nr_clubpro = boss({ idle: 'breathe', spr: 'boss_clubpro', sp: 1.8, r: .8, elem: 'phys', res: { phys: 25, light: 15, cold: -20 }, blood: GRASS,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'ricochet', w: 3, cd: 2.4, n: 1, windup: .75, speed: 12, bounces: 4, mult: 1.3 },
        { use: 'boomerang', w: 2, cd: 2.6, n: 1, len: 7, speed: 9, mult: 1.4, col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'gopher', n: 3, max: 6 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'ricochet', w: 3, cd: 2.2, n: 3, gap: .3, windup: .7, speed: 12, bounces: 4, mult: 1.2 },
        { use: 'charge', w: 2, cd: 3, len: 10, windup: .8, mult: 1.9 },
        { use: 'meteor', w: 1, cd: 3.2, n: 3, gap: .4, r: 1.6, mult: 1.8, elem: 'phys', col: 'ivory' } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'ricochet', w: 3, cd: 2, n: 5, gap: .22, windup: .65, speed: 13, bounces: 5, mult: 1.2 },
        { use: 'boomerang', w: 2, cd: 2.4, n: 3, spread: .6, len: 7.5, speed: 9.5, mult: 1.3, col: 'iron' },
        { use: 'summon', w: 1, cd: 3, id: 'golfcart', n: 1, max: 2 }, ENRAGE ] } ] });

  // GRANARY: THE SCARECROW REEVE -- a scarecrow steward with a ledger nailed to his chest, a reaping hook, crows in his hat
  B.nr_reeve = boss({ idle: 'sway', spr: 'boss_reeve', sp: 1.7, r: .85, elem: 'phys', res: { phys: 20, shadow: 20, fire: -35 }, blood: STRAW,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'boomerang', w: 3, cd: 2.6, n: 1, len: 7, speed: 9, mult: 1.4, col: 'sand' },
        { use: 'rain', w: 2, cd: 3, n: 10, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'phys', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'weresheep', n: 3, max: 6 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'boomerang', w: 3, cd: 2.4, n: 2, spread: .5, len: 7.5, speed: 9.5, mult: 1.3, col: 'sand' },
        { use: 'volley', w: 2, cd: 2, n: 6, spread: .7, speed: 7, mult: .7, elem: 'shadow', bursts: 2, gap: .35 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'barrel', n: 3, r: 1.3, mult: 1.3, elem: 'phys' } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'boomerang', w: 3, cd: 2.2, n: 3, spread: .6, len: 8, speed: 10, mult: 1.3, col: 'sand' },
        { use: 'rain', w: 2, cd: 2.8, n: 16, r: 1.1, delay: .9, spreadR: 5, dur: 2, mult: 1.3, elem: 'phys', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'haggis', n: 3, max: 6 }, ENRAGE ] } ] });

  // VISITATION (grandma): NANA -- a tiny grandmother in a rocking chair that walks on its rockers, knitting needles going
  B.nr_nana = boss({ idle: 'sway', spr: 'boss_nana', sp: 1.4, r: .85, elem: 'phys', res: { phys: 20, shadow: 25, fire: -20 }, blood: WOOL,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'yarn', w: 3, cd: 2.4, n: 1, dur: 4, speed: 3.4, mult: .9 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'glob', n: 4, r: 1.3, mult: 1.2, elem: 'phys', col: 'sand', snd: 'swing' },
        { use: 'summon', w: 1, cd: 3, id: 'housecat', n: 3, max: 6 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'yarn', w: 3, cd: 2.4, n: 2, dur: 4.5, speed: 3.6, mult: .9 },
        { use: 'web', w: 2, cd: 3.2, n: 3, r: 1.6, dur: 5 },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 7.5, mult: .75, elem: 'phys', bursts: 2 } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'yarn', w: 3, cd: 2.2, n: 3, dur: 5, speed: 3.8, mult: .9 },
        { use: 'web', w: 2, cd: 3, n: 4, r: 1.6, dur: 5 },
        { use: 'summon', w: 1, cd: 3, id: 'porcelaindoll', n: 2, max: 4 }, ENRAGE ] } ] });

  // GRAVEYARD: THE SEXTON -- the gravedigger, a lantern on his spade, a coat of clay, too many fingers
  B.nr_sexton = boss({ idle: 'breathe', spr: 'boss_sexton', sp: 1.6, r: .85, elem: 'shadow', res: { shadow: 35, phys: 15, light: -25 }, blood: EARTH,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'fissure', w: 3, cd: 3, lines: 1, len: 9, mult: 1.6, elem: 'shadow' },
        { use: 'slam', w: 2, cd: 2.6, at: 'player', r: 2, delay: .9, mult: 2, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'skelarcher', n: 2, max: 4 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'fissure', w: 3, cd: 2.8, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'shadow' },
        { use: 'chase', w: 2, cd: 3, n: 6, gap: .34, r: 1.1, mult: 1.4, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'wisp', n: 3, max: 6 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'burrow', w: 3, cd: 3.2, mult: 1.9, r: 2.2 },
        { use: 'fissure', w: 2, cd: 2.8, lines: 5, fan: .4, len: 9, mult: 1.6, elem: 'shadow' },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 2.2, delay: .8, mult: 2, elem: 'shadow', shock: 1 }, ENRAGE ] } ] });

  // BIRCH FOREST (grove): THE ELDER BIRCH -- a white birch walking on its roots, its bark peeling into eyes
  B.nr_elderbirch = boss({ idle: 'sway', spr: 'boss_elderbirch', sp: 1.2, r: 1, elem: 'phys', res: { phys: 30, cold: 20, fire: -35 }, blood: BIRCH,
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'fissure', w: 3, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'phys', col: 'green' },
        { use: 'orbs', w: 2, cd: 2.6, n: 4, speed: 2.6, life: 6, mult: 1.1, elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'spiritwisp', n: 3, max: 6 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'spiral', w: 3, cd: 3, arms: 4, rate: 7, speed: 4, dur: 2.6, mult: .55, elem: 'phys' },
        { use: 'fissure', w: 2, cd: 2.8, lines: 4, fan: .4, len: 9, mult: 1.6, elem: 'phys', col: 'green' },
        { use: 'summon', w: 1, cd: 3, id: 'treant', n: 1, max: 2 } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'web', w: 2, cd: 3, n: 4, r: 1.6, dur: 5 },
        { use: 'spiral', w: 3, cd: 2.8, arms: 5, rate: 8, speed: 4.2, dur: 2.8, mult: .55, elem: 'phys' },
        { use: 'fissure', w: 2, cd: 2.6, lines: 5, fan: .4, len: 10, mult: 1.6, elem: 'phys', col: 'green' }, ENRAGE ] } ] });

  // CULT (halls): THE CHOIRMASTER -- a vampire choirmaster in a red cassock, baton raised, mouth stitched into a permanent O
  B.nr_choirmaster = boss({ idle: 'sway', spr: 'boss_choirmaster', sp: 1.7, r: .8, elem: 'shadow', res: { shadow: 40, phys: 10, light: -30 }, blood: BLOOD,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'ring', w: 3, cd: 2.4, n: 16, speed: 4.2, mult: .7, rings: 3, gap: .3, twist: .25, elem: 'shadow' },
        { use: 'drain', w: 2, cd: 3.4, windup: .6, dur: 2.6, len: 7 },
        { use: 'summon', w: 1, cd: 3, id: 'thrall', n: 3, max: 6 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'wail', w: 2, cd: 4, mult: 1.2 },
        { use: 'rain', w: 3, cd: 3, n: 12, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'shadow', col: 'blood', track: true },
        { use: 'ring', w: 2, cd: 2.2, n: 18, speed: 4.4, mult: .7, rings: 3, gap: .3, twist: .25, elem: 'shadow' } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'drain', w: 2, cd: 3, windup: .5, dur: 3, len: 8 },
        { use: 'wail', w: 2, cd: 3.6, mult: 1.2 },
        { use: 'rain', w: 3, cd: 2.8, n: 16, r: 1.1, delay: .9, spreadR: 5, dur: 2, mult: 1.3, elem: 'shadow', col: 'blood', track: true }, ENRAGE ] } ] });

  // FORGE (hellgate): THE ANVIL -- a squat horned smith whose torso IS an anvil, a hammer bigger than you, sparks for blood
  B.nr_anvil = boss({ idle: 'heave', spr: 'boss_anvil', sp: 1.3, r: 1.05, elem: 'fire', res: { fire: 45, phys: 30, cold: -30 }, blood: EMBER, light: ['#ff8030', 44, .4],
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'slam', w: 3, cd: 2.6, at: 'player', r: 2.2, delay: .85, mult: 2.1, elem: 'fire', shock: 1 },
        { use: 'meteor', w: 2, cd: 3, n: 3, gap: .4, r: 2, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'impdrone', n: 3, max: 6 } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'fissure', w: 3, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'fire' },
        { use: 'slam', w: 2, cd: 2.4, at: 'self', r: 3, delay: .85, mult: 2.1, elem: 'fire', shock: 2 },
        { use: 'checker', w: 2, cd: 3.2, cell: 1.7, size: 3, mult: 1.5, elem: 'fire' } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'slam', w: 3, cd: 2.2, at: 'player', r: 2.4, delay: .8, mult: 2.1, elem: 'fire', shock: 2 },
        { use: 'meteor', w: 2, cd: 3, n: 6, gap: .3, r: 2, mult: 2, elem: 'fire' },
        { use: 'fissure', w: 2, cd: 2.8, lines: 5, fan: .4, len: 9, mult: 1.6, elem: 'fire' }, ENRAGE ] } ] });

  // ALLEYWAYS (hideout): THE FENCE -- three rats in a long trench coat, a hat pulled low, the lining full of knives
  B.nr_fence = boss({ idle: 'jitter', spr: 'boss_fence', sp: 2, r: .8, elem: 'phys', res: { phys: 20, shadow: 25, fire: -20 }, blood: RAT,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'volley', w: 3, cd: 2, n: 5, spread: .5, speed: 8, mult: .75, elem: 'phys', bursts: 2 },
        { use: 'teleport', w: 2, cd: 2.4, to: 'far', then: { use: 'volley', n: 7, spread: .7, speed: 8, mult: .7, elem: 'phys' } },
        { use: 'summon', w: 1, cd: 3, id: 'alleycat', n: 3, max: 6 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'boomerang', w: 3, cd: 2.4, n: 3, spread: .6, len: 7, speed: 9.5, mult: 1.2, col: 'iron' },
        { use: 'flurry', w: 2, cd: 3, n: 3, windup: .5, speed: 14, len: 5.5, mult: 1.4 },
        { use: 'summon', w: 1, cd: 3, id: 'thug', n: 2, max: 4 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'flurry', w: 3, cd: 2.8, n: 4, windup: .45, speed: 15, len: 6, mult: 1.4 },
        { use: 'volley', w: 2, cd: 1.8, n: 9, spread: .9, speed: 8.5, mult: .7, elem: 'phys', bursts: 3 },
        { use: 'boomerang', w: 2, cd: 2.4, n: 4, spread: .7, len: 7.5, speed: 10, mult: 1.2, col: 'iron' }, ENRAGE ] } ] });

  // HIGHLAND: THE LOCH BEAST -- a long-necked loch monster, mossy humps, a tartan scarf someone knitted it
  B.nr_lochbeast = boss({ idle: 'float', spr: 'boss_lochbeast', sp: 1.7, r: 1.05, elem: 'cold', res: { cold: 40, phys: 15, light: -20 }, blood: LOCH,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'burrow', w: 3, cd: 3.6, mult: 1.8, r: 2 },
        { use: 'bubbles', w: 2, cd: 2.6, n: 5, speed: 1.8, mult: .4, pop: 1.1, r: 1.3, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'kelpie', n: 2, max: 4 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'chase', w: 3, cd: 3, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'cold', col: 'teal' },
        { use: 'leap', w: 2, cd: 3, r: 2.4, mult: 2, air: .9 },
        { use: 'wail', w: 2, cd: 4, mult: 1.2 } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'burrow', w: 3, cd: 3.2, mult: 1.9, r: 2.2 },
        { use: 'chase', w: 2, cd: 2.8, n: 9, gap: .28, r: 1.2, mult: 1.5, elem: 'cold', col: 'teal' },
        { use: 'bubbles', w: 2, cd: 2.4, n: 8, speed: 2, mult: .45, pop: 1.2, r: 1.4, elem: 'cold' }, ENRAGE ] } ] });

  // FREEWAY (highway): THE JACKKNIFE -- a semi-truck cab standing on its back wheels, grille for teeth, headlights for eyes.
  // He calls in traffic: lanes open across the floor and trucks come through (the railway move, truck colours).
  B.nr_jackknife = boss({ idle: 'jitter', spr: 'boss_jackknife', sp: 1.6, r: 1.05, elem: 'phys', res: { phys: 35, fire: 15, cold: -20 }, blood: DIESEL, light: ['#fff8d0', 40, .4],
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'railway', w: 3, cd: 2.6, n: 1, len: 30, warn: 3, speed: 24, cars: 4, dmg: .5, cols: TRUCK },
        { use: 'charge', w: 3, cd: 2.8, len: 11, windup: .8, mult: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'roadhound', n: 4, max: 8 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'railway', w: 3, cd: 2.4, n: 2, len: 32, warn: 2.8, speed: 26, cars: 4, dmg: .5, cols: TRUCK },
        { use: 'charge', w: 3, cd: 2.6, len: 12, windup: .7, mult: 2 },
        { use: 'toss', w: 1, cd: 2.6, obj: 'barrel', n: 4, r: 1.3, mult: 1.3, elem: 'fire' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'railway', w: 3, cd: 2.2, n: 2, len: 34, warn: 2.6, speed: 28, cars: 5, dmg: .5, cols: TRUCK },
        { use: 'charge', w: 3, cd: 2.4, len: 13, windup: .65, mult: 2.1 },
        { use: 'summon', w: 1, cd: 3, id: 'wreckling', n: 3, max: 6 }, ENRAGE ] } ] });

  // GHAST HIVE: THE SWARM WITHIN -- a hollow grey husk of a giant, its chest a honeycomb that ghast drones pour out of
  B.nr_swarmwithin = boss({ idle: 'pulse', spr: 'boss_swarmwithin', sp: 1.3, r: 1, elem: 'phys', res: { phys: 25, shadow: 20, fire: -30 }, blood: GHAST,
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'brood', w: 3, cd: 2.8, n: 3, max: 6, hatch: 4, id: 'ghastdrone', into: 2 },
        { use: 'spew', w: 2, cd: 3, windup: .85, dur: 1.5, cone: .55, len: 7, mult: 1.1, elem: 'phys', col: 'sand' },
        { use: 'summon', w: 1, cd: 3, id: 'ghastdrone', n: 4, max: 8 } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'chase', w: 3, cd: 3, n: 7, gap: .32, r: 1.2, mult: 1.5, elem: 'phys', col: 'sand' },
        { use: 'brood', w: 2, cd: 2.8, n: 3, max: 6, hatch: 4, id: 'hivenurse', into: 1 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'glob', n: 5, r: 1.3, mult: 1.2, elem: 'phys', col: 'sand', snd: 'slurp', pool: { r: 1.2, dur: 4, mult: .4 } } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'spew', w: 3, cd: 2.8, windup: .7, dur: 2.4, cone: .9, len: 8, mult: 1.1, elem: 'phys', col: 'sand', poolEvery: 2 },
        { use: 'chase', w: 2, cd: 2.8, n: 9, gap: .28, r: 1.2, mult: 1.5, elem: 'phys', col: 'sand' },
        { use: 'summon', w: 2, cd: 3, id: 'ghast', n: 2, max: 4 }, ENRAGE ] } ] });

  // ARENA (hockey): THE ENFORCER -- a wolf in a hockey jersey and a goalie mask, no teeth left, stick over his shoulder
  B.nr_enforcer = boss({ idle: 'jitter', spr: 'boss_enforcer', sp: 2.3, r: .85, elem: 'phys', res: { phys: 30, cold: 25, fire: -20 }, blood: JERSEY,
    phases: [
      { at: 1, sp: 2.3, moves: [
        { use: 'ricochet', w: 3, cd: 2.4, n: 1, windup: .7, speed: 13, bounces: 4, mult: 1.3, col: 'ink' },
        { use: 'charge', w: 3, cd: 2.8, len: 10, windup: .75, mult: 2 },
        { use: 'summon', w: 1, cd: 3, id: 'gymwolf', n: 2, max: 4 } ] },
      { at: .6, sp: 2.5, moves: [
        { use: 'ricochet', w: 3, cd: 2.2, n: 3, gap: .28, windup: .65, speed: 13, bounces: 4, mult: 1.2, col: 'ink' },
        { use: 'charge', w: 2, cd: 2.6, len: 11, windup: .7, mult: 2 },
        { use: 'flurry', w: 2, cd: 3, n: 3, windup: .5, speed: 14, len: 5.5, mult: 1.4 } ] },
      { at: .3, sp: 2.7, moves: [
        { use: 'ricochet', w: 3, cd: 2, n: 5, gap: .2, windup: .6, speed: 14, bounces: 5, mult: 1.2, col: 'ink' },
        { use: 'flurry', w: 2, cd: 2.8, n: 4, windup: .45, speed: 15, len: 6, mult: 1.4 },
        { use: 'summon', w: 1, cd: 3, id: 'juicehound', n: 4, max: 8 }, ENRAGE ] } ] });

  // HOSPITAL: THE ANAESTHETIST -- a gas-masked doctor on a drip stand, tanks of green gas on his back. Count back from ten.
  B.nr_anaesthetist = boss({ idle: 'sway', spr: 'boss_anaesthetist', sp: 1.6, r: .8, elem: 'phys', res: { phys: 20, cold: 20, fire: -25 }, blood: GAS,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'drift', w: 3, cd: 2.8, n: 3, r: 1.4, life: 6, speed: 1.1, mult: .35, col: 'teal' },
        { use: 'volley', w: 2, cd: 2, n: 3, spread: .3, speed: 9, mult: .8, elem: 'phys', bursts: 3, gap: .25 },
        { use: 'summon', w: 1, cd: 3, id: 'orderly', n: 2, max: 4 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'drift', w: 3, cd: 2.6, n: 4, r: 1.5, life: 6.5, speed: 1.2, mult: .35, col: 'teal' },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'shield', w: 1, cd: 3, dur: 4, summon: { id: 'nurse', n: 2 } } ] },
      { at: .3, sp: 2, moves: [
        { use: 'drift', w: 3, cd: 2.4, n: 5, r: 1.5, life: 7, speed: 1.3, mult: .35, col: 'teal' },
        { use: 'lockon', w: 2, cd: 2.6, n: 2, gap: .8, track: 1.2, hold: .35, len: 14, mult: 2.1, elem: 'light' },
        { use: 'volley', w: 2, cd: 1.8, n: 5, spread: .5, speed: 9, mult: .75, elem: 'phys', bursts: 3, gap: .25 }, ENRAGE ] } ] });

  // DATA CENTER (ironchoir): THE MAINFRAME -- a rack of servers on spider legs, blinking lights for a face, cables trailing
  B.nr_mainframe = boss({ idle: 'jitter', spr: 'boss_mainframe', sp: 1.3, r: 1, elem: 'light', res: { light: 40, phys: 20, cold: -25 }, blood: CHROME, light: ['#60ff90', 40, .35],
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'lasergrid', w: 3, cd: 2.8, n: 4, gap: 1.8, dir: 'h', delay: 1, mult: 1.5, elem: 'light', col: 'green' },
        { use: 'typewriter', w: 2, cd: 3.2, rows: 3, cols: 10, mult: 1.5, elem: 'light', col: 'green' },
        { use: 'summon', w: 1, cd: 3, id: 'impdrone', n: 3, max: 6 } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'lasergrid', w: 3, cd: 2.6, n: 5, gap: 1.7, dir: 'x', waves: 2, delay: .95, mult: 1.5, elem: 'light', col: 'green' },
        { use: 'checker', w: 2, cd: 3.2, cell: 1.7, size: 3, mult: 1.5, elem: 'light', col: 'green' },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'lasergrid', w: 3, cd: 2.4, n: 6, gap: 1.6, dir: 'x', waves: 3, delay: .9, mult: 1.5, elem: 'light', col: 'green' },
        { use: 'typewriter', w: 2, cd: 3, rows: 4, cols: 11, mult: 1.5, elem: 'light', col: 'green' },
        { use: 'summon', w: 1, cd: 3, id: 'trooper', n: 2, max: 4 }, ENRAGE ] } ] });
})();
