// Lanternwitch — ACT 1 "The Dark Kingdom": all writing (zones, enemies, bosses, NPCs, dialogue).
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      a1camp: { name: 'Lantern Camp', sub: 'Enemies of the vampire-state' },
      a1z1: { name: 'Dark Forest', sub: 'It used to be bright' },
      a1z2: { name: 'Graveyard', sub: 'Beware the gravemaster' },
      a1z3: { name: 'The Ramparts', sub: 'The vampires wings' },
      a1z4: { name: 'The Sanguine Halls', sub: 'Its vamping time' },
      a1boss: { name: 'The Crimson Throne', sub: 'ITS HIM THE VAMP' }
    },
    enemy: {
      husk: { name: 'Hollow Husk' }, bat: { name: 'Grim Bat' }, wolf: { name: 'Dire Wolf' },
      skelarcher: { name: 'Bone Archer' }, wisp: { name: 'Grave Wisp' }, skull: { name: 'Ember Skull' },
      necro: { name: 'Bone-Caller' }, thrall: { name: 'Blood Thrall' }, spawn: { name: 'Vampire Spawn' },
      leech: { name: 'Blood Tick' }, gargoyle: { name: 'Rampart Gargoyle' }, armour: { name: 'Haunted Armour' }
    },
    boss: {
      gravewarden: { name: 'The Gravewarden', title: 'Keeper of the Hollow Plots', p2: 'KILLING TIME.' },
      seneschal: { name: 'Ser {vael}', title: 'Seneschal of the Sanguine Halls', p2: 'Im vamping out dude.' },
      morcant_shade: { name: 'Lord {vamplord}', title: 'The Crimson Sovereign', p2: 'You\'ll never match my vamp power',
        p3: 'I am literally immortal.' }
    },
    npc: { bram: { name: 'Old {bram}' }, odile: { name: 'Sister {odile}' }, cinder: { name: '{cinder}' }, wren: { name: '{hero}' } },
    dlg: {
      // ---------------- camp
      a1camp_enter: [
        { who: 'cinder', text: 'this is the lanterncamp, they should know a thing or two about curselifting.' },
        { who: 'wren', text: 'Yeah maybe its {vamplord.title}' },
        { who: 'cinder', text: 'Good idea.' }
      ],
      bram_a1: [
        { who: 'bram', text: 'Good to see you alive.' },
        { who: 'bram', text: 'I sell and buy stuff.' }
      ],
      bram_a1_b: [
        { who: 'bram', text: 'I\'m chilling.' }
      ],
      odile_a1: [
        { who: 'odile', text: 'You better go kill {vamplord.title}.' },
      ],
      odile_a1_teach: [
        { who: 'odile', text: 'Just uh do whatever thats the tutorial' }
      ],
      odile_a1_morcant: [
        { who: 'wren', text: 'Do you know {vamplord.title}?' },
        { who: 'odile', text: 'They ressurected him at a ritual site.' },
        { who: 'odile', text: 'That sucks man.' }
      ],
      // ---------------- zone banter
      a1z1_enter: [
        { who: 'wren', text: 'This is a nice area.' }
      ],
      a1z1_clear: [
        { who: 'cinder', text: 'Hell yeah.' }
      ],
      a1z2_enter: [
        { who: 'cinder', text: 'Graves.' },
        { who: 'wren', text: 'and SKELETONES.' },
        { who: 'cinder', text: 'Skeleton archers~' }
      ],
      a1_warden_intro: [
        { who: 'gravewarden', text: 'IMMA KILL YOU STUPID ASS.' },
        { who: 'wren', text: 'Oh no, it\'s the boss!!' }
      ],
      a1_warden_outro: [
        { who: 'cinder', text:'phew'},
        { who: 'wren', text:'got em'}
      ],
      a1z2_clear: [
        { who: 'wren', text:'was a good graveyard'},
        { who: 'cinder', text:'yeah'}
      ],
      a1z3_enter: [
        { who: 'wren', text:'This is the vampire kings castle'},
        { who: 'cinder', text:'Wrong, its his ramparts'},
        { who: 'cinder', text:'Thats what comes before the castle'}
      ],
      a1z3_clear: [
        { who: 'wren', text:'Can we go to the castle now?'},
        { who: 'cinder', text:'Yeah'},
      ],
      a1z4_enter: [
        { who: 'wren', text:'Okay so THIS is the castle'},
        { who: 'cinder', text:'correct'},
        { who: 'cinder', text:'{Vamplord.title} should be here'}
      ],
      a1_sen_intro: [
        { who: 'seneschal', text:'Do you dare distrub my master?'},
        { who: 'wren', text:'Is your master {vamplord.title}?'},
        { who: 'seneschal', text:'But enough talk, DIE!'}
      ],
      a1_sen_outro: [
        { who: 'seneschal', text:'Shit'},
        { who: 'cinder', text:'Hmmm'},
        { who: 'wren', text:'Yeah that wasn\'t {vamplord.title}'}
      ],
      a1z4_clear: [
        { who: 'wren', text:'So where is {vamplord.title}?'},
        { who: 'cinder', text:'Lets try this next room.'}
      ],
      // ---------------- boss
      a1boss_enter: [
        { who: 'cinder', text:'Holy crap, it\'s {vamplord.title}!!!!'},
        { who: 'wren', text:'We have to stop {vamplord.title}!!!'},
        { who: 'cinder', text:'True!!!'}
      ],
      a1_boss_intro: [
        { who: 'morcant_shade', text:'Hahahahaa.. eternal night and shit...'},
        { who: 'wren', text:'Vampire lord, were here to stop you!'},
        { who: 'morcant_shade', text:'What? Not possible.'},
        { who: 'cinder', text:'Lets show him our true power.'},
        { who: 'morcant_shade', text:'Hahahhahha. Im literally immportal...'},
        { who: 'wren', text:'What?'}
      ],
      a1_boss_outro: [
        { who: 'wren', text:'We did it we stopped {vamplord.title}!'},
        { who: 'cinder', text:'Yes! Wait what?'},
        { who: 'morcant_shade', text:'You fools.. it was a hologram...'},
        { who: 'wren', text:'Shit, its a vampire trick'},
        { who: 'morcant_shade', text:'Hahahahaha...'},
        { who: 'cinder', text:'Damn he fooled us.'},
        { who: 'wren', text:'So where is he actually.'},
        { who: 'cinder', text:'Sister Odile would know. She tracks every vamp in the kingdom.'},
        { who: 'cinder', text:'Last I heard the vamps dragged her onto a cruise ship. The Tranquility. Its beached past Whyi.'},
        { who: 'wren', text:'A cruise ship. Sure. We gotta stop {vamplord.title}.'}
      ]
    }
  });
})();
