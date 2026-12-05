// Lanternwitch — ACT 2 "The Dark Kingdom": all writing (zones, enemies, bosses, NPCs, dialogue).
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      a2camp: { name: "Lantern Camp", sub: "Enemies of the vampire-state" },
      a2z1: { name: "Dark Forest", sub: "It used to be bright" },
      shadowvillage: { name: "Shadow Village", sub: "Lights out" },
      a2z2: { name: "Graveyard", sub: "Beware the gravemaster" },
      a2z3: { name: "The Ramparts", sub: "The vampires wings" },
      belltower: { name: "The Belltower", sub: "For whom it tolls" },
      a2z4: { name: "The Sanguine Halls", sub: "Its vamping time" },
      a2boss: { name: "The Crimson Throne", sub: "ITS HIM THE VAMP" },
    },
    enemy: {
      husk: { name: "Hollow Husk" },
      bat: { name: "Grim Bat" },
      wolf: { name: "Dire Wolf" },
      skelarcher: { name: "Bone Archer" },
      wisp: { name: "Grave Wisp" },
      skull: { name: "Ember Skull" },
      necro: { name: "Bone-Caller" },
      thrall: { name: "Blood Thrall" },
      spawn: { name: "Vampire Spawn" },
      leech: { name: "Blood Tick" },
      gargoyle: { name: "Rampart Gargoyle" },
      armour: { name: "Haunted Armour" },
    },
    boss: {
      gravewarden: {
        name: "The Gravewarden",
        title: "Keeper of the Hollow Plots",
        p2: "KILLING TIME.",
      },
      seneschal: {
        name: "Ser {vael}",
        title: "Seneschal of the Sanguine Halls",
        p2: "Im vamping out dude.",
      },
      morcant_shade: {
        name: "Lord {vamplord}",
        title: "The Crimson Sovereign",
        p2: "You'll never match my vamp power",
        p3: "I am literally immortal.",
      },
    },
    npc: {
      bram: { name: "Old {bram}" },
      odile: { name: "Sister {odile}" },
      cinder: { name: "{cinder}" },
      wren: { name: "{hero}" },
    },
    dlg: {
      shadowvillage_enter: [
        { who: "wren", text: "Was this village always so evil?" },
        { who: "cinder", text: "Vampire worshippers moved in and ruined this place" },
      ],
      belltower_enter: [
        { who: "cinder", text: "We gotta go thru the bell area" },
        { who: "wren", text: "I'd like to try ringing a particularly large one by hitting it" },
      ],
      // ---------------- camp
      a2camp_enter: [
        {
          who: "cinder",
          text: "this is the lanterncamp, they should know a thing or two about curselifting.",
        },
        { who: "wren", text: "Yeah maybe its {vamplord.title}" },
        { who: "cinder", text: "Good idea." },
      ],
      bram_a2: [
        { who: "bram", text: "Good to see you alive." },
        { who: "bram", text: "I sell and buy stuff." },
      ],
      bram_a2_b: [{ who: "bram", text: "I'm chilling." }],
      odile_a2: [
        { who: "odile", text: "You better go kill {vamplord.title}." },
      ],
      odile_a2_teach: [
        { who: "odile", text: "Just uh do whatever thats the tutorial" },
      ],
      odile_a2_morcant: [
        { who: "wren", text: "Do you know {vamplord.title}?" },
        { who: "odile", text: "They ressurected him at a ritual site." },
        { who: "odile", text: "That sucks man." },
      ],
      // ---------------- zone banter
      a2z1_enter: [{ who: "wren", text: "This is a nice area." }],
      a2z1_clear: [{ who: "cinder", text: "Hell yeah." }],
      a2z2_enter: [
        { who: "cinder", text: "Graves." },
        { who: "wren", text: "and SKELETONES." },
        { who: "cinder", text: "Skeleton archers~" },
      ],
      a2_warden_intro: [
        { who: "gravewarden", text: "IMMA KILL YOU STUPID ASS." },
        { who: "wren", text: "Oh no, it's the boss!!" },
      ],
      a2_warden_outro: [
        { who: "cinder", text: "phew" },
        { who: "wren", text: "got em" },
      ],
      a2z2_clear: [
        { who: "wren", text: "was a good graveyard" },
        { who: "cinder", text: "yeah" },
      ],
      a2z3_enter: [
        { who: "wren", text: "This is the vampire kings castle" },
        { who: "cinder", text: "Wrong, its his ramparts" },
        { who: "cinder", text: "Thats what comes before the castle" },
      ],
      a2z3_clear: [
        { who: "wren", text: "Can we go to the castle now?" },
        { who: "cinder", text: "Yeah" },
      ],
      a2z4_enter: [
        { who: "wren", text: "Okay so THIS is the castle" },
        { who: "cinder", text: "correct" },
        { who: "cinder", text: "{Vamplord.title} should be here" },
      ],
      a2_sen_intro: [
        { who: "seneschal", text: "Do you dare distrub my master?" },
        { who: "wren", text: "Is your master {vamplord.title}?" },
        { who: "seneschal", text: "But enough talk, DIE!" },
      ],
      a2_sen_outro: [
        { who: "seneschal", text: "Shit" },
        { who: "cinder", text: "Hmmm" },
        { who: "wren", text: "Yeah that wasn't {vamplord.title}" },
      ],
      a2z4_clear: [
        { who: "wren", text: "So where is {vamplord.title}?" },
        { who: "cinder", text: "Lets try this next room." },
      ],
      // ---------------- boss
      a2boss_enter: [
        { who: "cinder", text: "Holy crap, it's {vamplord.title}!!!!" },
        { who: "wren", text: "We have to stop {vamplord.title}!!!" },
        { who: "cinder", text: "True!!!" },
      ],
      a2_boss_intro: [
        { who: "morcant_shade", text: "Hahahahaa.. eternal night and shit..." },
        { who: "wren", text: "Vampire lord, were here to stop you!" },
        { who: "morcant_shade", text: "What? Not possible." },
        { who: "cinder", text: "Lets show him our true power." },
        { who: "morcant_shade", text: "Hahahhahha. Im literally immportal..." },
        { who: "wren", text: "What?" },
      ],
      // the route choice (js/ui/ui.js dialog choice -> LW.Game.choose): A = vow to destroy him (hologram reveal, acts 3-8),
      // B = become his thrall (acts 3b-8b, daylight), B ironic = same route, some lines differ (flags.ironic)
      a2_boss_outro: [
        { who: "wren", text: "We did it we stopped {vamplord.title}!" },
        { who: "cinder", text: "Yes! Wait? He's alive?" },
        {
          who: "morcant_shade",
          text: "Wait, you just want the eternal night lifted?",
        },
        {
          who: "morcant_shade",
          text: "Sure. Thats only one step in my master plan hehehe...",
        },
        {
          who: "morcant_shade",
          text: "As long as you become my thrall... hahhaha..",
        },
        { who: "cinder", text: "Dont do it, he's evil!!!" },
        {
          who: "wren",
          text: "Hmm what should i do...",
          choice: [
            {
              text: "Vow to destroy {vamplord.title}",
              set: { route: "a", ironic: 0 },
              then: "a2_boss_outro_a",
            },
            {
              text: "Side with {vamplord.title}",
              set: { route: "b", ironic: 0 },
              then: "a2_boss_outro_b",
            },
            {
              text: "Side with {vamplord.title} (ironically)",
              set: { route: "b", ironic: 1 },
              then: "a2_boss_outro_b",
            },
          ],
        },
      ],
      a2_boss_outro_a: [
        { who: "wren", text: "Never. I vow to destroy you." },
        { who: "morcant_shade", text: "You fools.. it was a hologram..." },
        { who: "wren", text: "Shit, its a vampire trick" },
        { who: "morcant_shade", text: "Hahahahaha..." },
        { who: "cinder", text: "Damn he fooled us." },
        { who: "wren", text: "So where is he actually." },
        {
          who: "cinder",
          text: "I know this one NPC, she is a good vamp tracker but she's blind.",
        },
        {
          who: "cinder",
          text: "She was on vacation on a cruise when the curse hit; we better go save her from the vamps.",
        },
        {
          who: "wren",
          text: "We have to stop the <vamplord.title>",
        },
      ],
      a2_boss_outro_b: [
        {
          who: "wren",
          text: "Ok, ill be your thrall, as long as I can study my ancient runes.",
          ironic: "Okay, I'll be your thrall, but like, just as a joke",
        },
        {
          who: "morcant_shade",
          text: "Hahahahhhahaha... you will have all the runes you wish.... hehehehe....",
          ironic: "Hahahahhhahaha... perffect..... sluuuurp.",
        },
        {
          who: "cinder",
          text: "Holy frick {hero}, this is NOT an appropriate solution",
        },
        {
          who: "morcant_shade",
          text: "Come to my basement apartment... haaaa... you will have a few evil roommates.. hahaaaa",
        },
        { who: "wren", text: "A basement apartment?" },
        {
          who: "morcant_shade",
          text: "Hahahahaha... my real estate investments...",
        },
        {
          who: "cinder",
          text: "This is so bad... {hero}, you really can't do this...",
        },
        {
          who: "wren",
          text: "I have my reasons.",
          ironic: "It's fine: I'm only enslaving myself ironically.",
        },
      ],
    },
  });
})();
