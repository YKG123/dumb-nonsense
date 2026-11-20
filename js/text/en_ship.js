// Lanternwitch — ACT 3 "The Tranquility": all writing (zones, enemies, bosses, NPCs, dialogue). Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      lotcamp: { name: "Parking Lot Camp", sub: "Section C, row 4" },
      mall: { name: "Whyi Shopping Center", sub: "Everything must go" },
      highway: { name: "Whyi Highway", sub: "Fast lane to the ocean" },
      reef: { name: "Amber Reef", sub: "The dried sea" },
      tranquility: { name: "The Tranquility", sub: "Beached and abandoned" },
      boiler: {
        name: "Tranquility Boiler Rooms",
        sub: "Authorized Personel Only",
      },
      ship1f: { name: "Tranquility 1F", sub: "Cabins and dining" },
      ship2f: { name: "Tranquility 2F", sub: "Casino and banquet halls" },
      sundeck: { name: "The Sun Deck", sub: "Okay" },
    },
    enemy: {
      shopper: { name: "Last Shopper" },
      mannequin: { name: "Mannequin" },
      cartcharger: { name: "Cart Charger" },
      mallcop: { name: "Mall Cop" },
      roadhound: { name: "Road Hound" },
      flarer: { name: "Flare Lobber" },
      trucker: { name: "Big Rig" },
      wreckling: { name: "Wreckling" },
      reefcrab: { name: "Reef Crab" },
      reefgull: { name: "Reef Gull" },
      harpooner: { name: "Harpooner" },
      jellyfloat: { name: "Jellyfloat" },
      deckhand: { name: "Drowned Deckhand" },
      stoker: { name: "Stoker" },
      steamwraith: { name: "Steam Wraith" },
      bilgerat: { name: "Bilge Rat" },
      steward: { name: "Night Steward" },
      lostguest: { name: "Lost Guest" },
      roomservice: { name: "Room Service" },
      croupier: { name: "Croupier" },
      slotmimic: { name: "Slot Mimic" },
      banqueter: { name: "Banqueter" },
    },
    boss: {
      mannequeen: {
        name: "The Mannequeen",
        title: "Window Display of the Damned",
        p2: "Hahahaha!",
      },
      chiefeng: {
        name: "Chief Engineer",
        title: "Keeper of the Boilers",
        p2: "Steam it up!.",
      },
      odile_thrall: {
        name: "Sister {odile}",
        title: "Oracle of the Long Night",
        p2: "Yoooo.",
        p3: "Yearrrghhhhh.",
      },
    },
    dlg: {
      // ---------------- camp
      lotcamp_enter: [
        { who: "cinder", text: "Huh" },
        { who: "wren", text: "They set up camp in a parking lot" },
        { who: "cinder", text: "this is real homeless shit" },
      ],
      bram_lot: [
        { who: "bram", text: "Hahah thats me great prices" },
        { who: "bram", text: "Yeh, still the shop guy" },
      ],
      bram_lot_b: [
        { who: "bram", text: "Wish i could own a full store one day" },
      ],
      odile_lot: [
        { who: "odile", text: "Idk if this text is even seen or not" },
      ],
      odile_lot_b: [{ who: "odile", text: "umm" }],
      // ---------------- mall / highway / reef
      mall_enter: [
        { who: "wren", text: "Shopping" },
        { who: "cinder", text: "Its like dead rising lol" },
      ],
      mq_intro: [
        { who: "mannequeen", text: "Boo!" },
        { who: "wren", text: "Aiee!" },
      ],
      mq_outro: [{ who: "mannequeen", text: "dies" }],
      mall_clear: [{ who: "cinder", text: "cool mall" }],
      highway_enter: [
        { who: "wren", text: "We gotta go on the highway now" },
        { who: "cinder", text: "Wish we had a car eh" },
      ],
      reef_enter: [
        { who: "cinder", text: "Reef it up" },
        {
          who: "wren",
          text: "The ship should be here. The one we need to go to i think yeah",
        },
      ],
      // ---------------- the ship
      tranq_enter: [
        { who: "wren", text: "Was it ever explained why we need to go here" },
        { who: "cinder", text: "[explains all the lore]" },
        { who: "wren", text: "Ohh, i get it now" },
      ],
      boiler_enter: [
        { who: "cinder", text: "You know i (as a flame) love fire areas" },
      ],
      eng_intro: [
        { who: "chiefeng", text: "No one may, umm, uhh" },
        { who: "wren", text: "What?" },
        { who: "chiefeng", text: "*fumbling with script* give me a second" },
      ],
      eng_outro: [
        { who: "chiefeng", text: "it was no one may pass that was my line" },
      ],
      boiler_clear: [
        { who: "cinder", text: "we need to ascend the cruise ship dungeon" },
      ],
      ship1f_enter: [
        { who: "wren", text: "this area looks pretty rough" },
        { who: "cinder", text: "yeesh" },
      ],
      ship2f_enter: [
        { who: "cinder", text: "Maybe this casino will have some epic loot" },
        { who: "wren", text: "The house always wins" },
      ],
      // ---------------- Odile
      sundeck_enter: [
        { who: "wren", text: "Its the boss" },
        {
          who: "odile",
          text: "Im having vampiric urges... i need someone to beat my ass",
        },
      ],
      odile_boss_intro: [
        {
          who: "odile_thrall",
          text: "Im vamping out dude i got posessed by the vampire lord",
        },
        { who: "cinder", text: "holy frick" },
      ],
      odile_boss_outro: [
        { who: "odile_thrall", text: "v-vamp... no..." },
        { who: "odile", text: "whew im back to normal" },
      ],
      sundeck_clear: [
        { who: "odile", text: "Im sorry for siding with {vamplord.title}" },
        {
          who: "odile",
          text: "I just thought im blind anyways so what difference did eternal night make?",
        },
        { who: "odile", text: "Ill be on your side from now on trust" },
      ],
    },
  });
})();
