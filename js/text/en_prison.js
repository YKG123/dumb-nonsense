// Lanternwitch — ACT 7B "The Prison Break" (B-side): all writing. Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    cast: { shiv: 'Shiv', mott: 'Old Mott' },
    zone: {
      b7camp: { name: 'The Penitentiary Dimension', sub: 'Lights out at never' },
      b7z1: { name: 'The Ancient Rune Prison', sub: 'Built before time' },
      b7z2: { name: 'The Salt Flat', sub: 'Nothing for miles' },
      b7z3: { name: 'The Ossuary', sub: 'Everyone who tried before you' },
      b7z4: { name: 'The Trench', sub: 'A war nobody remembers' },
      b7z5: { name: 'The Planetarium', sub: 'Every world, on display' },
      b7z6: { name: 'Microsoft Word', sub: 'Document1 - Microsoft Word 1997' },
      b7boss: { name: 'The Shadow Realm', sub: 'Darker than dark' }
    },
    enemy: {
      runewarden: { name: 'Rune Warden' }, chaingolem: { name: 'Chain Golem' }, sigileye: { name: 'Sigil Eye' }, shackled: { name: 'Shackled One' }, runeimp: { name: 'Rune Imp' },
      saltelemental: { name: 'Salt Elemental' }, brineshrimp: { name: 'Brine Shrimp' }, mirage: { name: 'Mirage' }, saltstrider: { name: 'Salt Strider' }, sunbleached: { name: 'Sun-Bleached Archer' },
      bonegolem: { name: 'Bone Golem' }, skullswarm: { name: 'Skull Swarm' }, bonepriest: { name: 'Bone Priest' }, ribcrawler: { name: 'Rib Crawler' }, ossuarist: { name: 'Ossuarist' },
      rifleghost: { name: 'Rifle Ghost' }, grenadier: { name: 'Grenadier' }, gascloud: { name: 'Gas Cloud' }, wirecrawler: { name: 'Wire Crawler' }, trenchbrute: { name: 'Trench Brute' },
      starsprite: { name: 'Star Sprite' }, orbitdrone: { name: 'Orbit Drone' }, astronomer: { name: 'Astronomer' }, constellation: { name: 'Constellation' }, meteorite: { name: 'Meteorite' },
      squiggle: { name: 'Spellcheck Squiggle' }, clipart: { name: 'Clip Art' }, autocorrect: { name: 'Autocorrect' }, fontgolem: { name: 'Font Golem' }, wordart: { name: 'Word Art' },
      shade: { name: 'Shade' }, voidblink: { name: 'Void Blink' }, gloomhound: { name: 'Gloom Hound' }, shadowcaster: { name: 'Shadow Caster' }
    },
    boss: {
      runekeeper: { name: 'The Rune Warden', title: 'Keeper of the Ancient Locks', p2: 'NO ONE ESCAPES' },
      cursor: { name: 'The Living Cursor', title: '|', p2: 'Are you sure you want to delete this witch? [YES] [YES]' },
      jailer: { name: 'The Jailer of Shadows', title: 'Bound by {vamplord}', p2: 'Can you see me? I can see you.', p3: 'THE DARK IS MY CELL AND YOU ARE IN IT' }
    },
    npc: { shiv: { name: '{shiv}' }, mott: { name: '{mott}' } },
    dlg: {
      // ---------------- the penitentiary dimension (camp)
      b7camp_enter: [
        { who: 'wren', text:'Ow. Where are we.'},
        { who: 'bat', text:'Squeak. A prison. In another dimension. He really did it.'},
        { who: 'mott', text:'New fish! Welcome to the Penitentiary Dimension. Everybody here crossed a vampire.'},
        { who: 'wren', text:'How do we get out?'},
        { who: 'mott', text:'Nobody gets out. ...Well. Nobody TRIED, really. We have a nice routine here.'},
        { who: 'shiv', text:'Commissary is open. I take gold, teeth, and favors.'}
      ],
      shiv_b7: [{ who: 'shiv', text:'Everything in here fell through a crack in reality. Prices are cracked too.'}],
      shiv_b7_b: [{ who: 'shiv', text:'I used to be a thrall too. Different vampire. Same basement energy.'}],
      mott_b7: [
        { who: 'mott', text:'The rune prison goes way back. Past the salt, past the bones, past the old war.'},
        { who: 'mott', text:'Theres supposed to be a planetarium at the end. With a map home. Never seen it.'}
      ],
      mott_b7_b: [{ who: 'mott', text:'Ive been here four hundred years. The food is bad but consistent.'}],
      // ---------------- the rune prison
      b7z1_enter: [
        { who: 'bat', text:'The walls are glowing. With runes. Ancient ones.'},
        { who: 'wren', text:'I bet I can read them.'},
        { who: 'bat', text:'Can you?'},
        { who: 'wren', text:'No.'}
      ],
      rk_intro: [{ who: 'runekeeper', text:'PRISONER. RETURN TO YOUR CELL.'}, { who: 'wren', text:'I dont have a cell. I have a whole dimension.'}],
      rk_outro: [{ who: 'bat', text:'It dropped its keys. Theyre runes. Of course they are.'}],
      b7z1_clear: [{ who: 'bat', text:'Theres a door made of salt. Outside is... white. Just white.'}],
      // ---------------- the salt flat
      b7z2_enter: [{ who: 'wren', text:'Theres nothing out here.'}, { who: 'bat', text:'Theres a lot of salt. Thats something.'}],
      b7z2_clear: [{ who: 'bat', text:'Bones on the horizon. A lot of bones.'}],
      // ---------------- the ossuary
      b7z3_enter: [{ who: 'wren', text:'These are everyone who tried to escape before.'}, { who: 'bat', text:'Lets not be bones.'}],
      b7z3_clear: [{ who: 'bat', text:'I hear guns. Old ones. And mud. You can hear mud?'}],
      // ---------------- the trench
      b7z4_enter: [{ who: 'wren', text:'A war. Down here.'}, { who: 'bat', text:'Keep your head down. They shoot at anything that sticks up. Like your hat.'}],
      b7z4_clear: [{ who: 'bat', text:'The trenches end at a big dome. With stars inside it.'}],
      // ---------------- the planetarium
      b7z5_enter: [{ who: 'wren', text:'Whoa. Planets.'}, { who: 'bat', text:'Real ones? Like, inside?'}, { who: 'wren', text:'I think every world is in here.'}],
      b7z5_clear: [
        { who: 'bat', text:'It says in the planetarium lore we have to get the coordinates back to the real world.'},
        { who: 'bat', text:'But theyre saved as an old .doc file and the computer only has Microsoft Word 1997.'},
        { who: 'wren', text:'Im going in.'}
      ],
      // ---------------- microsoft word
      b7z6_enter: [
        { who: 'bat', text:'We are INSIDE the document.'},
        { who: 'wren', text:'Why is everything underlined in red.'},
        { who: 'bat', text:'Spelling. Its always spelling.'}
      ],
      cursor_intro: [{ who: 'cursor', text:'It looks like you are trying to escape. Would you like help with that?'}, { who: 'wren', text:'No.'}],
      cursor_outro: [{ who: 'cursor', text:'Document1 has stopped responding.'}],
      b7z6_clear: [
        { who: 'wren', text:'Found the coordinates. Saving as... home.doc.'},
        { who: 'bat', text:'Theres one more thing. Something big. In the dark between the pages.'}
      ],
      // ---------------- the shadow realm
      b7boss_enter: [
        { who: 'bat', text:'Its so dark. Not normal dark. Dark dark.'},
        { who: 'wren', text:'Like the old night. Before he lifted it.'}
      ],
      jailer_intro: [
        { who: 'jailer', text:'He bound me here to keep you. I am the dark he took from the world.'},
        { who: 'wren', text:'So when he lifted the night...'},
        { who: 'jailer', text:'He did not lift it. He KEPT it. In here. For later.'}
      ],
      jailer_outro: [{ who: 'jailer', text:'Go then... he is getting married... the dark... will be his wedding gift...'}],
      b7boss_clear: [
        { who: 'bat', text:'The coordinates! The door is open! HOME!'},
        { who: 'wren', text:'Did that thing say married?'},
        { who: 'bat', text:'Married. To who?? Squeak!!'}
      ]
    }
  });
})();
