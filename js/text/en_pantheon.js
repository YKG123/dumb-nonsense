// Lanternwitch — ACT 6B "The Pantheon" (B-side): all writing. Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b6camp: { name: 'The Floating Market', sub: 'Neutral ground. No fighting on the boats.' },
      b6z1: { name: 'The Poppy Field', sub: 'Domain of {sleepgod}' },
      b6z2: { name: 'The Sacred Grove', sub: 'Older than the gods' },
      b6z3: { name: 'The Vineyard', sub: 'Domain of {winegod}' },
      b6z4: { name: 'The High Gardens', sub: 'Gardens of the gods' },
      b6z5: { name: 'The Sunken City', sub: 'Domain of {seagod}' },
      b6z6: { name: 'The Ziggurat', sub: 'The stair to the storm' },
      b6boss: { name: 'The Eye of the Hurricane', sub: 'Domain of {stormgod}' }
    },
    enemy: {
      poppysprite: { name: 'Poppy Sprite' }, sleepwalker: { name: 'Sleepwalker' }, dreammoth: { name: 'Dream Moth' }, sandman: { name: 'Sandman' }, lullaby: { name: 'Lullaby Nymph' },
      dryad: { name: 'Dryad' }, treant: { name: 'Treant' }, spiritwisp: { name: 'Grove Spirit' }, druid: { name: 'Druid' }, thornling: { name: 'Thornling' }, stagspirit: { name: 'Stag Spirit' },
      reveller: { name: 'Reveller' }, satyr: { name: 'Satyr' }, maenad: { name: 'Maenad' }, grapeslime: { name: 'Grape Slime' }, amphoragolem: { name: 'Amphora Golem' },
      gardennymph: { name: 'Garden Nymph' }, peacock: { name: 'Sacred Peacock' }, topiarybeast: { name: 'Topiary Beast' }, beeswarm: { name: 'Bee Swarm' }, bloomkeeper: { name: 'Bloomkeeper' },
      merfolk: { name: 'Merfolk' }, drownedpriest: { name: 'Drowned Priest' }, crabknight: { name: 'Crab Knight' }, siren: { name: 'Siren' }, stormeel: { name: 'Storm Eel' },
      templeguard: { name: 'Temple Guard' }, sunpriest: { name: 'Sun Priest' }, stonelion: { name: 'Stone Lion' }, serpent: { name: 'Sacred Serpent' }, idol: { name: 'Burning Idol' },
      stormling: { name: 'Stormling' }, thunderbird: { name: 'Thunderbird' }, hailsprite: { name: 'Hail Sprite' }, cloudgiant: { name: 'Cloud Giant' }
    },
    boss: {
      somna: { name: '{sleepgod}', title: 'God of Sleep', p2: '*yaaawn*... five more minutes...' },
      vintus: { name: '{winegod}', title: 'God of Wine', p2: 'Thish ish... the besht party... *hic*' },
      mareth: { name: '{seagod}', title: 'Goddess of the Sea', p2: 'The tide does not forgive!' },
      stormgod: { name: '{stormgod}', title: '{Stormgod.title}', p2: 'YOU KILLED MY SON', p3: 'I AM THE STORM' }
    },
    npc: { amarelle: { name: '{lovegod}' } },
    speaker: { amarelle: '{lovegod}' },
    dlg: {
      // ---------------- the floating market (camp)
      b6camp_enter: [
        { who: 'bat', text:'Boats! A whole town on boats!'},
        { who: 'neve', text:'The river people say this is neutral ground. Even the gods trade here.'},
        { who: 'odile', text:'The Storm Father knows his son is dead. The Pantheon is coming.'},
        { who: 'morcant', text:'Then we go to them first. Hahahaha... each of their little gods, one by one.'},
        { who: 'wren', text:'You keep saying we. You are in a basement.'},
        { who: 'morcant', text:'I am with you in spirit. And in blood. Mostly in blood.'}
      ],
      gil_b6: [{ who: 'gil', text:'I traded the boat people for a boat. Now I sell from a boat.'}],
      bram_b6: [{ who: 'bram', text:'Pho? Pho. I got pho.', ironic:'Pho? Pho. Ironically.'}],
      neve_b6: [{ who: 'neve', text:'Every god in the Pantheon has a home. Sleep, wine, the sea... and love, up in the High Gardens.'}],
      neve_b6_b: [{ who: 'neve', text:'I bought you a hat! The pointy kind. It keeps the rain off.'}],
      odile_b6: [{ who: 'odile', text:'Vorrun is the oldest of them. When he is angry, the sky breaks.'}],
      odile_b6_b: [{ who: 'odile', text:'You know what he is planning, dont you? {Vamplord}? Nobody does.', ironic:'You are still doing the bit. I respect the commitment.'}],
      // ---------------- the poppy field
      b6z1_enter: [
        { who: 'bat', text:'So many flowers... im getting... sleepy... squeak...'},
        { who: 'wren', text:'Stay awake. Its the god of sleep.'},
        { who: 'bat', text:'Zzzz'}
      ],
      somna_intro: [{ who: 'somna', text:'Shhh... lie down... nobody fights in my field...'}, { who: 'wren', text:'I just woke up like an hour ago.'}],
      somna_outro: [{ who: 'somna', text:'...goodnight...'}, { who: 'bat', text:'*snore* huh what. Did we win'}],
      b6z1_clear: [{ who: 'bat', text:'Ok im awake. The grove is past those hills. It feels old.'}],
      // ---------------- the sacred grove
      b6z2_enter: [
        { who: 'wren', text:'The trees are white. And gold.'},
        { who: 'bat', text:'The spirits are watching us. They do not like vampires.'},
        { who: 'wren', text:'Im not a vampire.'},
        { who: 'bat', text:'You smell like one.'}
      ],
      b6z2_clear: [{ who: 'bat', text:'Theres a party on the hill. A big one. With wine.'}],
      // ---------------- the vineyard
      b6z3_enter: [
        { who: 'wren', text:'So many stairs.'},
        { who: 'bat', text:'Italians love stairs.'}
      ],
      vintus_intro: [{ who: 'vintus', text:'HEY! Hey hey. You. Have a drink. Have TEN drinks.'}, { who: 'wren', text:'Im working.'}, { who: 'vintus', text:'Then you are no fun. And no fun... must DIE. *hic*'}],
      vintus_outro: [{ who: 'vintus', text:'...worst... party... ever...'}],
      b6z3_clear: [{ who: 'bat', text:'The gardens of the gods are up there. In the sky. On the cliff.'}],
      // ---------------- the high gardens
      b6z4_enter: [
        { who: 'wren', text:'Oh. Oh wow.'},
        { who: 'bat', text:'Its the most beautiful place ive ever seen. And ive seen a cave.'}
      ],
      b6z4_clear: [
        { who: 'amarelle', text:'You are the vampires little thrall, arent you?'},
        { who: 'wren', text:'Who are you?'},
        { who: 'amarelle', text:'{Lovegod}. Goddess of love. Tell your master... I think he is very interesting.'},
        { who: 'bat', text:'She left. In a cloud of rose petals.'},
        { who: 'wren', text:'Weird.'}
      ],
      // ---------------- the sunken city
      b6z5_enter: [
        { who: 'wren', text:'A whole city. Under the water.'},
        { who: 'bat', text:'The storm god drowned it. A long time ago. Because they forgot to pray, i think.'}
      ],
      mareth_intro: [{ who: 'mareth', text:'Leave my city, little witch. Or join it.'}],
      mareth_outro: [{ who: 'mareth', text:'The Storm Father... will finish you...'}],
      b6z5_clear: [{ who: 'bat', text:'The temple goes all the way up into the storm. Thats where he is.'}],
      // ---------------- the ziggurat
      b6z6_enter: [
        { who: 'wren', text:'We climb.'},
        { who: 'bat', text:'Can i ride on your hat'}
      ],
      b6z6_clear: [{ who: 'bat', text:'The top of the temple is INSIDE the hurricane. Oh no.'}],
      // ---------------- the hurricane
      b6boss_enter: [
        { who: 'bat', text:'SQUEAK the wind!!'},
        { who: 'wren', text:'Hold on to my hat!'}
      ],
      storm_intro: [
        { who: 'stormgod', text:'YOU. YOU KILLED MY SON.'},
        { who: 'wren', text:'He was kind of a jerk.'},
        { who: 'stormgod', text:'HE WAS A JERK. HE WAS MY JERK.'}
      ],
      storm_outro: [
        { who: 'stormgod', text:'Witch... you do not know what you serve...'},
        { who: 'stormgod', text:'The vampire does not want the night... he wants EVERYTHING...'}
      ],
      b6boss_clear: [
        { who: 'morcant', text:'Hahahaha! The Storm Father, dead! Both my rivals, dead!'},
        { who: 'morcant', text:'My thrall... you have done so well. So very well.'},
        { who: 'morcant', text:'You are like what, level {herolvl} now?'},
        { who: 'wren', text:'Yeah.'},
        { who: 'morcant', text:'Hm. Thats getting kind of scary.'},
        { who: 'bat', text:'Uh oh'},
        { who: 'morcant', text:'Nothing personal. Hahahaha... enjoy the prison.'},
        { who: 'wren', text:'Wait what'}
      ]
    }
  });
})();
