'use strict';
// ============================================================ English text: skills. desc <= 110 chars; {dmg} {cd} {mana} are filled by the UI.
LW.addText({
  skill: {
    ember: { name: 'Ember Bolt', desc: 'Small fire bolt. {dmg} fire damage. Can inflict burning.' },
    freezing_pulse: { name: 'Freezing Pulse', desc: 'A billow of frost hits every enemy in its path for {dmg} cold damage. Fades as it travels; may freeze.' },
    frost_shard: { name: 'Frost Shard', desc: 'Fire an ice shard dealing {dmg} cold damage. Pierces 2 enemies and chills.' },
    spark: { name: 'Spark', desc: 'A skittish spark for {dmg} lightning damage. Chains twice, bounces off walls as often. Never flies straight.' },
    hex_lance: { name: 'Hex Lance', desc: 'A slow, heavy curse for {dmg} shadow damage. Pierces once and drinks deep.' },
    candlebreath: { name: 'Candlebreath', desc: 'Breathe a short fan of flame: {dmg} fire damage to everything in front of you.' },
    moths: { name: 'Dusk Moths', desc: 'Two moths hunt the nearest foe for {dmg} shadow damage each. Count as minions.' },
    radiant_burst: { name: 'Radiant Burst', desc: 'The lantern flares: {dmg} fire damage all around. Snuffs enemy projectiles.' },
    blink: { name: 'Blink', desc: 'Step through the dark to where you were going. Briefly untouchable.' },
    mend: { name: 'Mend', desc: 'Warm your hands. Restores 26% life at once, 6% more over 3 seconds. Cures ailments.' },
    ember_orbit: { name: 'Ember Orbit', desc: 'Three embers circle you for 7 seconds, each striking for {dmg} fire damage.' },
    comet: { name: 'Comet', desc: 'Call down a coal from very high up. {dmg} fire damage where it lands. Be patient.' },
    wisps: { name: 'Lantern Wisps', desc: 'Kindle a wisp that follows you and spits {dmg} fire bolts. Two at most, to begin.' },
    frost_nova: { name: 'Frost Nova', desc: 'A ring of hard frost: {dmg} cold damage, and everything near you freezes solid.' },
    hexfire: { name: 'Hexfire', desc: 'A circle of cold violet flame: {dmg} shadow damage a second for 6 seconds. Slows.' },
    chain_lightning: { name: 'Chain Lightning', desc: '{dmg} lightning damage that leaps to five more enemies, weakening a little each time.' },
    glass_ward: { name: 'Glass Ward', desc: 'For 6 seconds: a barrier of 25% life, 20% less damage taken. Strikers are chilled.' },
    winter_lantern: { name: 'Winter Lantern', desc: 'Leave a cold lantern behind. For 8 seconds it throws shards for {dmg} cold damage.' },
    soul_siphon: { name: 'Soul Siphon', desc: 'Tether a foe for 3 seconds: {dmg} shadow damage four times a second, leeched as life.' },
    storm_call: { name: 'Storm Call', desc: 'For 6 seconds lightning hunts enemies near you: {dmg} damage a strike.' },
    wick_burn: { name: 'Burn the Wick', desc: 'Pay 15% of your life to gain 30% more damage and 20% cast speed for 8 seconds.' },
    daybreak: { name: 'Daybreak', desc: 'Emit 8 waves of light dealing {dmg} lightning damage each.' },
  },
  kind: {
    proj: 'Projectile', cone: 'Breath', nova: 'Nova', blink: 'Movement', orbit: 'Orbit', target: 'Strike', heal: 'Heal', arc: 'Chain',
    storm: 'Storm', zone: 'Ground', summon: 'Summon', beam: 'Tether', buff: 'Buff', turret: 'Lantern',
  },
  tag: { proj: 'Projectile', area: 'Area', dot: 'Damage over Time', minion: 'Minion', move: 'Movement', buff: 'Buff', heal: 'Heal', primary: 'Primary' },
  skillUi: { ail: { fire: '{b}% chance to Burn: damage over time for 3 s.', cold: 'Always Chills: {cs}% slower. Cold crits Freeze.', light: '{s}% chance to Shock: the enemy takes {sa}% more damage for {sd} s.' }, cd: 'Cooldown {v} s', mana: 'Mana {v}', cast: 'Cast {v} s', unlock: 'Unlocks at level {n}', life: 'Costs {v}% Life' },
});
