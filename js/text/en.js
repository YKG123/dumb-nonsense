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
    minionCount: '{v} maximum Lantern Wisps', flaskCharges: '{v} Flask Charges', flaskHeal: '{v}% increased Flask Healing',
    moreDamage: '{v}% more Damage', moreLife: '{v}% more Maximum Life', moreMana: '{v}% more Maximum Mana', moreWard: '{v}% more Ward', moreArmour: '{v}% more Armour', moreCast: '{v}% more Cast Speed',
    moreFire: '{v}% more Fire Damage', moreCold: '{v}% more Cold Damage', moreLight: '{v}% more Lightning Damage', moreShadow: '{v}% more Shadow Damage', moreMinion: '{v}% more Minion Damage', moreSelf: '{v}% more Damage with your own Spells', moreTaken: '{v}% more Damage taken',
    ks_bloodMagic: 'Skills cost Life instead of Mana', ks_manaShield: '30% of Damage is taken from Mana before Life', ks_pyre: 'Burning enemies explode when slain', ks_shatter: 'Chilled enemies shatter when slain',
    ks_noCrit: 'You cannot deal Critical Hits', ks_stillness: '30% more Damage while standing still, 10% less while moving', ks_lastLight: '40% more Damage while below 35% Life', ks_echo: 'Non-Movement Mana Skills repeat 1 additional time (stacks). 50% more Mana cost for Non-Movement Mana Skills',
  },
  // Alt-held explanations shown under a stat line (LW.statNote); {sa}/{sd}/{cs} come from Bal.AIL
  statNote: { chillEffect: 'Chill Effect: how much Chill slows (base {cs}%)', shockChance: 'Shocked: takes {sa}% more Damage for {sd} s', shockEffect: 'Shock Effect: the extra Damage Shocked enemies take',
    avoidBurn: 'Fire hits have a 25% chance to Burn you for 30% of the hit per second',
    chillSelf: 'Cold hits always Chill you, slowing moving and casting (more for bigger hits)',
    avoidFreeze: 'A Cold hit taking 12%+ of your Life freezes you. Cold Resistance and Life help too. Your Flask breaks a Freeze',
    avoidShock: 'Lightning hits have a 25% chance to Shock you: you take 8-30% more Damage',
    ailDurSelf: 'Applies to Burn, Chill, Freeze and Shock on you' },
  altDetails: 'Alt: details',
  statFlip: { increased: 'reduced', reduced: 'increased', more: 'less', less: 'more' },   // antonyms LW.statLine swaps for negative values
  elem: { fire: 'Fire', cold: 'Cold', light: 'Lightning', shadow: 'Shadow', phys: 'Physical' },
  msg: {
 frozen: 'Frozen!', freezeAvoid: 'Shrugged off the freeze',    immune: 'Immune', absorbed: 'Absorbed', levelup: 'Level {n}', bagFull: 'Bag is full', noMana: 'Not enough mana', notReady: 'Not ready ({t} s)', noTarget: 'No target in range', noLife: 'Not enough life', emptySlot: 'No spell in that slot', saved: 'Game saved',
    newSkill: 'New skill: {name}', stairsUp: 'Climb to floor {n}', stairsDown: 'Go down to floor {n}', floor: 'Floor {n}', treePoint: 'Passive point gained', resPenalty: 'The world grows harsher: all resistances {n}%', zoneCleared: 'The exit is open', flaskEmpty: 'Flask is empty', portalLocked: 'Defeat the boss', winPortal: 'The night breaks. A portal of dawn has opened', winPortalUse: 'Step into the dawn',
    died: 'You died', respawn: 'Press Enter to rekindle', loading: 'Conjuring {zone}',
    interact: 'F: {what}', enter: 'Enter {zone}', talk: 'Talk to {who}', open: 'Open',
  },
});
