import * as THREE from 'three';
import { toyMaterial, enableShadows } from './toyMaterial.js';

/** A camel with a rider, facing +X like the longship. Legs and neck are named so the globe can animate them. */
export function buildCaravan() {
  const g = new THREE.Group();
  const fur = toyMaterial(0xc89a5a), dark = toyMaterial(0x8a6238), cloth = toyMaterial(0xb8453a), cream = toyMaterial(0xeadcb8), gold = toyMaterial(0xd4a24c, { roughness: 0.3, metalness: 0.4 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 14), fur); body.rotation.z = Math.PI / 2; body.scale.set(1, 0.85, 0.9); body.position.y = 0.62; g.add(body);
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), fur); hump.position.set(-0.05, 0.9, 0); hump.scale.set(1, 1.1, 0.9); g.add(hump);
  const neck = new THREE.Group(); neck.position.set(0.42, 0.7, 0); neck.name = 'neck'; g.add(neck);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.5, 10), fur); nk.position.set(0.1, 0.22, 0); nk.rotation.z = -0.5; neck.add(nk);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), fur); head.position.set(0.25, 0.46, 0); head.scale.set(1.5, 0.9, 0.9); neck.add(head);
  [-0.05, 0.05].forEach((z) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), toyMaterial(0x222222)); e.position.set(0.32, 0.5, z * 1.6); neck.add(e); });
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.25, 6), dark); tail.position.set(-0.52, 0.6, 0); tail.rotation.z = 0.7; g.add(tail);
  g.userData.legs = [];
  [[0.3, 0.12], [0.3, -0.12], [-0.3, 0.12], [-0.3, -0.12]].forEach(([x, z], i) => {
    const pivot = new THREE.Group(); pivot.position.set(x, 0.5, z);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.5, 8), dark); leg.position.y = -0.25; pivot.add(leg);
    const hoof = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), toyMaterial(0x3a2a1c)); hoof.position.y = -0.5; hoof.scale.set(1.2, 0.6, 1); pivot.add(hoof);
    pivot.userData.phase = i % 3 === 0 ? 0 : Math.PI; g.add(pivot); g.userData.legs.push(pivot);
  });
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.5), cloth); blanket.position.set(-0.05, 0.78, 0); g.add(blanket);
  const rider = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.14, 4, 8), cream); rider.position.set(-0.05, 1.1, 0); g.add(rider);
  const turban = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), cloth); turban.position.set(-0.05, 1.27, 0); g.add(turban);
  const bundle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.14), gold); bundle.position.set(-0.3, 0.86, 0.13); g.add(bundle);
  g.scale.setScalar(0.62);
  enableShadows(g);
  g.userData.type = 'caravan';
  return g;
}

export function animateCaravan(g, t, moving) {
  const k = moving ? 1 : 0.15;
  (g.userData.legs || []).forEach((p) => { p.rotation.z = Math.sin(t * 7 + p.userData.phase) * 0.5 * k; });
  const neck = g.getObjectByName('neck'); if (neck) neck.rotation.z = Math.sin(t * 3.5) * 0.08 * k;
  g.children[0].position.y = 0.62 + Math.abs(Math.sin(t * 7)) * 0.015 * k;
}
