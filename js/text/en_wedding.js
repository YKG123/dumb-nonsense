// Lanternwitch — ACT 8B "The Wedding" (B-side): all writing, and the B-route ending. Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b8camp: { name: 'The Wedding Pavilion', sub: 'Guests this way' },
      b8z1: { name: 'Monument Square', sub: 'He had a statue made. Of himself.' },
      b8z2: { name: 'The Winter Siege', sub: 'The fortress on the hill' },
      b8z3: { name: 'The Armada', sub: 'His wedding fleet' },
      b8z4: { name: 'The Balcony', sub: 'Mind the drop' },
      b8z5: { name: 'The Library', sub: 'Every plan he never explained' },
      b8z6: { name: 'The Ballroom', sub: 'The reception' },
      b8boss: { name: 'The Oratory', sub: 'Speak now or forever hold your peace' }
    },
    enemy: {
      statueguard: { name: 'Statue Guard' }, batswarm: { name: 'Bat Swarm' }, bloodknight: { name: 'Blood Knight' }, thrallzealot: { name: 'Thrall Zealot' }, wedgargoyle: { name: 'Gargoyle' },
      wintersoldier: { name: 'Winter Soldier' }, siegebowman: { name: 'Crossbowman' }, oilpot: { name: 'Boiling Oil Man' }, warhound: { name: 'War Hound' }, siegeogre: { name: 'Siege Ogre' },
      skypirate: { name: 'Sky Pirate' }, deckgunner: { name: 'Deck Cannon' }, harpoonist: { name: 'Harpoonist' }, cloudray: { name: 'Cloud Ray' }, boatswain: { name: 'Boatswain' },
      butler: { name: 'Butler' }, vampiress: { name: 'Vampiress' }, windwraith: { name: 'Wind Wraith' }, waiterbat: { name: 'Waiter' },
      bookwyrm: { name: 'Bookwyrm' }, flyingbook: { name: 'Flying Book' }, librarian: { name: 'Night Librarian' }, inkling: { name: 'Inkling' }, tomeguardian: { name: 'Tome Guardian' },
      dancer: { name: 'Ballroom Dancer' }, noblevamp: { name: 'Vampire Noble' }, cupid: { name: 'Cupid' }, bridesmaid: { name: 'Bridesmaid' }, organist: { name: 'The Organ' },
      bride: { name: '{lovegod}' }
    },
    boss: {
      bestman: { name: 'The Best Man', title: 'He Has Prepared a Speech', p2: 'And now... a dance!' },
      groom: { name: '{vamplord.rank} {vamplord}', title: 'The Groom', p2: 'You were the best thrall I ever had.', p3: 'THIS IS MY WEDDING DAY' }
    },
    dlg: {
      // ---------------- the pavilion (camp)
      b8camp_enter: [
        { who: 'neve', text:'YOU CAME BACK!! I knew you would!'},
        { who: 'wren', text:'Neve. Hes getting married?'},
        { who: 'neve', text:'To the goddess of love! Today! We are all invited. As staff.'},
        { who: 'odile', text:'The dark he stole from the world, and the old gods, joined. Eternal dusk. That was the plan all along.', ironic:'Eternal dusk. That was the plan. And you were in on the joke the whole time, werent you?'},
        { who: 'bram', text:'We are crashing it right?', ironic:'Ironically crashing it, right?'},
        { who: 'wren', text:'We are crashing it.'},
        { who: 'bat', text:'Squeak!!'}
      ],
      gil_b8: [{ who: 'gil', text:'Wedding gift shop. Everything is gifts. You still have to pay.'}],
      bram_b8: [{ who: 'bram', text:'I brought my old stock. For old times sake.'}],
      neve_b8: [{ who: 'neve', text:'I will come with you. I can fight! I have a mop. I have been practicing with the mop.'}],
      neve_b8_b: [{ who: 'neve', text:'I always thought the master was a little sad. Now i think he is just a little evil.'}],
      odile_b8: [{ who: 'odile', text:'Through the square, up the hill, across the fleet, up the tower. The ceremony is in the oratory at the top.'}],
      odile_b8_b: [{ who: 'odile', text:'Cinder would be proud of you. Probably. Eventually.'}],
      // ---------------- the monument
      b8z1_enter: [{ who: 'wren', text:'He made a statue. Of himself.'}, { who: 'bat', text:'Its so big.'}, { who: 'neve', text:'Its for the wedding photos.'}],
      b8z1_clear: [{ who: 'bat', text:'The fortress is up the hill. In the snow. He made it snow for the wedding.'}],
      // ---------------- the winter siege
      b8z2_enter: [{ who: 'wren', text:'Palisades. Archers. A whole siege.'}, { who: 'neve', text:'I will hold the mop.'}],
      b8z2_clear: [{ who: 'bat', text:'The ceremony is in the sky tower. The fleet is the only way up.'}],
      // ---------------- the armada
      b8z3_enter: [{ who: 'wren', text:'Airships.'}, { who: 'bat', text:'Dont look down. Ok i looked down.'}],
      b8z3_clear: [{ who: 'bat', text:'We docked on the tower. Its all balconies from here.'}],
      // ---------------- the balcony
      b8z4_enter: [{ who: 'wren', text:'The whole city is down there.'}, { who: 'neve', text:'I can see the basement apartments from here! Theyre tiny!'}],
      b8z4_clear: [{ who: 'bat', text:'A library. In a wedding tower.'}],
      // ---------------- the library
      b8z5_enter: [{ who: 'wren', text:'His plans. All of them.'}, { who: 'bat', text:'Theyre mostly drawings of himself.'}],
      b8z5_clear: [{ who: 'wren', text:'"Master plan: step one, get married. Step two, eternal dusk. Step three, ???"'}, { who: 'bat', text:'Thats it?'}, { who: 'wren', text:'Thats it.'}],
      // ---------------- the ballroom
      b8z6_enter: [{ who: 'wren', text:'The reception already started.'}, { who: 'neve', text:'Theres a cake! Its shaped like him!'}],
      bestman_intro: [{ who: 'bestman', text:'Ahem. I have known the groom for six hundred years...'}, { who: 'wren', text:'Please no speech.'}, { who: 'bestman', text:'...and he has never had a better day than today. So let us not ruin it!'}],
      bestman_outro: [{ who: 'bestman', text:'...worst... wedding... ever...'}],
      b8z6_clear: [{ who: 'bat', text:'The oratory is up those stairs. I hear an organ.'}],
      // ---------------- the oratory (FINAL)
      b8boss_enter: [{ who: 'wren', text:'Here we go.'}, { who: 'neve', text:'Here we go!!'}],
      wed_intro: [
        { who: 'morcant', text:'...if anyone has any reason these two should not be wed, speak now...'},
        { who: 'wren', text:'I object.'},
        { who: 'morcant', text:'My THRALL. You escaped. Of course you did. You are like what, level {herolvl} now?'},
        { who: 'amarelle', text:'Darling, who is this?'},
        { who: 'morcant', text:'My best thrall. My worst mistake. Hahahaha... my love, shall we?'},
        { who: 'amarelle', text:'Our first dance as husband and wife.'},
        { who: 'wren', text:'I object, ironically.', only: 'ironic'}
      ],
      wed_outro: [
        { who: 'morcant', text:'Impossible... on my wedding day...'},
        { who: 'amarelle', text:'I think... I want an annulment...'},
        { who: 'morcant', text:'Hahaha... ha... the night... was never mine... to keep...'}
      ],
      b8boss_clear: [
        { who: 'bat', text:'Hes gone. Shes gone. The dark is going back where it belongs.'},
        { who: 'neve', text:'Does this mean we are not thralls anymore?'},
        { who: 'wren', text:'We are not thralls anymore.'},
        { who: 'neve', text:'Then can we go back on vacation?'}
      ]
    },
    // the B-route ending (js/ui/ui.js ending screen picks it on route b)
    endingB: {
      lines: ['You crashed the wedding.', 'The dark went back to the night, where it belongs.', 'The thralls went free.'],
      credits: 'Good job you stopped the vamp lord (after helping him for like five acts) but the game continues, as all ARPGS do after you kill the final boss.'
    }
  });
})();
