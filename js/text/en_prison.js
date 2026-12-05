// Lanternwitch — ACT 7B "The Prison Break" (B-side): all writing. Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    cast: { shiv: "Shiv", mott: "Old Man" },
    zone: {
      b7camp: {
        name: "The Penitentiary",
        sub: "Dimensional Jail",
      },
      b7z1: { name: "The Ancient Rune Prison", sub: "Your promised reward" },
      b7z2: { name: "The Salt Flat", sub: "A vast expanse" },
      b7z3: { name: "The Ossuary", sub: "Bone zone" },
      b7z4: { name: "The Trench", sub: "Relic of the Dimensional War" },
      b7z5: { name: "The Planetarium", sub: "Those who study the stars" },
      b7z6: { name: "Microsoft Word 1997", sub: "Document1" },
      b7boss: { name: "The Shadow Realm", sub: "Unwanted entities" },
    },
    enemy: {
      runewarden: { name: "Rune Warden" },
      chaingolem: { name: "Chain Golem" },
      sigileye: { name: "Sigil Eye" },
      shackled: { name: "Shackled One" },
      runeimp: { name: "Rune Imp" },
      saltelemental: { name: "Salt Elemental" },
      brineshrimp: { name: "Brine Shrimp" },
      mirage: { name: "Mirage" },
      saltstrider: { name: "Salt Strider" },
      sunbleached: { name: "Sun-Bleached Archer" },
      bonegolem: { name: "Bone Golem" },
      skullswarm: { name: "Skull Swarm" },
      bonepriest: { name: "Bone Priest" },
      ribcrawler: { name: "Rib Crawler" },
      ossuarist: { name: "Ossuarist" },
      rifleghost: { name: "Rifle Ghost" },
      grenadier: { name: "Grenadier" },
      gascloud: { name: "Gas Cloud" },
      wirecrawler: { name: "Wire Crawler" },
      trenchbrute: { name: "Trench Brute" },
      starsprite: { name: "Star Sprite" },
      orbitdrone: { name: "Orbit Drone" },
      astronomer: { name: "Astronomer" },
      constellation: { name: "Constellation" },
      meteorite: { name: "Meteorite" },
      squiggle: { name: "Spellcheck Squiggle" },
      clipart: { name: "Clip Art" },
      autocorrect: { name: "Autocorrect" },
      fontgolem: { name: "Font Golem" },
      wordart: { name: "Word Art" },
      shade: { name: "Shade" },
      voidblink: { name: "Void Blink" },
      gloomhound: { name: "Gloom Hound" },
      shadowcaster: { name: "Shadow Caster" },
    },
    boss: {
      runekeeper: {
        name: "The Rune Warden",
        title: "Keeper of the Ancient Locks",
        p2: "IM RUNEING OUT DUDE",
      },
      cursor: {
        name: "The Living Cursor",
        title: "|",
        p2: "Close without saving?",
      },
      jailer: {
        name: "The Jailer of Shadows",
        title: "Bound by {vamplord}",
        p2: "Im jailing out dude.",
        p3: "bottom text",
      },
    },
    npc: { shiv: { name: "{shiv}" }, mott: { name: "{mott}" } },
    dlg: {
      // ---------------- the penitentiary dimension (camp)
      b7camp_enter: [
        {
          who: "wren",
          text: "wtf im in gigajail now",
          ironic:
            "wtf i got betrayed even though i was only working with the vampire lord ironically",
        },
        {
          who: "bat",
          text: "yeah what did i do i was just a bat i dont belong in prison",
        },
        {
          who: "mott",
          text: "habeus corpus.. that means wrongful imprisonment",
        },
        {
          who: "wren",
          text: "thats exactly my sitatuion right now i was nothing but blindly loyal",
          ironic: "heh, serves me right i guess *pretends to smoke*",
        },
        {
          who: "mott",
          text: "we are in dimensional prison and are only like level 5-6, only u can break out",
        },
        {
          who: "shiv",
          text: "dude im level 4 i cant even use any of the items i sell",
        },
      ],
      shiv_b7: [
        {
          who: "shiv",
          text: "buy em or sell em heheheh thats prison for ya",
        },
      ],
      shiv_b7_b: [
        {
          who: "shiv",
          text: "im a little shy please dont talk to me often",
        },
      ],
      mott_b7: [
        {
          who: "mott",
          text: "placeholder dialogue",
        },
        {
          who: "mott",
          text: "sorry, its just that when you get to my age rotting in prison theres not that much to talk about anymore",
        },
      ],
      mott_b7_b: [
        {
          who: "mott",
          text: "im sentenced to dimensional jail for 2324e10 years",
        },
      ],
      // ---------------- the rune prison
      b7z1_enter: [
        {
          who: "bat",
          text: "we have to break out the rune prison and stop the vampire lord",
        },
        {
          who: "wren",
          text: "he betrayed both of us",
          ironic:
            "he betrayed you, me i get it i was just being ironic & messing around",
        },
        { who: "bat", text: "we have to stop the vampire lord" },
        { who: "wren", text: "yes lets break out of this prison" },
      ],
      rk_intro: [
        { who: "runekeeper", text: "im runing out dude!!1" },
        { who: "wren", text: "seems familiar" },
      ],
      rk_outro: [
        {
          who: "bat",
          text: "we can escape",
        },
      ],
      b7z1_clear: [
        {
          who: "bat",
          text: "lets explore next",
        },
      ],
      // ---------------- the salt flat
      b7z2_enter: [
        { who: "wren", text: "mmm salt flats" },
        { who: "bat", text: "mmmmm" },
      ],
      b7z2_clear: [{ who: "bat", text: "go next" }],
      // ---------------- the ossuary
      b7z3_enter: [
        { who: "wren", text: "holy frick bones" },
        { who: "bat", text: "lots" },
      ],
      b7z3_clear: [
        {
          who: "bat",
          text: "many bones here",
        },
      ],
      // ---------------- the trench
      b7z4_enter: [
        { who: "wren", text: "this trench was dug in the dimensional wars" },
        {
          who: "bat",
          text: "keep going we gotta get to the planetarium",
        },
      ],
      b7z4_clear: [
        {
          who: "bat",
          text: "ok we are here",
        },
      ],
      // ---------------- the planetarium
      b7z5_enter: [
        { who: "wren", text: "this planetarium will help us get back" },
        { who: "bat", text: "yes" },
        { who: "wren", text: "lets look for the instructions" },
      ],
      b7z5_clear: [
        {
          who: "bat",
          text: "the instructions to get back home are on this computer",
        },
        {
          who: "bat",
          text: "but its a .doc file in microsoft word 1997",
        },
        { who: "wren", text: "ill have to log in" },
      ],
      // ---------------- microsoft word
      b7z6_enter: [
        { who: "bat", text: "the instructions should be in this file" },
        { who: "wren", text: "ill have to read thru it" },
        { who: "bat", text: "be brave" },
      ],
      cursor_intro: [
        {
          who: "cursor",
          text: "Your activation key has expired",
        },
        { who: "wren", text: "Aw man" },
      ],
      cursor_outro: [
        {
          who: "cursor",
          text: "Are you sure you want to die without saving changes to Document1?",
        },
        { who: "wren", text: "yes" },
      ],
      b7z6_clear: [
        {
          who: "wren",
          text: "i read the doc, to get back we have to go through the shadow realm",
        },
        {
          who: "bat",
          text: "scary place",
        },
      ],
      // ---------------- the shadow realm
      b7boss_enter: [
        { who: "bat", text: "jeepers" },
        { who: "wren", text: "wild area" },
      ],
      jailer_intro: [
        {
          who: "jailer",
          text: "im jailing out dude!!",
        },
        { who: "wren", text: "we already beat the rune prison guy tho" },
        {
          who: "jailer",
          text: "im the dimensional jailer baybee im jailing out dude",
        },
      ],
      jailer_outro: [
        {
          who: "jailer",
          text: "aieee dies",
        },
      ],
      b7boss_clear: [
        {
          who: "bat",
          text: "we gotta hurry to stop the vampire lords wedding",
        },
        { who: "wren", text: "the vampire lords wedding?" },
        {
          who: "bat",
          text: "YES, that scumbag betrayed us and btw i know his plans, his evil plan is he wants to be happy we cant let that happen",
        },
        {
          who: "wren",
          text: "i couldn't agree more. lets get his ass",
          ironic:
            "Pssh, yeah, whatever, im only getting revenge ironically as i was wholly unbothered during this entire experience",
        },
      ],
    },
  });
})();
