export const norwayData = {
  id: 'norway',
  name: 'Norway',
  tier: 'simple',
  climate: 0.15, // cold — mountains get snow caps
  latLon: [60.5, 8.5],
  borderOutline: [[28.17,71.19],[31.29,70.45],[30.01,70.19],[31.1,69.56],[28.59,69.06],[29.02,69.77],[27.73,70.16],[26.18,69.83],[25.69,69.09],[24.74,68.65],[22.36,68.84],[21.24,69.37],[20.03,69.07],[19.88,68.41],[17.99,68.57],[17.73,68.01],[16.77,68.01],[13.56,64.79],[13.92,64.45],[13.57,64.05],[12.58,64.07],[11.93,63.13],[11.99,61.8],[12.63,61.29],[12.3,60.12],[11.03,58.86],[10.36,59.47],[8.38,58.31],[7.05,58.08],[5.67,58.59],[4.99,61.97],[10.53,64.49],[14.76,67.81],[19.18,69.82],[23.02,70.2],[24.55,71.03],[28.17,71.19]],
  outline: [
    [-1, 6], [1, 6.3], [2.2, 3], [2, -1], [2.8, -4], [0.5, -6], [-2, -5.5], [-3.2, -2], [-2.8, 1.5], [-2, 4.5],
  ],
  // land = short Finland/Russia border in the far north; mountain = the
  // Scandes range along the Swedish border; water = the fjord coastline
  edgeTypes: ['land', 'mountain', 'mountain', 'mountain', 'water', 'water', 'water', 'water', 'water', 'water'],
  knowledgeToCrossBorder: 20,
  knowledgeToBattle: 20,
  landmark: {
    id: 'oseberg-ship',
    name: 'The Oseberg Ship Burial',
    position: [-0.5, 0.5],
    quiz: {
      question: 'The Oseberg ship (buried c. 834 AD) held two women in one of the richest Viking graves ever found. What is still genuinely unknown about it?',
      options: [
        'What the ship was made of',
        'Who the two women actually were',
        'When the ship was built',
        'Where it was discovered',
      ],
      correct: 'Who the two women actually were',
      reward: 25,
    },
  },
};
