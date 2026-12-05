// Lanternwitch — ACT 6B "The Pantheon" (B-side): all writing. Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b6camp: { name: "The Floating Market", sub: "Its fun, ne" },
      b6z1: { name: "The Poppy Field", sub: "Third times the charm" },
      b6z2: { name: "The Sacred Grove", sub: "Grove it up!" },
      b6z3: { name: "The Vineyard", sub: "Drink it in" },
      b6z4: { name: "The High Gardens", sub: "What a lovely place" },
      b6z5: { name: "The Sunken City", sub: "Grab a snorkle" },
      b6z6: { name: "The Ziggurat", sub: "Zigg it up" },
      b6boss: { name: "Hurricane", sub: "Hurricane map" },
    },
    enemy: {
      poppysprite: { name: "Poppy Sprite" },
      sleepwalker: { name: "Sleepwalker" },
      dreammoth: { name: "Dream Moth" },
      sandman: { name: "Sandman" },
      lullaby: { name: "Lullaby Nymph" },
      dryad: { name: "Dryad" },
      treant: { name: "Treant" },
      spiritwisp: { name: "Grove Spirit" },
      druid: { name: "Druid" },
      thornling: { name: "Thornling" },
      stagspirit: { name: "Stag Spirit" },
      reveller: { name: "Reveller" },
      satyr: { name: "Satyr" },
      maenad: { name: "Maenad" },
      grapeslime: { name: "Grape Slime" },
      amphoragolem: { name: "Amphora Golem" },
      gardennymph: { name: "Garden Nymph" },
      peacock: { name: "Sacred Peacock" },
      topiarybeast: { name: "Topiary Beast" },
      beeswarm: { name: "Bee Swarm" },
      bloomkeeper: { name: "Bloomkeeper" },
      merfolk: { name: "Merfolk" },
      drownedpriest: { name: "Drowned Priest" },
      crabknight: { name: "Crab Knight" },
      siren: { name: "Siren" },
      stormeel: { name: "Storm Eel" },
      templeguard: { name: "Temple Guard" },
      sunpriest: { name: "Sun Priest" },
      stonelion: { name: "Stone Lion" },
      serpent: { name: "Sacred Serpent" },
      idol: { name: "Burning Idol" },
      stormling: { name: "Stormling" },
      thunderbird: { name: "Thunderbird" },
      hailsprite: { name: "Hail Sprite" },
      cloudgiant: { name: "Cloud Giant" },
    },
    boss: {
      somna: {
        name: "{sleepgod}",
        title: "Avatar of Narcotics",
        p2: "I smoke opium",
      },
      vintus: {
        name: "{winegod}",
        title: "Avatar of Booze",
        p2: "im drunk",
      },
      mareth: {
        name: "{seagod}",
        title: "Avatar of Water",
        p2: "Im watering out dude!",
      },
      stormgod: {
        name: "{stormgod}",
        title: "{Stormgod.title}",
        p2: "WRATH TIME",
        p3: "HATRED & Fury",
      },
    },
    npc: { amarelle: { name: "{lovegod}" } },
    speaker: { amarelle: "{lovegod}" },
    dlg: {
      // ---------------- the floating market (camp)
      b6camp_enter: [
        { who: "bat", text: "We must come here now" },
        {
          who: "neve",
          text: "True",
        },
        {
          who: "odile",
          text: "Guess so",
        },
        {
          who: "morcant",
          text: "Hahaha.. good job deposing of the beast king... hahaha",
        },
        {
          who: "wren",
          text: "Yes, it was great!",
          ironic: "You're not even my real dad",
        },
        {
          who: "morcant",
          text: "Hahaha... i need you to stop my othe rrival, the storm god... ... hahahahhaaaaaa, he is the only one standing in my way... i need good weather for my master plan hahahahahahahahaha",
        },
      ],
      gil_b6: [
        {
          who: "gil",
          text: "huh? whats that?",
        },
      ],
      bram_b6: [
        {
          who: "bram",
          text: "its pretty intimidating selling my wares in a market",
        },
      ],
      neve_b6: [
        {
          who: "neve",
          text: "lets all love the vampire lord!",
        },
      ],
      neve_b6_b: [
        {
          who: "neve",
          text: "im thralling out dude!",
        },
      ],
      odile_b6: [
        {
          who: "odile",
          text: "YEah",
        },
      ],
      odile_b6_b: [
        {
          who: "odile",
          text: "*cough choke*",
          ironic: "are you being ironic right now?",
        },
      ],
      // ---------------- the poppy field
      b6z1_enter: [
        {
          who: "bat",
          text: "oh dude i used to do drugs like crazy!!",
        },
        { who: "wren", text: "whats that got to do with poppies?" },
        { who: "bat", text: "look up opium" },
      ],
      somna_intro: [
        {
          who: "somna",
          text: "*is standing weirdly like homless drug addicts do*",
        },
        { who: "wren", text: "yeeeeugh" },
      ],
      somna_outro: [
        { who: "somna", text: "*collapses into a really weird shape*" },
        { who: "bat", text: "watch your step could be needles here" },
      ],
      b6z1_clear: [
        {
          who: "bat",
          text: "this next area is sacred be respectful",
        },
      ],
      // ---------------- the sacred grove
      b6z2_enter: [
        { who: "wren", text: "*respects the area*" },
        {
          who: "bat",
          text: "*respects the area*",
        },
      ],
      b6z2_clear: [
        {
          who: "bat",
          text: "okay back to normal now",
        },
      ],
      // ---------------- the vineyard
      b6z3_enter: [
        { who: "wren", text: "im vineing out dude" },
        { who: "bat", text: "this area still isnt right is it" },
      ],
      vintus_intro: [
        {
          who: "vintus",
          text: "*incoherent drunk rambling*",
        },
        { who: "wren", text: "lots of evil spirits here" },
        {
          who: "vintus",
          text: "you wann a thinkyoummbetter thanme,  well",
        },
      ],
      vintus_outro: [{ who: "vintus", text: "becomes sober and dies" }],
      b6z3_clear: [
        {
          who: "bat",
          text: "hmm",
        },
      ],
      // ---------------- the high gardens
      b6z4_enter: [
        { who: "wren", text: "finally a beautiful area" },
        {
          who: "bat",
          text: "so nice",
        },
      ],
      b6z4_clear: [
        {
          who: "amarelle",
          text: "hey do you know any hot vampire billionares? im a goddess of love (female) and thats what im into",
        },
        {
          who: "wren",
          text: "oh yeah our master his name is, uh, the vampire lord",
        },
        {
          who: "amarelle",
          text: "can you get me his number?",
        },
        { who: "bat", text: "*flies over with a lil slip of paper*" },
        { who: "wren", text: "how sweet!" },
      ],
      // ---------------- the sunken city
      b6z5_enter: [
        { who: "wren", text: "ehh i thought there would be a city here" },
        {
          who: "bat",
          text: "it sunk dude",
        },
      ],
      mareth_intro: [{ who: "mareth", text: "um pardon me" }],
      mareth_outro: [{ who: "mareth", text: "dies" }],
      b6z5_clear: [
        {
          who: "bat",
          text: "we gotta fight the next enemy",
        },
      ],
      // ---------------- the ziggurat
      b6z6_enter: [
        { who: "wren", text: "he will live at hte top of the ziggurat" },
        { who: "bat", text: "the clouds are circling epic style" },
      ],
      b6z6_clear: [
        {
          who: "bat",
          text: "coolio",
        },
      ],
      // ---------------- the hurricane
      b6boss_enter: [
        { who: "bat", text: "its so windy here" },
        { who: "wren", text: "hurricane truly" },
      ],
      storm_intro: [
        { who: "stormgod", text: "i promise bad weather haha" },
        { who: "wren", text: "our master requires GOOD weather for his plans" },
        { who: "stormgod", text: "then we must duel to the death" },
      ],
      storm_outro: [
        { who: "stormgod", text: "dies" },
        {
          who: "stormgod",
          text: "dies a second time",
        },
      ],
      b6boss_clear: [
        {
          who: "morcant",
          text: "thank you for defeating all my enmies hahhahaHAHAHhahhahaha",
        },
        {
          who: "wren",
          text: "its my pleasure to serve you, master",
          ironic:
            "i only did it cause i didnt have anything better to do, this whole thrall thing is making me so bored",
        },
        {
          who: "morcant",
          text: "You are like what, level {herolvl} now?",
        },
        { who: "wren", text: "Yes" },
        { who: "morcant", text: "Yeesh thats kind of scary" },
        {
          who: "morcant",
          text: "Ah, change of plans, you're not my thrall anymore, im condemning you to the dimensional rune prison",
        },
        { who: "bat", text: "Wait not me right im innocent right?" },
        {
          who: "morcant",
          text: "Nah, I cant take any chances. CURSE OF DIMENSIONALITY!!!!",
        },
      ],
    },
  });
})();
