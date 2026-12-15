import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, buildRampart, buildLonghouse, buildTrees, makeScatter, buildClouds, buildGulls } from '../engine/props.js';
import { buildGate, buildWatchTower, buildBanner, buildCampfire, buildBushes } from '../engine/props2.js';
import { createShieldWall } from '../engine/shieldwall.js';

export const ownUi = true;

// The Great Heathen Army at York, 21 March 867. A playable shield-wall battle, reached from the globe once
// Denmark, Norway and Sweden are all crossed. The outcome follows history: the Northumbrian attack fails.
export function buildCountry({ container, ui, data, onReturnToGlobe, onWon }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe });
  const rng = mulberry(867), { scene, hud } = ex;
  hud.root.classList.add('battlemode');
  buildSky(scene, { top: 0x7b8fa6, horizon: 0xc9ccc8, fog: 0.0095 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xb4c0cc);
  buildLand(ex, { rng, grass: '#66834a' });

  // York behind the wall; the army stands in front of it
  const G = [0, -20], n = [0, 1], t = [1, 0];
  buildRampart(ex, [-40, -7], [40, -7], [0, 0]); buildGate(ex, 0, -7, 0, 6); buildWatchTower(ex, -14, -6.5, 0); buildWatchTower(ex, 14, -6.5, 0);
  [[-24, 4], [-10, 10], [6, 6], [20, 12], [-30, 18], [30, 2]].forEach(([x, z], i) => buildLonghouse(ex, x, z, i * 0.7, { len: 8 + (i % 3) * 2, roof: i % 2 ? 0x8a7040 : 0x9a8648 }));
  buildBanner(ex, 6, -11, 0x15151a); buildBanner(ex, -6, -11, 0x15151a); buildCampfire(ex, -22, -12); buildCampfire(ex, 24, -11);
  const sc = makeScatter(ex, rng, [{ x: 0, z: -40, r: 40 }, { x: 0, z: 0, r: 30 }], []); buildTrees(ex, rng, sc, { deciduous: 40, pines: 15 }); buildBushes(ex, rng, sc, 30); buildClouds(ex, rng); buildGulls(ex, rng, 3);
  ex.teleport(0, -13.5);

  const sw = createShieldWall(ex, {
    gate: G, normal: n, tangent: t, lineDepth: 6.5, title: 'York, 21 March 867',
    intro: ['The Great Heathen Army holds York.', 'Northumbria\u2019s rival kings, Osberht and \u00C6lla, unite to take it back.'],
    ally: { tunics: [0x2a3a44, 0x6a2a2a], shields: [0x1c1c22, 0x8a2f2a] }, enemy: { tunic: 0x7a6a45, shields: [0x4a6a3a, 0xd8d0b0] },
    lines: { hold: 'Shields hold. Arrows rattle on the boards.', gap: 'Arrows find gaps. The wall staggers, but stands.', push: 'HOLD THE LINE! Then break them!', win: 'The Northumbrian line breaks!', winSlow: 'The wall bends but holds, and the Northumbrians falter!' },
  });
  const quiz = () => hud.openQuiz({
    title: 'The Great Heathen Army', question: 'What made the Great Heathen Army different from earlier Viking raids on England?',
    options: ['It came to conquer and settle, wintering in England and taking over whole kingdoms', 'It was the first time Vikings used ships', 'It was made up only of Norwegians', 'It avoided fighting and bought land with silver'],
    correct: 'It came to conquer and settle, wintering in England and taking over whole kingdoms',
    explain: 'Earlier raids were hit-and-run strikes on coasts and monasteries. From 865 the army stayed through the winters, took kingdoms one by one (East Anglia, Northumbria, most of Mercia) and settled, creating the Danelaw. The Anglo-Saxon Chronicle calls it the \u201Cmicel h\u00E6\u00FEen here\u201D, the great heathen army.',
    reward: 0, onClose: () => { hud.toast('England is now open on the globe.', 3200); setTimeout(() => onReturnToGlobe(), 2600); },
  });
  const begin = () => sw.start({ onFinish: () => { onWon?.(); ex.note('The fall of York\u2019s attackers', 'On 21 March 867 the Great Heathen Army beat off the Northumbrian attack on York. Both kings, Osberht and \u00C6lla, died. Northumbria never regained its independence.'); hud.openDialog({ speaker: 'York, 867', lines: ['The Northumbrian attack on York fails. The Anglo-Saxon Chronicle says both kings were slain on the spot.', 'The Army installs a puppet king and moves on. By 876 the Danes are settling the land around York, and the road into England stands open to Scandinavians.', 'This was a Danish-led army: the English chroniclers call its men Danes. Reinforcements, like the Great Summer Army of 871, arrived later.'], onDone: quiz }); } });
  hud.openDialog({ speaker: 'Ivar, war-leader', lines: ['Northumbria has two kings, and they have only now stopped fighting each other. That will not save them.', 'Stand in the shield wall. Raise your shield when the arrows come, and lean into the line when they charge.'], onDone: begin });
  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
