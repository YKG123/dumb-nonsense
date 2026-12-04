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
  },
});
