// Lanternwitch — ACT 4 "The Darkened Suburbs": all writing (zones, enemies, bosses, NPCs, dialogue). Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      safehouse: { name: "The Boarded House", sub: "Its a good house" },
      subdivision: { name: "Lost Subdivision", sub: "Urban blight" },
      manor: { name: "{sascha} Manor", sub: "Master, when is my lunch?" },
      crypt: { name: "Kitty Crypt", sub: "Nine lives, baby" },
      letters: { name: "The Letter Factory", sub: "They make letters here" },
      assembly: { name: "Assembly Line", sub: "Forklift certified" },
      parkinggarage: { name: "Netsu Parking Garage", sub: "Validated parking" },
      netsu: { name: "{netsu} Networks", sub: "Your call is important to us" },
    },
    enemy: {
      streetghoul: { name: "Street Ghoul" },
      skinwalker: { name: "Skinwalker" },
      porchmoth: { name: "Porchlight Moth" },
      nightdog: { name: "Night Dog" },
      lurkerneighbour: { name: "The Neighbour" },
      catmaid: { name: "Zombie Cat Maid" },
      platethrower: { name: "Plate Maid" },
      dustbunny: { name: "Dust Bunny" },
      feral: { name: "Feral" },
      cryptcat: { name: "Crypt Cat" },
      catmummy: { name: "Cat Mummy" },
      sphinxguard: { name: "Sphinx Guard" },
      letterling: { name: "Letterling" },
      pressbot: { name: "Press Bot" },
      welder: { name: "Welder" },
      inkblot: { name: "Ink Blot" },
      forkbot: { name: "Forklift" },
      flameclerk: { name: "Flame Clerk" },
      emberintern: { name: "Ember Intern" },
      firewall: { name: "Firewall" },
      heatsink: { name: "Heat Sink" },
      pyrotech: { name: "Pyro Tech Support" },
    },
    boss: {
      headmaid: {
        name: "Head Maid {neko}",
        title: "Catgirl Matriarch",
        p2: "Nya~",
      },
      sascha: {
        name: "Lady {sascha}",
        title: "Countess of the Kitty Crypt",
        p2: "Meow (derogatory)",
        p3: "HISSSSSS!",
      },
      foreman: {
        name: "Man Alphabeticist",
        title: "Alphabet",
        p2: "QWERTYDVORAK",
      },
      netsu: {
        name: "{netsu}",
        title: "Chief Infernal Officer",
        p2: "Circle of flame!",
        p3: "Im gonna fire you  LOOOOOL get it like fire lmfaoooo",
      },
    },
    dlg: {
      garage_enter: [
        { who: "cinder", text: "the office is right above us" },
        { who: "wren", text: "i always forget where i parked" },
      ],
      safehouse_enter: [
        { who: "odile", text: "We have to save the city" },
        { who: "cinder", text: "Oh man the whole city" },
        { who: "odile", text: "Yeah its overrun by horrors and shit" },
      ],
      bram_safe: [{ who: "bram", text: "good to be safe" }],
      bram_safe_b: [{ who: "bram", text: "*smokes a fat cigar*" }],
      odile_safe: [
        {
          who: "odile",
          text: "Just explore the city and try to save it from all the horrors",
        },
        { who: "odile", text: "Should be a reasonable task" },
      ],
      odile_safe_b: [{ who: "odile", text: "*vomits on the floor*" }],
      subdiv_enter: [
        { who: "wren", text: "Ok" },
        { who: "cinder", text: "Lets try it" },
      ],
      manor_enter: [
        { who: "wren", text: "Catgirl manor huh" },
        { who: "cinder", text: "Yeah" },
      ],
      maid_intro: [
        { who: "headmaid", text: "Im the maid baby" },
        { who: "wren", text: "Oh" },
      ],
      maid_outro: [{ who: "headmaid", text: "Its over" }],
      manor_clear: [{ who: "cinder", text: "Owari da" }],
      crypt_enter: [
        { who: "cinder", text: "Im crypting out dude" },
        { who: "wren", text: "Same" },
      ],
      sascha_intro: [
        { who: "sascha", text: "Nya~ (derogatory)" },
        { who: "cinder", text: "Hey!" },
      ],
      sascha_outro: [
        { who: "sascha", text: "Nyooo..." },
        { who: "wren", text: "Rude cat" },
      ],
      crypt_clear: [{ who: "cinder", text: "Ok go next" }],
      letters_enter: [
        { who: "wren", text: "Wow the alphabet factory" },
        {
          who: "cinder",
          text: "Letters are deeply important to a lot of people",
        },
        { who: "wren", text: "I learned about this in school" },
      ],
      assembly_enter: [
        { who: "cinder", text: "This is where they make letters" },
      ],
      foreman_intro: [
        { who: "foreman", text: "ABCDEFG" },
        { who: "wren", text: "Oh no hes lettermad" },
        { who: "foreman", text: "HIJKLMNOP" },
      ],
      foreman_outro: [{ who: "foreman", text: "QRSTUVWXYZ" }],
      assembly_clear: [
        { who: "cinder", text: "we gotta go to the main office tower now" },
      ],
      netsu_enter: [
        { who: "wren", text: "This is the tower" },
        { who: "cinder", text: "Get climbing" },
      ],
      netsu_intro: [
        { who: "netsu", text: "Im the boss" },
        { who: "wren", text: "True" },
        { who: "netsu", text: "Die" },
      ],
      netsu_outro: [
        { who: "netsu", text: "I failed...." },
        { who: "cinder", text: "Were you the eternal night curse guy?" },
        {
          who: "netsu",
          text: "No... ask my venture capitalist funding guy... baron ... flutia....",
        },
      ],
      netsu_clear: [
        { who: "odile", text: "baron flutia..." },
        { who: "odile", text: "he has a gigamansion in the sky realm" },
      ],
    },
  });
})();
