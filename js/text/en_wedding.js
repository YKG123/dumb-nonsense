// Lanternwitch — ACT 8B "The Wedding" (B-side): all writing, and the B-route ending. Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b8camp: { name: "The Wedding Pavilion", sub: "His joy must be stopped" },
      b8z1: {
        name: "Monument Square",
        sub: "Vamp it up.",
      },
      b8z2: { name: "The Winter Siege", sub: "The fortress on the hill" },
      b8z3: { name: "The Armada", sub: "Wedding flight" },
      b8z4: { name: "The Balcony", sub: "Rooftops" },
      b8z5: { name: "The Library", sub: "Books" },
      b8z6: { name: "The Ballroom", sub: "The reception" },
      b8boss: {
        name: "The Oratory",
        sub: "Death to the vampire lord",
      },
    },
    enemy: {
      statueguard: { name: "Statue Guard" },
      batswarm: { name: "Bat Swarm" },
      bloodknight: { name: "Blood Knight" },
      thrallzealot: { name: "Thrall Zealot" },
      wedgargoyle: { name: "Gargoyle" },
      wintersoldier: { name: "Winter Soldier" },
      siegebowman: { name: "Crossbowman" },
      oilpot: { name: "Boiling Oil Man" },
      warhound: { name: "War Hound" },
      siegeogre: { name: "Siege Ogre" },
      skypirate: { name: "Sky Pirate" },
      deckgunner: { name: "Deck Cannon" },
      harpoonist: { name: "Harpoonist" },
      cloudray: { name: "Cloud Ray" },
      boatswain: { name: "Boatswain" },
      butler: { name: "Butler" },
      vampiress: { name: "Vampiress" },
      windwraith: { name: "Wind Wraith" },
      waiterbat: { name: "Waiter" },
      bookwyrm: { name: "Bookwyrm" },
      flyingbook: { name: "Flying Book" },
      librarian: { name: "Night Librarian" },
      inkling: { name: "Inkling" },
      tomeguardian: { name: "Tome Guardian" },
      dancer: { name: "Ballroom Dancer" },
      noblevamp: { name: "Vampire Noble" },
      cupid: { name: "Cupid" },
      bridesmaid: { name: "Bridesmaid" },
      organist: { name: "The Organ" },
      bride: { name: "{lovegod}" },
    },
    boss: {
      bestman: {
        name: "The Best Man",
        title: "Literally who",
        p2: "Yarg",
      },
      groom: {
        name: "{vamplord.rank} {vamplord}",
        title: "Vampire Lord Groom",
        p2: "DONT INTERRUPT MY WEDDING",
        p3: "I JUST WANT TO BE NORMAL AND HAPPY",
      },
    },
    dlg: {
      // ---------------- the pavilion (camp)
      b8camp_enter: [
        { who: "neve", text: "Oh hey, I uh, didn't realize you were invited" },
        {
          who: "wren",
          text: "Listen up you rat thrall i need to kill the vampire lord",
        },
        {
          who: "neve",
          text: "W-whawat? But he's our master?!",
        },
        {
          who: "wren",
          text: "Not anymore, he betrayed me",
          ironic:
            "I got bored of that, i feel like studying my ancient runes now",
        },

        {
          who: "odile",
          text: "If you kill the vampire lord it will free all of us, though i dont really know what to do with my life after that, maybe get enslaved by a different mythological creature?",
          ironic: "Very well, it seems you have put a lot of thought into this",
        },
        {
          who: "bram",
          text: "Freedom, hmm, that might be nice, i would go into a campus and set up a shop where i buy and sell items",
          ironic: "If you want to do it, we wont stop you",
        },
        { who: "wren", text: "Its time to end this" },
        {
          who: "bat",
          text: "Bat it up! *gives everyone in the room an obscure zoonotic virus*",
        },
      ],
      gil_b8: [
        {
          who: "gil",
          text: "I think that bat of yours gave me an illness that i have never heard of before",
        },
      ],
      bram_b8: [{ who: "bram", text: "*cough choke*" }],
      neve_b8: [
        {
          who: "neve",
          text: "I would rather you didnt kill the vampire lord, i have a crush on him",
        },
      ],
      neve_b8_b: [
        {
          who: "neve",
          text: "He's a billionare vampire, he's literally so dreamy...",
        },
      ],
      odile_b8: [
        {
          who: "odile",
          text: "Im really not sure the direction of my life right now",
        },
      ],
      odile_b8_b: [
        {
          who: "odile",
          text: "Alright, go on, git",
        },
      ],
      // ---------------- the monument
      b8z1_enter: [
        { who: "wren", text: "A vampire monument" },
        { who: "bat", text: "He's a billionare he can do that" },
        {
          who: "neve",
          text: "What a great wedding, i wish it was him and me~",
        },
      ],
      b8z1_clear: [
        {
          who: "bat",
          text: "Bat it up!",
        },
      ],
      // ---------------- the winter siege
      b8z2_enter: [
        { who: "wren", text: "Holy crap a winter foretress" },
        { who: "neve", text: "Its not too late to surrender!" },
      ],
      b8z2_clear: [
        {
          who: "bat",
          text: "Copy of Bat it up! (1)",
        },
      ],
      // ---------------- the armada
      b8z3_enter: [
        {
          who: "wren",
          text: "I gotta take this airship fleet to the vampire lords apartment tower banquet hall",
        },
        { who: "bat", text: "Bat it up!" },
      ],
      b8z3_clear: [
        {
          who: "bat",
          text: "*cough choke*",
        },
      ],
      // ---------------- the balcony
      b8z4_enter: [
        { who: "wren", text: "I gotta go thru the balconies" },
        {
          who: "neve",
          text: "Okay, if you kill the vampire lord can i at least record it?",
        },
      ],
      b8z4_clear: [{ who: "bat", text: "Bat it up!" }],
      // ---------------- the library
      b8z5_enter: [
        {
          who: "wren",
          text: "I dont have time to read books atm but i would love to see if they have anything on ancient runes",
        },
        {
          who: "bat",
          text: "I can accompany you on your quest to study ancient runes after this",
        },
        { who: "wren", text: "Sure" },
      ],
      b8z5_clear: [
        {
          who: "wren",
          text: "I cant let the vampire lord be happy",
        },
        { who: "bat", text: "He betrayed us" },
        { who: "wren", text: "Can't beleive it" },
      ],
      // ---------------- the ballroom
      b8z6_enter: [
        {
          who: "wren",
          text: "Finally we're here (we broke in thru the ceiling)",
        },
        { who: "neve", text: "*sighs wistfully*" },
      ],
      bestman_intro: [
        {
          who: "bestman",
          text: "Im vamping out dude",
        },
        { who: "wren", text: "hes an imposter" },
        {
          who: "bestman",
          text: "I see you have grown wise to our vampire tricks",
        },
      ],
      bestman_outro: [{ who: "bestman", text: "Urgh agh ugh dies" }],
      b8z6_clear: [
        {
          who: "bat",
          text: "Bat it up!",
        },
      ],
      // ---------------- the oratory (FINAL)
      b8boss_enter: [
        {
          who: "wren",
          text: "This is the final showdown we have to stop the vampire lord",
        },
        { who: "neve", text: "He's so dreamy though" },
      ],
      wed_intro: [
        {
          who: "morcant",
          text: "HAHahahahahahaha... finally my evil plan to have a stable marriage with someone who is also immortal like me so i dont have to constantly keep forming new relationships is coming to fruition... hahahahaha",
        },
        { who: "wren", text: "Not so fast, im here to kill you, vampire scum" },
        {
          who: "morcant",
          text: "Hahahahahahhahahahaha....",
        },
        {
          who: "amarelle",
          text: "Im the love goddess (also immortal, reference to the previous pantheon chapter), currently i am in love w/ the vampire lord",
        },
        {
          who: "morcant",
          text: "Hahahhaha... yes..... i just want to be happy....",
        },
        { who: "amarelle", text: "Same" },
        { who: "wren", text: "I wont let that happen!" },
      ],
      wed_outro: [
        { who: "morcant", text: "dies" },
        { who: "amarelle", text: "also dies" },
        {
          who: "wren",
          text: "GOOD",
        },
      ],
      b8boss_clear: [
        {
          who: "bat",
          text: "well we stopped the vampire lord what now?",
        },
        { who: "wren", text: "im gonna go study my ancient runes" },
        { who: "bram", text: "im good to keep buying and selling things" },
        {
          who: "gil",
          text: "personally im done buying and selling things, like im DONE dude im gonna start a life of crime",
        },
        {
          who: "odile",
          text: "i guess i'll just hang out and see what happens",
        },
        {
          who: "neve",
          text: "im probably going to kill myself offcamera, dont do a wellness check on me",
        },
      ],
    },
    // the B-route ending (js/ui/ui.js ending screen picks it on route b)
    endingB: {
      lines: [
        "You stopped the vampire lord congrats.",
        "Now you can finally get back to studying your ancient runes (which are the endgame content).",
      ],
      credits:
        "Good job you stopped the vamp lord (after helping him for like five acts) but the game continues, as all ARPGS do after you kill the final boss.",
    },
  });
})();
