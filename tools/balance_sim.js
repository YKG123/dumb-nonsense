#!/usr/bin/env node
// Campaign balance simulation (no DOM).   usage: node tools/balance_sim.js [--verbose]
// Walks the zone chain basin -> a8boss2 killing everything once (no farming), and per zone reports:
//   player level on entry vs zone level, TTK of a normal / rare monster with the primary spell, boss TTK, hits to die.
// Env: WALK=file.json reuses saved layout_lab --stats output; XPF=a,b,c tries xpToNext = mXp(L) x (a + bL + cL^2) (used to fit the curve).
// "Average build": gear = mean stats of magic/rare items rolled at ilvl (L-2) for every slot, tree points spent along the
// fire + hearth wings (a focused, unremarkable build), ember bolt + two mana skills on a regen-limited rotation (~ +40-60% dps, see skills.js).
'use strict';
const path = require('path'), root = path.resolve(__dirname, '..');
global.window = global;
const merge = (d, s) => { for (const k in s) { if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k])) merge(d[k] = d[k] || {}, s[k]); else d[k] = s[k]; } return d; };
global.LW = { TEXT: {}, addText(s, d) { merge(d || LW.TEXT, s); }, SPR: {}, Sprites: { reg() { } }, wpick: (l) => l[0][0] };
for (const f of ['js/data/balance.js', 'js/text/en_items.js', 'js/data/items.js', 'js/data/skills.js', 'js/data/tree.js', 'js/data/mods.js', 'js/data/act_basin.js', 'js/data/act_ship.js', 'js/data/act_suburbs.js', 'js/data/act_sky.js', 'js/data/act_kingdom.js', 'js/data/act_frostfang.js', 'js/data/act_underdeep.js', 'js/data/act_pandemonium.js', 'js/data/act_wedding.js', 'js/data/act_prison.js', 'js/data/act_pantheon.js', 'js/data/act_beastking.js', 'js/data/act_timeoff.js', 'js/data/act_bloodrun.js', 'js/data/bosses_signature.js', 'js/data/foes_maps1.js', 'js/data/foes_maps2.js', 'js/data/foes_maps3.js', 'js/data/foes_maps4.js', 'js/data/foes_maps5.js', 'js/items.js']) require(path.join(root, f));
const B = LW.Bal, I = LW.Items, D = LW.ITEMDATA, Z = LW.ZONES, E = LW.ENEMIES, BO = LW.BOSSES, S = LW.SKILLS, T = LW.TREE.nodes;
const VERB = process.argv.includes('--verbose');
const SEED = 7; let seed = SEED; Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---------------------------------------------------------------- average gear
const gearCache = {}, PICK = +(process.argv.find(a => a.startsWith('--pick=')) || '--pick=10').slice(7);
// a player keeps the best of PICK drops per slot, judged by ember dps x sqrt(life) on an otherwise naked sheet
function avgGear(ilvl) { ilvl = Math.max(1, Math.round(ilvl)); if (gearCache[ilvl]) return gearCache[ilvl]; const N = 24, sum = {};
  const score = s => { const st = B.derive(ilvl, B.aggregate([s])); return B.skillDps(S.ember, st) * Math.sqrt(st.maxLife + st.maxWard * .5) * (1 + (st.res.fire + st.res.cold + st.res.light + st.res.shadow) / 400); };
  for (const slot of D.equip) { const sl = slot.startsWith('ring') ? 'ring' : slot; for (let i = 0; i < N; i++) { let bs = null, bv = -1; for (let k = 0; k < PICK; k++) { const it = I.gen({ ilvl, slot: sl, rar: Math.random() < .6 ? 1 : 2 }), s = I.stats(it), v = score(s); if (v > bv) { bv = v; bs = s; } }
      for (const k in bs) if (!k.startsWith('ks_') && !k.startsWith('more')) sum[k] = (sum[k] || 0) + bs[k] / N; } }
  return gearCache[ilvl] = sum; }
// ---------------------------------------------------------------- tree: BFS along fire + hearth wings
function treeStats(pts) { const alloc = new Set(['start']), out = []; const pref = id => id.startsWith('fi_') ? 0 : id.startsWith('he_') ? 1 : 9;
  while (pts-- > 0) { const c = []; for (const id of alloc) for (const l of T[id].links) if (!alloc.has(l) && pref(l) < 9) c.push(l); if (!c.length) break;
    c.sort((a, b) => (T[a].kind === 'keystone') - (T[b].kind === 'keystone') || (alloc.size % 3 === 2 ? pref(b) - pref(a) : pref(a) - pref(b))); alloc.add(c[0]); }
  for (const id of alloc) out.push(T[id].stats); return out; }
function sheet(L, treePts) { return B.derive(L, B.aggregate([avgGear(L - 2), ...treeStats(treePts)])); }

// ---------------------------------------------------------------- per-zone monster averages
const zl = z => z.lvl;
function packAvg(z) { const t = z.packs.table, tw = t.reduce((a, b) => a + b[1], 0); let hp = 0, dmg = 0, xp = 0, phys = 0; const res = { fire: 0, cold: 0, light: 0, shadow: 0 };
  for (const [id, w] of t) { const e = E[id]; hp += (e.hp || 1) * w / tw; dmg += (e.dmg || 1) * w / tw; xp += (e.xp === undefined ? 1 : e.xp) * w / tw; for (const k in res) res[k] += ((e.res || {})[k] || 0) * w / tw; phys += (e.elem === 'phys' ? 1 : 0) * w / tw; }
  return { hp, dmg, xp, res, phys }; }
// best unlocked primary against a resist profile -> [skill id, effective dps]
const PRIM = Object.keys(S).filter(k => S[k].primary);
function best(st, L, res) { let b = null, bd = 0; for (const id of PRIM) { if (S[id].unlock > L) continue; const d = B.skillDps(S[id], st) * (1 - (res[S[id].elem] || 0) / 100); if (d > bd) { bd = d; b = id; } } return [b, bd]; }
const chain = []; { let c = 'basin'; while (c) { chain.push(c); c = Z[c].next; } }
// mean walkable tiles per zone instance, measured by building real layouts (tools/layout_lab.js --stats)
if (process.env.XPF) { const [a, b, c] = process.env.XPF.split(',').map(Number); B.xpToNext = L => Math.round(B.mXp(L) * (a + b * L + c * L * L) * B.xpGrow(L)); }
if (process.env.XPG) B.XP_GROW = +process.env.XPG;
const WALK = process.env.WALK ? JSON.parse(require('fs').readFileSync(process.env.WALK, 'utf8')) : JSON.parse(require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'layout_lab.js'), '--stats']).toString().trim().split('\n').pop());
// packs per instance and mean pack size, exactly as LW.Game spawns them
const zonePacks = z => { const lay = B.zoneLayout(z, 1, z.lvl), ps = B.packSize(z.lvl); return { n: Math.max(3, WALK[Object.keys(Z).find(k => Z[k] === z)] * lay.packDensity / 100), size: (ps[0] + ps[1]) / 2 }; };

let L = 1, xp = 0, actBossPts = 0; const rows = [], issues = [];
const gain = (n, mL) => { xp += n * B.xpScale(L, mL); while (L < B.MAXLVL && xp >= B.xpToNext(L)) { xp -= B.xpToNext(L); L++; } };
for (const id of chain) { const z = Z[id]; if (z.layout.type === 'camp') continue;
  const entry = L + xp / B.xpToNext(L), st = sheet(L, L - 1 + actBossPts), ember = S.ember, mL = zl(z);
  const r = { id, lvl: mL, entry: entry.toFixed(1), life: st.maxLife };
  if (z.packs) { const a = packAvg(z), mhp = B.mLife(mL) * a.hp, [sk, dps] = best(st, L, a.res); r.dps = Math.round(dps); r.sk = sk;
    r.ttkN = (mhp / dps).toFixed(2); r.ttkR = (mhp * B.RAR.life[2] / (dps * 1.6)).toFixed(1);
    const hit = B.mDmg(mL) * a.dmg, taken = a.phys * B.mitigate(hit, 'phys', st) + (1 - a.phys) * B.mitigate(hit, 'fire', st);
    r.hits = ((st.maxLife + st.maxWard) / taken).toFixed(1); r.mobs = Math.round(zonePacks(z).n * zonePacks(z).size);
    // kill the zone
    const { n, size } = zonePacks(z), perPack = size * a.xp * (1 + z.packs.magic * (B.RAR.xp[1] - 1)) + z.packs.rare * a.xp * (B.RAR.xp[2] - 1);
    const total = n * perPack; for (let k = 0; k < n; k++) gain(B.mXp(mL) * perPack, mL); r.xpZone = Math.round(total * B.mXp(mL)); }
  const bid = z.boss || z.mini; if (bid) { const b = BO[bid], bhp = B.bossLife(mL) * (b.hp || 1), [bsk, bd] = best(st, L, b.res || {});
    r.boss = bid; r.ttkB = Math.round(bhp / (bd * 1.6 * .8)); if (!r.sk) { r.sk = bsk; r.dps = Math.round(bd); } r.bossHit = (st.maxLife / B.mitigate(B.mDmg(mL) * (b.dmg || 1) * 2, b.elem, st)).toFixed(1);
    gain(B.mXp(mL) * B.RAR.xp[3] * (b.mini ? .35 : 1), mL); if (!b.mini) actBossPts++; }
  rows.push(r);
  if (Math.abs(entry - mL) > 1.01) issues.push(`${id}: entered at ${entry.toFixed(1)} vs zone ${mL}`);
  if (r.ttkN && (r.ttkN < .5 || r.ttkN > 1.2)) issues.push(`${id}: normal TTK ${r.ttkN}s`);
  if (r.hits && r.hits < 8) issues.push(`${id}: ${r.hits} hits to die`);
  if (r.boss && !BO[r.boss].mini && (r.ttkB < 60 || r.ttkB > 90)) issues.push(`${id}: boss TTK ${r.ttkB}s`);
}
const cols = ['id', 'lvl', 'entry', 'mobs', 'life', 'sk', 'dps', 'ttkN', 'ttkR', 'hits', 'xpZone', 'boss', 'ttkB', 'bossHit'];
console.log(cols.map(c => c.padStart(c === 'boss' ? 18 : c === 'sk' ? 13 : 7)).join(''));
for (const r of rows) console.log(cols.map(c => String(r[c] === undefined ? '-' : r[c]).padStart(c === 'boss' ? 18 : c === 'sk' ? 13 : 7)).join(''));
console.log(`\nfinal level ${L} (+${(xp / B.xpToNext(L) * 100).toFixed(0)}%)   ttkN = s per normal (primary only), ttkR = rare with skills, ttkB = boss s (skills, 80% uptime), hits = same-level normal hits to die, bossHit = boss 2x hits to die`);
console.log(issues.length ? 'OUT OF TARGET:\n  ' + issues.join('\n  ') : 'all targets met');
if (VERB) for (const L2 of [10, 20, 30, 40]) { const st = sheet(L2, L2 + 2), r = st.raw; console.log(L2, 'incFire+incDmg', Math.round((r.incFire || 0) + (r.incDamage || 0) + (r.incPrimary || 0) + (r.incProj || 0)), 'flatFire+All', Math.round((r.flatFire || 0) + (r.flatAll || 0)), 'spellBase', B.spellBase(L2).toFixed(0), 'incLife', r.incLife | 0, 'life', st.maxLife, 'cast', st.castMult.toFixed(2), 'crit', st.critChance.toFixed(0), st.critMulti, 'ember dps', B.skillDps(S.ember, st).toFixed(0), 'mLife', B.mLife(L2)); }
// --tune: suggest packs.n per zone so the player reaches the next zone's level (xp only; build-independent)
if (process.argv.includes('--tune')) { let tL = 1, tx = 0; const g2 = (n, mL) => { tx += n * B.xpScale(tL, mL); while (tL < B.MAXLVL && tx >= B.xpToNext(tL)) { tx -= B.xpToNext(tL); tL++; } };
  const list = chain.filter(i => Z[i].layout.type !== 'camp'); const out = [];
  list.forEach((id, k) => { const z = Z[id], nxt = list[k + 1] ? Z[list[k + 1]].lvl : null, bid = z.boss || z.mini;
    const run = n => { const sL = tL, sx = tx; if (z.packs) { const a = packAvg(z), size = (z.packs.size[0] + z.packs.size[1]) / 2, per = size * a.xp * (1 + z.packs.magic * (B.RAR.xp[1] - 1)) + z.packs.rare * a.xp * (B.RAR.xp[2] - 1); for (let j = 0; j < n; j++) g2(B.mXp(z.lvl) * per, z.lvl); }
      if (bid) g2(B.mXp(z.lvl) * B.RAR.xp[3] * (BO[bid].mini ? .35 : 1), z.lvl); const r = tL + tx / B.xpToNext(tL); tL = sL; tx = sx; return r; };
    let n = z.packs ? z.packs.n : 0;
    if (z.packs && nxt) { let bn = n, bd = 9; for (let c = 8; c <= 34; c++) { const d = Math.abs(run(c) - nxt); if (d < bd) { bd = d; bn = c; } } n = bn; }
    run(n); { if (z.packs) { const a = packAvg(z), size = (z.packs.size[0] + z.packs.size[1]) / 2, per = size * a.xp * (1 + z.packs.magic * (B.RAR.xp[1] - 1)) + z.packs.rare * a.xp * (B.RAR.xp[2] - 1); for (let j = 0; j < n; j++) g2(B.mXp(z.lvl) * per, z.lvl); } if (bid) g2(B.mXp(z.lvl) * B.RAR.xp[3] * (BO[bid].mini ? .35 : 1), z.lvl); }
    if (z.packs) out.push(`${id}:${z.packs.n}->${n}`); });
  console.log('TUNE packs.n: ' + out.join(' ')); }
