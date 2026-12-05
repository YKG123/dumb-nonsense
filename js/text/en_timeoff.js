// Lanternwitch — ACT 4B "Time Off" (B-side): all writing. Placeholder voice; rewrite freely.
// Route B dialogue may carry  ironic:'other text'  (shown when she sided with him "ironically") or  only:'ironic'|'sincere'.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b4camp: { name: "International Airport", sub: "Departures" },
      b4z1: { name: "Paradise", sub: "All inclusive" },
      b4z2: { name: "Aquarium", sub: "Please do not tap the glass" },
      b4z3: { name: "Golf Club", sub: "Members only" },
      b4z4: { name: "Christmas Village", sub: "A festive diversion" },
      b4z5: { name: "Balloon Festival", sub: "A thousand paper lanterns" },
      b4z6: { name: "Arc-en-Ciel Avenue", sub: "Road to Grandma's House" },
      b4boss: { name: "Grandma's House", sub: "Imagine the smell (cookies)" },
    },
    enemy: {
      crab: { name: "Beach Crab" },
      seagull: { name: "Seagull" },
      tourist: { name: "Sunburnt Tourist" },
      jellyfish: { name: "Jellyfish" },
      coconutcrab: { name: "Coconut Crab" },
      lifeguard: { name: "Lifeguard" },
      penguin: { name: "Penguin" },
      octopus: { name: "Octopus" },
      piranha: { name: "Piranha" },
      eel: { name: "Electric Eel" },
      diver: { name: "Tank Diver" },
      sharkman: { name: "Shark Man" },
      golfer: { name: "Golfer" },
      golfcart: { name: "Golf Cart" },
      gopher: { name: "Gopher" },
      caddie: { name: "Caddie" },
      sprinkler: { name: "Sprinkler" },
      gingerbread: { name: "Gingerbread Man" },
      elf: { name: "Elf" },
      nutcracker: { name: "Nutcracker" },
      snowman: { name: "Snowman" },
      reindeer: { name: "Reindeer" },
      balloonanimal: { name: "Balloon Animal" },
      clown: { name: "Clown" },
      lanternspirit: { name: "Lantern Spirit" },
      fireworker: { name: "Fireworks Guy" },
      hotairballoon: { name: "Hot Air Balloon" },
      unicorn: { name: "Unicorn" },
      prismsprite: { name: "Prism Sprite" },
      cloudsheep: { name: "Cloud Sheep" },
      rainbowslime: { name: "Rainbow Slime" },
      housecat: { name: "Grandma's Cat" },
      yarngolem: { name: "Yarn Golem" },
      cuckoo: { name: "Cuckoo Clock" },
      dustball: { name: "Dust Ball" },
      porcelaindoll: { name: "Porcelain Doll" },
      int_bram: { name: "{bram}" },
      int_odile: { name: "{odile}" },
    },
    boss: {
      mallsanta: {
        name: "The Mall Santa",
        title: "He kills people for fun",
        p2: "DIE",
      },
      balloondog: {
        name: "Balloon Chimera",
        title: "Inflatable horror",
        p2: "*squeak squeak*",
      },
      intervention: {
        name: "The Intervention",
        title: "{cinder}, {bram} and {odile}",
        p2: "We are doing this because we love you!!",
        p3: "Please, don't do it!!",
      },
    },
    npc: { bat: { name: "{bat}" } },
    fx: { surrender: "We surrender!" },
    speaker: { grandma: "Grandma" },
    dlg: {
      // ---------------- the airport (camp)
      b4camp_enter: [
        {
          who: "neve",
          text: "Yaay, a vampire vacation!",
        },
        { who: "wren", text: "Can we visit my family?" },
        { who: "neve", text: "Sure but we have so many fun places to go to!" },
        {
          who: "cinder",
          text: "Dont trust the vampire lord, he is pure evil",
        },
        {
          who: "gil",
          text: "Someone get a fire extinguisher this flame is lame",
        },
      ],
      gil_b4: [
        {
          who: "gil",
          text: "did you know marijuana has no harmful side effects? its natural",
        },
      ],
      gil_b4_b: [
        {
          who: "gil",
          text: "no plant from the earth has ever had harmful side effects",
        },
      ],
      neve_b4: [
        {
          who: "neve",
          text: "vacation!!!! *coughs*",
        },
      ],
      neve_b4_b: [
        {
          who: "neve",
          text: "We are gonna have so much fun, everything is paid for!",
        },
        { who: "wren", text: "with that vampire credit card" },
        {
          who: "neve",
          text: "YEAHH, he got it from the blood bank (a vampire finance startup)",
        },
      ],
      // ---------------- paradise
      b4z1_enter: [
        { who: "neve", text: "Paradise, we made it!" },
        {
          who: "wren",
          text: "This is beautiful!",
          ironic: "heh, whatever",
        },
        { who: "cinder", text: "Im going to kill myself" },
      ],
      b4z1_clear: [
        {
          who: "neve",
          text: "What a gorgeous area",
        },
        { who: "wren", text: "A little hard to navigate tho" },
      ],
      // ---------------- the aquarium
      b4z2_enter: [
        {
          who: "neve",
          text: "Lets look at all the fish!",
        },
        { who: "wren", text: "I like the pillars here" },
      ],
      b4z2_clear: [
        { who: "neve", text: "Do you go golfing?" },
        { who: "wren", text: "No, i mostly study ancient runes" },
      ],
      // ---------------- golf
      b4z3_enter: [
        { who: "cinder", text: "This golf club is members only." },
        {
          who: "neve",
          text: "Oh, we're not here to golf, we're here to kill civillians!",
        },
        { who: "wren", text: "Sweet!" },
      ],
      b4z3_clear: [
        { who: "neve", text: "What a rush!" },
        { who: "wren", text: "Yeah, 'hole in one', hahaha right" },
      ],
      // ---------------- christmas village
      b4z4_enter: [
        { who: "wren", text: "Aww this is nice" },
        {
          who: "neve",
          text: "FYI the santa here is a serial killer irl though",
        },
        {
          who: "cinder",
          text: "Do you guys mind if I leave for a bit? I'm not enjoying this vacation whatsoever",
        },
      ],
      santa_intro: [
        {
          who: "mallsanta",
          text: "TIME TO KILL HAHHAHAA",
        },
        { who: "wren", text: "Woah!" },
        { who: "mallsanta", text: "Yeah!!!" },
      ],
      santa_outro: [{ who: "wren", text: "Got em" }],
      b4z4_clear: [
        {
          who: "neve",
          text: "Lets spend the night at the balloon festival",
        },
      ],
      // ---------------- the balloon festival
      b4z5_enter: [
        { who: "neve", text: "balloons" },
        { who: "wren", text: "cool" },
      ],
      bdog_intro: [
        { who: "balloondog", text: "ARF ARF ARF" },
        { who: "neve", text: "Waow, a balloon chimera!" },
      ],
      bdog_outro: [
        { who: "wren", text: "ok" },
        { who: "neve", text: "ok" },
      ],
      b4z5_clear: [
        {
          who: "neve",
          text: "this area was fine",
        },
      ],
      // ---------------- arc-en-ciel avenue
      b4z6_enter: [
        {
          who: "wren",
          text: "Can we visit my grandma? She lives at the end of the rainbow",
        },
        { who: "neve", text: "Sure, lets do it" },
        {
          who: "cinder",
          text: "",
        },
        { who: "wren", text: "" },
        { who: "cinder", text: "" },
      ],
      b4z6_clear: [{ who: "neve", text: "I smell cookies!" }],
      // ---------------- grandma's house: the intervention
      b4boss_enter: [
        {
          who: "wren",
          text: "Hi Grandma, i was studying ancient runes but im a vampire thrall now",
        },
        {
          who: "grandma",
          text: "(grandma voice) Oh you've grown so much, im so proud of you dear...",
        },
        {
          who: "grandma",
          text: "Come inside, all your friends are waiting for you upstairs.",
        },
        { who: "wren", text: "My friends?" },
        {
          who: "grandma",
          text: "Yes, they said they have a surprise for you!",
        },
      ],
      int_intro: [
        { who: "cinder", text: "{hero}, sit down. We need to talk." },
        {
          who: "bram",
          text: "We're staging an intervention. You cannot go on as a vampire thrall!",
        },
        {
          who: "odile",
          text: "I was previously a vampire thrall but I joined a support group, we are here to help you!",
        },
        {
          who: "wren",
          text: "Oh man ah what the heck oh geez i dont know i uhhh",
          ironic:
            "You are all completely overreacting, its sort of like a meta-ironic joke.",
        },
        {
          who: "cinder",
          text: "Don't give in to the vampiric tendencies, you can still turn your life around!",
          ironic: "This joke has gone too far, its time we stop it right now!",
        },
        { who: "neve", text: "{hero}, dont listen to them, kill them all!!!" },
      ],
      int_outro: [
        { who: "cinder", text: "uwaaa.. im freaking dying" },
        {
          who: "wren",
          text: "You were getting annoying and impeding my service of the vampire lord",
          ironic:
            "Thank goodness that npc is dead he just whined every single area",
        },
        {
          who: "cinder",
          text: "promise me... you will defeat the vampire lord...",
        },
        { who: "wren", text: "...umm, so about the other two." },
        { who: "bram", text: "Look we surrender you dont have to kill us too" },
        {
          who: "odile",
          text: "Yeah i was a thrall before i can go back i know how to navigate that world",
        },
        {
          who: "morcant",
          text: "hahaha, yes, more thralls! hahahaa, wait do i have enough basement apartments for you all? umm",
        },
        {
          who: "morcant",
          text: "let me make some phone calls *pulls out vampire phone and teleports with vampire cloak*",
        },
      ],
      b4boss_clear: [
        {
          who: "neve",
          text: "good job {hero}, im proud of you. that took courage",
        },
        {
          who: "wren",
          text: "its over.",
          ironic: "yeah whatever, see if i care.",
        },
        {
          who: "grandma",
          text: ")Grandma voice) Darling, I have some cookies for you, oh goodness gracious theres a dead body (fire elemental) in my house",
        },
        {
          who: "morcant",
          text: "Hahahaha, not to worry granny, i'll have my thralls handle this....",
        },
        {
          who: "morcant",
          text: "btw i dont have any more apartments for at least another 6 months you guys are all living together in the 2 bedroom unit",
        },
        {
          who: "bat",
          text: "and me too! im your new companion & i am not toilet trained or vaccinated. i have so many zoonotic diseases",
        },
      ],
    },
  });
})();
