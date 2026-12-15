import * as THREE from 'three';
import { toyMaterial, enableShadows } from './toyMaterial.js';

export function buildLongship() {
  const g = new THREE.Group();
  const hullMat = toyMaterial(0x8a5a3a);
  const sailMat = toyMaterial(0xe8dcc0, { roughness: 0.55, metalness: 0 });
  const goldMat = toyMaterial(0xd4a24c, { roughness: 0.3, metalness: 0.4 });

  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.1, 6, 16), hullMat);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(1, 0.55, 1);
  hull.position.y = 0.22;
  g.add(hull);

  const prow = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 10, 16, Math.PI * 1.3), goldMat);
  prow.position.set(0.68, 0.32, 0);
  prow.rotation.y = Math.PI / 2;
  prow.rotation.z = 0.4;
  g.add(prow);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 10), hullMat);
  mast.position.set(0, 0.75, 0);
  g.add(mast);
  const sail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.03), sailMat);
  sail.position.set(0, 0.95, 0);
  g.add(sail);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.032), hullMat);
  stripe.position.set(0, 0.95, 0);
  g.add(stripe);

  for (let i = -2; i <= 2; i++) {
    [-0.24, 0.24].forEach((zSide) => {
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 14), i % 2 === 0 ? goldMat : hullMat);
      shield.rotation.z = Math.PI / 2;
      shield.position.set(i * 0.22, 0.28, zSide);
      g.add(shield);
    });
  }

  enableShadows(g);
  g.userData.type = 'character';
  return g;
}
