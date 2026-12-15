import { createExplorer, mulberry } from '../engine/explore.js';
import { buildLand, buildSky } from '../engine/props.js';
import { buildGalleon, buildFireship } from '../engine/props3.js';

export const ownUi = true;

// Calais, night of 7 August 1588. The player picks the lanes the fire ships drift down. No galleon actually burns:
// the Armada's own panic breaks its tight anchorage, exactly as it did.
export function buildCountry({ container, ui, data, onExit, onReturnToGlobe }) {
  const ex = createExplorer({ container, ui, data, onReturnToGlobe: onReturnToGlobe ?? (() => onExit?.(false)) });
  const rng = mulberry(1588), { scene, hud, input, THREE: T } = ex;
  hud.root.classList.add('battlemode', 'battling');
  buildSky(scene, { top: 0x04070f, horizon: 0x1a2438, fog: 0.011 });
  scene.children.find((c) => c.isHemisphereLight).color.set(0x4a5878); scene.children.find((c) => c.isHemisphereLight).intensity = 0.55;
  const sun = scene.children.find((c) => c.isDirectionalLight); if (sun) { sun.color.set(0x7e92c8); sun.intensity = 0.55; }
  buildLand(ex, { rng, grass: '#2a3a2a' });
  scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 900) o.material.color.set(0x142a40); });
  const moon = new T.Mesh(new T.CircleGeometry(9, 24), new T.MeshBasicMaterial({ color: 0xdfe8ff, fog: false })); moon.position.set(-70, 60, -180); moon.lookAt(0, 20, 40); scene.add(moon);
  ex.setFrozen(true); ex.fig.root.visible = true; ex.teleport(0, 40); ex.fig.root.rotation.y = Math.PI;

  // the Spanish fleet, anchored tight in rows
  const gal = [], rows = [[-18, 6, 6], [-30, 5, 7], [-42, 4, 7.5]]; let id = 0;
  rows.forEach(([z, n, gap], r) => { for (let i = 0; i < n; i++) { const g = buildGalleon(1 + (id % 3) * 0.08); g.position.set((i - (n - 1) / 2) * gap * 1.3 + (r % 2 ? 3 : 0), -0.4, z + (rng() - 0.5) * 3); g.rotation.y = Math.PI + (rng() - 0.5) * 0.25; scene.add(g); gal.push({ g, home: g.position.clone(), baseY: g.rotation.y, cut: false, cutAt: 0, vx: 0, vz: 0, spin: 0, delay: -1, id: id++ }); } });
  const fires = []; let left = 8, lane = 0, state = 'intro', pt = 0, total = 0, scattered = 0, idle = 0;
  const marker = new T.Mesh(new T.ConeGeometry(0.9, 1.8, 3), new T.MeshBasicMaterial({ color: 0xffc977 })); marker.rotation.x = Math.PI; marker.position.set(0, 2.2, 31); scene.add(marker);
  const guide = new T.Mesh(new T.PlaneGeometry(0.25, 70), new T.MeshBasicMaterial({ color: 0xffc977, transparent: true, opacity: 0.18, depthWrite: false })); guide.rotation.x = -Math.PI / 2; guide.position.set(0, 0.15, -4); scene.add(guide);
  const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const cut = (o, awayX, d = 0) => { if (o.cut) return; o.cut = true; o.cutAt = 0; const side = awayX >= 0 ? 1 : -1; o.vx = side * (1.6 + rng() * 1.8); o.vz = -(0.8 + rng() * 1.6); o.spin = side * (0.15 + rng() * 0.25); scattered++; ex.audio?.ping?.(); };
  const msg = () => hud.battle.set({ meter: scattered / gal.length, key: left > 0 ? `A / D choose a lane · SPACE launches a fire ship (${left} left)` : 'Watch the fleet scatter…', tone: 'warn' });
  hud.battle.show(); hud.battle.set({ title: 'Calais, night of 7 August 1588', msg: 'The Spanish Armada lies at anchor, packed tight. Eight fire ships wait.', meter: 0, key: '', tone: 'warn' });

  const camP = new T.Vector3(0, 24, 58), camL = new T.Vector3(0, 2, -20), wantP = new T.Vector3(), wantL = new T.Vector3();
  let ended = false;
  function end() {
    if (ended) return; ended = true; ex.setCinematic(null); hud.battle.hide(); hud.root.classList.remove('battling');
    ex.note('Fireships at Calais', 'On the night of 7 August 1588 English fire ships drifted into the packed Armada. Not one galleon burned, but many captains cut their anchor cables in panic and the formation broke.');
    const quiz = () => hud.openQuiz({
      title: 'The fire ships', question: 'No Spanish ship was actually burned by the fire ships. So why did the Armada scatter?',
      options: ['The Spaniards feared the fire ships were “hellburners”, explosive ships like those used at Antwerp in 1585, and cut their cables in panic', 'The fire ships fired cannon from close range', 'The fire ships carried plague to the Spanish crews', 'A sudden storm blew the anchored fleet apart'],
      correct: 'The Spaniards feared the fire ships were “hellburners”, explosive ships like those used at Antwerp in 1585, and cut their cables in panic',
      explain: 'The English sent eight burning ships downwind at midnight. The Spanish remembered the explosive “hellburner” ships that had devastated the Spanish at Antwerp in 1585, so many captains cut their anchor cables and fled in the dark. By morning the tight formation was broken, and the English attacked at Gravelines.',
      reward: 0, onClose: () => setTimeout(() => onExit?.(true), 400),
    });
    hud.openDialog({ speaker: 'Calais, 1588', lines: ['Eight ships, loaded with pitch, tar and gunpowder, drift down on the anchored fleet. Not one galleon is set alight. But many captains cut their cables and flee in terror, and by morning the tight formation is broken.', 'At dawn the English attack at Gravelines. A south-westerly wind drives the Armada north, and the long way home round Scotland and Ireland, and the autumn storms, finish what the guns began.'], onDone: quiz });
  }

  const frame = (dt) => {
    pt += dt; total += dt; const k = Math.min(1, dt);
    gal.forEach((o, i) => {
      if (!o.cut) { o.g.position.y = -0.4 + Math.sin(total * 1.1 + i) * 0.12; o.g.rotation.z = Math.sin(total * 0.9 + i * 2) * 0.03; }
      else { o.cutAt += dt; const e = Math.min(1, o.cutAt / 2); o.g.position.x += o.vx * dt * e; o.g.position.z += o.vz * dt * e; o.g.rotation.y += o.spin * dt * e; o.g.position.y = -0.4 + Math.sin(total * 1.4 + i) * 0.2; o.g.rotation.z = Math.sin(total * 1.2 + i) * 0.07; }
      if (o.delay > 0) { o.delay -= dt; if (o.delay <= 0) cut(o, o.g.position.x - 0); }
    });
    // fire ships drift down the chosen lane
    fires.forEach((f) => {
      if (f.dead) return; f.age += dt; f.g.position.z -= 4.8 * dt; f.g.position.x += (f.tide + Math.sin(f.age * 0.7) * 0.3) * dt; f.g.position.y = -0.3 + Math.sin(f.age * 2) * 0.1; f.g.rotation.z = Math.sin(f.age * 1.5) * 0.06; f.g.userData.flicker(total);
      gal.forEach((o) => { if (!o.cut && Math.hypot(o.g.position.x - f.g.position.x, o.g.position.z - f.g.position.z) < 8) { cut(o, o.g.position.x - f.g.position.x); gal.forEach((p) => { if (!p.cut && p.delay < 0 && Math.hypot(p.g.position.x - o.g.position.x, p.g.position.z - o.g.position.z) < 10 && rng() < 0.65) p.delay = 0.6 + rng() * 1.2; }); } });
      if (f.age > 22 || f.g.position.z < -75) { f.dead = true; f.g.removeFromParent(); }
    });
    ex.fig.update(dt, 0);
    if (state === 'intro') { if (pt > 6) { state = 'play'; pt = 0; hud.battle.set({ msg: 'Choose your lane. Let the tide carry the fire ships onto the fleet.' }); msg(); } }
    else if (state === 'play') {
      const dir = (input.keys.has('KeyD') || input.keys.has('ArrowRight') ? 1 : 0) - (input.keys.has('KeyA') || input.keys.has('ArrowLeft') ? 1 : 0); lane = Math.max(-26, Math.min(26, lane + dir * 14 * dt));
      marker.position.x = lane; guide.position.x = lane; marker.visible = guide.visible = left > 0; marker.position.y = 2.2 + Math.sin(total * 4) * 0.2; idle += dt;
      if (left > 0 && input.was('action')) { const g = buildFireship(); g.position.set(lane, -0.3, 30); g.rotation.y = Math.PI; scene.add(g); fires.push({ g, age: 0, tide: -0.15 + rng() * 0.3, dead: false }); left--; idle = 0; ex.audio?.ping?.(); msg(); hud.battle.set({ msg: left ? `Fire ship away! ${left} left.` : 'The last fire ship is away.' }); }
      if (idle > 40 && left > 0 && !fires.some((f) => !f.dead)) { idle = 0; hud.toast('Press SPACE to launch a fire ship down your lane.', 3500); }
      hud.battle.set({ meter: scattered / gal.length });
      const allOut = left === 0 && fires.every((f) => f.dead); if ((allOut && pt > 1) || total > 130) { state = 'tail'; pt = 0; gal.forEach((o) => { if (!o.cut) o.delay = 0.5 + rng() * 3; }); hud.battle.set({ msg: 'The Spanish fleet is scattering in the dark.', key: '', meter: 1 }); }
    } else if (state === 'tail') { hud.battle.set({ meter: scattered / gal.length }); if (pt > 7 || scattered >= gal.length) { if (pt > 5) end(); } }
    // camera
    if (state === 'intro') { const e = sm(pt / 6); wantP.set(0, 24 - e * 18, 58 - e * 12); wantL.set(0, 2, -20); }
    else { const f = fires.filter((x) => !x.dead).pop(); if (f && state === 'play') { wantP.set(f.g.position.x * 0.8, 6, Math.min(40, Math.max(2, f.g.position.z + 18))); wantL.set(f.g.position.x * 0.6, 2.5, f.g.position.z - 22); } else { wantP.set(lane * 0.7, 5.5, 40); wantL.set(lane * 0.4, 2.5, -25); } }
    camP.lerp(wantP, Math.min(1, dt * 2.5)); camL.lerp(wantL, Math.min(1, dt * 2.5)); ex.camera.position.copy(camP); ex.camera.lookAt(camL);
  };
  ex.setCinematic(frame);
  ex.start();
  return { dispose: ex.dispose, explorer: ex };
}
