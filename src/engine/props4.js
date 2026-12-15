import * as THREE from 'three';
import { buildFigure } from './figure.js';

// The ancient world: Egypt, Greece, Rome and Qin China. Positions are metres; colliders are pushed on ex.
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.9, metalness: o.m ?? 0, flatShading: o.flat ?? true, ...(o.extra || {}) });
const sh = (m) => { m.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return m; };
const box = (w, h, d, color, x = 0, y = 0, z = 0, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, o)); m.position.set(x, y, z); return m; };
const cyl = (rt, rb, h, color, x = 0, y = 0, z = 0, seg = 10, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), std(color, o)); m.position.set(x, y, z); return m; };
const place = (ex, g, x, z, rot, col) => { g.position.set(x, 0, z); g.rotation.y = rot; ex.scene.add(sh(g)); if (col) ex.colliders.push({ x, z, rot, ...col }); return g; };

// ---------- trees & plants ----------
export function scatterTrees(ex, rng, sc, kind, n, { gap = 3 } = {}) {
  let k = 0;
  for (let i = 0; i < n * 6 && k < n; i++) {
    const p = sc.pick(gap); if (!p) continue; const s = 0.8 + rng() * 0.6, g = new THREE.Group(); g.position.set(p[0], 0, p[1]); g.rotation.y = rng() * 6;
    if (kind === 'palm') { const lean = (rng() - 0.5) * 0.25; const trunk = cyl(0.14 * s, 0.24 * s, 5.2 * s, 0x8a6a44, 0, 2.6 * s, 0, 7); trunk.rotation.z = lean; g.add(trunk); for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2, leaf = new THREE.Mesh(new THREE.ConeGeometry(0.28 * s, 3 * s, 4), std(0x4f7a32)); leaf.scale.set(1, 1, 0.25); leaf.position.set(Math.cos(a) * 1.2 * s + lean * 5 * s, 5.2 * s, Math.sin(a) * 1.2 * s); leaf.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15); g.add(leaf); } for (let j = 0; j < 3; j++) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 6, 5), std(0x6a4a22))).position.set(lean * 5 * s + (j - 1) * 0.25, 4.9 * s, 0.2); }
    else if (kind === 'olive') { const t = cyl(0.17 * s, 0.26 * s, 1.5 * s, 0x6f5a45, 0, 0.75 * s, 0, 6); t.rotation.z = (rng() - 0.5) * 0.4; g.add(t); for (let j = 0; j < 4; j++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry((0.9 + rng() * 0.3) * s, 0), std(0x7d8a58)); c.position.set((rng() - 0.5) * 1.1 * s, (1.8 + rng() * 0.5) * s, (rng() - 0.5) * 1.1 * s); c.scale.y = 0.65; g.add(c); } }
    else if (kind === 'cypress') { g.add(cyl(0.12 * s, 0.18 * s, 0.8, 0x4a3a2a, 0, 0.4, 0, 6)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.75 * s, 5.2 * s, 7), std(0x2f4a30)); c.position.y = 2.9 * s; g.add(c); }
    else if (kind === 'pine') { g.add(cyl(0.14 * s, 0.22 * s, 1.8 * s, 0x5a4128, 0, 0.9 * s, 0, 6)); const c = new THREE.Mesh(new THREE.SphereGeometry(1.5 * s, 7, 5), std(0x35603a)); c.scale.set(1.5, 0.5, 1.5); c.position.y = 2.9 * s; g.add(c); }
    else if (kind === 'bamboo') { for (let j = 0; j < 7; j++) { const hh = (4 + rng() * 3) * s; const b = cyl(0.045, 0.06, hh, 0x7a9a3a, (rng() - 0.5) * 0.9, hh / 2, (rng() - 0.5) * 0.9, 6); b.rotation.set((rng() - 0.5) * 0.12, 0, (rng() - 0.5) * 0.12); g.add(b); const l = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 4), std(0x5a8a30)); l.position.set(b.position.x, hh - 0.2, b.position.z); l.scale.z = 0.3; g.add(l); } }
    ex.scene.add(sh(g)); ex.colliders.push({ x: p[0], z: p[1], r: kind === 'cypress' ? 0.5 : 0.4 }); k++;
  }
}

export function buildDunes(ex, rng, n = 14, color = 0xd9b873) { // low sandy swells scattered around the map edge
  const P = ex.polygon; for (let i = 0; i < n; i++) { const a = P[Math.floor(rng() * P.length)], b = P[(Math.floor(rng() * P.length))], t = rng(); const x = a[0] + (b[0] - a[0]) * t * 0.8, z = a[1] + (b[1] - a[1]) * t * 0.8; if (!ex.insidePolygon(x, z)) continue; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.57), std(color, { flat: false })); m.scale.set(8 + rng() * 10, 0.8 + rng() * 1.3, 6 + rng() * 6); m.position.set(x, -0.02, z); m.rotation.y = rng() * 3; m.receiveShadow = true; ex.scene.add(m); }
}

// ---------- Egypt ----------
export function buildPyramid(ex, x, z, rot, size = 30, h = 20, { stone = 0xd8c590, cap = true } = {}) {
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.ConeGeometry(size * 0.7071, h, 4), std(stone, { r: 1 })); m.rotation.y = Math.PI / 4; m.position.y = h / 2; g.add(m);
  for (let i = 1; i < 6; i++) { const f = i / 6, r = size * 0.7071 * (1 - f), ring = new THREE.Mesh(new THREE.ConeGeometry(r * 1.01, 0.18, 4), std(0xb59d66)); ring.rotation.y = Math.PI / 4; ring.position.y = h * f; g.add(ring); }
  if (cap) { const c = new THREE.Mesh(new THREE.ConeGeometry(size * 0.7071 * 0.07, h * 0.1, 4), std(0xe6c35a, { m: 0.6, r: 0.3 })); c.rotation.y = Math.PI / 4; c.position.y = h * 0.96; g.add(c); }
  return place(ex, g, x, z, rot, { hx: size / 2 * 0.95, hz: size / 2 * 0.95 });
}
export function buildObelisk(ex, x, z, h = 9) {
  const g = new THREE.Group(); g.add(box(1.9, 0.5, 1.9, 0xb59d66, 0, 0.25, 0)); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.8, h, 4), std(0xc9a37a)); s.rotation.y = Math.PI / 4; s.position.y = h / 2 + 0.5; g.add(s); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.9, 4), std(0xe6c35a, { m: 0.6, r: 0.3 })); tip.rotation.y = Math.PI / 4; tip.position.y = h + 0.95; g.add(tip);
  for (let i = 0; i < 6; i++) g.add(box(0.5, 0.18, 0.04, 0x5a3a20, 0, 1.6 + i * (h / 7), 0.6 - i * 0.05));
  return place(ex, g, x, z, 0, { r: 1.2 });
}
export function buildSphinx(ex, x, z, rot, s = 1) {
  const g = new THREE.Group(), st = 0xd1b27a; g.add(box(4 * s, 2.2 * s, 10 * s, st, 0, 1.1 * s, 0)); g.add(box(2.6 * s, 2.4 * s, 2.6 * s, st, 0, 3 * s, 4.2 * s)); const head = new THREE.Mesh(new THREE.BoxGeometry(1.8 * s, 2 * s, 1.8 * s), std(0xd9bb80)); head.position.set(0, 5 * s, 4.6 * s); g.add(head);
  [-1, 1].forEach((sx) => { g.add(box(0.5 * s, 1.8 * s, 0.9 * s, 0x2f5a8a, sx * 1.1 * s, 4.9 * s, 4.5 * s)); g.add(box(0.8 * s, 0.8 * s, 4 * s, st, sx * 1.4 * s, 0.4 * s, 7 * s)); });
  g.add(box(1.9 * s, 0.4 * s, 1.9 * s, 0x2f5a8a, 0, 6.2 * s, 4.6 * s)); g.add(box(0.2, 0.3, 0.2, 0xe6c35a, 0, 6.55 * s, 4.9 * s));
  return place(ex, g, x, z, rot, { hx: 2.2 * s, hz: 5.5 * s });
}
export function buildPylon(ex, x, z, rot, span = 7) { // temple gateway: two tapered towers with a lintel
  const g = new THREE.Group(), st = 0xcfb582; [-1, 1].forEach((s) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 9, 4), std(st)); t.rotation.y = Math.PI / 4; t.scale.set(1, 1, 0.55); t.position.set(s * (span / 2 + 1.7), 4.5, 0); g.add(t); g.add(box(0.3, 4.5, 0.1, 0xb23a2a, s * (span / 2 + 1.7), 5, 1.2)); g.add(box(0.2, 1.6, 0.02, 0x2f6aa0, s * (span / 2 + 1.7), 4, 1.22)); });
  g.add(box(span + 1, 1.1, 1.6, st, 0, 8.4, 0)); g.add(box(span + 1.4, 0.3, 1.9, 0x2f5a8a, 0, 9.1, 0)); const x1 = span / 2 + 1.7, c = Math.cos(rot), s2 = Math.sin(rot);
  place(ex, g, x, z, rot); [-1, 1].forEach((s) => ex.colliders.push({ x: x + s * x1 * c, z: z - s * x1 * s2, hx: 2.0, hz: 1.3, rot })); return g;
}
export function buildMudBrickHouse(ex, x, z, rot, { w = 4.5, d = 4.5, color = 0xc7a36e } = {}) {
  const g = new THREE.Group(); g.add(box(w, 2.6, d, color, 0, 1.3, 0)); g.add(box(w + 0.3, 0.25, d + 0.3, 0xb3925e, 0, 2.7, 0)); g.add(box(0.9, 1.6, 0.1, 0x3a2a1a, 0, 0.8, d / 2 + 0.03)); g.add(box(0.5, 0.5, 0.1, 0x3a2a1a, 1.3, 1.8, d / 2 + 0.03)); g.add(box(1.2, 0.1, 0.9, 0xd8cfae, -1, 2.85, 0.6));
  return place(ex, g, x, z, rot, { hx: w / 2 + 0.1, hz: d / 2 + 0.1 });
}
export function buildEgyptTemple(ex, x, z, rot, { cols = 4, rows = 2 } = {}) {
  const g = new THREE.Group(), st = 0xd5bc86, L = rows * 3.4 + 4; g.add(box(cols * 3.2 + 2, 0.5, L + 2, 0xb59d66, 0, 0.25, 0));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const px = (c - (cols - 1) / 2) * 3.2, pz = -L / 2 + 2.2 + r * 3.4; g.add(cyl(0.5, 0.55, 5.4, st, px, 3.2, pz, 12)); g.add(box(1.3, 0.35, 1.3, 0xc9ad72, px, 6, pz)); g.add(box(1.0, 0.3, 1.0, 0xb59d66, px, 0.65, pz)); }
  g.add(box(cols * 3.2 + 1, 0.8, L, st, 0, 6.5, 0)); g.add(box(cols * 3.2 + 1.2, 0.25, L + 0.2, 0x2f5a8a, 0, 7.05, 0)); g.add(box(cols * 3.2 + 1, 2.2, 0.5, st, 0, 1.6, -L / 2));
  return place(ex, g, x, z, rot, { hx: cols * 1.6 + 1, hz: L / 2 + 1 });
}
export function buildScarab(ex, x, y, z, s = 1) { // a gold scarab figure used for the puzzle
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 10, 8), std(0x2a8a8a, { m: 0.5, r: 0.3 })); b.scale.set(1, 0.55, 1.4); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 8, 6), std(0xe6c35a, { m: 0.6, r: 0.3 })); h.position.z = 0.32 * s; g.add(h); g.position.set(x, y, z); return g;
}

// ---------- Greece & Rome ----------
export function buildColumn(h = 5, r = 0.42, color = 0xe9e2d0) {
  const g = new THREE.Group(); g.add(cyl(r * 1.3, r * 1.3, 0.25, color, 0, 0.125, 0, 14)); g.add(cyl(r * 0.8, r, h, color, 0, h / 2 + 0.25, 0, 14)); g.add(cyl(r * 1.15, r * 0.85, 0.3, color, 0, h + 0.4, 0, 14)); g.add(box(r * 2.8, 0.25, r * 2.8, color, 0, h + 0.67, 0)); return g;
}
export function buildTemple(ex, x, z, rot, { cols = 8, depth = 17, h = 5.2, color = 0xe9e2d0, roof = 0xb04a32, pediment = true } = {}) {
  const g = new THREE.Group(), w = (cols - 1) * 2.4, L = depth, c = color;
  g.add(box(w + 5, 0.3, L + 3.4, 0xd9d1bc, 0, 0.15, 0)); g.add(box(w + 4, 0.3, L + 2.4, 0xd9d1bc, 0, 0.45, 0)); g.add(box(w + 3.2, 0.3, L + 1.6, 0xe0d9c4, 0, 0.75, 0));
  const nz = Math.round(L / 2.4) + 1;
  for (let i = 0; i < cols; i++) [-1, 1].forEach((s) => { const col = buildColumn(h, 0.42, c); col.position.set(-w / 2 + i * 2.4, 0.9, s * L / 2); g.add(col); });
  for (let j = 1; j < nz - 1; j++) [-1, 1].forEach((s) => { const col = buildColumn(h, 0.42, c); col.position.set(s * w / 2, 0.9, -L / 2 + j * (L / (nz - 1))); g.add(col); });
  g.add(box(w + 1.2, 0.9, L + 1.2, c, 0, h + 1.7, 0)); g.add(box(w - 1, h - 0.3, L - 2.6, 0xd8cfb8, 0, 0.9 + (h - 0.3) / 2, 0));
  if (pediment) { const tri = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.8, 0), new THREE.Vector2(w / 2 + 0.8, 0), new THREE.Vector2(0, 1.9)]); [-1, 1].forEach((s) => { const p = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.5, bevelEnabled: false }), std(c)); p.position.set(0, h + 2.15, s * (L / 2 + 0.6) - 0.25); g.add(p); }); const rf = box(w + 2, 0.25, L + 1.4, roof, 0, h + 2.4, 0); g.add(rf); }
  return place(ex, g, x, z, rot, { hx: w / 2 + 2, hz: L / 2 + 1.5 });
}
export function buildRomanVilla(ex, x, z, rot) {
  const g = new THREE.Group(); g.add(box(8, 3.2, 6, 0xe6d6b2, 0, 1.6, 0)); const tri = new THREE.Shape([new THREE.Vector2(-4.6, 0), new THREE.Vector2(4.6, 0), new THREE.Vector2(0, 1.7)]); const r = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 7, bevelEnabled: false }), std(0xb84a2c)); r.position.set(0, 3.2, -3.5); r.rotation.y = 0; g.add(r);
  g.add(box(1.2, 2.2, 0.12, 0x4a3320, 0, 1.1, 3.03)); [-2.6, 2.6].forEach((dx) => g.add(box(1, 1, 0.1, 0x3a2a1a, dx, 1.9, 3.03)));
  return place(ex, g, x, z, rot, { hx: 4.1, hz: 3.1 });
}
export function buildAqueduct(ex, a, b, h = 9, { color = 0xcbb894 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]), g = new THREE.Group(); const n = Math.max(2, Math.round(L / 4.2)), seg = L / n;
  for (let i = 0; i <= n; i++) g.add(box(1.5, h, 1.8, color, 0, h / 2, -L / 2 + i * seg));
  for (let i = 0; i < n; i++) { const arch = new THREE.Mesh(new THREE.CylinderGeometry(seg / 2 - 0.55, seg / 2 - 0.55, 1.8, 14, 1, false, 0, Math.PI), std(color)); const hole = 0; arch.rotation.set(Math.PI / 2, 0, Math.PI / 2); arch.position.set(0, h - (seg / 2 - 0.55) - 0.2, -L / 2 + (i + 0.5) * seg); }
  for (let i = 0; i < n; i++) g.add(box(1.5, 1.7, seg - 1.5, color, 0, h - 0.85 + 0.0, -L / 2 + (i + 0.5) * seg)); // spandrel bar under the channel suggests arches
  g.add(box(1.8, 1.2, L + 1.5, 0xbfae88, 0, h + 0.5, 0)); g.add(box(0.9, 0.4, L + 1.5, 0x4a8aa0, 0, h + 1.2, 0));
  g.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); g.rotation.y = ang; ex.scene.add(sh(g));
  for (let i = 0; i <= n; i++) ex.colliders.push({ x: a[0] + (b[0] - a[0]) * i / n, z: a[1] + (b[1] - a[1]) * i / n, r: 1.1 }); return g;
}
export function buildColosseum(ex, x, z, rot, r = 16) { // a broken ring of arcades: two storeys of piers, taller to the north
  const g = new THREE.Group(), n = 34, st = 0xd4c298;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, broken = i > n * 0.62 && i < n * 0.82, h1 = broken ? 3 : 4.2; const px = Math.cos(a) * r, pz = Math.sin(a) * r; const pier = box(1.2, h1, 2.4, st, px, h1 / 2, pz); pier.rotation.y = -a; g.add(pier); if (!broken) { const p2 = box(1.1, 4, 2.2, 0xcdb98c, Math.cos(a) * (r - 0.4), 4.2 + 2, Math.sin(a) * (r - 0.4)); p2.rotation.y = -a; g.add(p2); const cap = box(1.4, 0.45, 2.7, 0xe0d0a2, px, 4.2 + 0.1, pz); cap.rotation.y = -a; g.add(cap); } }
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, broken = i > n * 0.62 && i < n * 0.82; if (broken) continue; const lin = box(2.2, 0.8, 1.6, st, Math.cos(a) * r, 4.6, Math.sin(a) * r); lin.rotation.y = -a; g.add(lin); }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(r - 2, 28), std(0xc9b078, { flat: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.04; g.add(floor);
  g.position.set(x, 0, z); g.rotation.y = rot; ex.scene.add(sh(g)); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; ex.colliders.push({ x: x + Math.cos(a + rot) * r, z: z + Math.sin(a + rot) * r, r: 1.8 }); } return g;
}
export function buildArch(ex, x, z, rot, { w = 7, h = 9 } = {}) { // triumphal arch
  const g = new THREE.Group(), c = 0xe3d8bb; [-1, 1].forEach((s) => g.add(box(2.6, h, 3, c, s * (w / 2 + 1.3), h / 2, 0))); g.add(box(w + 5.2, 2.6, 3.2, c, 0, h + 0.3, 0)); g.add(box(w + 5.6, 0.4, 3.4, 0xd5c9a8, 0, h + 1.8, 0)); const a = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 3, 16, 1, false, 0, Math.PI), std(c)); a.rotation.set(Math.PI / 2, 0, Math.PI / 2); a.position.y = h - w / 2 - 0.1; a.rotation.y = 0; a.visible = false; g.add(a); g.add(box(w - 1, 1.2, 3.1, c, 0, h - 0.6, 0)); g.add(box(2.4, 0.9, 0.05, 0x8a7a50, 0, h + 0.3, 1.63));
  place(ex, g, x, z, rot); const co = Math.cos(rot), si = Math.sin(rot); [-1, 1].forEach((s) => ex.colliders.push({ x: x + s * (w / 2 + 1.3) * co, z: z - s * (w / 2 + 1.3) * si, hx: 1.4, hz: 1.6, rot })); return g;
}
export function buildStatue(ex, x, z, { color = 0xd9d4c4, h = 2.6, rot = 0 } = {}) {
  const g = new THREE.Group(); g.add(box(1.4, 1.1, 1.4, 0xb8b09c, 0, 0.55, 0)); const f = buildFigure({ tunic: color, trousers: color, skin: color, hair: color, helmet: false, shield: false }); f.root.scale.setScalar(h / 3.4 * 1.9); f.root.position.y = 1.1; g.add(f.root); return place(ex, g, x, z, rot, { r: 0.9 });
}
export function buildAmphorae(ex, x, z, n = 3) { for (let i = 0; i < n; i++) { const g = new THREE.Group(); g.add(cyl(0.3, 0.2, 0.9, 0xb8643a, 0, 0.55, 0, 10)); g.add(cyl(0.12, 0.2, 0.3, 0xb8643a, 0, 1.15, 0, 8)); g.add(cyl(0.1, 0.1, 0.12, 0x8a4a2a, 0, 1.35, 0, 8)); g.position.set(x + i * 0.7 + (i % 2) * 0.2, 0, z + (i % 2) * 0.5); g.rotation.z = i === 2 ? 1.2 : 0; if (i === 2) g.position.y = 0.3; ex.scene.add(sh(g)); } ex.colliders.push({ x: x + 0.7, z: z + 0.2, r: 1.1 }); }
export function buildBarracks(ex, x, z, rot, { w = 12, d = 6 } = {}) { // plain Spartan stone hall
  const g = new THREE.Group(); g.add(box(w, 3.4, d, 0xb5a283, 0, 1.7, 0)); const tri = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.5, 0), new THREE.Vector2(d / 2 + 0.5, 0), new THREE.Vector2(0, 1.5)]); const r = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: w + 1, bevelEnabled: false }), std(0x8a5a3a)); r.rotation.y = Math.PI / 2; r.position.set(-(w + 1) / 2, 3.4, 0); g.add(r); g.add(box(1.4, 2.4, 0.12, 0x3a2a1a, 0, 1.2, d / 2 + 0.03));
  return place(ex, g, x, z, rot, { hx: w / 2 + 0.2, hz: d / 2 + 0.2 });
}

// ---------- Qin China ----------
export function buildGreatWall(ex, a, b, { h = 6, color = 0x9a7a52, towers = true } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]), g = new THREE.Group();
  g.add(box(4, h, L, color, 0, h / 2, 0)); g.add(box(4.4, 0.3, L, 0x7a5a38, 0, h + 0.15, 0)); for (let d = -L / 2 + 0.6; d < L / 2; d += 1.6) { g.add(box(0.5, 0.8, 0.8, color, 1.8, h + 0.7, d)); g.add(box(0.5, 0.8, 0.8, color, -1.8, h + 0.7, d)); }
  if (towers) for (let d = -L / 2 + 6; d < L / 2; d += 22) { g.add(box(6, h + 3.5, 6, 0x8e6e48, 0, (h + 3.5) / 2, d)); g.add(box(6.8, 0.5, 6.8, 0x5a4a38, 0, h + 3.7, d)); g.add(box(0.8, 1.4, 0.1, 0x2a1e14, 3.03, h + 1.5, d)); }
  g.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); g.rotation.y = ang; ex.scene.add(sh(g));
  const n = Math.round(L / 2.2); for (let i = 0; i <= n; i++) ex.colliders.push({ x: a[0] + (b[0] - a[0]) * i / n, z: a[1] + (b[1] - a[1]) * i / n, r: 2.3 }); return g;
}
export function buildChineseHall(ex, x, z, rot, { w = 10, d = 7, tiers = 2 } = {}) {
  const g = new THREE.Group(), red = 0x9a2f26, tile = 0x2d3238; g.add(box(w + 2.5, 1.0, d + 2.5, 0x9a9486, 0, 0.5, 0)); g.add(box(w + 3.5, 0.3, d + 3.5, 0x858072, 0, 0.15, 0));
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => g.add(cyl(0.3, 0.3, 4.4, red, sx * w / 2, 3.2, sz * d / 2, 10)))); for (let i = -1; i <= 1; i++) { g.add(cyl(0.3, 0.3, 4.4, red, i * w / 2, 3.2, d / 2, 10)); }
  g.add(box(w - 0.4, 3.6, d - 0.4, 0xb8a888, 0, 2.8, 0)); g.add(box(1.7, 2.8, 0.15, red, 0, 2.4, d / 2 - 0.15));
  for (let t = 0; t < tiers; t++) { const s = 1 - t * 0.35, roof = new THREE.Mesh(new THREE.ConeGeometry((w + 3) * 0.78 * s, 2.0 + t * 0.2, 4), std(tile)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, (d + 3) / (w + 3)); roof.position.y = 5.6 + t * 2.6; g.add(roof); const eave = new THREE.Mesh(new THREE.ConeGeometry((w + 3.4) * 0.82 * s, 0.35, 4), std(0x9a2f26)); eave.rotation.y = Math.PI / 4; eave.scale.set(1, 1, (d + 3) / (w + 3)); eave.position.y = 4.7 + t * 2.6; g.add(eave); }
  return place(ex, g, x, z, rot, { hx: w / 2 + 1.5, hz: d / 2 + 1.5 });
}
export function buildTerracotta(ex, x, z, rot, { cols = 8, rows = 3, gap = 1.5 } = {}) {
  const g = new THREE.Group(), clay = { tunic: 0x9b6d4b, trousers: 0x8a5e40, skin: 0xa8764f, hair: 0x5a3e2a, helmet: false, shield: false, staff: false };
  g.add(box(cols * gap + 3, 0.4, rows * 2.2 + 2, 0x6a4a34, 0, -0.1, 0));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const f = buildFigure({ ...clay, tunic: r === 0 ? 0x7a5538 : 0x9b6d4b }); f.root.position.set((c - (cols - 1) / 2) * gap, 0, (r - (rows - 1) / 2) * 2.2); f.root.rotation.y = Math.PI; f.update(0, 0); g.add(f.root); }
  place(ex, g, x, z, rot, { hx: cols * gap / 2 + 1, hz: rows * 1.1 + 1 }); return g;
}
export function buildPaifang(ex, x, z, rot) { // ceremonial gate
  const g = new THREE.Group(), red = 0x9a2f26; [-3.2, 0, 3.2].forEach((dx) => g.add(cyl(0.3, 0.3, 6, red, dx, 3, 0, 10))); g.add(box(8.5, 0.6, 0.7, 0x2d3238, 0, 6.2, 0)); g.add(box(8, 0.4, 0.5, red, 0, 5.6, 0)); const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.3, 4), std(0x2d3238)); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.25; roof.position.y = 7.1; g.add(roof);
  place(ex, g, x, z, rot); const c = Math.cos(rot), s = Math.sin(rot); [-3.2, 3.2].forEach((dx) => ex.colliders.push({ x: x + dx * c, z: z - dx * s, r: 0.5 })); return g;
}
export function buildBronzeBell(ex, x, z) { const g = new THREE.Group(); [-1.4, 1.4].forEach((s) => g.add(cyl(0.12, 0.12, 3.4, 0x5a3a22, s, 1.7, 0, 6))); g.add(box(3.2, 0.2, 0.3, 0x5a3a22, 0, 3.4, 0)); const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 1.5, 12), std(0xa8793a, { m: 0.6, r: 0.4 })); bell.position.y = 2.4; g.add(bell); return place(ex, g, x, z, 0, { hx: 1.6, hz: 0.4 }); }
export function buildLantern(ex, x, z) { const g = new THREE.Group(); g.add(cyl(0.06, 0.08, 2.4, 0x2a1a10, 0, 1.2, 0, 6)); const l = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), new THREE.MeshStandardMaterial({ color: 0xc0332a, emissive: new THREE.Color(0x6a1a10), flatShading: true })); l.position.y = 2.6; l.scale.y = 1.2; g.add(l); return place(ex, g, x, z, 0, { r: 0.15 }); }
export function buildCaravanTent(ex, x, z, rot, color = 0xb04a32) { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.8, 4), std(color)); t.rotation.y = Math.PI / 4; t.position.y = 1.4; g.add(t); g.add(box(0.1, 3.2, 0.1, 0x4a3320, 0, 1.6, 0)); return place(ex, g, x, z, rot, { r: 2 }); }
