// Lanternwitch — ACT 6B "The Pantheon" (B-side): all writing. Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b6camp: { name: "The Floating Market", sub: "Its fun, ne" },
      b6z1: { name: "The Poppy Field", sub: "Third times the charm" },
      b6z2: { name: "The Sacred Grove", sub: "Grove it up!" },
      b6z3: { name: "The Vineyard", sub: "Drink it in" },
      b6z4: { name: "The High Gardens", sub: "Beautified" },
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
        title: "God of Sleep",
        p2: "I smoke opium",
      },
      vintus: {
        name: "{winegod}",
        title: "God of Wine",
        p2: "im drunk",
      },
      mareth: {
        name: "{seagod}",
        title: "Goddess of the Sea",
        p2: "Im seeing out dude!",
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
        { who: "bat", text: "" },
        {
          who: "neve",
          text: "",
        },
        {
          who: "odile",
          text: "",
        },
        {
          who: "morcant",
          text: "",
        },
        { who: "wren", text: "" },
        {
          who: "morcant",
          text: "",
        },
      ],
      gil_b6: [
        {
          who: "gil",
          text: "",
        },
      ],
      bram_b6: [
        {
          who: "bram",
          text: "",
          ironic: "",
        },
      ],
      neve_b6: [
        {
          who: "neve",
          text: "",
        },
      ],
      neve_b6_b: [
        {
          who: "neve",
          text: "",
        },
      ],
      odile_b6: [
        {
          who: "odile",
          text: "",
        },
      ],
      odile_b6_b: [
        {
          who: "odile",
          text: "",
          ironic: "",
        },
      ],
      // ---------------- the poppy field
      b6z1_enter: [
        {
          who: "bat",
          text: "",
        },
        { who: "wren", text: "" },
        { who: "bat", text: "" },
      ],
      somna_intro: [
        {
          who: "somna",
          text: "",
        },
        { who: "wren", text: "" },
      ],
      somna_outro: [
        { who: "somna", text: "" },
        { who: "bat", text: "" },
      ],
      b6z1_clear: [
        {
          who: "bat",
          text: "",
        },
      ],
      // ---------------- the sacred grove
      b6z2_enter: [
        { who: "wren", text: "" },
        {
          who: "bat",
          text: "",
        },
        { who: "wren", text: "" },
        { who: "bat", text: "" },
      ],
      b6z2_clear: [
        {
          who: "bat",
          text: "",
        },
      ],
      // ---------------- the vineyard
      b6z3_enter: [
        { who: "wren", text: "" },
        { who: "bat", text: "" },
      ],
      vintus_intro: [
        {
          who: "vintus",
          text: "",
        },
        { who: "wren", text: "" },
        {
          who: "vintus",
          text: "",
        },
      ],
      vintus_outro: [{ who: "vintus", text: "" }],
      b6z3_clear: [
        {
          who: "bat",
          text: "",
        },
      ],
      // ---------------- the high gardens
      b6z4_enter: [
        { who: "wren", text: "" },
        {
          who: "bat",
          text: "",
        },
      ],
      b6z4_clear: [
        {
          who: "amarelle",
          text: "",
        },
        { who: "wren", text: "" },
        {
          who: "amarelle",
          text: "",
        },
        { who: "bat", text: "" },
        { who: "wren", text: "" },
      ],
      // ---------------- the sunken city
      b6z5_enter: [
        { who: "wren", text: "" },
        {
          who: "bat",
          text: "",
        },
      ],
      mareth_intro: [{ who: "mareth", text: "" }],
      mareth_outro: [{ who: "mareth", text: "" }],
      b6z5_clear: [
        {
          who: "bat",
          text: "",
        },
      ],
      // ---------------- the ziggurat
      b6z6_enter: [
        { who: "wren", text: "" },
        { who: "bat", text: "" },
      ],
      b6z6_clear: [
        {
          who: "bat",
          text: "",
        },
      ],
      // ---------------- the hurricane
      b6boss_enter: [
        { who: "bat", text: "" },
        { who: "wren", text: "" },
      ],
      storm_intro: [
        { who: "stormgod", text: "" },
        { who: "wren", text: "" },
        { who: "stormgod", text: "" },
      ],
      storm_outro: [
        { who: "stormgod", text: "" },
        {
          who: "stormgod",
          text: "",
        },
      ],
      b6boss_clear: [
        {
          who: "morcant",
          text: "",
        },
        {
          who: "morcant",
          text: "",
        },
        { who: "morcant", text: "" },
        { who: "wren", text: "" },
        { who: "morcant", text: "" },
        { who: "bat", text: "" },
        {
          who: "morcant",
          text: "",
        },
        { who: "wren", text: "" },
      ],
    },
  });
})();
