import { buildFigure } from './figure.js';

// Small helpers shared by country scenes.
export function person(ex, opts, [x, z], reach = 0.5) {
  const f = buildFigure(opts); f.root.position.set(x, 0, z); ex.scene.add(f.root); ex.colliders.push({ x, z, r: reach });
  ex.updaters.push((dt, t, p) => { const dx = p.x - x, dz = p.z - z; let d = Math.atan2(dx, dz) - f.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.hypot(dx, dz) < 14) f.root.rotation.y += d * Math.min(1, dt * 3); f.update(dt, 0); });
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
