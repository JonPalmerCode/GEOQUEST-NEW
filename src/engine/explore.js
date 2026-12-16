import * as THREE from 'three';
import { Input } from './input.js';
import { CameraRig } from './camera.js';
import { buildFigure } from './figure.js';
import { resolveCircle, constrainToPolygon, distanceToEdge, pointInPolygon } from './collision.js';
import { mountHud } from './hud.js';
import { Ambience } from './audio.js';
import { loadCountryProgress, saveCountryProgress, appendJournalEntry } from '../core/save.js';

const WALK = 3.2, SPRINT = 6.6, RADIUS = 0.4;

export function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/**
 * The on-foot exploration runtime shared by every country: renderer, third-person player,
 * interaction + discovery system, Knowledge bar, minimap, ambience. A country module supplies
 * the scenery and registers its landmarks with `registerLandmark`.
 */
export function createExplorer({ container, ui, data, onReturnToGlobe }) {
  const S = data.worldScale ?? 12;
  const polygon = data.outline.map(([x, z]) => [x * S, z * S]);
  const toWorld = (u) => [u[0] * S, u[1] * S];

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camRig = new CameraRig(); const camera = camRig.camera;
  const input = new Input(renderer.domElement);
  const audio = new Ambience();

  // lighting
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 140 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target); const hemi = new THREE.HemisphereLight(0xbcd2e6, 0x4a5a42, 1.0); scene.add(hemi);

  const progress = loadCountryProgress(data.id, data);
  const landmarks = data.landmarks ?? [data.landmark].filter(Boolean);
  // pause menu (Esc)
  let pauseEl = null;
  const onPauseKey = (e) => {
    if (e.code !== 'Escape') return;
    if (pauseEl) { pauseEl.remove(); pauseEl = null; frozen = false; return; }
    if (hud.isModalOpen() || cinematic) return;
    frozen = true; player.vx = player.vz = 0;
    pauseEl = document.createElement('div'); pauseEl.className = 'gq-pause';
    pauseEl.innerHTML = `<div class="gq-panel"><h2>Paused</h2><p>${data.name}</p><button class="gq-btn" data-a="resume">Resume</button><button class="gq-btn ghost" data-a="globe">Return to the globe</button><small>Progress saves automatically.</small></div>`;
    pauseEl.addEventListener('click', (ev) => { const a = ev.target.dataset && ev.target.dataset.a; if (a === 'resume') { pauseEl.remove(); pauseEl = null; frozen = false; } else if (a === 'globe') { pauseEl.remove(); pauseEl = null; frozen = false; onReturnToGlobe(); } });
    ui.appendChild(pauseEl);
  };
  window.addEventListener('keyup', onPauseKey);
  const colliders = []; const interactables = []; const updaters = []; const pois = []; const hintProviders = []; let frozen = false, cinematic = null;

  // player
  const player = { x: 0, z: 0, vx: 0, vz: 0, yaw: 0, speed: 0 };
  [player.x, player.z] = toWorld(data.spawn ?? [0, 0]);
  const fig = buildFigure({ tunic: data.playerTunic ?? 0x8a2f2a, accent: 0xd4a24c }); scene.add(fig.root);
  fig.root.position.set(player.x, 0, player.z); player.yaw = data.spawnYaw ?? Math.PI / 2; fig.root.rotation.y = player.yaw;
  camRig.yaw = Math.PI + player.yaw; // camera starts behind the player
  camRig.target.set(player.x, 1.45, player.z);

  // ---- HUD ----
  let nextTarget = null;
  const hud = mountHud({
    ui, countryName: data.name, subtitle: data.subtitle ?? '', polygon, gate: data.knowledgeToCrossBorder,
    onGlobe: () => onReturnToGlobe(), onSound: () => { audio.start(); hud.toast(audio.toggle() ? 'Sound on' : 'Sound off', 1400); },
  });
  hud.onModal = (open) => input.setEnabled(!open);
  hud.setPois(pois);
  const discovered = () => landmarks.filter((l) => progress.landmarksAnswered.has(l.id)).length;
  function refreshHud() {
    const cost = data.knowledgeToCrossBorder ?? 0;
    hud.setKnowledge(progress.knowledge, progress.crossed ? 1 : Math.min(1, progress.knowledge / cost), progress.crossed ? 'Border crossed ✓ (you can still explore)' : `Needed to sail on: ${cost} Knowledge`, discovered(), landmarks.length, api.extraStatus());
    if (!progress.crossed && progress.canCrossBorder() && data.leadsTo) hud.setSail(`${data.sailLabel ?? `⛵ Sail on to ${data.leadsTo}`} (−${cost} Knowledge)`, doCross);
    else hud.setSail(null);
  }
  function doCross() {
    if (!progress.spendOnBorderCrossing()) return;
    saveCountryProgress(data.id, progress); refreshHud(); audio.ping();
    appendJournalEntry({ title: `Left ${data.name}`, text: data.crossText ?? `You gathered enough knowledge to sail on from ${data.name}.` });
    hud.toast(`You sail on from ${data.name}…`, 2400); input.setEnabled(false); setTimeout(() => onReturnToGlobe(), 1500);
  }

  // ---- discovery / interaction ----
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.9, depthWrite: false });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const glintGeo = new THREE.OctahedronGeometry(0.16, 0), ringGeo = new THREE.RingGeometry(0.85, 1, 32).rotateX(-Math.PI / 2);
  function addGlint(it, height = 2.4) {
    const g = new THREE.Mesh(glintGeo, glintMat); g.position.set(it.x, height, it.z); const r = new THREE.Mesh(ringGeo, ringMat); r.position.set(it.x, 0.06, it.z); r.scale.setScalar(it.reach * 0.8);
    scene.add(g, r); it.glint = g; it.ring = r; it.glintY = height;
  }
  function addInteractable(it) { interactables.push(it); return it; }

  function registerLandmark(lm, { x, z, reach = 2.8, glintY = 2.4, label, faceNpc }) {
    const done = progress.landmarksAnswered.has(lm.id);
    const it = addInteractable({ x, z, reach, id: lm.id, label: label ?? lm.name, done, landmark: true });
    pois.push({ x, z, done: () => progress.landmarksAnswered.has(lm.id), shown: () => progress.landmarksAnswered.has(lm.id) || Math.hypot(player.x - x, player.z - z) < 40 });
    if (!done) addGlint(it, glintY);
    it.onInteract = () => {
      const quiz = () => hud.openQuiz({
        title: lm.name, question: lm.quiz.question, options: lm.quiz.options, correct: lm.quiz.correct, explain: lm.quiz.explain, reward: lm.quiz.reward,
        onCorrect: () => {
          if (progress.answerLandmark(lm.id, lm.quiz.reward)) {
            saveCountryProgress(data.id, progress); appendJournalEntry({ title: lm.journal?.title ?? lm.name, text: lm.journal?.text ?? lm.quiz.explain });
            hud.addJournal(lm.journal?.title ?? lm.name, lm.journal?.text ?? lm.quiz.explain); hud.pulseKnowledge(); audio.ping();
            it.done = true; it.glint?.removeFromParent(); it.ring?.removeFromParent(); refreshHud();
          }
        },
      });
      if (it.done) { const rv = typeof lm.revisit === 'function' ? lm.revisit() : [lm.revisit ?? 'You have already learned what this place has to teach.']; hud.openDialog({ speaker: lm.npcName ?? lm.name, lines: rv, onDone: lm.onRevisit }); return; }
      if (lm.intro?.length) hud.openDialog({ speaker: lm.npcName ?? lm.name, lines: lm.intro, onDone: quiz }); else quiz();
    };
    return it;
  }

  let current = null;
  function findInteractable() {
    let best = null, bs = 1e9; const fx = camRig.forward.x, fz = camRig.forward.z; // interact with what the crosshair is looking toward
    for (const o of interactables) {
      if (o.hidden) continue; const dx = o.x - player.x, dz = o.z - player.z, d = Math.hypot(dx, dz); if (d > o.reach) continue;
      const facing = d < 1.2 ? 1 : (dx * fx + dz * fz) / d; if (facing < -0.25) continue;
      const score = d - facing * 1.2; if (score < bs) { bs = score; best = o; }
    }
    return best;
  }

  // footstep dust: a small pool of soft puffs kicked up while moving
  const dustTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const dustCol = new THREE.Color(data.dust ?? (data.climate > 0.75 ? 0xd9bd8a : 0xb9b29a));
  const puffs = Array.from({ length: 28 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: dustCol, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; scene.add(sp); return { sp, life: 0, max: 1, vy: 0 }; });
  let dustAcc = 0;
  function updateDust(dt) {
    dustAcc += dt * player.speed;
    while (dustAcc > 1.1 && player.speed > 1.5) { dustAcc -= 1.1; const q = puffs.find((u) => u.life <= 0); if (!q) break; q.life = q.max = 0.7 + Math.random() * 0.3; q.vy = 0.3 + Math.random() * 0.3; q.sp.position.set(player.x - Math.sin(player.yaw) * 0.3 + (Math.random() - 0.5) * 0.3, 0.12, player.z - Math.cos(player.yaw) * 0.3 + (Math.random() - 0.5) * 0.3); q.sp.visible = true; }
    for (const q of puffs) { if (q.life <= 0) continue; q.life -= dt; const k = 1 - q.life / q.max; q.sp.position.y += q.vy * dt; q.sp.scale.setScalar(0.25 + k * 0.7); q.sp.material.opacity = Math.max(0, (1 - k) * 0.38); if (q.life <= 0) q.sp.visible = false; }
  }
  // ---- loop ----
  const clock = new THREE.Clock(); let raf, time = 0, stepPhase = 0, hudT = 0;
  const f = new THREE.Vector3(), r = new THREE.Vector3(), tmpPos = { x: 0, z: 0 };
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), window.__gqMaxDt || 0.05); time += dt; input.poll();
    // movement (camera-relative)
    const m = frozen ? { x: 0, y: 0 } : input.move, len = Math.hypot(m.x, m.y); let tx = 0, tz = 0;
    if (len > 0.01) { const nx = m.x / Math.max(1, len), ny = m.y / Math.max(1, len); f.copy(camRig.forward); r.copy(camRig.right); tx = f.x * ny + r.x * nx; tz = f.z * ny + r.z * nx; }
    const top = input.sprint && len > 0.1 ? SPRINT : WALK, a = Math.min(1, dt * 10);
    player.vx += (tx * top - player.vx) * a; player.vz += (tz * top - player.vz) * a;
    tmpPos.x = player.x + player.vx * dt; tmpPos.z = player.z + player.vz * dt;
    resolveCircle(tmpPos, RADIUS, colliders); constrainToPolygon(tmpPos, RADIUS + 0.3, polygon);
    player.x = tmpPos.x; player.z = tmpPos.z; player.speed = Math.hypot(player.vx, player.vz);
    if (player.speed > 0.4) { const want = Math.atan2(player.vx, player.vz); let d = want - player.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); player.yaw += d * Math.min(1, dt * 12); }
    fig.root.position.set(player.x, 0, player.z); fig.root.rotation.y = player.yaw; fig.update(dt, player.speed); updateDust(dt);
    const prevPhase = Math.floor(fig.phase / Math.PI); stepPhase = prevPhase; if (fig._lastStep !== prevPhase && player.speed > 1) audio.step(player.speed > 5); fig._lastStep = prevPhase;

    if (cinematic) cinematic(dt, camera); else camRig.update(dt, player, input, input.locked);
    sun.position.set(player.x + 22, 38, player.z + 14); sun.target.position.set(player.x, 0, player.z);

    // interaction
    current = hud.isModalOpen() || frozen ? null : findInteractable();
    hud.setPrompt(current ? (current.done && current.landmark ? `${current.label} (revisit)` : current.label) : null);
    if (input.was('interact') && current && !hud.isModalOpen()) current.onInteract();
    if (input.was('globe')) onReturnToGlobe();
    if (input.was('journal')) hud.toggleJournal();
    if (input.was('sound')) { audio.start(); hud.toast(audio.toggle() ? 'Sound on' : 'Sound off', 1400); }
    if (input.was('map')) hud.root.querySelector('.gq-mapbox').classList.toggle('big');
    if (input.was('hint')) { const custom = hintProviders.map((h) => h()).find(Boolean); if (custom) hud.toast(`Hint: ${custom}`, 7000); else { const next = landmarks.find((l) => !progress.landmarksAnswered.has(l.id)); hud.toast(next ? `Hint: ${next.hint ?? 'Keep exploring. Look for the glimmer of gold.'}` : 'You have found everything here. Time to sail on.', 6000); } }
    if (input.drag || input.keys.size) audio.start();

    for (const u of updaters) u(dt, time, player);
    interactables.forEach((it) => { if (it.glint) { it.glint.position.y = it.glintY + Math.sin(time * 2 + it.x) * 0.12; it.glint.rotation.y = time * 1.5; it.ring.material.opacity = 0.3 + Math.sin(time * 2.4) * 0.12; } });

    hudT += dt; hud.reveal(player.x, player.z);
    if (hudT > 0.15) { hudT = 0; hud.drawMap(player, camRig.yaw); audio.setCoast(THREE.MathUtils.clamp(1 - distanceToEdge(player.x, player.z, polygon) / 22, 0, 1), 0.15); }
    input.endFrame(); renderer.render(scene, camera);
  }

  const onResize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); };
  addEventListener('resize', onResize);
  const click = () => audio.start(); renderer.domElement.addEventListener('pointerdown', click);

  const api = {
    scene, THREE, polygon, S, toWorld, colliders, updaters, interactables, player, camRig, hud, progress, fig, input,
    addInteractable, registerLandmark, addGlint, insidePolygon: (x, z) => pointInPolygon(x, z, polygon),
    start() { refreshHud(); if (progress.knowledge || discovered()) landmarks.filter((l) => progress.landmarksAnswered.has(l.id)).forEach((l) => hud.addJournal(l.journal?.title ?? l.name, l.journal?.text ?? l.quiz.explain)); frame(); hud.toast(data.arriveText ?? `You arrive in ${data.name}.`, 5000); },
    teleport(x, z) { player.x = x; player.z = z; },
    camera, scene, renderer, audio, hintProviders, extraStatus: () => '',
    setFrozen(v) { frozen = v; if (v) { player.vx = player.vz = 0; } }, setCinematic(fn) { cinematic = fn; if (!fn) { camRig.target.set(player.x, 1.45, player.z); } },
    flag: (k) => progress.flags[k], setFlag(k, v = true) { progress.flags[k] = v; saveCountryProgress(data.id, progress); },
    save() { saveCountryProgress(data.id, progress); }, refresh: refreshHud,
    addPoi(p) { pois.push(p); },
    note(title, text) { appendJournalEntry({ title, text }); hud.addJournal(title, text); hud.toast(`Journal updated: ${title}`, 3600); audio.ping(); },
    grant(n, title, text) { progress.knowledge += n; saveCountryProgress(data.id, progress); if (title) { appendJournalEntry({ title, text }); hud.addJournal(title, text); } hud.pulseKnowledge(); audio.ping(); refreshHud(); },
    dispose() { window.removeEventListener('keyup', onPauseKey); pauseEl?.remove(); cancelAnimationFrame(raf); removeEventListener('resize', onResize); renderer.domElement.removeEventListener('pointerdown', click); input.dispose(); audio.dispose(); hud.dispose(); renderer.dispose(); renderer.domElement.remove(); },
  };
  return api;
}
