import * as THREE from 'three';
import { pointInPolygon, distanceToEdge } from './collision.js';
import { buildLongship } from '../shared/longship.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.85, metalness: o.m ?? 0, flatShading: o.flat ?? true, ...(o.extra || {}) });
const shadow = (m, cast = true, recv = true) => { m.traverse?.((c) => { if (c.isMesh) { c.castShadow = cast; c.receiveShadow = recv; } }); m.castShadow = cast; m.receiveShadow = recv; return m; };

// ---------- sky, sea, land ----------
export function buildSky(scene, { top = 0x6f9bc4, horizon = 0xc9d8de, fog = 0.0075, hills, hillH = 26 } = {}) {
  if (hills !== null) buildHills(scene, hills ?? new THREE.Color(horizon).lerp(new THREE.Color(0x4c6c78), 0.42), hillH);
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#' + new THREE.Color(top).getHexString()); gr.addColorStop(0.62, '#' + new THREE.Color(horizon).getHexString()); gr.addColorStop(1, '#' + new THREE.Color(horizon).getHexString()); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; scene.fog = new THREE.FogExp2(horizon, fog);
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sg = sc.getContext('2d'), rg = sg.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,250,225,1)'); rg.addColorStop(0.12, 'rgba(255,244,200,0.95)'); rg.addColorStop(0.3, 'rgba(255,225,160,0.35)'); rg.addColorStop(1, 'rgba(255,220,150,0)'); sg.fillStyle = rg; sg.fillRect(0, 0, 128, 128);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, fog: false, opacity: 0.9 })); sun.scale.setScalar(110); sun.position.set(190, 250, 120); sun.renderOrder = -1; scene.add(sun);
}

function grassTexture(base, rng, hue = 88, sat = 30) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const l = 0.9 + rng() * 0.3, x = rng() * 256, y = rng() * 256; g.fillStyle = `hsla(${hue + rng() * 30},${sat + rng() * 22}%,${28 + rng() * 22}%,0.35)`; g.fillRect(x, y, 2 + rng() * 3, 2 + rng() * 5 * l); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 7, 1 / 7); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function waveNormalMap(rng) {
  const N = 128, h = new Float32Array(N * N); for (let k = 0; k < 40; k++) { const fx = 1 + Math.floor(rng() * 5), fy = 1 + Math.floor(rng() * 5), ph = rng() * 6.28, a = 0.4 + rng(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] += Math.sin((x * fx + y * fy) / N * 6.2832 + ph) * a; }
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x], i = (y * N + x) * 4; im.data[i] = 128 - dx * 14; im.data[i + 1] = 128 - dy * 14; im.data[i + 2] = 255; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function buildLand(ex, { rng, grass = '#4f7a3e', sand = 0xd8c79a, seaColor = 0x2f607c, hue = 88, sat = 30 } = {}) {
  const { scene, polygon } = ex; const depth = 1.2;
  const shapeOf = (k) => new THREE.Shape(polygon.map(([x, z]) => new THREE.Vector2(x * k, -z * k)));
  const land = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeOf(1), { depth, bevelEnabled: false }), [new THREE.MeshStandardMaterial({ map: grassTexture(grass, rng, hue, sat), roughness: 0.95 }), new THREE.MeshStandardMaterial({ color: 0x5a4a35, roughness: 1, flatShading: true })]);
  land.rotation.x = -Math.PI / 2; land.position.y = -depth; land.receiveShadow = true; scene.add(land);
  const beach = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeOf(1.028), { depth, bevelEnabled: false }), std(sand, { flat: false }));
  beach.rotation.x = -Math.PI / 2; beach.position.y = -depth - 0.06; beach.receiveShadow = true; scene.add(beach);
  const shallows = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeOf(1.12), { depth: 0.05, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x6fb0bd, roughness: 0.3, transparent: true, opacity: 0.8 }));
  shallows.rotation.x = -Math.PI / 2; shallows.position.y = -0.78; scene.add(shallows);
  const nm = waveNormalMap(rng); nm.repeat.set(60, 60);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 1, 1), new THREE.MeshStandardMaterial({ color: seaColor, roughness: 0.18, metalness: 0.25, normalMap: nm, normalScale: new THREE.Vector2(0.55, 0.55) }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.8; scene.add(sea);
  // foam line where the water meets the shore
  const foam = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeOf(1.07), { depth: 0.02, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false }));
  foam.rotation.x = -Math.PI / 2; foam.position.y = -0.74; scene.add(foam);
  ex.updaters.push((dt, t) => { sea.position.y = -0.8 + Math.sin(t * 0.8) * 0.03; nm.offset.set(t * 0.004, t * 0.0027); foam.material.opacity = 0.22 + Math.sin(t * 1.3) * 0.08; foam.scale.setScalar(1 + Math.sin(t * 0.9) * 0.004); });
}

// ---------- scatter helpers ----------
export function makeScatter(ex, rng, avoid, pathPts) {
  const near = (x, z) => avoid.some((a) => Math.hypot(x - a.x, z - a.z) < a.r) || pathPts.some((p) => Math.hypot(x - p.x, z - p.z) < 3.2);
  const xs = ex.polygon.map((p) => p[0]), zs = ex.polygon.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  return {
    pick(minEdge = 3) { for (let i = 0; i < 80; i++) { const x = x0 + rng() * (x1 - x0), z = z0 + rng() * (z1 - z0); if (pointInPolygon(x, z, ex.polygon) && distanceToEdge(x, z, ex.polygon) > minEdge && !near(x, z)) return [x, z]; } return null; },
    near,
  };
}

export function buildTrees(ex, rng, sc, { deciduous = 120, pines = 40, hue = 0.24, light = 0.26 } = {}) {
  const { scene, THREE: T } = ex; const dummy = new T.Object3D();
  const trunkM = std(0x5a4128), leafM = std(0xffffff), pineM = std(0xffffff);
  const make = (n, geo, mat, withColor) => { const m = new T.InstancedMesh(geo, mat, n); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const tr1 = make(deciduous, new T.CylinderGeometry(0.16, 0.24, 1.9, 6), trunkM), can = make(deciduous, new T.IcosahedronGeometry(1.7, 0), leafM);
  const tr2 = make(pines, new T.CylinderGeometry(0.14, 0.2, 1.6, 6), trunkM), cone = make(pines, new T.ConeGeometry(1.4, 4.6, 7), pineM);
  const col = new T.Color(); let nd = 0, np = 0;
  const forest = (x, z) => Math.sin(x * 0.07 + 1) + Math.cos(z * 0.09) + Math.sin((x + z) * 0.05) > 0.2;
  for (let i = 0; i < deciduous * 6 && nd < deciduous; i++) {
    const p = sc.pick(3.5); if (!p || !forest(p[0], p[1])) continue; const s = 0.8 + rng() * 0.7;
    dummy.position.set(p[0], 0.95 * s, p[1]); dummy.scale.set(s, s, s); dummy.rotation.y = rng() * 6; dummy.updateMatrix(); tr1.setMatrixAt(nd, dummy.matrix);
    dummy.position.set(p[0], 2.7 * s, p[1]); dummy.scale.set(s * (1 + rng() * 0.3), s * 0.85, s * (1 + rng() * 0.3)); dummy.updateMatrix(); can.setMatrixAt(nd, dummy.matrix);
    can.setColorAt(nd, col.setHSL(hue + rng() * 0.08, 0.4 + rng() * 0.15, light + rng() * 0.12)); ex.colliders.push({ x: p[0], z: p[1], r: 0.35 * s }); nd++;
  }
  for (let i = 0; i < pines * 8 && np < pines; i++) {
    const p = sc.pick(3.5); if (!p || !forest(p[0] + 20, p[1] - 10)) continue; const s = 0.8 + rng() * 0.7;
    dummy.position.set(p[0], 0.8 * s, p[1]); dummy.scale.set(s, s, s); dummy.rotation.y = rng() * 6; dummy.updateMatrix(); tr2.setMatrixAt(np, dummy.matrix);
    dummy.position.set(p[0], 3.6 * s, p[1]); dummy.updateMatrix(); cone.setMatrixAt(np, dummy.matrix);
    cone.setColorAt(np, col.setHSL(0.37 + rng() * 0.04, 0.4, 0.17 + rng() * 0.07)); ex.colliders.push({ x: p[0], z: p[1], r: 0.35 * s }); np++;
  }
  [tr1, can, tr2, cone].forEach((m, i) => { m.count = i < 2 ? nd : np; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
}

export function buildGrassAndRocks(ex, rng, sc, { tufts = 1100, rocks = 45, hue = 0.26, sat = 0.5, light = 0.2 } = {}) {
  const { scene, THREE: T } = ex, d = new T.Object3D(), col = new T.Color();
  const g = new T.InstancedMesh(new T.ConeGeometry(0.11, 0.34, 4), std(0xffffff, { flat: true }), tufts); g.receiveShadow = true; let n = 0;
  for (let i = 0; i < tufts * 3 && n < tufts; i++) { const p = sc.pick(1.6); if (!p) continue; const s = 0.6 + rng() * 0.9; d.position.set(p[0], 0.25 * s, p[1]); d.scale.set(s, s * (0.8 + rng() * 0.6), s); d.rotation.set((rng() - 0.5) * 0.3, rng() * 6, (rng() - 0.5) * 0.3); d.updateMatrix(); g.setMatrixAt(n, d.matrix); g.setColorAt(n, col.setHSL(hue + rng() * 0.07, sat, light + rng() * 0.1)); n++; }
  g.count = n; scene.add(g);
  const rk = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), std(0xffffff), rocks); rk.castShadow = rk.receiveShadow = true; n = 0;
  for (let i = 0; i < rocks * 3 && n < rocks; i++) { const p = sc.pick(1.5); if (!p) continue; const s = 0.25 + rng() * rng() * 1.2; d.position.set(p[0], s * 0.35, p[1]); d.scale.set(s * (1 + rng() * 0.6), s * 0.7, s * (1 + rng() * 0.6)); d.rotation.set(rng(), rng() * 6, rng()); d.updateMatrix(); rk.setMatrixAt(n, d.matrix); rk.setColorAt(n, col.setHSL(0.08, 0.04, 0.5 + rng() * 0.2)); if (s > 0.9) ex.colliders.push({ x: p[0], z: p[1], r: s * 0.85 }); n++; }
  rk.count = n; scene.add(rk);
}

// dirt path along a spline: the visible trail between points of interest
export function buildPath(ex, pts, width = 2.2) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0.03, z)), false, 'catmullrom', 0.4), samples = curve.getPoints(160);
  const pos = [], idx = [];
  samples.forEach((p, i) => { const q = samples[Math.min(i + 1, samples.length - 1)], pr = samples[Math.max(i - 1, 0)], tx = q.x - pr.x, tz = q.z - pr.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, w = width * (0.85 + 0.25 * Math.sin(i * 0.4)); pos.push(p.x + nx * w / 2, 0.03, p.z + nz * w / 2, p.x - nx * w / 2, 0.03, p.z - nz * w / 2); if (i < samples.length - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x8c7552, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide })); m.receiveShadow = true; ex.scene.add(m);
  return samples.map((p) => ({ x: p.x, z: p.z }));
}

// ---------- buildings & monuments ----------
export function buildLonghouse(ex, x, z, rot, { len = 11, wid = 4.6, roof: roofColor = 0x9a8648 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const walls = shadow(new THREE.Mesh(new THREE.BoxGeometry(wid, 2.3, len), std(0x6b4a2e))); walls.position.y = 1.15; g.add(walls);
  for (let i = -4; i <= 4; i++) { const post = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.4, 0.22), std(0x3d2b1a))); [-1, 1].forEach((s) => { const p = post.clone(); p.position.set(s * (wid / 2 + 0.02), 1.2, i * (len / 9)); g.add(p); }); }
  const tri = new THREE.Shape([new THREE.Vector2(-wid / 2 - 0.9, 0), new THREE.Vector2(wid / 2 + 0.9, 0), new THREE.Vector2(0, 2.3)]);
  const roof = shadow(new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: len + 1.2, bevelEnabled: false }), std(roofColor, { r: 1 }))); roof.position.set(0, 2.25, -(len + 1.2) / 2); g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.1), std(0x2c1e12)); door.position.set(0, 0.9, len / 2 + 0.02); g.add(door);
  const vent = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), std(0x4a3320))); vent.position.set(0, 4.5, 0); g.add(vent);
  ex.scene.add(g); ex.colliders.push({ x, z, hx: wid / 2 + 0.15, hz: len / 2 + 0.15, rot });
  const sx = x + Math.sin(rot) * 0, sz = z; // smoke rises from the roof vent
  const sprites = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xd9d9d9, transparent: true, opacity: 0, depthWrite: false })); s.userData.o = i / 6; ex.scene.add(s); sprites.push(s); }
  ex.updaters.push((dt, t) => sprites.forEach((s) => { const k = (t * 0.12 + s.userData.o) % 1; s.position.set(sx + k * 2.2, 4.8 + k * 6, sz + Math.sin(k * 5) * 0.4); s.scale.setScalar(0.8 + k * 3); s.material.opacity = Math.sin(k * Math.PI) * 0.35; }));
  return g;
}

export function buildMound(ex, x, z, r, h) {
  const m = shadow(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(0x5c8a46, { flat: false }))); m.scale.y = h / r; m.position.set(x, 0, z); ex.scene.add(m); ex.colliders.push({ x, z, r: r * 0.88 }); return m;
}

export function buildRuneStone(ex, x, z, { h = 2.6, w = 1.1, rot = 0, paint = true } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const stone = shadow(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.45, 1, 1, 1), std(0x8d8f92, { r: 0.95 }))); stone.position.y = h / 2 + 0.08; stone.rotation.z = 0.02; g.add(stone);
  const top = shadow(new THREE.Mesh(new THREE.ConeGeometry(w * 0.62, 0.5, 4), std(0x8d8f92, { r: 0.95 }))); top.position.y = h + 0.3; top.rotation.y = Math.PI / 4; top.scale.z = 0.5; g.add(top);
  const dark = std(0x2a2d30), red = std(0x9a3a30);
  for (let i = 0; i < 7; i++) { const y = 0.35 + i * (h - 0.6) / 7; const band = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.045, 0.02), paint && i % 3 === 0 ? red : dark); band.position.set(0, y, 0.23); g.add(band); for (let k = 0; k < 4; k++) { const rn = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.02), dark); rn.position.set(-w * 0.3 + k * w * 0.2, y + 0.13, 0.23); rn.rotation.z = (k % 2 ? 0.5 : -0.4); g.add(rn); } }
  const base = shadow(new THREE.Mesh(new THREE.CylinderGeometry(w * 0.9, w * 1.1, 0.16, 7), std(0x6d6f70))); base.position.y = 0.08; g.add(base);
  ex.scene.add(g); ex.colliders.push({ x, z, r: w * 0.7 }); return g;
}

export function buildBeachedLongship(ex, x, z, rot) {
  const ship = buildLongship(); ship.scale.setScalar(5.2); ship.position.set(x, 0.35, z); ship.rotation.set(0, rot, 0.14); ex.scene.add(ship);
  ex.colliders.push({ x, z, hx: 1.8, hz: 4.2, rot: rot + Math.PI / 2 }); return ship;
}

export function buildShipGrave(ex, x, z, rot, L = 21) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const pit = new THREE.Mesh(new THREE.CircleGeometry(1, 32), std(0x2d2218, { flat: false })); pit.rotation.x = -Math.PI / 2; pit.scale.set(2.6, L / 2 + 1.2, 1); pit.position.y = 0.045; g.add(pit);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 32), std(0x6c5a3a, { flat: false })); rim.rotation.x = -Math.PI / 2; rim.scale.set(2.6, L / 2 + 1.2, 1); rim.position.y = 0.05; g.add(rim);
  const wood = std(0x8a5a3a);
  for (let i = 0; i <= 14; i++) { const t = (i / 14) * 2 - 1, w = 1.5 * Math.sqrt(Math.max(0.05, 1 - Math.pow(t, 4))); const rib = new THREE.Mesh(new THREE.TorusGeometry(w, 0.06, 5, 14, Math.PI), wood); rib.position.set(0, 0.07, t * L / 2); rib.scale.y = 0.5; g.add(rib); }
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, L), wood); keel.position.y = 0.08; g.add(keel);
  [-1, 1].forEach((s) => { const plank = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, L * 0.92), wood); plank.position.set(s * 1.3, 0.5, 0); g.add(plank); });
  const stem = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.07, 6, 12, Math.PI * 1.1), wood); stem.position.set(0, 0.7, L / 2 + 0.2); stem.rotation.y = Math.PI / 2; g.add(stem);
  g.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); ex.scene.add(g); return g;
}

export function buildRampart(ex, a, b, inward) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ang = Math.atan2(dx, dz);
  const g = new THREE.Group(); g.position.set((a[0] + b[0]) / 2 + inward[0], 0, (a[1] + b[1]) / 2 + inward[1]); g.rotation.y = ang;
  const tri = new THREE.Shape([new THREE.Vector2(-2.6, 0), new THREE.Vector2(2.6, 0), new THREE.Vector2(0, 2.0)]);
  const bank = shadow(new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: L, bevelEnabled: false }), std(0x5b7d45))); bank.position.z = -L / 2; g.add(bank);
  const post = std(0x5a4128); const n = Math.floor(L / 0.7);
  const inst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 2.6, 5), post, n), d = new THREE.Object3D(); inst.castShadow = true;
  for (let i = 0; i < n; i++) { d.position.set(0.2, 2.3 + (i % 3) * 0.08, -L / 2 + (i + 0.5) * (L / n)); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); }
  g.add(inst); ex.scene.add(g);
}

// ---------- ambient life ----------
export function buildSheep(ex, rng, sc, n = 8, home = [-5, -14]) {
  const wool = std(0xefece4, { flat: false }), dark = std(0x3a3430);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Group(); const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), wool); body.scale.set(1.2, 0.9, 0.9); body.position.y = 0.62; s.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.3), dark); head.position.set(0.5, 0.7, 0); s.add(head);
    for (const [lx, lz] of [[-0.25, -0.15], [-0.25, 0.15], [0.25, -0.15], [0.25, 0.15]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 5), dark); l.position.set(lx, 0.2, lz); s.add(l); }
    shadow(s); const hx = home[0] + (rng() - 0.5) * 10, hz = home[1] + (rng() - 0.5) * 8; s.position.set(hx, 0, hz); ex.scene.add(s);
    const st = { x: hx, z: hz, tx: hx, tz: hz, wait: rng() * 3, a: rng() * 6, home };
    ex.updaters.push((dt, t) => {
      st.wait -= dt; if (st.wait <= 0 && Math.hypot(st.tx - st.x, st.tz - st.z) < 0.3) { st.tx = st.home[0] + (rng() - 0.5) * 14; st.tz = st.home[1] + (rng() - 0.5) * 10; st.wait = 2 + rng() * 5; }
      const dx = st.tx - st.x, dz = st.tz - st.z, d = Math.hypot(dx, dz); if (d > 0.3 && pointInPolygon(st.tx, st.tz, ex.polygon)) { st.x += (dx / d) * 0.7 * dt; st.z += (dz / d) * 0.7 * dt; const a = Math.atan2(-dz, dx); let da = a - st.a; da = Math.atan2(Math.sin(da), Math.cos(da)); st.a += da * Math.min(1, dt * 4); }
      s.position.set(st.x, Math.abs(Math.sin(t * 6 + hx)) * (d > 0.3 ? 0.04 : 0), st.z); s.rotation.y = st.a;
    });
  }
}

export function buildGulls(ex, rng, n = 6) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xf4f4f4, side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(), wing = (s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.28), mat); m.position.x = s * 0.5; const p = new THREE.Group(); p.add(m); g.add(p); return p; };
    const wl = wing(-1), wr = wing(1); const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.5), mat); g.add(body); ex.scene.add(g);
    const cx = (rng() - 0.5) * 80, cz = (rng() - 0.5) * 60, rad = 10 + rng() * 18, sp = 0.15 + rng() * 0.15, h = 14 + rng() * 10, ph = rng() * 6;
    ex.updaters.push((dt, t) => { const a = t * sp + ph; g.position.set(cx + Math.cos(a) * rad, h + Math.sin(t * 0.7 + ph) * 1.5, cz + Math.sin(a) * rad); g.rotation.y = -a; const f = Math.sin(t * 5 + ph) * 0.5; wl.rotation.z = f; wr.rotation.z = -f; });
  }
}

export function buildClouds(ex, rng, n = 9) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xf2f5f7, transparent: true, opacity: 0.92, fog: false });
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), mat); s.position.set((k - 2) * 5 + rng() * 3, rng() * 2, rng() * 4); s.scale.set(5 + rng() * 4, 2 + rng(), 3.5 + rng() * 2); g.add(s); }
    g.position.set((rng() - 0.5) * 300, 60 + rng() * 25, (rng() - 0.5) * 200); ex.scene.add(g); const sp = 1.2 + rng();
    ex.updaters.push((dt) => { g.position.x += sp * dt; if (g.position.x > 170) g.position.x = -170; });
  }
}

/** A ring of far-off hills so the horizon is never a flat line. Fog fades them into the sky. */
export function buildHills(scene, color, height = 26) {
  const N = 96, R = 210, pos = [], idx = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const h = (i) => { const a = (i / N) * Math.PI * 2; return height * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a * 3 + 1) * Math.sin(a * 5 + 2)) + rnd() * 0.25); };
  for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, hh = i === N ? h(0) : h(i); pos.push(Math.cos(a) * R, -4, Math.sin(a) * R, Math.cos(a) * R, hh, Math.sin(a) * R); }
  for (let i = 0; i < N; i++) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false })); m.userData.follow = true; m.renderOrder = -1; scene.add(m);
  return m;
}
