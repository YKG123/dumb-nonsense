'use strict';
// ============================================================ LW.ATLAS — the two atlases of the endgame (logic: js/atlas.js, text: en_maps.js maps.atlas)
//
// Every sigil marks two maps (js/data/map_sigils.js, [light, dark]): the LIGHT WORLD map and the DARK WORLD map. Both are the same tier.
// Each world has its own atlas: its 73 maps scattered over an oval, tier rising with distance from the middle, each linked to its nearest
// neighbours. A sigil sits in a different place on each atlas (each world is shuffled on its own).
//   Light World: tier 1 around the sun in the middle, tier 9 on the edge.    Dark World: tier 1 on the edge, tier 9 around the core.
// A map's drops come from what it links to: its neighbours on its own atlas, and its sigil's map in the other world (the flip).
// Tiers 1-9 are fixed per sigil (TIERS). Tier 10 is any map: T9 maps can drop T10 maps of any area, T10 maps drop more of them.
(function () {
  const A = LW.ATLAS = {};
  // the tier of each sigil (both its maps). Arranged (scratch optimiser) so every biome branch of both atlases climbs tier by tier with few
  // same-tier forks; move a sigil to another tier freely (both its maps move ring on both atlases).
  A.TIERS = [
    /* T1 */ ["stalk", "donotenter", "gate6", "integral", "itl", "s05", "s16", "wip"],
    /* T2 */ ["crossroad", "gx", "interchange", "s01", "s07", "s13", "s15", "washroom"],
    /* T3 */ ["i", "loled", "mytas", "s03", "s06", "sigmarect", "synth", "wench"],
    /* T4 */ ["dh", "gate2", "gate3", "scar", "s10", "s17", "s19", "yah"],
    /* T5 */ ["link", "boxtree", "fakehollow", "house", "laniard", "renyard", "s09", "signature"],
    /* T6 */ ["axe", "bowl", "crosshatch", "erdv", "flagstaff", "hurricane", "starmap", "waterlogged"],
    /* T7 */ ["ancientrune", "echo", "gorge2", "highway", "s02", "s11", "s12", "s20"],
    /* T8 */ ["ballpen", "fingerprint", "gate4", "myglyph", "oplant", "rest", "s14", "spinewalker"],
    /* T9 */ ["gate5", "gate", "hookjump", "loss", "ocean", "refine", "s04", "s08", "s18"],
  ];
  // biomes: only used for the occasional themed neighbourhood (A.KIN) and the atlas tooltip
  A.BIOMES = ["wild", "water", "frost", "sky", "void", "neon", "city", "industry", "inferno", "grave", "court", "cozy"];
  A.BIOME = {
    wild: 'amberfall bamboo bloomvine canopy feral greenhouse jade paddy seedbed undergrowth fungal gloamwood golf grove highland jongai poppies vineyard',
    water: 'bubbles cascades grotto pier aquarium basin drowned floatmarket reef trench armada drain paradise shipdeck sunken',
    frost: 'glacier shardfield crystal freezer frostpine hockey mirrorlake wintersiege',
    sky: 'celestial fogspire pavilion skydungeon summit alphabet balcony highgardens hurricane planetarium rainbow saltflat',
    void: 'downpour mirrors subspace timerift dreamthrone garden outerdark shattered shadowrealm',
    neon: 'circuit esports geosphere rgb vaporwave casino ironchoir msword',
    city: 'carpets concourse lockcity parkinggarage quarantine airport basement hideout highway hospital laundromat london mall netsu slums suburbs washroom wolfden parkinglot',
    industry: 'brassworks brickworks redsteel scrapheap sunquarry boiler factory mine penitentiary reactor regret assembly',
    inferno: 'torment cindermaw eclipse flesh hellgate scarland',
    grave: 'burialbog infestation shadowvillage crypt graveyard halls hive ossuary runeprison weeping',
    court: 'belltower fortress hoard mosaic palace ballroom castle manor monastery monument oratory ramparts throne ziggurat cathedral',
    cozy: 'confectionery gallery icecream mahjong brewery cabins cafeteria festival granary grandma library lodge restaurant xmas',
  };
  // layout (js/atlas.js): SEED reshuffles both worlds; KIN = chance a map trades places to sit by one of its own biome (the occasional
  // themed neighbourhood, otherwise placement is random); DEGREE = most links a map keeps (trimmed longest first; never its last up / down)
  A.SEED = 1;
  A.KIN = .25;
  A.SPREAD = 1;   // how loosely tiers keep to their distance from the middle (higher = more mixed, lower = cleaner rings)
  A.DEGREE = 4;
  // atlas bonus: +BONUS% item quantity on a world's maps when that whole world is complete (proportional before that, rounded down);
  // tier 10 maps get the Light and Dark bonuses added together
  A.BONUS = 10;
  // extra links on either atlas (pairs of area ids in the SAME world), and links to cut
  A.LINK = [];
  A.CUT = [];
  // map drops inside a map (tier 1-9): weighted pick among what it links to
  A.DROP = { up: 1.3, same: 1, down: .5, flip: .8, self: .25, fresh: 1.6,   // fresh: x for maps not yet completed
    t10From9: .12,   // a T9 map's drop is a T10 map (any area) this often
    t10Keep: .85 };  // inside a T10 map: drops are T10 (any area) this often, else a T9 map
})();
