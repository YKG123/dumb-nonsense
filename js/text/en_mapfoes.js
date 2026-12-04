'use strict';
// ============================================================ English text: the native monsters + rulers of the endgame maps.
// Edit freely: ids on the left stay, the text on the right is what shows in game.
//   enemy.<id>.name                 monster name
//   boss.<id>.name / .title         ruler name + title (the title shows under the boss bar)
// Map rulers have no spoken lines on purpose (they repeat every run).
// Stats: js/data/foes_maps*.js. Sprites: js/art/sprites_mapfoes*.js.
// Pixel font: letters, digits and . ! : - + / % ' , ( ) ? < > = * " [ ] _ # ; & only.
LW.addText({
  enemy: {
    // Bluff
    af_hare: { name: 'Gold Hare' }, af_kite: { name: 'Gale Kite' }, af_tortoise: { name: 'Knollback' }, af_reaper: { name: 'Sheaf Reaper' },
    // Bamboo Forest
    bf_shoot: { name: 'Snapshoot' }, bf_brawler: { name: 'Bamboo Brawler' }, bf_frog: { name: 'Dart Frog' }, bf_lantern: { name: 'Firefly Lantern' },
    // Belltower
    bt_clapper: { name: 'Loose Clapper' }, bt_ringer: { name: 'Bell Ringer' }, bt_handbells: { name: 'Handbells' }, bt_vineknot: { name: 'Vine Knot' },
    // Garden
    bv_snapper: { name: 'Lily Snapper' }, bv_crawler: { name: 'Vine Crawler' }, bv_moth: { name: 'Pollen Moth' }, bv_thornback: { name: 'Thornback' },
    // Brassworks
    br_gearling: { name: 'Gearling' }, br_diver: { name: 'Brass Diver' }, br_rivet: { name: 'Rivet Gun' }, br_valvewitch: { name: 'Valve Witch' },
    // Construct
    bk_brickling: { name: 'Brickling' }, bk_hod: { name: 'Hod Carrier' }, bk_welder: { name: 'Welder' }, bk_drum: { name: 'Acid Drum' },
    // Bubble Basin
    bb_pop: { name: 'Pop' }, bb_froth: { name: 'Froth' }, bb_tubefish: { name: 'Tube Fish' }, bb_soapcrab: { name: 'Soap Crab' },
    // Burial Bog
    bg_wight: { name: 'Bog Wight' }, bg_wisp: { name: "Will-o'-Wisp" }, bg_leech: { name: 'Bog Leech' }, bg_digger: { name: 'Gravedigger' },
    // Canopy
    cn_howler: { name: 'Howler' }, cn_sunbird: { name: 'Sunbird' }, cn_frog: { name: 'Tree Frog' }, cn_stalker: { name: 'Dusk Stalker' },
    // Carpet Store
    cp_rug: { name: 'Rolled Rug' }, cp_tassel: { name: 'Tassel' }, cp_djinn: { name: 'Lamp Djinn' }, cp_moth: { name: 'Carpet Moth' },
    // Waterfall
    wf_trout: { name: 'Falls Trout' }, wf_heron: { name: 'Gorge Heron' }, wf_otter: { name: 'River Otter' }, wf_mist: { name: 'Mist Sprite' },
    // Sky Temple
    ce_cherub: { name: 'Gilt Cherub' }, ce_gargoyle: { name: 'Moon Gargoyle' }, ce_acolyte: { name: 'Sun Acolyte' }, ce_starling: { name: 'Fallen Star' },
    // Silicon
    ci_bug: { name: 'Bug' }, ci_cap: { name: 'Capacitor' }, ci_drone: { name: 'Drone' }, ci_spark: { name: 'Live Spark' },
    // Concourse
    cc_commuter: { name: 'Commuter' }, cc_rat: { name: 'Track Rat' }, cc_inspector: { name: 'Ticket Inspector' }, cc_busker: { name: 'Busker' },
    // Confectionery
    cf_gummy: { name: 'Gummy Bear' }, cf_cupcake: { name: 'Cupcake' }, cf_cane: { name: 'Candy Cane' }, cf_ginger: { name: 'Gingerbread Brute' },
    // Dichromatic
    dp_penitent: { name: 'Penitent' }, dp_drop: { name: 'Two-Tone Drop' }, dp_censer: { name: 'Blood Censer' }, dp_saint: { name: 'Glass Saint' },
    // Esports
    es_noob: { name: 'Noob' }, es_sniper: { name: 'Sniper' }, es_tank: { name: 'Chair Tank' }, es_lag: { name: 'Lag Spike' },
    // Feral Tower
    fe_jackal: { name: 'Sand Jackal' }, fe_grotesque: { name: 'Grotesque' }, fe_sandwitch: { name: 'Sand Witch' }, fe_roarer: { name: 'Roaring Head' },
    // Spire
    fg_gull: { name: 'Fog Gull' }, fg_ray: { name: 'Cloud Ray' }, fg_steeplejack: { name: 'Steeplejack' }, fg_wraith: { name: 'Fog Wraith' },
    // Gallery
    ga_frame: { name: 'Walking Frame' }, ga_paintpot: { name: 'Paint Pot' }, ga_bust: { name: 'Marble Bust' }, ga_brush: { name: 'Paintbrush' },
    // Headquarters
    gs_guard: { name: 'Security Guard' }, gs_bot: { name: 'Maintenance Bot' }, gs_hazmat: { name: 'Hazmat Worker' }, gs_camera: { name: 'Security Camera' },
    // Glacier
    gl_mite: { name: 'Ice Mite' }, gl_shard: { name: 'Shardling' }, gl_drake: { name: 'Frost Drakeling' }, gl_knight: { name: 'Frozen Knight' },
    // Greenhouse
    gh_flytrap: { name: 'Frost Flytrap' }, gh_beetle: { name: 'Seed Beetle' }, gh_gardener: { name: 'Frozen Gardener' }, gh_pod: { name: 'Spore Pod' },
    // Grotto
    gt_moth: { name: 'Rune Moth' }, gt_toad: { name: 'Moss Toad' }, gt_wisp: { name: 'Starlight Wisp' }, gt_golem: { name: 'Rune Golem' },
    // Hoard
    ho_kobold: { name: 'Coin Thief' }, ho_mimic: { name: 'Mimic' }, ho_drake: { name: 'Hoard Drake' }, ho_cultist: { name: 'Gold Cultist' },
    // Infestation
    in_locust: { name: 'Locust' }, in_beetle: { name: 'Oil Beetle' }, in_spitter: { name: 'Spitter Grub' }, in_larva: { name: 'Bloated Larva' },
    // Karst
    jd_monkey: { name: 'Crag Monkey' }, jd_crane: { name: 'Red-Crowned Crane' }, jd_guardian: { name: 'Jade Lion' }, jd_petal: { name: 'Petal Swirl' },
    // Locked City
    lk_key: { name: 'Skeleton Key' }, lk_padlock: { name: 'Padlock Brute' }, lk_smith: { name: 'Locksmith' }, lk_door: { name: 'Front Door' },
    // Reflection
    mr_shard: { name: 'Mirror Shard' }, mr_reflection: { name: 'Reflection' }, mr_framed: { name: 'Hanging Mirror' }, mr_knight: { name: 'Glass Knight' },
    // Terrace
    mo_scarab: { name: 'Mosaic Scarab' }, mo_potter: { name: 'Potter' }, mo_guardian: { name: 'Terrace Guardian' }, mo_ibis: { name: 'Ibis' },
    // Rice Paddy
    pd_frog: { name: 'Paddy Frog' }, pd_koi: { name: 'Koi' }, pd_scarecrow: { name: 'Straw Scarecrow' }, pd_kappa: { name: 'Kappa' },
    // Residence
    pl_peacock: { name: 'Peacock' }, pl_caryatid: { name: 'Marble Caryatid' }, pl_courtier: { name: 'Gilded Courtier' }, pl_halberdier: { name: 'Halberdier' },
    // Parking Garage
    pg_cone: { name: 'Traffic Cone' }, pg_hubcap: { name: 'Runaway Hubcap' }, pg_meter: { name: 'Parking Meter' }, pg_fumes: { name: 'Exhaust Ghost' },
    // Pier
    pr_crab: { name: 'Dock Crab' }, pr_docker: { name: 'Longshoreman' }, pr_urchin: { name: 'Sea Urchin' }, pr_angler: { name: 'Night Angler' },
    // Quarentine
    qt_crawler: { name: 'Mould Crawler' }, qt_spore: { name: 'Spore Puff' }, qt_patient: { name: 'Patient' }, qt_moth: { name: 'Dust Moth' },
    // Fleet
    rs_deckhand: { name: 'Deckhand' }, rs_gunner: { name: 'Sky Gunner' }, rs_mine: { name: 'Balloon Mine' }, rs_harpooner: { name: 'Harpooner' },
    // Gamer
    rg_mouse: { name: 'RGB Mouse' }, rg_keycap: { name: 'Keycap' }, rg_fan: { name: 'Case Fan' }, rg_wisp: { name: 'Fibre Wisp' },
    // Scrapyard
    sh_rat: { name: 'Rust Rat' }, sh_drum: { name: 'Burning Drum' }, sh_golem: { name: 'Junk Golem' }, sh_magnet: { name: 'Magnet Drone' },
    // Seedbed
    sb_blob: { name: 'Goo Blob' }, sb_eye: { name: 'Stalk Eye' }, sb_maw: { name: 'Toothed Mound' }, sb_spinner: { name: 'Web Spinner' },
    // Shadow Village
    sv_crow: { name: 'Night Crow' }, sv_cat: { name: 'Alley Cat' }, sv_watcher: { name: 'Window Watcher' }, sv_lamplighter: { name: 'Lamplighter' },
    // Crystal Dust
    sf_mote: { name: 'Glitter Mote' }, sf_crab: { name: 'Geode Crab' }, sf_prism: { name: 'Prism' }, sf_lancer: { name: 'Crystal Lancer' },
    // Gap
    ss_tick: { name: 'Void Tick' }, ss_eye: { name: 'Red Eye' }, ss_signal: { name: 'Signal Ghost' }, ss_passenger: { name: 'Lost Passenger' },
    // Quarry
    sq_scorpion: { name: 'Quarry Scorpion' }, sq_cutter: { name: 'Stonecutter' }, sq_devil: { name: 'Dust Devil' }, sq_slinger: { name: 'Rock Slinger' },
    // Astral Plane
    tr_hand: { name: 'Clock Hand' }, tr_hourglass: { name: 'Hourglass' }, tr_echo: { name: 'Echo' }, tr_jelly: { name: 'Star Jelly' },
    // Inferno
    tm_imp: { name: 'Pit Imp' }, tm_sinner: { name: 'Chained Sinner' }, tm_hound: { name: 'Spike Hound' }, tm_spitter: { name: 'Lava Spitter' },
    // Undergrowth
    ug_crawler: { name: 'Moss Crawler' }, ug_leech: { name: 'Sap Leech' }, ug_gargoyle: { name: 'Moss Gargoyle' }, ug_thorn: { name: 'Bleeding Thorn' },
    // Abstract
    vw_cursor: { name: 'Cursor' }, vw_dolphin: { name: 'Dolphin' }, vw_popup: { name: 'Error Popup' }, vw_bust: { name: 'Glitch Bust' },
  },
  boss: {
    af_bluffram: { name: 'The Bluff Ram', title: 'Keeper of the Amber Fall' },
    bf_hollowculm: { name: 'The Hollow Culm', title: 'Flute of the Bamboo' },
    bt_carillon: { name: 'The Carillon', title: 'Voice of the Belltower' },
    bv_queenlily: { name: 'Queen Lily', title: 'Bloom of the Tangle' },
    br_divingbell: { name: 'The Diving Bell', title: 'Iron Lung of the Brassworks' },
    bk_mortarjaw: { name: 'Mortarjaw', title: 'The Kiln That Walks' },
    bb_frothking: { name: 'The Frothking', title: 'Lord of the Bubble Basin' },
    bg_mirelady: { name: 'Lady of the Mire', title: 'Bride of the Burial Bog' },
    cn_duskmane: { name: 'Duskmane', title: 'Shadow of the Setting Sun' },
    cp_weaver: { name: 'The Grand Weaver', title: 'Master of the Carpet Store' },
    wf_mossback: { name: 'Mossback', title: 'The Gorge Salamander' },
    ce_twinseraph: { name: 'The Twin Seraph', title: 'Sun and Moon of the Sky Temple' },
    ci_overclock: { name: 'Overclock', title: 'The Processor' },
    cc_conductor: { name: 'The Conductor', title: 'Last Train of the Concourse' },
    cf_fondant: { name: 'Madame Fondant', title: 'Queen of the Confectionery' },
    dp_abbess: { name: 'The Two-Tide Abbess', title: 'She Who Weeps Both Ways' },
    es_champion: { name: 'The Reigning Champion', title: 'Undefeated, Unbearable' },
    fe_greatface: { name: 'The Great Grotesque', title: 'Face of the Feral Tower' },
    fg_spirewyrm: { name: 'The Spire Wyrm', title: 'Coiled in the Fog' },
    ga_masterpiece: { name: 'The Masterpiece', title: 'Priceless' },
    gs_director: { name: 'The Director', title: 'Head of Headquarters' },
    gl_glacierheart: { name: 'The Glacier Heart', title: 'Core of the Vaults' },
    gh_headgardener: { name: 'The Head Gardener', title: 'Keeper of the Frozen Glass' },
    gt_starstag: { name: 'The Starlit Stag', title: 'Antlers of the Runic Grotto' },
    ho_goldmaw: { name: 'Goldmaw', title: 'Wyrm of the Hoard' },
    in_locustqueen: { name: 'The Locust Queen', title: 'Mother of the Swarmspire' },
    jd_stonesage: { name: 'The Stone Sage', title: 'Hermit of the Karst' },
    lk_keyholder: { name: 'The Keyholder', title: 'Every Door Answers to Him' },
    mr_glassqueen: { name: 'The Looking-Glass Queen', title: 'Fairest of Them All' },
    mo_sphinx: { name: 'The Mosaic Sphinx', title: 'Riddle of the Terrace' },
    pd_kami: { name: 'The Harvest Kami', title: 'Lord of the Terraces' },
    pl_empress: { name: 'The Marble Empress', title: 'Mistress of the Residence' },
    pg_towtruck: { name: 'The Tow Truck', title: 'Nobody Parks Here' },
    pr_harbourthing: { name: 'The Harbour Thing', title: 'Below the Pilings' },
    qt_mouldmother: { name: 'The Mould Mother', title: 'Lace of the Old House' },
    rs_admiral: { name: 'The Admiral', title: 'Red Steel, Red Sky' },
    rg_rig: { name: 'The Rig', title: 'Ten Thousand Colours' },
    sh_crusher: { name: 'The Crusher', title: 'King of the Heap' },
    sb_seedmother: { name: 'The Seed Mother', title: 'Bed of a Thousand Eyes' },
    sv_mayor: { name: 'The Night Mayor', title: 'Keeper of the Curfew' },
    sf_refractor: { name: 'The Refractor', title: 'It Splits the Light' },
    ss_lastcarriage: { name: 'The Last Carriage', title: 'It Never Arrives' },
    sq_colossus: { name: 'The Sun Colossus', title: 'Carved and Never Finished' },
    tr_hourthief: { name: 'The Hour Thief', title: 'Owes You Three Seconds' },
    tm_warden: { name: 'The Pit Warden', title: 'Keeper of the Chains' },
    ug_oak: { name: 'The Bleeding Oak', title: 'Its Roots Drink Deep' },
    vw_screensaver: { name: 'The Screensaver', title: 'Still There?' },
    fs_baron: { name: 'The Skull Baron', title: 'Master of the Wooden Fortress' },
    ic_duke: { name: 'The Gelato Duke', title: 'Brain Freeze' },
  },
});
