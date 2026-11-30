// Lanternwitch — ACT 3B "Blood Run" (B-side): all writing. Placeholder voice; rewrite freely.
// Route B dialogue may carry  ironic:'other text'  (shown instead when she sided with him "ironically") or  only:'ironic'|'sincere'.
(function () {
  const LW = window.LW;
  LW.addText({
    zone: {
      b3camp: {
        name: "Basement Apartments",
        sub: "Meets the legal standard",
      },
      b3z1: { name: "The Hideout", sub: "Shady deals" },
      b3z2: {
        name: "Golden Lotus Restaurant",
        sub: "Pretty good place to eat",
      },
      b3z3: { name: "Delirium Brewery", sub: "It makes you senile" },
      b3z4: { name: "The Laundromat", sub: "Open 24 hours" },
      b3z5: { name: "Cafeteria", sub: "The hospital food court" },
      b3z6: { name: "Public Washrooms", sub: "Closed for cleaning" },
      b3boss: { name: "St. Clement Hospital", sub: "Blood department" },
    },
    enemy: {
      thug: { name: "Back Alley Thug" },
      lookout: { name: "Lookout" },
      bloodfence: { name: "Blood Fence" },
      alleycat: { name: "Alley Cat" },
      cleaver: { name: "Line Cook" },
      wokmaster: { name: "Wok Master" },
      dumpling: { name: "Angry Dumpling" },
      liondancer: { name: "Lion Dancer" },
      brewer: { name: "Brewer" },
      pinkelephant: { name: "Pink Elephant" },
      barrel: { name: "Runaway Barrel" },
      foamling: { name: "Foamling" },
      lintbeast: { name: "Lint Beast" },
      sock: { name: "Lost Sock" },
      suds: { name: "Suds" },
      flatiron: { name: "Flat Iron" },
      dryersheet: { name: "Dryer Sheet" },
      janitor: { name: "Janitor" },
      sprayer: { name: "Disinfectant Sprayer" },
      mopbucket: { name: "Mop Bucket Guy" },
      scrubber: { name: "Floor Scrubber" },
      headcustodian: { name: "Head Custodian" },
      lunchlady: { name: "Lunch Lady" },
      jello: { name: "Jello" },
      jellocube: { name: "Jello Cube" },
      mysterymeat: { name: "Mystery Meat" },
      vendbot: { name: "Vending Machine" },
      nurse: { name: "Nurse" },
      orderly: { name: "Orderly" },
      patient: { name: "Patient" },
      surgeon: { name: "Surgical Intern" },
      defibot: { name: "Defibrillator" },
      guard: { name: "Hospital Security" },
    },
    boss: {
      liondance: {
        name: "The Lion Dancers",
        title: "Chinese Ambush",
        p2: "*chinese drum sounds*",
      },
      pinkelephant_big: {
        name: "???",
        title: "Avatar of Delusion",
        p2: "??????",
      },
      chiefsurgeon: {
        name: "{chiefsurgeon}",
        title: "Chief of Surgery",
        p2: "Dissection time",
        p3: "Cut her open!",
      },
    },
    npc: { neve: { name: "{neve}" }, gil: { name: "{gil}" } },
    dlg: {
      // ---------------- the basement (camp)
      b3camp_enter: [
        {
          who: "wren",
          text: "So this is where I live now",
          ironic: "So this where I live now (ironically)",
        },
        {
          who: "cinder",
          text: "I still have my free will btw, only you are a thrall just let me go free",
          ironic: "Ironic or not, this is morally wrong",
        },
        {
          who: "neve",
          text: "Woah hey a new roommate!",
          ironic: "Living in a basement is morally wrong?",
        },
        {
          who: "gil",
          text: "We don't have any beds left, you can have the couch",
        },
        {
          who: "wren",
          text: "Hi guys nice to meet you!",
          ironic:
            "Hey guys nice to meet you I guess or whatever, im only here as a joke",
        },
        {
          who: "neve",
          text: "The vampire lord takes good care of us, we pay rent in blood",
          ironic:
            "A joke? Mate this is your life now, you're a blood pact vampslave like the rest of us",
        },
        {
          who: "morcant",
          text: "Hahahaha, how is my vampire harem (platonic) doing..",
        },
        {
          who: "morcant",
          text: "i need blood for the blood ritual... haha my master plan",
        },
        { who: "wren", text: "Yes master", ironic: "Heh, whatever" },
        { who: "morcant", text: "hahahahahahaaaaaaaaa *sneezes blood*" },
      ],
      gil_b3: [
        { who: "gil", text: "I got a side hustle flipping low level gear" },
      ],
      gil_b3_b: [
        {
          who: "gil",
          text: "Sell me some stuff kid",
        },
      ],
      neve_b3: [
        {
          who: "neve",
          text: "The dryer in the basement doesnt work, we have to use the coin laundry",
        },
        { who: "wren", text: "Hmm, not great" },
        {
          who: "neve",
          text: "True",
        },
      ],
      neve_b3_b: [
        {
          who: "neve",
          text: "Im an anime maid btw, ill be your friend",
        },
        {
          who: "wren",
          text: "deal!",
        },
      ],
      neve_b3_c: [
        {
          who: "neve",
          text: "I've been a vampire slavethrall since i was 16",
        },
      ],
      // ---------------- the hideout
      b3z1_enter: [
        {
          who: "cinder",
          text: "Finding blood in an alleyway?",
        },
        { who: "wren", text: "They said there's a black market here" },
        { who: "cinder", text: "<_<" },
      ],
      b3z1_clear: [
        { who: "wren", text: "Okay" },
        {
          who: "cinder",
          text: "fine",
        },
      ],
      // ---------------- the restaurant
      b3z2_enter: [
        {
          who: "wren",
          text: "This place smells good",
          ironic: "This place smells good (ironically)",
        },
        {
          who: "cinder",
          text: "I wish we could go back to killing the vampire lord",
        },
        {
          who: "wren",
          text: "He promised me my ancient runes, which are what I care about.",
        },
      ],
      lion_intro: [
        { who: "liondance", text: "Chinese lion dance ambush!!!" },
        { who: "cinder", text: "What the frig?!" },
      ],
      lion_outro: [
        {
          who: "cinder",
          text: "that was freaky",
        },
      ],
      b3z2_clear: [
        {
          who: "wren",
          text: "we got that done chinese style",
        },
        {
          who: "cinder",
          text: "Do you think you will ever consider stopping the vampire lord?",
        },
        {
          who: "wren",
          text: "Im a thrall, its a blood pact, i cannot betray him",
          ironic:
            "I'm just doing a meta-ironic social commentary bit right now, keep playing along",
        },
      ],
      // ---------------- the brewery
      b3z3_enter: [
        { who: "cinder", text: "This beer gives you dementia" },
        { who: "wren", text: "This will affect my health" },
        {
          who: "cinder",
          text: "The vapor is in the air which causes brain degredation",
        },
      ],
      pinkel_intro: [
        { who: "pinkelephant_big", text: "Uwahahahhaha!" },
        { who: "wren", text: "Oh man im losing it for real" },
        { who: "cinder", text: "Focus, hero" },
      ],
      pinkel_outro: [
        { who: "wren", text: "guhhhh.." },
        { who: "cinder", text: "just get out of here fast" },
      ],
      b3z3_clear: [
        {
          who: "wren",
          text: "ugh, my clothes all stink now",
        },
        { who: "cinder", text: "that place wasn't healthy" },
        {
          who: "wren",
          text: "euughhhhhh;",
          ironic: "good thing i was just doing it ironically",
        },
      ],
      // ---------------- the laundromat
      b3z4_enter: [
        { who: "wren", text: "This could be a good place to get washed up" },
        {
          who: "cinder",
          text: "They have full body washing machines here",
        },
        { who: "wren", text: "awesome, sign me up" },
      ],
      b3z4_clear: [
        {
          who: "cinder",
          text: "we are much cleaner now",
        },
        {
          who: "wren",
          text: "yes, now i can break into the hospital to get blood",
        },
        { who: "cinder", text: "erm, the moral implications?" },
      ],
      // ---------------- the cafeteria
      b3z5_enter: [
        {
          who: "wren",
          text: "they'll never expect me to infiltrate thru the cafeteria",
        },
        { who: "cinder", text: "sigh" },
      ],
      b3z5_clear: [
        { who: "wren", text: "Okay, gotta find the blood... ehh.. hold on" },
        {
          who: "wren",
          text: "Cinder do you mind if I go to the bathroom first?",
        },
        { who: "cinder", text: "Sure, i'll wait here" },
      ],
      // ---------------- the washroom
      b3z6_enter: [
        {
          who: "wren",
          text: "Killing some janitorial staff should relieve my thrall related blood frenzy",
        },
      ],
      b3z6_clear: [{ who: "wren", text: "Ahhh much better" }],
      // ---------------- the hospital
      b3boss_enter: [
        {
          who: "cinder",
          text: "We're robbing a hospital? {hero}, please stop.",
          ironic: "We're robbing a hospital as a joke? {hero} please stop",
        },
        {
          who: "wren",
          text: "I serve the vampire lord now",
          ironic: "Im getting sick of your dialogue please just shut up",
        },
        { who: "cinder", text: "*winces in pain*" },
      ],
      chief_intro: [
        {
          who: "chiefsurgeon",
          text: "Hoyl crap a VAMP",
        },
        {
          who: "wren",
          text: "Nooo, im just a thrall!",
          ironic: "Dont worry its just a prank!",
        },
        {
          who: "chiefsurgeon",
          text: "NoooO!!!!",
        },
      ],
      chief_outro: [
        {
          who: "chiefsurgeon",
          text: "dies",
        },
        {
          who: "wren",
          text: "excellent we got the blood",
          ironic: "Its okay there's a camera right there it was for a video",
        },
      ],
      b3boss_clear: [
        {
          who: "cinder",
          text: "I wish you left me in that zombie in act 1, I feel sick",
          ironic:
            "We have killed a lot of people as a 'prank', this is intolerable.",
        },
        {
          who: "wren",
          text: "I have to do what i have to do",
          ironic: "Its called dark humor, ever heard of it?",
        },
        {
          who: "morcant",
          text: "Hahaha, excellent work.... my thralls...",
        },
        {
          who: "wren",
          text: "Thank you, master (eyes are glazed over)",
          ironic: "yeah, whatever *rolls eyes*",
        },
        {
          who: "morcant",
          text: "As reward for my thanksss... please take my vampire credit card...",
        },
        {
          who: "morcant",
          text: "You may go anywhere you like while i prepare for my dark ritual... not that anywhere is safe, hahahahhaa.....",
        },
      ],
    },
  });
})();
