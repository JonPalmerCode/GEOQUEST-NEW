import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildTrees, buildGrassAndRocks, buildPath, buildLonghouse, buildMound, buildRuneStone, buildBeachedLongship, buildGulls, buildClouds, buildSheep } from '../engine/props.js';
import { buildBushes, buildFlowers, buildReeds, buildFence, buildCampfire, buildCairn, buildMountains, buildBorderPosts, buildMarketStalls, buildJetty, buildOak, buildHaystack, buildWell, buildStoneRing } from '../engine/props2.js';
import { person, addSecret } from '../engine/kit.js';

export const ownUi = true;

// Sweden, c. 900 AD: birch forest, trading towns and royal mounds. Positions in metres (map is about 45 x 98 m).
export function buildCountry({ container, ui, data, onReturnToGlobe }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe });
  const rng = mulberry(900), { scene } = ex;
  buildSky(scene, { top: 0x78a2c6, horizon: 0xd4dcd0, fog: 0.0085 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xc4d6e6);
  buildLand(ex, { rng, grass: '#5d7f40' });
  const lm = (id) => data.landmarks.find((l) => l.id === id), at = (id) => ex.toWorld(lm(id).position);
  const birka = at('birka'), uppsala = at('uppsala'), ingvar = at('ingvar-stones');
  const spawn = ex.toWorld(data.spawn), ship = [21.4, -4], cairnAt = [8, -38], secretAt = [7.2, -38.7];
  const mounds = [[-3, 33], [5, 35.5], [11.5, 31.5]];

  const t1 = [spawn, [11, -5], [birka[0] + 2, birka[1] + 1.5], [3, 3], [2, 14], [uppsala[0] - 1, uppsala[1] - 2.5]];
  const t2 = [[birka[0] - 1, birka[1] - 2], [-1, -13], [-5, -21], [ingvar[0] + 3, ingvar[1] + 2]];
  const pathPts = [...buildPath(ex, t1), ...buildPath(ex, t2, 1.8)];
  const avoid = [{ x: birka[0], z: birka[1], r: 12 }, { x: uppsala[0], z: uppsala[1] + 4, r: 14 }, { x: ingvar[0], z: ingvar[1], r: 7 }, { x: ship[0], z: ship[1], r: 6 }, { x: cairnAt[0], z: cairnAt[1], r: 3 }, ...mounds.map(([x, z]) => ({ x, z, r: 6 })), { x: 22, z: -20, r: 5 }];
  const sc = makeScatter(ex, rng, avoid, pathPts);
  buildTrees(ex, rng, sc, { deciduous: 135, pines: 18, hue: 0.17, light: 0.32 }); buildGrassAndRocks(ex, rng, sc, { tufts: 1200, rocks: 40 });
  buildBushes(ex, rng, sc, 70); buildFlowers(ex, rng, sc, 360); buildReeds(ex, rng, 140);
  buildMountains(ex, rng, [1, 2, 3], { snow: false, rock: 0x6f7a6a, h: 0.7 }); buildBorderPosts(ex, 0);

  buildBeachedLongship(ex, ship[0], ship[1], 0);
  // Birka: market stalls, a jetty and merchants
  buildMarketStalls(ex, birka[0], birka[1] - 4, 0, 4); buildJetty(ex, 22.4, -20, Math.PI / 2, 6); buildCampfire(ex, birka[0] + 4.5, birka[1] + 4); buildWell(ex, birka[0] - 5, birka[1] + 5);
  buildLonghouse(ex, birka[0] - 4, birka[1] + 11, 0.1, { len: 9 });
  person(ex, { tunic: 0x7a5a2a, trousers: 0x3b3128, hair: 0x6b4a2b, helmet: false, shield: false }, birka);
  // Uppsala: the royal mounds, a hall with a golden roof and a sacred tree
  mounds.forEach(([x, z]) => buildMound(ex, x, z, 4.4, 2.8));
  buildLonghouse(ex, -8, 20, 0.1, { len: 13, wid: 5.4, roof: 0xd0a23c }); buildOak(ex, uppsala[0] + 3.2, uppsala[1] - 1.5, 1.5);
  // the Ingvar stones
  buildStoneRing(ex, (x, z, o) => buildRuneStone(ex, x, z, o), ingvar[0], ingvar[1], 4.2, 7); buildRuneStone(ex, ingvar[0], ingvar[1], { h: 2.2, w: 1.0, rot: 0.2 });
  buildFence(ex, [[14, 18], [17, 14], [19, 10]]); buildHaystack(ex, 17, 20, 0.9); buildCairn(ex, cairnAt[0], cairnAt[1]); buildSheep(ex, rng, sc, 5, [12, 4]); buildGulls(ex, rng, 6); buildClouds(ex, rng);

  ex.registerLandmark(lm('birka'), { x: birka[0], z: birka[1], reach: 3.4, glintY: 2.6, label: 'Speak with the merchant' });
  ex.registerLandmark(lm('uppsala'), { x: uppsala[0], z: uppsala[1], reach: 5, glintY: 3.4, label: 'Enter the sacred grove' });
  ex.registerLandmark(lm('ingvar-stones'), { x: ingvar[0], z: ingvar[1], reach: 5.5, glintY: 3, label: 'Read the Ingvar stones' });

  addSecret(ex, {
    flag: 'dirham', pos: secretAt, label: 'Pick up the silver coin', title: 'A silver coin from Baghdad',
    lines: ['Among the cairn stones lies a thin silver coin stamped with flowing Arabic script: a dirham struck in the Muslim world.', 'Tens of thousands of such coins have turned up in Sweden, evidence of trade routes that ran all the way to Baghdad.'],
    text: 'Arabic silver dirhams are found in great numbers across Viking-age Sweden, especially in hoards on Gotland. They show how far eastern trade stretched.',
  });

  data.landmarks.forEach((l) => { const [x, z] = ex.toWorld(l.position); if (!ex.insidePolygon(x, z)) console.warn('[GeoQuest] landmark outside map:', l.id); });
  [ship, cairnAt, secretAt, ...mounds].forEach((p, i) => { if (!ex.insidePolygon(p[0], p[1])) console.warn('[GeoQuest] placed item outside map', i, p); });
  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
