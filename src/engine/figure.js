import * as THREE from 'three';
import { enableShadows } from '../shared/toyMaterial.js';

const mat = (color, r = 0.7, m = 0.05) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, flatShading: true });

/**
 * Articulated action-figure character (separate pivoting limbs), about 1.8 m tall.
 * Forward is +Z. options: tunic, trousers, accent, skin, hair, helmet (bool), staff (bool), shield (bool)
 */
export function buildFigure(o = {}) {
  const { tunic = 0x7a2f2a, trousers = 0x4a3f33, accent = 0xc9a24a, skin = 0xd9a77e, hair = 0x6b4a2b, helmet = true, staff = false, shield = true, shieldColor = 0x8a2f2a } = o;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const iron = mat(0x8c9097, 0.4, 0.7), leather = mat(0x4b3626), cloth = mat(tunic), pants = mat(trousers), skinM = mat(skin, 0.8, 0), hairM = mat(hair, 0.9, 0), gold = mat(accent, 0.35, 0.5);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.27), cloth); torso.position.y = 1.22; body.add(torso);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.26, 8), cloth); skirt.position.y = 0.93; body.add(skirt);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.29), leather); belt.position.y = 1.02; body.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.02), gold); buckle.position.set(0, 1.02, 0.15); body.add(buckle);
  const mail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.29), iron); mail.position.y = 1.4; mail.visible = !!helmet; body.add(mail); // mail shoulders on warriors only

  const headG = new THREE.Group(); headG.position.y = 1.58; body.add(headG);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), skinM); head.position.y = 0.06; headG.add(head);
  const beard = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.1), hairM); beard.position.set(0, -0.02, 0.07); headG.add(beard);
  [-1, 1].forEach((sx) => { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 5), mat(0x15110d, 0.5, 0)); eye.position.set(sx * 0.05, 0.08, 0.118); headG.add(eye); const brow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), hairM); brow.position.set(sx * 0.05, 0.108, 0.118); headG.add(brow); });
  const nz = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.04, 0.03), skinM); nz.position.set(0, 0.05, 0.13); headG.add(nz);
  if (helmet) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), iron); cap.position.y = 0.1; headG.add(cap);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.016, 6, 16), gold); rim.rotation.x = Math.PI / 2; rim.position.y = 0.1; headG.add(rim);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.1, 0.02), iron); nose.position.set(0, 0.04, 0.14); headG.add(nose); // plain iron cap, no horns
  } else {
    const hr = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), hairM); hr.position.y = 0.09; headG.add(hr);
  }

  const mkLimb = (x, y, len, r, m, parent) => {
    const piv = new THREE.Group(); piv.position.set(x, y, 0);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(r, len - r * 2, 4, 8), m); limb.position.y = -len / 2; piv.add(limb); parent.add(piv); return piv;
  };
  const armL = mkLimb(-0.29, 1.42, 0.56, 0.06, cloth, body), armR = mkLimb(0.29, 1.42, 0.56, 0.06, cloth, body);
  [armL, armR].forEach((a) => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), skinM); h.position.y = -0.58; a.add(h); const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 8), leather); cuff.position.y = -0.46; a.add(cuff); });
  const legL = mkLimb(-0.11, 0.9, 0.82, 0.085, pants, body), legR = mkLimb(0.11, 0.9, 0.82, 0.085, pants, body);
  [legL, legR].forEach((l) => { const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), leather); boot.position.set(0, -0.8, 0.04); l.add(boot); const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.2, 8), leather); wrap.position.y = -0.62; l.add(wrap); });

  let shieldG = null;
  if (shield) {
    const sh = shieldG = new THREE.Group(); sh.position.set(0, 1.25, -0.2); body.add(sh);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), mat(shieldColor, 0.6)); disc.rotation.x = Math.PI / 2; sh.add(disc);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), iron); boss.position.z = -0.03; sh.add(boss);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 6, 24), gold); sh.add(ring);
  }
  if (helmet) { // belt axe
    const ax = new THREE.Group(); ax.position.set(0.25, 0.98, 0.03); ax.rotation.z = 0.15; body.add(ax);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 6), leather); h.position.y = -0.18; ax.add(h);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.14), iron); hd.position.set(0, -0.02, 0.05); ax.add(hd);
  }
  if (staff) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.9, 6), leather); s.position.set(0.02, -0.18, 0.05); armR.add(s); armR.rotation.x = -0.25;
  }

  enableShadows(root);
  const f = { root, headG, armL, armR, legL, legR, body, phase: 0, speed: 0, base: { armR: staff ? -0.25 : 0 },
    update(dt, speed) {
      const k = Math.min(1, speed / 3.2); f.phase += dt * (3 + speed * 1.6);
      const s = Math.sin(f.phase), amp = 0.85 * Math.min(1, speed / 2);
      legL.rotation.x = s * amp; legR.rotation.x = -s * amp;
      armL.rotation.x = -s * amp * 0.7; armR.rotation.x = f.base.armR + (staff ? 0 : s * amp * 0.7);
      body.position.y = Math.abs(Math.cos(f.phase)) * 0.05 * k + (speed < 0.2 ? Math.sin(f.phase * 0.35) * 0.006 : 0);
      body.rotation.z = Math.sin(f.phase) * 0.03 * k; body.rotation.x = k * 0.05 * (speed > 4.5 ? 2 : 1);
      f.speed = speed;
    },
    // raise: 0 = slung on the back, 1 = held up in front (shield wall)
    setShield(a) { if (!shieldG) return; shieldG.position.set(0.04 * a, 1.25 - 0.05 * a, -0.2 + 0.52 * a); shieldG.rotation.y = a > 0.5 ? Math.PI : 0; shieldG.rotation.x = -0.1 * a; armL.rotation.x = -1.1 * a + armL.rotation.x * (1 - a); },
    lookAt(yawOffset) { headG.rotation.y = THREE.MathUtils.clamp(yawOffset, -1, 1); },
  };
  return f;
}
