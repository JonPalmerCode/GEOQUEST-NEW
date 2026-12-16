import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildPath, buildGrassAndRocks, buildGulls, buildClouds, buildMound } from '../engine/props.js';
import { buildFlowers, buildBushes, buildMarketStalls, buildWell, buildBanner } from '../engine/props2.js';
import { scatterTrees, buildTemple, buildStatue, buildAmphorae } from '../engine/props4.js';
import { person, addSecret, autoLandmarks, battleCaptain } from '../engine/kit.js';

export const ownUi = true;
export function buildCountry({ container, ui, data, onReturnToGlobe, launchArena }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe }); ex.data = data;
  const rng = mulberry(440), { scene, THREE: T } = ex;
  buildSky(scene, { top: 0x58a8e4, horizon: 0xeadcc4, fog: 0.008 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xfff0d0);
  buildLand(ex, { rng, grass: '#8f9560', hue: 72, sat: 22, seaColor: 0x1f7fa8 });
  const spawn = ex.toWorld(data.spawn), P = { parth: [10, 8], stoa: [-14, 14], pnyx: [-6, -14], captain: [18, -6], sherd: [-18, -8] };
  const pathPts = [...buildPath(ex, [spawn, [-20, 2], [-12, 6], [-4, 2], [4, -2], [10, -5]], 2.8), ...buildPath(ex, [[-12, 6], [-14, 10]], 2), ...buildPath(ex, [[-8, 0], [-6, -8]], 2), ...buildPath(ex, [[10, -5], [16, -6]], 2)];
  const avoid = [[P.parth, 14], [P.stoa, 9], [P.pnyx, 8], [P.captain, 4], [P.sherd, 3], [[16, 16], 8]].map(([p, r]) => ({ x: p[0], z: p[1], r }));
  const sc = makeScatter(ex, rng, avoid, pathPts);
  scatterTrees(ex, rng, sc, 'olive', 40); scatterTrees(ex, rng, sc, 'cypress', 8); buildGrassAndRocks(ex, rng, sc, { tufts: 700, rocks: 40, hue: 0.17, sat: 0.38, light: 0.3 }); buildBushes(ex, rng, sc, 40); buildFlowers(ex, rng, sc, 160);
  buildMound(ex, 16, 22, 10, 4.5);
  buildTemple(ex, P.parth[0], P.parth[1], 0, { cols: 8, depth: 17, h: 5.4 });
  buildTemple(ex, P.stoa[0], P.stoa[1], 0.2, { cols: 6, depth: 9, h: 3.6, pediment: false, color: 0xe2d9c0 });
  buildMarketStalls(ex, -8, -4, 0, 3); buildWell(ex, -16, 4); buildAmphorae(ex, -12, -2, 3); buildStatue(ex, -2, 6, { color: 0xd8d2c0 });
  // the Pnyx: a half-ring of stone seating facing a speaker's platform
  for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { const a = -0.1 + (i / 13) * Math.PI * 1.1, rad = 5 + r * 1.3, s = new T.Mesh(new T.BoxGeometry(1.1, 0.5 + r * 0.35, 1.3), new T.MeshStandardMaterial({ color: 0xcdc4ac, roughness: 1, flatShading: true })); s.position.set(P.pnyx[0] + Math.cos(a) * rad, (0.5 + r * 0.35) / 2, P.pnyx[1] - 4 - Math.sin(a) * rad * 0.9); s.rotation.y = a; s.castShadow = s.receiveShadow = true; scene.add(s); }
  { const bema = new T.Mesh(new T.BoxGeometry(2.6, 0.9, 2), new T.MeshStandardMaterial({ color: 0xb8ae94, roughness: 1, flatShading: true })); bema.position.set(P.pnyx[0], 0.45, P.pnyx[1] + 1); bema.castShadow = bema.receiveShadow = true; scene.add(bema); ex.colliders.push({ x: P.pnyx[0], z: P.pnyx[1] + 1, hx: 1.4, hz: 1.1, rot: 0 }); }
  buildBanner(ex, P.captain[0] + 2, P.captain[1] - 1, 0x2f5a8a);
  person(ex, { tunic: 0xf0ead6, trousers: 0xf0ead6, hair: 0x6a5a40, helmet: false, shield: false, staff: true }, [-14, 9]);
  person(ex, { tunic: 0xe6dcc0, trousers: 0xe6dcc0, hair: 0xb0b0b0, helmet: false, shield: false, staff: true }, [-6, -10.4]);
  person(ex, { tunic: 0x2f5a8a, helmet: true, shield: true, shieldColor: 0x2f5a8a }, P.captain);
  autoLandmarks(ex, data, { parthenon: [10, -4.2, 5, 5, 'Admire the Parthenon'], agora: [-14, 8.8, 3.6, 3, 'Speak with the citizen'], pnyx: [-6, -10.4, 3.6, 3, 'Listen at the Assembly'] });
  addSecret(ex, { flag: 'sherd', pos: P.sherd, label: 'Pick up the pottery shard', title: 'An ostrakon', lines: ['A curved shard of pottery, with a name scratched on it in Greek: “THEMISTOKLES”.', 'Archaeologists have found thousands of ostraka in Athens, including many naming Themistocles. Some turned up in batches written by the same hand, so someone was handing out ready-made votes.'], text: 'An ostrakon naming Themistocles, victor of Salamis, who was ostracised around 472 BC. Archaeologists have found batches of shards written by the same hand, evidence that candidates were being campaigned against.', reward: 5 });
  battleCaptain(ex, { launchArena, arena: 'marathon', pos: P.captain, label: 'Speak with the hoplite', speaker: 'An Athenian hoplite', lines: ['The Persians have landed at Marathon, a day’s march away. Miltiades is leading the army out.', 'Join the line. Every citizen counts.'], doneLines: ['We held them at Marathon. Athens remembers every man.'] });
  Object.entries(P).forEach(([n, p]) => { if (!ex.insidePolygon(p[0], p[1])) console.warn('[GeoQuest] Athens: outside map:', n, p); });
  buildGulls(ex, rng, 4); buildClouds(ex, rng, 5); ex.start(); return { dispose: ex.dispose, explorer: ex };
}
