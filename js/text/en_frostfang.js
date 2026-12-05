// ACT 6 "Frostfang" - all writing. (3x5 font glyphs only: A-Z 0-9 .!:-+/%',()?<>=*"[]_#;&)
(function () {
  window.LW.addText({
    zone: {
      a6camp: { name: 'Wintercamp', sub: 'A place to chill' },
      a6z1: { name: 'Pine Forest', sub: 'Snowy pass' },
      fortress: { name: 'The Wooden Fortress', sub: 'Heads up' },
      a6z2: { name: 'The Frozen Lake', sub: 'You\'re on thin ice' },
      mirrors: { name: 'The Palace of Mirrors', sub: 'Looking good' },
      a6z3: { name: 'Red Dawn Cult', sub: 'Blood and shadow' },
      a6z4: { name: 'Conestoga Cold Storage', sub: 'A big freezer' },
      a6boss: { name: 'The Summit Altar', sub: 'The Blood Moon Rises' }
    },
    enemy: {
      acolyte: { name: 'Dawn Acolyte' },
      chanter: { name: 'Frost-Chanter' },
      pyrecaller: { name: 'Pyre-Caller' },
      crossbowman: { name: 'Cult Arbalist' },
      zealot: { name: 'Flagellant Zealot' },
      bannerman: { name: 'Dawn Bannerman' },
      frosthound: { name: 'Frost Hound' },
      yeti: { name: 'Frostfang Yeti' },
      icewraith: { name: 'Ice Wraith' },
      frostsprite: { name: 'Rime Sprite' },
      snowowl: { name: 'Pale Owl' },
      frozendead: { name: 'Frozen Pilgrim' },
      rimecore: { name: 'Rime Core' }
    },
    boss: {
      inquisitor: { name: 'Inquisitor {varn}', title: 'Brand of the Red Dawn', p2: 'Im inquisiting out dude!' },
      icewyrm: { name: 'The Rime Wyrm', title: 'Every vault has its wyrm', p2: 'Im wyrming out dude!' },
      yselde: { name: 'Hierophant {yselde}', title: 'Voice of the Vampire Cult',
        p2: 'Vamp it up boys!',
        p3: 'Im blushing vampire red.' }
    },
    npc: { bram: { name: 'Old {bram}' }, odile: { name: 'Sister {odile}' } },
    bark: {
      cult: ['Eternal night!', 'No more bedtime!', 'He descends!', 'Kill the witch!', 'Night it up!',
        'Kneel, ember-witch!', 'Yarg!', 'Fresh meat!'],
      cult_die: ['gg', 'ggwp', '...', 'good game']
    },
    dlg: {
      fortress_enter: [
        { who: 'wren', text: 'whats with all the skulls' },
        { who: 'cinder', text: 'decoration i think' },
      ],
      mirrors_enter: [
        { who: 'cinder', text: 'the cult polishes these every day' },
        { who: 'wren', text: 'i look tired' },
      ],
      a6camp_enter: [
        { who: 'cinder', text:'Flutia said north. This is extremely north.'},
        { who: 'wren', text:'Frostfang. {Vamplord.title} is up here somewhere, with his cult.'},
        { who: 'cinder', text:'This act is gonna be cold, ill keep you warm'},
        { who: 'wren', text:'Aww, how sweet'},
        { who: 'cinder', text:':)'}
      ],
      bram_a6: [
        { who: 'bram', text:'Im still the shop guy, nothing changed'},
      ],
      odile_a6: [
        { who: 'odile', text:'Ive never seen snow before'},
        { who: 'odile', text:'This place is cold'},
        { who: 'odile', text:'Have you killed {vamplord.title} yet?'},
        { who: 'wren', text:'Working on it'},
        { who: 'odile', text:'Gotcha'}
      ],
      a6z1_enter: [
        { who: 'cinder', text:'Windchill is bad today'},
        { who: 'wren', text:'Youre telling me'},
      ],
      a6z1_clear: [
        { who: 'wren', text:'Keep moving'},
      ],
      a6z2_enter: [
        { who: 'wren', text:'Woah, frozen lake alert'},
        { who: 'cinder', text:'True'},
      ],
      a6z2_clear: [
        { who: 'cinder', text:'cool area'},
        { who: 'wren', text:'agreed'}
      ],
      a6z3_enter: [
        { who: 'cinder', text:'[object Object]'},
        { who: 'wren', text:'What?'},
        { who: 'cinder', text:'i was just messing with you haha'},
        { who: 'cinder', text:'but fr this place is evil we gotta kill the boss'}
      ],
      a6z3_clear: [
        { who: 'wren', text:'there was a boss here'},
        { who: 'cinder', text:'yeah he seemed important'},
        { who: 'wren', text:'good thing we got him'}
      ],
      a6_inq_intro: [
        { who: 'inquisitor', text:'im evil btw i worship vampires'},
        { who: 'wren', text:'holy cr*p'},
        { who: 'inquisitor', text:'yep'}
      ],
      a6_inq_outro: [
        { who: 'inquisitor', text:'Noooo'},
        { who: 'cinder', text:'GOOD'}
      ],
      a6z4_enter: [
        { who: 'cinder', text:'Cold vaults'},
        { who: 'wren', text:'yeah'},
      ],
      a6_wyrm_intro: [
        { who: 'cinder', text:'A wyrm'},
        { who: 'wren', text:'yeah'}
      ],
      a6_wyrm_outro: [
        { who: 'wren', text:'ok'},
        { who: 'cinder', text:'nice'}
      ],
      a6z4_clear: [
        { who: 'wren', text:'we got this tbh'},
        { who: 'cinder', text:'the boss is coming'}
      ],
      a6boss_enter: [
        { who: 'cinder', text:'uh oh'},
        { who: 'wren', text:'yeah thats the boss'}
      ],
      a6_boss_intro: [
        { who: 'yselde', text:'im evil btw i worship vampires'},
        { who: 'wren', text:'not again'},
        { who: 'yselde', text:'true im evil'},
        { who: 'cinder', text:'we cant stand for this'},
        { who: 'yselde', text:'vamp it UP!'},
        { who: 'wren', text:'ill handle this'}
      ],
      a6_boss_outro: [
        { who: 'yselde', text:'dies'},
        { who: 'cinder', text:'good'},
        { who: 'wren', text:'good'},
        { who: 'cinder', text:'cant stand those freaks'},
        { who: 'wren', text:'there might be more of them'},
        { who: 'cinder', text:'where?'},
        { who: 'wren', text:'deep in the mountains'}
      ]
    }
  });
})();
