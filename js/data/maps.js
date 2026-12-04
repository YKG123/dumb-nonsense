'use strict';
// ============================================================ LW.MAPDATA — the endgame map system (data only; logic in js/maps.js, text in js/text/en_maps.js)
//
// A MAP is a droppable bag item that opens ONE AREA (146 of them, AREA_IDS; names in en_maps.js maps.area.<id>):
//   { uid, map:true, slot:'map', rar 0..2, tier 1..10, ilvl, seed, area:<area id>, aff:[{id, v, el?}] }
// Each area bears one of the 73 ancient sigils (js/data/map_sigils.js, 2 maps per sigil; edit with tools/sigil_maps.html).
// The area id IS its theme id. Areas listed in AREA_DEFS bring their own layout / enemies / rulers (the map-only places: they used
// to be "signature maps"); every other area is a campaign theme and borrows its campaign zone's template + enemy table (js/maps.js).
// (2026-12-04: the two-theme remix, rune shrines, the nine runes and the signature roll are gone.)
// Killing the map boss completes the map: atlas progress, sigil attunement (+quantity on maps bearing that sigil), map drops.
//
// TIERS          area level = min(100, 81 + 2 x tier)   ->  T1 83 ... T9 99, T10 100   (the campaign ends at 82)
// MOD VALUES     lerp(lo, hi, (tier-1)/9) x rnd(.9, 1.1), rounded.   Each mod adds item quantity q and rarity 1.5q (see QUANT).
// RARITY         normal 0 mods, magic 1-2, rare 3-5 (MODCOUNT). Crafted with the normal reagents (see LW.Maps.craft).
(function () {
  const M = LW.MAPDATA = {};
  M.TIERS = 10;
  // maps pick up where the campaign ends (82): T1 83, +2 per tier, T10 at the level cap (100)
  M.level = t => Math.min(LW.Bal.MAXLVL, 81 + 2 * t);
  M.MODCOUNT = { 1: [[1, 3], [2, 2]], 2: [[3, 3], [4, 3], [5, 1]] };   // weighted mod counts per rarity
  M.QUANT = t => 4 + t * .6;                                            // item quantity % per mod (rarity = 1.5x)
  M.RARQ = [0, 6, 14];
  M.PS_TIER = t => 1 + (t - 1) / 9 * .5;                              // pack size from mods: x1 at T1 .. x1.5 at T10                                                  // flat quantity % by map rarity

  // ---- the 146 areas (order = the design sheet "map names.ods")
  M.AREA_IDS = ('amberfall bamboo belltower bloomvine brassworks brickworks bubbles burialbog canopy carpets cascades celestial circuit concourse confectionery downpour esports feral fogspire fortress gallery geosphere glacier greenhouse grotto hoard icecream infestation jade lockcity mahjong mirrors mosaic paddy palace parkinggarage pier quarantine redsteel rgb scrapheap seedbed shadowvillage shardfield subspace sunquarry timerift torment undergrowth vaporwave'
    + ' airport aquarium ballroom basement basin boiler brewery cabins cafeteria casino castle cindermaw crypt crystal dreamthrone drowned eclipse factory festival flesh floatmarket freezer frostpine fungal garden gloamwood golf granary grandma graveyard grove halls hellgate hideout highland highway hive hockey hospital ironchoir jongai laundromat library lodge london mall manor mine mirrorlake monastery monument netsu oratory ossuary outerdark pavilion penitentiary poppies ramparts reactor reef regret restaurant runeprison scarland shattered skydungeon slums suburbs summit throne trench vineyard washroom weeping wintersiege wolfden xmas ziggurat'
    + ' alphabet armada assembly balcony cathedral drain highgardens hurricane msword paradise parkinglot planetarium rainbow saltflat shadowrealm shipdeck sunken').split(' ');
  // areas with their own setup (map-only places + anything a campaign theme needs overridden)
  //   layout: the instance layout (size required: Bal.zoneLayout rolls the side from it); landmarks come with the template (js/setpiece.js)
  //   like:   campaign themes whose zones lend their enemy tables      extra: [[enemy id, weight]] added to that table
  //   bosses: the rulers this map draws from instead of the whole-game pool
  // Campaign areas not listed: layout = their campaign zone's template (LAYOUTS when that zone is a camp
  // or an arena), enemies = that zone's table (the zones of the same act when it has none), ruler = its own boss half the time.
  M.AREA_DEFS = {
    parkinggarage: { layout: { type: 'tower', floors: 3, floor: 30, size: 50 }, like: ['highway', 'mall'] },
    gallery: { layout: { mapdef: 'gallery_halls', type: 'rooms', size: 50 }, like: ['monument', 'library'] },
    esports: { layout: { mapdef: 'esports_arena', type: 'rooms', size: 50 }, like: ['msword', 'mall', 'reactor'] },
    mahjong: { layout: { mapdef: 'mahjong_parlor', type: 'rooms', size: 50 }, like: ['casino', 'hideout'], extra: [['mj_tile', 5], ['mj_dice', 2]], bosses: ['yk_daisangen', 'yk_suushii', 'yk_kokushi'] },
    carpets: { layout: { mapdef: 'carpet_bazaar', type: 'rooms', size: 50 }, extra: [['cp_tassel', 6], ['cp_djinn', 4], ['cp_rug', 3], ['cp_moth', 3]], bosses: ['cp_weaver'] },   // native set: js/data/foes_maps1.js
    belltower: { layout: { mapdef: 'belltower_keep', type: 'rooms', size: 50 }, extra: [['bt_clapper', 6], ['bt_handbells', 4], ['bt_vineknot', 3], ['bt_ringer', 3]], bosses: ['bt_carillon'] },   // native set: js/data/foes_maps1.js
    brickworks: { layout: { mapdef: 'brickworks_yard', type: 'rooms', size: 50 }, extra: [['bk_brickling', 6], ['bk_welder', 4], ['bk_hod', 3], ['bk_drum', 3]], bosses: ['bk_mortarjaw'] },   // native set: js/data/foes_maps1.js
    bubbles: { layout: { mapdef: 'bubble_basin', type: 'open', size: 50 }, extra: [['bb_pop', 6], ['bb_tubefish', 4], ['bb_soapcrab', 3], ['bb_froth', 3]], bosses: ['bb_frothking'] },   // native set: js/data/foes_maps1.js
    burialbog: { layout: { mapdef: 'burial_bog', type: 'open', size: 50 }, extra: [['bg_leech', 6], ['bg_wight', 4], ['bg_digger', 3], ['bg_wisp', 3]], bosses: ['bg_mirelady'] },   // native set: js/data/foes_maps1.js
    sunquarry: { layout: { mapdef: 'sun_quarry', type: 'rooms', size: 50 }, like: ['ziggurat', 'saltflat', 'mine'] },
    downpour: { layout: { mapdef: 'downpour_temple', type: 'rooms', size: 50 }, like: ['sunken', 'oratory', 'hive'] },
    greenhouse: { layout: { mapdef: 'permafrost_plantation', type: 'rooms', size: 50 }, like: ['grove', 'highgardens', 'frostpine'] },
    icecream: { layout: { mapdef: 'ice_cream_parlour', type: 'rooms', size: 50 }, like: ['cafeteria', 'festival'], extra: [['ic_scooper', 5], ['ic_cone', 5], ['ic_sundae', 3], ['ic_popsicle', 4]] },
    lockcity: { layout: { mapdef: 'city_of_locks', type: 'rooms', size: 50 }, like: ['runeprison', 'london', 'skydungeon'] },
    pier: { layout: { mapdef: 'harbour_pier', type: 'open', size: 50 }, like: ['shipdeck', 'reef', 'slums'] },
    seedbed: { layout: { mapdef: 'the_seedbed', type: 'open', size: 50 }, like: ['flesh', 'fungal', 'hive'] },
    shadowvillage: { layout: { mapdef: 'shadow_village', type: 'rooms', size: 50 }, like: ['suburbs', 'london', 'outerdark'] },
    shardfield: { layout: { mapdef: 'the_shardworks', type: 'cave', size: 50 }, like: ['crystal', 'shattered', 'freezer'] },
    torment: { layout: { mapdef: 'torment_pits', type: 'cave', size: 50 }, like: ['cindermaw', 'halls', 'flesh'] },
    fortress: { layout: { mapdef: 'wooden_fortress', type: 'rooms', size: 50 }, like: ['ossuary', 'ramparts', 'halls'], extra: [['fs_skull', 7], ['fs_skullcaller', 3], ['fs_bigskull_grin', 1], ['fs_bigskull_scream', 1], ['fs_bigskull_wink', 1], ['fs_bigskull_angry', 1], ['fs_bigskull_sad', 1]] },
    amberfall: { layout: { mapdef: 'amberfall_bluffs', type: 'open', size: 50 }, extra: [['af_hare', 6], ['af_kite', 4], ['af_tortoise', 3], ['af_reaper', 3]], bosses: ['af_bluffram'] },   // native set: js/data/foes_maps1.js
    brassworks: { layout: { mapdef: 'brass_engine', type: 'rooms', size: 50 }, extra: [['br_gearling', 6], ['br_rivet', 4], ['br_diver', 3], ['br_valvewitch', 3]], bosses: ['br_divingbell'] },   // native set: js/data/foes_maps1.js
    confectionery: { layout: { mapdef: 'confectionery_halls', type: 'rooms', size: 50 }, like: ['grandma', 'cafeteria', 'festival'] },
    celestial: { layout: { mapdef: 'celestial_nave', type: 'rooms', size: 50 }, like: ['planetarium', 'oratory', 'skydungeon'] },
    circuit: { layout: { mapdef: 'circuit_board', type: 'rooms', size: 50 }, like: ['reactor', 'msword', 'factory'] },
    glacier: { layout: { mapdef: 'glacier_vaults', type: 'cave', size: 50 }, like: ['freezer', 'frostpine', 'mirrorlake'] },
    undergrowth: { layout: { mapdef: 'grim_undergrowth', type: 'open', size: 50 }, like: ['gloamwood', 'graveyard', 'weeping'] },
    grotto: { layout: { mapdef: 'runic_grotto', type: 'cave', size: 50 }, like: ['fungal', 'runeprison', 'crystal'] },
    hoard: { layout: { mapdef: 'dragons_hoard', type: 'cave', size: 50 }, like: ['cindermaw', 'mine', 'casino'] },
    jade: { layout: { mapdef: 'jade_cliffs', type: 'open', size: 50 }, like: ['jongai', 'restaurant', 'monastery'] },
    bloomvine: { layout: { mapdef: 'bloomvine_tangle', type: 'open', size: 50 }, extra: [['bv_crawler', 6], ['bv_snapper', 4], ['bv_thornback', 3], ['bv_moth', 3]], bosses: ['bv_queenlily'] },   // native set: js/data/foes_maps1.js
    mosaic: { layout: { mapdef: 'mosaic_terraces', type: 'rooms', size: 50 }, like: ['ziggurat', 'sunken', 'monument'] },
    palace: { layout: { mapdef: 'marble_palace', type: 'rooms', size: 50 }, like: ['ballroom', 'castle', 'monument'] },
    scrapheap: { layout: { mapdef: 'rust_heap', type: 'open', size: 50 }, like: ['factory', 'slums', 'assembly'] },
    bamboo: { layout: { mapdef: 'bamboo_forest', type: 'open', size: 50 }, extra: [['bf_shoot', 6], ['bf_frog', 4], ['bf_brawler', 3], ['bf_lantern', 3]], bosses: ['bf_hollowculm'] },   // native set: js/data/foes_maps1.js
    concourse: { layout: { mapdef: 'grand_concourse', type: 'rooms', size: 50 }, like: ['highway', 'mall', 'reactor'] },
    subspace: { layout: { mapdef: 'subspace_drift', type: 'open', size: 50 }, like: ['outerdark', 'flesh', 'shattered'] },
    timerift: { layout: { mapdef: 'time_rift', type: 'open', size: 50 }, like: ['planetarium', 'outerdark', 'skydungeon'] },
    mirrors: { layout: { mapdef: 'mirror_palace', type: 'rooms', size: 50 }, like: ['crystal', 'ballroom', 'mirrorlake'] },
    rgb: { layout: { mapdef: 'rgb_lattice', type: 'open', size: 50 }, like: ['msword', 'reactor', 'planetarium'] },
    vaporwave: { layout: { mapdef: 'vapor_plaza', type: 'open', size: 50 }, like: ['msword', 'mall', 'casino'] },
    canopy: { layout: { mapdef: 'sunset_canopy', type: 'open', size: 50 }, extra: [['cn_frog', 6], ['cn_sunbird', 4], ['cn_howler', 3], ['cn_stalker', 3]], bosses: ['cn_duskmane'] },   // native set: js/data/foes_maps1.js
    paddy: { layout: { mapdef: 'rice_paddies', type: 'open', size: 50 }, like: ['jongai', 'poppies', 'grove'] },
    fogspire: { layout: { mapdef: 'fog_spires', type: 'open', size: 50 }, like: ['skydungeon', 'ramparts', 'monastery'] },
    redsteel: { layout: { mapdef: 'redsteel_fleet', type: 'open', size: 50 }, like: ['shipdeck', 'skyisles', 'factory'] },
    feral: { layout: { mapdef: 'feral_tower', type: 'rooms', size: 50 }, like: ['saltflat', 'ziggurat', 'cindermaw'] },
    geosphere: { layout: { mapdef: 'geosphere_halls', type: 'rooms', size: 50 }, like: ['hospital', 'reactor', 'laundromat'] },
    infestation: { layout: { mapdef: 'swarm_spire', type: 'open', size: 50 }, like: ['hive', 'fungal', 'flesh'] },
    quarantine: { layout: { mapdef: 'quarantine_house', type: 'rooms', size: 50 }, like: ['hospital', 'manor', 'crypt'] },
    cascades: { layout: { mapdef: 'cascades_gorge', type: 'open', size: 50 }, like: ['highland', 'jongai', 'sunken'] },
  };

  // ---- map modifiers (no longer tied to runes). side 'm' = monsters, 'p' = players, 'a' = area.  lo/hi at T1/T10.
  //   stat: player stat key (side p, summed into zone.pstats)      el: rolls an element ({el} in its text)
  //   aff:  a monster affix (js/data/mods.js) every map monster gets      w: weight (default 1)
  //   ps:   REWARD: % monster pack size the mod adds on top of its penalty (the nastier ones), x PS_TIER(tier); summed per map
  M.MODS = {
    // area
    packs:     { side: 'a', lo: 15, hi: 40 },                 // more monster packs
    rares:     { side: 'a', lo: 40, hi: 120 },                // more magic + rare monsters
    bossLife:  { side: 'a', lo: 25, hi: 75 },                 // map boss more life + drops an extra map
    bossDmg:   { side: 'a', lo: 10, hi: 35, ps: 6 },                 // map boss more damage
    rareLife:  { side: 'a', lo: 25, hi: 80, ps: 6 },                 // rare monsters more life
    hazard:    { side: 'a', lo: 30, hi: 60, el: true, ps: 10 },       // the ground erupts beneath the player (% of a monster hit / s)
    deathPool: { side: 'a', lo: 20, hi: 45, el: true, ps: 8 },       // slain monsters leave a burning pool (% of a hit / s)
    revive:    { side: 'a', lo: 10, hi: 25 },                 // % chance a slain monster rises again (once, no loot)
    // monsters
    mLife:     { side: 'm', lo: 20, hi: 70, ps: 8 },
    mDmg:      { side: 'm', lo: 10, hi: 35, ps: 10 },
    mSpeed:    { side: 'm', lo: 10, hi: 30 },
    mRes:      { side: 'm', lo: 15, hi: 40 },
    mElem:     { side: 'm', lo: 10, hi: 25, el: true, ps: 8 },       // monster hits deal v% extra damage as <el> (on top, their own element kept)
    proj:      { side: 'm', lo: 1, hi: 1 },                   // ranged monsters +1 projectile
    explode:   { side: 'm', lo: 40, hi: 70, ps: 8 },                 // monsters explode on death (% of a hit)
    aBlight:   { side: 'm', lo: 1, hi: 1, aff: 'blighted', w: .6 },
    aCinder:   { side: 'm', lo: 1, hi: 1, aff: 'cinder', w: .6 },
    aUndying:  { side: 'm', lo: 1, hi: 1, aff: 'undying', w: .7 },
    aLeech:    { side: 'm', lo: 1, hi: 1, aff: 'leeching', w: .7 },
    aStalker:  { side: 'm', lo: 1, hi: 1, aff: 'stalker', w: .6, ps: 8 },
    aHulking:  { side: 'm', lo: 1, hi: 1, aff: 'hulking', w: .7 },
    // players
    resCap:    { side: 'p', lo: -5, hi: -15, stat: 'resCap', ps: 12 },
    pRes:      { side: 'p', lo: -10, hi: -25, stat: 'resAll', ps: 8 },
    flask:     { side: 'p', lo: -25, hi: -55, stat: 'flaskHeal' },
    mana:      { side: 'p', lo: -25, hi: -60, stat: 'incManaRegen' },
    taken:     { side: 'p', lo: 6, hi: 18, stat: 'moreTaken', ps: 12 },
    pArea:     { side: 'p', lo: -10, hi: -25, stat: 'area' },
    pSpeed:    { side: 'p', lo: -5, hi: -15, stat: 'moveSpeed', ps: 6 },
    pCast:     { side: 'p', lo: -8, hi: -20, stat: 'castSpeed' },
    pCrit:     { side: 'p', lo: -20, hi: -60, stat: 'critMulti', ps: 5 },
    pDur:      { side: 'p', lo: -10, hi: -30, stat: 'duration' },
    pCost:     { side: 'p', lo: -10, hi: -30, stat: 'lessCost' },
    pHeal:     { side: 'p', lo: -15, hi: -40, stat: 'incHealing', ps: 6 },
    pArmour:   { side: 'p', lo: -20, hi: -50, stat: 'incArmour' },
    pAil:      { side: 'p', lo: 20, hi: 60, stat: 'ailDurSelf' },
    pDmg:      { side: 'p', lo: -5, hi: -15, stat: 'moreDamage', ps: 10 },
  };
  M.ELEMS = ['fire', 'cold', 'light', 'shadow'];

  // layouts for areas that have no template of their own (their campaign zone is a camp / an arena); every map ends in a boss
  // room of radius >= bossR (world.js bossRoom)
  M.LAYOUTS = [
    { type: 'path', size: 50, width: 4, rooms: 8, spurs: 2, rocks: .03, pits: 3, lows: 4, chests: 2 },
    { type: 'cave', size: 52, fill: .45, rocks: .04, pits: 4, chests: 2 },
    { type: 'rooms', size: 50, rooms: 9, width: 3, pillars: true, pits: 3, lows: 5, chests: 3, shapes: ['halls', 'halls', 'loop'] },   // no 'grid': its boss room can't be sized
    { type: 'open', size: 50, rocks: .05, lows: 8, clumps: 10, pits: 4, chests: 2 },
  ];
  M.MAPDEF_SIZE = { ramparts_switchback: .72, graveyard_plots: .74, regret_fields: .78, jongai_ruins: .78, frozen_lake: .8, sascha_manor: .86, ship_deck: .88, sanguine_halls: .92 };   // big open templates shrunk for maps (~1.6x the old map area overall)
  M.OWN_BOSS = .5;          // a campaign area whose zone has a boss in BOSSES: chance the map is ruled by that boss
  M.BOSS_ROOM_R = 9;        // radius (tiles) of the room the map boss waits in
  // map bosses: drafted from the whole game (mini bosses get extra life to stand as a map's ruler)
  M.BOSSES = ['gravewarden', 'seneschal', 'morcant_shade', 'inquisitor', 'icewyrm', 'yselde', 'amalgam', 'overseer', 'bloom', 'azgoroth', 'morcant_ascendant',
    'lodgemother', 'liquidator', 'thegrasp', 'mannequeen', 'chiefeng', 'headmaid', 'sascha', 'foreman', 'netsu', 'ghastmother', 'windwarden',
    'burnwater', 'odile_thrall', 'baron_flutia', 'colossus', 'magmabrute', 'ignarok',
    'liondance', 'pinkelephant_big', 'chiefsurgeon', 'mallsanta', 'balloondog', 'intervention', 'mudlord', 'alphatrainer', 'beastking', 'somna', 'vintus', 'mareth', 'stormgod',
    'runekeeper', 'cursor', 'jailer', 'bestman'];
  // map bosses all rule at the same power, whatever they were in the campaign: life = bossLife(L) x BOSS_HP (their own hp factor is ignored),
  // damage at the plain boss level (their own dmg factor is ignored) and no enrage damage bonus. Act bosses keep their extra phase / moves.
  M.BOSS_HP = .85;

  // ---- drops
  // maps dropped by a map's monsters: expected count = base + quant x perQuant (q 0 -> ~.6, q 100 -> ~2.8, q 200 -> ~5), at most
  // trashCap; the boss adds 1-3 but a map never gives more than `total` (a plain map still nets ~1.5-2 with the boss: +ev)
  M.MAPDROP = { base: .6, perQuant: .022, trashCap: 6, total: 8 };
  M.DROP = { normal: .004, magic: .03, rare: .12, campaignMinLvl: 78, bossExtra: .4 };
  M.STARTER = 3;            // T1 maps handed over when the Rune Gates first wake
  M.CARVE_COST = t => Math.round(120 * t * t + 300);   // gold to carve a fresh normal map at the gate (only the highest tier completed, tier 1 before any)
  M.ATTUNE_CAP = 10;        // sigil attunement levels (each = +1% quantity on maps bearing that sigil)
})();
