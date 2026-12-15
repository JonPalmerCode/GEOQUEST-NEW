import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildTrees, buildGrassAndRocks, buildPath, buildLonghouse, buildMound, buildRuneStone, buildBeachedLongship, buildShipGrave, buildRampart, buildSheep, buildGulls, buildClouds } from '../engine/props.js';
import { buildFigure } from '../engine/figure.js';

export const ownUi = true;

// Denmark, c. 960 AD: a cool, windswept green land. All positions are in metres.
export function buildCountry({ container, ui, data, onReturnToGlobe }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe });
  const rng = mulberry(960), { scene } = ex;
  buildSky(scene, { top: 0x6d94bd, horizon: 0xc4d3da, fog: 0.0085 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xb9cfe4);
  buildLand(ex, { rng, grass: '#4d7a45' });

  // layout (metres)
  const at = (id) => ex.toWorld(data.landmarks.find((l) => l.id === id).position);
  const elder = at('elder'), jelling = at('jelling-stones'), ladby = at('ladby-ship');
  const trail = [ex.toWorld(data.spawn), [-34, 1], [elder[0] + 3, elder[1] - 1], [-10, 5], [jelling[0] - 1.5, jelling[1] - 2.2], [20, -2], [ladby[0] - 3, ladby[1] + 2]];
  const pathPts = buildPath(ex, trail);
  const avoid = [{ x: -32, z: 16, r: 14 }, { x: -22, z: 26, r: 9 }, { x: jelling[0], z: jelling[1], r: 22 }, { x: ladby[0], z: ladby[1], r: 15 }, { x: -56, z: -4, r: 8 }, { x: elder[0], z: elder[1], r: 4 }, { x: -6, z: -14, r: 12 }, { x: -22, z: -36, r: 8 }];
  const sc = makeScatter(ex, rng, avoid, pathPts);
  buildTrees(ex, rng, sc, { deciduous: 130, pines: 45 }); buildGrassAndRocks(ex, rng, sc);

  // the landing beach, village and fields
  buildBeachedLongship(ex, -56.5, -4, Math.PI);
  buildLonghouse(ex, -32, 16, 0.35); buildLonghouse(ex, -22, 26, -0.25, { len: 9 });
  // Jelling: two burial mounds with the great rune stones between them
  buildMound(ex, -10, 10, 7.5, 3.6); buildMound(ex, 16, 9, 7.5, 3.6);
  buildRuneStone(ex, jelling[0], jelling[1], { h: 2.7, w: 1.15, rot: 0.15 });
  buildRuneStone(ex, jelling[0] + 2.2, jelling[1] + 0.6, { h: 1.7, w: 0.85, rot: -0.2 });
  buildShipGrave(ex, ladby[0], ladby[1] + 3, 0.5);
  // the Danevirke: earthwork and palisade on the southern land border (edge 4)
  const P = ex.polygon, a = P[4], b = P[5], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nrm = [(a[1] - b[1]) / L, (b[0] - a[0]) / L]; const toCentre = Math.sign(nrm[0] * (0 - mx) + nrm[1] * (0 - mz)) || 1;
  buildRampart(ex, a, b, [nrm[0] * toCentre * 1.2, nrm[1] * toCentre * 1.2]);
  buildSheep(ex, rng, sc, 8, [-6, -14]); buildGulls(ex, rng); buildClouds(ex, rng);

  // the Village Elder (a standing character with a staff)
  const npc = buildFigure({ tunic: 0x5a4a38, trousers: 0x3b3128, hair: 0xc9c9c9, helmet: false, shield: false, staff: true }); npc.root.position.set(elder[0], 0, elder[1]); scene.add(npc.root);
  ex.colliders.push({ x: elder[0], z: elder[1], r: 0.5 });
  ex.updaters.push((dt, t, p) => { const dx = p.x - elder[0], dz = p.z - elder[1], want = Math.atan2(dx, dz); let d = want - npc.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.hypot(dx, dz) < 14) npc.root.rotation.y += d * Math.min(1, dt * 3); npc.update(dt, 0); });

  // knowledge points
  ex.registerLandmark(data.landmarks.find((l) => l.id === 'elder'), { x: elder[0], z: elder[1], reach: 3.4, glintY: 2.6, label: 'Speak with the village elder' });
  ex.registerLandmark(data.landmarks.find((l) => l.id === 'jelling-stones'), { x: jelling[0], z: jelling[1], reach: 3.6, glintY: 4.4, label: 'Read the Jelling stone' });
  ex.registerLandmark(data.landmarks.find((l) => l.id === 'ladby-ship'), { x: ladby[0], z: ladby[1] + 3, reach: 6.5, glintY: 3, label: 'Examine the ship grave' });

  // sanity check: every landmark must sit inside the map
  data.landmarks.forEach((l) => { const [x, z] = ex.toWorld(l.position); if (!ex.insidePolygon(x, z)) console.warn('[GeoQuest] landmark outside map:', l.id); });

  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
