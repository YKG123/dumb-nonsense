// Lanternwitch — ACT 5B "The Beast King" (B-side): all writing. Placeholder voice; rewrite freely.
// From here on the bat ({bat}) speaks where Cinder used to. Allies' ironic lines: ironic:'...' / only:'ironic'|'sincere'.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b5camp: { name: 'Granary Town', sub: 'Wolves sighted. Lock your barns.' },
      b5z1: { name: 'The Highlands', sub: 'Mind the sheep' },
      b5z2: { name: 'Scarland', sub: 'Where the packs fight' },
      b5z3: { name: 'Rainy London', sub: 'Mind the gap' },
      b5z4: { name: 'The Slums', sub: 'Brown water' },
      b5z5: { name: 'The Drain', sub: 'Everything flows down here' },
      b5z6: { name: 'The Werewolf Den', sub: 'Iron Pack Gym. Members only.' },
      b5boss: { name: 'Fang Arena', sub: 'Home of the Beast King' }
    },
    enemy: {
      weresheep: { name: 'Weresheep' }, highlandbull: { name: 'Highland Bull' }, kelpie: { name: 'Kelpie' }, haggis: { name: 'Wild Haggis' }, piper: { name: 'Banshee Piper' }, moorwolf: { name: 'Moor Wolf' },
      hyenaman: { name: 'Hyena Man' }, boarman: { name: 'Boar Man' }, ratman: { name: 'Rat Man' }, werebear: { name: 'Werebear' }, packshaman: { name: 'Pack Shaman' }, wolfpup: { name: 'Wolf Pup' },
      gentwolf: { name: 'Gentleman Wolf' }, bobbywolf: { name: 'Constable Wolf' }, sweep: { name: 'Chimney Sweep' }, lamplighter: { name: 'Lamplighter' }, stonewolf: { name: 'Stone Wolf' },
      slumrat: { name: 'Slum Rat' }, feraldog: { name: 'Feral Dog' }, scavenger: { name: 'Scavenger' }, mudling: { name: 'Mudling' }, trashgolem: { name: 'Trash Golem' },
      drainrunner: { name: 'Drain Runner' }, sewergator: { name: 'Sewer Gator' }, drainslime: { name: 'Drain Slime' }, pipewolf: { name: 'Pipe Wolf' },
      gymwolf: { name: 'Gym Wolf' }, proteinbro: { name: 'Protein Bro' }, labwolf: { name: 'Lab Wolf' }, juicehound: { name: 'Juice Hound' }, spotter: { name: 'Spotter' },
      hockeywolf: { name: 'Winger' }, goaliewolf: { name: 'Goalie' }, enforcerwolf: { name: 'Enforcer' }
    },
    boss: {
      mudlord: { name: 'The Mudlord', title: 'King of the Brown Water', p2: '*glorp*' },
      alphatrainer: { name: 'The Alpha Trainer', title: 'Never Skips Leg Day', p2: 'ONE MORE REP!!' },
      beastking: { name: '{beastking}', title: '{Beastking.title}', p2: 'You cant handle the GAINS', p3: 'MY DAD IS A GOD YOU KNOW' }
    },
    dlg: {
      // ---------------- granary (camp)
      b5camp_enter: [
        { who: 'bat', text:'Squeak. So this is where we work now?'},
        { who: 'wren', text:'Yeah. ...You know, Cinder used to talk a lot more.'},
        { who: 'bat', text:'I can talk more. Squeak squeak squeak.'},
        { who: 'morcant', text:'My thralls. The time has come. My rival, {beastking}, grows bolder.'},
        { who: 'morcant', text:'He calls himself the Beast King. His wolves raid this town every night.'},
        { who: 'morcant', text:'Find him. Destroy him. He is a very sweaty man.'},
        { who: 'odile', text:'...Master.', ironic:'...Master. (I am only saying it ironically too.)'}
      ],
      gil_b5: [{ who: 'gil', text:'New stock! Wolf repellent. Doesnt work.'}],
      neve_b5: [
        { who: 'neve', text:'The Beast King is a werewolf. He lifts. A lot.'},
        { who: 'neve', text:'They say his dad is a god. The storm god!'}
      ],
      neve_b5_b: [{ who: 'neve', text:'Im sorry about Cinder. I liked her. She was mean in a nice way.'}],
      bram_b5: [{ who: 'bram', text:'Im a thrall now I guess. I still have my old stock. Same prices.', ironic:'Im a thrall now. Ironically. Same prices though.'}],
      bram_b5_b: [{ who: 'bram', text:'Honestly the basement has better wifi than the camp did.'}],
      odile_b5: [{ who: 'odile', text:'The Beast King is the son of Vorrun, the Storm Father. Kill the son, and the father will come.'}],
      odile_b5_b: [{ who: 'odile', text:'I still pray for Cinder. Even here.', ironic:'I still pray for Cinder. And for you. You are being SO ironic.'}],
      // ---------------- highlands
      b5z1_enter: [
        { who: 'bat', text:'Its raining. I hate rain.'},
        { who: 'wren', text:'Those sheep are looking at us.'},
        { who: 'bat', text:'Those are WEREsheep.'}
      ],
      b5z1_clear: [{ who: 'bat', text:'The wolves came from the south. Over the scarred hills.'}],
      // ---------------- scarland
      b5z2_enter: [
        { who: 'wren', text:'Every rock has claw marks on it.'},
        { who: 'bat', text:'The packs fight here to see who gets to join the Beast Kings gym.'}
      ],
      b5z2_clear: [{ who: 'bat', text:'They said the Beast King has a hideout under London.'}],
      // ---------------- london
      b5z3_enter: [
        { who: 'wren', text:'Wow. London.'},
        { who: 'bat', text:'Its raining here too.'},
        { who: 'wren', text:'Its London.'}
      ],
      b5z3_clear: [{ who: 'bat', text:'The wolves go down into the slums by the river, then into the drains.'}],
      // ---------------- slums
      b5z4_enter: [
        { who: 'wren', text:'Nobody fixes anything down here.'},
        { who: 'bat', text:'Dont step in the brown water. Its not water.'}
      ],
      mudlord_intro: [{ who: 'mudlord', text:'*GLORP*'}, { who: 'bat', text:'It IS the water'}],
      mudlord_outro: [{ who: 'wren', text:'It went back in the water.'}],
      b5z4_clear: [{ who: 'bat', text:'The big drain is right there. Everything flows into it.'}],
      // ---------------- drain
      b5z5_enter: [
        { who: 'wren', text:'Its a long way down.'},
        { who: 'bat', text:'I can fly. You cant. Stay on the catwalks.'}
      ],
      b5z5_clear: [{ who: 'bat', text:'I hear weights clanking. And yelling.'}],
      // ---------------- den
      b5z6_enter: [
        { who: 'wren', text:'Its a gym. A werewolf gym.'},
        { who: 'bat', text:'Why does it smell like that'},
        { who: 'wren', text:'Steroids. And wolf.'}
      ],
      trainer_intro: [{ who: 'alphatrainer', text:'You here for a membership? NO? Then you are here for PAIN.'}],
      trainer_outro: [{ who: 'alphatrainer', text:'...good... set...'}],
      b5z6_clear: [{ who: 'bat', text:'The Beast King has a game tonight. At his arena. Of course he does.'}],
      // ---------------- the arena
      b5boss_enter: [
        { who: 'wren', text:'A hockey arena.'},
        { who: 'bat', text:'He owns the team. He is also on the team. He is also the coach.'}
      ],
      bk_intro: [
        { who: 'beastking', text:'YO. Are you the vampires new girl? The thrall?'},
        { who: 'wren', text:'Yeah.'},
        { who: 'beastking', text:'Tell that bloodsucker I said hes skinny. BOYS. GET ON THE ICE.'},
        { who: 'bat', text:'He brought his whole team'}
      ],
      bk_outro: [
        { who: 'beastking', text:'Bro... im telling my dad...'},
        { who: 'wren', text:'Your dad?'},
        { who: 'beastking', text:'The storm... god... he is gonna be so mad... bro...'}
      ],
      b5boss_clear: [
        { who: 'morcant', text:'Excellent. Hahahaha... my rival is dead.'},
        { who: 'bat', text:'He said his dad is the storm god. Is that bad?'},
        { who: 'morcant', text:'Oh, that is very bad. For him. Not for me. Hahahaha...'},
        { who: 'morcant', text:'The Pantheon will come for you now, my thrall. Go meet them halfway.'}
      ]
    }
  });
})();
