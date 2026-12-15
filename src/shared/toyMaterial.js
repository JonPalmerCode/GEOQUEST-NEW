import * as THREE from 'three';

// Every character/figure in the game -- human, vehicle, whatever comes next
// -- shares this material family so the roster stays visually consistent.
// Action-figure aesthetic: matte, slightly weathered surfaces with a bit of
// metalness for weapons/armor/fittings -- NOT glossy plastic-toy clearcoat.
// Stylised, grounded proportions rather than rounded/chibi ones.

export function toyMaterial(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.6,
    metalness: opts.metalness ?? 0.15,
  });
}

export function metalMaterial(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.35,
    metalness: opts.metalness ?? 0.75,
  });
}

// Every character piece stands on the same small base, like a display
// figure -- this is what keeps the "collectible figure" read consistent
// regardless of what's built on top of it.
export function toyBase(color = 0x2a2a2a, radius = 0.4) {
  const mat = toyMaterial(color, { roughness: 0.7 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.08, 0.06, 24), mat);
  base.position.y = radius * 0.08;
  base.castShadow = true;
  base.receiveShadow = true;
  return base;
}

// Call once after building a character group -- enables shadows on every
// mesh inside it without having to remember to do it per-part.
export function enableShadows(group) {
  group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return group;
}

/**
 * A more articulated humanoid figure -- separate limbs, squarer torso,
 * distinct armor-plate colouring -- used for every warrior/character
 * across battles and country scenes. Replaces the old rounded toy-piece
 * look with something closer to a collectible action figure.
 */
export function buildActionFigure({ bodyColor, armorColor, accentColor = armorColor }) {
  const g = new THREE.Group();
  const body = toyMaterial(bodyColor);
  const armor = metalMaterial(armorColor);
  const accent = metalMaterial(accentColor, { metalness: 0.5 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.06, 24), armor);
  base.position.y = 0.03;
  g.add(base);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.2), body);
  torso.position.y = 0.62;
  g.add(torso);
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.04), armor);
  chestPlate.position.set(0, 0.68, 0.11);
  g.add(chestPlate);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), body);
  head.position.y = 0.98;
  g.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI / 1.7), armor);
  helmet.position.y = 1.02;
  g.add(helmet);

  [-1, 1].forEach((side) => {
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 4, 8), body);
    upperArm.position.set(side * 0.24, 0.66, 0);
    upperArm.rotation.z = side * 0.15;
    g.add(upperArm);
    const lowerArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 4, 8), armor);
    lowerArm.position.set(side * 0.28, 0.42, 0.05);
    lowerArm.rotation.x = -0.3;
    g.add(lowerArm);
  });

  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.36, 4, 10), body);
    leg.position.set(side * 0.1, 0.24, 0);
    g.add(leg);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.16), armor);
    boot.position.set(side * 0.1, 0.05, 0.03);
    g.add(boot);
  });

  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20), accent);
  shield.rotation.z = Math.PI / 2;
  shield.position.set(-0.36, 0.6, 0);
  g.add(shield);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.1, 8), body);
  shaft.position.set(0.4, 0.75, 0);
  shaft.rotation.z = -Math.PI / 2.4;
  g.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), accent);
  tip.position.set(0.78, 1.15, 0);
  tip.rotation.z = -Math.PI / 2.4;
  g.add(tip);

  enableShadows(g);
  return g;
}
