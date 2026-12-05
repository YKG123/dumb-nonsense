'use strict';
// ============================================================ LW.DpsLab — the "real DPS" machine + effective HP.
// Pure (needs only LW.Bal, LW.SKILLS, LW.TREE, LW.Items.stats): runs in the game, in tools/run_report.html and in node (tools/run_replay.js).
//
// Instead of a closed formula it SIMULATES the cast loop the way js/skills.js + js/combat.js run it, against `targets` immortal dummies:
//   - casting: a mana skill locks for cast / castMult (blocks the primary too), the primary fires every cast / castMult when free.
//   - resource: mana (regen) or, with ks_bloodMagic, LIFE (regen + leech + heals). A cast needs mp >= cost (blood: hp - cost >= 1).
//   - leech: every hit leeches (st.leech + 1.5% if shadow) and separately the skill's own params.leech, EACH capped at 5% max life
//     per hit (x healMult) - so it scales with the number of hits (= number of pools on the ground x targets), exactly like the game.
//   - lasting skills: ground zones (hexfire) stack without limit (every cast and every echo adds a pool for dur x durMult);
//     vortex stacks up to `max`; beam is single (recast replaces); permanent minions (seals, brutes) are assumed out from the start,
//     storm skulls live `dur` s each: kept at ~6 when on the bar beside another main (what auto-cast does), or SPAMMED as the main up to
//     params.cap (the oldest goes, like the game), each biting one target (spread over the dummies) after a ~.5 s spawn + flight delay;
//     rimecaps deal nothing here (they need enemies hitting them).
//   - channels (flameblast, snapshot) are charged to full: lock = charge time, cost = start + drain x charge time.
//   - Dart Gatling (channel mode 'gun') is modelled as a long hold at full spin-up: one 'cast' = one dart, lock = 1 / top rate,
//     cost = the unrounded per-dart price (the spin-up and the start cost are ignored). Flamethrower (mode 'flame') the same, per lick at x.85.
//   - Snowglobe (mode 'globe'): charged to full, then kept up like a lasting skill: a snowball every 1 / rate s for perStage x stages s.
//   - shadow clones re-cast every shadow damage cast at `echo` x; curses multiply the damage their eff.taken / minionTaken says;
//     rifts on the bar are kept up (mana paid) and multiply each projectile skill by its measured factor (LW.DPS_GEO_RIFT).
//   - ks_echo: each source (tree Twice Told, Echo Bell) repeats non-move damage skills .35 s apart for free; the skill costs x1.5 mana.
//   - per-skill geometry: every hit of a skill is scaled by its measured factor in js/data/dps_geo.js (one target / a pack of 3), so the
//     flat `hits` budgets in js/data/skills.js (design numbers the game never multiplies by) don't over- or under-count. Regenerate with
//     node tools/dps_check.js calibrate --write after changing how a skill lands; tools/dps_check.js check compares real builds.
//   - Arc Lash (crit jumps to another target for 35%), Hoarlight Prism (cold can shock) are modelled; other tree mechanics are not.
//   - conditional keystones are evaluated live: ks_lastLight (40% more below 35% life - blood magic drains you into it),
//     ks_stillness (opts.moving), burn (fire, highest dps wins), shock (+20% taken).
//   - utility on the bar (buffs, Mend) is used whenever ready if opts.utility (buffs re-derive the sheet, Wick Burn's life cost is paid).
// Rotation = keep every lasting skill on the bar up (recast as it runs out, if affordable) + spam ONE "main" skill + primary in the gaps.
// analyze() tries every damage skill on the bar as the main (and "primary only") and reports for each:
//   max        steady-state dps with infinite resource (what you do while the pool holds)
//   sustained  long-run dps when the pool is empty (resource-limited: casting only as fast as regen/leech allow, primary fills the rest)
//   sustainable  true if spamming never runs dry (net resource/s >= 0 at full spam) -> sustained == max
//   burstT / burstDmg  from a FULL pool: seconds until the first cast you wanted could not be paid, and the damage dealt until then
//   pools      most lasting instances (ground pools / stacks / turrets) up at once, and the steady-state average
//   curve      per-second dps + resource % from a full pool (for the charts)
(function () {
  const DL = LW.DpsLab = {};
  const Bal = () => LW.Bal, SK = () => LW.SKILLS;
  const LASTING = { zone: 1, beam: 1, vortex: 1, minion: 1, plague: 1 };
  const SINGLE = { beam: 1, plague: 1 };
  const NOECHO = { buff: 1, heal: 1, minion: 1, clone: 1, curse: 1, rift: 1 };   // channels echo their release (js/skills_more.js chanRelease), not the start
  DL.isDamage = id => { const s = SK()[id]; return !!(s && s.dmg && s.kind !== 'blink'); };

  // ---------------------------------------------------------- build -> stat sources -> sheet
  // build = { lvl, equip:{slot:item}, tree:[nodeIds] | {id:true}, bar:[...], resPen, extra:[stat sources] (map stats etc.) }
  DL.sources = b => { const src = [], I = LW.Items, T = LW.TREE.nodes;
    for (const s in b.equip || {}) { const it = b.equip[s]; if (it && !it.map) src.push(I.stats(it)); }
    const tr = Array.isArray(b.tree) ? b.tree : Object.keys(b.tree || {}).filter(k => b.tree[k]); for (const id of tr) if (T[id]) src.push(T[id].stats);
    if (b.resPen) src.push({ resAll: b.resPen }); for (const s of b.extra || []) src.push(s);
    return src; };
  DL.sheet = (b, more) => Bal().derive(b.lvl, Bal().aggregate(more ? DL.sources(b).concat(more) : DL.sources(b)));

  // ---------------------------------------------------------- effective hp
  // pool = ward + life (+ mana shield: 30% of what gets past ward comes from mana) ; per element: pool / fraction of a standard hit taken.
  // hit = Bal.mDmg(L) (armour depends on hit size). Also hits-to-die = ehp / hit.
  DL.ehp = (st, L, hitMult = 1) => { const B = Bal(), hit = B.mDmg(L) * hitMult, out = { hit, pool: 0 };
    let pool = st.maxLife; if (st.raw.ks_manaShield) pool = Math.min(st.maxLife / .7, st.maxLife + st.maxMana); pool += st.maxWard; out.pool = pool;
    for (const el of ['phys', 'fire', 'cold', 'light', 'shadow']) { const f = B.mitigate(hit, el, st) / hit; out[el] = Math.round(pool / f); out[el + 'Hits'] = +(pool / f / hit).toFixed(1); out[el + 'Taken'] = +f.toFixed(3); }
    return out; };

  // ---------------------------------------------------------- simulation
  const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // opts: { primary, main (skill id or null), bar, targets=1, boss (default: targets 1), res=0 (target resist %), moving=false, utility=true, infinite=false, T=120, dt=.02,
  //         killsPerSec=0, seed=1, extra:[stat sources], floor=0 (blood magic: never cast below this fraction of life; the game allows down to 1 hp) }
  // deterministic: Bal.roll uses Math.random, so it is swapped for the seeded generator while the sim runs
  DL.sim = (b, o = {}) => { const mr = Math.random; Math.random = mulberry((o.seed || 1) * 7919); try { return simRun(b, o); } finally { Math.random = mr; } };
  const simRun = (b, o) => {
    const B = Bal(), S = SK(), dt = o.dt || .02, T = o.T || 120, nT = Math.max(1, o.targets || 1), rng = mulberry(o.seed || 1), A = B.AIL;
    let buffs = [];   // {id, t, stats}
    const baseSrc = DL.sources(b).concat(o.extra || []);
    let st = B.derive(b.lvl, B.aggregate(baseSrc));
    const rederive = () => { const hp = P.hp, mp = P.mp; st = B.derive(b.lvl, B.aggregate(baseSrc.concat(buffs.map(x => x.stats)))); P.hp = Math.min(hp, st.maxLife); P.mp = Math.min(mp, st.maxMana); };
    const P = { hp: st.maxLife, mp: st.maxMana, lockT: 0, castT: 0, cd: {}, heal: null };
    const blood = () => !!st.raw.ks_bloodMagic, echoN = () => +(st.raw.ks_echo || 0);
    const dum = []; for (let i = 0; i < nT; i++) dum.push({ burn: 0, burnDps: 0, shock: 0 });
    const em = [];      // emitters: {k (kind tag), id, t (left), every, acc, hit, mult, tg, sk, perm}
    const echoQ = [];   // {t, sk}
    const tot = { all: 0, primary: 0, main: 0, lasting: 0, burn: 0, leech: 0, regen: 0, healPot: 0, spent: 0, casts: 0, echoes: 0, starved: 0 };
    let bucket = 0, bucketRes = 0; const curve = [], resCurve = [], poolsCurve = [];
    let firstStarve = -1, burstDmg = 0, maxPools = 0, poolAcc = 0, poolN = 0, lastSrc = null;
    const ctx = () => ({ moving: !!o.moving, lowLife: P.hp < st.maxLife * .35 });
    const sk = id => Object.assign({ id }, S[id]);
    const heal = n => { tot.healPot += n * st.healMult; const b0 = P.hp; P.hp = Math.min(st.maxLife, P.hp + n * st.healMult); return P.hp - b0; };
    // one hit on targets [0, k): returns damage dealt
    const hitN = (h, mult, k, skl, from = 0) => { let dealt = 0; k = Math.min(from + k, nT);
      const cm = curseMult(skl); mult *= geo(skl);
      for (let i = from; i < k; i++) { const D = dum[i]; const r = B.roll(h); let d = r.dmg * mult * cm * (1 - (o.res || 0) / 100); if (D.shock > 0) d *= 1 + A.shockAmp * (1 + (st.raw.shockEffect || 0) / 100); d = Math.max(1, Math.round(d)); dealt += d;
        const el = h.elem, raw = st.raw;
        if (el === 'fire' && rng() * 100 < A.burnChance + (raw.igniteChance || 0)) { const bd = d * A.burnPct * (1 + ((raw.incDot || 0) + (raw.incFire || 0) * .5) / 100) * (st.burnMult || 1); if (bd > D.burnDps || D.burn <= 0) D.burnDps = bd; D.burn = A.burnDur * (st.ailDurMult || st.durMult); }
        else if (el === 'light' && rng() * 100 < A.shockChance + (raw.shockChance || 0)) D.shock = A.shockDur * (st.ailDurMult || st.durMult);
        else if (el === 'cold' && raw.ks_prism && rng() * 100 < A.shockChance + (raw.shockChance || 0)) D.shock = A.shockDur * (st.ailDurMult || st.durMult);   // Hoarlight Prism: cold may shock
        // Arc Lash (js/treefx.js): a crit jumps to one more enemy for 35% of the hit, as lightning (a fixed number: no crit, no jump)
        if (raw.ks_arcLash && r.crit && nT > 1) { const j = (i + 1) % nT, J = dum[j]; let a = d * .35 * cm * (1 - (o.res || 0) / 100); if (J.shock > 0) a *= 1 + A.shockAmp * (1 + (raw.shockEffect || 0) / 100); a = Math.max(1, Math.round(a)); dealt += a;
          if (rng() * 100 < A.shockChance + (raw.shockChance || 0)) J.shock = A.shockDur * (st.ailDurMult || st.durMult); const la = a * (st.leech || 0) / 100; if (la > 0) tot.leech += heal(Math.min(la, st.maxLife * .05)); }
        const a = skl.params && skl.params.ail; if (a) { if (a.burn && rng() * 100 < a.burn) { D.burnDps = Math.max(D.burnDps, d * A.burnPct * (st.burnMult || 1)); D.burn = A.burnDur * (st.ailDurMult || st.durMult); } if (a.shock && rng() * 100 < a.shock) D.shock = A.shockDur * (st.ailDurMult || st.durMult); }
        const cap = st.maxLife * .05, le = d * ((st.leech || 0) + (el === 'shadow' ? A.shadowLeech : 0)) / 100; if (le > 0) tot.leech += heal(Math.min(le, cap));
        if (skl.params && skl.params.leech) tot.leech += heal(Math.min(d * skl.params.leech / 100, cap)); }
      return dealt; };
    // measured geometry (js/data/dps_geo.js, tools/dps_check.js calibrate): how much of what this model expects a skill really lands in the
    // game - [on one boss-sized target, per target in a pack of 3]. Fans that spread at close aim, fuses, arrow scatter, boomerangs coming back...
    // + rifts on the bar (auto-cast across the line of fire, js/skills_more.js): x their measured factor for this skill (LW.DPS_GEO_RIFT)
    const pick = T => nT <= 1 ? T[0] : nT >= 3 ? T[1] : (T[0] + T[1]) / 2;
    const geo = skl => { if (o.noGeo) return 1; let m = 1; const T = LW.DPS_GEO && LW.DPS_GEO[skl.id]; if (T) m *= pick(T);
      if (riftsOn.length && LW.DPS_GEO_RIFT) { const GR = LW.DPS_GEO_RIFT, pair = riftsOn.length === 2 && GR[riftsOn.slice().sort().join('+')];   // two rifts: their measured pair
        if (pair) { if (pair[skl.id]) m *= pick(pair[skl.id]); } else for (const rf of riftsOn) { const F = GR[rf] && GR[rf][skl.id]; if (F) m *= pick(F); } } return m; };
    // curses are .6 as strong on bosses (js/skills_more.js applyCurse); one target = a boss unless opts.boss says otherwise
    const bossT = o.boss !== undefined ? !!o.boss : nT <= 1;
    const curseMult = skl => { let m = 1; for (const e of em) if (e.k === 'curse') { const f = (1 + (st.raw.curseEffect || 0) / 100) * (bossT ? .6 : 1), ef = e.eff; m *= 1 + (ef.taken || 0) * f / 100; if ((skl.tags || []).includes('minion')) m *= 1 + (ef.minionTaken || 0) * f / 100; } return m; };
    const chanT = s => s.params.maxT / st.castMult;   // channelling speed is cast speed
    const deal = (d, src) => { tot.all += d; tot[src] += d; bucket += d; if (firstStarve < 0) burstDmg += d; };
    const nProj = c => (c || 1) + (st.raw.projCount || 0);
    const srcOf = s => s.primary ? 'primary' : LASTING[s.kind] ? 'lasting' : 'main';
    // ---- per kind: what one cast (or echo) does
    const fire = (s, isEcho, isClone) => { const pr = s.params || {}, h = B.skillHit(s, st, ctx()), src = srcOf(s), dur = (pr.dur || 0) * st.durMult;
      const tgt = (s.tags || []).includes('area') ? nT : Math.min(nT, 1 + (pr.pierce || 0) + (st.raw.pierce || 0) + (pr.chain || 0) + (st.raw.chain || 0));
      switch (s.kind) {
        case 'proj': deal(hitN(h, (s.hits || 1) * nProj(pr.count) / (pr.count || 1), tgt, s), src); break;
        case 'cone': case 'grenade': deal(hitN(h, s.hits || 1, nT, s), src); break;
        // Storm Rain (js/skills_storm.js): +2 arrows per extra projectile; the arrows spread over r x area while each one's hitbox only
        // grows with sqrt(area), so more area lands fewer arrows on one body (the measured geometry is at area x1)
        case 'arrowrain': { const am = st.areaMult, er = .32 * (bossT ? B.RAR.size[3] : B.RAR.size[0]), cov = a => Math.min(1, ((pr.hitR * Math.sqrt(a) + er) / (pr.r * a)) ** 2);
          deal(hitN(h, (s.hits || 1) * (pr.count + 2 * (st.raw.projCount || 0)) / pr.count * cov(am) / cov(1), nT, s), src); break; }
        case 'arc': { let m = s.hits || 1; for (let i = 0; i < Math.min(nT, 1 + pr.chain + (st.raw.chain || 0)); i++) { deal(hitN(h, m, 1, s, i), src); m *= pr.falloff; } break; }
        case 'nova': { const n = pr.pulses || s.hits || 1; for (let i = 0; i < n; i++) em.push({ k: 'once', t: (pr.gap || 0) * i, hit: h, mult: 1, tg: nT, sk: s, src }); break; }
        case 'target': { const n = pr.count || 1; for (let i = 0; i < n; i++) em.push({ k: 'once', t: (pr.delay || 0) + (pr.gap || 0) * i, hit: h, mult: 1, tg: nT, sk: s, src }); break; }
        case 'zone': em.push({ k: 'pool', id: s.id, t: dur, every: pr.tick, acc: 0, hit: h, mult: pr.tick, tg: nT, sk: s, src }); break;
        case 'beam': { for (let i = em.length - 1; i >= 0; i--) if (em[i].id === s.id) em.splice(i, 1);
          em.push({ k: 'single', id: s.id, t: dur, every: pr.tick, acc: 0, hit: h, mult: 1, tg: 1, sk: s, src }); break; }
        case 'plague': { for (let i = em.length - 1; i >= 0; i--) if (em[i].id === s.id) em.splice(i, 1);
          em.push({ k: 'single', id: s.id, t: dur, every: pr.tick, acc: 0, hit: h, mult: pr.tick, tg: nT, sk: s, src }); break; }   // it spreads: assume every target rots
        case 'boomerang': deal(hitN(h, (s.hits || 1) * nProj(1), nT, s), src); break;
        case 'channel': if (pr.mode === 'gun') { deal(hitN(h, nProj(pr.count) / (pr.count || 1), tgt, s), src); break; }
          if (pr.mode === 'flame') { deal(hitN(h, .85, nT, s), src); break; }   // one lick, mostly in the sweet spot (x.4 stem .. x1 .. x.3 tip)
          if (pr.mode === 'globe') { if (isEcho) break;   // Twice Told repeats each snowball (below), not the globe
            for (let i = em.length - 1; i >= 0; i--) if (em[i].id === s.id) em.splice(i, 1);
            const tg = Math.min(nT, 3), T0 = chanT(s);   // a full charge; then a snowball every 1 / rate s, the burst catching up to 3
            em.push({ k: 'globe', id: s.id, t: T0 + pr.perStage * pr.stages * st.durMult, every: 1 / pr.rate, acc: 1 / pr.rate - T0, hit: h,
              mult: (pr.blast + pr.graze / tg) * nProj(pr.count) * (1 + echoN()), tg, sk: s, src }); break; }
          em.push({ k: 'once', t: chanT(s), hit: B.skillHit(s, st, ctx(), pr.maxMul),   // full charge (the curve only punishes early releases)
           mult: 1, tg: s.params.mode === 'blast' ? nT : Math.min(nT, 3), sk: s, src }); break;
        case 'minion': { if (pr.ai === 'decoy') break; const mine = em.filter(e => e.id === s.id), max = pr.noLimit ? pr.cap : (pr.max || 1) + (st.raw.minionCount || 0); if (mine.length >= max) em.splice(em.indexOf(mine[0]), 1);
          const sk0 = pr.ai === 'skull';   // a skull bites after its spawn delay (.2-.6 s) + ~.3 s of flight, then every `rate`; each skull picks one dummy
          em.push({ k: 'wisp', id: s.id, t: pr.dur ? dur : 1e9, every: pr.rate, acc: sk0 ? pr.rate - (.5 + rng() * .4) : rng() * pr.rate, from: sk0 ? (tot.skulls = (tot.skulls || 0) + 1) % nT : 0, hit: h, mult: pr.ai === 'ranged' ? nProj(1) : 1, tg: pr.ai === 'slam' ? nT : 1, sk: s, src }); break; }
        case 'clone': { const mine = em.filter(e => e.id === s.id); if (mine.length >= pr.max + (st.raw.cloneCount || 0)) em.splice(em.indexOf(mine[0]), 1);
          em.push({ k: 'clone', id: s.id, t: dur, every: 1e9, acc: 0, echo: pr.echo }); break; }
        case 'curse': { for (let i = em.length - 1; i >= 0; i--) if (em[i].id === s.id) em.splice(i, 1); em.push({ k: 'curse', id: s.id, t: dur, every: 1e9, acc: 0, eff: pr.eff }); break; }
        case 'rift': { for (let i = em.length - 1; i >= 0; i--) if (em[i].id === s.id) em.splice(i, 1); em.push({ k: 'rift', id: s.id, t: dur, every: 1e9, acc: 0 }); break; }   // its effect: geo()
        case 'vortex': { const mine = em.filter(e => e.id === s.id); if (mine.length >= (pr.max || 1)) em.splice(em.indexOf(mine[0]), 1);
          em.push({ k: 'stack', id: s.id, t: dur, every: pr.tick, acc: 0, hit: h, mult: 1, tg: nT, sk: s, src }); break; }
        case 'heal': heal(st.maxLife * pr.pct); P.heal = { t: pr.dur, per: st.maxLife * (pr.regen || 0) / (pr.dur || 1) }; break;
        case 'buff': { if (pr.lifeCost) P.hp -= Math.min(P.hp - 1, P.hp * pr.lifeCost); buffs = buffs.filter(x => x.id !== s.id); buffs.push({ id: s.id, t: (pr.dur || 0) * st.durMult, stats: pr.stats || {} }); rederive(); break; }
      }
      if (isEcho) tot.echoes++;
      // clones repeat a cast (js/skills_more.js K.hooks.cast / cloneRepeat), not its Twice Told / Echo Bell repeats (those re-run the kind directly)
      if (!isClone && !isEcho && s.elem === 'shadow' && s.dmg && !NOECHO[s.kind] && s.kind !== 'beam' && s.kind !== 'vortex') for (const c of em.filter(e => e.k === 'clone')) fire(Object.assign({}, s, { dmg: s.dmg * c.echo }), false, true); };
    // ---- bar
    const bar = (o.bar || b.bar || []).filter(Boolean).filter(id => S[id] && S[id].unlock <= b.lvl);
    const prim = o.primary !== undefined ? o.primary : bar.find(id => S[id].primary) || null;   // primaries may sit in any slot; a mana skill in slot 0 is not a primary
    const main = o.main || null;
    const riftsOn = o.rifts === false ? [] : [...new Set(bar.filter(id => S[id].kind === 'rift'))];
    const maintain = bar.filter(id => !S[id].primary && id !== main && (LASTING[S[id].kind] && S[id].kind !== 'zone' && S[id].dmg && S[id].params.ai !== 'decoy' || S[id].kind === 'clone' || S[id].kind === 'curse' || globe(S[id]) || riftsOn.includes(id)));   // ground zones stack: they are a 'main' (spammed), not kept up
    const util = o.utility === false ? [] : bar.filter(id => !S[id].primary && (S[id].kind === 'buff' || S[id].kind === 'heal'));
    // permanent minions follow you between zones: assume they are already out
    for (const id of maintain) if (S[id].kind === 'minion' && !S[id].params.dur) { const s = sk(id), max = (s.params.max || 1) + (st.raw.minionCount || 0); for (let i = 0; i < max; i++) fire(s); }
    const cost = s => B.skillCost(s, st);
    const canPay = c => o.infinite || !c || (blood() ? P.hp - c >= Math.max(1, (o.floor || 0) * st.maxLife) : P.mp >= c);
    const pay = c => { if (!c) return; tot.spent += c; if (o.infinite) return; if (blood()) P.hp = Math.max(1, P.hp - c); else P.mp -= c; };
    const wantLasting = id => { const s = S[id], mine = em.filter(e => e.id === id), lock = (s.cast || 0) / st.castMult;
      if (s.kind === 'minion') return s.params.noLimit ? mine.length < 6 : mine.length < (s.params.max || 1) + (st.raw.minionCount || 0);
      if (s.kind === 'clone') return mine.length < s.params.max + (st.raw.cloneCount || 0) || mine.some(e => e.t <= lock + .1);
      if (SINGLE[s.kind] || s.kind === 'rift') return !mine.length || mine[0].t <= lock + .1;
      const max = s.params.max || 1; return mine.length < max || mine.some(e => e.t <= lock + .1); };
    const gun = s => s.kind === 'channel' && (s.params.mode === 'gun' || s.params.mode === 'flame');   // per-shot priced channels (Flamethrower: maxMul 1)
    function globe(s) { return s.kind === 'channel' && s.params.mode === 'globe'; }   // Snowglobe: charged, then kept up like a lasting skill
    const tryCast = (id, starveCounts) => { const s = sk(id), c = gun(s) ? B.manaCost(B.skillLevel(st, s)) * s.params.shot * st.costMult * (st.raw.ks_echo ? 1.5 : 1) : cost(s); if ((P.cd[id] || 0) > 0) return false;
      if (!canPay(c)) { if (starveCounts) { tot.starved++; if (firstStarve < 0) firstStarve = t; } return false; }
      pay(c); tot.casts++; fire(s); if (s.cd) P.cd[id] = s.cd;
      // the lock carries the last step's overshoot (lockT is <= 0 here), so a lock that isn't a whole number of dt steps isn't rounded UP to one:
      // at dt .02 a gatling at 14 darts/s (.071 s) would fire every .08 s (12.5/s), and cast speed would only count in jumps
      let L = s.cast && s.kind !== 'rift' ? s.cast / st.castMult : 0;   // a rift's cast time is inside its measured factor
      if (gun(s)) L = 1 / (s.params.rate0 * s.params.maxMul * st.castMult);
      else if (s.kind === 'channel') { const T = chanT(s); pay(B.manaCost(B.skillLevel(st, s)) * s.params.drain * st.costMult * s.params.maxT / st.castMult); L = T + s.cast / st.castMult; }
      if (L) P.lockT = Math.max(P.lockT, -dt) + L;
      if (echoN() && !NOECHO[s.kind] && !(s.tags || []).includes('move')) for (let i = 1; i <= echoN(); i++) echoQ.push({ t: .35 * i, s });
      return true; };
    let t = 0, sec = 0;
    for (let step = 0; t < T; step++, t += dt) {
      // regen / heal over time / buffs / cooldowns
      const r0 = P.hp; tot.healPot += st.lifeRegen * dt; P.hp = Math.min(st.maxLife, P.hp + st.lifeRegen * dt); if (P.heal && P.heal.t > 0) { P.heal.t -= dt; heal(P.heal.per * dt); } tot.regen += P.hp - r0;
      P.mp = Math.min(st.maxMana, P.mp + st.manaRegen * dt);
      if (o.killsPerSec) { const k = o.killsPerSec * dt; heal(st.lifeOnKill * k); P.mp = Math.min(st.maxMana, P.mp + st.manaOnKill * k); }
      if (buffs.length) { let ch = false; for (const x of buffs) if ((x.t -= dt) <= 0) ch = true; if (ch) { buffs = buffs.filter(x => x.t > 0); rederive(); } }
      for (const id in P.cd) P.cd[id] -= dt; P.lockT -= dt; P.castT -= dt;
      // decisions: utility -> maintain lasting -> main -> primary
      if (P.lockT <= 0) {
        let cast = false;
        for (const id of util) { const s = S[id]; if ((P.cd[id] || 0) > 0) continue; if (s.kind === 'heal' && P.hp > st.maxLife * .7) continue; if (tryCast(id, false)) { cast = true; break; } }
        if (!cast) for (const id of maintain) if (wantLasting(id) && tryCast(id, true)) { cast = true; break; }
        if (!cast && main && (!LASTING[S[main].kind] && !globe(S[main]) || S[main].kind === 'zone' || S[main].params.noLimit || wantLasting(main))) { cast = tryCast(main, true); if (cast && gun(S[main])) while (P.lockT <= 0 && tryCast(main, true)); }   // a gatling faster than 1 / dt fires several darts a step; noLimit minions (skulls) as the main: spammed
        if (!cast && prim && P.castT <= 0) { fire(sk(prim)); P.castT = Math.max(P.castT, -dt) + (S[prim].cast || B.PRIMARY_CAST) / st.castMult; }
      }
      // echoes
      for (let i = echoQ.length - 1; i >= 0; i--) if ((echoQ[i].t -= dt) <= 0) { const q = echoQ.splice(i, 1)[0]; fire(q.s, true); }
      // emitters
      let pools = 0;
      for (let i = em.length - 1; i >= 0; i--) { const e = em[i];
        if (e.k === 'once') { if ((e.t -= dt) <= 0) { deal(hitN(e.hit, e.mult, e.tg, e.sk), e.src); em.splice(i, 1); } continue; }
        if (e.k === 'pool' || e.k === 'stack' || e.k === 'turret') pools++;
        e.acc += dt; while (e.acc >= e.every) { e.acc -= e.every; deal(hitN(e.hit, e.mult, e.tg, e.sk, e.from || 0), e.src); }
        if ((e.t -= dt) <= 0) em.splice(i, 1); }
      maxPools = Math.max(maxPools, pools); if (t > T / 2) { poolAcc += pools; poolN++; }
      // ailments
      for (const D of dum) { if (D.burn > 0) { D.burn -= dt; deal(D.burnDps * dt, 'burn'); } if (D.shock > 0) D.shock -= dt; }
      if (t + dt >= sec + 1) { curve.push(Math.round(bucket)); resCurve.push(Math.round(100 * (blood() ? P.hp / st.maxLife : P.mp / st.maxMana))); poolsCurve.push(pools); bucket = 0; sec++; }
    }
    // steady state = last third
    const tail = curve.slice(Math.floor(curve.length * 2 / 3)), steady = tail.reduce((a, v) => a + v, 0) / Math.max(1, tail.length);
    return { steady, total: tot, firstStarve, burstDmg: Math.round(burstDmg), maxPools, avgPools: +(poolAcc / Math.max(1, poolN)).toFixed(1), curve, resCurve, poolsCurve, blood: blood(), st, T };
  };

  // ---------------------------------------------------------- analyze a build: every rotation
  // -> { st, ehp, rows:[{main, max, sustained, sustainable, net, burstT, burstDmg, maxPools, avgPools, curve, resCurve, poolsCurve}], best, primary }
  DL.analyze = (b, o = {}) => {
    const S = SK(), bar = (o.bar || b.bar || []).filter(id => id && S[id] && S[id].unlock <= b.lvl), rows = [];
    const mains = [null].concat(bar.filter(id => !S[id].primary && DL.isDamage(id) && (S[id].kind !== 'minion' || S[id].params.noLimit) && !SINGLE[S[id].kind]));   // storm skulls can be the spammed main
    const T = o.T || 120;
    for (const main of mains) rows.push(DL.row(b, main, Object.assign({}, o, { bar, T })));
    const st = DL.sheet(b, o.extra);
    let best = rows[0]; for (const r of rows) if (r.sustained > best.sustained) best = r;
    return { st, ehp: DL.ehp(st, o.areaLvl || b.lvl), rows, best, opts: { targets: o.targets || 1, res: o.res || 0, moving: !!o.moving, utility: o.utility !== false, floor: o.floor || 0 } };
  };
  // one rotation (main = skill id spammed, or null = primary only); o.bar = the usable bar, o.T = sim length. Also used by js/lootfilter.js.
  DL.row = (b, main, o) => { const bar = o.bar, T = o.T || 120;
      const base = Object.assign({}, o, { main, bar, T });
      const mx = DL.sim(b, Object.assign({}, base, { infinite: true, T: Math.min(T, 60) }));
      const lim = DL.sim(b, base);
      const per = Math.max(1, mx.T), spendRate = mx.total.spent / per;
      // net resource / s at full spam: gains (regen; for blood magic all life gained before the max-life clamp: regen + leech + heals) - spending. Measured on the infinite run.
      const gain = mx.blood ? mx.total.healPot / per : mx.st.manaRegen + (o.killsPerSec || 0) * mx.st.manaOnKill;
      const net = gain - spendRate, sustainable = lim.firstStarve < 0 || net >= 0;
      return { main, max: Math.round(mx.steady), sustained: Math.round(sustainable ? mx.steady : lim.steady), sustainable, net: +net.toFixed(1),
        burstT: lim.firstStarve < 0 ? null : +lim.firstStarve.toFixed(1), burstDmg: lim.firstStarve < 0 ? null : lim.burstDmg, maxPools: mx.maxPools, avgPools: mx.avgPools,
        curve: lim.curve, resCurve: lim.resCurve, poolsCurve: lim.poolsCurve, maxCurve: mx.curve, casts: lim.total.casts, echoes: lim.total.echoes, leechPerSec: +(lim.total.leech / lim.T).toFixed(1), blood: lim.blood }; };
  // ---------------------------------------------------------- replay a recorded run (LW.Run log) under the CURRENT data (+ whatever patches were applied)
  // For every recorded build: recompute DpsLab.summary now and compare to what was recorded. Then per area / boss fight:
  //   bossNow  = recorded meet->kill time x (boss life now / then) / (sustained dps now / then)
  //   areaNow  = walking time + combat time x (monster life ratio) / (dps ratio), where combat time = damage you dealt there / your sustained dps
  //   survival = hits to die per element now vs then, and the worst 10 s of damage you took as a share of your effective hp pool
  // flags: anything that moved by more than `tol` (default 15%), or a rotation that stopped (or started) being sustainable.
  DL.replay = (run, o = {}) => {
    const B = Bal(), tol = o.tol == null ? .15 : o.tol, items = run.items || {}, out = { builds: [], areas: [], bosses: [], flags: [] };
    const resolve = b => { const eq = {}; for (const s in b.equip) eq[s] = items[b.equip[s]]; return Object.assign({}, b, { equip: eq }); };
    const sopts = Object.assign({ T: 60, dt: .05 }, o.lab || {});
    run.builds.forEach((b, i) => { const area = run.areas.filter(a => a.t0 <= b.t).pop(), L = area ? area.zlvl : b.lvl;
      let now; try { now = DL.summary(resolve(b), Object.assign({ areaLvl: L }, sopts)); } catch (e) { now = { err: String(e) }; }
      out.builds.push({ i, t: b.t, lvl: b.lvl, zid: b.zid, rec: b.sum || {}, now }); });
    const sus = s => Math.max(1, (s && s.sustained) || 1);
    // time-weighted ratios over the builds active inside [t0, t1]
    const at = t => { let r = out.builds[0]; for (const x of out.builds) if (x.t <= t) r = x; return r; };
    const seg = (t0, t1, f) => { const bs = out.builds; if (t1 - t0 < 1e-3) return f(at(t0)); let acc = 0, w = 0;
      for (let i = 0; i < bs.length; i++) { const a = Math.max(t0, bs[i].t), z = Math.min(t1, i + 1 < bs.length ? bs[i + 1].t : Infinity); if (z > a) { acc += f(bs[i]) * (z - a); w += z - a; } }
      return w ? acc / w : f(at(t0)); };
    const dpsR = (t0, t1) => seg(t0, t1, x => sus(x.now) / sus(x.rec));
    const EL = ['phys', 'fire', 'cold', 'light', 'shadow'];
    for (const a of run.areas) { if (a.camp) continue; const dur = a.dur != null ? a.dur : run.t - a.t0, t1 = a.t0 + dur, cv = a.curves || {};
      const lifeR = cv.mLife ? B.mLife(a.zlvl) / cv.mLife : 1, dmgR = cv.mDmg ? B.mDmg(a.zlvl) / cv.mDmg : 1, dr = dpsR(a.t0, t1), b0 = at(a.t0);
      const combat = Math.min(dur, (a.dealt || 0) / sus(b0.rec)), walk = dur - combat, now = walk + combat * lifeR / dr;
      // survival: element mix of the damage taken there
      const tk = a.taken || {}, tot = EL.reduce((s, e) => s + ((tk[e] || [])[1] || 0), 0);
      let ehpR = 1; if (tot > 0 && b0.rec.ehp && b0.now.ehp) { ehpR = 0; for (const e of EL) { const w = ((tk[e] || [])[1] || 0) / tot; if (w) ehpR += w * b0.now.ehp[e] / Math.max(1, b0.rec.ehp[e]); } }
      const peak = Math.max(0, ...run.samples.filter(s => s.area === a.i).map(s => s.taken)), poolRec = b0.rec.ehp ? b0.rec.ehp.pool : 0;
      const r = { i: a.i, zid: a.zid, act: a.act, zlvl: a.zlvl, lvl: a.lvl0, dur, now: +now.toFixed(1), change: now / Math.max(.1, dur) - 1, dpsRatio: +dr.toFixed(3), lifeRatio: +lifeR.toFixed(3), dmgRatio: +dmgR.toFixed(3),
        ehpRatio: +ehpR.toFixed(3), peakRec: poolRec ? +(peak / poolRec).toFixed(2) : null, peakNow: poolRec ? +(peak * dmgR / ehpR / poolRec).toFixed(2) : null, deaths: a.deaths, layout: a.layout };
      out.areas.push(r);
      if (Math.abs(r.change) > tol) out.flags.push({ kind: 'area', i: a.i, zid: a.zid, msg: 'clear time ' + dur.toFixed(0) + 's -> ' + now.toFixed(0) + 's (' + (r.change > 0 ? '+' : '') + Math.round(r.change * 100) + '%)' });
      if (ehpR / dmgR < 1 - tol) out.flags.push({ kind: 'survival', i: a.i, zid: a.zid, msg: 'effective hp vs the damage you took there ' + Math.round((ehpR / dmgR - 1) * 100) + '%' + (r.peakNow > 1 ? ' - your worst 10 s would now be ' + Math.round(r.peakNow * 100) + '% of your pool' : '') }); }
    for (const f of run.bosses) { if (f.kill == null) continue; const area = run.areas[f.area] || {}, cv = area.curves || {}, b0 = at(f.meet);
      const lifeR = cv.bossLife ? B.bossLife(f.zlvl) / cv.bossLife : 1, dr = dpsR(f.meet, f.kill), now = f.dur * lifeR / dr;
      const theoRec = f.hp / sus(b0.rec), theoNow = f.hp * lifeR / sus(b0.now);
      const r = { id: f.id, zid: f.zid, mini: f.mini, lvl: f.lvl, zlvl: f.zlvl, dur: f.dur, now: +now.toFixed(1), change: now / Math.max(.1, f.dur) - 1, theoRec: +theoRec.toFixed(1), theoNow: +theoNow.toFixed(1), deaths: f.deaths, dpsRatio: +dr.toFixed(3), lifeRatio: +lifeR.toFixed(3) };
      out.bosses.push(r);
      if (Math.abs(r.change) > tol) out.flags.push({ kind: 'boss', id: f.id, zid: f.zid, msg: (f.mini ? 'mini ' : 'boss ') + f.id + ' ' + f.dur.toFixed(0) + 's -> ' + now.toFixed(0) + 's (' + (r.change > 0 ? '+' : '') + Math.round(r.change * 100) + '%)' }); }
    for (const x of out.builds) if (x.rec.sustainable != null && x.now.sustainable != null && x.rec.sustainable !== x.now.sustainable)
      out.flags.push({ kind: 'sustain', t: x.t, msg: 'build #' + x.i + ' (lvl ' + x.lvl + ') ' + (x.now.sustainable ? 'now never runs dry' : 'now runs dry (' + x.now.burstT + 's from full)') });
    return out; };
  // compact numbers for logs: {max, sustained, sustainable, burstT, main, primaryOnly, ehp:{...}}
  DL.summary = (b, o = {}) => { const a = DL.analyze(b, Object.assign({ T: 60, dt: .05 }, o)), bst = a.best, e = a.ehp;
    return { main: bst.main, max: bst.max, sustained: bst.sustained, sustainable: bst.sustainable, burstT: bst.burstT, net: bst.net, pools: bst.maxPools, primaryOnly: a.rows[0].sustained,
      ehp: { phys: e.phys, fire: e.fire, cold: e.cold, light: e.light, shadow: e.shadow, pool: Math.round(e.pool) }, life: a.st.maxLife, ward: a.st.maxWard, mana: a.st.maxMana,
      res: a.st.res, armour: a.st.armour, manaRegen: +a.st.manaRegen.toFixed(1), lifeRegen: +a.st.lifeRegen.toFixed(1) }; };
})();
