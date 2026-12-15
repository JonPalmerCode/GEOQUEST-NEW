import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, buildTrees, makeScatter, buildClouds, buildGulls, buildMound } from '../engine/props.js';
import { buildBanner, buildCampfire, buildBushes } from '../engine/props2.js';
import { buildStandard, buildAbbeyRuin } from '../engine/props3.js';
import { createShieldWall } from '../engine/shieldwall.js';

export const ownUi = true;

// Hastings, 14 October 1066. A playable shield wall that history decides: the English wall holds for hours, then breaks.
export function buildCountry({ container, ui, data, onExit, onReturnToGlobe }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe: onReturnToGlobe ?? (() => onExit?.(false)) });
  const rng = mulberry(1066), { scene, hud } = ex;
  hud.root.classList.add('battlemode');
  buildSky(scene, { top: 0x8aa0b8, horizon: 0xcfd2c8, fog: 0.009 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xc4ccd0);
  buildLand(ex, { rng, grass: '#7d8a44' });
  const G = [0, -20], n = [0, 1], t = [1, 0];
  // the English ridge: standards, fires and autumn trees behind the line
  buildStandard(ex, -6, -15, 0x2f5a9a); buildStandard(ex, 6, -15, 0xd9b44a); buildBanner(ex, -14, -10, 0x2f5a9a); buildBanner(ex, 14, -10, 0xd9b44a);
  buildCampfire(ex, -22, -6); buildCampfire(ex, 22, -6); buildMound(ex, -20, 8, 7, 3); buildMound(ex, 24, 12, 8, 3.4);
  const sc = makeScatter(ex, rng, [{ x: 0, z: -14, r: 16 }], []); buildTrees(ex, rng, sc, { deciduous: 70, pines: 5, hue: 0.1, light: 0.3 }); buildBushes(ex, rng, sc, 40); buildClouds(ex, rng); buildGulls(ex, rng, 3);
  ex.teleport(0, -13.5);

  const sw = createShieldWall(ex, {
    gate: G, normal: n, tangent: t, lineDepth: 6.5, title: 'Hastings, 14 October 1066', outcome: 'defeat', volleys: 3,
    intro: ['King Harold’s army holds the ridge at Senlac. His men marched south fast after beating the Norwegians at Stamford Bridge.', 'Duke William’s Normans, with archers and knights, climb the hill.'],
    ally: { tunics: [0x2f5a73, 0xcfc7a8], shields: [0xcfc7a8, 0x2f5a73] }, enemy: { tunic: 0x7a2a2a, shields: [0x8a2a2a, 0xd9b44a] },
    lines: { hold: 'Shields hold. Norman arrows thud into the boards.', gap: 'Arrows find gaps, but the wall stands.', push: 'HOLD THE RIDGE! Push the knights back!', win: 'The wall holds, for now.', winSlow: 'The wall holds, for now.', feint: 'The Normans are falling back! Do not follow them!', turn: 'It was a feint. The knights wheel and ride down the pursuers.', fall: 'By dusk the English wall is broken.' },
  });
  const finish = () => setTimeout(() => onExit?.(true), 400);
  const quiz = () => hud.openQuiz({
    title: 'The feigned retreat', question: 'Several medieval chroniclers say the Normans pretended to flee, tempting English troops off the ridge. What do historians still debate?',
    options: ['Whether the retreats were planned tactics, or real panics that the Normans then exploited', 'Whether Hastings was fought in 1066 or 1067', 'Whether William of Normandy was ever on the battlefield', 'Whether either army used archers'],
    correct: 'Whether the retreats were planned tactics, or real panics that the Normans then exploited',
    explain: 'Accounts such as William of Poitiers describe feigned flights, but some historians think a real panic happened once and was later written up as a clever plan. The battle was unusual for its time because it lasted all day, from about 9 am until dusk.',
    reward: 0, onClose: finish,
  });
  const begin = () => sw.start({ onFinish: () => {
    ex.note('The Battle of Hastings', 'On 14 October 1066 Harold’s shield wall held for most of a day. Then it broke. Harold fell, and William was crowned king on Christmas Day.');
    hud.openDialog({ speaker: 'Hastings, 1066', lines: ['The Normans fall back, and part of the English line follows them off the ridge. The knights turn and ride the pursuers down. The chroniclers call it a feigned retreat.', 'By dusk the wall is gone. King Harold is dead, and so are his brothers Gyrth and Leofwine. The tale of an arrow in his eye comes from the Bayeux Tapestry, though historians argue about which figure shows Harold.', 'On Christmas Day William is crowned at Westminster Abbey. England will be ruled from Normandy for generations, and French will become the language of its court.'], onDone: quiz });
  } });
  hud.openDialog({ speaker: 'A housecarl', lines: ['The king is here, under the Dragon of Wessex. We will hold this ridge until the Normans give up or fall.', 'Raise your shield when the arrows fall. And when they break and run, remember: do not follow.'], onDone: begin });
  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
