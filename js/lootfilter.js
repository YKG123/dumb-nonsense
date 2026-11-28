'use strict';
// ============================================================ LW.Loot — the "advanced" loot filter (Options > Loot filter)
// LW.opts.upFilter: 0 off | 1 potential upgrades (the item raises move speed, average effective HP OR sustained DPS)
//                   | 2 strict upgrades (raises at least one of them and lowers none)
// LW.opts.upSkill:  the skill whose sustained DPS is checked (a damage skill on the bar; default / missing = the primary).
// Each item is judged by swapping it into its slot on the live build (LW.DpsLab: sheet, ehp averaged over the five elements, one
// rotation sim). Results are cached per item until the build changes, and judging runs on a per-frame time budget (Loot.tick), so a
// boss shower of drops never hitches: an item not judged yet is "pending" (not auto-picked, label hidden until it is).
// Maps always pass; items you are too low level to wear are judged as if worn (you will level into them). Rarity filter (opts.lootMin) applies on top.
// Uniques this character doesn't have (not equipped, in the bag or in the stash) always pass.
(function () {
  const L = LW.Loot = {}, cache = new WeakMap(), queue = [], EPS = .005, T = 60;
  let sig = null, sigN = 0, base = null;
  const G = () => LW.G, EL = ['phys', 'fire', 'cold', 'light', 'shadow'];
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  // the skill checked: opts.upSkill if it is a damage skill on the bar, else the primary (bar[0]). Sim main = null for the primary.
  L.choices = () => { const p = G().p, S = LW.SKILLS; return p ? p.bar.filter((id, i) => id && S[id] && LW.Skills.known(id) && (i === 0 || (LW.DpsLab.isDamage(id) && !S[id].primary))) : []; };
  L.skill = () => { const c = L.choices(), w = LW.opts.upSkill; return c.includes(w) ? w : c[0] || null; };
  const mainOf = id => { const p = G().p; return !id || id === p.bar[0] || (LW.SKILLS[id] && LW.SKILLS[id].primary) ? null : id; };

  const build = equip => { const g = G(), p = g.p, pst = g.zone && g.zone.map && g.zone.pstats ? [g.zone.pstats] : [];
    return { lvl: p.lvl, equip, tree: p.tree, bar: p.bar, resPen: LW.Game.resPenalty(), extra: pst }; };
  // move speed, average effective hp, sustained dps of the chosen rotation for one build
  const measure = b => { const DL = LW.DpsLab, g = G(), st = DL.sheet(b, b.extra), e = DL.ehp(st, g.zone ? LW.Game.zoneLvl(g.zone) : b.lvl), S = LW.SKILLS;
    const bar = (b.bar || []).filter(id => id && S[id] && S[id].unlock <= b.lvl), r = DL.row(b, mainOf(L.skill()), { bar, T });
    return { ms: st.moveSpeed, ehp: EL.reduce((a, el) => a + e[el], 0) / EL.length, dps: r.sustained }; };

  // build signature (checked every 15 frames): any change drops every cached verdict
  const curSig = () => { if (sigN-- > 0 && sig) return sig; sigN = 15; const g = G(), p = g.p;
    const s = [p.lvl, p.bar.join(), JSON.stringify(p.tree), JSON.stringify(p.equip), LW.Game.resPenalty(), g.zone && g.zone.map ? JSON.stringify(g.zone.pstats || null) : '', L.skill(), g.zone ? LW.Game.zoneLvl(g.zone) : 0].join('|');
    if (s !== sig) { sig = s; base = null; } return sig; };

  const judge = it => { const p = G().p; if (!base) base = measure(build(p.equip));
    const eq = Object.assign({}, p.equip); eq[LW.Game.equipSlotFor(it)] = it; const m = measure(build(eq)), B = base;
    const d = k => (m[k] - B[k]) / Math.max(1e-6, Math.abs(B[k])), up = ['ms', 'ehp', 'dps'].some(k => d(k) > EPS), down = ['ms', 'ehp', 'dps'].some(k => d(k) < -EPS);
    return { up, strict: up && !down, m }; };

  // verdict for an item: { up, strict } or null while pending (queued for judging)
  L.verdict = it => { const s = curSig(), c = cache.get(it); if (c && c.sig === s) return c.v; if (!queue.includes(it)) queue.push(it); return null; };
  // ---- uniques you don't have: not equipped, not in the bag, not in the stash this character uses (hardcore has its own).
  // The set of owned unique ids is rebuilt at most once per frame.
  let ownT = -1, own = null;
  L.owned = uq => { const g = G(), p = g.p; if (!own || ownT !== g.t) { ownT = g.t; own = new Set(); const add = it => { if (it && it.uq) own.add(it.uq); };
      Object.values(p.equip || {}).forEach(add); (p.bag || []).forEach(add); const st = LW.Stash && LW.Stash.get(); if (st) for (const tab of st.tabs) tab.forEach(add); }
    return own.has(uq); };
  // does the item pass the filter? true / false, or null = not judged yet. Maps, non-equipment and uniques you don't own always pass;
  // rarity is NOT checked here.
  L.pass = it => { const md = LW.opts.upFilter || 0; if (!md || !it || it.map || !it.slot || !G().p) return true; if (it.uq && !L.owned(it.uq)) return true; const v = L.verdict(it); return v ? (md === 2 ? v.strict : v.up) : null; };
  // the whole pickup rule (rarity + upgrade filter): null = pending
  L.wanted = it => { if (!it) return false; if (it.map) return true; if (it.rar < (LW.opts.lootMin || 0)) return false; return L.pass(it); };

  // judge queued items, ~5 ms per frame; only items still on the ground (or anywhere) that are asked about get queued
  L.tick = () => { if (!queue.length || !LW.opts.upFilter || !G().p) { queue.length = 0; return; } const s = curSig(), t0 = now();
    while (queue.length && now() - t0 < 5) { const it = queue.shift(), c = cache.get(it); if (c && c.sig === s) continue;
      try { cache.set(it, { sig: s, v: judge(it) }); } catch (e) { console.warn('loot filter', e); cache.set(it, { sig: s, v: { up: true, strict: true } }); } } };
})();
