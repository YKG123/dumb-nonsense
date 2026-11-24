// Lanternwitch — ACT 3B "Blood Run" (B-side): all writing. Placeholder voice; rewrite freely.
// Route B dialogue may carry  ironic:'other text'  (shown instead when she sided with him "ironically") or  only:'ironic'|'sincere'.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b3camp: { name: 'Basement Apartments', sub: 'Unit B, for rent' },
      b3z1: { name: 'The Hideout', sub: 'Black market blood' },
      b3z2: { name: 'Golden Lotus Restaurant', sub: 'Try the duck blood soup' },
      b3z3: { name: 'Delirium Brewery', sub: 'Brewed with real blood' },
      b3z4: { name: 'Spin Cycle Laundromat', sub: 'Coin-op, open 24 hours' },
      b3z5: { name: 'Public Washroom', sub: 'Closed for cleaning' },
      b3z6: { name: 'Cafeteria', sub: 'Mystery Meat Monday' },
      b3boss: { name: 'St. Clement Hospital', sub: 'Blood bank, sub-level 2' }
    },
    enemy: {
      thug: { name: 'Back Alley Thug' }, lookout: { name: 'Lookout' }, bloodfence: { name: 'Blood Fence' }, alleycat: { name: 'Alley Cat' },
      cleaver: { name: 'Line Cook' }, wokmaster: { name: 'Wok Master' }, dumpling: { name: 'Angry Dumpling' }, liondancer: { name: 'Lion Dancer' },
      brewer: { name: 'Brewer' }, pinkelephant: { name: 'Pink Elephant' }, barrel: { name: 'Runaway Barrel' }, foamling: { name: 'Foamling' },
      lintbeast: { name: 'Lint Beast' }, sock: { name: 'Lost Sock' }, suds: { name: 'Suds' }, flatiron: { name: 'Flat Iron' }, dryersheet: { name: 'Dryer Sheet' },
      janitor: { name: 'Janitor' }, sprayer: { name: 'Disinfectant Sprayer' }, mopbucket: { name: 'Mop Bucket Guy' }, scrubber: { name: 'Floor Scrubber' }, headcustodian: { name: 'Head Custodian' },
      lunchlady: { name: 'Lunch Lady' }, jello: { name: 'Jello' }, jellocube: { name: 'Jello Cube' }, mysterymeat: { name: 'Mystery Meat' }, vendbot: { name: 'Vending Machine' },
      nurse: { name: 'Nurse' }, orderly: { name: 'Orderly' }, patient: { name: 'Patient' }, surgeon: { name: 'Surgical Intern' }, defibot: { name: 'Defibrillator' }, guard: { name: 'Hospital Security' }
    },
    boss: {
      liondance: { name: 'The Lion Dance', title: 'Two Guys, One Lion', p2: '*drum intensifies*' },
      pinkelephant_big: { name: 'The Pink Elephant', title: 'Brewery Mascot (Real?)', p2: 'Am i real? Are YOU real?' },
      chiefsurgeon: { name: '{chiefsurgeon}', title: 'Chief of Surgery', p2: 'Code red! CODE RED!', p3: 'I have done ten thousand transfusions. I can do one more.' }
    },
    npc: { neve: { name: '{neve}' }, gil: { name: '{gil}' } },
    dlg: {
      // ---------------- the basement (camp)
      b3camp_enter: [
        { who: 'wren', text:'Huh. Its daytime.'},
        { who: 'cinder', text:'First time in like three hundred years. Enjoy it, traitor.', ironic:'First time in like three hundred years. Nice bit, boss.'},
        { who: 'neve', text:'Oh! You must be the new thrall. Im {neve}. I do the cleaning.'},
        { who: 'gil', text:'And im {gil}. I do the shop. Welcome to the harem.'},
        { who: 'wren', text:'The WHAT'},
        { who: 'neve', text:'Its platonic! Its a platonic harem. Its in the lease.'},
        { who: 'morcant', text:'My thralls... welcome my newest servant. Hahahaha...'},
        { who: 'morcant', text:'I need blood. A LOT of blood. Go get me some. Do not go in the sun yourself, its bad for business.'},
        { who: 'wren', text:'Im not a vampire, sun is fine for me.'},
        { who: 'morcant', text:'Hmm. Right. That is why I hired you. Go.'}
      ],
      gil_b3: [{ who: 'gil', text:'Shop is open. Thralls get no discount btw.'}],
      gil_b3_b: [{ who: 'gil', text:'I used to sell insurance. This is better honestly.'}],
      neve_b3: [
        { who: 'neve', text:'The master needs blood for his master plan. Its very important.'},
        { who: 'wren', text:'Whats the master plan?'},
        { who: 'neve', text:'Oh I have no idea. Nobody does. Its a master plan.'}
      ],
      neve_b3_b: [
        { who: 'neve', text:'Theres a black market in the alleys behind us. They sell blood bags.'},
        { who: 'neve', text:'Be careful, the alleys are shady even in the daytime.'}
      ],
      neve_b3_c: [{ who: 'neve', text:'I iron the masters capes every morning. He has forty capes. They are all the same cape.'}],
      // ---------------- the hideout
      b3z1_enter: [
        { who: 'cinder', text:'So we are robbing a black market now. For a vampire.', ironic:'So we are robbing a black market now. For the bit.'},
        { who: 'wren', text:'Technically they are criminals.'},
        { who: 'cinder', text:'Technically so are you.'}
      ],
      b3z1_clear: [
        { who: 'wren', text:'Got some blood bags. Not enough though.'},
        { who: 'cinder', text:'The fence said the good stuff comes from a restaurant down the street.'}
      ],
      // ---------------- the restaurant
      b3z2_enter: [
        { who: 'wren', text:'Smells amazing in here.'},
        { who: 'cinder', text:'They make duck blood soup. Thats where the blood is going.'},
        { who: 'wren', text:'We should get the soup after.'}
      ],
      lion_intro: [{ who: 'liondance', text:'*drum drum drum drum*'}, { who: 'cinder', text:'Its two guys in a lion!!'}],
      lion_outro: [{ who: 'cinder', text:'Its just one guy now. The other guy ran away.'}],
      b3z2_clear: [
        { who: 'wren', text:'The duck blood is all spoken for. They sold the rest to a brewery.'},
        { who: 'cinder', text:'A brewery. That makes beer. With blood.'},
        { who: 'wren', text:'Its called Delirium.'}
      ],
      // ---------------- the brewery
      b3z3_enter: [
        { who: 'cinder', text:'Do NOT drink anything in here boss.'},
        { who: 'wren', text:'Why is there a pink elephant over there'},
        { who: 'cinder', text:'There isnt. Dont look at it.'}
      ],
      pinkel_intro: [{ who: 'pinkelephant_big', text:'HONK'}, { who: 'wren', text:'Cinder do you see it too'}, { who: 'cinder', text:'...yes'}],
      pinkel_outro: [{ who: 'wren', text:'It popped. Like a balloon.'}, { who: 'cinder', text:'I want to go home.'}],
      b3z3_clear: [
        { who: 'wren', text:'The brewer says their blood supplier is a hospital laundry service.'},
        { who: 'cinder', text:'Ew'},
        { who: 'wren', text:'The sheets go through a laundromat first. Lets follow the sheets.'}
      ],
      // ---------------- the laundromat
      b3z4_enter: [
        { who: 'wren', text:'The bloody sheets get washed here.'},
        { who: 'cinder', text:'Boss why are you climbing into the washing machine'},
        { who: 'wren', text:'The lint goes somewhere. I want to see where.'}
      ],
      b3z4_clear: [
        { who: 'cinder', text:'Ok the van with the sheets is going to St. Clement Hospital.'},
        { who: 'wren', text:'{Vamplord.title} needs us at the hospital next. Do you mind if I go to the washroom first?'},
        { who: 'cinder', text:'Okay'}
      ],
      // ---------------- the washroom
      b3z5_enter: [
        { who: 'wren', text:'Ok be right back'},
        { who: 'cinder', text:'Boss the sign says closed for cleaning.'},
        { who: 'wren', text:'Its an emergency.'},
        { who: 'cinder', text:'The janitors look really mad.'}
      ],
      b3z5_clear: [
        { who: 'wren', text:'Ok im good. Lets go.'},
        { who: 'cinder', text:'You beat up the entire cleaning crew.'},
        { who: 'wren', text:'They should have put up more signs.'}
      ],
      // ---------------- the cafeteria
      b3z6_enter: [
        { who: 'cinder', text:'The hospital cafeteria. The blood bank is right through here.'},
        { who: 'wren', text:'Lets grab lunch first'},
        { who: 'cinder', text:'Boss the lunch is attacking us.'}
      ],
      // ---------------- the hospital
      b3boss_enter: [
        { who: 'cinder', text:'Boss. This is a hospital. People need this blood.', ironic:'Boss. This is a hospital. Ok the bit is going too far now.'},
        { who: 'wren', text:'We only take a little bit.', ironic:'Its fine we will give it back later. Probably.'},
        { who: 'cinder', text:'Thats what he wants you to think.'}
      ],
      chief_intro: [
        { who: 'chiefsurgeon', text:'You are not authorized to be in the blood bank.'},
        { who: 'wren', text:'Im a thrall. Im authorized by {vamplord}.'},
        { who: 'chiefsurgeon', text:'Thats not a real authorization. Security!'}
      ],
      chief_outro: [
        { who: 'chiefsurgeon', text:'Fine... take it... but you will need a lot more than this...'},
        { who: 'wren', text:'I know. Its for a master plan.'}
      ],
      b3boss_clear: [
        { who: 'cinder', text:'Ok we have like a thousand blood bags. Can we be done being evil now', ironic:'Ok we have like a thousand blood bags. When does the betrayal start'},
        { who: 'morcant', text:'Excellent, my thrall. Hahahaha... this will do for now.'},
        { who: 'morcant', text:'Take the rest of the week off. You have earned it. Go somewhere nice. With {neve}.'},
        { who: 'wren', text:'Wait really?'},
        { who: 'morcant', text:'I am an evil lord, not an evil boss.'}
      ]
    }
  });
})();
