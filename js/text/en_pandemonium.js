// ============================================================ ACT 8 — PANDEMONIUM: all writing
(function () {
  window.LW.addText({
    zone: {
      a8camp: { name: "Dreamers Chapel", sub: "Respite amongst nightmare" },
      a8z1: { name: "The Flesh Pits", sub: "The Amalagram hungers" },
      a8z2: { name: "The Data Center", sub: "Can computers dream?" },
      a8z3: { name: "Psychic Gardens", sub: "Rapid eye movement" },
      a8z4: { name: "Nightmare Vein", sub: "A cruel rift" },
      subspace: { name: "Subspace", sub: "Eyes in the sky" },
      a8boss1: {
        name: "The Dreamer's Throne",
        sub: "Woe to those who dream here",
      },
      a8boss2: { name: "The Blood Eclipse", sub: "Edge of dawn baby" },
      endcamp: { name: "Runic Chapel", sub: "Your place of study" },
    },
    enemy: {
      hound: { name: "Skinless Hound" },
      brute: { name: "Stitched Brute" },
      maw: { name: "Tooth-Maw" },
      pustule: { name: "Bile Pustule" },
      impdrone: { name: "Chrome Imp" },
      trooper: { name: "Choir Trooper" },
      turretnode: { name: "Hymn Node" },
      servitor: { name: "Repair-Priest" },
      gazer: { name: "Eye-Gazer" },
      gazer2: { name: "Ember Gazer" },
      sporefairy: { name: "Spore-Fairies" },
      snapflower: { name: "Snapping Lily" },
      mantis: { name: "Petal Mantis" },
      dreamshade: { name: "Dream-Shade" },
      mirrorwitch: { name: "Mirror-Witch" },
    },
    boss: {
      amalgam: {
        name: "The Amalgam",
        title: "Gross Abomination",
        p2: "WERDHHDSAAAAFDASDSDVNgh",
      },
      overseer: {
        name: "Overseer",
        title: "Root Orchestrator",
        p2: "This incident will be reported.",
      },
      bloom: { name: "The Ocululous", title: "Psychic Watcher", p2: "BEHOLD" },
      azgoroth: {
        name: "{azgoroth}",
        title: "The Dreaming King",
        p2: "You will know me.",
        p3: "I'm dreaming out dude!!!",
      },
      morcant_ascendant: {
        name: "{vamplord}, {vamplord.rank}",
        title: "Eternal Night {vamplord.rank} Ascendant",
        p2: "Let it be NIGHT",
        p3: "I'm vamping out, dude!!",
        p4: "Nightmare prevails!",
      },
    },
    dlg: {
      gap_enter: [
        { who: "cinder", text: "this is the space between dreams" },
        { who: "wren", text: "is that a train" },
      ],
      // ---- endgame town (after Deeper Night)
      endcamp_enter: [
        {
          who: "cinder",
          text: "Thank you for helping stop the curse of eternal night!!",
          route: "a",
        },
        {
          who: "wren",
          text: "Yeah finally, so can I get back to studying my ancient runes?",
          route: "a",
        },
        {
          who: "cinder",
          text: "I mean sure do whatever you want",
          route: "a",
        },
        // B route: Cinder died at the intervention (act 4B), the bat took her place
        { who: "bat", text: "We did it!! We stopped the vampire lord.", route: "b" },
        { who: "wren", text: "Yeah finally, so can I get back to studying my ancient runes?", route: "b" },
        { who: "bat", text: "Sure that sounds like fun", route: "b" },
      ],
      bram_end: [
        { who: "bram", text: "Im forever gonna be the shop guy, sigh." },
      ],
      odile_end: [
        {
          who: "odile",
          text: "Have fun with your ancient runes, I tried it once but i didnt really get it",
        },
      ],
      // ---- camp
      a8camp_enter: [
        { who: "cinder", text: "We made it to the final area." },
        { who: "wren", text: "Awesome." },
        {
          who: "cinder",
          text: "But there will be lots of nightmares so be careful.",
        },
      ],
      bram_a8: [
        { who: "wren", text: "Hey how you doing." },
        { who: "bram", text: "Mate, this place smells insane." },
      ],
      odile_a8: [
        {
          who: "odile",
          text: "Have you killed {vamplord.title} yet? I've been asking you to do that for like 4 acts now.",
        },
      ],
      // ---- the Flesh Pits
      a8z1_enter: [{ who: "cinder", text: "Ewwwwwwwwwwwwwwwwwwwwwwwwwwwww." }],
      amalgam_intro: [
        { who: "amalgam", text: "AAAGGHAGHAHGHAHAHGHDFKJHGKJVCBSLKJCVBJ." },
        { who: "wren", text: "Aaaaaaaaaah!" },
      ],
      amalgam_outro: [
        { who: "amalgam", text: "gdfkblskvdvck" },
        { who: "cinder", text: "Gross..." },
      ],
      a8z1_clear: [
        { who: "wren", text: "." },
        { who: "cinder", text: "" },
      ],
      // ---- the Iron Choir
      a8z2_enter: [
        { who: "cinder", text: "This place has lots of servers" },
        { who: "wren", text: "True" },
      ],
      overseer_intro: [
        { who: "overseer", text: "Im the top AI" },
        { who: "wren", text: "Lets get his ass" },
      ],
      overseer_outro: [
        { who: "overseer", text: "SHIT" },
        { who: "cinder", text: "hell yeah" },
      ],
      a8z2_clear: [{ who: "wren", text: "we made it" }],
      // ---- the Garden of Gazes
      a8z3_enter: [
        { who: "cinder", text: "Weird flower area" },
        { who: "wren", text: "Yeah its like psychic or something" },
        { who: "cinder", text: "Wild" },
      ],
      bloom_intro: [
        { who: "bloom", text: "0_0" },
        { who: "wren", text: "o_o" },
      ],
      bloom_outro: [
        { who: "bloom", text: "x_x" },
        { who: "cinder", text: "xD" },
      ],
      a8z3_clear: [{ who: "wren", text: "Got em" }],
      // ---- the Shattered Dream
      a8z4_enter: [
        {
          who: "cinder",
          text: "Its all our previous nightmare combined, we gotta stop them all",
        },
        { who: "wren", text: "A little creatively bankrupt if you ask me" },
        { who: "cinder", text: "Yeah well we didnt prompt it strongly enough" },
      ],
      a8z4_clear: [
        { who: "cinder", text: "Okay" },
        { who: "wren", text: "Yeah" },
      ],
      // ---- Azgoroth
      a8boss1_enter: [
        { who: "cinder", text: "Its him" },
        { who: "wren", text: "{Vamplord.title}?" },
        {
          who: "cinder",
          text: "No I dont know who this is actually but lets stop him.",
        },
      ],
      azgoroth_intro: [
        { who: "azgoroth", text: "IM THE BOSS" },
        { who: "wren", text: "This isnt {vamplord.title}, who is this guy?" },
        { who: "azgoroth", text: "IM AZGOROTH" },
        { who: "cinder", text: "I do not know who this is, do you?" },
        {
          who: "wren",
          text: "dude, Im just going where you tell me, are we even in the right place?",
        },
      ],
      azgoroth_outro: [
        { who: "azgoroth", text: "AUGH" },
        { who: "morcant", text: "IM THE VAMP BTW" },
        { who: "wren", text: "HOLY CRAP thats the vamp we gotta get him" },
        { who: "morcant", text: "Im literally immportal HAHAHAAHAHA" },
        { who: "morcant", text: "HAHAHAHAAAA" },
        { who: "cinder", text: "We gotta stop {vamplord.title}" },
        { who: "morcant", text: "ETERNAL NIGHT BITCHES" },
        { who: "wren", text: "Ill handle this." },
      ],
      // ---- Morcant Ascendant
      a8boss2_enter: [
        { who: "cinder", text: "We have to stop {vamplord.title}" },
        { who: "wren", text: "True, hes in this room" },
      ],
      morcant2_intro: [
        { who: "morcant", text: "IM GONNA KILL YOU VAMP STYLE" },
        { who: "wren", text: "NO" },
        { who: "cinder", text: "Actually, We are gonna get YOU!" },
      ],
      morcant2_outro: [
        {
          who: "morcant",
          text: "no my evil vampire legacy & curses it cant be over like this",
        },
        { who: "wren", text: "We did it we killed the vampire lord" },
        { who: "morcant", text: "dies" },
        { who: "cinder", text: "Now its not eterrnal night" },
        { who: "wren", text: "we lifted the curse" },
      ],
    },
    ending: {
      lines: ["You did it"],
      credits:
        "Good job you stopped the vamp lord but the game continues, as all ARPGS do after you kill the final boss.",
    },
  });
})();
