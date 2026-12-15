// England: a two-era Rich country. Era 1 (invasions): Vikings, Normans, Armada. Era 2 (industrial): after both battles are won.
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
  knowledgeToCrossBorder: 30,
  knowledgeToBattle: 40,
  leadsTo: 'the wider world', sailLabel: '\u26F5 Sail on from England',
  worldScale: 8,
  subtitle: 'Age of Invasions',
  spawn: [0.2, 0.25], spawnYaw: -Math.PI / 2,
  playerTunic: 0x2f5a73,
  arriveText: 'Your fleet grounds on the English coast. Three kingdoms’ worth of history is buried here, and more than one army is coming.',
  crossText: 'England taught you what it could.',
  // era 1: the invasions
  landmarks: [
    {
      id: 'danelaw', name: 'The Danelaw Boundary', position: [-0.4, 3],
      hint: 'A weathered boundary stone stands on the old road in the north, beside Viking longhouses.',
      intro: ['This road was Watling Street, an old Roman highway. About 886, King Alfred of Wessex and the Danish leader Guthrum agreed a border along it.', 'North and east: Danish law. South and west: English law. They called the Danish half the Danelaw.'],
      quiz: {
        question: 'The Danelaw was the part of England ruled under Danish law. What does that name tell us about how the Vikings changed England?',
        options: ['Entire regions came to live under Viking customs and place-names, because the army settled rather than just raided', 'The Danes only held a single fort', 'It was a name invented in the 1800s with no real border', 'Vikings were banned from living in England'],
        correct: 'Entire regions came to live under Viking customs and place-names, because the army settled rather than just raided',
        explain: 'After the Great Heathen Army settled in the late 870s, whole districts of eastern and northern England took Danish customs and law. Thousands of English place-names ending in -by and -thorpe, such as Derby and Scunthorpe, are Old Norse.',
        reward: 25,
      },
      journal: { title: 'The Danelaw', text: 'About 886 Alfred and Guthrum divided England along Watling Street. The Danelaw left its mark on the map: English place-names ending in -by and -thorpe are Old Norse.' },
    },
    {
      id: 'domesday', name: 'The Domesday Clerk', npcName: 'A royal clerk', position: [-1, 1],
      hint: 'In the middle of the island a clerk with a great ledger sits outside a hall.',
      intro: ['In 1085 King William ordered a survey of every manor in England: who held it, how many ploughs, how many pigs.', 'The English called the result the Domesday Book, and they did not mean it kindly.'],
      quiz: {
        question: 'Why was William’s great survey nicknamed the “Domesday Book”?',
        options: ['Its judgments were final and could not be appealed, like the Last Judgment (Doomsday)', 'It was completed in a single day', 'It predicted the end of the world', 'It was kept in a building called Dome Hall'],
        correct: 'Its judgments were final and could not be appealed, like the Last Judgment (Doomsday)',
        explain: 'Within a century people were calling it Domesday: like the Last Judgment, there was no appeal against what it recorded. It was compiled in 1086 and is the earliest public record of land ownership in England.',
        reward: 25,
      },
      journal: { title: 'The Domesday Book', text: 'William’s survey of 1086 recorded every manor in England. It was nicknamed Domesday because, like the Last Judgment, its verdicts could not be challenged.' },
      revisit: 'Every pig counted, every acre named. The king wants to know what he owns.',
    },
    {
      id: 'bayeux', name: 'The Bayeux Embroidery', position: [0.3, -1.5],
      hint: 'In a long hall to the south-east, a great strip of cloth tells a story in stitches.',
      intro: ['Seventy metres of linen, stitched with wool, telling the story of 1066 from the Norman side.', 'Look closely at the borders. Little scenes of fables and farm life run above and below the war.'],
      quiz: {
        question: 'The Bayeux “Tapestry” is famous. What is surprising about the name?',
        options: ['It is not a woven tapestry at all, but an embroidery: wool thread stitched onto linen', 'It was made in Bayeux in 2001', 'It is made of paper', 'It was woven by William himself'],
        correct: 'It is not a woven tapestry at all, but an embroidery: wool thread stitched onto linen',
        explain: 'A true tapestry is woven on a loom. The Bayeux work is embroidered with wool yarn on linen cloth, and is about 70 metres long. It is generally thought to have been made in England, probably in Kent, soon after 1066.',
        reward: 25,
      },
      journal: { title: 'The Bayeux Tapestry', text: 'Not a tapestry but an embroidery: about 70 metres of wool thread on linen, probably made in England soon after the Norman Conquest.' },
    },
  ],
  eras: null, // filled below
  industrialLandmarks: [
    {
      id: 'ironbridge', name: 'The Iron Bridge', position: [-0.25, -0.4],
      hint: 'A great arch of iron spans the river gorge in the middle of the island.',
      quiz: {
        question: 'The Iron Bridge (1779) was the first big bridge made of cast iron. How were its iron pieces joined together?',
        options: ['With woodworking joints such as dovetails and mortise-and-tenons, because nobody had built in iron before', 'They were welded with electricity', 'They were held with rivets only, in the modern style', 'They were glued'],
        correct: 'With woodworking joints such as dovetails and mortise-and-tenons, because nobody had built in iron before',
        explain: 'The builders copied carpentry. The pieces of the Iron Bridge in Shropshire are joined with dovetail and mortise-and-tenon joints, borrowed from woodworking, because there was no tradition of building large structures in iron.',
        reward: 25,
      },
      journal: { title: 'The Iron Bridge', text: 'The 1779 Iron Bridge was built of cast iron, but joined with carpenters’ joints, because nobody yet knew how else to build with it.' },
    },
    {
      id: 'cromford', name: 'Cromford Mill', position: [-1.5, 2],
      hint: 'A tall mill with a waterwheel stands by the stream in the north-west.',
      intro: ['Richard Arkwright built this mill in 1771. His spinning machines were powered by a waterwheel.', 'Working by day and by night, it made cotton thread faster than any hand could.'],
      quiz: {
        question: 'Why were the first cotton mills such as Cromford built beside fast-flowing rivers?',
        options: ['The water drove a waterwheel that powered the spinning machines', 'The workers lived on boats', 'Cotton had to be kept wet at all times', 'The river was used to ship slaves'],
        correct: 'The water drove a waterwheel that powered the spinning machines',
        explain: 'Arkwright’s “water frame” was named for its power source. Mills went where the rivers were, until steam engines later let factories be built anywhere with coal.',
        reward: 25,
      },
      journal: { title: 'Cromford Mill', text: 'Arkwright’s 1771 mill used a waterwheel to drive spinning machines. Early mills were built beside rivers; steam later freed them to go anywhere.' },
      revisit: 'The wheel never stops, and nor do the shifts.',
    },
    {
      id: 'rocket', name: 'Stephenson’s Rocket', position: [1, 0.25],
      hint: 'At the railway station in the east a locomotive waits with an empty tender. The engineer may need help.',
      intro: ['You pour the coke into the tender and the Rocket hisses to life.', 'In 1829 this engine won the Rainhill Trials, a contest to find the best locomotive for the new Liverpool and Manchester Railway.'],
      quiz: {
        question: 'Rocket’s boiler was a breakthrough that let it raise steam far faster than older engines. What was special about it?',
        options: ['Many small tubes carried hot gases through the water, giving a huge heating surface', 'It burned oil instead of coke', 'It had no fire at all', 'It was powered by clockwork'],
        correct: 'Many small tubes carried hot gases through the water, giving a huge heating surface',
        explain: 'Rocket’s multi-tubular boiler, with 25 copper tubes, spread the heat through a huge surface of water, so it made steam much faster. When the Liverpool and Manchester Railway opened in 1830, the day was overshadowed when MP William Huskisson was struck by Rocket and died.',
        reward: 25,
      },
      journal: { title: 'Rocket and the railway', text: 'Stephenson’s Rocket won the 1829 Rainhill Trials with a boiler full of small tubes. The railway opened in 1830, and the day was marred when MP William Huskisson was killed by it.' },
      revisit: 'Steam up. The railway age has begun.',
    },
  ],
};
englandData.eras = { invasions: englandData.landmarks, industrial: englandData.industrialLandmarks };

// battle arenas reached from England
export const hastingsData = {
  id: 'hastings-1066', name: 'Hastings, 1066', tier: 'simple', climate: 0.4, latLon: [50.9, 0.5], borderOutline: [],
  outline: [[-14, -16], [14, -16], [14, 6], [-14, 6]], edgeTypes: ['water', 'water', 'water', 'water'],
  knowledgeToCrossBorder: 0, knowledgeToBattle: 0, worldScale: 8, subtitle: '14 October 1066', arriveText: 'Senlac Hill. Harold’s army holds the ridge.', spawn: [0, 0], spawnYaw: 0, playerTunic: 0x2f5a73, landmarks: [],
};
export const armadaData = {
  id: 'armada-1588', name: 'Calais, 1588', tier: 'simple', climate: 0.4, latLon: [51.0, 1.8], borderOutline: [],
  outline: [[-3, 4], [3, 4], [3, 6], [-3, 6]], edgeTypes: ['water', 'water', 'water', 'water'],
  knowledgeToCrossBorder: 0, knowledgeToBattle: 0, worldScale: 8, subtitle: 'Night of 7 August 1588', arriveText: 'Calais roads. The Armada is anchored ahead in the dark.', spawn: [0, 5], spawnYaw: Math.PI, playerTunic: 0x2f5a73, landmarks: [],
};
