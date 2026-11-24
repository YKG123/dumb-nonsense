'use strict';
// ============================================================ LW.cast — character names live in ONE place (LW.TEXT.cast, js/text/en_cast.js)
// Write a token instead of a name anywhere in the text files and it expands everywhere it is shown:
//   {vamplord}        -> 'Morcant'                 the entry as written (a string, or the entry's .name)
//   {Vamplord}        -> 'Morcant'                 first letter capitalised (use at the start of a sentence)
//   {VAMPLORD}        -> 'MORCANT'                 all caps (shouting)
//   {vamplord.title}  -> 'the vampire lord'        any other field of an object entry; {Vamplord.title} -> 'The vampire lord'
//   {hero}            -> the player's chosen witch name (outside a game: cast.wren, her default name)
//   {herolvl}         -> the witch's current level ("you're like what, level {herolvl} now?")
// Entries may themselves contain tokens ({vamplord.full} = 'Lord {vamplord}'). Unknown tokens are left alone, so ordinary
// template variables like {n} / {name} keep working: LW.t fills its vars first, then cast tokens. Keep cast keys distinct from
// template variable names (n, v, a, lvl, name, what, ...); tools/check_content.js flags unknown tokens in dialogue.
// Covered: everything read through LW.t, dialogue lines (Game.say), and the ending. Loaded right after core.js, and by the
// tools that stub LW.t (run_report, item_lab) so they show the same names.
(function () {
  const RX = /\{([A-Za-z_]\w*)(?:\.([A-Za-z_]\w*))?\}/g;
  const heroName = () => { try { if (LW.Game && LW.Game.heroName) return LW.Game.heroName(); } catch (e) { } return null; };
  const lookup = (key, field) => { const C = (LW.TEXT && LW.TEXT.cast) || {}, k = key.toLowerCase();
    if (k === 'hero' && !field) { const h = heroName(); return h || lookup('wren'); }
    if (k === 'herolvl' && !field) { const p = LW.G && LW.G.p; return p ? String(p.lvl) : '??'; }
    const e = C[k]; if (e === undefined || e === null) return null;
    if (typeof e === 'string') return field ? null : e;
    const v = e[field ? field.toLowerCase() : 'name']; return typeof v === 'string' ? v : null; };
  const style = (tok, s) => tok === tok.toUpperCase() && tok !== tok.toLowerCase() ? s.toUpperCase() : tok[0] !== tok[0].toLowerCase() ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  // expand cast tokens in a string (arrays: each element); anything else passes through
  LW.cast = (s, depth = 0) => {
    if (Array.isArray(s)) return s.map(x => LW.cast(x, depth));
    if (typeof s !== 'string' || s.indexOf('{') < 0 || depth > 4) return s;
    return s.replace(RX, (m, key, field) => { const v = lookup(key, field); return v === null ? m : style(key, LW.cast(v, depth + 1)); }); };
  LW.castKeys = () => Object.keys((LW.TEXT && LW.TEXT.cast) || {}).concat('hero', 'herolvl');
  // every LW.t result goes through the cast (vars first, so {n} etc. are already filled)
  if (typeof LW.t === 'function' && !LW.t.cast) { const t0 = LW.t; LW.t = (k, v) => LW.cast(t0(k, v)); LW.t.cast = true; }
})();
