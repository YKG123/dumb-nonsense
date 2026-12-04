'use strict';
// ============================================================ English text: the endgame (maps, the Rune Gate, the nine runes)
LW.addText({
  // the nine ancient runes (glyphs traced from "ancient runes/"). boon = what a rune shrine grants for 30 s.
  rune: {
    vey:  { name: 'Vey',  title: 'the Branching', boon: '+25% Movement Speed', lore: '' },
    duun: { name: 'Duun', title: 'the Twins',     boon: '+25% Cast Speed',     lore: '.' },
    skar: { name: 'Skar', title: 'the Gale',      boon: '+40% Projectile Speed, +10% Movement Speed', lore: '.' },
    mur:  { name: 'Mur',  title: 'the Ridge',     boon: '+25% increased Life', lore: '.' },
    coil: { name: 'Coil', title: 'the Spiral',    boon: '+120% increased Mana Regeneration', lore: '.' },
    tor:  { name: 'Tor',  title: 'the Crown',     boon: '+40% increased Damage', lore: '.' },
    esh:  { name: 'Esh',  title: 'the Serpent',   boon: '+30% to all Resistances', lore: '.' },
    vael: { name: 'Vael', title: 'the Tide',      boon: '+30 Life regenerated per second', lore: '.' },
    ixi:  { name: 'Ixi',  title: 'the Seer',      boon: '+60% Rarity of Items found', lore: '.' },
  },
  maps: {
    // generic names for bosses ruling a map (the campaign names stay in the campaign). Title: 'Echo of <their campaign zone>'.
    bossTitle: 'Echo of {zone}',
    boss: { burnwater: 'The Bloated Thing', lodgemother: 'Brood Matron', liquidator: 'The Irradiated Worker', thegrasp: 'Hands from the Dark',
      gravewarden: 'The Grave Keeper', seneschal: 'Blood Knight', morcant_shade: 'Vampire Lord', mannequeen: 'Queen of Mannequins',
      chiefeng: 'The Boiler Engineer', odile_thrall: 'The Blind Oracle', headmaid: 'Cat Maid Matriarch', sascha: 'Crypt Countess',
      foreman: 'The Letter Machine', netsu: 'Infernal Executive', ghastmother: 'Hive Mother', windwarden: 'Storm Jailer',
      baron_flutia: 'Poison Baron', inquisitor: 'Flame Inquisitor', icewyrm: 'Frost Wyrm', yselde: 'Cult Hierophant',
      colossus: 'Crystal Colossus', magmabrute: 'Magma Brute', ignarok: 'Molten Demon', amalgam: 'Flesh Amalgam',
      overseer: 'Machine Overseer', bloom: 'Psychic Eye', azgoroth: 'Dream King', morcant_ascendant: 'Ascended Vampire' },
    // name parts: "<terrain> <dressing>" (veils removed)
    terrain: { gloamwood: 'Gloamwood', graveyard: 'Graveyard', ramparts: 'Ramparts', halls: 'Halls', throne: 'Throne Room', frostpine: 'Pinewood', mirrorlake: 'Mirror Lake',
      monastery: 'Monastery', glacier: 'Glacier', freezer: 'Cold Store', summit: 'Summit', mine: 'Mine', fungal: 'Grotto', crystal: 'Hollows', drowned: 'Sunken Halls', cindermaw: 'Cinder Maw',
      hellgate: 'Hellgate', flesh: 'Flesh Pits', ironchoir: 'Foundry', garden: 'Garden', shattered: 'Isles', dreamthrone: 'Dream Court', eclipse: 'Eclipse',
      basin: 'Lakeshore', jongai: 'Campground', lodge: 'Lodge', regret: 'Fallow', reactor: 'Reactor', outerdark: 'Dark', mall: 'Mall', highway: 'Highway', reef: 'Reef',
      boiler: 'Engine Room', cabins: 'Cabins', casino: 'Casino', suburbs: 'Suburb', manor: 'Manor', crypt: 'Crypt', factory: 'Factory', netsu: 'Office', weeping: 'Willows',
      hive: 'Hive', skydungeon: 'Sky Prison', castle: 'Castle' },
    dress: { gloamwood: 'of Old Pines', graveyard: 'of Graves', ramparts: 'of Banners', halls: 'of Candles', throne: 'of Thrones', frostpine: 'of Frost', mirrorlake: 'of Reflections',
      monastery: 'of Prayer', glacier: 'of Ice', freezer: 'of Frostbite', summit: 'of the Altar', mine: 'of Timber', fungal: 'of Spores', crystal: 'of Shards', drowned: 'of the Deep', cindermaw: 'of Embers',
      hellgate: 'of Brimstone', flesh: 'of Meat', ironchoir: 'of Wires', garden: 'of Petals', shattered: 'of the Void', dreamthrone: 'of Dreams', eclipse: 'of the Black Sun',
      basin: 'of Stars', jongai: 'of Webs', lodge: 'of Blight', regret: 'of Regret', reactor: 'of Fallout', outerdark: 'of Eyes', mall: 'of Bargains', highway: 'of Wrecks',
      reef: 'of Coral', boiler: 'of Steam', cabins: 'of Guests', casino: 'of Chance', suburbs: 'of Porchlights', manor: 'of Maids', crypt: 'of Nine Lives', factory: 'of Letters',
      netsu: 'of Overtime', weeping: 'of Tears', hive: 'of Honeyblood', skydungeon: 'of Chains', castle: 'of Venom' },
    el: { fire: 'Fire', cold: 'Cold', light: 'Lightning', shadow: 'Shadow' },
    mod: {
      packs: '{v}% more Monster Packs', resCap: 'Players have {v}% to maximum Resistances',
      packSize: 'Monster Packs are {v}% larger', proj: 'Ranged Monsters fire an additional Projectile',
      mSpeed: 'Monsters have {v}% increased Movement Speed', flask: 'Players have {a}% reduced Flask Healing',
      mLife: 'Monsters have {v}% more Life', mRes: 'Monsters have +{v}% to all Resistances',
      mana: 'Players have {a}% reduced Mana Regeneration', taken: 'Players take {v}% more Damage',
      rares: '{v}% more Magic and Rare Monsters', mDmg: 'Monsters deal {v}% more Damage',
      mElem: 'Monsters deal {v}% more Damage, all of it {el}', pRes: 'Players have {v}% to all Resistances',
      hazard: '{el} erupts beneath you ({v}% of a hit per second)', explode: 'Monsters explode on death ({v}% of a hit)',
      bossLife: 'Map boss has {v}% more Life and drops another Map', pArea: 'Players have {a}% reduced Area of Effect',
    },
    tip: { head: 'Map  -  Tier {t}  (Level {l})', noMods: 'Uninscribed', modRune: 'rune of {rune}  (T1 {lo} .. T10 {hi})',
      quant: '+{v}% Item Quantity', rarity: '+{v}% Item Rarity', recipe: '{a} remixed with {b}', boss: 'Ruled by an echo of {name}',
      use: 'Open it at a Rune Gate' },
    craft: { done: 'Inscribed', kindled: 'Map upgraded', needNormal: 'Needs an uninscribed map', needMagic: 'Needs a magic map',
      needRare: 'Needs a rare map', needMods: 'Needs a map with modifiers', full: 'No room for another rune', maxTier: 'Already the highest tier', nothing: 'It has no effect' },
    sub: 'Tier {t}  -  {runes}',
    done: 'Map complete: {name}', attuned: 'Attuned: {runes}', shrine: 'Rune of {rune}: {what}',
    wake: 'Rune gates are now available.',
    gate: { useCur: 'Click: use on the selected map', pickFirst: 'Pick a map first', title: 'The Rune Gate', use: 'Use the Rune Gate', yours: 'Maps (satchel + stash)', none: 'No maps, try farming act 8 or crafting one with gold.',
      pick: 'Choose a map tablet to read its runes', open: 'Open the Gate', carveHint: 'Carve your highest cleared tier:', carve: 'Tier {t}: {c} gold',
      atlas: 'Atlas of Runes', best: 'Best tier {t}  -  {n} maps done', attHelp: 'Attunement {n}/{cap}: +{n}% Item Quantity on maps bearing this rune',
      shrineHelp: 'Shrines grant {what}', help: 'Gain permanent bonuses by slaying map bosses' },
  },
});
// the B-side acts' themes in the remix pool + the signature (map-only) areas (js/data/maps.js THEMES / SIGNATURES)
LW.addText({
  maps: { terrain: { basement: "Basement", hideout: "Back Alleys", restaurant: "Golden Lotus", brewery: "Brewhouse", laundromat: "Laundromat", washroom: "Washroom", cafeteria: "Cafeteria", hospital: "Hospital", airport: "Terminal", aquarium: "Aquarium", golf: "Fairway", xmas: "Christmas Village", festival: "Fairground", grandma: "Grandma's House", granary: "Farmyard", highland: "Highlands", scarland: "Scarland", london: "Old London", slums: "Slums", wolfden: "Gym", hockey: "Ice Rink", floatmarket: "Floating Market", poppies: "Poppy Field", grove: "Sacred Grove", vineyard: "Vineyard", ziggurat: "Ziggurat", penitentiary: "Penitentiary", runeprison: "Rune Prison", ossuary: "Ossuary", trench: "Trench", pavilion: "Pavilion", monument: "Monument", wintersiege: "Siegeworks", library: "Library", ballroom: "Ballroom", oratory: "Oratory", parkinggarage: "Parking Garage", gallery: "Gallery", esports: "Esports Arena", mahjong: "Mahjong Parlour", carpets: "Carpet Emporium" },
    dress: { basement: "of the Thralls", hideout: "of the Black Market", restaurant: "of Dumplings", brewery: "of Delirium", laundromat: "of Lost Socks", washroom: "of Wet Floors", cafeteria: "of Mystery Meat", hospital: "of Transfusions", airport: "of Departures", aquarium: "of Glass", golf: "of Bunkers", xmas: "of Twinkle Lights", festival: "of Paper Lanterns", grandma: "of Cookies", granary: "of Hay", highland: "of Heather", scarland: "of Claw Marks", london: "of Rain", slums: "of Sheet Metal", wolfden: "of Gains", hockey: "of the Penalty Box", floatmarket: "of Boats", poppies: "of Sleep", grove: "of Gold Leaves", vineyard: "of Wine", ziggurat: "of the Sun", penitentiary: "of Lifers", runeprison: "of Ancient Locks", ossuary: "of Skulls", trench: "of Mud", pavilion: "of Mosaics", monument: "of Vanity", wintersiege: "of Palisades", library: "of Unread Books", ballroom: "of Dances", oratory: "of Vows", parkinggarage: "of Lost Cars", gallery: "of Modern Art", esports: "of the Grand Finals", mahjong: "of Yakuman", carpets: "of Fine Rugs" },
    signature: { parkinggarage: 'The Parking Garage', gallery: 'The Gallery', esports: 'The Esports Arena', mahjong: 'The Mahjong Parlour', carpets: 'The Carpet Emporium',
      belltower: 'The Belltower', brickworks: 'The Brickworks', bubbles: 'The Bubble Basin', burialbog: 'The Burial Bog', sunquarry: 'The Sun Quarry',
      downpour: 'The Downpour Temple', greenhouse: 'Permafrost Plantation', icecream: 'Palace Dulait', lockcity: 'The City of Locks', pier: 'The Pier',
      seedbed: 'The Seedbed', shadowvillage: 'The Shadow Village', shardfield: 'The Shardworks', torment: 'The Torment Pits', fortress: 'The Wooden Fortress',
      amberfall: 'The Amberfall Bluffs', brassworks: 'The Brassworks', confectionery: 'The Confectionery', celestial: 'The Celestial Temple', circuit: 'The Circuit Board',
      glacier: 'The Glacier', undergrowth: 'The Grim Undergrowth', grotto: 'The Runic Grotto', hoard: "The Dragon's Hoard", jade: 'The Jade Cliffs',
      bloomvine: 'The Bloomvine Tangle', mosaic: 'The Mosaic Terraces', palace: 'The Marble Palace', scrapheap: 'The Rust Heap', bamboo: 'The Bamboo Forest',
      concourse: 'The Grand Concourse', subspace: 'Subspace', timerift: 'The Time Rift', mirrors: 'The Palace of Mirrors',
      rgb: 'RGB', vaporwave: 'Vaporwave', canopy: 'The Sunset Canopy', paddy: 'The Rice Paddies', fogspire: 'The Fogspires', redsteel: 'The Redsteel Fleet',
      feral: 'The Feral Tower', geosphere: 'The Geosphere', infestation: 'The Swarmspire', quarantine: 'Quarantine', cascades: 'The Cascades' } },
});

// map-only signature areas: their monsters and the Mahjong Parlour's yakuman (js/data/bosses_signature.js)
LW.addText({
  enemy: { mj_tile: { name: 'Living Tile' }, mj_dice: { name: 'Loaded Die' }, mj_stick: { name: 'Riichi Stick' },
    ic_scooper: { name: 'Soda Jerk' }, ic_cone: { name: 'Runaway Cone' }, ic_sundae: { name: 'Sundae Lobber' }, ic_popsicle: { name: 'Sour Popsicle' },
    fs_skull: { name: 'Winged Skull' }, fs_skullcaller: { name: 'Skull Caller' }, fs_bigskull_grin: { name: 'Grinning Skull' }, fs_bigskull_scream: { name: 'Screaming Skull' },
    fs_bigskull_wink: { name: 'Winking Skull' }, fs_bigskull_angry: { name: 'Furious Skull' }, fs_bigskull_sad: { name: 'Weeping Skull' } },
  boss: {
    yk_daisangen: { name: 'Daisangen', title: 'Yakuman of the Three Dragons', p2: 'HATSU. THE GREEN DRAGON WAKES.', p3: 'HAKU. NOW ALL THREE.' },
    yk_suushii: { name: 'Suushii', title: 'Yakuman of the Four Winds', p2: 'EAST. SOUTH. WEST. NORTH. ALL AT ONCE.', p3: 'THE EYE OF THE STORM IS WHERE YOU DIE.' },
    yk_kokushi: { name: 'Kokushi Musou', title: 'Yakuman of the Thirteen Orphans', p2: 'THIRTEEN ORPHANS. NO FAMILY. NO MERCY.', p3: 'THIRTEEN-SIDED WAIT. YOU CANNOT DODGE THEM ALL.' } },
});

