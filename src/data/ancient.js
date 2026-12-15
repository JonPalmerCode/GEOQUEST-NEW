// Egypt, Rome, Sparta, Athens and Qin China. Positions are map units (x8 = metres).
const L = (id, name, position, hint, quiz, journal, extra = {}) => ({ id, name, position, hint, quiz: { reward: 25, ...quiz }, journal, ...extra });

export const egyptData = {
  id: 'egypt', name: 'Egypt', tier: 'rich', climate: 0.9, latLon: [27.0, 30.5], subtitle: 'Old Kingdom to New Kingdom',
  borderOutline: [[25,31.6],[29,30.9],[31,31.5],[32.3,31.3],[34.2,31.3],[34.9,29.5],[34.25,27.75],[33.6,28],[32.7,29.9],[33.1,28.1],[34,26.6],[35.5,24],[36.9,22],[25,22],[25,31.6]],
  outline: [[-3.6, 6], [3, 6.4], [4.2, 2], [4.4, -3], [3, -6.4], [-3, -6], [-4.6, -1.8], [-4.2, 3]],
  edgeTypes: ['water', 'water', 'water', 'water', 'water', 'mountain', 'mountain', 'mountain'],
  knowledgeToCrossBorder: 30, knowledgeToBattle: 40, worldScale: 8, spawn: [3.5, 0.25], spawnYaw: -Math.PI / 2, playerTunic: 0xd8d0b8,
  leadsTo: 'the Mediterranean', sailLabel: '⛵ Sail on across the Mediterranean',
  arriveText: 'Your ship ties up on the Nile bank. Pyramids rise in the west, and a temple gateway glitters in the north. Something is hidden here.',
  crossText: 'You leave the Nile and sail for the northern shores of the Mediterranean.',
  landmarks: [
    L('giza', 'The Great Pyramid', [-1.5, -1.19], 'The largest pyramid stands in the west. Walk to its south face.', {
      question: 'The Great Pyramid of Khufu (about 2560 BC) was the tallest human-made structure on Earth for nearly 4,000 years. Who built it?',
      options: ['Skilled Egyptian labourers who were housed, fed and paid in a workers’ town nearby', 'Hebrew slaves brought from Canaan', 'Greek engineers hired by the pharaoh', 'Prisoners of war from Nubia'], correct: 'Skilled Egyptian labourers who were housed, fed and paid in a workers’ town nearby',
      explain: 'Excavations near Giza found a town with bakeries and breweries, and workers’ tombs with their own names and gangs. They were organised labour crews, not slaves. The pyramid held its record until Lincoln Cathedral’s spire, around 1311 AD.' },
      { title: 'The Great Pyramid', text: 'Built for Khufu around 2560 BC by organised crews of Egyptian workers, fed and housed in a town beside the site. It was the world’s tallest structure for almost 4,000 years.' }),
    L('sphinx', 'The Great Sphinx', [0.44, -1.0], 'A great lion with a human face lies carved from the rock east of the pyramid.', {
      question: 'Legend says Napoleon’s soldiers shot the nose off the Sphinx in 1798. What does the evidence show?',
      options: ['It was already missing in drawings made decades before Napoleon arrived', 'The nose was blasted off by Napoleon’s cannon in 1798', 'It never had a nose', 'Its sculptors removed it before the Sphinx was finished'], correct: 'It was already missing in drawings made decades before Napoleon arrived',
      explain: 'Danish explorer Frederic Norden drew the Sphinx without its nose in 1737, sixty years before Napoleon. A 15th-century Egyptian historian, al-Maqrizi, blamed a Sufi named Sa’im al-Dahr, who was punished for vandalising it in 1378.' },
      { title: 'The Sphinx’s nose', text: 'Napoleon’s troops did not shoot off the Sphinx’s nose. It is missing in drawings from 1737, and a medieval Egyptian writer blames a vandal in 1378.' }),
    L('rosetta', 'The Scribe and the Decree Stone', [2.4, -1.125], 'In the village by the river a scribe guards a carved stone slab.', {
      question: 'The Rosetta Stone let Jean-François Champollion decipher hieroglyphs in 1822. Why did it help?',
      options: ['The same decree is written on it in three scripts, one of them ancient Greek, which scholars could already read', 'It contains a full dictionary of hieroglyphs', 'It was written in a language people still spoke', 'It is a map with labels in modern French'], correct: 'The same decree is written on it in three scripts, one of them ancient Greek, which scholars could already read',
      explain: 'The decree of 196 BC under Ptolemy V appears in hieroglyphs, Demotic and Greek. French soldiers found it at Rosetta (Rashid) in 1799. By comparing names and words, Champollion cracked the system, showing that hieroglyphs mix sound signs with meaning signs.' },
      { title: 'The Rosetta Stone', text: 'One decree in three scripts: hieroglyphs, Demotic and Greek. It was found in 1799, and Champollion used it to decipher hieroglyphs in 1822.' }, { npcName: 'A royal scribe', intro: ['This stone records a decree of the priests for the king, Ptolemy.', 'Every word is written three times: for the gods, for the people, and for the Greek rulers.'], revisit: 'Three scripts, one message. It will outlast all of us.' }),
    L('hatshepsut', 'Hatshepsut’s Obelisk', [2.81, 2.06], 'Two stone needles stand before the temple gateway in the north.', {
      question: 'Hatshepsut ruled Egypt as a pharaoh around 1479 to 1458 BC. How is she often shown in her statues?',
      options: ['With the king’s false beard and kilt, as pharaohs were traditionally shown', 'Always as a goddess with a lion’s head', 'Dressed as a warrior with a spear', 'She was never shown in statues'], correct: 'With the king’s false beard and kilt, as pharaohs were traditionally shown',
      explain: 'Hatshepsut took the full pharaoh’s titles and her statues show her with the royal kilt and false beard, though some texts still call her “she”. After her death, many of her images were chiselled away, probably under her successor Thutmose III.' },
      { title: 'Hatshepsut', text: 'A woman who ruled as pharaoh around 1479 to 1458 BC. She is shown with the royal beard and kilt, and later many of her monuments were defaced.' }),
    L('khepri', 'The Scarab of Khepri', [2.94, 2.75], 'A small altar in the temple courtyard has an empty scarab-shaped niche.', {
      question: 'Why was the scarab beetle a sacred symbol in ancient Egypt?',
      options: ['Its rolling of dung balls matched the god Khepri rolling the sun across the sky, a symbol of rebirth', 'Scarabs guarded the Nile against floods', 'They were thought to be sent by Pharaoh’s enemies', 'They were the only insect allowed in tombs'], correct: 'Its rolling of dung balls matched the god Khepri rolling the sun across the sky, a symbol of rebirth',
      explain: 'Egyptians saw the dung beetle rolling its ball and the beetles emerging from it as a picture of the sun rising each morning, and of new life. Khepri, “he who comes into being”, was the god of the rising sun. Scarab amulets were worn in life and placed with the dead.' },
      { title: 'The scarab', text: 'The scarab beetle stood for Khepri, the rising sun and rebirth. You found the lost scarab and set it back in its niche.' }),
  ],
};

export const romeData = {
  id: 'rome', name: 'Rome', tier: 'simple', climate: 0.6, latLon: [41.9, 12.5], subtitle: 'Rome at its height · c. 110 AD',
  borderOutline: [[7.5,43.8],[8.7,44.4],[10.2,43.9],[10.5,42.9],[11.1,42.4],[12.3,41.6],[13,41.2],[14,40.8],[15,40.1],[15.7,39.9],[16.1,38.8],[15.7,38],[16.5,38.4],[17.1,39],[16.5,39.7],[17.2,40.3],[18.5,40.1],[17.9,40.7],[16.9,41.2],[16,41.9],[14,42.5],[13.6,43.6],[12.4,44.2],[12.3,45.3],[13.7,45.6],[13.8,46.5],[12.4,46.7],[10.5,46.9],[9,46],[7,45.9],[7.5,43.8]],
  outline: [[-3, 5.5], [2.5, 5], [4, 1.5], [3, -3.5], [0, -6], [-3.5, -5], [-4.5, -1], [-4, 3]],
  edgeTypes: Array(8).fill('water'), knowledgeToCrossBorder: 30, knowledgeToBattle: 30, worldScale: 8, spawn: [-3.6, 0.4], playerTunic: 0xa8332a,
  leadsTo: 'the Classical World', sailLabel: '⚓ Sail on across the Mediterranean',
  arriveText: 'You step ashore in the Roman heartland. An arena rises in the south, aqueduct arches march across the north, and a forum bustles in the east.',
  crossText: 'You leave Italy and sail on toward the Aegean.',
  landmarks: [
    L('colosseum', 'The Colosseum', [-1.5, -0.44], 'A huge ring of arches stands in the south.', {
      question: 'Under the Colosseum’s wooden arena floor lay a maze of tunnels, cages and lifts. What was it called?',
      options: ['The hypogeum', 'The catacomb', 'The necropolis', 'The cistern'], correct: 'The hypogeum',
      explain: 'The hypogeum (“underground”) was added shortly after the Colosseum opened in 80 AD. Animals, scenery and gladiators were raised through trapdoors by lifts and pulleys. The building could seat roughly 50,000 spectators.' },
      { title: 'The Colosseum', text: 'Opened in AD 80, it held about 50,000. Beneath the arena was the hypogeum, a maze of tunnels and lifts that raised animals and scenery through trapdoors.' }),
    L('forum', 'The Forum and the Arch', [1.0, -0.2], 'In the east a triumphal arch stands before a temple.', {
      question: 'Roman arches and standards carried the letters SPQR. What do they stand for?',
      options: ['Senatus Populusque Romanus: the Senate and People of Rome', 'Septem Portae Quae Romam: the seven gates of Rome', 'Soldiers, Priests, Queens and Rulers', 'Salus Pax Quies Requies: health, peace, quiet, rest'], correct: 'Senatus Populusque Romanus: the Senate and People of Rome',
      explain: 'SPQR stood for the Senate and the Roman People. It appeared on coins, legion standards, monuments and public buildings, and it is still on Rome’s manhole covers today. Even under emperors, Romans kept the language of the old Republic.' },
      { title: 'SPQR', text: 'The Senate and People of Rome. The letters appeared on standards and monuments, and are still on Rome’s drain covers today.' }, { npcName: 'A Roman magistrate', intro: ['Look up at the arch. There is the inscription, in lettering a man could read from the far end of the street.', 'It says who put it up, and in whose name.'], revisit: 'Rome rules the world, and its letters say so.' }),
    L('aqueduct', 'The Aqueduct', [-1.25, 2.8], 'A long arcade of arches crosses the north of the map.', {
      question: 'Roman aqueducts carried water for many kilometres without pumps. How?',
      options: ['By gravity, with a gentle, constant downhill slope along the channel', 'By slaves turning huge pumping wheels', 'By steam engines hidden in the arches', 'By carrying it in barrels on carts'], correct: 'By gravity, with a gentle, constant downhill slope along the channel',
      explain: 'Roman engineers surveyed a very gentle slope, sometimes only a few centimetres drop every hundred metres, and kept it constant across valleys on arcades like this one. Most of the length of a typical aqueduct ran underground. Rome’s eleven aqueducts supplied fountains, baths and homes.' },
      { title: 'Roman aqueducts', text: 'Water flowed downhill by gravity along a steady slope, crossing valleys on arches. Most of an aqueduct ran underground.' }),
  ],
};

export const spartaData = {
  id: 'sparta', name: 'Sparta', tier: 'simple', climate: 0.55, latLon: [37.0, 22.4], subtitle: 'Laconia · c. 480 BC',
  borderOutline: [[21.3,38.2],[22.4,38.3],[23,37.95],[23.2,37.5],[23.1,36.9],[22.8,36.5],[22.4,36.45],[22,36.7],[21.7,36.8],[21.6,37.4],[21.1,37.8],[21.3,38.2]],
  outline: [[-2.5, 5], [2.5, 5.5], [3.5, 1], [2.8, -3], [0, -5.5], [-3, -5], [-4.2, -1], [-3.5, 3]],
  edgeTypes: ['water', 'water', 'water', 'water', 'water', 'mountain', 'mountain', 'mountain'], knowledgeToCrossBorder: 30, knowledgeToBattle: 30, worldScale: 8, spawn: [3.0, 0.3], spawnYaw: -Math.PI / 2, playerTunic: 0x9a2f2a,
  leadsTo: 'Greece', sailLabel: '⚓ Sail on',
  arriveText: 'Laconia: dry hills, olive trees and the snowy peaks of Mount Taygetus. Sparta has no walls. Its men are its walls.',
  crossText: 'You leave Laconia behind.',
  landmarks: [
    L('helots', 'The Helot Fields', [1.5, -1.5], 'Workers tend ploughed fields in the east.', {
      question: 'Spartan citizens trained full-time as soldiers. Who did the farming?',
      options: ['Helots, a conquered population bound to the land and forced to farm for Spartans', 'Spartan women', 'Hired foreign labourers paid in silver', 'Spartan boys, as part of their training'], correct: 'Helots, a conquered population bound to the land and forced to farm for Spartans',
      explain: 'The helots were mostly descended from the peoples of Laconia and Messenia conquered by Sparta. They worked the land and handed over a share of the harvest. Sparta’s fear of helot revolt shaped its whole society, and each year the ephors formally declared war on the helots.' },
      { title: 'The helots', text: 'Spartan citizens were soldiers. Helots, a conquered people bound to the land, did the farming, and Sparta’s fear of their revolt shaped its society.' }, { npcName: 'A helot farmer', intro: ['We work this land, but it is not ours. A Spartan comes to take his share after every harvest.', 'There are many of us and few of them. They do not forget it.'], revisit: 'Back to the plough.' }),
    L('kings', 'The Two Kings', [-1.0, 0.7], 'A stone hall in the west marks where Sparta’s rulers meet.', {
      question: 'What was unusual about Sparta’s kings?',
      options: ['It had two kings at once, from two royal families', 'Its kings were chosen by lottery each year', 'Its king was a woman', 'It had no kings at all'], correct: 'It had two kings at once, from two royal families',
      explain: 'Sparta had two hereditary kings at the same time, one from the Agiad line and one from the Eurypontid line, a check on any single ruler. They led the army (Leonidas was an Agiad king), and were watched by five elected ephors and a council of elders called the Gerousia.' },
      { title: 'The two kings', text: 'Sparta had two kings at once from two royal families. Five yearly ephors and a council of elders kept a check on them.' }, { npcName: 'An ephor', intro: ['Two kings, never one. It keeps either from growing too fond of his own voice.', 'We five ephors watch them both, and the elders weigh their words.'], revisit: 'Power is shared in Sparta. That is how it endures.' }),
    L('gorgo', 'The Spartan Women', [-0.5, -1.75], 'A weathered woman stands under the olives in the south.', {
      question: 'Spartan women were unusual among Greek women. Why?',
      options: ['They could own and inherit property and received physical training', 'They served in the army alongside the men', 'They were not allowed to leave their homes at all', 'They ruled the council of elders'], correct: 'They could own and inherit property and received physical training',
      explain: 'Spartan girls exercised, and women could own and inherit land. By Aristotle’s time they held a large share of Spartan property. When asked why only Spartan women could rule their men, Gorgo, Leonidas’s wife, is said to have replied: “Because we are the only ones who give birth to men.”' },
      { title: 'Spartan women', text: 'Spartan women exercised, owned and inherited property, and were respected as mothers of soldiers. Gorgo, Leonidas’s wife, is famed for her sharp replies.' }, { npcName: 'Gorgo, wife of Leonidas', intro: ['In other cities, a woman stays indoors and a man speaks for her. Not here.', 'Ask what you will. I am queen of Sparta, and I answer for myself.'], revisit: 'Come home with your shield, or on it.' }),
  ],
};

export const athensData = {
  id: 'athens', name: 'Athens', tier: 'simple', climate: 0.55, latLon: [38.0, 23.7], subtitle: 'The Age of Pericles · c. 440 BC',
  borderOutline: [[23.35,38.15],[23.9,38.3],[24.05,37.9],[23.95,37.65],[23.6,37.7],[23.45,37.9],[23.35,38.0],[23.35,38.15]],
  outline: [[-2.5, 4.5], [2, 5], [3.5, 2], [3, -2.5], [0, -5], [-3, -4], [-3.8, 0]],
  edgeTypes: Array(7).fill('water'), knowledgeToCrossBorder: 30, knowledgeToBattle: 30, worldScale: 8, spawn: [-3.2, 0.1], playerTunic: 0x2f5a8a,
  leadsTo: 'the Classical World', sailLabel: '⚓ Sail on',
  arriveText: 'You land at Athens, the city of the Parthenon, open debate and the first democracy. Marble gleams in the sun.',
  crossText: 'You leave Attica.',
  landmarks: [
    L('parthenon', 'The Parthenon', [1.25, -0.525], 'A great marble temple stands in the east.', {
      question: 'The Parthenon’s builders used subtle curves and leaned the columns slightly inward. Why?',
      options: ['To correct optical illusions, so the temple looks perfectly straight and strong', 'To make it withstand earthquakes better', 'To catch rainwater', 'Because the marble was damaged'], correct: 'To correct optical illusions, so the temple looks perfectly straight and strong',
      explain: 'The Parthenon was built between 447 and 432 BC under Pericles. Its steps curve gently upward in the middle and its columns swell and lean inward slightly, so that perfectly straight lines would not look sagging or thin from below. It was dedicated to Athena, the patron goddess of Athens.' },
      { title: 'The Parthenon', text: 'Built 447 to 432 BC for Athena. Its steps and columns are subtly curved and tilted to correct optical illusions, so it looks perfectly straight.' }),
    L('agora', 'The Agora and the Ostrakon', [-1.75, 1.1], 'A colonnaded market square lies in the north-west.', {
      question: 'In Athens’s Agora, citizens could vote to exile someone for ten years by scratching a name on a broken piece of pottery. What was this called?',
      options: ['Ostracism, after the ostrakon (pottery shard)', 'Pottery court', 'The oath of silence', 'The clay vote'], correct: 'Ostracism, after the ostrakon (pottery shard)',
      explain: 'Each year Athenians could vote on whether to ostracise someone. If at least 6,000 votes were cast, the person with the most votes had ten days to leave Athens for ten years. Our word “ostracise” comes from the ostrakon, the shard used as a ballot. Themistocles, the victor of Salamis, was ostracised around 472 BC.' },
      { title: 'Ostracism', text: 'Athenians could exile a citizen for ten years by scratching a name on an ostrakon, a pottery shard. Our word ostracise comes from it.' }, { npcName: 'An Athenian citizen', intro: ['Here, every year, we may vote on whether the city has grown tired of someone.', 'Pick up a shard, scratch a name. No trial, no speeches. Ten years away.'], revisit: 'The shards are piled by the thousand in the corner. Some are very rude.' }),
    L('pnyx', 'The Assembly on the Pnyx', [-0.75, -1.3], 'A rock-cut speaker’s platform faces rows of stone seats in the south-west.', {
      question: 'Athens invented democracy, but who could vote in its Assembly?',
      options: ['Adult male citizens only, excluding women, enslaved people and foreigners', 'Every adult living in Athens', 'Only the wealthiest landowners', 'Only men who had fought in a war'], correct: 'Adult male citizens only, excluding women, enslaved people and foreigners',
      explain: 'Athenian democracy was direct: citizens voted on laws and war themselves rather than electing representatives. But citizenship was limited to adult men born to Athenian parents. Women, resident foreigners and enslaved people, who made up the majority of the population, had no vote.' },
      { title: 'Athenian democracy', text: 'Citizens voted directly in the Assembly. But citizenship was limited to adult men born to Athenian parents: women, foreigners and slaves could not vote.' }, { npcName: 'A speaker at the bema', intro: ['Any citizen may stand here and speak, and the Assembly will decide by a show of hands.', 'It is not perfect, and many who live here have no voice. But it is new, and it is ours.'], revisit: 'Speak up or be ruled by those who do.' }),
  ],
};

export const chinaData = {
  id: 'china', name: 'China', tier: 'simple', climate: 0.5, latLon: [34.4, 109.2], subtitle: 'The Qin Dynasty · c. 210 BC',
  borderOutline: [[73.5,39.5],[80,42],[82,45],[87,49],[90,47.5],[97,42.7],[105,41.6],[111,43.7],[116,46],[119.5,50.3],[123,53.5],[127,50],[131,47.7],[135,48.4],[133,45],[131,42.8],[128,42],[124.4,40],[121.5,39],[120.5,37],[122.5,37.3],[119,35],[121.9,31.5],[122,29.5],[120,26],[117,23.6],[113.5,22.2],[110.5,21],[108.5,21.7],[106.7,22.4],[105.5,23.3],[102,22.4],[99,22],[98.2,24.2],[98.7,27.5],[97.3,28.3],[92,27.8],[88.8,28],[85,28.4],[81,30],[79,32.5],[78.7,34.5],[74.5,37],[73.5,39.5]],
  outline: [[-3.5, 5], [3.5, 5], [4, 1], [3, -3.5], [0, -5.5], [-3.5, -4.5], [-4, 0]],
  edgeTypes: ['mountain', 'water', 'water', 'water', 'water', 'water', 'water'], knowledgeToCrossBorder: 30, knowledgeToBattle: 30, worldScale: 8, spawn: [-3.4, -1.0], playerTunic: 0x2a2a30,
  leadsTo: 'the world', sailLabel: '⚓ Sail on',
  arriveText: 'The Qin empire, about 210 BC. A wall rises in the north, bronze bells ring in the palace, and thousands of clay soldiers stand in their pits.',
  crossText: 'You leave the Middle Kingdom behind.',
  landmarks: [
    L('terracotta', 'The Terracotta Army', [1.25, -1.2], 'In the east, rows of clay soldiers stand in a long pit.', {
      question: 'The Terracotta Army guards the tomb of Qin Shi Huang. How was it discovered in 1974?',
      options: ['Farmers digging a well near Xi’an hit fragments of clay figures', 'Archaeologists followed an ancient map', 'A flood washed the figures out of a riverbank', 'Workers building a railway uncovered it'], correct: 'Farmers digging a well near Xi’an hit fragments of clay figures',
      explain: 'In March 1974 farmers digging a well in Shaanxi province broke into the first pit. Thousands of life-size soldiers, each with different faces, were found, along with horses, chariots and real bronze weapons. They were once brightly painted.' },
      { title: 'The Terracotta Army', text: 'Thousands of life-size clay soldiers, each unique, guard the tomb of the first emperor. Farmers digging a well found them in 1974.' }),
    L('standard', 'The Standardising Official', [-1.0, -0.44], 'An official stands at a ceremonial gate with weights and measures.', {
      question: 'After unifying China in 221 BC, Qin standardised writing, coins, weights and measures, and even the width of cart axles. Why axles?',
      options: ['So wheels of every cart fitted the same ruts on roads across the empire', 'To make carts easier for soldiers to climb', 'So carts could be taxed by width', 'To keep Qin carts out of other states'], correct: 'So wheels of every cart fitted the same ruts on roads across the empire',
      explain: 'Qin’s First Emperor unified a land of rival states with different scripts, coins and measures. Setting one axle width let carts run along the same wheel ruts on the new road network. A single written script also helped officials rule people who spoke very different dialects.' },
      { title: 'Qin standardisation', text: 'Qin unified China’s scripts, coins, weights, measures and cart axles, so carts fitted the same ruts and officials could rule one empire.' }, { npcName: 'A Qin official', intro: ['Under the old kings every state had its own coin, its own weights, even its own way of writing.', 'Now there is one law and one script. Check the measure: it is the same from the sea to the western hills.'], revisit: 'One empire, one measure.' }),
    L('greatwall', 'The Qin Wall', [0.0, 3.9], 'A long earthen wall with watchtowers runs along the northern border.', {
      question: 'What was the Qin-era wall in the north mostly made of?',
      options: ['Rammed earth, packed in layers between wooden frames', 'Fired brick faced with granite', 'Marble blocks from the south', 'Wooden stockade planks only'], correct: 'Rammed earth, packed in layers between wooden frames',
      explain: 'Qin linked and extended earlier walls built by northern states, mostly in rammed earth. The famous brick-and-stone Great Wall seen in photographs was built much later, mainly under the Ming dynasty (1368 to 1644 AD).' },
      { title: 'The Qin wall', text: 'Qin joined earlier walls into a long defence against northern raiders, built mostly of rammed earth. The brick Great Wall of the photographs is from the Ming dynasty, 1,500 years later.' }),
  ],
};
