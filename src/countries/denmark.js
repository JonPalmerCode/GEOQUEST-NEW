import { createExplorer, mulberry } from '../engine/explore.js';
import { buildSky, buildLand, makeScatter, buildTrees, buildGrassAndRocks, buildPath, buildLonghouse, buildMound, buildRuneStone, buildBeachedLongship, buildShipGrave, buildRampart, buildSheep, buildGulls, buildClouds } from '../engine/props.js';
import { buildBushes, buildFlowers, buildReeds, buildFence, buildHaystack, buildWell, buildCampfire, buildJetty, buildLeanTo, buildCairn, buildOak, buildGate, buildWatchTower, buildBanner, buildBrokenStone } from '../engine/props2.js';
import { buildFigure } from '../engine/figure.js';
import { createShieldWall } from '../engine/shieldwall.js';

export const ownUi = true;

// Denmark, c. 960 AD: a cool, windswept green land. All positions are in metres (map is 80 m across).
export function buildCountry({ container, ui, data, onReturnToGlobe }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe });
  const rng = mulberry(960), { scene, THREE: T, hud, progress } = ex;
  buildSky(scene, { top: 0x6d94bd, horizon: 0xc4d3da, fog: 0.0085 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0xb9cfe4);
  buildLand(ex, { rng, grass: '#4d7a45' });
  const lm = (id) => data.landmarks.find((l) => l.id === id);

  // ---- layout (metres) ----
  const at = (id) => ex.toWorld(lm(id).position);
  const elder = at('elder'), jelling = at('jelling-stones'), ladby = at('ladby-ship');
  const ship = [-36.3, -4.4], bench = [-33.2, -10.2], oak = [-3.2, 20.4], fragmentAt = [-2.0, 19.0], cairn = [30.4, 19.2], pendantAt = [29.5, 18.4];

  // the Danevirke on the land border (edge 4)
  const P = ex.polygon, A = P[4], B = P[5], G = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const tv = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; let nv = [-tv[1], tv[0]]; if (nv[0] * (0 - G[0]) + nv[1] * (0 - G[1]) < 0) nv = [-nv[0], -nv[1]];
  const onG = (a, b) => [G[0] + nv[0] * a + tv[0] * b, G[1] + nv[1] * a + tv[1] * b], rotT = Math.atan2(-tv[1], tv[0]);
  const captainAt = onG(7.5, 5), brokenAt = onG(11.5, -7.5), horn = onG(7.5, 5);

  const trail = [ex.toWorld(data.spawn), [-22, 0.5], [elder[0] - 3, elder[1] - 1.5], [-6, -1.5], [jelling[0] - 1, jelling[1] - 2.2], [12, -2.5], [ladby[0] - 3, ladby[1] + 1]];
  const trail2 = [[-6, -1.5], [-9, -9], [-11, -16], onG(8, 3)];
  const pathPts = [...buildPath(ex, trail), ...buildPath(ex, trail2, 1.8)];
  const avoid = [{ x: -21, z: 11, r: 8 }, { x: -15, z: 17, r: 7 }, { x: jelling[0], z: jelling[1], r: 15 }, { x: ladby[0], z: ladby[1], r: 13 }, { x: ship[0], z: ship[1], r: 6 }, { x: elder[0], z: elder[1], r: 4 }, { x: -4, z: -9, r: 8 }, { x: bench[0], z: bench[1], r: 5 }, { x: oak[0], z: oak[1], r: 5 }, { x: cairn[0], z: cairn[1], r: 3 }, { x: G[0] + nv[0] * 9, z: G[1] + nv[1] * 9, r: 13 }, { x: 35, z: -12, r: 6 }, { x: 8, z: -18, r: 5 }];
  const sc = makeScatter(ex, rng, avoid, pathPts);
  buildTrees(ex, rng, sc, { deciduous: 120, pines: 42 }); buildGrassAndRocks(ex, rng, sc, { tufts: 1300, rocks: 55 });
  buildBushes(ex, rng, sc, 90); buildFlowers(ex, rng, sc, 360); buildReeds(ex, rng, 150);

  // landing beach, village, fields
  buildBeachedLongship(ex, ship[0], ship[1], Math.PI);
  buildLonghouse(ex, -21.3, 10.7, 0.35); buildLonghouse(ex, -14.7, 17.3, -0.25, { len: 9 });
  buildWell(ex, -18.4, 3.0); buildCampfire(ex, -11.5, 9.5); buildHaystack(ex, -9, 16.5, 1); buildHaystack(ex, -7.2, 18, 0.8);
  buildFence(ex, [[-26, 20], [-20, 23], [-13, 24], [-8, 22.5]]);
  buildLeanTo(ex, bench[0], bench[1], 0.5);
  // Jelling: two burial mounds with the great rune stones between them
  buildMound(ex, -6.7, 6.7, 6.2, 3.2); buildMound(ex, 10.7, 6, 6.2, 3.2);
  buildRuneStone(ex, jelling[0], jelling[1], { h: 2.7, w: 1.15, rot: 0.15 }); buildRuneStone(ex, jelling[0] + 2.2, jelling[1] + 0.6, { h: 1.7, w: 0.85, rot: -0.2 });
  buildShipGrave(ex, ladby[0], ladby[1] + 3, 0.5, 17);
  buildJetty(ex, 36.6, -12.5, Math.PI / 2 - 0.15); buildFence(ex, [[24, 14], [29, 11], [33, 8]]); buildHaystack(ex, 26.5, 15.5, 0.9);
  // the oak and the hidden cairn
  buildOak(ex, oak[0], oak[1]); buildCairn(ex, cairn[0], cairn[1]);
  // Danevirke: earthwork, palisade, gate, tower and banners
  buildRampart(ex, A, B, [nv[0] * 1.2, nv[1] * 1.2]);
  { const gp = onG(1.2, 0); buildGate(ex, gp[0], gp[1], rotT, 5.2); const tp = onG(3.5, -L / 2 + 3.5); buildWatchTower(ex, tp[0], tp[1], rotT); const b1 = onG(4.5, 5.2), b2 = onG(4.5, -5.2); buildBanner(ex, b1[0], b1[1], 0x8a2f2a); buildBanner(ex, b2[0], b2[1], 0x2f5a73); }
  { // the lands beyond the wall: flat ground the imperial host marches over
    const o = onG(-24, 0), m = new T.Mesh(new T.BoxGeometry(L + 34, 1.2, 46), new T.MeshStandardMaterial({ color: 0x6f8a4a, roughness: 1 })); m.position.set(o[0], -0.62, o[1]); m.rotation.y = rotT; m.receiveShadow = true; scene.add(m);
  }
  buildSheep(ex, rng, sc, 7, [-4, -14]); buildGulls(ex, rng); buildClouds(ex, rng);

  // ---- characters ----
  const person = (o, [x, z], reach = 0.5) => { const f = buildFigure(o); f.root.position.set(x, 0, z); scene.add(f.root); ex.colliders.push({ x, z, r: reach }); ex.updaters.push((dt, t, p) => { const dx = p.x - x, dz = p.z - z; let d = Math.atan2(dx, dz) - f.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.hypot(dx, dz) < 14) f.root.rotation.y += d * Math.min(1, dt * 3); f.update(dt, 0); }); return f; };
  person({ tunic: 0x5a4a38, trousers: 0x3b3128, hair: 0xc9c9c9, helmet: false, shield: false, staff: true }, elder);
  person({ tunic: 0x7a3d2a, helmet: true, shield: true, shieldColor: 0xd8c27a }, captainAt);

  // =====================  knowledge points & quest chain  =====================
  const done = (id) => progress.landmarksAnswered.has(id);
  const L_elder = lm('elder');
  L_elder.revisit = () => {
    if (!ex.flag('clue1')) return ['You listen well, so let an old man’s worry become your errand.', 'A storm split the carved stone on the Danevirke road. Its top is lost. The carver, Thorgrim, left his unfinished work on the beach, near the ship you sailed in on.', 'Search his bench. He always scratched notes for himself.'];
    if (!ex.flag('clue2')) return ['Thorgrim’s bench is by the beached ship. His note will tell you where the top piece fell.'];
    if (!ex.flag('fragment')) return ['A great oak on the north shore, you say? Then look among its roots. The broken stone stands near the Danevirke gate, south-west of here.'];
    if (!ex.flag('placed')) return ['You have found it! Take it to the broken stone beside the road to the Danevirke gate.'];
    return ['The stone speaks in colour again. Go well, traveller. The great stones at Jelling lie to the east.'];
  };
  L_elder.onRevisit = () => { if (!ex.flag('clue1')) { ex.setFlag('clue1'); ex.note('A lost stone', 'The elder asks you to find the missing top of a broken rune stone. The carver Thorgrim’s bench stands beside the beached longship.'); ex.refresh(); } };

  ex.registerLandmark(L_elder, { x: elder[0], z: elder[1], reach: 3.4, glintY: 2.6, label: 'Speak with the village elder' });
  ex.registerLandmark(lm('jelling-stones'), { x: jelling[0], z: jelling[1], reach: 3.6, glintY: 4.4, label: 'Read the Jelling stone' });
  ex.registerLandmark(lm('ladby-ship'), { x: ladby[0], z: ladby[1] + 3, reach: 6.5, glintY: 3, label: 'Examine the ship grave' });

  // Step 2: Thorgrim's bench (appears once the elder has set you on the trail)
  ex.addInteractable({
    x: bench[0], z: bench[1], reach: 4.6, label: 'Search the carver’s bench',
    get hidden() { return !ex.flag('clue1'); }, get done() { return !!ex.flag('clue2'); },
    onInteract() {
      if (ex.flag('clue2')) { hud.openDialog({ speaker: 'Thorgrim’s note', lines: ['“The top piece fell by the lone oak on the north shore, above the reeds. Bring it to the stump.”'] }); return; }
      hud.openDialog({ speaker: 'Thorgrim’s bench', lines: ['Chisels, a mallet, and a half-carved slab. Under a pot of red ochre lies a scrap of birch bark, scratched with runes.', '“The storm took the top of the stone. It tumbled down the slope and fell by the lone oak on the north shore, above the reeds. Bring it to the stump by the Danevirke road. Then paint it, so it can be read.”'], onDone: () => { ex.setFlag('clue2'); ex.note('Thorgrim’s note', 'The missing top of the stone lies by the lone oak on the north shore, above the reeds. Bring it to the broken stone on the Danevirke road.'); ex.refresh(); } });
    },
  });
  ex.addPoi({ x: bench[0], z: bench[1], done: () => !!ex.flag('clue2'), shown: () => !!ex.flag('clue1') });

  // Step 3: the hidden fragment (no glint until you have the note, and only visible up close)
  const fragMesh = new T.Mesh(new T.DodecahedronGeometry(0.34, 0), new T.MeshStandardMaterial({ color: 0x8d8f92, roughness: 0.95, flatShading: true })); fragMesh.scale.set(1.3, 0.7, 0.9); fragMesh.position.set(fragmentAt[0], 0.2, fragmentAt[1]); fragMesh.rotation.set(0.3, 0.8, 0.2); fragMesh.castShadow = true; scene.add(fragMesh);
  const fragGlint = new T.Mesh(new T.OctahedronGeometry(0.1, 0), new T.MeshBasicMaterial({ color: 0xffe9a8 })); fragGlint.position.set(fragmentAt[0], 0.9, fragmentAt[1]); scene.add(fragGlint);
  ex.updaters.push((dt, t, p) => { const show = !!ex.flag('clue2') && !ex.flag('fragment'); fragMesh.visible = !ex.flag('fragment'); fragGlint.visible = show && Math.hypot(p.x - fragmentAt[0], p.z - fragmentAt[1]) < 12; fragGlint.position.y = 0.9 + Math.sin(t * 3) * 0.08; fragGlint.rotation.y = t * 2; });
  ex.addInteractable({
    x: fragmentAt[0], z: fragmentAt[1], reach: 2.6, label: 'Dig out the carved fragment',
    get hidden() { return !(ex.flag('clue2') && !ex.flag('fragment')); },
    onInteract() { ex.setFlag('fragment'); hud.setItem('top of the rune stone'); ex.note('The missing piece', 'You found the top of the runestone in the oak’s roots. Carry it to the broken stone on the Danevirke road.'); hud.toast('You lift the heavy fragment onto your shoulder.', 3600); ex.audio.ping(); ex.refresh(); },
  });
  ex.addPoi({ x: oak[0], z: oak[1], done: () => !!ex.flag('fragment'), shown: () => !!ex.flag('clue2') });
  if (ex.flag('fragment') && !ex.flag('placed')) hud.setItem('top of the rune stone');

  // Step 4: place it. The broken stone is also a knowledge point (quiz when repaired)
  const stone = buildBrokenStone(ex, brokenAt[0], brokenAt[1], rotT + Math.PI / 2);
  if (ex.flag('placed')) { stone.repair(); }
  const L_paint = lm('painted-stone'); const itStone = ex.registerLandmark(L_paint, { x: brokenAt[0], z: brokenAt[1], reach: 3.4, glintY: 2.6, label: 'Examine the broken rune stone' });
  itStone.glint.visible = itStone.ring.visible = !!ex.flag('fragment') && !done('painted-stone');
  ex.updaters.push(() => { if (itStone.glint) itStone.glint.visible = itStone.ring.visible = !!ex.flag('fragment') && !done('painted-stone'); });
  const stoneQuiz = itStone.onInteract;
  itStone.onInteract = () => {
    if (done('painted-stone')) { stoneQuiz(); return; }
    if (!ex.flag('fragment')) { hud.openDialog({ speaker: 'A broken rune stone', lines: ['Its top has been snapped off, clean through the carving. Fresh chisel marks and a pot of ochre lie nearby. Someone meant to repair it.', ex.flag('clue1') ? 'You still need the missing piece. Thorgrim’s bench may say where it fell.' : 'Perhaps the village elder knows what happened here.'] }); return; }
    if (!ex.flag('placed')) { ex.setFlag('placed'); hud.setItem(null); stone.repair(); ex.audio.ping(); }
    stoneQuiz();
  };

  // Secret: a bronze pendant in a cairn on the north-east headland. No glint, no marker.
  const pend = new T.Mesh(new T.OctahedronGeometry(0.12, 0), new T.MeshBasicMaterial({ color: 0xffc977 })); pend.position.set(pendantAt[0], 0.5, pendantAt[1]); scene.add(pend);
  ex.updaters.push((dt, t, p) => { pend.visible = !ex.flag('pendant') && Math.hypot(p.x - pendantAt[0], p.z - pendantAt[1]) < 5; pend.rotation.y = t * 2; pend.position.y = 0.5 + Math.sin(t * 3) * 0.05; });
  ex.addInteractable({
    x: pendantAt[0], z: pendantAt[1], reach: 1.9, label: 'Take the bronze pendant',
    get hidden() { return !!ex.flag('pendant') || Math.hypot(ex.player.x - pendantAt[0], ex.player.z - pendantAt[1]) > 3.2; },
    onInteract() {
      ex.setFlag('pendant');
      hud.openDialog({ speaker: 'A hidden pendant', lines: ['Tucked between the cairn stones lies a small bronze pendant in the shape of a hammer: Thor’s Mjolnir.', 'In Harald’s Denmark, new Christian crosses and old hammer pendants were worn side by side. A soapstone mould found at Trendgården in Jutland could cast both.'], onDone: () => { ex.grant(5, 'Secret: Thor’s hammer', 'A bronze Mjolnir pendant hidden in a cairn. Denmark was changing faith: a soapstone mould from Trendgården in Jutland could cast both Thor’s hammers and Christian crosses.'); hud.toast('Secret found: 1 of 1', 3600); } });
    },
  });
  ex.extraStatus = () => ` · Secrets ${ex.flag('pendant') ? 1 : 0}/1`;

  // ---- the Danevirke muster: a playable shield-wall event, unlocked when the Knowledge bar is high enough ----
  const sw = createShieldWall(ex, {
    gate: G, normal: nv, tangent: tv, lineDepth: 6.5, title: 'The Danevirke, 974',
    intro: ['Emperor Otto II marches on Harald Bluetooth’s great wall.', 'The Danes make their stand at the gate of Wiglesdor.'],
    lines: { hold: 'Shields hold. Arrows thud into the boards.', gap: 'A few arrows find gaps. The line staggers, but stands.', push: 'HOLD THE LINE! Push them back!', win: 'The imperial line breaks!', winSlow: 'The wall bends but holds, and the imperial host falters.' },
  });
  const finalQuiz = () => hud.openQuiz({
    title: 'The Danevirke', question: 'Why did Danish rulers keep rebuilding and extending the Danevirke for centuries?',
    options: ['It sealed the narrow land route into Jutland from the south', 'It marked the edge of the royal hunting forest', 'It protected the coast from sea raiders', 'It was a ceremonial road for royal processions'],
    correct: 'It sealed the narrow land route into Jutland from the south',
    explain: 'The Danevirke stretched across the narrow neck of the Jutland peninsula, between marshes and the Schlei inlet, closing the one dry land route from the south. It was built, extended and repaired from the early Middle Ages onward, including in Harald Bluetooth’s time.',
    reward: 25,
    onCorrect: () => { if (!ex.flag('eventDone')) { ex.setFlag('eventDone'); ex.grant(25, 'The Danevirke, 974', 'In 974 the Danes held the gate of Wiglesdor against Emperor Otto II. The victory did not last: the next year the emperor broke through the wall, and Harald had to submit again.'); } },
  });
  const captain = { x: captainAt[0], z: captainAt[1], reach: 3.6, label: 'Speak with the Danevirke captain', get done() { return !!ex.flag('eventDone'); } };
  captain.onInteract = () => {
    if (ex.flag('eventDone')) { hud.openDialog({ speaker: 'Danevirke captain', lines: ['The gate stands. For now. Kings will be mending this wall for a long time yet.'] }); return; }
    if (ex.flag('eventWon')) { finalQuiz(); return; }
    if (!progress.canTriggerBattle()) { hud.openDialog({ speaker: 'Danevirke captain', lines: ['The emperor’s host is gathering beyond the wall. I will not call the levy on a stranger’s word.', `Learn more of Denmark first. The levy follows those who know the land. (Knowledge needed: ${data.knowledgeToBattle}. You have ${progress.knowledge}.)`] }); return; }
    hud.openDialog({ speaker: 'Danevirke captain', lines: ['You know our land, and that is enough. Otto’s host has reached the gate of Wiglesdor.', 'Take your place in the wall. Shields up when the arrows fall. Lean into the line when they charge.'], onDone: () => sw.start({ onFinish: () => { ex.setFlag('eventWon'); hud.openDialog({ speaker: 'The Danevirke, 974', lines: ['The emperor’s army is thrown back from the gate. Harald Bluetooth holds the wall.', 'It will not last. The next year Otto returns, breaks through the Danevirke and takes part of Jutland, and Harald must submit to him again.'], onDone: finalQuiz }); } }) });
  };
  ex.addInteractable(captain);
  ex.addPoi({ x: captainAt[0], z: captainAt[1], done: () => !!ex.flag('eventDone'), shown: () => progress.canTriggerBattle() || !!ex.flag('eventWon') });

  // H key: follow the quest chain first
  ex.hintProviders.push(() => {
    if (ex.flag('eventWon') && !ex.flag('eventDone')) return 'Speak with the Danevirke captain again.';
    if (ex.flag('fragment') && !ex.flag('placed')) return 'Carry the fragment to the broken rune stone on the Danevirke road, in the south-west.';
    if (ex.flag('clue2') && !ex.flag('fragment')) return 'Thorgrim’s note: a lone great oak on the north shore, above the reeds. Look among its roots.';
    if (ex.flag('clue1') && !ex.flag('clue2')) return 'Search Thorgrim’s bench beside the beached longship.';
    if (done('elder') && !ex.flag('clue1')) return 'The village elder has something else on his mind. Speak with him again.';
    if (progress.canTriggerBattle() && !ex.flag('eventWon')) return 'The captain at the Danevirke gate, in the south-west, is ready to muster the levy.';
    return null;
  });

  data.landmarks.forEach((l) => { const [x, z] = ex.toWorld(l.position); if (!ex.insidePolygon(x, z)) console.warn('[GeoQuest] landmark outside map:', l.id); });
  [captainAt, brokenAt, bench, oak, fragmentAt, cairn, pendantAt, ship].forEach((p, i) => { if (!ex.insidePolygon(p[0], p[1])) console.warn('[GeoQuest] placed item outside map, index', i, p); });

  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
