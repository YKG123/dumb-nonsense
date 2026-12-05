'use strict';
// ============================================================ LW.Bal — every number curve in the game lives here.
// Pure functions, no DOM: loadable in node (see tools/balance_sim.js).
// Shape taken from the PoE2 power-curve notes: monster life ~ L^2.2, monster damage ~ L^1.2,
// player life ~ linear, player damage = linear-ish skill base x gear x tree. Data files only give
// MULTIPLIERS relative to these curves (enemy hp:1.2, skill dmg:0.8 ...) so numbers stay sane.
(function () {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B = LW.Bal = {};
  B.MAXLVL = 100;   // 8-act campaign ends ~82, maps climb to 100

  // ---------------------------------------------------------- monsters
  B.mLife = L => Math.round(28 + 8 * L + 0.42 * Math.pow(L, 2.2));        // normal monster life      L1 36, L10 175, L20 495, L30 1010, L40 1760, L60 3980 (raised: 'too easy')
  B.mDmg = L => 1.3 * (6 + 1.5 * Math.pow(L, 1.22));                     // standard monster hit     L1 9.8, L10 40, L20 83, L30 131, L40 183 (x1.3: 'too easy')
  B.mXp = L => 5 + 2 * L;                                                // xp of a normal monster
  // rarity: 0 normal, 1 magic, 2 rare, 3 boss.  (boss life uses bossLife below, the 3rd entry is for xp/drops only)
  B.RAR = { life: [1, 2.4, 6, 1], dmg: [1, 1.1, 1.25, 1], xp: [1, 3, 7, 60], size: [1, 1, 1.15, 1] };
  // act boss life: tuned for a 60-90 s fight with an average build. def.hp scales it (miniboss ~0.3).
  B.bossLife = L => Math.round(B.mLife(L) * Math.max(95, 115 - 1.5 * L));   // flat x95 from L14 up: with the 8-act campaign the old taper (floor 40) left late bosses at ~25-35 s
  // a boss "standard hit" is mDmg x def.dmg; individual moves carry their own multiplier (0.6 light volley .. 3.0 slam)

  // ---------------------------------------------------------- zones: size + monster density, rolled per visit (LW.Game.travel)
  // Every visit to a zone gets a fresh layout seed and a size that grows with the area level (+-6 tiles of variety per visit).
  // Monster density grows logarithmically: thin, small packs early; crowded late without going silly at level 60.
  B.mobsPer100 = L => 3.2 * (1 + 0.4 * Math.log(Math.max(1, L)));    // monsters / 100 walkable tiles: L1 3.2, L5 5.3, L10 6.1, L20 7.0, L30 7.6, L42 8.0, L60 8.4
  B.packSize = L => { const l = Math.log(Math.max(1, L)), lo = 2 + Math.floor(0.45 * l); return [lo, lo + 2 + Math.floor(0.4 * l)]; };   // L1 2-4, L10 3-5, L20+ 3-6
  B.ZONE_GROW = 1.3;   // 2026-11-19: campaign areas + endgame maps ~1.6x the walkable area (side x1.3, drawn templates tuned with sizeScale); xpToNext refit to match
  B.zoneLayout = (z, seed, L = z.lvl) => { const t = z.layout.type; if (t === 'camp' || t === 'arena') return {};
    const r = ((seed * 9301 + 49297) % 233280) / 233280, size = clamp(Math.round((z.layout.size * 1.2 + 0.3 * L + (r - 0.5) * 12) * B.ZONE_GROW), 58, 120);
    const ps = B.packSize(L), dens = z.packs && z.packs.n ? clamp(z.packs.n / 15, 0.8, 1.25) : 1;   // the zone's hand-tuned pack count now only nudges density
    return { seed, size, packDensity: B.mobsPer100(L) * dens * (z.layout.mobScale || 1) / ((ps[0] + ps[1]) / 2) }; };   // layout.mobScale: thinner monsters on purpose-built wide open maps (the Salt Flat)

  // ---------------------------------------------------------- player base
  // 2026-11-19: no % life on the passive tree any more (it made the Hearth wing mandatory for every build, PoE1-style).
  // Life comes from level + gear (flat life, robe/amulet % life). The only tree life left is `moreLife` on two keystones with real costs:
  // Iron Hearth (he_SE) and Blood-Brain Barrier (sh_K1). Base life kept at the pre-rework 70 + 10/lvl on purpose (the 80 + 13/lvl buff
  // was reverted 2026-11-19 until playtesting shows builds need it).
  B.pLife = L => 70 + 10 * L;
  if (LW.Q && LW.Q.get('nolvllife') === '1') B.pLife = L => 70;   // playtest: ?nolvllife=1 -> no life from levels (gear only)
  B.pMana = L => 60 + 5 * L;
  B.BASE = { manaRegenPct: 4, moveSpeed: 4.3, critChance: 5, critMulti: 150, resCap: 75, armourCap: 80, wardDelay: 4, wardRate: 0.25, flaskHeal: 0.4, flaskCharges: 3, flaskKills: 14 };
  // x XP_GROW at every level: campaign areas and endgame maps both got ~1.6x bigger (2026-11-19; fit with tools/balance_sim.js XPG=)
  B.XP_GROW = 1.65; B.xpGrow = L => B.XP_GROW;
  // 2026-12-05 refit from a real 2-player run to 91 (they killed ~80% of each area and still entered act 8 ~8 levels under, the
  // campaign end ~10 under, and only caught up in maps, which give ~2.3x an area's xp). xpToNext = mXp(L) x "monster-equivalents
  // per level". New target: a player who heads for the exit (~60% of an area killed, 6 areas + boss per act) enters each area at
  // about its level. Acts 1-2 keep the old pace (L1-8, geometric taper over 8-16 so xpToNext never drops) so the start doesn't speed up; 16-81 is the rush curve
  // (~45-50% of the old xp); 81-86 blends back to the old curve so endgame maps keep their pace to 100.
  B.xpOld = L => (60 + 1.5 * L - 0.005 * L * L) * B.xpGrow(L);   // the 2026-11-19 curve (monster-equivalents per level)
  B.xpRush = L => 70 + 0.5 * L;
  B.xpPer = L => { const o = B.xpOld(L), r = B.xpRush(L);
    return L <= 8 ? o : L < 16 ? B.xpOld(8) * Math.pow(B.xpRush(16) / B.xpOld(8), (L - 8) / 8) : L <= 81 ? r : L < 86 ? r + (o - r) * (L - 81) / 5 : o; };
  B.xpToNext = L => Math.round(B.mXp(L) * B.xpPer(L));   // xp to go from L to L+1
  // xp multiplier when the player out-levels (or under-levels) a monster
  B.xpScale = (pL, mL) => clamp(1 - 0.15 * Math.max(0, pL - mL - 2), 0.05, 1) * (mL > pL + 2 ? 1 + 0.05 * Math.min(6, mL - pL - 2) : 1);

  // ---------------------------------------------------------- skills
  // standard spell hit at skill level sl (skill level = character level + "+skill level" bonuses)
  B.spellBase = sl => 9 * (1 + 0.11 * (sl - 1)) * Math.pow(1.018, sl - 1); // sl1 9, 10 21, 20 39, 30 63, 40 95, 60 193
  B.manaCost = sl => 6 * (1 + 0.07 * (sl - 1));                            // standard mana-skill cost unit (skill.mana multiplies)
  B.REACH = 12;                                                           // how far from the witch a ground-placed spell may land (comet, zones, curses, rifts, contagion, rimecaps, inferno): about the edge of the screen, so it lands on the cursor
  B.PARTY = { life: 0.7, dmg: 0.1 };                                      // online co-op (js/net.js): monsters get +70% life and +10% damage per extra player
  B.CHAN_MOVE = 0.65;                                                     // move speed x this while channelling (every channel skill: Inferno, Snapshot)
  B.CAST_MOVE = 0.85;                                                     // move speed x this while any spell is being cast (primary shots too); channels use B.CHAN_MOVE
  B.PRIMARY_CAST = 0.34;                                                   // seconds per primary cast at 0% cast speed

  // ---------------------------------------------------------- stat aggregation
  // A "stat source" is a plain object {statKey:number,...}. Keys:
  //   additive (summed): everything not listed below
  //   more*  (multiplicative, value in %): moreDamage, moreLife, moreCast, moreFire ... -> product of (1+v/100)
  //   ks_*   (keystone flags): truthy if any source sets it
  // The full key list with display strings is in js/text/en.js under `stat`.
  B.aggregate = sources => { const raw = {}; for (const s of sources) { if (!s) continue; for (const k in s) { const v = s[k]; if (k.startsWith('ks_')) { if (v) raw[k] = (raw[k] || 0) + 1; } else if (k.startsWith('more')) raw[k] = (raw[k] === undefined ? 1 : raw[k]) * (1 + v / 100); else raw[k] = (raw[k] || 0) + v; } } return raw; };
  const g = (raw, k) => raw[k] || 0, m = (raw, k) => raw[k] === undefined ? 1 : raw[k];
  // derive(level, raw) -> st : final character sheet numbers. Combat code reads ONLY st (and st.raw for skill-specific stats).
  B.derive = (L, raw) => {
    const st = { raw, level: L };
    st.maxLife = Math.max(1, Math.round((B.pLife(L) + g(raw, 'life')) * (1 + g(raw, 'incLife') / 100) * m(raw, 'moreLife')));
    st.maxMana = Math.max(1, Math.round((B.pMana(L) + g(raw, 'mana')) * (1 + g(raw, 'incMana') / 100) * m(raw, 'moreMana')));
    st.maxWard = Math.round(g(raw, 'ward') * (1 + g(raw, 'incWard') / 100) * m(raw, 'moreWard'));
    st.armour = Math.round(g(raw, 'armour') * (1 + g(raw, 'incArmour') / 100) * m(raw, 'moreArmour'));
    st.lifeRegen = g(raw, 'lifeRegen') + st.maxLife * g(raw, 'lifeRegenPct') / 100;
    st.manaRegen = (g(raw, 'manaRegen') + st.maxMana * B.BASE.manaRegenPct / 100) * (1 + g(raw, 'incManaRegen') / 100);
    st.res = {}; for (const e of ['Fire', 'Cold', 'Light', 'Shadow']) st.res[e.toLowerCase()] = clamp(g(raw, 'res' + e) + g(raw, 'resAll'), -60, B.BASE.resCap + g(raw, 'resCap'));
    st.moveSpeed = B.BASE.moveSpeed * (1 + clamp(g(raw, 'moveSpeed'), -50, 60) / 100);
    st.castMult = Math.max(0.3, (1 + g(raw, 'castSpeed') / 100) * m(raw, 'moreCast'));       // casts per second multiplier
    st.cdrMult = 1;                                                                           // cooldowns are fixed (utility only); old 'cdr' rolls now reduce mana cost
    st.critChance = raw.ks_noCrit ? 0 : clamp(B.BASE.critChance + g(raw, 'critChance'), 0, 75);
    st.critMulti = B.BASE.critMulti + g(raw, 'critMulti');
    st.areaMult = Math.sqrt(Math.max(0.2, 1 + g(raw, 'area') / 100));                       // radius multiplier
    st.ailDurMult = Math.max(0.2, 1 + g(raw, 'duration') / 100);                            // ailments you inflict (burn / chill / shock): ignore moreDuration
    st.durMult = Math.max(0.1, st.ailDurMult * m(raw, 'moreDuration'));                     // skill effect duration (Short Fuse keystone: 50% less)
    st.burnMult = m(raw, 'moreBurn');                                                       // x the Burn dps you inflict
    st.taken = m(raw, 'moreTaken');                                                         // damage taken multiplier (negative % = less)
    st.leech = g(raw, 'leech'); st.lifeOnKill = g(raw, 'lifeOnKill'); st.manaOnKill = g(raw, 'manaOnKill');
    st.goldFind = g(raw, 'goldFind'); st.itemFind = g(raw, 'itemFind'); st.xpGain = g(raw, 'xpGain');
    st.thorns = g(raw, 'thorns'); st.healMult = 1 + g(raw, 'incHealing') / 100;
    st.costMult = Math.max(0.2, 1 - (g(raw, 'lessCost') + g(raw, 'cdr')) / 100);
    // defences against ailments on you (B.PAIL): avoid chances 0..100, chill effect / duration multipliers
    st.ailDef = { burn: clamp(g(raw, 'avoidBurn'), 0, 100), freeze: clamp(g(raw, 'avoidFreeze'), 0, 100), shock: clamp(g(raw, 'avoidShock'), 0, 100),
      chill: Math.max(0, 1 - g(raw, 'chillSelf') / 100), dur: Math.max(B.PAIL.durMin, 1 - g(raw, 'ailDurSelf') / 100) };
    return st;
  };

  // ---------------------------------------------------------- damage
  const EL = { fire: 'Fire', cold: 'Cold', light: 'Light', shadow: 'Shadow' };
  B.skillLevel = (st, skill) => clamp(st.level + g(st.raw, 'skillLevel') + g(st.raw, 'skillLevel' + (EL[skill.elem] || '')), 1, 90);
  // skillHit(skill, st, ctx?) -> {avg,min,max,elem,crit,critMulti}  (per hit, before monster resist; crit not yet rolled)
  // ctx (optional live state): {moving:bool, lowLife:bool} for conditional keystones. `mult` = extra per-cast multiplier.
  B.skillHit = (skill, st, ctx, mult = 1) => {
    const raw = st.raw, el = EL[skill.elem] || 'Fire', tags = skill.tags || [];
    const sl = B.skillLevel(st, skill);
    const base = B.spellBase(sl) * skill.dmg;
    const flat = (g(raw, 'flat' + el) + g(raw, 'flatAll')) * skill.dmg * (skill.flatEff === undefined ? 1 : skill.flatEff);
    let inc = g(raw, 'incDamage') + g(raw, 'inc' + el);
    if (tags.includes('proj')) inc += g(raw, 'incProj'); if (tags.includes('area')) inc += g(raw, 'incArea');
    if (tags.includes('dot')) inc += g(raw, 'incDot'); if (tags.includes('minion')) inc += g(raw, 'incMinion');
    if (skill.primary) inc += g(raw, 'incPrimary'); else inc += g(raw, 'incSecondary');
    let more = m(raw, 'moreDamage') * m(raw, 'more' + el);
    if (tags.includes('minion')) more *= m(raw, 'moreMinion'); else more *= m(raw, 'moreSelf');
    if (ctx) { if (raw.ks_stillness) more *= ctx.moving ? 0.9 : 1.3; if (raw.ks_lastLight && ctx.lowLife) more *= 1.4; if (ctx.mult) more *= ctx.mult; }   // ctx.mult: live tree mechanics (Souls, Static)
    const avg = Math.max(1, (base + flat) * Math.max(0.1, 1 + inc / 100) * more * mult);
    return { avg, min: avg * 0.8, max: avg * 1.2, elem: skill.elem, crit: clamp(st.critChance + (skill.crit || 0), 0, raw.ks_noCrit ? 0 : 90), critMulti: st.critMulti, sl, lucky: !!raw.ks_lucky };
  };
  // roll one hit -> {dmg, crit}
  // lucky (Four-Leaf Wick): crit chance and the damage roll are each rolled twice, keeping the better
  B.roll = hit => { const L = hit.lucky, rc = L ? Math.min(Math.random(), Math.random()) : Math.random(), rd = L ? Math.max(Math.random(), Math.random()) : Math.random();
    const crit = rc * 100 < hit.crit, d = hit.min + rd * (hit.max - hit.min); return { dmg: crit ? d * hit.critMulti / 100 : d, crit }; };
  // expected dps of a primary skill incl. crit and cast speed (for the character sheet + sim)
  B.skillDps = (skill, st, ctx) => { const h = B.skillHit(skill, st, ctx); const per = h.avg * (1 + h.crit / 100 * (h.critMulti / 100 - 1)); const rate = skill.primary || !skill.cd ? st.castMult / (skill.cast || B.PRIMARY_CAST) : 1 / Math.max(0.2, skill.cd * st.cdrMult); return per * rate * (skill.hits || 1); };   // mana skills (cd 0): rate = spam rate
  // dpsOf(skill, st) -> damage per second against ONE target, before monster resists and ailments (burn / shock), following how
  // js/skills.js actually deals each kind's damage. `hits` in the skill data = expected hits per cast on one target (lasting kinds:
  // over their base duration). Instant kinds (proj, cone, nova, target, arc) = while spamming them; lasting kinds (orbit, zone, storm,
  // beam, vortex, plague) = while one cast is up (x vortex max stacks); minions = all of them out (skulls: as many as one cast's worth
  // per second); channels = a full charge. Twice Told / Echo Bell (ks_echo) repeats instant
  // casts and stacks extra zones. Utility skills (no dmg) -> 0.
  B.dpsOf = (skill, st, ctx) => { if (!skill.dmg) return 0;
    const h = B.skillHit(skill, st, ctx), per = h.avg * (1 + h.crit / 100 * (h.critMulti / 100 - 1)), pr = skill.params || {}, raw = st.raw || {};
    const hits = skill.hits || 1, rate = st.castMult / (skill.cast || B.PRIMARY_CAST), echo = 1 + (!skill.primary && raw.ks_echo ? +raw.ks_echo : 0);
    const nProj = c => (c || 1) + (raw.projCount || 0);
    switch (skill.kind) {
      case 'proj': return per * hits * nProj(pr.count) / (pr.count || 1) * rate * echo;   // extra projectiles all land at close range
      case 'cone': case 'arc': return per * hits * rate * echo;
      case 'nova': return per * (pr.pulses || hits) * rate * echo;
      case 'target': return per * (pr.count || 1) * rate * echo;
      case 'zone': return per * hits / pr.dur * echo;                    // per second inside one zone; echoes drop a second zone
      case 'beam': return per * hits / pr.dur;
      case 'vortex': return per * (pr.max || 1) / pr.tick;              // all stacks up
      case 'boomerang': return per * hits * nProj(1) * rate;
      case 'channel': return per * pr.maxMul * st.castMult / (pr.maxT + (skill.cast || .3));   // charge to full, release, repeat
      case 'plague': return per;                                         // dmg is per second
      case 'minion': if (pr.noLimit) return per / pr.rate * 6;   // ~6 skulls kept up (what auto-cast aims for)
        return pr.ai === 'decoy' ? 0 : per * nProj(1) / pr.rate * ((pr.max || 1) + (raw.minionCount || 0));
      default: return per * hits * rate; } };
  // channels: `mana` is the price to start; the drain per second is paid by js/skills_more.js (see chanCostPerSec)
  B.skillCost = (skill, st) => skill.mana ? Math.max(1, Math.round(B.manaCost(B.skillLevel(st, skill)) * skill.mana * st.costMult * (st.raw && st.raw.ks_echo && !skill.primary && !(skill.tags || []).includes('move') ? 1.5 : 1))) : 0;

  // damage the player takes. elem: 'phys'|'fire'|'cold'|'light'|'shadow'
  B.mitigate = (amount, elem, st) => { let d = amount; if (elem === 'phys' || !elem) { const dr = Math.min(B.BASE.armourCap / 100, st.armour / (st.armour + 8 * amount)); d *= 1 - dr; } else d *= 1 - (st.res[elem] || 0) / 100; return Math.max(1, d * st.taken); };
  // ailments (applied by combat kernel)
  B.AIL = { burnChance: 20, burnPct: 0.35, burnDur: 3,       // fire: chance to burn for 35% of the hit per second, 3 s
    chillSlow: 0.3, chillDur: 2.2, freezeDur: 1.0,            // cold: always chills (30% slow); cold crits freeze 1 s (bosses: chill only, half effect)
    shockChance: 20, shockAmp: 0.2, shockDur: 4,              // lightning: chance to shock (+20% damage taken) 4 s
    shadowLeech: 1.5 };                                       // shadow: 1.5% of damage leeched as life
  // ailments ON THE PLAYER (C.ailPlayer, from non-DoT enemy hits). r = the hit after resistances / max life, so resistance and life
  // both shrink them. Defences: avoidBurn / avoidFreeze / avoidShock (% chance), chillSelf (% reduced chill effect), ailDurSelf
  // (% reduced duration of all of them). Drinking the flask cures every ailment, and breaks a freeze.
  B.PAIL = { burnChance: 25, burnPct: 0.3, burnDur: 3,                 // fire: 25% chance, burns for 30% of the hit per second, 3 s
    chillMin: 0.12, chillPerR: 1.2, chillMax: 0.45, chillDur: 2,      // cold: always chills, slow = 12% + 1.2 x r (max 45%), 2 s; slows moving AND casting
    freezeAt: 0.12, freezePerR: 4, freezeMin: 0.35, freezeMax: 1.1, freezeImmune: 2.5,   // cold hit >= 12% of life freezes for 4 x r s (0.35-1.1), then 2.5 s immune
    shockChance: 25, shockMin: 0.08, shockPerR: 0.8, shockMax: 0.3, shockDur: 3,   // lightning: 25% chance, you take 8% + 0.8 x r more damage (max 30%), 3 s
    durMin: 0.25 };                                                   // ailDurSelf caps at 75% reduced
  B.ELEM_OF = EL;

  // ---------------------------------------------------------- items
  B.TIERS = [1, 4, 8, 13, 18, 24, 30, 37, 44, 52, 60, 68, 76, 84, 92];        // item-level thresholds of affix tiers 0..14
  B.tierFor = ilvl => { let t = 0; for (let i = 0; i < B.TIERS.length; i++) if (B.TIERS[i] <= ilvl) t = i; return t; };
  // Average affix value at item level l for multiplier 1. An affix def says {curve:'life', mult:1.3}; the value of
  // tier T is curve(B.TIERS[T]) * mult, rolled +-15%. Use these curves; do not hand-type affix numbers.
  B.AFFIX = {
    life: l => 8 + 2.2 * l, mana: l => 6 + 1.4 * l, lifeRegen: l => 1 + 0.2 * l, manaRegen: l => 0.5 + 0.06 * l,
    armour: l => 0.6 * B.mDmg(l), ward: l => 6 + 1.6 * l, incArmour: l => 10 + 0.8 * l, incWard: l => 10 + 0.8 * l, incLife: l => 3 + 0.12 * l, incMana: l => 5 + 0.3 * l,
    res: l => 6 + 0.55 * l, resAll: l => 3 + 0.22 * l,
    incSpell: l => 14 + 1.9 * l,          // generic % increased damage on a WEAPON (mult ~0.5 for lantern, ~0.25 jewellery)
    incElem: l => 18 + 2.3 * l,           // single-element % increased on a weapon
    flat: l => 0.25 * B.spellBase(l),     // flat added damage on a weapon (mult ~0.6 lantern, ~0.3 jewellery/gloves)
    castSpeed: l => 4 + 0.28 * l, critChance: l => 1.5 + 0.12 * l, critMulti: l => 10 + 0.7 * l,
    moveSpeed: l => Math.min(30, 6 + 0.4 * l), cdr: l => 3 + 0.22 * l, area: l => 5 + 0.35 * l, projSpeed: l => 8 + 0.5 * l, duration: l => 6 + 0.4 * l,
    leech: l => 0.4 + 0.02 * l, lifeOnKill: l => 2 + 0.5 * l, manaOnKill: l => 1 + 0.2 * l,
    goldFind: l => 8 + 0.8 * l, itemFind: l => 5 + 0.5 * l, xpGain: l => 2 + 0.1 * l, avoid: l => 12 + 0.45 * l,   // avoid: ailment avoidance on you (chance / reduced effect)
    thorns: l => 0.04 * B.mLife(l), incMinion: l => 14 + 1.9 * l, incDot: l => 12 + 1.5 * l, incTag: l => 10 + 1.2 * l, // incTag: incProj / incArea
    castMove: l => Math.min(45, 12 + 0.55 * l),   // boots: % of the casting / channelling slow negated (12% at ilvl 1, 30% ilvl 33, 45% cap)
    one: l => 1,                          // fixed-value affixes (+1 skill level, +1 projectile): gate with minIlvl instead
  };
  // base-item implicit defences at item level l (mult 1): robe armour ~1.5, hat .8, gloves/boots .6 ; ward robe 1, others .5
  B.baseArmour = l => B.mDmg(l); B.baseWard = l => 10 + 3 * l;
  B.MAXAFF = [[0, 0], [1, 1], [3, 3], [0, 0]];                 // max [prefixes, suffixes] by rarity (unique: fixed mods)
  // drops. rarity index 0 normal,1 magic,2 rare,3 boss
  // halved after playtesting ("too much loot"): fewer, fatter gold piles; half the items and reagents
  B.DROP = { item: [0.04, 0.15, 0.5, 1], extra: [0, 0, 0.3, 2.5], cur: [0.0175, 0.06, 0.3, 1], curExtra: [0, 0, 0, 1.5], gold: [0.15, 0.35, 0.6, 1], goldMult: [1.6, 4.5, 11, 40], orb: 0.035,
    rarW: [60, 32, 7.6, 0.4] };                               // item rarity weights: normal, magic, rare, unique (magic+ scaled by item find)
  B.goldAmt = L => (2 + 0.8 * L) * (0.6 + Math.random() * 0.8);
  B.itemValue = it => Math.round((3 + (it.ilvl || 1)) * [1, 2.5, 6, 15][it.rar || 0]);  // vendor sell price; buy price = x5
  B.curPrice = (base, L) => Math.round(base * (1 + L / 20));
})();
