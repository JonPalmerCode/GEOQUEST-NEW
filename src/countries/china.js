import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildPath, buildGrassAndRocks, buildGulls, buildClouds } from '../engine/props.js';
import { buildFlowers, buildBushes, buildMountains, buildBanner, buildMarketStalls, buildWell } from '../engine/props2.js';
import { scatterTrees, buildGreatWall, buildChineseHall, buildTerracotta, buildPaifang, buildBronzeBell, buildLantern, buildCaravanTent } from '../engine/props4.js';
import { person, addSecret, autoLandmarks, battleCaptain } from '../engine/kit.js';

export const ownUi = true;
export function buildCountry({ container, ui, data, onReturnToGlobe, launchArena }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe }); ex.data = data;
  const rng = mulberry(210), { scene } = ex;
  buildSky(scene, { top: 0x8fb0c4, horizon: 0xd8d4c4, fog: 0.0105 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xe6e2cc);
  buildLand(ex, { rng, grass: '#6a8a4a', hue: 78, sat: 26, seaColor: 0x4a7a8a });
  const spawn = ex.toWorld(data.spawn), P = { pit: [10, -14], hall: [-8, 12], gate: [-8, -1], wall: [[-27, 36], [27, 36]], captain: [18, 10], coin: [24, 26] };
  const pathPts = [...buildPath(ex, [spawn, [-20, -4], [-8, -4], [0, -8], [10, -9.6]], 2.6), ...buildPath(ex, [[-8, -4], [-8, 4], [-8, 8]], 2.2), ...buildPath(ex, [[-8, 8], [-2, 20], [0, 30]], 2), ...buildPath(ex, [[0, 4], [10, 10], [18, 10]], 2)];
  const avoid = [[P.pit, 16], [P.hall, 12], [P.gate, 6], [[0, 34], 8], [P.captain, 4], [P.coin, 3], [[-8, -6], 4]].map(([p, r]) => ({ x: p[0], z: p[1], r }));
  const sc = makeScatter(ex, rng, avoid, pathPts);
  scatterTrees(ex, rng, sc, 'bamboo', 26, { gap: 2.5 }); scatterTrees(ex, rng, sc, 'pine', 24); buildGrassAndRocks(ex, rng, sc, { tufts: 800, rocks: 40 }); buildBushes(ex, rng, sc, 50); buildFlowers(ex, rng, sc, 80);
  buildMountains(ex, rng, [0], { snow: false, rock: 0x6a7a68, h: 1.1 });
  buildGreatWall(ex, P.wall[0], P.wall[1], { h: 6 });
  buildTerracotta(ex, P.pit[0], P.pit[1], 0, { cols: 9, rows: 4, gap: 1.6 }); buildTerracotta(ex, 22, -24, 0.2, { cols: 5, rows: 2, gap: 1.6 });
  buildChineseHall(ex, P.hall[0], P.hall[1], 0, { w: 10, d: 7, tiers: 2 }); buildPaifang(ex, P.gate[0], P.gate[1], 0); buildBronzeBell(ex, -14, 4); [[-12, -1.5], [-4, -1.5], [-12, 8]].forEach(([x, z]) => buildLantern(ex, x, z));
  buildMarketStalls(ex, -10, -7, 0, 3); buildWell(ex, -16, -8); buildCaravanTent(ex, 22, 6, 0.4, 0x8a2f26); buildBanner(ex, P.captain[0] + 2, P.captain[1] - 1.5, 0x1a1a20);
  person(ex, { tunic: 0x2a2a30, trousers: 0x2a2a30, hair: 0x1a1a1a, helmet: false, shield: false, staff: true }, [-8, -3]);
  person(ex, { tunic: 0x2a2a30, trousers: 0x3a3a44, hair: 0x1a1a1a, helmet: true, shield: true, shieldColor: 0xa8332a }, P.captain);
  autoLandmarks(ex, data, { terracotta: [10, -9.6, 5, 3.4, 'Study the clay soldiers'], standard: [-8, -3.5, 3.4, 3, 'Speak with the official'], greatwall: [0, 31.2, 4.5, 4, 'Study the wall'] });
  addSecret(ex, { flag: 'coin', pos: P.coin, label: 'Pick up the round coin', title: 'A banliang coin', lines: ['A bronze coin, round with a square hole in the middle, marked with two characters: “Ban Liang” (half liang).', 'Qin standardised money after 221 BC: all across the empire people used the same round coin with a square hole. The shape stayed the model for Chinese coins for over two thousand years.'], text: 'Qin’s banliang coin was round with a square hole, and replaced the many local coins of the old states. Round, square-holed coins stayed the standard in China for more than 2,000 years.', reward: 5 });
  battleCaptain(ex, { launchArena, arena: 'changping', pos: P.captain, label: 'Speak with the Qin officer', speaker: 'A Qin officer', lines: ['Before the first emperor there were seven kingdoms at war. The greatest battle was at Changping, where Qin faced Zhao.', 'Stand in the Qin line, shield up, crossbows behind you.'], doneLines: ['Changping broke Zhao. The rest took another forty years.'] });
  Object.entries(P).forEach(([n, p]) => { if (n !== 'wall' && !ex.insidePolygon(p[0], p[1])) console.warn('[GeoQuest] China: outside map:', n, p); });
  buildGulls(ex, rng, 2); buildClouds(ex, rng, 6); ex.start(); return { dispose: ex.dispose, explorer: ex };
}
