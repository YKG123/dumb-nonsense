// Lanternwitch — ACT 1 "The Basin": all writing (zones, enemies, bosses, NPCs, dialogue). Placeholder voice; rewrite freely.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      basin: { name: 'The Basin', sub: 'Washed up under the stars' },
      twilight: { name: 'The Twilight Encampment', sub: 'The first town' },
      jongai: { name: 'Jong Ai Campgrounds', sub: 'The overtaken woods' },
      headlodge: { name: 'Head Lodge', sub: 'Under new management' },
      regret: { name: 'Fields of Regret', sub: 'Keep off the grass' },
      quarantine: { name: 'Quarantine', sub: 'Urban exploration' },
      reactor: { name: 'Mau Sung Reactor', sub: 'Not great, not terrible' },
      outerdark: { name: 'The Outer Darkness', sub: 'Eyes in the dark' }
    },
    enemy: {
      drowned: { name: 'Lake Drowned' }, mireling: { name: 'Mireling' },
      campspider: { name: 'Campground Spider' }, camper: { name: 'Lost Camper' }, webspitter: { name: 'Web Spitter' },
      hatchling: { name: 'Spiderling' }, broodmother: { name: 'Broodmother' },
      mutant: { name: 'Field Mutant' }, glowhound: { name: 'Glowhound' }, sludger: { name: 'Sludge Thrower' }, fencecrawler: { name: 'Fence Crawler' },
      hazmat: { name: 'Hazmat Husk' }, rodworker: { name: 'Rod Worker' }, coreling: { name: 'Coreling' }, irradiant: { name: 'Irradiant' },
      clawling: { name: 'Clawling' }, stilter: { name: 'Stilt Spider' }, watcher: { name: 'Watcher' }, creeper: { name: 'Dark Creeper' }
    },
    boss: {
      burnwater: { name: 'Bloatmonster', title: 'The Thing in the Lake', p2: 'It burns!' },
      lodgemother: { name: 'The Lodgemother', title: 'Blight of the Head Lodge', p2: 'Hssssssk.' },
      liquidator: { name: 'The Liquidator', title: 'Last Man on Shift', p2: 'Busy rn' },
      thegrasp: { name: '{xythylin}', title: 'Hands of the Outer Darkness', p2: '...!', p3: '...' }
    },
    npc: { marlo: { name: '{marlo}' } },
    dlg: {
      quarantine_enter: [
        { who: 'cinder', text: 'this is the quarantine zone around the plant' },
        { who: 'wren', text: 'Why is everything white and fuzzy?' },
        { who: 'cinder', text: 'its radioactive mold, hold your breath the next few minutes' },
      ],
      // ---------------- the Basin
      basin_enter: [
        { who: 'wren', text:'I partied too hard and washed up on the beach...'},
        { who: 'wren', text:'I gotta get back to studying my ancient runes'},
      ],
      basin_boss_intro: [
        { who: 'wren', text:'These monsters are gross & my feet hurt from walking'},
        { who: 'wren', text:'I wish i was at home studying my ancient runes'},
      ],
      basin_boss_outro: [
        { who: 'wren', text:'Woah, a living fire!'},
        { who: 'cinder', text:'Listen there\'s no time to explain a darkness demon is pillaging'},
        { who: 'wren', text:'Wait what?'},
        { who: 'cinder', text:'Yeah someone did curse of eternal night, it spawned darkness demons and shit'},
        { who: 'cinder', text:'We gotta fix this ASAP just carry me in your latnern'},
        { who: 'wren', text:'Got it, lets do this'}
      ],
      basin_clear: [
        { who: 'cinder', text:'Theres a village here just go there ill help'}
      ],
      // ---------------- Twilight Encampment
      twilight_enter: [
        { who: 'cinder', text:'This is that village'},
        { who: 'wren', text:'Looks a bit small'},
        { who: 'cinder', text:'Its got all we need'}
      ],
      bram_twilight: [
        { who: 'bram', text:'Yeah im the shop guy you know the drill'},
      ],
      bram_twilight_b: [{ who: 'bram', text:'Shame about the eternal night huh?'}],
      marlo_twilight: [
        { who: 'marlo', text:'Im "marlo"'},
        { who: 'marlo', text:'Not sure what my role in the story is'},
        { who: 'marlo', text:'I deleted all claude\'s AI text so this is like, the abridged series'}
      ],
      marlo_twilight_b: [{ who: 'marlo', text:'Dont look at me, im just as lost as you'}],
      // ---------------- Jong Ai + Head Lodge
      jongai_enter: [
        { who: 'cinder', text:'Keep going we gotta kill the uhhh, boss of the darkness'},
        { who: 'wren', text:'The darkness demon?'},
        { who: 'cinder', text:'Yeah that'}
      ],
      lodge_enter: [
        { who: 'wren', text:'Is he in here?'},
        { who: 'cinder', text:'No but we gotta go thru here anyways'}
      ],
      lodge_boss_intro: [
        { who: 'lodgemother', text:'Hssssk!'},
        { who: 'wren', text:'Aaaaaah!'}
      ],
      lodge_boss_outro: [
        { who: 'lodgemother', text:'dies'},
        { who: 'cinder', text:'good'}
      ],
      lodge_clear: [
        { who: 'cinder', text:'we gotta go under the nuclear reactor thats where the darkness demon is'}
      ],
      // ---------------- Fields of Regret + Mau Sung
      regret_enter: [
        { who: 'wren', text:'weird place'},
        { who: 'cinder', text:'its radioactive here btw'},
        { who: 'wren', text:'this will affect my life expetancy'}
      ],
      reactor_enter: [
        { who: 'cinder', text:'this is the reactor the demon will be under it'},
        { who: 'wren', text:'this cannot be good for my health'}
      ],
      liq_intro: [
        { who: 'liquidator', text:'DONT GO DOWN THERE'},
        { who: 'wren', text:'I have to'},
        { who: 'cinder', text:'Just kill this guy'}
      ],
      liq_outro: [{ who: 'liquidator', text:'im... warning...'}],
      reactor_clear: [
        { who: 'cinder', text:'forget about him its fine'},
        { who: 'wren', text:'okay'},
        { who: 'cinder', text:'theres a demon under here. darkness'}
      ],
      // ---------------- Outer Darkness
      outerdark_enter: [
        { who: 'wren', text:'i cant see shit'},
        { who: 'cinder', text:'its cause hte darkness demon'},
        { who: 'cinder', text:'we gotta kill it'}
      ],
      grasp_intro: [
        { who: 'wren', text:'uh oh'},
        { who: 'cinder', text:'yeah thats him'}
      ],
      grasp_outro: [
        { who: 'cinder', text:'nice work we got em'},
        { who: 'wren', text:'so is that all?'}
      ],
      outerdark_clear: [
        { who: 'cinder', text:'nah thats not all we still gotta lift the curse'},
        { who: 'cinder', text:'hopefully it should just be one or two more acts'}
      ]
    }
  });
})();
