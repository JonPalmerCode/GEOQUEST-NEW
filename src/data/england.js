export const englandData = {
  id: 'england',
  name: 'England',
  tier: 'rich',
  climate: 0.42,
  latLon: [52.5, -1.5],
  borderOutline: [[-3.0,58.6],[-1.8,57.6],[-2.0,56.4],[-1.2,55.3],[-1.8,54.5],[0.2,53.6],[1.7,52.9],[1.3,51.9],[0.0,51.4],[1.4,51.0],[-0.9,50.7],[-3.5,50.2],[-5.7,50.1],[-4.7,51.2],[-4.1,51.4],[-3.4,51.6],[-3.0,53.4],[-4.8,53.4],[-3.1,54.9],[-3.6,55.0],[-5.0,54.6],[-4.7,55.2],[-3.0,55.9],[-2.5,56.5],[-4.0,57.6],[-3.0,58.6]],
  outline: [
    [-2, 6], [1.5, 5.5], [2, 2], [1, -3], [-1, -5.5], [-3.5, -5], [-3, -1], [-2.8, 3],
  ],
  edgeTypes: ['land', 'water', 'water', 'water', 'water', 'water', 'water', 'water'], // land = short Scottish border in the north
  knowledgeToBattle: 30,
  knowledgeToCrossBorder: 30,
  landmarks: [
    {
      id: 'danelaw',
      name: 'The Danelaw',
      auto: true, // this one is already earned — you raised the Great Heathen Army to even get here
      position: [-2.4, 4.5],
      reward: 20,
      journal: 'United, the Danish, Norwegian and Swedish force established the Danelaw across eastern England — the first of many invasions this land would face.',
    },
    {
      id: 'hastings',
      name: 'Senlac Hill, 1066',
      position: [0, -1],
      quiz: {
        question: "William's Norman knights and Harold's Viking-descended housecarls fought here. What's genuinely ironic about that matchup?",
        options: [
          'Both sides were descended from Vikings',
          'Neither side had ever fought before',
          'The battle was actually fought at sea',
          'Harold was secretly French',
        ],
        correct: 'Both sides were descended from Vikings',
        reward: 25,
      },
      battle: {
        title: 'The Battle of Hastings — 1066',
        theatre: 'land',
        attacker: { name: 'Norman Knights', color: 0x5a5a6a, armorColor: 0x2a2a3a, formation: 'charge', unitCount: 8 },
        defender: { name: "Harold's Housecarls", color: 0x4a7fb5, armorColor: 0x2a4f75, formation: 'phalanx', unitCount: 6 },
        outcome: 'attackerWins',
        captions: {
          approach: 'William lands at Pevensey. Harold marches his exhausted army south to meet him.',
          clash: 'The housecarls\u2019 shield wall holds for hours on Senlac Hill.',
          resolve: 'A feigned retreat breaks the line. This is the last successful invasion of England \u2014 to this day.',
        },
      },
      journalAfter: 'On 14 October 1066, Duke William of Normandy defeated Harold\u2019s housecarls at Hastings \u2014 the last time England was successfully invaded, over 950 years ago.',
    },
    {
      id: 'armada',
      name: 'The Channel Watch, 1588',
      position: [1.2, -2.5],
      quiz: {
        question: 'What actually destroyed most of the Spanish Armada\u2019s ships?',
        options: [
          'English cannons in battle',
          'A storm while retreating around Scotland and Ireland',
          'They ran out of food and surrendered',
          'A separate French fleet intercepted them',
        ],
        correct: 'A storm while retreating around Scotland and Ireland',
        reward: 25,
      },
      battle: {
        title: 'The Spanish Armada — 1588',
        theatre: 'naval',
        attacker: { name: 'Spanish Armada', color: 0x8a5a3a, formation: 'crescent', unitCount: 9 },
        defender: { name: 'English Navy', color: 0x2a2a2a, formation: 'charge', unitCount: 6 },
        outcome: 'storm',
        captions: {
          approach: 'The Armada holds its defensive crescent, strongest ships on the wings.',
          clash: 'English fireships fail to break the formation \u2014 but the wind is rising.',
          resolve: 'A violent storm wrecks the fleet rounding Scotland and Ireland \u2014 not English guns.',
        },
      },
      journalAfter: 'The Spanish Armada\u2019s defensive crescent held against direct attack \u2014 it was a storm on the retreat home that truly destroyed the fleet.',
    },
  ],
  industrialLandmark: {
    id: 'industrial-revolution',
    name: 'The Industrial Revolution',
    position: [-1, 1.5],
    quiz: {
      question: 'Britain is usually credited as the birthplace of the Industrial Revolution. What combination of factors made that possible here first?',
      options: [
        'Abundant coal and iron, capital from trade, and steam engine innovation',
        'It was simply the largest country in Europe',
        'Other countries were not allowed to industrialise',
        'Random chance \u2014 no real explanation',
      ],
      correct: 'Abundant coal and iron, capital from trade, and steam engine innovation',
      reward: 30,
    },
  },
};
