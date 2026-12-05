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
    // campaign map rulers, batch 1 (js/data/foes_maps6.js)
    nr_luggage: { name: 'The Lost Luggage', title: 'Unclaimed Since 2009' },
    nr_whaleshark: { name: 'The Gentle Giant', title: 'Please Do Not Tap the Glass' },
    nr_minuet: { name: 'Madame Minuet', title: 'She Leads' },
    nr_landlord: { name: 'The Landlord', title: 'Rent Was Due Yesterday' },
    nr_pike: { name: 'The Old Pike', title: 'Biggest Fish in the Lake' },
    nr_bessie: { name: 'Old Bessie', title: 'The Boiler That Will Not Quit' },
    nr_cask: { name: 'The Master Cask', title: 'Aged Three Hundred Years' },
    nr_nightmanager: { name: 'The Night Manager', title: 'Please Do Not Disturb' },
    nr_casserole: { name: "Today's Special", title: 'Do Not Ask What Is In It' },
    nr_house: { name: 'The House', title: 'Always Wins' },
    nr_toadprince: { name: 'The Toad Prince', title: 'Still Waiting for a Kiss' },
    nr_crucible: { name: 'The Crucible', title: 'It Pours Itself Out' },
    nr_catpharaoh: { name: 'The Cat Pharaoh', title: 'Nine Times Embalmed' },
    nr_glowqueen: { name: 'The Glow-Worm Queen', title: 'Light of the Deep' },
    nr_understudy: { name: 'The Understudy', title: "Azgoroth's Body Double" },
    nr_bilgeking: { name: 'The Bilge King', title: 'Crowned in Barnacles' },
    nr_penumbra: { name: 'The Penumbra', title: 'Half of the Light' },
    nr_inspector: { name: 'The Quality Inspector', title: 'REJECTED' },
    nr_finale: { name: 'The Grand Finale', title: 'Stand Well Back' },
    nr_heart: { name: 'The Heart', title: 'Still Beating' },
    // campaign map rulers, batch 2 (js/data/foes_maps7.js)
    nr_ferrygran: { name: 'The Ferry Grandmother', title: 'Rows Against the Current' },
    nr_walkin: { name: 'The Walk-In', title: 'The Door Closes Behind You' },
    nr_whitestag: { name: 'The White Stag', title: 'Antlers of Ice' },
    nr_puffball: { name: 'The Puffball', title: 'Do Not Breathe In' },
    nr_venusqueen: { name: 'The Venus Queen', title: 'Feed Me' },
    nr_lanterneater: { name: 'The Lantern-Eater', title: 'It Ate the Last Light' },
    nr_clubpro: { name: 'The Club Pro', title: 'Fore!' },
    nr_reeve: { name: 'The Scarecrow Reeve', title: 'Keeper of the Tithe' },
    nr_nana: { name: 'Nana', title: 'Have You Eaten?' },
    nr_sexton: { name: 'The Sexton', title: 'Your Plot Is Ready' },
    nr_elderbirch: { name: 'The Elder Birch', title: 'Peeling Back' },
    nr_choirmaster: { name: 'The Choirmaster', title: 'Hymns in Red' },
    nr_anvil: { name: 'The Anvil', title: 'Struck Ten Thousand Times' },
    nr_fence: { name: 'The Fence', title: 'No Questions Asked' },
    nr_lochbeast: { name: 'The Loch Beast', title: 'Seen Once in 1934' },
    nr_jackknife: { name: 'The Jackknife', title: 'Eighteen Wheels' },
    nr_swarmwithin: { name: 'The Swarm Within', title: 'Hollow All the Way Down' },
    nr_enforcer: { name: 'The Enforcer', title: 'Five Minutes for Fighting' },
    nr_anaesthetist: { name: 'The Anaesthetist', title: 'Count Back From Ten' },
    nr_mainframe: { name: 'The Mainframe', title: 'Uptime 99.9%' },
    // campaign map rulers, batch 3 (js/data/foes_maps8.js)
    nr_counsellor: { name: 'The Camp Counsellor', title: 'Lights Out at Nine' },
    nr_spincycle: { name: 'The Spin Cycle', title: 'Delicates Only' },
    nr_latefee: { name: 'The Late Fee', title: 'Overdue Since 1887' },
    nr_taxidermist: { name: 'The Taxidermist', title: 'He Mounts Everything' },
    nr_guardswolf: { name: 'The Guardswolf', title: 'Never Smiles' },
    nr_mascot: { name: 'The Mascot', title: 'Free Hugs' },
    nr_ladyhouse: { name: 'The Lady of the House', title: 'Ring for Service' },
    nr_bigdrill: { name: 'The Big Drill', title: 'Deeper, Always Deeper' },
    nr_skater: { name: 'The Skater', title: 'Perfect Ten' },
    nr_bellabbot: { name: 'The Bell Abbot', title: 'Carries the Great Bell' },
    nr_plinth: { name: 'The Plinth', title: 'Unveiled at Dusk' },
    nr_middlemanager: { name: 'The Middle Manager', title: 'Per My Last Email' },
    nr_jiltedbride: { name: 'The Jilted Bride', title: 'Still at the Altar' },
    nr_ossuarysaint: { name: 'The Ossuary Saint', title: 'Built From the Faithful' },
    nr_lure: { name: 'The Lure', title: 'Follow the Light' },
    nr_planner: { name: 'The Wedding Planner', title: 'Everything Must Be Perfect' },
    nr_headcount: { name: 'The Head Count', title: 'Lights Out, Inmates' },
    nr_poppyqueen: { name: 'The Poppy Queen', title: 'Sleep Now' },
    nr_trebuchet: { name: 'The Trebuchet', title: 'Range Finding' },
    nr_meltdown: { name: 'The Meltdown', title: 'Do Not Look Directly' },
    // campaign map rulers, batch 4 (js/data/foes_maps9.js)
    nr_giantclam: { name: 'The Giant Clam', title: 'Keeper of the Pearl' },
    nr_combine: { name: 'The Combine', title: 'Harvests Anything' },
    nr_headchef: { name: 'The Head Chef', title: 'Four Arms, Four Cleavers' },
    nr_engraver: { name: 'The Sigil Engraver', title: 'Writes Your Sentence' },
    nr_hyenaqueen: { name: 'The Hyena Matriarch', title: 'She Laughs Last' },
    nr_brokenmirror: { name: 'The Broken Mirror', title: 'Seven Years' },
    nr_weathervane: { name: 'The Weathervane', title: 'Points Where It Hurts' },
    nr_ragbone: { name: 'The Rag-and-Bone Man', title: 'Any Old Iron' },
    nr_hoa: { name: 'The HOA President', title: 'Your Lawn Is Too Long' },
    nr_lastpilgrim: { name: 'The Last Pilgrim', title: 'Kept Climbing' },
    nr_emptycrown: { name: 'The Empty Crown', title: 'Nobody Wears It Now' },
    nr_landship: { name: 'The Landship', title: 'Mark I' },
    nr_winepress: { name: 'The Wine Press', title: 'Crushes Everything' },
    nr_handdryer: { name: 'The Hand Dryer', title: 'Thirty Seconds' },
    nr_mourner: { name: 'The Mourner', title: 'She Never Stops' },
    nr_irongeneral: { name: 'The Iron General', title: 'Holds the Wall' },
    nr_trainer: { name: 'The Personal Trainer', title: 'One More Rep' },
    nr_krampus: { name: 'Krampus', title: 'The Naughty List' },
    nr_sundisk: { name: 'The Sun Disk', title: 'Noon Forever' },
    nr_lostletter: { name: 'The Lost Letter', title: 'Return to Sender' },
    // campaign map rulers, batch 5 (js/data/foes_maps10.js)
    nr_skyadmiral: { name: 'The Sky Admiral', title: 'Rules the Clouds' },
    nr_linotype: { name: 'The Linotype', title: 'Sets Hot Metal' },
    nr_countess: { name: 'The Countess', title: 'May I Have This Dance' },
    nr_thurifer: { name: 'The Thurifer', title: 'Swings the Censer' },
    nr_drainking: { name: 'The Drain King', title: 'Crowned in What You Flushed' },
    nr_headgardener: { name: 'The Head Gardener', title: 'Keep Off the Grass' },
    nr_stormeye: { name: 'The Eye of the Storm', title: 'Perfectly Calm' },
    nr_squiggle: { name: 'The Red Squiggle', title: 'Did You Mean' },
    nr_lobster: { name: 'The Lobster Tourist', title: 'Should Have Worn Sunscreen' },
    nr_towtruck: { name: 'The Tow Truck', title: 'Your Ticket Expired' },
    nr_astronomer: { name: 'The Astronomer Royal', title: 'Joins the Dots' },
    nr_potofgold: { name: 'The Pot of Gold', title: 'At the End of It' },
    nr_recordbreaker: { name: 'The Record Breaker', title: 'Mach One' },
    nr_plaguedoctor: { name: 'The Plague Doctor', title: 'Bad Air' },
    nr_gantry: { name: 'The Gantry Crane', title: 'Forty Tonnes' },
    nr_umbrella: { name: 'The Last Umbrella', title: 'Everyone Else Got Wet' },
  },
});
