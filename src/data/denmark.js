// Denmark: Simple tier, Viking start. Edge 4 is the southern land border (the Danevirke earthwork).
export const denmarkData = {
  id: 'denmark',
  name: 'Denmark',
  tier: 'simple',
  climate: 0.35, // cool
  latLon: [55.7, 9.5], // for the globe view
  borderOutline: [[10.91,56.46],[10.67,56.08],[10.37,56.19],[9.65,55.47],[9.92,54.98],[9.28,54.83],[8.53,54.96],[8.12,55.52],[8.09,56.54],[8.54,57.11],[9.42,57.17],[10.58,57.73],[10.55,57.22],[10.25,56.89],[10.37,56.61],[10.91,56.46]],
  outline: [
    [-4, 3], [4, 3.4], [5, 0], [4.2, -3], [-0.5, -3.6], [-3.5, -3.4], [-5, -1],
  ],
  edgeTypes: ['water', 'water', 'water', 'water', 'land', 'water', 'water'],
  knowledgeToCrossBorder: 20,
  knowledgeToBattle: 40, // unlocks the Danevirke muster
  worldScale: 8, // outline units -> metres
  subtitle: 'Viking Age · c. 960 AD',
  leadsTo: 'Norway',
  spawn: [-3.7, -0.5], spawnYaw: Math.PI / 2,
  playerTunic: 0x8a2f2a,
  arriveText: 'Your longship grounds on a Danish beach. Follow the path inland and look for the glimmer of gold. Click the game to look around freely.',
  crossText: 'Enough was learned in Denmark to sail on to Norway.',
  landmarks: [
    {
      id: 'elder', name: 'The Village Elder', npcName: 'Village elder', position: [-2.0, 0.65],
      hint: 'Smoke rises from the longhouses near the western beach. Someone there is expecting you.',
      intro: [
        'Welcome, traveller. I saw your sail from the hill.',
        'You will see many Danes in helmets on your road. Tell me, what do you think a warrior of our grandfathers\' day wore on his head?',
      ],
      quiz: {
        question: 'Where does the famous image of Vikings in horned helmets mostly come from?',
        options: ['Viking Age graves full of horned helmets', 'Nineteenth-century art and opera costumes', 'Viking sagas describing horned helmets', 'Medieval Danish coins'],
        correct: 'Nineteenth-century art and opera costumes',
        explain: 'Only one nearly complete Viking helmet has ever been found, at Gjermundbu in Norway (10th century): a rounded iron cap with no horns. The horned look took off in the 1800s, when artists and Wagner\u2019s Ring opera costumes gave Vikings horns.',
        reward: 15,
      },
      journal: { title: 'No horns on Viking helmets', text: 'The horned Viking helmet is a 19th-century invention. The one near-complete Viking helmet ever found (Gjermundbu, Norway) is a plain rounded iron cap.' },
      revisit: 'Go well, traveller. The great stones at Jelling lie to the east.',
    },
    {
      id: 'jelling-stones', name: 'The Jelling Stones', position: [0.2, 0.4],
      hint: 'Two great burial mounds rise in the middle of the land, with carved stones between them.',
      quiz: {
        question: 'Modern Bluetooth wireless technology is named after King Harald Bluetooth. Why?',
        options: ['He was the last Viking king', 'He united rival factions, like Bluetooth unites devices', 'He invented an early wireless signal', 'It was chosen at random'],
        correct: 'He united rival factions, like Bluetooth unites devices',
        explain: 'The larger Jelling stone, raised by Harald in the mid-900s, boasts that he \u201Cwon all Denmark and Norway and made the Danes Christian\u201D. The Bluetooth logo is made from his initials in Viking runes.',
        reward: 25,
      },
      journal: { title: 'The Jelling Stones', text: 'Harald Bluetooth raised the great Jelling stone to claim he united Denmark and Norway and made the Danes Christian. Today his nickname names a wireless standard that unites devices.' },
    },
    {
      id: 'ladby-ship', name: 'The Ladby Ship Grave', position: [2.9, -0.85],
      hint: 'On the eastern shore, a ship-shaped scar lies in the earth.',
      intro: ['A ship buried on dry land. Its wood rotted away long ago, but the iron rivets still mark its shape in the soil.', 'It was found in 1935 and dates to the early 900s. Inside lay the remains of a chieftain\u2019s gear, with dogs and horses sent along with him.'],
      quiz: {
        question: 'When archaeologists opened the Ladby ship grave, almost no human bones remained and the grave goods had been smashed. What do researchers think happened?',
        options: ['A great flood washed the grave away', 'It was desecrated, perhaps in the power struggle between Harald Bluetooth and his son Sweyn, or as burial customs turned Christian', 'The earlier excavators lost the bones', 'Vikings never buried people in ships'],
        correct: 'It was desecrated, perhaps in the power struggle between Harald Bluetooth and his son Sweyn, or as burial customs turned Christian',
        explain: 'The grave was found plundered. Researchers suggest it was broken open either when Denmark shifted from pagan to Christian burial, or during the conflict between King Harald Bluetooth and his son Sweyn Forkbeard.',
        reward: 15,
      },
      journal: { title: 'The Ladby ship grave', text: 'An early 10th-century chieftain was buried in a full-size ship with horses and dogs. The grave was ransacked soon afterwards, possibly in the conflict between Harald Bluetooth and his son Sweyn.' },
    },
    {
      id: 'painted-stone', name: 'The Broken Rune Stone', position: [-1.16, -2.17],
      hint: 'A rune stone near the Danevirke gate lost its top in a storm. Ask the village elder what to do about it.',
      intro: ['You fit the carved fragment onto the broken stump. It slots home with a dull click.', 'Thorgrim\u2019s paint pots stand beside it. Red, black and white, ground from earth and charcoal.'],
      quiz: {
        question: 'Today the Jelling stones are plain grey granite. What did they look like when Harald raised them?',
        options: ['Exactly the same, bare grey stone', 'Painted in bold colours so the runes and carved figures stood out', 'Covered in gold leaf', 'Hidden under a wooden shelter'],
        correct: 'Painted in bold colours so the runes and carved figures stood out',
        explain: 'Runestones were painted. The colour has weathered away over a thousand years, but traces of pigment survive on some, and modern reconstructions of the Jelling stones show them blazing in reds, blacks and whites.',
        reward: 20,
      },
      journal: { title: 'Runestones were painted', text: 'The grey stones we see today were once brightly painted. A runestone was a billboard: loud, colourful and meant to be read from far away.' },
      revisit: ['The stone blazes with colour again. Whoever passes the Danevirke will read it.'],
    },
  ],
};
