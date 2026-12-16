import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildPath, buildGrassAndRocks, buildGulls, buildClouds, buildSheep } from '../engine/props.js';
import { buildFlowers, buildBushes, buildFence, buildMountains, buildBanner, buildWell, buildHaystack } from '../engine/props2.js';
import { scatterTrees, buildBarracks, buildStatue, buildAmphorae } from '../engine/props4.js';
import { person, addSecret, autoLandmarks, battleCaptain } from '../engine/kit.js';

export const ownUi = true;
export function buildCountry({ container, ui, data, onReturnToGlobe, launchArena }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe }); ex.data = data;
  const rng = mulberry(480), { scene, THREE: T } = ex;
  buildSky(scene, { top: 0x6a9cc8, horizon: 0xdcd8c0, fog: 0.0088 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xf0e2c0);
  buildLand(ex, { rng, grass: '#8c8a52', hue: 55, sat: 18, seaColor: 0x2b6f98 });
  const spawn = ex.toWorld(data.spawn), P = { hall: [-8, 10], barracks: [-2, 22], captain: [14, 12], sherd: [-14, -10], field: [12, -16] };
  const pathPts = [...buildPath(ex, [spawn, [18, 0], [10, -6], [4, -10], [-4, -14]], 2.4), ...buildPath(ex, [[18, 0], [14, 8], [10, 12]], 2), ...buildPath(ex, [[4, -4], [-4, 4], [-8, 8]], 2), ...buildPath(ex, [[-4, 6], [-3, 16]], 1.8)];
  const avoid = [[P.hall, 9], [P.barracks, 9], [P.captain, 4], [P.sherd, 3], [P.field, 13], [[-4, -14], 6]].map(([p, r]) => ({ x: p[0], z: p[1], r }));
  const sc = makeScatter(ex, rng, avoid, pathPts);
  scatterTrees(ex, rng, sc, 'olive', 34); scatterTrees(ex, rng, sc, 'cypress', 8); buildGrassAndRocks(ex, rng, sc, { tufts: 800, rocks: 70, hue: 0.16, sat: 0.36, light: 0.32 }); buildBushes(ex, rng, sc, 40); buildFlowers(ex, rng, sc, 120);
  buildMountains(ex, rng, [5, 6, 7], { snow: true, rock: 0x8a8272, h: 1.0 });
  buildBarracks(ex, P.hall[0], P.hall[1], 0.1, { w: 12, d: 6 }); buildBarracks(ex, P.barracks[0], P.barracks[1], 0, { w: 14, d: 7 });
  buildBanner(ex, P.hall[0] - 3, P.hall[1] - 4.2, 0x9a2f2a); buildBanner(ex, P.hall[0] + 3, P.hall[1] - 4.2, 0x9a2f2a);
  buildStatue(ex, 2, 4, { color: 0xc9b98a }); buildWell(ex, -3, -10); buildAmphorae(ex, -6, -12, 3);
  // ploughed helot fields
  for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.BoxGeometry(18, 0.12, 1), new T.MeshStandardMaterial({ color: 0x6a4a30, roughness: 1 })); f.position.set(P.field[0], 0.07, P.field[1] - 5 + i * 2); scene.add(f); }
  buildFence(ex, [[3, -22], [3, -10]], { rails: 2 }); buildHaystack(ex, 20, -20, 1.1); buildSheep(ex, rng, sc, 8, [-18, 14]);
  person(ex, { tunic: 0x8a6a4a, trousers: 0x5a4a38, hair: 0x4a3a2a, helmet: false, shield: false, staff: true }, [11.5, -10.5]); // helot
  person(ex, { tunic: 0x9a2f2a, helmet: true, shield: true, shieldColor: 0x9a2f2a, staff: true }, [-8, 6.2]); // ephor
  person(ex, { tunic: 0xe0d6c0, trousers: 0xe0d6c0, hair: 0x2a1a10, helmet: false, shield: false }, [-4, -13]); // Gorgo
  person(ex, { tunic: 0x9a2f2a, helmet: true, shield: true, shieldColor: 0xb88a3a }, P.captain);
  autoLandmarks(ex, data, { helots: [12, -12, 3.4, 3, 'Speak with the helot'], kings: [-8, 5.6, 3.6, 3, 'Speak with the ephor'], gorgo: [-4, -14, 3.4, 3, 'Speak with Gorgo'] });
  addSecret(ex, { flag: 'sherd', pos: P.sherd, label: 'Pick up the scratched potsherd', title: 'A laconic reply', lines: ['A broken piece of pottery lies in the dust, scratched with a single word: “If”.', 'Plutarch tells how Philip II of Macedon threatened Sparta: “If I invade Laconia, I will raze Sparta.” The Spartans answered with one word: “If.” Short, sharp replies are still called laconic, after Laconia.'], text: 'The word “laconic” comes from Laconia, the region around Sparta. When Philip II threatened to raze Sparta, the story goes, the Spartans replied with a single word: “If.”', reward: 5 });
  battleCaptain(ex, { launchArena, arena: 'thermopylae', pos: P.captain, label: 'Speak with the hoplite', speaker: 'A Spartan hoplite', lines: ['King Leonidas is marching north with the three hundred, to hold the pass at Thermopylae against Xerxes.', 'Take your place in the phalanx. It will not end easily.'], doneLines: ['They held, and they fell. Greece remembers.'] });
  Object.entries(P).forEach(([n, p]) => { if (!ex.insidePolygon(p[0], p[1])) console.warn('[GeoQuest] Sparta: outside map:', n, p); });
  buildGulls(ex, rng, 2); buildClouds(ex, rng, 5); ex.start(); return { dispose: ex.dispose, explorer: ex };
}
