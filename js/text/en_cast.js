"use strict";
// ============================================================ the cast: every character's name, in one place
// Rename a character HERE and it changes everywhere: dialogue, boss / npc names and titles, zone names, shop labels.
// In any text file write a token instead of the name (rules in js/cast.js):
//   {bram} 'Bram'   {Bram} capitalised   {BRAM} shouted   {vamplord.title} a field   {hero} the player's witch name
// A plain string is the name; an object has .name plus any extra forms you want to reuse ({vamplord.title}, {vamplord.rank}).
LW.addText({
  cast: {
    wren: "Witch", // the witch's default name (the player can rename her: use {hero} for "whatever she's called")
    cinder: "Cinder", // the familiar
    bram: "Deen",
    odile: "Madelyn",
    marlo: "Marlo",
    vamplord: {
      name: "Sergei",
      title: "the vampire lord",
      rank: "Vampire Lord",
    },
    vael: "Vael",
    varn: "Varn",
    yselde: "Danielle",
    flutia: "Flutia",
    slagmaw: "Zhara",
    ignarok: "Zaom",
    azgoroth: "Azgoroth",
    xythylin: "Xythylin",
    sascha: "Sascha",
    netsu: "Netsu",
    neko: "Neko-chan",
    // ---- B-side (route b: the witch sided with the vampire lord)
    neve: "Aoi", // the blue-haired maid thrall (lore npc in the B camps)
    gil: "Gil", // the shop thrall (vendor in the B camps)
    bat: "Batrick", // the bat familiar that replaces Cinder from act 5b
    chiefsurgeon: "Dr. Blood",
    beastking: { name: "Kagerou (Male)", title: "the Beast King" }, // werewolf juicer, rival #1 (act 5b)
    stormgod: { name: "Stormboy", title: "the Storm Father" }, // rival #2, head of the pantheon (act 6b)
    lovegod: { name: "Sarah", title: "the goddess of love" }, // the bride (act 8b)
    winegod: "LCBO",
    seagod: "Aquaman",
    sleepgod: "Sleepo",
  },
  // dialogue speakers that are neither an npc nor a boss id
  speaker: { morcant: "{vamplord}" },
});
