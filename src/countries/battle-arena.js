import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildClouds, buildGulls } from '../engine/props.js';
import { buildBanner, buildCampfire, buildMountains } from '../engine/props2.js';
import { buildStandard } from '../engine/props3.js';
import { scatterTrees, buildDunes } from '../engine/props4.js';
import { createShieldWall } from '../engine/shieldwall.js';

export const ownUi = true;

// A generic history battle driven by data.arena (see data/arenas.js). Played as a shield wall; the outcome is fixed by history.
export function buildCountry({ container, ui, data, onExit, onReturnToGlobe }) {
  const A = data.arena, ex = createExplorer({ container, ui, data, onReturnToGlobe: onReturnToGlobe ?? (() => onExit?.(false)) });
  const rng = mulberry(data.id.length * 977 + 11), { scene, hud } = ex;
  hud.root.classList.add('battlemode');
  buildSky(scene, { top: A.sky[0], horizon: A.sky[1], fog: A.sky[2] });
  buildLand(ex, { rng, grass: A.ground, hue: A.hue, sat: A.sat, seaColor: A.sea, sand: A.terrain === 'desert' ? 0xe5cf9a : 0xd8c79a });
  A.banners.forEach((c, i) => { buildStandard(ex, (i ? 1 : -1) * 6, -15, c); buildBanner(ex, (i ? 1 : -1) * 15, -10, c); });
  buildCampfire(ex, -22, -6); buildCampfire(ex, 22, -6);
  const sc = makeScatter(ex, rng, [{ x: 0, z: -14, r: 18 }], []);
  if (A.trees) scatterTrees(ex, rng, sc, A.trees, 28, { gap: 5 });
  if (A.terrain === 'desert') buildDunes(ex, rng, 16);
  if (A.mountains) buildMountains(ex, rng, A.mountains, { snow: false, rock: 0x8a7e66, h: 0.8 });
  buildClouds(ex, rng, 6); buildGulls(ex, rng, 2); ex.teleport(0, -13.5);

  const sw = createShieldWall(ex, { gate: [0, -20], normal: [0, 1], tangent: [1, 0], lineDepth: 6.5, title: A.title, outcome: A.outcome, intro: A.intro, ally: A.ally, enemy: A.enemy, lines: A.lines });
  const finish = () => setTimeout(() => onExit?.(true), 400);
  const quiz = () => hud.openQuiz({ ...A.quiz, reward: 0, onClose: finish });
  const begin = () => sw.start({ onFinish: () => { ex.note(A.title, A.epilogue[1][0]); hud.openDialog({ speaker: A.epilogue[0], lines: A.epilogue[1], onDone: quiz }); } });
  hud.openDialog({ speaker: A.briefing[0], lines: A.briefing[1], onDone: begin });
  window.__gqSkip = () => sw.start.abort?.();
  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
