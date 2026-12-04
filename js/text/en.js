'use strict';
// ============================================================ English text: core strings (stats, messages).
// ALL player-visible writing lives in js/text/*.js. Files are plain JS objects (JSON-like) merged with LW.addText().
// To translate: copy the js/text folder, translate the string values, keep the keys. {v} {a} {n} etc. are placeholders.
// The pixel font is upper-case only; write in normal case, it is upper-cased when drawn.
LW.addText({
  game: { title: 'Lanternwitch', subtitle: 'The VAMPIRE LORD RISES' },
  // stat lines. {v} = signed value (+12 / -5), {a} = absolute value
  stat: {
    life: '{v} to Maximum Life', mana: '{v} to Maximum Mana', ward: '{v} to Ward', armour: '{v} to Armour',
    incLife: '{v}% increased Maximum Life', incMana: '{v}% increased Maximum Mana', incWard: '{v}% increased Ward', incArmour: '{v}% increased Armour',
    lifeRegen: '{v} Life regenerated per second', lifeRegenPct: '{v}% of Life regenerated per second', manaRegen: '{v} Mana regenerated per second', incManaRegen: '{v}% increased Mana Regeneration',
    resFire: '{v}% Fire Resistance', resCold: '{v}% Cold Resistance', resLight: '{v}% Lightning Resistance', resShadow: '{v}% Shadow Resistance', resAll: '{v}% to all Resistances', resCap: '{v}% to maximum Resistances',
    moveSpeed: '{v}% Movement Speed', castSpeed: '{v}% Cast Speed', cdr: '{v}% reduced Mana Cost', critChance: '{v}% Critical Chance', critMulti: '{v}% Critical Damage',
    incDamage: '{v}% increased Damage', incFire: '{v}% increased Fire Damage', incCold: '{v}% increased Cold Damage', incLight: '{v}% increased Lightning Damage', incShadow: '{v}% increased Shadow Damage',
    incProj: '{v}% increased Projectile Damage', incArea: '{v}% increased Area Damage', incDot: '{v}% increased Damage over Time', incMinion: '{v}% increased Minion Damage', incPrimary: '{v}% increased Primary Skill Damage', incSecondary: '{v}% increased Mana Skill Damage',
    flatFire: 'Adds {a} Damage to Fire Spells', flatCold: 'Adds {a} Damage to Cold Spells', flatLight: 'Adds {a} Damage to Lightning Spells', flatShadow: 'Adds {a} Damage to Shadow Spells', flatAll: 'Adds {a} Damage to Spells',
    area: '{v}% Area of Effect', projCount: '{v} Projectiles', pierce: 'Projectiles Pierce {a} additional targets', chain: 'Projectiles Chain {v} times', projSpeed: '{v}% Projectile Speed', duration: '{v}% Skill Effect Duration',
    leech: '{v}% of Damage leeched as Life', lifeOnKill: '{v} Life gained on Kill', manaOnKill: '{v} Mana gained on Kill',
    goldFind: '{v}% Gold found', itemFind: '{v}% Rarity of Items found', xpGain: '{v}% Experience gained', thorns: 'Reflects {a} Damage to attackers', incHealing: '{v}% increased Healing received', lessCost: '{v}% reduced Mana Cost',
    skillLevel: '{v} to Level of all Skills', skillLevelFire: '{v} to Level of Fire Skills', skillLevelCold: '{v} to Level of Cold Skills', skillLevelLight: '{v} to Level of Lightning Skills', skillLevelShadow: '{v} to Level of Shadow Skills',
    igniteChance: '{v}% chance to Burn', chillEffect: '{v}% increased Chill Effect', freezeChance: '{v}% chance to Freeze', shockChance: '{v}% chance to Shock', shockEffect: '{v}% increased Shock Effect',
    avoidBurn: '{v}% chance to avoid Burning', chillSelf: '{v}% reduced Effect of Chill on you', avoidFreeze: '{v}% chance to avoid being Frozen', avoidShock: '{v}% chance to avoid being Shocked', ailDurSelf: '{v}% reduced Duration of Elemental Ailments on you',
    minionCount: '{v} to maximum Minions of each kind', minionLife: '{v}% increased Minion Life', curseEffect: '{v}% increased Effect of your Curses', castMove: '{v}% reduced Movement Speed penalty while Casting or Channelling', curseLimit: '{v} additional Curse on each enemy', cloneCount: '{v} maximum Shadow Clones', flaskCharges: '{v} Flask Charges', flaskHeal: '{v}% increased Flask Healing',
    moreDamage: '{v}% more Damage', moreLife: '{v}% more Maximum Life', moreMana: '{v}% more Maximum Mana', moreWard: '{v}% more Ward', moreArmour: '{v}% more Armour', moreCast: '{v}% more Cast Speed',
    moreDuration: '{v}% more Skill Effect Duration', moreBurn: '{v}% more Burning Damage',
    moreFire: '{v}% more Fire Damage', moreCold: '{v}% more Cold Damage', moreLight: '{v}% more Lightning Damage', moreShadow: '{v}% more Shadow Damage', moreMinion: '{v}% more Minion Damage', moreSelf: '{v}% more Damage with your own Spells', moreTaken: '{v}% more Damage taken',
    ks_bloodMagic: 'Skills cost Life instead of Mana', ks_manaShield: '30% of Damage is taken from Mana before Life', ks_pyre: 'Burning enemies explode when slain', ks_shatter: 'Chilled enemies shatter when slain',
    ks_noCrit: 'You cannot deal Critical Hits', ks_stillness: '30% more Damage while standing still, 10% less while moving', ks_lastLight: '40% more Damage while below 35% Life', ks_echo: 'Non-Movement Mana Skills repeat 1 additional time (stacks). 50% more Mana cost for Non-Movement Mana Skills',
    // v2 tree mechanics (js/treefx.js)
    ks_wildfire: 'When a Burning enemy dies, its Burn leaps to 2 nearby enemies', ks_cinderTrail: 'You leave a trail of burning embers while moving',
    ks_arcLash: 'Critical Hits arc to another nearby enemy for 35% of their Damage', ks_staticCharge: 'Moving builds Static (max 20). Your next Mana Skill spends it for 3% more Damage per Static',
    ks_brittle: 'Frozen enemies take 30% more Damage from you', ks_frostNova: 'When Hit, release a Frost Nova (3 s cooldown)',
    ks_absoluteZero: 'Your Cold Critical Hits and Freeze chance can Freeze bosses briefly', ks_hearthGuard: 'Drinking your Flask grants 30% less Damage taken for 4 s',
    ks_phoenix: 'Lethal Damage instead leaves you at 30% Life and erupts in flame (90 s cooldown)', ks_contagion: 'Enemies near one you kill are Hexed: 15% more Damage taken for 4 s',
    ks_soulHarvest: 'Kills grant a Soul (max 20, 10 s): 2% more Damage per Soul. Being Hit loses 5 Souls', ks_ghostsight: 'Your hits strike phased enemies: ghosts that fade out are no longer Immune', ks_lucky: 'Your Damage and Critical Chance are rolled twice, keeping the better',
    ks_goldenTouch: 'Picking up Gold restores 2% of Life and Mana',
    ks_overload: 'Shocked enemies discharge when slain', ks_prism: 'Your Lightning Hits Chill. Your Cold Hits can Shock',
    ks_iceArmour: 'When your Ward breaks: 40% less Damage taken for 3 s and a Frost Nova (8 s cooldown)', ks_painBank: '25% of Damage taken is stored. Your next Mana Skill releases it as a Shadow blast',
    ks_kindling: 'Every 4th Mana Skill you cast costs no Mana',
  },
  // Alt-held explanations shown under a stat line (LW.statNote); {sa}/{sd}/{cs} come from Bal.AIL
  statNote: { chillEffect: 'Chill Effect: how much Chill slows (base {cs}%)', shockChance: 'Shocked: takes {sa}% more Damage for {sd} s', shockEffect: 'Shock Effect: the extra Damage Shocked enemies take',
    avoidBurn: 'Fire hits have a 25% chance to Burn you for 30% of the hit per second',
    chillSelf: 'Cold hits always Chill you, slowing moving and casting (more for bigger hits)',
    avoidFreeze: 'A Cold hit taking 12%+ of your Life freezes you. Cold Resistance and Life help too. Your Flask breaks a Freeze',
    avoidShock: 'Lightning hits have a 25% chance to Shock you: you take 8-30% more Damage',
    ailDurSelf: 'Applies to Burn, Chill, Freeze and Shock on you',
    moreDuration: 'Skill durations only: Burn, Chill and Shock you inflict last as long as before',
    ks_cinderTrail: 'Embers burn for 35% of your Primary Skill hit per second as Fire, 2 s each',
    ks_frostNova: 'Nova: radius 3, a standard Cold hit at your level that Chills',
    ks_absoluteZero: 'Boss freezes last 0.4 s, then the boss is immune for 3 s',
    ks_phoenix: 'The blast deals 3 standard Fire hits around you, and you are untouchable for 2 s',
    minionLife: 'Rimecaps burst for more the more Life they have', castSpeed: 'Also how fast channelled spells (Flameblast, Spirit Snapshot) charge',
    curseLimit: 'A new Curse replaces the oldest one once an enemy is at your curse limit',
    ks_painBank: 'The blast deals 3x the stored Damage (up to half your Life stored)',
    ks_overload: 'Up to 3 arcing bolts leap to enemies nearby, each dealing Lightning damage equal to 10% of their Life (4% for rares)' },
  altDetails: 'Alt: details',
  statFlip: { increased: 'reduced', reduced: 'increased', more: 'less', less: 'more' },   // antonyms LW.statLine swaps for negative values
  elem: { fire: 'Fire', cold: 'Cold', light: 'Lightning', shadow: 'Shadow', phys: 'Physical' },
  msg: {
 frozen: 'Frozen!', freezeAvoid: 'Freeze avoided',    immune: 'Immune', dlgSkipped: 'Text skipped', absorbed: 'Absorbed', levelup: 'Level {n}', bagFull: 'Bag is full', noMana: 'Not enough mana', notReady: 'Not ready ({t} s)', noTarget: 'No target in range', noLife: 'Not enough life', emptySlot: 'No spell in that slot', saved: 'Game saved',
    mapLost: 'Map lost', newSkill: 'New skill: {name}', stairsUp: 'Climb to floor {n}', stairsDown: 'Go down to floor {n}', floor: 'Floor {n}', treePoint: 'Passive point gained', treeReset: 'The constellation has shifted: {n} passive points refunded', resPenalty: 'The world grows harsher: all resistances {n}%', zoneCleared: 'The exit is open', flaskEmpty: 'Flask is empty', portalLocked: 'Defeat the boss', winPortal: 'The night breaks. A portal of dawn has opened', winPortalUse: 'Step into the dawn',
    died: 'You died', respawn: 'Press Enter to respawn', loading: 'Conjuring {zone}',
    interact: 'F: {what}', enter: 'Enter {zone}', talk: 'Talk to {who}', open: 'Open',
  },
});
