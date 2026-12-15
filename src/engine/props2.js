import * as THREE from 'three';
import { pointInPolygon } from './collision.js';

// Extra scenery for denser, more lived-in maps: small instanced detail plus a few hand-placed structures.
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.85, metalness: o.m ?? 0, flatShading: o.flat ?? true, ...(o.extra || {}) });
const sh = (m) => { m.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return m; };
const box = (w, h, d, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color)); m.position.set(x, y, z); return m; };

export function buildBushes(ex, rng, sc, n = 90) {
  const d = new THREE.Object3D(), col = new THREE.Color(), m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.55, 0), std(0xffffff), n); m.castShadow = m.receiveShadow = true; let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const p = sc.pick(1.8); if (!p) continue; const s = 0.6 + rng() * 0.9; d.position.set(p[0], 0.28 * s, p[1]); d.scale.set(s * 1.2, s * 0.8, s); d.rotation.y = rng() * 6; d.updateMatrix(); m.setMatrixAt(k, d.matrix); m.setColorAt(k, col.setHSL(0.25 + rng() * 0.08, 0.42, 0.2 + rng() * 0.1)); k++; }
  m.count = k; ex.scene.add(m);
}

export function buildFlowers(ex, rng, sc, n = 320) {
  const d = new THREE.Object3D(), col = new THREE.Color(), pal = [0xf4f0e2, 0xf2d24a, 0xb48be0, 0xe9758a], m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 5, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), n); let k = 0;
  for (let i = 0; i < n * 2 && k < n; i++) { const p = sc.pick(2); if (!p) continue; const cx = p[0], cz = p[1], c = pal[Math.floor(rng() * pal.length)]; for (let j = 0; j < 3 && k < n; j++) { d.position.set(cx + (rng() - 0.5) * 1.1, 0.16, cz + (rng() - 0.5) * 1.1); d.scale.setScalar(0.8 + rng() * 0.6); d.updateMatrix(); m.setMatrixAt(k, d.matrix); m.setColorAt(k, col.set(c)); k++; } }
  m.count = k; ex.scene.add(m);
}

// reeds along the shoreline
export function buildReeds(ex, rng, n = 140) {
  const P = ex.polygon, d = new THREE.Object3D(), m = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 1.1, 4), std(0x8a8a4a), n * 3); let k = 0;
  for (let i = 0; i < n; i++) {
    const e = Math.floor(rng() * P.length), a = P[e], b = P[(e + 1) % P.length], t = rng(), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, s = pointInPolygon(x + nx, z + nz, P) ? 1 : -1;
    for (let j = 0; j < 3; j++) { d.position.set(x + s * nx * (0.6 + rng() * 0.5) + (rng() - 0.5) * 0.4, 0.5, z + s * nz * (0.6 + rng() * 0.5) + (rng() - 0.5) * 0.4); d.rotation.set((rng() - 0.5) * 0.3, 0, (rng() - 0.5) * 0.3); d.scale.set(1, 0.7 + rng() * 0.8, 1); d.updateMatrix(); m.setMatrixAt(k++, d.matrix); }
  }
  m.count = k; ex.scene.add(m);
}

export function buildFence(ex, pts, { rails = 2, color = 0x6b4f33 } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i]; const post = box(0.14, 1.1, 0.14, color, x, 0.55, z); g.add(post); ex.colliders.push({ x, z, r: 0.18 });
    const nx = pts[i + 1]; if (!nx) continue; const dx = nx[0] - x, dz = nx[1] - z, L = Math.hypot(dx, dz), steps = Math.ceil(L / 1.4);
    for (let s = 1; s < steps; s++) { const px = x + dx * s / steps, pz = z + dz * s / steps; g.add(box(0.1, 1.0, 0.1, color, px, 0.5, pz)); ex.colliders.push({ x: px, z: pz, r: 0.14 }); }
    for (let r = 0; r < rails; r++) { const rail = box(0.07, 0.07, L, color, (x + nx[0]) / 2, 0.45 + r * 0.38, (z + nx[1]) / 2); rail.rotation.y = Math.atan2(dx, dz); g.add(rail); }
  }
  ex.scene.add(sh(g)); return g;
  function nz(n, z0) { return n[1] - z0; }
}

export function buildHaystack(ex, x, z, s = 1) {
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(1 * s, 1.15 * s, 0.9 * s, 10), std(0xc9a85a)); b.position.y = 0.45 * s; const t = new THREE.Mesh(new THREE.ConeGeometry(1.05 * s, 1.1 * s, 10), std(0xb89848)); t.position.y = 1.4 * s; g.add(b, t); g.position.set(x, 0, z); ex.scene.add(sh(g)); ex.colliders.push({ x, z, r: 1.05 * s }); return g;
}

export function buildWell(ex, x, z) {
  const g = new THREE.Group(); const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.8, 12), std(0x8d8f92)); ring.position.y = 0.4; const water = new THREE.Mesh(new THREE.CircleGeometry(0.6, 12), std(0x24475a, { flat: false })); water.rotation.x = -Math.PI / 2; water.position.y = 0.72;
  g.add(ring, water, box(0.12, 1.8, 0.12, 0x5a4128, -0.7, 1.2, 0), box(0.12, 1.8, 0.12, 0x5a4128, 0.7, 1.2, 0), box(1.7, 0.1, 0.16, 0x5a4128, 0, 2.1, 0)); g.position.set(x, 0, z); ex.scene.add(sh(g)); ex.colliders.push({ x, z, r: 0.95 }); return g;
}

export function buildCampfire(ex, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), std(0x7b7d80)); const a = i / 8 * Math.PI * 2; s.position.set(Math.cos(a) * 0.7, 0.12, Math.sin(a) * 0.7); g.add(s); }
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 5), std(0x4a3320)); l.rotation.z = Math.PI / 2.4; l.rotation.y = i * 1.57; l.position.y = 0.2; g.add(l); }
  const fm = new THREE.MeshBasicMaterial({ color: 0xffa733, transparent: true, opacity: 0.85 }), flames = [0, 1, 2].map((i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.25 - i * 0.05, 0.9 + i * 0.2, 6), fm); f.position.set((i - 1) * 0.12, 0.6, 0); g.add(f); return f; });
  const light = new THREE.PointLight(0xff9a3c, 14, 9, 2); light.position.y = 1; g.add(light); ex.scene.add(sh(g)); ex.colliders.push({ x, z, r: 0.8 });
  ex.updaters.push((dt, t) => { flames.forEach((f, i) => { f.scale.set(1, 0.85 + Math.sin(t * 9 + i * 2) * 0.2, 1); }); light.intensity = 12 + Math.sin(t * 11) * 2.2 + Math.sin(t * 17) * 1.2; });
  return g;
}

// wooden jetty with a rowing boat
export function buildJetty(ex, x, z, rot, len = 7) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  for (let i = 0; i < len; i++) { g.add(box(2, 0.1, 0.36, 0x7a5a3a, 0, 0.12, i * 0.4 - 0.2 + i * 0.0)); }
  const planks = new THREE.Group(); for (let i = 0; i < len * 2; i++) planks.add(box(1.8, 0.08, 0.34, i % 2 ? 0x7a5a3a : 0x6b4e30, 0, 0.14, i * 0.4)); g.add(planks);
  for (let i = 0; i < 4; i++) { g.add(box(0.16, 1.4, 0.16, 0x4a3320, -0.95, -0.2, i * 2.2)); g.add(box(0.16, 1.4, 0.16, 0x4a3320, 0.95, -0.2, i * 2.2)); }
  const boat = new THREE.Group(); const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.5, 3.4, 8, 1, true, Math.PI / 2, Math.PI), std(0x6e4a2c)); hull.material.side = THREE.DoubleSide; hull.rotation.set(Math.PI / 2, 0, 0); boat.add(hull);
  boat.position.set(1.7, -0.45, len * 0.5); boat.scale.set(0.8, 0.6, 0.8); g.add(boat);
  ex.updaters.push((dt, t) => { boat.position.y = -0.45 + Math.sin(t * 1.3) * 0.04; boat.rotation.z = Math.sin(t * 0.9) * 0.03; });
  ex.scene.add(sh(g)); return g;
}

// carver's lean-to: bench, barrels and a half-finished runestone slab
export function buildLeanTo(ex, x, z, rot) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  g.add(box(4, 0.2, 0.15, 0x4a3320, 0, 2.3, -1.6)); const roof = box(4.6, 0.12, 3.4, 0x9a8648, 0, 2.4, -0.2); roof.rotation.x = 0.12; g.add(roof);
  [-2, 2].forEach((s) => g.add(box(0.18, 2.4, 0.18, 0x4a3320, s, 1.2, 1.3))); [-2, 2].forEach((s) => g.add(box(0.18, 2.2, 0.18, 0x4a3320, s, 1.1, -1.6)));
  g.add(box(2.6, 0.12, 0.9, 0x6b4a2e, 0, 0.85, -0.7), box(0.14, 0.85, 0.14, 0x4a3320, -1.2, 0.42, -0.4), box(0.14, 0.85, 0.14, 0x4a3320, 1.2, 0.42, -0.4), box(0.14, 0.85, 0.14, 0x4a3320, -1.2, 0.42, -1), box(0.14, 0.85, 0.14, 0x4a3320, 1.2, 0.42, -1));
  g.add(box(0.7, 0.08, 0.4, 0x8d8f92, -0.5, 0.95, -0.7)); const hammer = box(0.08, 0.3, 0.08, 0x4a3320, 0.4, 1.02, -0.6); hammer.rotation.z = 1.2; g.add(hammer, box(0.18, 0.1, 0.1, 0x6d6f70, 0.58, 1.1, -0.6));
  for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.8, 10), std(0x6a4a2c)); b.position.set(1.7 + i * 0.5, 0.4, 1.9 - i * 0.7); g.add(b); }
  const slab = box(0.8, 1.5, 0.3, 0x8d8f92, -2.8, 0.75, 1.4); slab.rotation.z = -0.08; g.add(slab);
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, hx: 2.4, hz: 1.9, rot }); return g;
}

export function buildCairn(ex, x, z) {
  const g = new THREE.Group(); [[0, 0, 0.6], [0.7, 0.2, 0.42], [-0.6, 0.3, 0.45], [0.1, -0.7, 0.4], [0.1, 0.1, 0.4]].forEach(([dx, dz, r], i) => { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), std(0x7b7d80)); s.position.set(dx, r * (i === 4 ? 1.6 : 0.5), dz); s.rotation.set(i, i * 2, 0); g.add(s); });
  g.position.set(x, 0, z); ex.scene.add(sh(g)); ex.colliders.push({ x, z, r: 0.95 }); return g;
}

// one great oak: a conspicuous landmark for the clue trail
export function buildOak(ex, x, z, s = 1.9) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.34 * s, 0.55 * s, 2.6 * s, 8), std(0x5a4128)); trunk.position.y = 1.3 * s; g.add(trunk);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.2 * s, 1 * s, 5), std(0x5a4128)); const a = i * 1.57 + 0.4; r.position.set(Math.cos(a) * 0.5 * s, 0.35 * s, Math.sin(a) * 0.5 * s); r.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); g.add(r); }
  const lm = std(0x6f8f3a); [[0, 3.6, 0, 2.4], [1.6, 3.2, 0.5, 1.7], [-1.5, 3.3, -0.4, 1.8], [0.2, 4.6, 0.4, 1.6], [0.3, 3.2, -1.5, 1.6]].forEach(([dx, dy, dz, r]) => { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), lm); c.position.set(dx * s, dy * s, dz * s); g.add(c); });
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, r: 0.75 * s }); return g;
}

// the Danevirke gate and watchtower
export function buildGate(ex, x, z, rot, span = 5) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  [-1, 1].forEach((s) => { g.add(box(0.7, 4.4, 0.7, 0x4a3320, s * span / 2, 2.2, 0)); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.7, 4), std(0x4a3320)); cap.position.set(s * span / 2, 4.75, 0); cap.rotation.y = Math.PI / 4; g.add(cap); });
  g.add(box(span + 0.7, 0.5, 0.6, 0x5a4128, 0, 4.2, 0));
  ex.scene.add(sh(g)); ex.colliders.push({ x: x + Math.cos(rot) * span / 2, z: z - Math.sin(rot) * span / 2, r: 0.5 }, { x: x - Math.cos(rot) * span / 2, z: z + Math.sin(rot) * span / 2, r: 0.5 }); return g;
}

export function buildWatchTower(ex, x, z, rot) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(box(0.28, 5.2, 0.28, 0x4a3320, a * 1.2, 2.6, b * 1.2)));
  g.add(box(3.1, 0.2, 3.1, 0x6b4a2e, 0, 4.6, 0)); [[0, 1.45], [0, -1.45]].forEach(([a, b]) => g.add(box(3, 0.8, 0.14, 0x6b4a2e, a, 5.1, b))); [[1.45, 0], [-1.45, 0]].forEach(([a, b]) => g.add(box(0.14, 0.8, 3, 0x6b4a2e, a, 5.1, b)));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.4, 4), std(0x9a8648)); roof.position.y = 6.6; roof.rotation.y = Math.PI / 4; g.add(roof); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(box(0.14, 2, 0.14, 0x4a3320, a * 1.3, 5.6, b * 1.3)));
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, hx: 1.4, hz: 1.4, rot }); return g;
}

export function buildBanner(ex, x, z, color = 0x8a2f2a, h = 4.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.add(box(0.1, h, 0.1, 0x4a3320, 0, h / 2, 0));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9, 8, 1), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.9 })); flag.position.set(0.75, h - 0.6, 0); g.add(flag);
  const pos = flag.geometry.attributes.position, base = Float32Array.from(pos.array);
  ex.updaters.push((dt, t) => { for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(base[i * 3] * 3 - t * 5) * 0.08 * (base[i * 3] + 0.7)); pos.needsUpdate = true; });
  ex.scene.add(sh(g)); return g;
}

// the broken runestone: a jagged stump, plus a fitting top piece and paint that appear once repaired
export function buildBrokenStone(ex, x, z, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const grey = std(0x8d8f92, { r: 0.95 });
  const stump = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 0.45), grey); stump.position.y = 0.7; g.add(stump);
  const jag = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.35, 4), grey); jag.position.set(0.25, 1.4, 0); jag.rotation.set(0, 0.7, 0.18); g.add(jag);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.15, 0.16, 7), std(0x6d6f70)); base.position.y = 0.08; g.add(base);
  const top = new THREE.Group(); top.visible = false; top.position.y = 1.3;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.45), grey); cap.position.y = 0.62; const peak = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.5, 4), grey); peak.position.y = 1.5; peak.rotation.y = Math.PI / 4; peak.scale.z = 0.5; top.add(cap, peak); g.add(top);
  const dark = std(0x2a2d30), red = std(0x9a3a30), white = std(0xe8e2d0), paint = new THREE.Group(); paint.visible = false;
  for (let i = 0; i < 6; i++) { const y = 0.3 + i * 0.4; const band = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.03), i % 3 === 0 ? red : i % 3 === 1 ? white : dark); band.position.set(0, y, 0.24); paint.add(band); for (let k = 0; k < 4; k++) { const rn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.03), i % 2 ? dark : red); rn.position.set(-0.33 + k * 0.22, y + 0.15, 0.25); rn.rotation.z = k % 2 ? 0.5 : -0.4; paint.add(rn); } }
  g.add(paint); sh(g); ex.scene.add(g); ex.colliders.push({ x, z, r: 0.9 });
  let fix = 0, dir = 0;
  ex.updaters.push((dt) => { if (!dir) return; fix = Math.min(1, fix + dt * 0.9); const e = 1 - Math.pow(1 - fix, 3); top.position.y = 1.3 + (1 - e) * 2.2; if (fix >= 1) { dir = 0; paint.visible = true; stump.material = grey; } });
  return { group: g, repair() { top.visible = true; top.position.y = 3.5; fix = 0; dir = 1; }, isRepaired: () => fix >= 1 };
}

// ring of peaks beyond the 'mountain' edges of a country outline
export function buildMountains(ex, rng, edgeIdx, { snow = true, rock = 0x6d7480, h = 1 } = {}) {
  const P = ex.polygon, cx = P.reduce((a, p) => a + p[0], 0) / P.length, cz = P.reduce((a, p) => a + p[1], 0) / P.length;
  edgeIdx.forEach((e) => {
    const a = P[e], b = P[(e + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L; let nx = -tz, nz = tx; if (nx * (cx - a[0]) + nz * (cz - a[1]) > 0) { nx = -nx; nz = -nz; }
    for (let d = -4; d < L + 4; d += 4 + rng() * 4) for (let row = 0; row < 2; row++) {
      const off = 6 + row * 11 + rng() * 6, r = 6 + rng() * 6 + row * 2, ht = (16 + rng() * 16 + row * 8) * h, x = a[0] + tx * d + nx * off, z = a[1] + tz * d + nz * off;
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, ht, 6 + Math.floor(rng() * 3)), std(rock)); m.position.y = ht / 2 - 0.5; m.rotation.y = rng() * 6; g.add(m);
      if (snow) { const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, ht * 0.42, 7), std(0xf2f5f8, { r: 1 })); cap.position.y = ht - ht * 0.21 - 0.5; cap.rotation.y = m.rotation.y; g.add(cap); }
      g.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); ex.scene.add(g);
    }
  });
}

// a short run of border posts for a 'land' edge
export function buildBorderPosts(ex, edge, { color = 0x6b4f33 } = {}) {
  const P = ex.polygon, a = P[edge], b = P[(edge + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), cx = P.reduce((s, p) => s + p[0], 0) / P.length, cz = P.reduce((s, p) => s + p[1], 0) / P.length;
  let nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; if (nx * (cx - a[0]) + nz * (cz - a[1]) < 0) { nx = -nx; nz = -nz; }
  for (let d = 0.5; d < L; d += 2.4) { const x = a[0] + (b[0] - a[0]) * d / L + nx * 0.8, z = a[1] + (b[1] - a[1]) * d / L + nz * 0.8; const post = box(0.2, 1.7, 0.2, color, x, 0.85, z); const top = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 4), std(0xb89848)); top.position.set(x, 1.85, z); ex.scene.add(sh(post), sh(top)); }
}

export function buildMarketStalls(ex, x, z, rot = 0, n = 4) {
  const cols = [0xb8472d, 0x2f6f8c, 0xd0a23c, 0x6a8c3a];
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(), px = x + (i - (n - 1) / 2) * 4.2, c = cols[i % cols.length]; g.position.set(0, 0, 0);
    [-1.1, 1.1].forEach((dx) => g.add(box(0.12, 2.1, 0.12, 0x4a3320, px + dx, 1.05, z - 0.8))); [-1.1, 1.1].forEach((dx) => g.add(box(0.12, 1.7, 0.12, 0x4a3320, px + dx, 0.85, z + 0.8)));
    const awning = box(2.8, 0.1, 2.1, c, px, 2.0, z); awning.rotation.x = 0.16; g.add(awning, box(2.4, 0.8, 0.9, 0x6b4a2e, px, 0.4, z + 0.2));
    for (let k = 0; k < 4; k++) g.add(box(0.4, 0.25, 0.35, [0xc9b27a, 0x8a5a3a, 0xa8a8a8, 0x7a4a6a][k], px - 0.9 + k * 0.6, 0.93, z + 0.2));
    ex.scene.add(sh(g)); ex.colliders.push({ x: px, z: z + 0.2, hx: 1.3, hz: 0.55, rot: 0 });
  }
}

export function buildDryingRacks(ex, x, z, rot = 0, n = 3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  for (let i = 0; i < n; i++) { const px = i * 3; g.add(box(0.12, 2.0, 0.12, 0x4a3320, px, 1, 0), box(0.12, 2.0, 0.12, 0x4a3320, px + 2.4, 1, 0), box(2.5, 0.1, 0.1, 0x5a4128, px + 1.2, 1.9, 0)); for (let k = 0; k < 5; k++) g.add(box(0.14, 0.7, 0.05, k % 2 ? 0xb8b0a0 : 0x8a6a4a, px + 0.3 + k * 0.45, 1.5, 0)); }
  ex.scene.add(sh(g)); return g;
}

// a ring of standing runestones
export function buildStoneRing(ex, build, x, z, r = 4.2, n = 7) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; build(x + Math.cos(a) * r, z + Math.sin(a) * r, { h: 1.3 + (i % 3) * 0.45, w: 0.8, rot: -a + Math.PI / 2 }); } }
