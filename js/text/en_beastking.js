// Lanternwitch — ACT 5B "The Beast King" (B-side): all writing. Placeholder voice; rewrite freely.
// From here on the bat ({bat}) speaks where Cinder used to. Allies' ironic lines: ironic:'...' / only:'ironic'|'sincere'.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b5camp: { name: "Granary Town", sub: "(Distant awooing)" },
      b5z1: { name: "The Highlands", sub: "Mind the sheep" },
      b5z2: { name: "Scarland", sub: "Is it fixed yet" },
      b5z3: { name: "High Street", sub: "Its raining" },
      b5z4: { name: "The Slums", sub: "3rd world country map" },
      b5z5: { name: "The Drain", sub: "All the water goes here" },
      b5z6: { name: "Werewolf Gym", sub: "Lunar routine" },
      b5boss: { name: "The Grand Arena", sub: "Home of the Werewolves" },
    },
    enemy: {
      weresheep: { name: "Weresheep" },
      highlandbull: { name: "Highland Bull" },
      kelpie: { name: "Kelpie" },
      haggis: { name: "Wild Haggis" },
      piper: { name: "Banshee Piper" },
      moorwolf: { name: "Moor Wolf" },
      hyenaman: { name: "Hyena Man" },
      boarman: { name: "Boar Man" },
      ratman: { name: "Rat Man" },
      werebear: { name: "Werebear" },
      packshaman: { name: "Pack Shaman" },
      wolfpup: { name: "Wolf Pup" },
      gentwolf: { name: "Gentleman Wolf" },
      bobbywolf: { name: "Constable Wolf" },
      sweep: { name: "Chimney Sweep" },
      lamplighter: { name: "Lamplighter" },
      stonewolf: { name: "Stone Wolf" },
      slumrat: { name: "Slum Rat" },
      feraldog: { name: "Feral Dog" },
      scavenger: { name: "Scavenger" },
      mudling: { name: "Mudling" },
      trashgolem: { name: "Trash Golem" },
      drainrunner: { name: "Drain Runner" },
      sewergator: { name: "Sewer Gator" },
      drainslime: { name: "Drain Slime" },
      pipewolf: { name: "Pipe Wolf" },
      gymwolf: { name: "Gym Wolf" },
      proteinbro: { name: "Protein Bro" },
      labwolf: { name: "Lab Wolf" },
      juicehound: { name: "Juice Hound" },
      spotter: { name: "Spotter" },
      hockeywolf: { name: "Winger" },
      goaliewolf: { name: "Goalie" },
      enforcerwolf: { name: "Enforcer" },
    },
    boss: {
      mudlord: { name: "Golem King", title: "Nasty mess", p2: "*glorp*" },
      alphatrainer: {
        name: "Sigma Wolf",
        title: "Operates on his own rules",
        p2: "Awooooo!",
      },
      beastking: {
        name: "{beastking}",
        title: "{Beastking.title}",
        p2: "Awooooo!",
        p3: "Awooooo! (2)",
      },
    },
    dlg: {
      // ---------------- granary (camp)
      b5camp_enter: [
        { who: "bat", text: "Did you have a good vacation?" },
        {
          who: "wren",
          text: "Yeah!",
          ironic: "it was ok i guess, whatever, heh",
        },
        {
          who: "bat",
          text: "listen the vampire lord  has a new mission for us",
        },
        { who: "morcant", text: "hahahahahahahahahahahahah you fools" },
        {
          who: "morcant",
          text: "i need you to stop the beast king and his wolves",
        },
        {
          who: "morcant",
          text: "they interfere with my evil plans... hahahahahha....",
        },
        { who: "odile", text: "yes master! i'll get {hero} to do it!" },
      ],
      gil_b5: [{ who: "gil", text: "*BUUUURP* excuse me" }],
      neve_b5: [
        { who: "neve", text: "I had such a good time with you on vacation!" },
        {
          who: "neve",
          text: "I hope we really do a great job impressing the vampire lord",
        },
      ],
      neve_b5_b: [
        {
          who: "neve",
          text: "Being a thrall sure has its benefits *wink* (paid vacations being the implication)",
        },
      ],
      bram_b5: [
        {
          who: "bram",
          text: "our first real mission, ill provide you w supplies",
        },
      ],
      bram_b5_b: [{ who: "bram", text: "*chews on a cheese stick*" }],
      odile_b5: [{ who: "odile", text: "you can do it right? im lazy" }],
      odile_b5_b: [
        {
          who: "odile",
          text: "i burned out too hard last time i was a thrall, id rather take a management position",
        },
      ],
      // ---------------- highlands
      b5z1_enter: [
        { who: "bat", text: "im landing out dude!" },
        { who: "wren", text: "neat, this is a great start!" },
        { who: "bat", text: "we gotta stop the beast king" },
      ],
      b5z1_clear: [{ who: "bat", text: "m" }],
      // ---------------- scarland
      b5z2_enter: [
        { who: "wren", text: "from highland to scarland" },
        { who: "bat", text: "im dude" },
      ],
      b5z2_clear: [
        { who: "bat", text: "we gotta stop the vampire lords enemies" },
      ],
      // ---------------- london
      b5z3_enter: [{ who: "wren", text: "this is a high class area" }],
      b5z3_clear: [{ who: "bat", text: "uh oh poor ppl ahead" }],
      // ---------------- slums
      b5z4_enter: [
        {
          who: "wren",
          text: "some ppl are so poor they turned into clay golems",
        },
        { who: "bat", text: "yeesh" },
      ],
      mudlord_intro: [{ who: "mudlord", text: "could you spare some change" }],
      mudlord_outro: [{ who: "wren", text: "ewwwwwwwwwwwwwwww" }],
      b5z4_clear: [{ who: "bat", text: "bodied that freak" }],
      // ---------------- drain
      b5z5_enter: [
        {
          who: "wren",
          text: "we gotta go thru the drain to get in the private gym",
        },
        { who: "bat", text: "couldnt have siad it better myself" },
      ],
      b5z5_clear: [
        {
          who: "bat",
          text: "*spreads disease into the water before we leave*",
        },
      ],
      // ---------------- den
      b5z6_enter: [
        { who: "wren", text: "woah, look at the mirrors here" },
        { who: "bat", text: "waow!" },
        {
          who: "wren",
          text: "i really look like that? i havent showered since act 3",
        },
      ],
      trainer_intro: [
        {
          who: "alphatrainer",
          text: "HNNNNNGGGGHHHH AAAAAAAAAAAAAUUUUUUGGHHHHHH",
        },
      ],
      trainer_outro: [
        { who: "alphatrainer", text: "gets crushed under a barbell and dies" },
      ],
      b5z6_clear: [
        {
          who: "bat",
          text: "freaking wolves man that one was loud it freaked me out i have sensitive hearing",
        },
        { who: "bat", text: "echolocation, ya feel me?" },
      ],
      // ---------------- the arena
      b5boss_enter: [
        {
          who: "bat",
          text: "FYI that last boss was not the beast king for clarity",
        },
        {
          who: "bat",
          text: "That was the sigma wolf, the beast king is the alpha wolf",
        },
        { who: "wren", text: "We gotta beat the beast king in a hockey match" },
        { who: "bat", text: "Its gonna be hard" },
      ],
      bk_intro: [
        { who: "beastking", text: "Awoooooo!!!!!!" },
        { who: "wren", text: "we challenge you to a hockey match!" },
        { who: "beastking", text: "Bring it on!! *flexes epic style*" },
        { who: "bat", text: "The blood pact demands we stop this guy" },
      ],
      bk_outro: [
        { who: "beastking", text: "nooooowooooo..." },
        { who: "wren", text: "Its over, beast king (male)." },
        { who: "beastking", text: "dies" },
      ],
      b5boss_clear: [
        { who: "morcant", text: "hahahahahahahahaha yesss,yessss!! excellent" },
        { who: "bat", text: "are you proud of us?!" },
        { who: "morcant", text: "hahahaha, ill get to that later.... " },
        {
          who: "morcant",
          text: "for now, i have another task for you... i still have 1 more enemy.... impeding my plans",
        },
      ],
    },
  });
})();
