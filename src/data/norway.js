export const norwayData = {
  id: 'norway',
  name: 'Norway',
  tier: 'simple',
  climate: 0.15, // cold: mountains get snow caps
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
  worldScale: 8,
  subtitle: 'Viking Age · c. 890 AD',
  leadsTo: 'Sweden',
  spawn: [-2.125, -0.75], spawnYaw: Math.PI / 2,
  playerTunic: 0x2f5a73,
  arriveText: 'Your longship slides into a Norwegian fjord, with snow on the peaks above. Three stories wait here: a ship burial, a poet, and a far-travelled chieftain.',
  crossText: 'Norway taught you enough to sail on to Sweden.',
  landmarks: [
    {
      id: 'oseberg-ship', name: 'The Oseberg Ship Burial', position: [-0.25, -2.9],
      hint: 'South of the landing beach, a ship-shaped trench lies beside a great burial mound.',
      intro: ['In 834 a ship was hauled up from the shore and buried under this mound with two women, wagons, sleighs, beds and even animals.', 'It was dug up in 1904. The graves had been robbed in antiquity, but the ship itself survived, preserved by the clay.'],
      quiz: {
        question: 'The Oseberg ship held two women and some of the richest grave goods ever found from the Viking Age. What is still genuinely unknown about the burial?',
        options: ['What the ship was made of', 'Who the two women actually were', 'When the ship was built', 'Where it was discovered'],
        correct: 'Who the two women actually were',
        explain: 'Wood dating shows the ship was built around 820 and the burial took place in 834. But no inscription names the women. One may have been a queen or priestess of great rank, and the other a servant or companion, yet nobody can say for certain.',
        reward: 25,
      },
      journal: { title: 'The Oseberg ship', text: 'A ship buried in 834 with two high-ranking women and wagons, sleighs and beds. Wood dating pins the dates, but we still do not know who they were.' },
    },
    {
      id: 'hafrsfjord', name: 'Thorbjorn the Skald', npcName: 'Thorbjorn, the king\u2019s poet', position: [-0.7, 1.9],
      hint: 'A poet sits by a fire in the hall on the western slope, north of the landing.',
      intro: ['I sing for Harald, the king they call Fairhair. They say he united all of Norway at the great sea-battle in Hafrsfjord.', 'Do not ask me for the truth of it. I am paid to make kings sound glorious.'],
      quiz: {
        question: 'The battle of Hafrsfjord is traditionally the moment Harald Fairhair won Norway. Why do historians treat the saga accounts of it with caution?',
        options: ['The sagas were written down some three centuries after the events', 'Harald never existed', 'No Vikings fought at sea', 'The sagas were written by his enemies the very next year'],
        correct: 'The sagas were written down some three centuries after the events',
        explain: 'Poems like those of Thorbjorn Hornklofi were remembered orally, but the long prose sagas that tell of Harald were set down in Iceland in the 1200s. The date of Hafrsfjord, traditionally around 872, is itself debated.',
        reward: 20,
      },
      journal: { title: 'The battle of Hafrsfjord', text: 'Harald Fairhair is said to have won Norway at Hafrsfjord, around 872. The sagas that tell it were written about three hundred years later, so the details are uncertain.' },
      revisit: 'Sing to the fire, and the king grows taller with each verse.',
    },
    {
      id: 'ohthere', name: 'Ohthere of Halogaland', npcName: 'Ohthere', position: [0.65, 4.5],
      hint: 'Far to the north, a chieftain in furs tends fish racks beside his farm.',
      intro: ['I live farther north than any Norseman. I hunt walrus for their tusks and make rope from their hides.', 'I once sailed south to England, to the court of King Alfred. He had my story written down, word for word.'],
      quiz: {
        question: 'Ohthere is known today because of something he did around the 890s. What was it?',
        options: ['He told King Alfred of England about his voyages, and the account was written into an Old English text', 'He carved his voyages on a rune stone in Sweden', 'He wrote a saga in Iceland', 'He drew the first map of Norway'],
        correct: 'He told King Alfred of England about his voyages, and the account was written into an Old English text',
        explain: 'Ohthere\u2019s report survives in an Old English version of Orosius, made at Alfred\u2019s court. It is a rare first-hand Viking-age description of the far north, including his voyage around the top of Norway.',
        reward: 15,
      },
      journal: { title: 'Ohthere tells King Alfred', text: 'Ohthere of Halogaland described his northern voyages to King Alfred of England. His words were copied into an Old English book, a rare first-hand account from the Viking Age.' },
      revisit: 'If you ever sail to England, tell King Alfred that Ohthere still lives.',
    },
  ],
};
