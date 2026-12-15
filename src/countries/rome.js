import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildPath, buildGrassAndRocks, buildGulls, buildClouds } from '../engine/props.js';
import { buildFlowers, buildBushes, buildMarketStalls, buildWell, buildBanner } from '../engine/props2.js';
import { scatterTrees, buildColosseum, buildArch, buildTemple, buildRomanVilla, buildAqueduct, buildStatue, buildAmphorae } from '../engine/props4.js';
import { person, addSecret, autoLandmarks, battleCaptain } from '../engine/kit.js';

export const ownUi = true;
export function buildCountry({ container, ui, data, onReturnToGlobe, launchArena }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe }); ex.data = data;
  const rng = mulberry(110), { scene } = ex;
  buildSky(scene, { top: 0x5a98d8, horizon: 0xe8dcc0, fog: 0.0082 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xffe6c0);
  buildLand(ex, { rng, grass: '#7f8f4a', hue: 70, sat: 26, seaColor: 0x2b6f98 });
  const spawn = ex.toWorld(data.spawn), P = { colo: [-12, -22], arch: [8, -4], temple: [22, 10], aq: [[-28, 26], [6, 26]], captain: [22, -14], coin: [-28, -4] };
  const pathPts = [...buildPath(ex, [spawn, [-22, 2], [-12, -3], [-4, 2], [8, -1], [16, 4]], 2.8), ...buildPath(ex, [[-18, 2], [-14, 12], [-10, 21]], 2), ...buildPath(ex, [[8, -1], [16, -8], [22, -12]], 2)];
  const avoid = [[P.colo, 19], [P.arch, 7], [P.temple, 11], [[-10, 26], 6], [P.captain, 4], [P.coin, 3], [[24, -6], 6], [[-24, 10], 6], [[-18, 22], 6], [[14, 2], 3], [[14, 8], 3]].map(([p, r]) => ({ x: p[0], z: p[1], r }));
  const sc = makeScatter(ex, rng, avoid, pathPts);
  scatterTrees(ex, rng, sc, 'cypress', 26); scatterTrees(ex, rng, sc, 'pine', 16); scatterTrees(ex, rng, sc, 'olive', 12); buildGrassAndRocks(ex, rng, sc, { tufts: 900, rocks: 30 }); buildBushes(ex, rng, sc, 50); buildFlowers(ex, rng, sc, 200);
  buildColosseum(ex, P.colo[0], P.colo[1], 0.3, 16); buildArch(ex, P.arch[0], P.arch[1], 0, { w: 7, h: 9 });
  buildTemple(ex, P.temple[0], P.temple[1], Math.PI / 2, { cols: 6, depth: 11, h: 4.6, pediment: true });
  buildAqueduct(ex, P.aq[0], P.aq[1], 9);
  buildRomanVilla(ex, 24, -6, 0.3); buildRomanVilla(ex, -24, 10, -0.4); buildRomanVilla(ex, -18, 22 - 6, 0.2);
  buildStatue(ex, 14, 2, { rot: -0.6 }); buildStatue(ex, 14, 8, { rot: -0.9, color: 0xc9b98a }); buildMarketStalls(ex, 2, 12, 0, 3); buildWell(ex, 4, 5); buildAmphorae(ex, 6, 14, 3); buildAmphorae(ex, -2, 6, 3);
  buildBanner(ex, P.captain[0] + 2, P.captain[1] - 1.5, 0xa8332a);
  person(ex, { tunic: 0xf0ead6, trousers: 0xf0ead6, hair: 0x4a3a2a, helmet: false, shield: false, staff: true }, [9.6, 0.4]);
  person(ex, { tunic: 0xa8332a, trousers: 0x7a2a22, helmet: true, shield: true, shieldColor: 0xa8332a }, P.captain);
  person(ex, { tunic: 0xd9c9a0, trousers: 0xb8a77a, hair: 0x3a2a1a, helmet: false, shield: false }, [-8.5, 22.2]);
  autoLandmarks(ex, data, { colosseum: [-12, -3.5, 6, 4, 'Study the Colosseum'], forum: [8, -1.6, 3.6, 3, 'Speak with the magistrate'], aqueduct: [-10, 22.4, 4.5, 4, 'Study the aqueduct'] });
  addSecret(ex, { flag: 'coin', pos: P.coin, label: 'Pick up the glinting coin', title: 'A silver denarius', lines: ['A silver coin lies half-buried in the grass. It shows the head of an emperor and, on the back, a column.', 'Roman soldiers were paid in coins like this. Around 100 AD a legionary earned about 300 denarii a year, and the silver content of the coins slowly fell over the centuries.'], text: 'A silver denarius. Roman legionaries were paid in them, and emperors debased the coins over time by adding more copper to the silver.', reward: 5 });
  battleCaptain(ex, { launchArena, arena: 'zama', pos: P.captain, label: 'Speak with the centurion', speaker: 'A veteran centurion', lines: ['I fought under Scipio at Zama, against Hannibal himself and his elephants.', 'Come back with me to that plain. Stand in the line with me.'], doneLines: ['Rome beat Hannibal. It took twenty years, and one clever general.'] });
  Object.entries(P).forEach(([n, p]) => { if (n !== 'aq' && !ex.insidePolygon(p[0], p[1])) console.warn('[GeoQuest] Rome: outside map:', n, p); });
  buildGulls(ex, rng, 4); buildClouds(ex, rng, 6); ex.start(); return { dispose: ex.dispose, explorer: ex };
}
