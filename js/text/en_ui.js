'use strict';
// ============================================================ English text: interface, tutorials, monster affixes, rare monster names
LW.addText({
  ui: {
    title: { start: 'New Journey', cont: 'Continue', chars: 'Characters', options: 'Options', prompt: 'Press Enter or click', warnNew: 'This will overwrite your saved journey' },
    chars: { title: 'Lanterns', empty: 'Slot {n}  -  unlit', new: 'New', newHc: 'New Hardcore', row: '{n}.  {name}  -  Level {lvl}', defName: '{wren}', name: 'Name your witch, then press Enter', nameHc: 'Name your HARDCORE witch, then press Enter', begin: 'Begin', hc: 'HARDCORE', fallen: 'Fell in {zone}. Her lantern stays dark.', deaths: 'Deaths: {n}', play: 'Play', del: 'Delete', sure: 'Really delete?',
      export: 'Export Saves', import: 'Import Saves', impSure: 'Pick file...', impWarn: 'Importing replaces ALL characters and stashes here',
      impBad: 'That is not a Lantern Witch save file', impFail: 'Import failed (storage full?) - nothing changed', impOk: 'Saves imported', expFail: 'Export failed' },
    hud: { souls: 'Souls {n}', static: 'Static {n}', pain: 'Pain {n}', freeCast: 'Free cast', ail: { burn: 'Burn', chill: 'Chill', freeze: 'FROZEN', shock: 'Shock' }, overlay: 'Tab - hide map', autoFireHint: 'Right click: toggle auto-fire', autoHint: 'Hold the key to repeat. Right click: auto-cast', lvl: 'Lv {n}', treePts: '{n} passive point(s) - press P', flask: 'Flask', auto: 'Auto', souls: 'Kills', boss: '{name}', zone: '{name}  -  Level {n}' },
    inv: { armHint: 'Click to arm, then click an item', bar: 'Spell bar', dps: 'Damage / sec: {v}', dpsLbl: 'Damage / sec vs one target (before enemy resists)', dpsNote: 'One target, before resists. Lasting spells: while one is up.', shiftCmp: 'Shift: compare', search: 'Search ( / )', vs: 'Instead of {name}:', same: 'No stat change', title: 'Satchel', equip: 'Equip', unequip: 'Remove', sell: 'Sell', drop: 'Drop', compare: 'Equipped', empty: 'Empty', gold: 'Gold', sheet: '{hero} Ashvale',
      reagents: 'Reagents', armed: 'Armed: {name} - click an item', disarm: 'Right click to put away', ilvl: 'Item level {n}', req: 'Drops from level {n}', sellAll: 'Sell all {rar}', sort: 'Sort', worth: 'Worth {n} gold' },
    sheet: { life: 'Life', mana: 'Mana', ward: 'Ward', armour: 'Armour', dr: 'Physical reduction', res: 'Resistances', resPen: 'Resist penalty', dps: 'Primary damage / sec', crit: 'Critical', cast: 'Casts / sec', move: 'Move speed', regen: 'Regen / sec' },
    skills: { needPrimary: 'Slot 1 takes a primary spell', needCd: 'That slot takes a mana spell', bar: 'Spell bar', help: 'Click a spell, then a slot. Right click a spell or slot to toggle auto-cast. Click the key under a slot to rebind it (any key or mouse button).', press: 'Press a key or mouse button for that slot (Esc cancels)', reserved: '{key} is already used by the game', resetKeys: 'Default keys', title: 'Grimoire', slot: 'Slot {key}', locked: 'Unlocks at level {n}', assign: 'Click a skill, then a slot', auto: 'Auto-cast', autoOn: 'Auto-cast ON', autoOff: 'Auto-cast off', dmg: 'Damage {a}-{b}', cd: 'Cooldown {n}s', mana: 'Mana {n}', primary: 'Primary - no cooldown' },
    tree: { search: 'Search  ( / )', found: '{n} found', pan: 'Drag or WASD: pan   Wheel: zoom', title: 'Constellations', pts: 'Points: {n}', alloc: 'Click to kindle', taken: 'Kindled', far: 'Not connected', respec: 'Rekindle all ({n}g)', undo: 'Undo', confirm: 'Click again to confirm',
      refund: 'Refund (R)', refundOn: 'Refunding', refundHint: '{g}g per point', refundCost: 'Refund {n} point(s) for {g}g:', refundMore: '+{n} more', refundClick: 'Click to refund', refundPoor: 'Not enough gold' },
    vendor: { sellRar: 'Sell {rar}', help: 'Right click: buy from {bram}, or sell from your satchel.', title: "Old {bram}'s Wares", buy: 'Buy', sell: 'Sell', stock: 'Stock', yours: 'Your satchel', poor: 'Not enough gold', restock: 'New stock arrives when you return from the wilds', worn: 'Equipped', buyback: 'Buy back (recently sold, click to rebuy)' },
    map: { title: 'Waypoints', act: 'Act {n}', endgame: 'Endgame', travel: 'Travel', locked: 'Undiscovered', here: 'You are here', camp: 'Camp' },
    dlg: { next: 'Click or any key', skip: 'Esc: skip' },
    pause: { title: 'Paused', resume: 'Resume', options: 'Options', save: 'Save & quit to title', controls: 'Controls' },
    opt: { title: 'Options', autoFire: 'Auto-fire primary skill', skipDlg: 'Skip all dialogue', autoLoot: 'Auto pick up items', lootMin: 'Pick up: {rar} and better', autoFlask: 'Auto-drink flask when hurt', shake: 'Screen shake', sound: 'Sound', pixelFont: 'Text style', fontPixel: 'Pixel', fontClear: 'Clear', on: 'On', off: 'Off', comfort: 'Comfort settings are on by default. Your wrists will thank you.' },
    dead: { title: 'The lantern gutters', sub: 'But a lanternwitch always has one more match', again: 'Press Enter to rekindle', hcTitle: 'The lantern goes out', hcSub: 'Hardcore: there is no match left. This journey is over.', hcAgain: 'Press Enter to return to the title' },
    end: { title: 'Dawn over Ashvale', town: 'Go to {name}', townHint: 'The Rune Gate waits in {name} - find it under Endgame on the waypoints (M).' },
    keys: { move: 'WASD - Move', aim: 'Mouse - Aim (spells on mouse buttons fire at the cursor)', skills: 'Spells: LMB RMB Space MMB E Q by default - rebind in the Grimoire (K)', flask: 'V - Flask', interact: 'F - Interact / pick up', menus: 'Tab Map overlay   I Satchel   K Grimoire   P Constellations   M Map' },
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
    base: 'Base: {b}', sum: 'Child: {n} affixes ({a} from A, {b} from B{w})', sumWild: ', 1 wild', hoverKid: 'Hover the child for its full stats',
    mutLine: 'Mutated +1 tier: {s}', wildLine: 'Wild affix: {s}',
    tag: { mutated: '+1 tier' },
    help: 'Pick two magic or rare items of the same slot. The Loom burns both into one rare child built from their affixes. A gold percentage marks an affix both parents carry: one of the two rolls carries over, and it is a coin flip which - the worse roll (marked !) can win. After the graft each parent shows what it kept and what it lost.',
    why: { pick: 'Pick two items', same: 'Pick two different items', map: 'Maps cannot be grafted', unique: 'Uniques refuse the graft', normal: 'Normal items have nothing to give', slot: 'Both parents must fit the same slot' } },
});
// run recorder + DPS lab (js/run.js, js/dpslab.js, js/ui/lab.js)
LW.addText({ ui: {
  pause: { runlog: 'Run log' },
  inv: { lab: 'DPS lab' },
  run: { title: 'Run log', on: 'Recording this run', off: 'Recording paused', none: 'No run log for this character', since: 'Since {d}  (from level {lvl})',
    time: 'Play time {t}   (wall clock {w})', counts: '{a} areas  {b} builds  bosses {k}/{n}  deaths {x}  log {kb} KB', recent: 'Recent areas', deaths: '{n} deaths',
    stop: 'Pause log', resume: 'Resume log', new: 'New recording', sure: 'Sure? Wipes log', dump: 'Dump run', dumped: 'Saved {f} to your downloads. Open it in tools/run_report.html',
    auto: 'Record new characters: {v}', full: 'Run log is full (browser storage) - dump it and start a new recording' },
  lab: { title: 'DPS lab', targets: 'Targets', res: 'Enemy res', moving: 'Moving', utility: 'Buffs/heal', floor: 'Life floor', primOnly: 'Primary only',
    col: { rot: 'Spam (+ keep up)', max: 'Max', sus: 'Sustained', full: 'From full pool', pools: 'Pools max/avg', net: 'Net/s', leech: 'Leech/s' },
    never: 'Never runs dry', burst: '{s}s, {d} dmg', mana: 'mana', life: 'life',
    legend: 'Dps from full  - - max  .. sustained  line: {res} %  bars: pools',
    ehp: 'Effective hp  (life {life}, ward {ward}) vs a {hit} hit  -  (hits to die)', el: { phys: 'Phys', fire: 'Fire', cold: 'Cold', light: 'Light', shadow: 'Shadow' },
    note: 'Simulated cast loop vs dummies (mana/life, leech caps, pools, echoes). No travel or dodging.' } } });
