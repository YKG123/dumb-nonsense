// Lanternwitch — ACT 5 "The Sky Realm": all writing (zones, enemies, bosses, NPCs, dialogue). Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      alphabet: { name: 'The Alphabet Ruins', sub: 'A floating island of fallen letters' },
      skyrealm: { name: 'The Sky Realm', sub: 'The World is Beautiful' },
      fogspire: { name: 'The Fogspires', sub: 'Low oxygen content' },
      weeping: { name: 'The Weeping Forest', sub: 'TT_TT' },
      infestation: { name: 'The Bugswamp', sub: 'Horrible buzzing sounds' },
      ghasthive: { name: 'Ghast Hive', sub: 'A den of misery' },
      skydungeon: { name: 'Great Dungeon in the Sky', sub: 'Lovely view from the cells' },
      flutia: { name: 'Castle {flutia}', sub: 'Residence of the Dark Baron' }
    },
    enemy: {
      harpy: { name: 'Harpy' }, skyray: { name: 'Sky Ray' }, cloudling: { name: 'Cloudling' }, galecaller: { name: 'Gale Caller' },
      weeper: { name: 'Weeper' }, paledemon: { name: 'Pale Demon' }, tearwisp: { name: 'Tear Wisp' }, willowhusk: { name: 'Willow Husk' },
      ghastdrone: { name: 'Ghast Drone' }, ghast: { name: 'Ghast' }, hivenurse: { name: 'Hive Nurse' }, bloodspitter: { name: 'Blood Spitter' },
      skyjailer: { name: 'Sky Jailer' }, chainghost: { name: 'Chain Ghost' }, windeye: { name: 'Wind Eye' }, gargolet: { name: 'Gargolet' },
      flutist: { name: 'Castle Flutist' }, toadguard: { name: 'Toad Guard' }, plagueknight: { name: 'Plague Knight' }, venomspitter: { name: 'Venom Spitter' }, mosquito: { name: 'Blood Mosquito' }
    },
    boss: {
      ghastmother: { name: 'The Ghast Mother', title: 'Source of All Weeping', p2: '*cries*', p3: 'you are making me cry btw.' },
      windwarden: { name: 'The Windwarden', title: 'Jailer of the Floating Cells', p2: 'Im jailing out dude.' },
      baron_flutia: { name: 'Baron {flutia}', title: 'Merchant of the Long Night', p2: 'Hey! Get lost!', p3: 'I hate poor people so much its unreal.' }
    },
    npc: { flutia: { name: 'Baron {flutia}' } },
    dlg: {
      fogspire_enter: [
        { who: 'wren', text: "I didn't know they still build these" },
        { who: 'cinder', text: 'Lots of beautiful artifacts in the sky realm' },
      ],
      swarmspire_enter: [
        { who: 'cinder', text: 'This area is rly gross but we have to thru it' },
        { who: 'wren', text: 'I was hoping the entire sky act was gonna be beautiful and not gross :(' },
      ],
      alphabet_enter: [
        { who: 'wren', text:'Ohhh, so thats what all those letters were for'},
        { who: 'cinder', text:'Yeah from the factory'},
        { who: 'odile', text:'They have a deep religious significance'},
        { who: 'wren', text:'What are we here for?'},
        { who: 'cinder', text:'A baron lives in the sky somewhere, he might be the one who did the eternal night curse'},
        { who: 'cinder', text:'He has been making crazy profit off of selling light sources'}
      ],
      bram_alpha: [{ who: 'bram', text:'Yep im still the shop guy'}],
      bram_alpha_b: [{ who: 'bram', text:'You buying or selling?'}],
      odile_alpha: [
        { who: 'odile', text:'These letters have deep religious meaning to me'},
        { who: 'odile', text:'You can arrange them into prayers and stuff'}
      ],
      odile_alpha_b: [{ who: 'odile', text:'A-M-E-N. Thats deep...'}],
      skyrealm_enter: [
        { who: 'cinder', text:'Remember, we are looking for the great baron in the sky'},
        { who: 'wren', text:'Okay, ill keep an eye out'}
      ],
      weeping_enter: [
        { who: 'wren', text:'Erk, smeels like onions here'},
        { who: 'cinder', text:'Trees are nice tho, i would burn one'}
      ],
      hive_enter: [
        { who: 'cinder', text:'This place is straight up evil dude'},
        { who: 'wren', text:'Yikes'}
      ],
      ghast_intro: [
        { who: 'ghastmother', text:'Im ghasting out dude!!'},
        { who: 'wren', text:'Holy frick'}
      ],
      ghast_outro: [
        { who: 'ghastmother', text:'shit i lost'},
        { who: 'cinder', text:'disgusting freak'}
      ],
      hive_clear: [{ who: 'cinder', text:'hate that place'}],
      skydungeon_enter: [
        { who: 'wren', text:'Man these areas are gorgeous'},
        { who: 'cinder', text:'This whole act is great other than that evil hive'}
      ],
      ww_intro: [
        { who: 'windwarden', text:'Jail time baby'},
        { who: 'wren', text:'Aw hell no'}
      ],
      ww_outro: [{ who: 'windwarden', text:'dies'}],
      skydungeon_clear: [{ who: 'cinder', text:'good'}],
      flutia_enter: [
        { who: 'wren', text:'The rich man lives here'},
        { who: 'cinder', text:'k'}
      ],
      flutia_intro: [
        { who: 'baron_flutia', text:'does the gold in your inventory spill over into scientific notation?'},
        { who: 'wren', text:'no?'},
        { who: 'baron_flutia', text:'holy crap you are poor, please just die instantly'}
      ],
      flutia_outro: [
        { who: 'flutia', text:'Wait, spare me and ill drop fat loot!'},
        { who: 'wren', text:'Fat loot? I could use someathat.'},
        { who: 'flutia', text:'I didnt do the curse btw it was {vamplord.title} and his cult'},
        { who: 'flutia', text:'They live in a cold area'},
        { who: 'cinder', text:'I know what hes talking about. Lets go to the north (where its cold)'}
      ],
      flutia_clear: [
        { who: 'odile', text:'Im odile remember me'},
        { who: 'odile', text:'I still havent betrayed you yet, hope youre grateful for that'}
      ]
    }
  });
})();
