'use strict';
// ============================================================ the cast: every character's name, in one place
// Rename a character HERE and it changes everywhere: dialogue, boss / npc names and titles, zone names, shop labels.
// In any text file write a token instead of the name (rules in js/cast.js):
//   {bram} 'Bram'   {Bram} capitalised   {BRAM} shouted   {vamplord.title} a field   {hero} the player's witch name
// A plain string is the name; an object has .name plus any extra forms you want to reuse ({vamplord.title}, {vamplord.rank}).
LW.addText({
  cast: {
    wren: 'Wren',                    // the witch's default name (the player can rename her: use {hero} for "whatever she's called")
    cinder: 'Cinder',                // the familiar
    bram: 'Bram', odile: 'Odile', marlo: 'Marlo',
    vamplord: { name: 'Morcant', title: 'the vampire lord', rank: 'Vampire Lord' },
    vael: 'Vael', varn: 'Varn', yselde: 'Yselde', flutia: 'Flutia',
    slagmaw: 'Slagmaw', ignarok: 'Ignarok', azgoroth: 'Azgoroth', xythylin: 'Xythylin',
    sascha: 'Sascha', netsu: 'Netsu', neko: 'Neko-chan',
  },
  // dialogue speakers that are neither an npc nor a boss id
  speaker: { morcant: '{vamplord}' },
});
