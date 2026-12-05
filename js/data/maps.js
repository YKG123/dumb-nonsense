'use strict';
// ============================================================ LW.MAPDATA — the endgame map system (data only; logic in js/maps.js, text in js/text/en_maps.js)
//
// A MAP is a droppable bag item that opens ONE AREA (146 of them, AREA_IDS; names in en_maps.js maps.area.<id>):
//   { uid, map:true, slot:'map', rar 0..2, tier 1..10, ilvl, seed, area:<area id>, aff:[{id, v, el?}] }
// Each area bears one of the 73 ancient sigils (js/data/map_sigils.js, 2 maps per sigil; edit with tools/sigil_maps.html).
// The area id IS its theme id. Areas listed in AREA_DEFS bring their own layout / enemies / rulers (the map-only places: they used
// to be "signature maps"); every other area is a campaign theme and borrows its campaign zone's template + enemy table (js/maps.js).
// (2026-12-04: the two-theme remix, rune shrines, the nine runes and the signature roll are gone.)
// Killing the map boss completes the map: atlas progress (a tier 10 run completes its area too), the atlas bonus (js/data/atlas.js), map drops.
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
    parkinggarage: { layout: { type: 'tower', floors: 3, floor: 30, size: 50 }, extra: [['pg_cone', 6], ['pg_hubcap', 4], ['pg_meter', 3], ['pg_fumes', 3]], bosses: ['pg_towtruck'] },   // native set: js/data/foes_maps4.js
    gallery: { layout: { mapdef: 'gallery_halls', type: 'rooms', size: 50 }, extra: [['ga_brush', 6], ['ga_frame', 4], ['ga_paintpot', 3], ['ga_bust', 3]], bosses: ['ga_masterpiece'] },   // native set: js/data/foes_maps2.js
    esports: { layout: { mapdef: 'esports_arena', type: 'rooms', size: 50 }, extra: [['es_noob', 6], ['es_sniper', 4], ['es_tank', 3], ['es_lag', 3]], bosses: ['es_champion'] },   // native set: js/data/foes_maps2.js
    mahjong: { layout: { mapdef: 'mahjong_parlor', type: 'rooms', size: 50 }, like: ['casino', 'hideout'], extra: [['mj_tile', 5], ['mj_dice', 2]], bosses: ['yk_daisangen', 'yk_suushii', 'yk_kokushi'] },
    carpets: { layout: { mapdef: 'carpet_bazaar', type: 'rooms', size: 50 }, extra: [['cp_tassel', 6], ['cp_djinn', 4], ['cp_rug', 3], ['cp_moth', 3]], bosses: ['cp_weaver'] },   // native set: js/data/foes_maps1.js
    belltower: { layout: { mapdef: 'belltower_keep', type: 'rooms', size: 50 }, extra: [['bt_clapper', 6], ['bt_handbells', 4], ['bt_vineknot', 3], ['bt_ringer', 3]], bosses: ['bt_carillon'] },   // native set: js/data/foes_maps1.js
    brickworks: { layout: { mapdef: 'brickworks_yard', type: 'rooms', size: 50 }, extra: [['bk_brickling', 6], ['bk_welder', 4], ['bk_hod', 3], ['bk_drum', 3]], bosses: ['bk_mortarjaw'] },   // native set: js/data/foes_maps1.js
    bubbles: { layout: { mapdef: 'bubble_basin', type: 'open', size: 50 }, extra: [['bb_pop', 6], ['bb_tubefish', 4], ['bb_soapcrab', 3], ['bb_froth', 3]], bosses: ['bb_frothking'] },   // native set: js/data/foes_maps1.js
    burialbog: { layout: { mapdef: 'burial_bog', type: 'open', size: 50 }, extra: [['bg_leech', 6], ['bg_wight', 4], ['bg_digger', 3], ['bg_wisp', 3]], bosses: ['bg_mirelady'] },   // native set: js/data/foes_maps1.js
    sunquarry: { layout: { mapdef: 'sun_quarry', type: 'rooms', size: 50 }, extra: [['sq_scorpion', 5], ['sq_cutter', 4], ['sq_slinger', 4], ['sq_devil', 3]], bosses: ['sq_colossus'] },   // native set: js/data/foes_maps5.js
    downpour: { layout: { mapdef: 'downpour_temple', type: 'rooms', size: 50 }, extra: [['dp_drop', 6], ['dp_penitent', 4], ['dp_saint', 3], ['dp_censer', 3]], bosses: ['dp_abbess'] },   // native set: js/data/foes_maps2.js
    greenhouse: { layout: { mapdef: 'permafrost_plantation', type: 'rooms', size: 50 }, extra: [['gh_beetle', 6], ['gh_gardener', 4], ['gh_flytrap', 3], ['gh_pod', 3]], bosses: ['gh_headgardener'] },   // native set: js/data/foes_maps3.js
    icecream: { layout: { mapdef: 'ice_cream_parlour', type: 'rooms', size: 50 }, extra: [['ic_scooper', 5], ['ic_cone', 5], ['ic_sundae', 3], ['ic_popsicle', 4]], bosses: ['ic_duke'] },   // ruler: js/data/foes_maps4.js
    lockcity: { layout: { mapdef: 'city_of_locks', type: 'rooms', size: 50 }, extra: [['lk_key', 6], ['lk_smith', 4], ['lk_padlock', 3], ['lk_door', 3]], bosses: ['lk_keyholder'] },   // native set: js/data/foes_maps3.js
    pier: { layout: { mapdef: 'harbour_pier', type: 'open', size: 50 }, extra: [['pr_crab', 6], ['pr_docker', 4], ['pr_urchin', 3], ['pr_angler', 3]], bosses: ['pr_harbourthing'] },   // native set: js/data/foes_maps4.js
    seedbed: { layout: { mapdef: 'the_seedbed', type: 'open', size: 50 }, extra: [['sb_blob', 6], ['sb_maw', 4], ['sb_eye', 3], ['sb_spinner', 3]], bosses: ['sb_seedmother'] },   // native set: js/data/foes_maps5.js
    shadowvillage: { layout: { mapdef: 'shadow_village', type: 'rooms', size: 50 }, extra: [['sv_crow', 6], ['sv_cat', 4], ['sv_watcher', 3], ['sv_lamplighter', 3]], bosses: ['sv_mayor'] },   // native set: js/data/foes_maps5.js
    shardfield: { layout: { mapdef: 'the_shardworks', type: 'cave', size: 50 }, extra: [['sf_mote', 6], ['sf_crab', 4], ['sf_lancer', 3], ['sf_prism', 3]], bosses: ['sf_refractor'] },   // native set: js/data/foes_maps5.js
    torment: { layout: { mapdef: 'torment_pits', type: 'cave', size: 50 }, extra: [['tm_imp', 6], ['tm_sinner', 4], ['tm_hound', 3], ['tm_spitter', 3]], bosses: ['tm_warden'] },   // native set: js/data/foes_maps5.js
    fortress: { layout: { mapdef: 'wooden_fortress', type: 'rooms', size: 50 }, extra: [['fs_skull', 7], ['fs_skullcaller', 3], ['fs_bigskull_grin', 1], ['fs_bigskull_scream', 1], ['fs_bigskull_wink', 1], ['fs_bigskull_angry', 1], ['fs_bigskull_sad', 1]], bosses: ['fs_baron'] },   // ruler: js/data/foes_maps4.js
    amberfall: { layout: { mapdef: 'amberfall_bluffs', type: 'open', size: 50 }, extra: [['af_hare', 6], ['af_kite', 4], ['af_tortoise', 3], ['af_reaper', 3]], bosses: ['af_bluffram'] },   // native set: js/data/foes_maps1.js
    brassworks: { layout: { mapdef: 'brass_engine', type: 'rooms', size: 50 }, extra: [['br_gearling', 6], ['br_rivet', 4], ['br_diver', 3], ['br_valvewitch', 3]], bosses: ['br_divingbell'] },   // native set: js/data/foes_maps1.js
    confectionery: { layout: { mapdef: 'confectionery_halls', type: 'rooms', size: 50 }, extra: [['cf_gummy', 6], ['cf_cupcake', 4], ['cf_ginger', 3], ['cf_cane', 3]], bosses: ['cf_fondant'] },   // native set: js/data/foes_maps2.js
    celestial: { layout: { mapdef: 'celestial_nave', type: 'rooms', size: 50 }, extra: [['ce_starling', 6], ['ce_cherub', 4], ['ce_gargoyle', 3], ['ce_acolyte', 3]], bosses: ['ce_twinseraph'] },   // native set: js/data/foes_maps2.js
    circuit: { layout: { mapdef: 'circuit_board', type: 'rooms', size: 50 }, extra: [['ci_bug', 6], ['ci_drone', 4], ['ci_spark', 3], ['ci_cap', 3]], bosses: ['ci_overclock'] },   // native set: js/data/foes_maps2.js
    glacier: { layout: { mapdef: 'glacier_vaults', type: 'cave', size: 50 }, extra: [['gl_mite', 6], ['gl_drake', 4], ['gl_knight', 3], ['gl_shard', 3]], bosses: ['gl_glacierheart'] },   // native set: js/data/foes_maps3.js
    undergrowth: { layout: { mapdef: 'grim_undergrowth', type: 'open', size: 50 }, extra: [['ug_crawler', 6], ['ug_leech', 4], ['ug_gargoyle', 3], ['ug_thorn', 3]], bosses: ['ug_oak'] },   // native set: js/data/foes_maps5.js
    grotto: { layout: { mapdef: 'runic_grotto', type: 'cave', size: 50 }, extra: [['gt_toad', 6], ['gt_moth', 4], ['gt_golem', 3], ['gt_wisp', 3]], bosses: ['gt_starstag'] },   // native set: js/data/foes_maps3.js
    hoard: { layout: { mapdef: 'dragons_hoard', type: 'cave', size: 50 }, extra: [['ho_kobold', 6], ['ho_drake', 4], ['ho_cultist', 3], ['ho_mimic', 3]], bosses: ['ho_goldmaw'] },   // native set: js/data/foes_maps3.js
    jade: { layout: { mapdef: 'jade_cliffs', type: 'open', size: 50 }, extra: [['jd_petal', 6], ['jd_monkey', 4], ['jd_crane', 3], ['jd_guardian', 3]], bosses: ['jd_stonesage'] },   // native set: js/data/foes_maps3.js
    bloomvine: { layout: { mapdef: 'bloomvine_tangle', type: 'open', size: 50 }, extra: [['bv_crawler', 6], ['bv_snapper', 4], ['bv_thornback', 3], ['bv_moth', 3]], bosses: ['bv_queenlily'] },   // native set: js/data/foes_maps1.js
    mosaic: { layout: { mapdef: 'mosaic_terraces', type: 'rooms', size: 50 }, extra: [['mo_scarab', 6], ['mo_potter', 4], ['mo_ibis', 3], ['mo_guardian', 3]], bosses: ['mo_sphinx'] },   // native set: js/data/foes_maps3.js
    palace: { layout: { mapdef: 'marble_palace', type: 'rooms', size: 50 }, extra: [['pl_peacock', 5], ['pl_courtier', 4], ['pl_halberdier', 4], ['pl_caryatid', 3]], bosses: ['pl_empress'] },   // native set: js/data/foes_maps4.js
    scrapheap: { layout: { mapdef: 'rust_heap', type: 'open', size: 50 }, extra: [['sh_rat', 6], ['sh_golem', 4], ['sh_magnet', 3], ['sh_drum', 3]], bosses: ['sh_crusher'] },   // native set: js/data/foes_maps4.js
    bamboo: { layout: { mapdef: 'bamboo_forest', type: 'open', size: 50 }, extra: [['bf_shoot', 6], ['bf_frog', 4], ['bf_brawler', 3], ['bf_lantern', 3]], bosses: ['bf_hollowculm'] },   // native set: js/data/foes_maps1.js
    concourse: { layout: { mapdef: 'grand_concourse', type: 'rooms', size: 50 }, extra: [['cc_commuter', 6], ['cc_rat', 4], ['cc_inspector', 3], ['cc_busker', 3]], bosses: ['cc_conductor'] },   // native set: js/data/foes_maps2.js
    subspace: { layout: { mapdef: 'subspace_drift', type: 'open', size: 50 }, extra: [['ss_tick', 6], ['ss_passenger', 4], ['ss_eye', 3], ['ss_signal', 3]], bosses: ['ss_lastcarriage'] },   // native set: js/data/foes_maps5.js
    timerift: { layout: { mapdef: 'time_rift', type: 'open', size: 50 }, extra: [['tr_hand', 6], ['tr_echo', 4], ['tr_jelly', 3], ['tr_hourglass', 3]], bosses: ['tr_hourthief'] },   // native set: js/data/foes_maps5.js
    mirrors: { layout: { mapdef: 'mirror_palace', type: 'rooms', size: 50 }, extra: [['mr_shard', 6], ['mr_reflection', 4], ['mr_knight', 3], ['mr_framed', 3]], bosses: ['mr_glassqueen'] },   // native set: js/data/foes_maps3.js
    rgb: { layout: { mapdef: 'rgb_lattice', type: 'open', size: 50 }, extra: [['rg_mouse', 6], ['rg_keycap', 4], ['rg_wisp', 3], ['rg_fan', 3]], bosses: ['rg_rig'] },   // native set: js/data/foes_maps4.js
    vaporwave: { layout: { mapdef: 'vapor_plaza', type: 'open', size: 50 }, extra: [['vw_cursor', 6], ['vw_dolphin', 4], ['vw_bust', 3], ['vw_popup', 3]], bosses: ['vw_screensaver'] },   // native set: js/data/foes_maps5.js
    canopy: { layout: { mapdef: 'sunset_canopy', type: 'open', size: 50 }, extra: [['cn_frog', 6], ['cn_sunbird', 4], ['cn_howler', 3], ['cn_stalker', 3]], bosses: ['cn_duskmane'] },   // native set: js/data/foes_maps1.js
    paddy: { layout: { mapdef: 'rice_paddies', type: 'open', size: 50 }, extra: [['pd_koi', 6], ['pd_frog', 4], ['pd_kappa', 3], ['pd_scarecrow', 3]], bosses: ['pd_kami'] },   // native set: js/data/foes_maps4.js
    fogspire: { layout: { mapdef: 'fog_spires', type: 'open', size: 50 }, extra: [['fg_gull', 6], ['fg_ray', 4], ['fg_steeplejack', 3], ['fg_wraith', 3]], bosses: ['fg_spirewyrm'] },   // native set: js/data/foes_maps2.js
    redsteel: { layout: { mapdef: 'redsteel_fleet', type: 'open', size: 50 }, extra: [['rs_deckhand', 5], ['rs_gunner', 4], ['rs_mine', 4], ['rs_harpooner', 3]], bosses: ['rs_admiral'] },   // native set: js/data/foes_maps4.js
    feral: { layout: { mapdef: 'feral_tower', type: 'rooms', size: 50 }, extra: [['fe_jackal', 6], ['fe_roarer', 4], ['fe_grotesque', 3], ['fe_sandwitch', 3]], bosses: ['fe_greatface'] },   // native set: js/data/foes_maps2.js
    geosphere: { layout: { mapdef: 'geosphere_halls', type: 'rooms', size: 50 }, extra: [['gs_bot', 6], ['gs_guard', 4], ['gs_hazmat', 3], ['gs_camera', 3]], bosses: ['gs_director'] },   // native set: js/data/foes_maps3.js
    infestation: { layout: { mapdef: 'swarm_spire', type: 'open', size: 50 }, extra: [['in_locust', 6], ['in_spitter', 4], ['in_beetle', 3], ['in_larva', 3]], bosses: ['in_locustqueen'] },   // native set: js/data/foes_maps3.js
    quarantine: { layout: { mapdef: 'quarantine_house', type: 'rooms', size: 50 }, extra: [['qt_crawler', 6], ['qt_patient', 4], ['qt_moth', 3], ['qt_spore', 3]], bosses: ['qt_mouldmother'] },   // native set: js/data/foes_maps4.js
    // Cargo: its campaign zone (the Tranquility's outer decks) was cut 2026-12-05, so it keeps that zone's template + enemies here
    shipdeck: { layout: { mapdef: 'ship_deck', type: 'rooms', size: 50, shapes: ['halls', 'loop'], core: 'wall', chests: 2, sizeMul: .88 }, like: ['cabins'], extra: [['deckhand', 5], ['harpooner', 2], ['reefgull', 2], ['lostguest', 2]] },
    cascades: { layout: { mapdef: 'cascades_gorge', type: 'open', size: 50 }, extra: [['wf_otter', 6], ['wf_trout', 4], ['wf_heron', 3], ['wf_mist', 3]], bosses: ['wf_mossback'] },   // native set: js/data/foes_maps2.js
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
  // campaign maps (no AREA_DEFS entry) each have a native ruler of their own (js/data/foes_maps6.js onward); the campaign zone's
  // boss (when it is in BOSSES) still rules the map CAMP_OWN of the time, the native ruler the rest.
  M.CAMP_RULERS = { airport: 'nr_luggage', aquarium: 'nr_whaleshark', ballroom: 'nr_minuet', basement: 'nr_landlord', basin: 'nr_pike', boiler: 'nr_bessie',
    brewery: 'nr_cask', cabins: 'nr_nightmanager', cafeteria: 'nr_casserole', casino: 'nr_house', castle: 'nr_toadprince', cindermaw: 'nr_crucible',
    crypt: 'nr_catpharaoh', crystal: 'nr_glowqueen', dreamthrone: 'nr_understudy', drowned: 'nr_bilgeking', eclipse: 'nr_penumbra', factory: 'nr_inspector',
    festival: 'nr_finale', flesh: 'nr_heart',
    floatmarket: 'nr_ferrygran', freezer: 'nr_walkin', frostpine: 'nr_whitestag', fungal: 'nr_puffball', garden: 'nr_venusqueen', gloamwood: 'nr_lanterneater', golf: 'nr_clubpro', granary: 'nr_reeve', grandma: 'nr_nana', graveyard: 'nr_sexton', grove: 'nr_elderbirch', halls: 'nr_choirmaster', hellgate: 'nr_anvil', hideout: 'nr_fence', highland: 'nr_lochbeast', highway: 'nr_jackknife', hive: 'nr_swarmwithin', hockey: 'nr_enforcer', hospital: 'nr_anaesthetist', ironchoir: 'nr_mainframe',
    jongai: 'nr_counsellor', laundromat: 'nr_spincycle', library: 'nr_latefee', lodge: 'nr_taxidermist', london: 'nr_guardswolf', mall: 'nr_mascot', manor: 'nr_ladyhouse', mine: 'nr_bigdrill', mirrorlake: 'nr_skater', monastery: 'nr_bellabbot', monument: 'nr_plinth', netsu: 'nr_middlemanager', oratory: 'nr_jiltedbride', ossuary: 'nr_ossuarysaint', outerdark: 'nr_lure', pavilion: 'nr_planner', penitentiary: 'nr_headcount', poppies: 'nr_poppyqueen', ramparts: 'nr_trebuchet', reactor: 'nr_meltdown',
    reef: 'nr_giantclam', regret: 'nr_combine', restaurant: 'nr_headchef', runeprison: 'nr_engraver', scarland: 'nr_hyenaqueen', shattered: 'nr_brokenmirror', skydungeon: 'nr_weathervane', slums: 'nr_ragbone', suburbs: 'nr_hoa', summit: 'nr_lastpilgrim', trench: 'nr_landship', vineyard: 'nr_winepress', washroom: 'nr_handdryer', weeping: 'nr_mourner', wintersiege: 'nr_irongeneral', wolfden: 'nr_trainer', xmas: 'nr_krampus', ziggurat: 'nr_sundisk', throne: 'nr_emptycrown', alphabet: 'nr_lostletter',
    armada: 'nr_skyadmiral', assembly: 'nr_linotype', balcony: 'nr_countess', cathedral: 'nr_thurifer', drain: 'nr_drainking', highgardens: 'nr_headgardener', hurricane: 'nr_stormeye', msword: 'nr_squiggle', paradise: 'nr_lobster', parkinglot: 'nr_towtruck', planetarium: 'nr_astronomer', rainbow: 'nr_potofgold', saltflat: 'nr_recordbreaker', shadowrealm: 'nr_plaguedoctor', shipdeck: 'nr_gantry', sunken: 'nr_umbrella' };
  M.CAMP_OWN = .3;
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
})();
