'use strict';
// ============================================================ English text: interface, tutorials, monster affixes, rare monster names
LW.addText({
  ui: {
    title: { start: 'New Journey', cont: 'Continue', chars: 'Characters', options: 'Options', prompt: 'Press Enter or click', warnNew: 'This will overwrite your saved journey' },
    chars: { title: 'Lanterns', empty: 'Slot {n}  -  unlit', new: 'New', newHc: 'New Hardcore', row: '{n}.  Wren  -  Level {lvl}', hc: 'HARDCORE', fallen: 'Fell in {zone}. Her lantern stays dark.', deaths: 'Deaths: {n}', play: 'Play', del: 'Delete', sure: 'Really delete?' },
    hud: { cycle: 'Deeper Night {n}', autoFireHint: 'Right click: toggle auto-fire', autoHint: 'Hold the key to repeat. Right click: auto-cast', lvl: 'Lv {n}', treePts: '{n} passive point(s) - press P', flask: 'Flask', auto: 'Auto', souls: 'Kills', boss: '{name}', zone: '{name}  -  Level {n}' },
    inv: { armHint: 'Click to arm, then click an item', help: 'Click an item to pick it up, then click a slot or bag cell to put it there (or drag it). Right click: equip / remove. Hold Shift to compare, Alt for affix tiers.', shiftCmp: 'Shift: compare', search: 'Search ( / )', vs: 'Instead of {name}:', same: 'No stat change', title: 'Satchel', equip: 'Equip', unequip: 'Remove', sell: 'Sell', drop: 'Drop', compare: 'Equipped', empty: 'Empty', gold: 'Gold', sheet: 'Wren Ashvale',
      reagents: 'Reagents', armed: 'Armed: {name} - click an item', disarm: 'Right click to put away', ilvl: 'Item level {n}', req: 'Drops from level {n}', sellAll: 'Sell all {rar}', sort: 'Sort', worth: 'Worth {n} gold' },
    sheet: { life: 'Life', mana: 'Mana', ward: 'Ward', armour: 'Armour', dr: 'Physical reduction', res: 'Resistances', dps: 'Primary damage / sec', crit: 'Critical', cast: 'Casts / sec', move: 'Move speed', regen: 'Regen / sec' },
    skills: { needPrimary: 'Slot 1 takes a primary spell', needCd: 'That slot takes a mana spell', bar: 'Spell bar', help: 'Click a spell, then a slot. Right click a spell or slot to toggle auto-cast. Click the key under a slot to rebind it (any key or mouse button).', press: 'Press a key or mouse button for that slot (Esc cancels)', reserved: '{key} is already used by the game', resetKeys: 'Default keys', title: 'Grimoire', slot: 'Slot {key}', locked: 'Unlocks at level {n}', assign: 'Click a skill, then a slot', auto: 'Auto-cast', autoOn: 'Auto-cast ON', autoOff: 'Auto-cast off', dmg: 'Damage {a}-{b}', cd: 'Cooldown {n}s', mana: 'Mana {n}', primary: 'Primary - no cooldown' },
    tree: { search: 'Search  ( / )', found: '{n} found', pan: 'WASD / middle mouse: pan', title: 'Constellations', pts: 'Points: {n}', alloc: 'Click to kindle', taken: 'Kindled', far: 'Not connected', respec: 'Rekindle all ({n}g)', undo: 'Undo', confirm: 'Click again to confirm' },
    vendor: { sellRar: 'Sell {rar}', help: 'Right click: buy from Bram, or sell from your satchel.', title: "Old Bram's Wares", buy: 'Buy', sell: 'Sell', stock: 'Stock', yours: 'Your satchel', poor: 'Not enough gold', restock: 'New stock arrives when you return from the wilds', worn: 'Equipped', buyback: 'Buy back (recently sold, click to rebuy)' },
    map: { title: 'Waypoints', act: 'Act {n}', travel: 'Travel', locked: 'Undiscovered', here: 'You are here', camp: 'Camp' },
    dlg: { next: 'Click or any key', skip: 'Esc: skip' },
    pause: { title: 'Paused', resume: 'Resume', options: 'Options', save: 'Save & quit to title', controls: 'Controls' },
    opt: { title: 'Options', autoFire: 'Auto-fire primary skill', autoLoot: 'Auto pick up items', lootMin: 'Pick up: {rar} and better', autoFlask: 'Auto-drink flask when hurt', shake: 'Screen shake', sound: 'Sound', pixelFont: 'Text style', fontPixel: 'Pixel', fontClear: 'Clear', on: 'On', off: 'Off', comfort: 'Comfort settings are on by default. Your wrists will thank you.' },
    dead: { title: 'The lantern gutters', sub: 'But a lanternwitch always has one more match', again: 'Press Enter to rekindle', hcTitle: 'The lantern goes out', hcSub: 'Hardcore: there is no match left. This journey is over.', hcAgain: 'Press Enter to return to the title' },
    end: { title: 'Dawn over Ashvale', again: 'Descend again: Deeper Night {n}', stay: 'Rest at camp', hint: 'Deeper Night replays the campaign from your level up to 60. Either way, Rune Gates now wake in every camp.' },
    keys: { move: 'WASD - Move', aim: 'Mouse - Aim (spells on mouse buttons fire at the cursor)', skills: 'Spells: LMB RMB Space MMB E Q by default - rebind in the Grimoire (K)', flask: 'V - Flask', interact: 'F - Interact / pick up', menus: 'I Satchel   K Grimoire   P Constellations   M Map' },
    yes: 'Yes', no: 'No', back: 'Back', close: 'Close',
  },
  // added by the hookup pass
  craft: { unique: 'Uniques cannot be reworked', needNormal: 'Needs a normal item', needMagic: 'Needs a magic item', needMagicRare: 'Needs a magic or rare item', needRare: 'Needs a rare item',
    full: 'No room for another affix', needAffix: 'Needs an item with affixes', needLower: 'Item level is already yours', done: 'The reagent takes hold', kindled: 'Item level raised, affixes upgraded', kindledLvl: 'Item level raised (affixes already at their tier)' },
  tip: {
    autofire: 'Your primary spell fires on its own at the nearest foe. Hold the mouse button to aim it yourself.',
    hold: 'Hold a skill key to keep casting it. Right click a skill slot to make it cast itself.',
    loot: 'Walk over loot to pick it up. Coloured names are better: blue, then gold, then orange.',
    tree: 'You gained a point. Press P to kindle a star in your constellations.',
    craft: 'Reagents rework your gear. Open the satchel, click a reagent, then click an item.',
    flask: 'Your flask drinks itself when you are badly hurt. It refills as you slay.',
    map: 'Press M to walk the road back to camp, or onward.',
  },
  mod: { swift: 'Swift', hulking: 'Hulking', savage: 'Savage', warded: 'Warded', volatile: 'Volatile', brood: 'Brood-mother', stormcall: 'Stormcalling', frostbound: 'Frostbound', blighted: 'Blighted', cinder: 'Cinder-trailed', warchief: 'Warchief', undying: 'Undying', leeching: 'Leeching', stalker: 'Stalking' },
  // rare monsters are named  "<a> <b>"  e.g. "Grim Mawcaller"
  mobName: {
    a: ['Grim', 'Black', 'Hollow', 'Rot', 'Dread', 'Pale', 'Gore', 'Night', 'Ash', 'Bleak', 'Fell', 'Thorn', 'Wretch', 'Blight', 'Dusk', 'Cinder', 'Rime', 'Gloom', 'Bile', 'Ruin'],
    b: ['maw', 'fang', 'caller', 'gnaw', 'shroud', 'claw', 'weeper', 'howl', 'spite', 'hunger', 'whisper', 'render', 'bane', 'heart', 'eye', 'grin', 'rattle', 'stalker', 'brand', 'wight'],
  },
});
LW.addText({
  stash: { use: 'Open the stash', title: 'Stash', tab: 'Tab {n}', mapTab: 'Maps', count: '{n} / {m}', full: 'The stash is full', storeMaps: 'Store all maps',
    help: 'Right click: move between satchel and stash (maps always go to the Maps tab). Click to pick up, click again to place or swap. Every character shares this stash. The Rune Gate can open maps straight from it.' },
  loom: { use: 'Use the Grafting Loom', title: 'The Grafting Loom', parents: 'Parents', pool: 'The child may inherit', go: 'Graft',
    cost: 'Cost (both parents are consumed)', poor: 'You cannot pay the Loom', done: 'A new rare is grafted', mutated: 'It mutated! One affix grew a tier', wild: 'A wild affix took root',
    odds: 'At least {n} affixes carry over. {m}% mutation (+1 tier), {w}% wild affix.',
    help: 'Pick two magic or rare items of the same slot. The Loom burns both into one rare child built from their affixes. A gold percentage marks an affix both parents carry.',
    why: { pick: 'Pick two items', same: 'Pick two different items', map: 'Maps cannot be grafted', unique: 'Uniques refuse the graft', normal: 'Normal items have nothing to give', slot: 'Both parents must fit the same slot' } },
});
