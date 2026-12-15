export const swedenData = {
  id: 'sweden',
  name: 'Sweden',
  tier: 'simple',
  climate: 0.25,
  latLon: [59.3, 18.0],
  borderOutline: [[22.18,65.72],[21.21,65.03],[21.37,64.41],[17.85,62.75],[17.12,61.34],[18.79,60.08],[17.87,58.95],[16.83,58.72],[16.45,57.04],[15.88,56.1],[14.67,56.2],[14.1,55.41],[12.94,55.36],[11.03,58.86],[12.3,60.12],[12.63,61.29],[11.99,61.8],[11.93,63.13],[12.58,64.07],[13.57,64.05],[13.92,64.45],[13.56,64.79],[16.77,68.01],[17.73,68.01],[17.99,68.57],[19.88,68.41],[20.03,69.07],[20.65,69.11],[23.54,67.94],[23.57,66.4],[23.9,66.01],[22.18,65.72]],
  outline: [
    [-1.5, 6], [0.5, 6.2], [2, 3], [2.3, -1], [1.8, -4], [0, -6], [-2.2, -5.5], [-3, -2], [-2.6, 1.5], [-2, 4.5],
  ],
  // land = short Finland border in the north; mountain = Scandes range
  // shared with Norway; water = the Baltic coastline
  edgeTypes: ['land', 'mountain', 'mountain', 'mountain', 'water', 'water', 'water', 'water', 'water', 'water'],
  knowledgeToCrossBorder: 20,
  knowledgeToBattle: 20,
  landmark: {
    id: 'birka',
    name: 'Birka Trading Post',
    position: [0, 0.3],
    quiz: {
      question: 'Danish and Norwegian Vikings mostly raided west toward Britain. Where did Swedish Vikings from Birka mainly travel instead?',
      options: [
        'West toward France',
        'East along Russian rivers toward Byzantium',
        'South toward Africa',
        'They stayed in Scandinavia',
      ],
      correct: 'East along Russian rivers toward Byzantium',
      reward: 25,
    },
  },
};
