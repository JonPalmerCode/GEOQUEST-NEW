import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildPath, buildGrassAndRocks, buildGulls, buildClouds } from '../engine/props.js';
import { buildFlowers, buildJetty, buildBanner, buildMountains, buildMarketStalls, buildHaystack } from '../engine/props2.js';
import { scatterTrees, buildDunes, buildPyramid, buildObelisk, buildSphinx, buildPylon, buildMudBrickHouse, buildEgyptTemple, buildScarab } from '../engine/props4.js';
import { person, addSecret, autoLandmarks, battleCaptain } from '../engine/kit.js';

export const ownUi = true;

// Egypt, a land of sand and river. All positions in metres (the map is about 70 x 100 m).
// Rich-tier puzzle: priest -> scribe's chest note -> buried scarab -> place it in the temple niche.
export function buildCountry({ container, ui, data, onReturnToGlobe, launchArena }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe });
  const rng = mulberry(2560), { scene, hud, progress, THREE: T } = ex; ex.data = data;
  buildSky(scene, { top: 0x4f9ad6, horizon: 0xf0d9a8, fog: 0.0078, hills: 0xc79d62, hillH: 16 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xffe2b8);
  buildLand(ex, { rng, grass: '#cdb070', hue: 38, sat: 22, sand: 0xe5cf9a, seaColor: 0x2b7f8c });
  const spawn = ex.toWorld(data.spawn), done = (id) => progress.landmarksAnswered.has(id);
  const P = { giza: [-12, -26], sphinx: [-3, -9], temple: [14, 22], pylon: [27, 22], shrine: [23.5, 22], priest: [25, 31], scribe: [19, -10.5], chest: [16, -12], scarab: [9, -30], senet: [-26, 14], captain: [8, 10] };

  const pathPts = [...buildPath(ex, [spawn, [22, -4], [19.5, -8], [10, -8], [3.5, -8], [-6, -9.5], [-12, -9.5]], 2.6), ...buildPath(ex, [[26, 4], [28.5, 12], [30, 22], [24.5, 22]], 2), ...buildPath(ex, [[22, -4], [15, -11], [10, -24], [9, -29]], 1.6)];
  const avoid = [[P.giza, 22], [P.sphinx, 9], [P.temple, 11], [P.pylon, 6], [P.priest, 3], [[22, -14], 12], [P.scarab, 4], [P.senet, 3], [P.captain, 4], [[-24, -8], 8], [[-28, 6], 7]].map(([p, r]) => ({ x: p[0], z: p[1], r }));
  const sc = makeScatter(ex, rng, avoid, pathPts);
  scatterTrees(ex, rng, sc, 'palm', 34, { gap: 4 }); buildGrassAndRocks(ex, rng, sc, { tufts: 260, rocks: 60, hue: 0.1, sat: 0.4, light: 0.4 }); buildFlowers(ex, rng, sc, 30); buildDunes(ex, rng, 18);
  buildMountains(ex, rng, [5, 6, 7], { snow: false, rock: 0xb89a62, h: 0.65 });

  // monuments
  buildPyramid(ex, P.giza[0], P.giza[1], 0.15, 30, 20); buildPyramid(ex, -24, -8, 0.1, 12, 8); buildPyramid(ex, -28, 6, 0.2, 10, 7);
  buildSphinx(ex, P.sphinx[0], P.sphinx[1], Math.PI / 2);
  buildEgyptTemple(ex, P.temple[0], P.temple[1], Math.PI / 2); buildPylon(ex, P.pylon[0], P.pylon[1], Math.PI / 2); buildObelisk(ex, 22.5, 16.5); buildObelisk(ex, 22.5, 27.5);
  [[20, -14, 0.1], [26, -8, 0.4], [14, -18, -0.2], [26, -20, 0.3], [22, -24, 0], [32, -14, 0.2]].forEach(([x, z, r]) => buildMudBrickHouse(ex, x, z, r));
  buildMarketStalls(ex, 20, -4, 0, 2); buildJetty(ex, 33, 2, Math.PI / 2); buildBanner(ex, P.captain[0] + 2, P.captain[1] - 1, 0xe6c35a); buildHaystack(ex, 30, -4, 1);
  { const dune = new T.Mesh(new T.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.57), new T.MeshStandardMaterial({ color: 0xd9b873, roughness: 1, flatShading: true })); dune.scale.set(5, 1.6, 4); dune.position.set(P.scarab[0], 0, P.scarab[1]); dune.receiveShadow = true; scene.add(dune); }
  // the altar with its niche
  const altar = new T.Group(); altar.position.set(P.shrine[0], 0, P.shrine[1]); altar.add(Object.assign(new T.Mesh(new T.BoxGeometry(1.8, 1.3, 1.1), new T.MeshStandardMaterial({ color: 0xd2b47a, roughness: 1, flatShading: true })), { castShadow: true })); altar.children[0].position.y = 0.65;
  const niche = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.1, 14), new T.MeshStandardMaterial({ color: 0x1a1a1a })); niche.rotation.x = Math.PI / 2; niche.position.set(0, 0.8, -0.56); altar.add(niche);
  const placed = buildScarab(ex, 0, 0.95, -0.7, 2.2); placed.visible = !!ex.flag('placed'); altar.add(placed); scene.add(altar); ex.colliders.push({ x: P.shrine[0], z: P.shrine[1], r: 1.1 });
  const glow = new T.PointLight(0xffd36b, 0, 14); glow.position.set(P.shrine[0], 2, P.shrine[1]); scene.add(glow);
  ex.updaters.push((dt, t) => { glow.intensity = placed.visible ? 2.2 + Math.sin(t * 3) * 0.4 : 0; });

  // people
  person(ex, { tunic: 0xf0ead6, trousers: 0xf0ead6, hair: 0x1a1a1a, helmet: false, shield: false }, [20.8, -8.2]); // scribe at the stela
  person(ex, { tunic: 0xf4efe0, trousers: 0xf4efe0, hair: 0x1a1a1a, skin: 0xc08a60, helmet: false, shield: false, staff: true }, P.priest);
  person(ex, { tunic: 0xe8e0c8, helmet: true, shield: true, shieldColor: 0xc08a3a }, P.captain);

  // knowledge points
  const L = autoLandmarks(ex, data, { giza: [-12, -9.5, 6, 4, 'Study the Great Pyramid'], sphinx: [3.5, -8, 5, 4, 'Study the Sphinx'], rosetta: [19.2, -9, 3.4, 3, 'Speak with the scribe'], hatshepsut: [22.5, 16.5, 4.5, 6, 'Read the obelisk'], khepri: [P.shrine[0], P.shrine[1], 3.6, 2.8, 'Examine the altar'] });
  // the puzzle
  ex.addInteractable({ x: P.priest[0], z: P.priest[1], reach: 3.4, label: 'Speak with the priest', get done() { return !!ex.flag('placed'); },
    onInteract() {
      if (ex.flag('placed')) { hud.openDialog({ speaker: 'The priest', lines: ['Khepri rises again in the temple. Thank you, traveller.'] }); return; }
      if (ex.flag('scarab')) { hud.openDialog({ speaker: 'The priest', lines: ['You have the scarab! Set it in the niche of the altar in the courtyard.'] }); return; }
      if (ex.flag('clue2')) { hud.openDialog({ speaker: 'The priest', lines: ['The scribe’s note? Then dig where the pyramid’s shadow touches the sand at sunset: east of the great tomb, towards the river.'] }); return; }
      if (ex.flag('clue1')) { hud.openDialog({ speaker: 'The priest', lines: ['The scribe in the river village keeps the temple’s old notes. Look in his chest.'] }); return; }
      hud.openDialog({ speaker: 'The priest', lines: ['The temple’s sacred scarab of Khepri has been missing since the last flood. The altar niche stands empty, and the rising sun is not honoured.', 'The scribe in the village by the river kept the old records. Ask him where it might lie.'], onDone: () => { ex.setFlag('clue1'); ex.note('The lost scarab', 'The temple’s scarab is missing. The scribe in the river village may know where it lies.'); ex.refresh(); } });
    } });
  ex.addPoi({ x: P.priest[0], z: P.priest[1], done: () => !!ex.flag('placed'), shown: () => true });
  ex.addInteractable({ x: P.chest[0], z: P.chest[1], reach: 4.2, label: 'Search the scribe’s chest', get hidden() { return !ex.flag('clue1'); }, get done() { return !!ex.flag('clue2'); },
    onInteract() {
      if (ex.flag('clue2')) { hud.openDialog({ speaker: 'Papyrus note', lines: ['“Where the shadow of the great tomb touches the sand at sunset, there lies the scarab.”'] }); return; }
      hud.openDialog({ speaker: 'The scribe’s chest', lines: ['Rolled papyri, reed pens and pots of ink. One scroll has a note in red: “The flood carried the scarab away from the temple. I buried it in the dune where the shadow of the great tomb touches the sand at sunset.”'], onDone: () => { ex.setFlag('clue2'); ex.note('The scribe’s note', 'The scarab lies buried in the dune where the great pyramid’s shadow touches the sand at sunset: east of the pyramid, towards the river.'); ex.refresh(); } });
    } });
  ex.addPoi({ x: P.chest[0], z: P.chest[1], done: () => !!ex.flag('clue2'), shown: () => !!ex.flag('clue1') });
  const scarabM = buildScarab(ex, P.scarab[0] + 3.2, 0.9, P.scarab[1], 1.3); scarabM.visible = false; scene.add(scarabM);
  ex.updaters.push((dt, t, p) => { const near = !!ex.flag('clue2') && !ex.flag('scarab') && Math.hypot(p.x - P.scarab[0], p.z - P.scarab[1]) < 9; scarabM.visible = near; scarabM.rotation.y = t * 2; scarabM.position.y = 0.9 + Math.sin(t * 3) * 0.08; });
  ex.addInteractable({ x: P.scarab[0] + 3.2, z: P.scarab[1], reach: 2.8, label: 'Dig in the dune', get hidden() { return !ex.flag('clue2') || !!ex.flag('scarab'); },
    onInteract() { ex.setFlag('scarab'); hud.setItem('the sacred scarab'); ex.audio.ping(); ex.note('The scarab', 'You dug the sacred scarab out of the dune. Carry it to the altar in the temple courtyard.'); ex.refresh(); } });
  ex.addPoi({ x: P.scarab[0] + 3.2, z: P.scarab[1], done: () => !!ex.flag('scarab'), shown: () => !!ex.flag('clue2') });
  if (ex.flag('scarab') && !ex.flag('placed')) hud.setItem('the sacred scarab');
  const itK = L.khepri, quizK = itK.onInteract; const gl = () => { if (itK.glint) itK.glint.visible = itK.ring.visible = !!ex.flag('scarab') && !done('khepri'); }; gl(); ex.updaters.push(gl);
  itK.onInteract = () => {
    if (done('khepri')) { quizK(); return; }
    if (!ex.flag('scarab')) { hud.openDialog({ speaker: 'An empty altar', lines: ['A small altar with a scarab-shaped hollow, empty. A priest by the gate might know what is missing.'] }); return; }
    if (!ex.flag('placed')) { ex.setFlag('placed'); hud.setItem(null); placed.visible = true; ex.audio.ping(); }
    quizK();
  };
  addSecret(ex, { flag: 'senet', pos: P.senet, label: 'Lift the flat stone', title: 'A game of Senet', lines: ['Under a flat stone lies a scratched board of 30 squares and a few small pieces: a game of Senet.', 'Senet is one of the oldest known board games, played in Egypt before 3000 BC. Tutankhamun’s tomb held four Senet boxes.'], text: 'Senet, a 30-square board game, was played in Egypt from before 3000 BC. Four Senet boxes were found in Tutankhamun’s tomb. Its exact rules are not fully known.', reward: 5 });
  battleCaptain(ex, { launchArena, arena: 'kadesh', pos: P.captain, label: 'Speak with the standard-bearer', speaker: 'Standard-bearer of Amun', lines: ['Pharaoh Ramesses has marched north against the Hittites, and the great chariot battle at Kadesh has begun.', 'Come stand in the line with me and see what it took.'], doneLines: ['The Hittites still hold Kadesh, but Pharaoh will put it in stone as his victory.'] });
  ex.hintProviders.push(() => { if (ex.flag('scarab') && !ex.flag('placed')) return 'Carry the scarab to the altar in the temple courtyard, in the north-east.'; if (ex.flag('clue2') && !ex.flag('scarab')) return 'Dig in the dune east of the great pyramid, where its shadow falls at sunset.'; if (ex.flag('clue1') && !ex.flag('clue2')) return 'Search the scribe’s chest in the river village.'; if (!ex.flag('clue1')) return 'The priest at the temple gateway in the north-east has lost something.'; return null; });

  Object.entries(P).forEach(([n, p]) => { if (!ex.insidePolygon(p[0], p[1])) console.warn('[GeoQuest] Egypt: outside map:', n, p); });
  ex.start(); return { dispose: ex.dispose, explorer: ex };
}
