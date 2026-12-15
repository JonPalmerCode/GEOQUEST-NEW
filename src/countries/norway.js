import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildTrees, buildGrassAndRocks, buildPath, buildLonghouse, buildMound, buildBeachedLongship, buildShipGrave, buildGulls, buildClouds, buildSheep } from '../engine/props.js';
import { buildBushes, buildFlowers, buildReeds, buildFence, buildCampfire, buildCairn, buildMountains, buildBorderPosts, buildDryingRacks, buildHaystack } from '../engine/props2.js';
import { person, addSecret } from '../engine/kit.js';

export const ownUi = true;

// Norway, c. 890 AD: a cold fjord valley under snow-capped peaks. Positions in metres (map is about 48 x 98 m).
export function buildCountry({ container, ui, data, onReturnToGlobe }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe });
  const rng = mulberry(890), { scene, hud } = ex;
  buildSky(scene, { top: 0x6a8fb2, horizon: 0xc6d4dc, fog: 0.0105 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xaec6dd);
  buildLand(ex, { rng, grass: '#48704c' });
  const at = (id) => ex.toWorld(data.landmarks.find((l) => l.id === id).position);
  const lm = (id) => data.landmarks.find((l) => l.id === id);
  const grave = at('oseberg-ship'), skald = at('hafrsfjord'), ohthere = at('ohthere');
  const spawn = ex.toWorld(data.spawn), ship = [-23.4, -5.6], mound = [9, -25], cairnAt = [-11.5, 27.5], secretAt = [-12.4, 26.9];

  const t1 = [spawn, [-11, -4], [-8, 3], [skald[0] - 1.5, skald[1] - 2.5], [-3, 21], [2, 30], [ohthere[0] - 1.5, ohthere[1] - 2]];
  const t2 = [[-11, -4], [-9, -14], [grave[0] - 4, grave[1] + 3]];
  const pathPts = [...buildPath(ex, t1), ...buildPath(ex, t2, 1.8)];
  const avoid = [{ x: grave[0], z: grave[1], r: 11 }, { x: mound[0], z: mound[1], r: 8 }, { x: skald[0], z: skald[1], r: 10 }, { x: ohthere[0], z: ohthere[1], r: 11 }, { x: ship[0], z: ship[1], r: 6 }, { x: cairnAt[0], z: cairnAt[1], r: 3 }];
  const sc = makeScatter(ex, rng, avoid, pathPts);
  buildTrees(ex, rng, sc, { deciduous: 22, pines: 95, hue: 0.3, light: 0.18 }); buildGrassAndRocks(ex, rng, sc, { tufts: 1000, rocks: 80 });
  buildBushes(ex, rng, sc, 45); buildFlowers(ex, rng, sc, 200); buildReeds(ex, rng, 120);
  buildMountains(ex, rng, [1, 2, 3], { snow: true, rock: 0x68707e, h: 1.15 }); buildBorderPosts(ex, 0);

  // landing + Oseberg
  buildBeachedLongship(ex, ship[0], ship[1], Math.PI);
  buildMound(ex, mound[0], mound[1], 5.6, 3.2); buildShipGrave(ex, grave[0], grave[1], 0.3, 14);
  // the skald's hall and fire
  buildLonghouse(ex, -12.5, 13, -0.3, { len: 10 }); buildCampfire(ex, skald[0] + 1.6, skald[1] - 0.8); buildFence(ex, [[-17, 20], [-12, 22], [-7, 21.5]]);
  person(ex, { tunic: 0x6a3a5a, trousers: 0x3b3128, hair: 0x8a6a3a, helmet: false, shield: false }, skald);
  // Ohthere's farm: drying racks, a longhouse, haystacks
  buildLonghouse(ex, ohthere[0] + 6.5, ohthere[1] + 1, 0.2, { len: 9, roof: 0x7d6a3a }); buildDryingRacks(ex, ohthere[0] - 7, ohthere[1] + 4, 0.1, 3); buildHaystack(ex, ohthere[0] + 1.5, ohthere[1] - 4.5, 0.9); buildSheep(ex, rng, sc, 5, [ohthere[0] - 3, ohthere[1] - 9]);
  person(ex, { tunic: 0x5a4a38, trousers: 0x3b3128, hair: 0xb0a090, helmet: false, shield: false, staff: true }, ohthere);
  buildCairn(ex, cairnAt[0], cairnAt[1]); buildGulls(ex, rng, 8); buildClouds(ex, rng);

  ex.registerLandmark(lm('oseberg-ship'), { x: grave[0], z: grave[1], reach: 7, glintY: 3, label: 'Examine the ship burial' });
  ex.registerLandmark(lm('hafrsfjord'), { x: skald[0], z: skald[1], reach: 3.4, glintY: 2.6, label: 'Speak with the skald' });
  ex.registerLandmark(lm('ohthere'), { x: ohthere[0], z: ohthere[1], reach: 3.4, glintY: 2.6, label: 'Speak with Ohthere' });

  addSecret(ex, {
    flag: 'ulfberht', pos: secretAt, label: 'Pull the rusted blade from the moss', title: 'A sword in the bog',
    lines: ['A rusted blade lies half-sunk in the moss. Along the fuller, faint inlaid letters read +VLFBERH+T.', 'Around 170 swords carry that name. Their steel was unusually pure for the age, and later forgers copied the mark on lesser blades.'],
    text: 'About 170 surviving swords bear the inscription +VLFBERH+T. Many have unusually pure steel, and the brand was so famous that imitations exist too.',
  });

  data.landmarks.forEach((l) => { const [x, z] = ex.toWorld(l.position); if (!ex.insidePolygon(x, z)) console.warn('[GeoQuest] landmark outside map:', l.id); });
  [ship, mound, cairnAt, secretAt].forEach((p, i) => { if (!ex.insidePolygon(p[0], p[1])) console.warn('[GeoQuest] placed item outside map', i, p); });
  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
