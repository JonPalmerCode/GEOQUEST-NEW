import { buildFigure } from './figure.js';

// Small helpers shared by country scenes.
export function person(ex, opts, [x, z], reach = 0.5) {
  const f = buildFigure(opts); f.root.position.set(x, 0, z); ex.scene.add(f.root); ex.colliders.push({ x, z, r: reach });
  ex.updaters.push((dt, t, p) => { const dx = p.x - x, dz = p.z - z; let d = Math.atan2(dx, dz) - f.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.hypot(dx, dz) < 14) f.root.rotation.y += d * Math.min(1, dt * 3); f.update(dt, 0); const ph = x * 1.7 + z; f.armR.rotation.x += Math.sin(t * 1.3 + ph) * 0.035; f.armL.rotation.x += Math.sin(t * 1.1 + ph + 1) * 0.03; f.body.rotation.y = Math.sin(t * 0.5 + ph) * 0.04; if (Math.hypot(dx, dz) >= 14) f.lookAt(Math.sin(t * 0.35 + ph) * 0.6); else f.lookAt(0); });
  return f;
}

// An optional secret: no marker, only a faint spark when you are close. flag = save key.
export function addSecret(ex, { flag, pos, label, lines, title, text, reward = 5, total = 1, index = 1 }) {
  const { THREE: T, hud } = ex;
  const m = new T.Mesh(new T.OctahedronGeometry(0.12, 0), new T.MeshBasicMaterial({ color: 0xffc977 })); m.position.set(pos[0], 0.5, pos[1]); ex.scene.add(m);
  ex.updaters.push((dt, t, p) => { m.visible = !ex.flag(flag) && Math.hypot(p.x - pos[0], p.z - pos[1]) < 5; m.rotation.y = t * 2; m.position.y = 0.5 + Math.sin(t * 3) * 0.05; });
  ex.addInteractable({
    x: pos[0], z: pos[1], reach: 1.9, label,
    get hidden() { return !!ex.flag(flag) || Math.hypot(ex.player.x - pos[0], ex.player.z - pos[1]) > 3.2; },
    onInteract() { ex.setFlag(flag); hud.openDialog({ speaker: title, lines, onDone: () => { ex.grant(reward, `Secret: ${title}`, text); hud.toast(`Secret found: ${index} of ${total}`, 3600); } }); },
  });
  const prev = ex.extraStatus; ex.extraStatus = () => ` · Secrets ${ex.flag(flag) ? 1 : 0}/${total}`;
  return prev;
}

// Register a country's landmarks from a compact table: { id: [x, z, reach, glintY, label] }
export function autoLandmarks(ex, data, defs) {
  const out = {}; for (const l of data.landmarks) { const d = defs[l.id]; if (!d) { console.warn('[GeoQuest] no placement for landmark', l.id); continue; } out[l.id] = ex.registerLandmark(l, { x: d[0], z: d[1], reach: d[2] ?? 3.6, glintY: d[3] ?? 3, label: d[4] }); } return out;
}

// A captain who sends you into a history battle arena once you know enough. Sets flag `${arena}Done` (written by the arena on return).
export function battleCaptain(ex, { launchArena, arena, pos, label, speaker, lines, doneLines, notReady, ready = true }) {
  const { hud, progress } = ex, flag = arena + 'Done', data = ex.data ?? {};
  ex.addInteractable({ x: pos[0], z: pos[1], reach: 3.6, label, get done() { return !!ex.flag(flag); },
    onInteract() {
      if (ex.flag(flag)) { hud.openDialog({ speaker, lines: doneLines }); return; }
      if (!progress.canTriggerBattle()) { hud.openDialog({ speaker, lines: notReady ?? ['Learn more of this land first, and then come back to me.', `(Knowledge needed: ${progress.data.knowledgeToBattle}. You have ${progress.knowledge}.)`] }); return; }
      hud.openDialog({ speaker, lines, onDone: () => { ex.save(); launchArena?.(arena); } });
    } });
  ex.addPoi({ x: pos[0], z: pos[1], done: () => !!ex.flag(flag), shown: () => progress.canTriggerBattle() || !!ex.flag(flag) });
  ex.hintProviders.push(() => (progress.canTriggerBattle() && !ex.flag(flag) ? `${speaker} is ready to take you into a battle (${label.toLowerCase()}).` : null));
}
