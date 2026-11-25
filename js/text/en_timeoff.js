// Lanternwitch — ACT 4B "Time Off" (B-side): all writing. Placeholder voice; rewrite freely.
// Route B dialogue may carry  ironic:'other text'  (shown when she sided with him "ironically") or  only:'ironic'|'sincere'.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b4camp: { name: "Thrall International Airport", sub: "Departures" },
      b4z1: { name: "Paradise", sub: "All inclusive" },
      b4z2: { name: "Deep Blue Aquarium", sub: "Please do not tap the glass" },
      b4z3: { name: "Sunny Pines Golf Club", sub: "Members only" },
      b4z4: { name: "Christmas Village", sub: "It is always December here" },
      b4z5: { name: "Balloon Festival", sub: "A thousand paper lanterns" },
      b4z6: { name: "Arc-en-Ciel Avenue", sub: "The long way to grandmas" },
      b4boss: { name: "Grandma's House", sub: "Wipe your feet" },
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
        title: "He Knows When You Are Sleeping",
        p2: "HO HO HO. NAUGHTY LIST.",
      },
      balloondog: {
        name: "The Balloon Dog",
        title: "Very Good Boy (Inflatable)",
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
          text: "A whole week off! The master has never done this before.",
        },
        { who: "wren", text: "Where do you want to go?" },
        { who: "neve", text: "Everywhere!! The beach! The aquarium! Golf!" },
        {
          who: "cinder",
          text: "Great. A vacation. While {vamplord} does whatever his plan is.",
          ironic: "A vacation is a great cover for the bit honestly.",
        },
        { who: "gil", text: "I got us a group rate. Shop is open at gate B." },
      ],
      gil_b4: [
        { who: "gil", text: "Duty free. Thats a joke, nothing is free." },
      ],
      gil_b4_b: [
        {
          who: "gil",
          text: "I sold my insurance to a guy on the plane. Old habits.",
        },
      ],
      neve_b4: [
        {
          who: "neve",
          text: "Ive never been on a plane! Do they have little peanuts?",
        },
      ],
      neve_b4_b: [
        {
          who: "neve",
          text: "Grandma invited us to dinner at the end of the week.",
        },
        { who: "wren", text: "Whose grandma?" },
        {
          who: "neve",
          text: "Yours! She called the basement. Shes very nice.",
        },
      ],
      // ---------------- paradise
      b4z1_enter: [
        { who: "neve", text: "The sand is rainbow colored!! Look!" },
        {
          who: "wren",
          text: "The water is so shallow you can walk out forever.",
        },
        { who: "cinder", text: "I cant swim. Im a fire." },
      ],
      b4z1_clear: [
        {
          who: "neve",
          text: "Next is the aquarium! I bought us matching tickets.",
        },
        { who: "cinder", text: "Is this a date" },
        { who: "neve", text: "Its platonic!" },
      ],
      // ---------------- the aquarium
      b4z2_enter: [
        {
          who: "neve",
          text: "Look at the fish! Theres a lake on the roof too!",
        },
        { who: "wren", text: "The penguins are giving us a look." },
      ],
      b4z2_clear: [
        { who: "neve", text: "That was so fun. Do you golf?" },
        { who: "wren", text: "No." },
        { who: "neve", text: "Me neither!" },
      ],
      // ---------------- golf
      b4z3_enter: [
        { who: "neve", text: "Three holes. Par is like, three?" },
        { who: "cinder", text: "The golfers are hitting balls at us." },
        { who: "wren", text: "Then we play through." },
      ],
      b4z3_clear: [
        { who: "neve", text: "Hole in one! ...Was that a hole in one?" },
        { who: "wren", text: "That was a gopher." },
      ],
      // ---------------- christmas village
      b4z4_enter: [
        { who: "neve", text: "Its Christmas! In the summer!" },
        { who: "wren", text: "Wow the lights are beautiful." },
        {
          who: "cinder",
          text: "Look at the tree in the square. ...Is that Santa? Why does he look mad",
        },
      ],
      santa_intro: [
        {
          who: "mallsanta",
          text: "HO HO HO. Someone has been VERY naughty this year.",
        },
        { who: "wren", text: "Is it me?" },
        { who: "mallsanta", text: "Its you." },
      ],
      santa_outro: [
        { who: "cinder", text: "His beard came off. That was a mall Santa." },
      ],
      b4z4_clear: [
        {
          who: "neve",
          text: "Theres a balloon festival tonight! With lanterns!",
        },
      ],
      // ---------------- the balloon festival
      b4z5_enter: [
        { who: "neve", text: "Its so pretty..." },
        { who: "wren", text: "It really is." },
        {
          who: "cinder",
          text: "This is nice. I hate that this is nice.",
          ironic: "Ok this is actually really nice.",
        },
      ],
      bdog_intro: [
        { who: "balloondog", text: "*SQUEAK*" },
        { who: "neve", text: "Its a good boy!" },
        { who: "cinder", text: "It is NOT a good boy" },
      ],
      bdog_outro: [
        { who: "wren", text: "It popped." },
        { who: "neve", text: "Noooo" },
      ],
      b4z5_clear: [
        {
          who: "neve",
          text: "Grandmas house is just down the rainbow road. Literally.",
        },
      ],
      // ---------------- arc-en-ciel avenue
      b4z6_enter: [
        { who: "wren", text: "My grandma lives at the end of a rainbow?" },
        { who: "neve", text: "The address says Arc-en-Ciel Avenue." },
        {
          who: "cinder",
          text: "Hey boss. Its been a good week right? You had fun?",
        },
        { who: "wren", text: "Yeah. Why?" },
        { who: "cinder", text: "No reason." },
      ],
      b4z6_clear: [{ who: "neve", text: "I smell cookies!" }],
      // ---------------- grandma's house: the intervention
      b4boss_enter: [
        { who: "grandma", text: "Come in dear! Your friends are upstairs." },
        { who: "wren", text: "My friends?" },
        { who: "grandma", text: "They said it was a surprise." },
      ],
      int_intro: [
        { who: "cinder", text: "Boss. Sit down. This is an intervention." },
        { who: "bram", text: "We are all really worried about you." },
        {
          who: "odile",
          text: "You are the thrall of a vampire lord. You robbed a hospital.",
        },
        {
          who: "wren",
          text: "It was a blood bank.",
          ironic: "Guys its IRONIC. Its a bit. I said ironically.",
        },
        {
          who: "cinder",
          text: "We are taking you home. By force if we have to.",
          ironic: "Ironic or not you are still doing crimes!!",
        },
        { who: "neve", text: "Um. Should I wait outside?" },
      ],
      int_outro: [
        { who: "cinder", text: "Boss... I just wanted... my witch back..." },
        { who: "wren", text: "Cinder?" },
        { who: "cinder", text: "Keep the lantern. Its yours." },
        { who: "wren", text: "CINDER!" },
        { who: "bram", text: "Ok. Ok we surrender. Please dont hurt us." },
        { who: "odile", text: "We will come quietly. All of us." },
        {
          who: "morcant",
          text: "Hahahaha... two more thralls for the basement. Excellent, my thrall.",
        },
      ],
      b4boss_clear: [
        { who: "wren", text: "..." },
        { who: "neve", text: "Im so sorry about your lantern spirit." },
        { who: "grandma", text: "Who wants cookies?" },
        {
          who: "morcant",
          text: "The vacation is over. My rival grows bolder. Come back to work.",
        },
        {
          who: "morcant",
          text: "And take this. A new familiar. Every witch needs one.",
        },
        { who: "bat", text: "Squeak. Hi. Im {bat}. I am a bat." },
      ],
    },
  });
})();
