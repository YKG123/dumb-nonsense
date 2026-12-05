// Lanternwitch — MAP RULERS for the campaign maps, batch 1 (airport .. flesh in AREA_IDS order). These maps keep their campaign
// layout + monsters; they only get a ruler of their own: js/data/maps.js M.CAMP_RULERS (the zone's own boss still turns up sometimes).
// Text (names, titles): js/text/en_mapfoes.js.  Sprites: js/art/sprites_mapfoes6.js.
// quiet: true = the ruler never shouts lines. Map rulers are normalised (js/maps.js): boss hp/dmg here are 1.
// New moves here: conveyor (Lost Luggage), dice (the House), waltz (Madame Minuet), tongue (the Toad Prince), fireworks (the Grand Finale):
// js/boss_moves_maps.js.
(function () {
  const LW = window.LW;
  LW.BOSSES = LW.BOSSES || {};
  const B = LW.BOSSES;
  const boss = (o) => Object.assign({ act: 8, boss: true, quiet: true, hp: 1, dmg: 1 }, o);
  const ENRAGE = { use: 'enrage', w: 0, once: true, sp: 1.15, cdMult: .9 };
  const LEATHER = ['#f0d8a0', '#a86830', '#4a2810'], WATER = ['#d0f4ff', '#58a8d8', '#1a4a78'], SILK = ['#ffe0f0', '#d070a0', '#6a2050'],
    PAPER = ['#fff8e8', '#d8c8a8', '#6a5a40'], SCALE = ['#c0e0a0', '#5a8a50', '#1a3a20'], RUST = ['#ffc890', '#b86030', '#4a2010'],
    BEER = ['#fff4c0', '#e8a830', '#7a4a10'], GRAVY = ['#e8c890', '#a07040', '#4a2810'], FELT = ['#a0f0a0', '#208040', '#0a2a14'],
    SLIME = ['#e0ff90', '#80c030', '#2a5010'], SLAG = ['#ffe080', '#ff6020', '#601008'], WRAP = ['#f8f0d8', '#c8b890', '#5a4a30'],
    GLOW = ['#e0fff8', '#60f0c0', '#108060'], VOID = ['#ffd0f0', '#c040a0', '#300830'], BARN = ['#d8f0e0', '#609080', '#203830'],
    CORONA = ['#fff8c0', '#ff9020', '#2a0808'], STEEL = ['#e8eef4', '#8a98a8', '#2a3038'], SPARK = ['#ffffff', '#ffd060', '#ff3080'], MEAT = ['#ffa0a0', '#c02838', '#500810'];

  // AIRPORT: THE LOST LUGGAGE -- a heap of unclaimed suitcases on a carousel, one huge tag for a tongue
  B.nr_luggage = boss({ idle: 'heave', spr: 'boss_luggage', sp: 1.3, r: 1, elem: 'phys', res: { phys: 30, fire: -20 }, blood: LEATHER,
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'conveyor', w: 3, cd: 2.2, n: 3, gap: 2.6, len: 18, dur: 4.5, str: 2.6, every: .55, mult: 1 },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .55, speed: 7, mult: .7, elem: 'phys', bursts: 2 },
        { use: 'slam', w: 2, cd: 2.6, at: 'player', r: 1.8, delay: .9, mult: 1.9, elem: 'phys' } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'conveyor', w: 3, cd: 2.2, n: 4, gap: 2.4, len: 20, dur: 5, str: 3, every: .45, mult: 1 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'barrel', n: 4, r: 1.3, mult: 1.3, elem: 'phys' },
        { use: 'summon', w: 1, cd: 3, id: 'tourist', n: 2, max: 4 } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'conveyor', w: 3, cd: 2, n: 5, gap: 2.2, len: 22, dur: 5, str: 3.4, every: .35, mult: 1.1 },
        { use: 'slam', w: 2, cd: 2.4, at: 'player', r: 2.2, delay: .8, mult: 2, elem: 'phys', shock: 1 },
        { use: 'volley', w: 2, cd: 1.8, n: 7, spread: .7, speed: 7.5, mult: .7, elem: 'phys', bursts: 3 }, ENRAGE ] } ] });

  // AQUARIUM: THE GENTLE GIANT -- a whale shark that hoovers up the room, then breathes it back out as bubbles
  B.nr_whaleshark = boss({ idle: 'float', spr: 'boss_whaleshark', sp: 1.6, r: 1.1, elem: 'cold', res: { cold: 40, light: -25 }, blood: WATER,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'pull', w: 2, cd: 4, dur: 1.6, str: 2.2, then: { use: 'bubbles', n: 7, speed: 1.9, mult: .45, pop: 1.1, r: 1.3, elem: 'cold' } },
        { use: 'bubbles', w: 3, cd: 2.4, n: 5, speed: 1.8, mult: .4, pop: 1.1, r: 1.3, elem: 'cold' },
        { use: 'charge', w: 2, cd: 3, len: 9, windup: .8, mult: 1.9 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'pull', w: 2, cd: 3.6, dur: 1.8, str: 2.5, then: { use: 'ring', n: 18, speed: 4.2, mult: .7, rings: 2, gap: .4, elem: 'cold' } },
        { use: 'bubbles', w: 3, cd: 2.2, n: 7, speed: 2, mult: .45, pop: 1.2, r: 1.4, elem: 'cold' },
        { use: 'summon', w: 1, cd: 3, id: 'penguin', n: 4, max: 8 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'charge', w: 3, cd: 2.6, len: 11, windup: .7, mult: 2 },
        { use: 'bubbles', w: 3, cd: 2, n: 9, speed: 2.2, mult: .45, pop: 1.2, r: 1.4, elem: 'cold' },
        { use: 'pull', w: 2, cd: 3.6, dur: 2, str: 2.7, then: { use: 'nova', n: 2, speed: 4.5, width: .8, mult: 1.3, gaps: 3, elem: 'cold' } }, ENRAGE ] } ] });

  // BALLROOM: MADAME MINUET -- a dancing-master in a huge bell of a gown; she waltzes rings around you
  B.nr_minuet = boss({ idle: 'sway', spr: 'boss_minuet', sp: 2, r: .8, elem: 'shadow', res: { shadow: 35, light: -20 }, blood: SILK,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'waltz', w: 3, cd: 2.4, dur: 3.2, r: 3.6, spin: 1.6, every: .45, mult: .7, elem: 'shadow' },
        { use: 'ring', w: 2, cd: 2.4, n: 16, speed: 4.2, mult: .7, rings: 2, gap: .5, twist: .2, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'dancer', n: 3, max: 6 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'waltz', w: 3, cd: 2.2, dur: 3.6, r: 3.3, spin: 1.9, every: .4, fan: 2, mult: .65, elem: 'shadow' },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 7, speed: 4, dur: 2.4, mult: .55, elem: 'shadow' },
        { use: 'teleport', w: 1, cd: 2.6, to: 'far', then: { use: 'ring', n: 20, speed: 4.4, mult: .7, rings: 2, gap: .45, twist: .25, elem: 'shadow' } } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'waltz', w: 3, cd: 2, dur: 4, r: 3, spin: 2.2, every: .34, fan: 3, mult: .6, elem: 'shadow' },
        { use: 'spiral', w: 2, cd: 2.8, arms: 4, rate: 8, speed: 4.2, dur: 2.6, mult: .55, elem: 'shadow' },
        { use: 'summon', w: 1, cd: 3, id: 'dancer', n: 4, max: 8 }, ENRAGE ] } ] });

  // BASEMENT: THE LANDLORD -- a squat man made of overdue notices, keys on a ring the size of a hula hoop
  B.nr_landlord = boss({ idle: 'breathe', spr: 'boss_landlord', sp: 1.5, r: .85, elem: 'phys', res: { phys: 25, shadow: 20, fire: -20 }, blood: PAPER,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'pages', w: 3, cd: 2.4, n: 5, speed: 2.6, life: 6, mult: .9 },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'thug', n: 2, max: 4 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'typewriter', w: 3, cd: 3.2, rows: 3, cols: 10, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'pages', w: 2, cd: 2.2, n: 7, speed: 2.8, life: 6, mult: .9 },
        { use: 'boomerang', w: 2, cd: 2.6, n: 2, spread: .5, len: 7, speed: 9, mult: 1.3, col: 'gold' } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'typewriter', w: 3, cd: 3, rows: 4, cols: 11, mult: 1.5, elem: 'phys', col: 'gold' },
        { use: 'lockon', w: 2, cd: 2.6, n: 2, gap: .8, track: 1.2, hold: .35, len: 14, mult: 2.2, elem: 'light' },
        { use: 'boomerang', w: 2, cd: 2.4, n: 3, spread: .6, len: 7.5, speed: 9.5, mult: 1.3, col: 'gold' }, ENRAGE ] } ] });

  // BASIN: THE OLD PIKE -- the biggest fish in the lake, hooks and lures still hanging from its jaw
  B.nr_pike = boss({ idle: 'float', spr: 'boss_pike', sp: 1.9, r: 1, elem: 'cold', res: { cold: 35, phys: 10, light: -20 }, blood: SCALE,
    phases: [
      { at: 1, sp: 1.9, moves: [
        { use: 'leap', w: 3, cd: 3, r: 2.2, mult: 2, air: .8 },
        { use: 'charge', w: 2, cd: 3, len: 9, windup: .8, mult: 1.9 },
        { use: 'bubbles', w: 2, cd: 2.6, n: 4, speed: 1.8, mult: .4, pop: 1, r: 1.2, elem: 'cold' } ] },
      { at: .6, sp: 2.1, moves: [
        { use: 'burrow', w: 3, cd: 3.6, mult: 1.8, r: 2 },
        { use: 'leap', w: 2, cd: 2.8, r: 2.4, mult: 2, air: .7 },
        { use: 'summon', w: 1, cd: 3, id: 'mireling', n: 4, max: 8 } ] },
      { at: .3, sp: 2.3, moves: [
        { use: 'pounce', w: 3, cd: 2.8, n: 3, r: 1.8, mult: 1.6 },
        { use: 'burrow', w: 2, cd: 3.2, mult: 1.9, r: 2.2 },
        { use: 'bubbles', w: 2, cd: 2.4, n: 6, speed: 2, mult: .45, pop: 1.1, r: 1.3, elem: 'cold' }, ENRAGE ] } ] });

  // BOILER: OLD BESSIE -- the ship's first boiler, riveted plates, pressure gauges for eyes, a funnel hat
  B.nr_bessie = boss({ idle: 'heave', spr: 'boss_bessie', sp: 1.2, r: 1.05, elem: 'fire', res: { fire: 40, phys: 20, cold: -25 }, blood: RUST,
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'checker', w: 3, cd: 3.2, cell: 1.7, size: 3, mult: 1.5, elem: 'fire', col: 'steam' },
        { use: 'hose', w: 2, cd: 3, windup: .6, dur: 2, arc: 1.4, len: 6.5, mult: .55, elem: 'fire', col: 'steam' },
        { use: 'summon', w: 1, cd: 3, id: 'bilgerat', n: 4, max: 8 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'checker', w: 3, cd: 3, cell: 1.6, size: 4, mult: 1.5, elem: 'fire', col: 'steam' },
        { use: 'nova', w: 2, cd: 2.8, n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'fire' },
        { use: 'meteor', w: 2, cd: 3, n: 3, gap: .4, r: 1.8, mult: 2, elem: 'fire' } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'hose', w: 3, cd: 2.8, windup: .5, dur: 2.4, arc: 2.2, len: 7, mult: .55, elem: 'fire', col: 'steam' },
        { use: 'checker', w: 2, cd: 2.8, cell: 1.6, size: 4, mult: 1.6, elem: 'fire', col: 'steam' },
        { use: 'ring', w: 2, cd: 2.4, n: 22, speed: 4.4, mult: .7, rings: 3, gap: .35, twist: .15, elem: 'fire' }, ENRAGE ] } ] });

  // BREWERY: THE MASTER CASK -- a three-hundred-year-old barrel with a tap for a nose, foaming at the bung
  B.nr_cask = boss({ idle: 'heave', spr: 'boss_cask', sp: 1.4, r: 1, elem: 'cold', res: { cold: 25, phys: 25, fire: -25 }, blood: BEER,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'toss', w: 3, cd: 2.6, obj: 'barrel', n: 3, r: 1.3, mult: 1.4, elem: 'phys' },
        { use: 'spew', w: 2, cd: 3, windup: .85, dur: 1.5, cone: .55, len: 7, mult: 1.1, elem: 'cold', col: 'gold' },
        { use: 'summon', w: 1, cd: 3, id: 'foamling', n: 3, max: 6 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'charge', w: 3, cd: 2.8, len: 10, windup: .7, mult: 2 },
        { use: 'toss', w: 2, cd: 2.4, obj: 'barrel', n: 5, r: 1.3, mult: 1.3, elem: 'phys' },
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'cold' } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'spew', w: 3, cd: 2.8, windup: .7, dur: 2.2, cone: .8, len: 8, mult: 1.1, elem: 'cold', col: 'gold', poolEvery: 2 },
        { use: 'charge', w: 2, cd: 2.6, len: 11, windup: .6, mult: 2 },
        { use: 'bubbles', w: 2, cd: 2.4, n: 7, speed: 2, mult: .45, pop: 1.1, r: 1.3, elem: 'cold', col: 'gold' }, ENRAGE ] } ] });

  // CABINS: THE NIGHT MANAGER -- a tall faceless man behind a brass name tag, a lamp, a hundred room keys
  B.nr_nightmanager = boss({ idle: 'sway', spr: 'boss_nightmanager', sp: 1.7, r: .8, elem: 'shadow', res: { shadow: 40, light: -25 }, blood: VOID,
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'teleport', w: 2, cd: 2.4, to: 'far', then: { use: 'volley', n: 5, spread: .5, speed: 7.5, mult: .75, elem: 'shadow', bursts: 2 } },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'summon', w: 2, cd: 3, id: 'roomservice', n: 2, max: 4 } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'lightsout', w: 2, cd: 9, dur: 5 },
        { use: 'orbs', w: 2, cd: 2.6, n: 4, speed: 2.6, life: 6, mult: 1.1, elem: 'shadow' },
        { use: 'teleport', w: 2, cd: 2.4, to: 'near', then: { use: 'nova', n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'shadow' } } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'lockon', w: 3, cd: 2.6, n: 3, gap: .7, track: 1.1, hold: .35, len: 15, mult: 2.1, elem: 'light' },
        { use: 'lightsout', w: 1, cd: 8, dur: 5 },
        { use: 'orbs', w: 2, cd: 2.4, n: 5, speed: 2.8, life: 6, mult: 1.05, elem: 'shadow' }, ENRAGE ] } ] });

  // CAFETERIA: TODAY'S SPECIAL -- a mystery casserole that climbed out of its steam tray, a ladle stuck in it
  B.nr_casserole = boss({ idle: 'pulse', spr: 'boss_casserole', sp: 1.3, r: 1, elem: 'fire', res: { fire: 30, phys: 20, cold: -20 }, blood: GRAVY,
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'toss', w: 3, cd: 2.6, obj: 'glob', n: 4, r: 1.3, mult: 1.3, elem: 'fire', col: 'gold', snd: 'slurp', pool: { r: 1.2, dur: 4, mult: .4 } },
        { use: 'bloat', w: 2, cd: 3.4, windup: 1.2, r: 3, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'jello', n: 4, max: 8 } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'spew', w: 3, cd: 3, windup: .85, dur: 1.6, cone: .6, len: 7, mult: 1.1, elem: 'fire', col: 'gold' },
        { use: 'toss', w: 2, cd: 2.4, obj: 'glob', n: 6, r: 1.3, mult: 1.2, elem: 'fire', col: 'gold', snd: 'slurp', pool: { r: 1.2, dur: 4, mult: .4 } },
        { use: 'summon', w: 1, cd: 3, id: 'mysterymeat', n: 2, max: 4 } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'bloat', w: 3, cd: 3, windup: 1, r: 3.4, mult: 2.1, elem: 'fire' },
        { use: 'spew', w: 2, cd: 2.8, windup: .7, dur: 2.2, cone: .8, len: 8, mult: 1.1, elem: 'fire', col: 'gold', poolEvery: 2 },
        { use: 'pools', w: 2, cd: 3, n: 5, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'fire' }, ENRAGE ] } ] });

  // CASINO: THE HOUSE -- a croupier whose head is a spinning roulette wheel; he throws loaded dice
  B.nr_house = boss({ idle: 'breathe', spr: 'boss_house', sp: 1.6, r: .85, elem: 'light', res: { light: 35, shadow: 15, cold: -20 }, blood: FELT,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'dice', w: 3, cd: 2.6, n: 2, t: 1, per: 2, mult: 1.2, smult: .6 },
        { use: 'spiral', w: 2, cd: 3, arms: 2, rate: 8, speed: 4.2, dur: 2.4, mult: .55, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'slotmimic', n: 2, max: 4 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'dice', w: 3, cd: 2.4, n: 3, t: .95, per: 2, mult: 1.2, smult: .6 },
        { use: 'volley', w: 2, cd: 2, n: 5, spread: .5, speed: 7.5, mult: .75, elem: 'light', bursts: 3 },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 8, speed: 4.2, dur: 2.6, mult: .55, elem: 'light' } ] },
      { at: .3, sp: 2, moves: [
        { use: 'dice', w: 3, cd: 2.2, n: 4, t: .9, per: 3, mult: 1.2, smult: .55 },
        { use: 'spiral', w: 2, cd: 2.8, arms: 4, rate: 9, speed: 4.4, dur: 2.6, mult: .55, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'croupier', n: 2, max: 4 }, ENRAGE ] } ] });

  // CASTLE (the Manor): THE TOAD PRINCE -- a fat crowned toad in a velvet cape; he reels you in with his tongue
  B.nr_toadprince = boss({ idle: 'breathe', spr: 'boss_toadprince', sp: 1.6, r: 1, elem: 'phys', res: { phys: 20, cold: 25, fire: -20 }, blood: SLIME,
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'tongue', w: 3, cd: 2.6, windup: .6, len: 8, mult: 1, then: { use: 'slam', at: 'self', r: 2.4, delay: .75, mult: 2 } },
        { use: 'leap', w: 2, cd: 3, r: 2.2, mult: 2, air: .8 },
        { use: 'summon', w: 1, cd: 3, id: 'toadguard', n: 2, max: 4 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'tongue', w: 3, cd: 2.4, windup: .55, len: 9, mult: 1, then: { use: 'slam', at: 'self', r: 2.6, delay: .72, mult: 2.1, shock: 1 } },
        { use: 'pounce', w: 2, cd: 2.8, n: 3, r: 1.7, mult: 1.6 },
        { use: 'toss', w: 2, cd: 2.6, obj: 'glob', n: 4, r: 1.3, mult: 1.2, elem: 'phys', col: 'green', snd: 'slurp', pool: { r: 1.2, dur: 4, mult: .4 } } ] },
      { at: .3, sp: 2, moves: [
        { use: 'tongue', w: 3, cd: 2.2, windup: .5, len: 10, mult: 1.1, then: { use: 'slam', at: 'self', r: 2.8, delay: .7, mult: 2.2, shock: 2 } },
        { use: 'pounce', w: 2, cd: 2.6, n: 4, r: 1.8, mult: 1.6 },
        { use: 'summon', w: 1, cd: 3, id: 'mosquito', n: 5, max: 10 }, ENRAGE ] } ] });

  // CINDERMAW (the Core): THE CRUCIBLE -- a walking smelting pot, tipping white-hot slag
  B.nr_crucible = boss({ idle: 'heave', spr: 'boss_crucible', sp: 1.3, r: 1, elem: 'fire', res: { fire: 50, phys: 20, cold: -30 }, blood: SLAG, light: ['#ff8030', 60, .5],
    phases: [
      { at: 1, sp: 1.3, moves: [
        { use: 'spew', w: 3, cd: 3, windup: .85, dur: 1.5, cone: .55, len: 7, mult: 1.2, elem: 'fire', poolEvery: 2 },
        { use: 'meteor', w: 2, cd: 3, n: 3, gap: .4, r: 2, mult: 2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'cinderling', n: 4, max: 8 } ] },
      { at: .6, sp: 1.5, moves: [
        { use: 'fissure', w: 3, cd: 3, lines: 3, fan: .45, len: 9, mult: 1.6, elem: 'fire' },
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .6, dur: 5, elem: 'fire' },
        { use: 'meteor', w: 2, cd: 3, n: 4, gap: .35, r: 2, mult: 2, elem: 'fire' } ] },
      { at: .3, sp: 1.7, moves: [
        { use: 'spew', w: 3, cd: 2.8, windup: .7, dur: 2.4, cone: .9, len: 8, mult: 1.2, elem: 'fire', poolEvery: 2 },
        { use: 'fissure', w: 2, cd: 2.8, lines: 5, fan: .4, len: 9, mult: 1.6, elem: 'fire' },
        { use: 'meteor', w: 2, cd: 3, n: 6, gap: .3, r: 2, mult: 2, elem: 'fire' }, ENRAGE ] } ] });

  // CRYPT: THE CAT PHARAOH -- a mummified cat king on two legs, a crook and flail, nine golden ankhs on its collar
  B.nr_catpharaoh = boss({ idle: 'sway', spr: 'boss_catpharaoh', sp: 2, r: .85, elem: 'light', res: { light: 35, shadow: 20, fire: -25 }, blood: WRAP,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'pounce', w: 3, cd: 2.8, n: 3, r: 1.7, mult: 1.6 },
        { use: 'beam', w: 2, cd: 3.2, beams: 2, len: 9, dur: 2.6, rotSpeed: .9, windup: 1, mult: 1.4, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'catmummy', n: 2, max: 4 } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'ninelives', w: 0, once: true, dur: 2, id: 'cryptcat', n: 3 },
        { use: 'beam', w: 3, cd: 3, beams: 3, len: 10, dur: 2.8, rotSpeed: 1, windup: .9, mult: 1.4, elem: 'light' },
        { use: 'pounce', w: 2, cd: 2.6, n: 4, r: 1.7, mult: 1.6 } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'ninelives', w: 0, once: true, dur: 2, id: 'cryptcat', n: 4 },
        { use: 'beam', w: 3, cd: 2.8, beams: 4, len: 10, dur: 3, rotSpeed: 1.1, windup: .8, mult: 1.4, elem: 'light' },
        { use: 'chase', w: 2, cd: 3, n: 7, gap: .34, r: 1.1, mult: 1.4, elem: 'light', col: 'gold' }, ENRAGE ] } ] });

  // CRYSTAL (the Radiant Cave): THE GLOW-WORM QUEEN -- a pale segmented queen hanging from the ceiling on silk lines of light
  B.nr_glowqueen = boss({ idle: 'float', spr: 'boss_glowqueen', sp: 1.6, r: .95, elem: 'light', res: { light: 40, cold: 15, shadow: -25 }, blood: GLOW, light: ['#60f0c0', 60, .45],
    phases: [
      { at: 1, sp: 1.6, moves: [
        { use: 'splitter', w: 3, cd: 2.6, n: 1, speed: 6, mult: 1.2, split: 8, elem: 'light', col: 'teal' },
        { use: 'chase', w: 2, cd: 3, n: 5, gap: .38, r: 1.1, mult: 1.4, elem: 'light', col: 'teal' },
        { use: 'summon', w: 1, cd: 3, id: 'glowworm', n: 3, max: 6 } ] },
      { at: .6, sp: 1.8, moves: [
        { use: 'splitter', w: 3, cd: 2.4, n: 2, spread: .8, speed: 6, mult: 1.2, split: 8, elem: 'light', col: 'teal' },
        { use: 'lockon', w: 2, cd: 2.8, n: 1, track: 1.3, hold: .4, len: 14, mult: 2.2, elem: 'light' },
        { use: 'web', w: 2, cd: 3.2, n: 3, r: 1.6, dur: 5 } ] },
      { at: .3, sp: 2, moves: [
        { use: 'splitter', w: 3, cd: 2.2, n: 3, spread: 1, speed: 6.5, mult: 1.2, split: 10, elem: 'light', col: 'teal' },
        { use: 'chase', w: 2, cd: 2.8, n: 8, gap: .3, r: 1.1, mult: 1.4, elem: 'light', col: 'teal' },
        { use: 'lockon', w: 2, cd: 2.8, n: 2, gap: .8, track: 1.2, hold: .35, len: 14, mult: 2.1, elem: 'light' }, ENRAGE ] } ] });

  // DREAMTHRONE: THE UNDERSTUDY -- Azgoroth's body double: a lanky stagehand in a cardboard crown and a mask on a stick
  B.nr_understudy = boss({ idle: 'jitter', spr: 'boss_understudy', sp: 2, r: .8, elem: 'shadow', res: { shadow: 35, fire: 15, light: -25 }, blood: VOID,
    phases: [
      { at: 1, sp: 2, moves: [
        { use: 'dreamswap', w: 2, cd: 3, windup: 1.1 },
        { use: 'orbs', w: 3, cd: 2.6, n: 4, speed: 2.6, life: 6, mult: 1.1, elem: 'shadow' },
        { use: 'teleport', w: 2, cd: 2.4, to: 'far', then: { use: 'ring', n: 18, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'shadow' } } ] },
      { at: .6, sp: 2.2, moves: [
        { use: 'dreamswap', w: 2, cd: 2.8, windup: 1 },
        { use: 'chase', w: 2, cd: 3, n: 6, gap: .34, r: 1.1, mult: 1.4, elem: 'shadow' },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 7, speed: 4.2, dur: 2.6, mult: .55, elem: 'shadow' } ] },
      { at: .3, sp: 2.4, moves: [
        { use: 'lightsout', w: 1, cd: 9, dur: 5 },
        { use: 'dreamswap', w: 2, cd: 2.6, windup: .9 },
        { use: 'orbs', w: 3, cd: 2.2, n: 6, speed: 2.8, life: 6, mult: 1.05, elem: 'shadow' }, ENRAGE ] } ] });

  // DROWNED: THE BILGE KING -- a drowned sailor-king crowned in barnacles, an anchor for a sceptre
  B.nr_bilgeking = boss({ idle: 'heave', spr: 'boss_bilgeking', sp: 1.4, r: .95, elem: 'cold', res: { cold: 40, shadow: 20, light: -25 }, blood: BARN,
    phases: [
      { at: 1, sp: 1.4, moves: [
        { use: 'anchor', w: 3, cd: 2.8, n: 1, len: 9, mult: 1.8 },
        { use: 'rain', w: 2, cd: 3, n: 10, r: 1.1, delay: 1, spreadR: 4.5, dur: 1.8, mult: 1.3, elem: 'cold', track: true },
        { use: 'summon', w: 1, cd: 3, id: 'revenant', n: 2, max: 4 } ] },
      { at: .6, sp: 1.6, moves: [
        { use: 'anchor', w: 3, cd: 2.6, n: 2, gap: .55, len: 10, mult: 1.8 },
        { use: 'wail', w: 2, cd: 4, mult: 1.2 },
        { use: 'pull', w: 2, cd: 4, dur: 1.6, str: 2, then: { use: 'nova', n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'cold' } } ] },
      { at: .3, sp: 1.8, moves: [
        { use: 'anchor', w: 3, cd: 2.4, n: 3, gap: .5, len: 10, mult: 1.8 },
        { use: 'rain', w: 2, cd: 2.8, n: 16, r: 1.1, delay: .9, spreadR: 5, dur: 2, mult: 1.3, elem: 'cold', track: true },
        { use: 'wail', w: 2, cd: 3.6, mult: 1.2 }, ENRAGE ] } ] });

  // ECLIPSE (the Crust): THE PENUMBRA -- a black disc with a burning corona, two long shadow arms
  B.nr_penumbra = boss({ idle: 'float', spr: 'boss_penumbra', sp: 1.7, r: 1, elem: 'fire', res: { fire: 35, shadow: 35, light: -30 }, blood: CORONA, light: ['#ff9020', 64, .5],
    phases: [
      { at: 1, sp: 1.7, moves: [
        { use: 'beam', w: 3, cd: 3.2, beams: 2, len: 10, dur: 2.8, rotSpeed: .9, windup: 1, mult: 1.5, elem: 'fire' },
        { use: 'ring', w: 2, cd: 2.4, n: 18, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'shadow' },
        { use: 'orbs', w: 2, cd: 2.6, n: 3, speed: 2.6, life: 6, mult: 1.1, elem: 'fire' } ] },
      { at: .6, sp: 1.9, moves: [
        { use: 'lightsout', w: 2, cd: 9, dur: 5 },
        { use: 'beam', w: 3, cd: 3, beams: 3, len: 11, dur: 3, rotSpeed: 1, windup: .9, mult: 1.5, elem: 'fire' },
        { use: 'nova', w: 2, cd: 2.8, n: 2, speed: 4.5, width: .8, mult: 1.4, gaps: 3, elem: 'shadow' } ] },
      { at: .3, sp: 2.1, moves: [
        { use: 'beam', w: 3, cd: 2.8, beams: 4, len: 11, dur: 3.2, rotSpeed: 1.1, windup: .8, mult: 1.5, elem: 'fire' },
        { use: 'meteor', w: 2, cd: 3, n: 5, gap: .3, r: 2, mult: 2, elem: 'fire' },
        { use: 'ring', w: 2, cd: 2.2, n: 22, speed: 4.4, mult: .7, rings: 3, gap: .35, twist: .2, elem: 'shadow' }, ENRAGE ] } ] });

  // FACTORY: THE QUALITY INSPECTOR -- a press-machine on legs with a clipboard and a big red REJECTED stamp
  B.nr_inspector = boss({ idle: 'jitter', spr: 'boss_inspector', sp: 1.5, r: .95, elem: 'phys', res: { phys: 35, fire: 15, cold: -20 }, blood: STEEL,
    phases: [
      { at: 1, sp: 1.5, moves: [
        { use: 'checker', w: 3, cd: 3.2, cell: 1.7, size: 3, mult: 1.5, elem: 'phys', col: 'iron' },
        { use: 'lasergrid', w: 2, cd: 2.8, n: 4, gap: 1.8, dir: 'h', delay: 1, mult: 1.5, elem: 'light' },
        { use: 'summon', w: 1, cd: 3, id: 'pressbot', n: 2, max: 4 } ] },
      { at: .6, sp: 1.7, moves: [
        { use: 'typewriter', w: 3, cd: 3.2, rows: 3, cols: 10, mult: 1.5, elem: 'phys', col: 'iron' },
        { use: 'lasergrid', w: 2, cd: 2.6, n: 5, gap: 1.7, dir: 'x', waves: 2, delay: .95, mult: 1.5, elem: 'light' },
        { use: 'slam', w: 2, cd: 2.6, at: 'player', r: 2, delay: .85, mult: 2, elem: 'phys' } ] },
      { at: .3, sp: 1.9, moves: [
        { use: 'checker', w: 3, cd: 2.8, cell: 1.6, size: 4, mult: 1.6, elem: 'phys', col: 'iron' },
        { use: 'typewriter', w: 2, cd: 3, rows: 4, cols: 11, mult: 1.5, elem: 'phys', col: 'iron' },
        { use: 'lasergrid', w: 2, cd: 2.4, n: 6, gap: 1.6, dir: 'x', waves: 3, delay: .9, mult: 1.5, elem: 'light' }, ENRAGE ] } ] });

  // FESTIVAL (the Fairground): THE GRAND FINALE -- a pyrotechnician in a tailcoat, a rocket rack on his back, a lit fuse for a hat-feather
  B.nr_finale = boss({ idle: 'jitter', spr: 'boss_finale', sp: 1.8, r: .85, elem: 'fire', res: { fire: 40, light: 15, cold: -25 }, blood: SPARK,
    phases: [
      { at: 1, sp: 1.8, moves: [
        { use: 'fireworks', w: 3, cd: 2.4, n: 4, gap: .2, t: 1.1, r: 1.6, mult: 1.4 },
        { use: 'spiral', w: 2, cd: 3, arms: 3, rate: 7, speed: 4.2, dur: 2.4, mult: .55, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'clown', n: 2, max: 4 } ] },
      { at: .6, sp: 2, moves: [
        { use: 'fireworks', w: 3, cd: 2.2, n: 6, gap: .16, t: 1.05, r: 1.6, mult: 1.4, sparks: 6 },
        { use: 'ring', w: 2, cd: 2.4, n: 18, speed: 4.2, mult: .7, rings: 2, gap: .45, twist: .2, elem: 'fire' },
        { use: 'summon', w: 1, cd: 3, id: 'fireworker', n: 2, max: 4 } ] },
      { at: .3, sp: 2.2, moves: [
        { use: 'fireworks', w: 3, cd: 2, n: 9, gap: .13, t: 1, r: 1.6, mult: 1.4, sparks: 8 },
        { use: 'spiral', w: 2, cd: 2.8, arms: 4, rate: 9, speed: 4.4, dur: 2.6, mult: .55, elem: 'fire' },
        { use: 'meteor', w: 1, cd: 3.4, n: 3, gap: .4, r: 2.2, mult: 2, elem: 'fire' }, ENRAGE ] } ] });

  // FLESH (the Tissue): THE HEART -- a vast beating heart on stumps of vein; every beat is a double ring (lub, dub)
  B.nr_heart = boss({ idle: 'pulse', spr: 'boss_heart', sp: 1.2, r: 1.05, elem: 'phys', res: { phys: 25, shadow: 20, fire: -25 }, blood: MEAT,
    phases: [
      { at: 1, sp: 1.2, moves: [
        { use: 'ring', w: 3, cd: 2.2, n: 14, speed: 4, mult: .7, rings: 2, gap: .22, elem: 'phys' },
        { use: 'chase', w: 2, cd: 3, n: 5, gap: .38, r: 1.1, mult: 1.4, elem: 'phys', col: 'blood' },
        { use: 'summon', w: 1, cd: 3, id: 'hound', n: 2, max: 4 } ] },
      { at: .6, sp: 1.4, moves: [
        { use: 'ring', w: 3, cd: 2, n: 18, speed: 4.2, mult: .7, rings: 4, gap: .22, twist: .3, elem: 'phys' },
        { use: 'bloat', w: 2, cd: 3.4, windup: 1.2, r: 3, mult: 2, elem: 'phys' },
        { use: 'pools', w: 2, cd: 3, n: 4, at: 'player', r: 1.4, mult: .55, dur: 5, elem: 'phys' } ] },
      { at: .3, sp: 1.6, moves: [
        { use: 'ring', w: 3, cd: 1.8, n: 20, speed: 4.4, mult: .7, rings: 6, gap: .22, twist: .3, elem: 'phys' },
        { use: 'chase', w: 2, cd: 2.8, n: 8, gap: .3, r: 1.1, mult: 1.4, elem: 'phys', col: 'blood' },
        { use: 'summon', w: 1, cd: 3, id: 'maw', n: 2, max: 4 }, ENRAGE ] } ] });
})();
