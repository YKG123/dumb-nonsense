'use strict';
// ============================================================ LW.MAPDATA — the endgame map system (data only; logic in js/maps.js, text in js/text/en_maps.js)
//
// A MAP is a droppable bag item inscribed with ancient runes (the player's own hand-drawn glyphs, js/data/runes_glyphs.js):
//   { uid, map:true, slot:'map', rar 0..2, tier 1..10, ilvl, seed, sigil:<rune id>, aff:[{id, rune, v, el?}], q, r }
// Using it at a RUNE GATE (camps, after the campaign) opens a one-off area REMIXED from existing content:
//   terrain theme  x  dressing theme  x  layout  x  enemy tables of both  x  a boss drafted from the whole game
//   + fused props (two existing sprites combined) + rune shrines (touch for a buff) + a rune seal under the boss.
// Killing the map boss completes the map: atlas progress, rune attunement (+quantity on future maps bearing that rune), map drops.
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
  M.RARQ = [0, 6, 14];                                                  // flat quantity % by map rarity

  // ---- runes: the nine glyphs. `buff` = rune shrine blessing (30 s).  Mods are bound to a rune (2 per rune).
  M.RUNES = ['vey', 'duun', 'skar', 'mur', 'coil', 'tor', 'esh', 'vael', 'ixi'];
  M.RUNECOL = { vey: '#8fe070', duun: '#7fb8f0', skar: '#c8e8ff', mur: '#d8a070', coil: '#b88ae8', tor: '#f0d060', esh: '#70e0c0', vael: '#5aa8f0', ixi: '#f8f0d0' };
  M.SHRINE = { vey: { moveSpeed: 25 }, duun: { castSpeed: 25 }, skar: { projSpeed: 40, moveSpeed: 10 }, mur: { incLife: 25 }, coil: { incManaRegen: 120 },
    tor: { incDamage: 40 }, esh: { resAll: 30 }, vael: { lifeRegen: 30 }, ixi: { itemFind: 60 } };

  // ---- map modifiers. side 'm' = monsters, 'p' = players, 'a' = area.  lo/hi at T1/T10.  stat = player stat key (side p)
  M.MODS = {
    packs:    { rune: 'vey',  side: 'a', lo: 15, hi: 40 },                 // more monster packs
    resCap:   { rune: 'vey',  side: 'p', lo: -5, hi: -15, stat: 'resCap' },
    packSize: { rune: 'duun', side: 'a', lo: 20, hi: 60 },                 // larger packs
    proj:     { rune: 'duun', side: 'm', lo: 1, hi: 1 },                   // ranged monsters +1 projectile
    mSpeed:   { rune: 'skar', side: 'm', lo: 10, hi: 30 },                 // monster movement speed
    flask:    { rune: 'skar', side: 'p', lo: -25, hi: -55, stat: 'flaskHeal' },
    mLife:    { rune: 'mur',  side: 'm', lo: 20, hi: 70 },
    mRes:     { rune: 'mur',  side: 'm', lo: 15, hi: 40 },
    mana:     { rune: 'coil', side: 'p', lo: -25, hi: -60, stat: 'incManaRegen' },
    taken:    { rune: 'coil', side: 'p', lo: 6, hi: 18, stat: 'moreTaken' },
    rares:    { rune: 'tor',  side: 'a', lo: 40, hi: 120 },                // more magic + rare monsters
    mDmg:     { rune: 'tor',  side: 'm', lo: 10, hi: 35 },
    mElem:    { rune: 'esh',  side: 'm', lo: 10, hi: 25, el: true },       // monster damage becomes <el>, and more of it
    pRes:     { rune: 'esh',  side: 'p', lo: -10, hi: -25, stat: 'resAll' },
    hazard:   { rune: 'vael', side: 'a', lo: 30, hi: 60, el: true },       // the ground erupts beneath the player (% of a monster hit / s)
    explode:  { rune: 'vael', side: 'm', lo: 40, hi: 70 },                 // monsters explode on death (% of a hit)
    bossLife: { rune: 'ixi',  side: 'a', lo: 25, hi: 75 },                 // map boss more life + drops an extra map
    pArea:    { rune: 'ixi',  side: 'p', lo: -10, hi: -25, stat: 'area' },
  };
  M.ELEMS = ['fire', 'cold', 'light', 'shadow'];

  // (veils - colour shaders over a whole map - were removed 2026-11-27, playtest: "they all suck"; their code is gone too)

  // ---- remix sources. Terrain gives floor/wall/low/void (+ hgt), dressing gives path/pit/rock + props + weather + lights.
  M.THEMES = ['gloamwood', 'graveyard', 'ramparts', 'halls', 'throne', 'frostpine', 'mirrorlake', 'monastery', 'freezer', 'summit',
    'mine', 'fungal', 'crystal', 'drowned', 'cindermaw', 'hellgate', 'flesh', 'ironchoir', 'garden', 'shattered', 'dreamthrone', 'eclipse',
    // acts 1, 3, 4, 5 (the open-sky themes skyisles / alphabet are left out: their walls are drops, which reads wrong as remix terrain)
    'basin', 'jongai', 'lodge', 'regret', 'reactor', 'outerdark', 'mall', 'highway', 'reef', 'boiler', 'cabins', 'casino',
    'suburbs', 'manor', 'crypt', 'factory', 'netsu', 'weeping', 'hive', 'skydungeon', 'castle',
    // the B-side acts (solid-ground themes only; the sky / sea / void ones are left out like skyisles)
    'basement', 'hideout', 'restaurant', 'brewery', 'laundromat', 'washroom', 'cafeteria', 'hospital', 'airport', 'aquarium', 'golf', 'xmas', 'festival', 'grandma', 'granary', 'highland', 'scarland', 'london', 'slums', 'wolfden', 'hockey', 'floatmarket', 'poppies', 'grove', 'vineyard', 'ziggurat', 'penitentiary', 'runeprison', 'ossuary', 'trench', 'pavilion', 'monument', 'wintersiege', 'library', 'ballroom', 'oratory', 'parkinggarage', 'gallery', 'esports', 'mahjong', 'carpets'];
  // every map ends in a boss room of radius >= bossR (world.js bossRoom)
  M.LAYOUTS = [
    { type: 'path', size: 50, width: 4, rooms: 8, spurs: 2, rocks: .03, pits: 3, lows: 4, chests: 2 },
    { type: 'cave', size: 52, fill: .45, rocks: .04, pits: 4, chests: 2 },
    { type: 'rooms', size: 50, rooms: 9, width: 3, pillars: true, pits: 3, lows: 5, chests: 3, shapes: ['halls', 'halls', 'loop'] },   // no 'grid': its boss room can't be sized
    { type: 'open', size: 50, rocks: .05, lows: 8, clumps: 10, pits: 4, chests: 2 },
  ];
  // map bosses: drafted from the whole game (mini bosses get extra life to stand as a map's ruler)
  M.BOSSES = ['gravewarden', 'seneschal', 'morcant_shade', 'inquisitor', 'icewyrm', 'yselde', 'amalgam', 'overseer', 'bloom', 'azgoroth', 'morcant_ascendant',
    'lodgemother', 'liquidator', 'thegrasp', 'mannequeen', 'chiefeng', 'headmaid', 'sascha', 'foreman', 'netsu', 'ghastmother', 'windwarden',
    'burnwater', 'odile_thrall', 'baron_flutia', 'colossus', 'magmabrute', 'ignarok',
    'liondance', 'pinkelephant_big', 'chiefsurgeon', 'mallsanta', 'balloondog', 'intervention', 'mudlord', 'alphatrainer', 'beastking', 'somna', 'vintus', 'mareth', 'stormgod',
    'runekeeper', 'cursor', 'jailer', 'bestman'];
  // SIGNATURE maps: map-only areas with their own fixed look (no remix): a share of maps rolls one of these instead
  //   layout.size is required: Bal.zoneLayout rolls the instance side from it (without it the side came out NaN -> the 24-tile minimum)
  //   like:   campaign themes whose zones lend their enemy tables (no campaign zone uses a signature theme)
  //   extra:  [[enemy id, weight]] added to that table (the signature's own monsters)
  //   bosses: the rulers this map draws from instead of the whole-game pool (e.g. the Mahjong Parlour's yakuman)
  //   Landmarks come with the template (js/setpiece.js: a landmark's `mapdef`), so there is nothing to list for them here.
  M.SIGNATURES = [
    { id: 'parkinggarage', theme: 'parkinggarage', w: 1, layout: { type: 'tower', floors: 3, floor: 30, size: 50 }, like: ['highway', 'mall'] },   // the highway look, stacked like Netsu
    { id: 'gallery', theme: 'gallery', w: 1, layout: { mapdef: 'gallery_halls', type: 'rooms', size: 50 }, like: ['monument', 'library'] },
    { id: 'esports', theme: 'esports', w: 1, layout: { mapdef: 'esports_arena', type: 'rooms', size: 50 }, like: ['msword', 'mall', 'reactor'] },
    { id: 'mahjong', theme: 'mahjong', w: 1, layout: { mapdef: 'mahjong_parlor', type: 'rooms', size: 50 }, like: ['casino', 'hideout'],
      extra: [['mj_tile', 5], ['mj_dice', 2]], bosses: ['yk_daisangen', 'yk_suushii', 'yk_kokushi'] },
    { id: 'carpets', theme: 'carpets', w: 1, layout: { mapdef: 'carpet_bazaar', type: 'rooms', size: 50 }, like: ['ziggurat', 'restaurant', 'ballroom'] },
    // batch 2 (2026-11-30): themes js/art/themes_sig_{a,b,c}.js, templates js/data/mapdefs_signature.js, live fx js/zonefx.js
    { id: 'belltower', theme: 'belltower', w: 1, layout: { mapdef: 'belltower_keep', type: 'rooms', size: 50 }, like: ['ramparts', 'monastery', 'graveyard'] },
    { id: 'brickworks', theme: 'brickworks', w: 1, layout: { mapdef: 'brickworks_yard', type: 'rooms', size: 50 }, like: ['factory', 'reactor', 'mine'] },
    { id: 'bubbles', theme: 'bubbles', w: 1, layout: { mapdef: 'bubble_basin', type: 'open', size: 50 }, like: ['brewery', 'reef', 'aquarium'] },
    { id: 'burialbog', theme: 'burialbog', w: 1, layout: { mapdef: 'burial_bog', type: 'open', size: 50 }, like: ['graveyard', 'weeping', 'basin'] },
    { id: 'sunquarry', theme: 'sunquarry', w: 1, layout: { mapdef: 'sun_quarry', type: 'rooms', size: 50 }, like: ['ziggurat', 'saltflat', 'mine'] },
    { id: 'downpour', theme: 'downpour', w: 1, layout: { mapdef: 'downpour_temple', type: 'rooms', size: 50 }, like: ['sunken', 'oratory', 'hive'] },
    { id: 'greenhouse', theme: 'greenhouse', w: 1, layout: { mapdef: 'permafrost_plantation', type: 'rooms', size: 50 }, like: ['grove', 'highgardens', 'frostpine'] },
    { id: 'icecream', theme: 'icecream', w: 1, layout: { mapdef: 'ice_cream_parlour', type: 'rooms', size: 50 }, like: ['cafeteria', 'festival'],
      extra: [['ic_scooper', 5], ['ic_cone', 5], ['ic_sundae', 3], ['ic_popsicle', 4]] },
    { id: 'lockcity', theme: 'lockcity', w: 1, layout: { mapdef: 'city_of_locks', type: 'rooms', size: 50 }, like: ['runeprison', 'london', 'skydungeon'] },
    { id: 'pier', theme: 'pier', w: 1, layout: { mapdef: 'harbour_pier', type: 'open', size: 50 }, like: ['shipdeck', 'reef', 'slums'] },
    { id: 'seedbed', theme: 'seedbed', w: 1, layout: { mapdef: 'the_seedbed', type: 'open', size: 50 }, like: ['flesh', 'fungal', 'hive'] },
    { id: 'shadowvillage', theme: 'shadowvillage', w: 1, layout: { mapdef: 'shadow_village', type: 'rooms', size: 50 }, like: ['suburbs', 'london', 'outerdark'] },
    { id: 'shardfield', theme: 'shardfield', w: 1, layout: { mapdef: 'the_shardworks', type: 'cave', size: 50 }, like: ['crystal', 'shattered', 'freezer'] },
    { id: 'torment', theme: 'torment', w: 1, layout: { mapdef: 'torment_pits', type: 'cave', size: 50 }, like: ['cindermaw', 'halls', 'flesh'] },
    { id: 'fortress', theme: 'fortress', w: 1, layout: { mapdef: 'wooden_fortress', type: 'rooms', size: 50 }, like: ['ossuary', 'ramparts', 'halls'],
      extra: [['fs_skull', 7], ['fs_skullcaller', 3], ['fs_bigskull_grin', 1], ['fs_bigskull_scream', 1], ['fs_bigskull_wink', 1], ['fs_bigskull_angry', 1], ['fs_bigskull_sad', 1]] },
    // batch 3 (2026-11-30): themes js/art/themes_sig_{d,e,f}.js, templates js/data/mapdefs_signature3.js, jade shrines js/art/setpieces_signature3.js
    { id: 'amberfall', theme: 'amberfall', w: 1, layout: { mapdef: 'amberfall_bluffs', type: 'open', size: 50 }, like: ['highland', 'grove', 'saltflat'] },
    { id: 'brassworks', theme: 'brassworks', w: 1, layout: { mapdef: 'brass_engine', type: 'rooms', size: 50 }, like: ['boiler', 'reactor', 'shipdeck'] },
    { id: 'confectionery', theme: 'confectionery', w: 1, layout: { mapdef: 'confectionery_halls', type: 'rooms', size: 50 }, like: ['grandma', 'cafeteria', 'festival'] },
    { id: 'celestial', theme: 'celestial', w: 1, layout: { mapdef: 'celestial_nave', type: 'rooms', size: 50 }, like: ['planetarium', 'oratory', 'skydungeon'] },
    { id: 'circuit', theme: 'circuit', w: 1, layout: { mapdef: 'circuit_board', type: 'rooms', size: 50 }, like: ['reactor', 'msword', 'factory'] },
    { id: 'glacier', theme: 'glacier', w: 1, layout: { mapdef: 'glacier_vaults', type: 'cave', size: 50 }, like: ['freezer', 'frostpine', 'mirrorlake'] },   // swapped with Conestoga's Deep Freezer 2026-12-01
    { id: 'undergrowth', theme: 'undergrowth', w: 1, layout: { mapdef: 'grim_undergrowth', type: 'open', size: 50 }, like: ['gloamwood', 'graveyard', 'weeping'] },
    { id: 'grotto', theme: 'grotto', w: 1, layout: { mapdef: 'runic_grotto', type: 'cave', size: 50 }, like: ['fungal', 'runeprison', 'crystal'] },
    { id: 'hoard', theme: 'hoard', w: 1, layout: { mapdef: 'dragons_hoard', type: 'cave', size: 50 }, like: ['cindermaw', 'mine', 'casino'] },
    { id: 'jade', theme: 'jade', w: 1, layout: { mapdef: 'jade_cliffs', type: 'open', size: 50 }, like: ['jongai', 'restaurant', 'monastery'] },
    { id: 'bloomvine', theme: 'bloomvine', w: 1, layout: { mapdef: 'bloomvine_tangle', type: 'open', size: 50 }, like: ['garden', 'highgardens', 'reef'] },
    { id: 'mosaic', theme: 'mosaic', w: 1, layout: { mapdef: 'mosaic_terraces', type: 'rooms', size: 50 }, like: ['ziggurat', 'sunken', 'monument'] },
    { id: 'palace', theme: 'palace', w: 1, layout: { mapdef: 'marble_palace', type: 'rooms', size: 50 }, like: ['ballroom', 'castle', 'monument'] },
    { id: 'scrapheap', theme: 'scrapheap', w: 1, layout: { mapdef: 'rust_heap', type: 'open', size: 50 }, like: ['factory', 'slums', 'assembly'] },
    { id: 'bamboo', theme: 'bamboo', w: 1, layout: { mapdef: 'bamboo_forest', type: 'open', size: 50 }, like: ['jongai', 'grove', 'poppies'] },
    // batch 4 (2026-12-01): themes js/art/themes_sig_{g,h}.js, templates js/data/mapdefs_signature4.js, live fx js/zonefx2.js + js/zonefx_vapor.js
    { id: 'concourse', theme: 'concourse', w: 1, layout: { mapdef: 'grand_concourse', type: 'rooms', size: 50 }, like: ['highway', 'mall', 'reactor'] },
    { id: 'subspace', theme: 'subspace', w: 1, layout: { mapdef: 'subspace_drift', type: 'open', size: 50 }, like: ['outerdark', 'flesh', 'shattered'] },
    { id: 'timerift', theme: 'timerift', w: 1, layout: { mapdef: 'time_rift', type: 'open', size: 50 }, like: ['planetarium', 'outerdark', 'skydungeon'] },
    { id: 'mirrors', theme: 'mirrors', w: 1, layout: { mapdef: 'mirror_palace', type: 'rooms', size: 50 }, like: ['crystal', 'ballroom', 'mirrorlake'] },
    { id: 'rgb', theme: 'rgb', w: 1, layout: { mapdef: 'rgb_lattice', type: 'open', size: 50 }, like: ['msword', 'reactor', 'planetarium'] },
    { id: 'vaporwave', theme: 'vaporwave', w: 1, layout: { mapdef: 'vapor_plaza', type: 'open', size: 50 }, like: ['msword', 'mall', 'casino'] },
    { id: 'canopy', theme: 'canopy', w: 1, layout: { mapdef: 'sunset_canopy', type: 'open', size: 50 }, like: ['jongai', 'grove', 'gloamwood'] },
    { id: 'paddy', theme: 'paddy', w: 1, layout: { mapdef: 'rice_paddies', type: 'open', size: 50 }, like: ['jongai', 'poppies', 'grove'] },
    { id: 'fogspire', theme: 'fogspire', w: 1, layout: { mapdef: 'fog_spires', type: 'open', size: 50 }, like: ['skydungeon', 'ramparts', 'monastery'] },
    { id: 'redsteel', theme: 'redsteel', w: 1, layout: { mapdef: 'redsteel_fleet', type: 'open', size: 50 }, like: ['shipdeck', 'skyisles', 'factory'] },
    // batch 5 (2026-12-04): themes js/art/themes_sig_i.js, templates js/data/mapdefs_signature5.js, live fx js/zonefx3.js
    { id: 'feral', theme: 'feral', w: 1, layout: { mapdef: 'feral_tower', type: 'rooms', size: 50 }, like: ['saltflat', 'ziggurat', 'cindermaw'] },
    { id: 'geosphere', theme: 'geosphere', w: 1, layout: { mapdef: 'geosphere_halls', type: 'rooms', size: 50 }, like: ['hospital', 'reactor', 'laundromat'] },
    { id: 'infestation', theme: 'infestation', w: 1, layout: { mapdef: 'swarm_spire', type: 'open', size: 50 }, like: ['hive', 'fungal', 'flesh'] },
    { id: 'quarantine', theme: 'quarantine', w: 1, layout: { mapdef: 'quarantine_house', type: 'rooms', size: 50 }, like: ['hospital', 'manor', 'crypt'] },
    { id: 'cascades', theme: 'cascades', w: 1, layout: { mapdef: 'cascades_gorge', type: 'open', size: 50 }, like: ['highland', 'jongai', 'sunken'] } ];
  // about a third of all maps roll a signature area (.12 with 5 places, .26 at 20, .34 at 35, .4 at 45, .42 now the fifth batch makes it 50)
  M.SIGNATURE_SHARE = .42;
  M.MAPDEF_SHARE = .65;    // share of maps shaped by a drawn template instead of LAYOUTS (js/maps.js mapdefFor)
  M.MAPDEF_SIZE = { ramparts_switchback: .72, graveyard_plots: .74, regret_fields: .78, jongai_ruins: .78, frozen_lake: .8, sascha_manor: .86, ship_deck: .88, sanguine_halls: .92 };   // big open templates shrunk for maps (~1.6x the old map area overall)
  M.BOSS_ROOM_R = 9;        // radius (tiles) of the room the map boss waits in
  // map bosses all rule at the same power, whatever they were in the campaign: life = bossLife(L) x BOSS_HP (their own hp factor is ignored),
  // damage at the plain boss level (their own dmg factor is ignored) and no enrage damage bonus. Act bosses keep their extra phase / moves.
  M.BOSS_HP = .85;

  // ---- fused props: a BASE prop with small ACCESSORY props growing from its top silhouette
  M.FUSE_BASE = ['prop_statue', 'prop_pillar', 'prop_brokenpillar', 'prop_grave1', 'prop_grave2', 'prop_grave3', 'prop_coffin', 'prop_altar', 'prop_deadtree',
    'prop_idol', 'prop_dwarfstatue', 'prop_server', 'prop_toothspire', 'prop_ruinarch', 'prop_snowrock', 'prop_lavarock', 'prop_floatrock', 'prop_bonepile', 'prop_frozen_corpse', 'prop_urn', 'prop_crate'];
  M.FUSE_ACC = ['prop_candle', 'prop_candles', 'prop_wickcandles', 'prop_crystal3', 'prop_crystal2', 'prop_shroom3', 'prop_gw_shroom', 'prop_eyestalk', 'prop_flower1', 'prop_flower3',
    'prop_icespike', 'prop_starshard', 'prop_bones', 'prop_gw_fern', 'prop_hl_bones'];

  // ---- drops
  // maps dropped by a map's monsters: expected count = base + quant x perQuant (q 0 -> ~.6, q 100 -> ~2.8, q 200 -> ~5), at most
  // trashCap; the boss adds 1-3 but a map never gives more than `total` (a plain map still nets ~1.5-2 with the boss: +ev)
  M.MAPDROP = { base: .6, perQuant: .022, trashCap: 6, total: 8 };
  M.DROP = { normal: .004, magic: .03, rare: .12, campaignMinLvl: 78, bossExtra: .4 };
  M.STARTER = 3;            // T1 maps handed over when the Rune Gates first wake
  M.CARVE_COST = t => Math.round(120 * t * t + 300);   // gold to carve a fresh normal map at the gate (only the highest tier completed, tier 1 before any)
  M.ATTUNE_CAP = 10;        // rune attunement levels (each = +1% quantity on maps bearing that rune)
})();
