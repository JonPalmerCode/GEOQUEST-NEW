import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildTrees, buildGrassAndRocks, buildPath, buildLonghouse, buildRuneStone, buildBeachedLongship, buildGulls, buildClouds, buildSheep, buildMound } from '../engine/props.js';
import { buildBushes, buildFlowers, buildReeds, buildFence, buildHaystack, buildWell, buildCampfire, buildLeanTo, buildCairn, buildOak, buildBanner, buildMarketStalls } from '../engine/props2.js';
import { buildBeacon, buildChimney, buildFactory, buildCottage, buildWaterStrip, buildIronBridge, buildRailway, buildLocomotive, buildWaterMill, buildEmbroidery, buildAbbeyRuin, buildStandard, buildCoalTip } from '../engine/props3.js';
import { person, addSecret } from '../engine/kit.js';
import { loadCountryProgress } from '../core/save.js';

export const ownUi = true;

// England, two eras on one island. 'invasions' (Danelaw, Domesday, Bayeux, Hastings, the Armada) then 'industrial'
// once both battles are won and the chronicler turns the page. Positions are metres; the map is about 38 x 92 m.
export function buildCountry({ container, ui, data: base, onReturnToGlobe, onReenter, launchArena }) {
  const era = loadCountryProgress(base.id, base).flags?.industrial ? 'industrial' : 'invasions';
  const ind = era === 'industrial';
  const data = { ...base, landmarks: base.eras[era], subtitle: ind ? 'The Industrial Revolution' : 'Age of Invasions', arriveText: ind ? 'England, 1780s onward. The island has changed: chimneys, canals and iron.' : base.arriveText };
  const ex = createExplorer({ container, ui, data, onReturnToGlobe });
  const rng = mulberry(ind ? 1779 : 1066), { scene, hud, progress, THREE: T } = ex;
  const done = (id) => progress.landmarksAnswered.has(id);
  const lm = (id) => data.landmarks.find((l) => l.id === id);
  const at = (id) => ex.toWorld(lm(id).position);

  if (ind) buildSky(scene, { top: 0x8a867c, horizon: 0xb4ac9a, fog: 0.0125 }); else buildSky(scene, { top: 0x7aa0c4, horizon: 0xcdd9d8, fog: 0.0085 });
  scene.children.find((c) => c.isHemisphereLight).color.set(ind ? 0xc9c2b0 : 0xbad0e4);
  buildLand(ex, { rng, grass: ind ? '#586b3e' : '#547c43' });
  const spawn = ex.toWorld(data.spawn);

  const place = []; // everything placed gets checked against the outline
  const P = (name, x, z) => { place.push([name, x, z]); return [x, z]; };

  if (!ind) {
    // =========================== ERA 1: INVASIONS ===========================
    const dane = at('danelaw'), clerk = at('domesday'), bay = at('bayeux');
    const ship = P('ship', 10.2, 2.4), captainAt = P('captain', -2, -26), hut = P('hut', -14.5, -24.5), watch = P('watchman', -12.5, -21.5), pot = P('pot', -12.4, -23);
    const beacons = [P('b1', -20, -18), P('b2', -19, 0), P('b3', -15, 20)], admiral = P('admiral', -18, -34), chron = P('chronicler', 3.4, -3), oak = P('oak', -12, 12.5), jewel = P('jewel', -11, 11.6);
    const trailA = [spawn, [-3, 5], [-7, 7], [-4, 14], [dane[0] + 0.5, dane[1] - 2]], trailB = [[-3, 5], [2, -4], [bay[0], bay[1] + 3], [0, -18], [captainAt[0], captainAt[1] + 2]], trailC = [[captainAt[0], captainAt[1]], [-9, -24], [-12, -23]], watling = [[-21, 21], [-12, 22.5], [dane[0], dane[1] - 0.5], [6, 27], [12, 28.5]];
    const pathPts = [...buildPath(ex, trailA), ...buildPath(ex, trailB, 1.8), ...buildPath(ex, trailC, 1.6), ...buildPath(ex, watling, 2.6)];
    const avoid = [[dane, 9], [clerk, 8], [bay, 10], [captainAt, 7], [ship, 6], [hut, 5], [oak, 5], [admiral, 6], ...beacons.map((b) => [b, 3]), [[-9, -14], 6], [[-9, -33], 6], [chron, 3]].map(([p, r]) => ({ x: p[0], z: p[1], r }));
    const sc = makeScatter(ex, rng, avoid, pathPts);
    buildTrees(ex, rng, sc, { deciduous: 120, pines: 12 }); buildGrassAndRocks(ex, rng, sc, { tufts: 1300, rocks: 40 }); buildBushes(ex, rng, sc, 80); buildFlowers(ex, rng, sc, 380); buildReeds(ex, rng, 90);

    buildBeachedLongship(ex, ship[0], ship[1], 0);
    // the Danelaw: Watling Street, a boundary stone and Danish longhouses beyond it
    buildRuneStone(ex, dane[0], dane[1], { h: 1.9, w: 0.9, rot: 0.3, paint: false }); buildLonghouse(ex, -10, 27, 0.2, { len: 10 }); buildLonghouse(ex, 4.5, 32, -0.3, { len: 9, roof: 0x8a7a44 }); buildFence(ex, [[-18, 25], [-12, 26], [-6, 26]]); buildHaystack(ex, 8, 25, 1);
    // Domesday: a hall, a table and the clerk
    buildCottage(ex, clerk[0] - 4.5, clerk[1] + 2.5, 0.6, { roof: 0x8a7a44 }); buildMarketStalls(ex, clerk[0] + 3, clerk[1] - 3, 0.2, 2); buildWell(ex, clerk[0] + 1, clerk[1] + 6);
    // the Bayeux embroidery hall and the Norman camp
    buildEmbroidery(ex, bay[0], bay[1], 0); buildBanner(ex, bay[0] - 6.5, bay[1] + 1, 0xa82a2a); buildBanner(ex, bay[0] + 6.5, bay[1] + 1, 0xd9b44a);
    // Senlac hill, Battle Abbey ruin and the Saxon line
    buildMound(ex, -9, -33, 5, 2.4); buildAbbeyRuin(ex, -9, -14, 0.3); buildStandard(ex, captainAt[0] - 2.4, captainAt[1] - 1, 0x2f5a9a); buildStandard(ex, captainAt[0] + 2.2, captainAt[1] - 1, 0xd9b44a);
    // the beacon watch and the Hoe
    buildLeanTo(ex, hut[0], hut[1], 0.3); buildCampfire(ex, -12, -26);
    const bs = beacons.map((b) => buildBeacon(ex, b[0], b[1]));
    buildOak(ex, oak[0], oak[1]);
    { const g = new T.Group(); [[0, 0], [1.2, 0.8], [-1.1, 0.5], [0.3, -1.3]].forEach(([a, b], i) => { const m = new T.Mesh(new T.SphereGeometry(0.17, 8, 6), new T.MeshStandardMaterial({ color: i ? 0x222222 : 0xeeeeee })); m.position.set(admiral[0] + 2.5 + a, 0.17, admiral[1] + 1 + b); g.add(m); }); scene.add(g); }
    buildSheep(ex, rng, sc, 8, [6, 14]); buildGulls(ex, rng); buildClouds(ex, rng);

    // ---- characters ----
    person(ex, { tunic: 0x4a4a52, trousers: 0x2b2b32, hair: 0x3a2a1a, helmet: false, shield: false, staff: true }, clerk);
    person(ex, { tunic: 0x2f5a73, helmet: true, shield: true, shieldColor: 0xd8c27a }, captainAt);
    person(ex, { tunic: 0x6a5a3a, trousers: 0x3b3128, hair: 0x7a5a30, helmet: false, shield: false }, watch);
    person(ex, { tunic: 0x7a2a2a, trousers: 0x2b2b32, hair: 0x2a2a2a, helmet: false, shield: false, staff: true }, admiral);
    person(ex, { tunic: 0x5a4a38, trousers: 0x3b3128, hair: 0xd0d0d0, helmet: false, shield: false, staff: true }, chron);

    // ---- knowledge points ----
    ex.registerLandmark(lm('danelaw'), { x: dane[0], z: dane[1], reach: 3.6, glintY: 3.2, label: 'Read the boundary stone' });
    ex.registerLandmark(lm('domesday'), { x: clerk[0], z: clerk[1], reach: 3.4, glintY: 2.8, label: 'Speak with the royal clerk' });
    ex.registerLandmark(lm('bayeux'), { x: bay[0], z: bay[1] + 1.8, reach: 5.2, glintY: 3.4, label: 'Study the embroidery' });
    addSecret(ex, { flag: 'jewel', pos: jewel, label: 'Reach into the hollow oak', title: 'The Alfred Jewel', lines: ['Deep in the hollow of the oak lies a small gold-and-enamel jewel, crystal over a tiny enamelled figure.', 'The real Alfred Jewel, found in Somerset in 1693, is inscribed in Old English: “AELFRED MEC HEHT GEWYRCAN”, meaning “Alfred ordered me to be made”.'], text: 'A gold jewel inscribed “Alfred ordered me to be made”. The real one was found in 1693 near Athelney in Somerset, where Alfred sheltered in 878 before defeating Guthrum at Edington.', reward: 5 });

    // ---- the chronicler turns the page once both battles are won ----
    const both = () => !!ex.flag('hastingsDone') && !!ex.flag('armadaDone');
    ex.addInteractable({ x: chron[0], z: chron[1], reach: 3.6, label: 'Speak with the chronicler', get done() { return !!ex.flag('industrial'); },
      onInteract() {
        if (!both()) { hud.openDialog({ speaker: 'The chronicler', lines: ['I write down what England survives. The Danes, the Normans, and soon, I hear, the Spanish.', ex.flag('hastingsDone') || ex.flag('armadaDone') ? 'One great trial is behind us. Another waits, and I will not turn the page until both are written.' : 'Find those who will fight in England’s defence: the captain on Senlac hill in the south, and the admiral on the Hoe in the south-west.'] }); return; }
        hud.openDialog({ speaker: 'The chronicler', lines: ['William’s conquest. Elizabeth’s victory. England has been invaded, and has outlasted every attempt.', 'The ink dries. Two centuries pass. Down in the valleys, men are learning to make iron sing and water work.', 'Turn the page, traveller.'], onDone: () => { ex.setFlag('industrial'); ex.save(); onReenter?.(); } });
      } });
    ex.addPoi({ x: chron[0], z: chron[1], done: () => !!ex.flag('industrial'), shown: () => both() });

    // ---- Hastings: the captain on Senlac hill ----
    const hastingsQuiz = () => { /* arena handles its own quiz */ };
    ex.addInteractable({ x: captainAt[0], z: captainAt[1], reach: 3.6, label: 'Speak with the thegn on Senlac hill', get done() { return !!ex.flag('hastingsDone'); },
      onInteract() {
        if (ex.flag('hastingsDone')) { hud.openDialog({ speaker: 'The thegn', lines: ['Harold fell on this hill and England was never the same. Remember it.'] }); return; }
        if (!progress.canTriggerBattle()) { hud.openDialog({ speaker: 'The thegn', lines: ['The king’s fyrd is gathering. I will not take a stranger into the shield wall.', `Learn more of England first. (Knowledge needed: ${data.knowledgeToBattle}. You have ${progress.knowledge}.)`] }); return; }
        hud.openDialog({ speaker: 'The thegn', lines: ['King Harold has marched his army south at speed, fresh from beating the Norwegians at Stamford Bridge.', 'Duke William’s Normans are on the beach below us. Take your place in the wall.'], onDone: () => { ex.save(); launchArena?.('hastings'); } });
      } });
    ex.addPoi({ x: captainAt[0], z: captainAt[1], done: () => !!ex.flag('hastingsDone'), shown: () => progress.canTriggerBattle() || !!ex.flag('hastingsDone') });

    // ---- the Armada: fire-pot, three beacons, then the admiral ----
    ex.addInteractable({ x: watch[0], z: watch[1], reach: 3.4, label: 'Speak with the beacon watchman', get done() { return !!ex.flag('firepot') && bs.every((b) => b.isLit()); },
      onInteract() {
        if (bs.every((b) => b.isLit())) { hud.openDialog({ speaker: 'The watchman', lines: ['The whole coast is ablaze. The Spaniards will know we are ready.'] }); return; }
        if (ex.flag('firepot')) { hud.openDialog({ speaker: 'The watchman', lines: ['Take the fire-pot to the three beacons along the coast. Light them all, so the news runs from hill to hill.'] }); return; }
        hud.openDialog({ speaker: 'The watchman', lines: ['Sails off the Lizard! A great fleet, crescent-shaped, from Spain. It is July, 1588.', 'The beacons along the south coast must be lit so the whole country knows. Take this fire-pot and light all three.'], onDone: () => { ex.setFlag('firepot'); hud.setItem('a lit fire-pot'); ex.note('The Armada is sighted', 'A Spanish fleet is off the Lizard. Take the watchman’s fire-pot and light the three beacons along the south coast.'); ex.audio.ping(); ex.refresh(); } });
      } });
    ex.addPoi({ x: watch[0], z: watch[1], done: () => bs.every((b) => b.isLit()), shown: () => true });
    bs.forEach((b, i) => {
      if (ex.flag('beacon' + i)) b.light();
      ex.addInteractable({ x: beacons[i][0], z: beacons[i][1], reach: 3.6, label: 'Light the beacon', get done() { return b.isLit(); },
        onInteract() {
          if (b.isLit()) { hud.openDialog({ speaker: 'The beacon', lines: ['It burns bright. Along the coast, others answer.'] }); return; }
          if (!ex.flag('firepot')) { hud.openDialog({ speaker: 'The beacon', lines: ['A great stack of dry faggots and pitch, cold and unlit. You need a flame. The watchman by the hut in the south-west has one.'] }); return; }
          b.light(); ex.setFlag('beacon' + i); ex.audio.ping(); hud.toast(`Beacon lit: ${bs.filter((x) => x.isLit()).length} of 3`, 3200);
          if (bs.every((x) => x.isLit())) { hud.setItem(null); ex.note('The beacons burn', 'All three beacons are lit. The warning runs from the Cornish coast towards London in hours. Find the admiral on the Hoe.'); ex.refresh(); }
        } });
      ex.addPoi({ x: beacons[i][0], z: beacons[i][1], done: () => b.isLit(), shown: () => !!ex.flag('firepot') });
    });
    if (ex.flag('firepot') && !bs.every((b) => b.isLit())) hud.setItem('a lit fire-pot');
    ex.addInteractable({ x: admiral[0], z: admiral[1], reach: 3.6, label: 'Speak with the admiral', get done() { return !!ex.flag('armadaDone'); },
      onInteract() {
        if (ex.flag('armadaDone')) { hud.openDialog({ speaker: 'Lord Howard', lines: ['The Spaniards fled north round Scotland and Ireland. Storms did more than we did, and God may have the credit.'] }); return; }
        if (!bs.every((b) => b.isLit())) { hud.openDialog({ speaker: 'Lord Howard', lines: ['Spain’s fleet is in the Channel. The country must be warned first: light the beacons, if you have the fire.', 'The watchman by the hut will give you a fire-pot.'] }); return; }
        if (!progress.canTriggerBattle()) { hud.openDialog({ speaker: 'Lord Howard', lines: ['I need those who know England’s waters. Learn the island, and then come back.', `(Knowledge needed: ${data.knowledgeToBattle}. You have ${progress.knowledge}.)`] }); return; }
        hud.openDialog({ speaker: 'Lord Howard', lines: ['The Armada lies at anchor off Calais, packed tight, and we cannot break them with guns alone.', 'We will send fire ships among them tonight. You will sail with the fleet.'], onDone: () => { ex.save(); launchArena?.('armada'); } });
      } });
    ex.addPoi({ x: admiral[0], z: admiral[1], done: () => !!ex.flag('armadaDone'), shown: () => bs.every((b) => b.isLit()) });

    ex.hintProviders.push(() => {
      if (both() && !ex.flag('industrial')) return 'Both trials are won. Speak with the chronicler near the landing beach to turn the page.';
      if (ex.flag('firepot') && !bs.every((b) => b.isLit())) return 'Light the three beacons along the west coast with the fire-pot.';
      if (bs.every((b) => b.isLit()) && !ex.flag('armadaDone') && progress.canTriggerBattle()) return 'Speak with the admiral on the Hoe, in the far south-west.';
      if (progress.canTriggerBattle() && !ex.flag('hastingsDone')) return 'The thegn on Senlac hill, in the south, is ready to take you into the shield wall.';
      if (!ex.flag('firepot') && progress.canTriggerBattle()) return 'A beacon watchman by a hut in the south-west has news from the coast.';
      return null;
    });
  } else {
    // =========================== ERA 2: INDUSTRIAL ===========================
    const bridgeC = at('ironbridge'), mill = at('cromford'), rocket = at('rocket');
    const coke = P('coke', -2, 24), engineer = P('engineer', 5, 5), hammer = P('hammer', -17.2, -27.6), cairn = P('cairn', -18, -28), station = P('station', 11.2, 4);
    const trackA = [8, -10], trackB = [8, 15];
    const river = [[-23, -3], [-12, -3.6], [-2, -3.2], [8, -3.8], [14, -3.2]];
    const trail = [spawn, [3, 3], [5, 5], [bridgeC[0] - 5, bridgeC[1] + 4], [-9, 8], [mill[0] + 5, mill[1] - 1]], trail2 = [[-5, 8], [-4, 16], [coke[0], coke[1] - 2]], trail3 = [[bridgeC[0], bridgeC[1] - 4], [-6, -14], [-14, -24], [-17, -27]];
    const pathPts = [...buildPath(ex, trail, 2), ...buildPath(ex, trail2, 1.8), ...buildPath(ex, trail3, 1.8)];
    const avoid = [[bridgeC, 9], [mill, 10], [rocket, 7], [coke, 5], [hammer, 4], [[8, 29], 10], [[-4, 35], 9], [station, 5], [[-17, 27], 8], [[-8, 16], 3]].map(([p, r]) => ({ x: p[0], z: p[1], r }));
    const sc = makeScatter(ex, rng, avoid, pathPts);
    buildTrees(ex, rng, sc, { deciduous: 55, pines: 5, hue: 0.2, light: 0.2 }); buildGrassAndRocks(ex, rng, sc, { tufts: 900, rocks: 40 }); buildBushes(ex, rng, sc, 40); buildFlowers(ex, rng, sc, 90);

    // river with the Iron Bridge
    const bridge = buildIronBridge(ex, bridgeC[0], -3.4, 0, { span: 14, wid: 4, river: 6 });
    buildWaterStrip(ex, river, { width: 6, skip: bridge.skip });
    // the mill on a stream
    buildWaterMill(ex, mill[0], mill[1], 0); buildWaterStrip(ex, [[-8, 9], [-8, 22]], { width: 2.4, color: 0x4a7a86 });
    buildCottage(ex, -17.5, 28, 0.2, { color: 0x6a4a3a }); buildCottage(ex, -18, 33, 0.1, { color: 0x6a4a3a }); buildCottage(ex, -12, 33, -0.2, { color: 0x6a4a3a });
    // factory district with chimneys, and a coal tip
    buildFactory(ex, 8.5, 29, 0); buildFactory(ex, -4, 36, 0, { len: 12, wid: 8, color: 0x6a3a2e });
    buildChimney(ex, 12.5, 26); buildChimney(ex, 0.5, 40, { h: 17 }); buildChimney(ex, -8, 31, { h: 12 }); buildChimney(ex, 12, 22, { h: 11 }); buildCoalTip(ex, coke[0], coke[1]);
    // railway and the Rocket
    buildRailway(ex, trackA, trackB);
    const loco = buildLocomotive(ex, rocket[0], rocket[1], 0);
    { const plat = new T.Mesh(new T.BoxGeometry(2.6, 0.5, 11), new T.MeshStandardMaterial({ color: 0x8a8272, roughness: 1 })); plat.position.set(station[0], 0.25, station[1] - 0.5); scene.add(plat); ex.colliders.push({ x: station[0], z: station[1] - 0.5, hx: 1.3, hz: 5.5, rot: 0 }); }
    buildFence(ex, [[3.5, 10], [3.5, 14]]); buildClouds(ex, rng, 5);
    // the old valley behind: a sheep or two, hammered by the new age
    buildSheep(ex, rng, sc, 4, [-4, -20]);

    person(ex, { tunic: 0x3a4a5a, trousers: 0x2b2b32, hair: 0x3a2a1a, helmet: false, shield: false, staff: false }, engineer);

    // ---- knowledge points ----
    ex.registerLandmark(lm('ironbridge'), { x: bridgeC[0] - 6, z: -3.4 + 5.5, reach: 5.2, glintY: 3.6, label: 'Study the Iron Bridge' });
    ex.registerLandmark(lm('cromford'), { x: mill[0] + 4.2, z: mill[1] - 7.2, reach: 5, glintY: 3.2, label: 'Visit Cromford Mill' });
    // Rocket: engineer -> coke from the coal tip -> tender -> steam -> quiz
    const itRocket = ex.registerLandmark(lm('rocket'), { x: rocket[0] - 2.6, z: rocket[1] - 2.5, reach: 3.8, glintY: 3.2, label: 'Examine the locomotive' });
    const rocketQuiz = itRocket.onInteract;
    if (ex.flag('fueled')) { loco.setSteam(true); loco.setCoal(true); }
    const flagGlint = () => { if (itRocket.glint) itRocket.glint.visible = itRocket.ring.visible = !!ex.flag('fueled') && !done('rocket'); };
    flagGlint(); ex.updaters.push(flagGlint);
    itRocket.onInteract = () => {
      if (done('rocket') || ex.flag('fueled')) { rocketQuiz(); return; }
      if (!ex.flag('engineer')) { hud.openDialog({ speaker: 'A locomotive', lines: ['An engine like nothing else: a yellow-painted boiler on wheels, a tall chimney, and an empty tender.', 'Perhaps the engineer on the platform can tell you what it needs.'] }); return; }
      if (!ex.flag('coke')) { hud.openDialog({ speaker: 'A locomotive', lines: ['The tender is empty. Rocket needs coke, not raw coal. The coal tip in the north will have some.'] }); return; }
      ex.setFlag('fueled'); hud.setItem(null); loco.setCoal(true); loco.setSteam(true); ex.audio.ping(); ex.refresh(); rocketQuiz();
    };
    ex.addInteractable({ x: engineer[0], z: engineer[1], reach: 3.2, label: 'Speak with the engineer', get done() { return !!ex.flag('fueled'); },
      onInteract() {
        if (ex.flag('fueled')) { hud.openDialog({ speaker: 'The engineer', lines: ['Hear that? Steam up. Ask me again when she is running and I will tell you how she does it.'] }); return; }
        if (ex.flag('coke')) { hud.openDialog({ speaker: 'The engineer', lines: ['You have the coke! Pour it into the tender, quickly, before the fire goes out.'] }); return; }
        if (ex.flag('engineer')) { hud.openDialog({ speaker: 'The engineer', lines: ['Coke, please: the coal tip in the north, past the factories.'] }); return; }
        hud.openDialog({ speaker: 'The engineer', lines: ['Mr Stephenson’s new engine, Rocket, is cold. I am entering her for a trial at Rainhill, and she has no fuel.', 'Fetch coke from the coal tip, north past the factories, and put it in the tender. Coke burns hotter and cleaner than coal.'], onDone: () => { ex.setFlag('engineer'); ex.note('Fuel for Rocket', 'Collect coke from the coal tip in the north and put it into the locomotive’s tender.'); ex.refresh(); } });
      } });
    ex.addPoi({ x: engineer[0], z: engineer[1], done: () => !!ex.flag('fueled'), shown: () => true });
    // coke on the coal tip (glimmers once you know you need it)
    const cokeM = new T.Mesh(new T.OctahedronGeometry(0.2, 0), new T.MeshBasicMaterial({ color: 0xffc977 })); cokeM.position.set(coke[0] + 3.6, 0.8, coke[1]); scene.add(cokeM);
    ex.updaters.push((dt, t, p) => { cokeM.visible = !!ex.flag('engineer') && !ex.flag('coke') && Math.hypot(p.x - coke[0], p.z - coke[1]) < 14; cokeM.rotation.y = t * 2; cokeM.position.y = 0.8 + Math.sin(t * 3) * 0.08; });
    ex.addInteractable({ x: coke[0] + 3.6, z: coke[1], reach: 2.6, label: 'Gather coke into a sack', get hidden() { return !ex.flag('engineer') || !!ex.flag('coke'); },
      onInteract() { ex.setFlag('coke'); hud.setItem('a sack of coke'); ex.audio.ping(); hud.toast('You heave a sack of coke onto your shoulder.', 3200); ex.note('Coke collected', 'Take the sack of coke to the locomotive at the station and pour it into the tender.'); ex.refresh(); } });
    ex.addPoi({ x: coke[0] + 3.6, z: coke[1], done: () => !!ex.flag('coke'), shown: () => !!ex.flag('engineer') });
    if (ex.flag('coke') && !ex.flag('fueled')) hud.setItem('a sack of coke');
    addSecret(ex, { flag: 'hammer', pos: hammer, label: 'Lift the great hammer', title: 'The Enoch hammer', lines: ['Half hidden behind a broken fence lies a huge sledgehammer, its head scorched from the forge.', 'When weavers smashed new machines in 1811 to 1816 they were called Luddites, after the legendary Ned Ludd. Some wielded hammers made by Enoch Taylor, the Marsden forge, who also made the machines. They said: “Enoch made them, Enoch shall break them.”'], text: 'Luddites broke the machines they feared would cost them their living. The great sledgehammers were nicknamed Enoch after Enoch Taylor, the maker of both hammers and machines. Parliament made machine-breaking a capital offence in 1812.', reward: 5 });
    buildCairn(ex, cairn[0], cairn[1]);

    ex.hintProviders.push(() => {
      if (ex.flag('coke') && !ex.flag('fueled')) return 'Take the sack of coke to the locomotive at the station, east of the landing.';
      if (ex.flag('engineer') && !ex.flag('coke')) return 'Gather coke from the coal tip in the north, among the factories.';
      if (!done('rocket') && !ex.flag('engineer')) return 'The engineer on the station platform needs help with a cold locomotive.';
      return null;
    });
  }

  ex.extraStatus = ex.extraStatus ?? (() => '');
  place.forEach(([n, x, z]) => { if (!ex.insidePolygon(x, z)) console.warn('[GeoQuest] England: placed item outside map:', n, x, z); });
  data.landmarks.forEach((l) => { const [x, z] = ex.toWorld(l.position); if (!ex.insidePolygon(x, z)) console.warn('[GeoQuest] landmark outside map:', l.id); });
  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
