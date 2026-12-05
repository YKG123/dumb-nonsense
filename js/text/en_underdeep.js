// ACT 7 "The Underdeep" - all writing (placeholder quality; keys are final). 3x5 font glyphs only: A-Z 0-9 .!:-+/%',()?<>=*"[]_#;&
(function () {
  window.LW.addText({
    zone: {
      a7camp: { name: 'Tunnelcamp', sub: 'You can camp here' },
      a7z1: { name: 'Callander Mine', sub: 'Abandoned mine' },
      a7z2: { name: 'The Fungal Grotto', sub: 'Wear a respirator' },
      a7z3: { name: 'The Crystal Hollows', sub: 'Classic crystal cave yk' },
      a7z4: { name: 'The Drowned Halls', sub: 'Pretty cool area' },
      seedbed: { name: 'The Seedbed', sub: 'Something is growing' },
      a7z5: { name: 'Lava Cave', sub: 'Deep in the lava' },
      a7boss: { name: 'The Hellgate', sub: 'Someone left the door open' }
    },
    enemy: {
      kobold: { name: 'Tunnel Kobold' },
      kbomber: { name: 'Kobold Sapper' },
      cavebat: { name: 'Gloom Bat' },
      cavespider: { name: 'Hollow Spider' },
      spiderling: { name: 'Spiderling' },
      myconid: { name: 'Myconid Elder' },
      sporeling: { name: 'Sporeling' },
      ooze: { name: 'Grotto Ooze' },
      oozeling: { name: 'Oozeling' },
      glowworm: { name: 'Glow-Worm' },
      shardling: { name: 'Shardling' },
      rockgolem: { name: 'Rubble Golem' },
      revenant: { name: 'Drowned Revenant' },
      lurker: { name: 'Lake Lurker' },
      cinderling: { name: 'Cinderling' },
      magmaslug: { name: 'Magma Slug' }
    },
    boss: {
      colossus: { name: 'The Geode Colossus', title: 'Heart of the Hollows', p2: 'asdasd.' },
      magmabrute: { name: '{slagmaw}', title: 'Gatekeeper of the Maw', p2: 'Raaarhg!' },
      ignarok: { name: '{ignarok}', title: 'The Molten Warden',
        p2: 'Welcome to the forge of the world, baby.',
        p3: 'Burn! Burn! Burn!' }
    },
    dlg: {
      seedbed_enter: [
        { who: 'wren', text: 'oh man this place is really freeking me out' },
        { who: 'cinder', text: 'i would love to burn it all down' },
      ],
      a7camp_enter: [
        { who: 'cinder', text:'This is a tunnelcamp'},
        { who: 'wren', text:'Like underground camping?'},
        { who: 'cinder', text:'Yeah, its similar'}
      ],
      bram_a7: [
        { who: 'bram', text:'Yea its still me dude'}
      ],
      odile_a7: [
        { who: 'odile', text:'Please kill {vamplord.title} imo'},
        { who: 'wren', text:'Yea working on it'}
      ],
      a7z1_enter: [
        { who: 'cinder', text:'Cool mine'},
        { who: 'wren', text:'Yeah this is a cool act'}
      ],
      a7z2_enter: [
        { who: 'cinder', text:'Watch your breath in here'},
        { who: 'wren', text:'*cough choke*'}
      ],
      a7z3_enter: [
        { who: 'wren', text:'Cool gems!'},
        { who: 'cinder', text:'Absolutely'}
      ],
      colossus_intro: [
        { who: 'wren', text:'Boss here'}
      ],
      colossus_outro: [
        { who: 'cinder', text:'You got em its ok'}
      ],
      a7z3_clear: [
        { who: 'wren', text:'Shoulda grabbed a few gems'},
        { who: 'cinder', text:'Eh next time'}
      ],
      a7z4_enter: [
        { who: 'wren', text:'*cough choke*'},
        { who: 'cinder', text:'Oh yeah there\'s black mold in here too'}
      ],
      a7z5_enter: [
        { who: 'cinder', text:'I like this its hot'},
        { who: 'wren', text:'You would like that fireboy'},
        { who: 'cinder', text:'Damn straight'}
      ],
      magmabrute_intro: [
        { who: 'wren', text:'A magma boss'},
        { who: 'cinder', text:'Yep'}
      ],
      magmabrute_outro: [
        { who: 'cinder', text:'You got this baby'}
      ],
      a7z5_clear: [
        { who: 'wren', text:'Lets kill the deepest boss'},
        { who: 'cinder', text:'Hes living in the hellforge'}
      ],
      a7boss_enter: [
        { who: 'cinder', text:'Thats him'},
        { who: 'wren', text:'Got it'}
      ],
      a7_boss_intro: [
        { who: 'ignarok', text:'AAAAARGH'},
        { who: 'wren', text:'Oh man'},
      ],
      a7_boss_outro: [
        { who: 'ignarok', text:'dies'},
        { who: 'cinder', text:'Lets go thru that portal next'},
        { who: 'wren', text:'True'},
      ]
    }
  });
})();
