import * as THREE from 'three';

// England props: ships, beacons, factories, bridges, rails and mills.
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.85, metalness: o.m ?? 0, flatShading: o.flat ?? true, ...(o.extra || {}) });
const sh = (m) => { m.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return m; };
const box = (w, h, d, color, x = 0, y = 0, z = 0, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, o)); m.position.set(x, y, z); return m; };
const cyl = (rt, rb, h, color, x = 0, y = 0, z = 0, seg = 8, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), std(color, o)); m.position.set(x, y, z); return m; };

let _soft; const soft = () => { if (_soft) return _soft; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); _soft = new THREE.CanvasTexture(c); return _soft; };
// rising smoke / steam puffs from a point; returns {setOn(bool)}
export function smokeColumn(ex, x, y, z, { color = 0x777777, rate = 0.1, rise = 7, size = 3, n = 7, drift = 1.6 } = {}) {
  let on = true; const sp = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color, transparent: true, opacity: 0, depthWrite: false })); s.userData.o = i / n; ex.scene.add(s); sp.push(s); }
  ex.updaters.push((dt, t) => sp.forEach((s) => { const k = (t * rate * 4 + s.userData.o) % 1; s.visible = on; s.position.set(x + k * drift, y + k * rise, z + Math.sin(k * 5 + s.userData.o * 9) * 0.3); s.scale.setScalar(size * (0.5 + k * 1.4)); s.material.opacity = Math.sin(k * Math.PI) * 0.5; }));
  return { setOn(v) { on = v; } };
}

export function buildGalleon(scale = 1) {
  const g = new THREE.Group(), wood = 0x4a3220, dark = 0x2e2014;
  const hull = box(3.2, 1.7, 9, wood, 0, 0.9, 0); g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.4, 4), std(wood)); bow.rotation.set(Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, 0.6); bow.position.set(0, 0.9, 5.4); g.add(bow);
  g.add(box(3.4, 2.1, 2.6, dark, 0, 2.2, -3)); g.add(box(3.1, 0.9, 2, dark, 0, 1.9, 3.3));
  g.add(box(3.3, 0.18, 9.1, 0xd0b060, 0, 1.55, 0)); // gold stripe
  [[0, 5.5, 1.2], [0, 4.6, -1.8], [0, 3.2, -3.8]].forEach(([x, h, z], i) => {
    const mast = cyl(0.08, 0.12, h * 1.5, 0x2e2014, x, 1.8 + h * 0.75, z, 6); g.add(mast);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.8 - i * 0.5, h * 0.8, 3, 3), std(0xe4dcc4, { flat: false, extra: { side: THREE.DoubleSide } }));
    const p = sail.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, 0.35 - Math.pow(p.getX(k) / 1.4, 2) * 0.25); sail.position.set(x, 2 + h * 0.9, z + 0.1); g.add(sail);
    if (i < 2) { const cross = new THREE.Mesh(new THREE.PlaneGeometry(0.28, h * 0.55), std(0xa82a2a, { extra: { side: THREE.DoubleSide } })); cross.position.set(x, 2 + h * 0.9, z + 0.5); g.add(cross); }
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.6), std(0xc2a032, { extra: { side: THREE.DoubleSide } })); flag.position.set(0.6, 9.4, 1.2); g.add(flag);
  g.scale.setScalar(scale); return sh(g);
}

// a burning English fire ship (small hull, tall flames)
export function buildFireship() {
  const g = new THREE.Group(); g.add(box(2.2, 1.0, 6.5, 0x3a2a1a, 0, 0.5, 0)); const bow = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.8, 4), std(0x3a2a1a)); bow.rotation.set(Math.PI / 2, Math.PI / 4, 0); bow.position.set(0, 0.5, 4); g.add(bow);
  g.add(cyl(0.07, 0.1, 5, 0x2e2014, 0, 3, 0.5, 5));
  const fl = []; for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.7 - i * 0.07, 2.8 + i * 0.5, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff7a1a : 0xffc233, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set((i - 2) * 0.35, 2.4 + i * 0.1, (i % 3 - 1) * 1.2); g.add(f); fl.push(f); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: 0xff9a3a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.setScalar(11); glow.position.y = 3; g.add(glow);
  g.userData.flicker = (t) => fl.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 11 + i) * 0.15, 1 + Math.sin(t * 8 + i * 2) * 0.25, 1 + Math.sin(t * 9 + i) * 0.15); }); g.userData.glow = glow;
  return g;
}

// a coastal beacon: stack of faggots with an iron pot; light() sets it ablaze
export function buildBeacon(ex, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(cyl(0.12, 0.16, 4.4, 0x4a3320, 0, 2.2, 0, 6)); g.add(box(1.8, 0.2, 1.8, 0x4a3320, 0, 4.3, 0)); g.add(cyl(0.9, 0.55, 0.9, 0x2a2a2e, 0, 4.9, 0, 8));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.add(box(0.12, 3.2, 0.12, 0x4a3320, Math.cos(a) * 1.3, 1.6, Math.sin(a) * 1.3)); }
  const wood = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7, 0), std(0x3a2a1a)); wood.position.y = 5.4; g.add(wood);
  const flame = new THREE.Group(); flame.visible = false; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.6 - i * 0.12, 2.2 + i * 0.5, 6), new THREE.MeshBasicMaterial({ color: [0xffc233, 0xff7a1a, 0xff4a10][i], transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.y = 6.2 + i * 0.1; flame.add(f); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: 0xff9a3a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.setScalar(14); glow.position.y = 6.5; flame.add(glow); g.add(flame);
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, r: 1.1 }); let lit = false, smoke = null;
  ex.updaters.push((dt, t) => { if (lit) flame.children.forEach((f, i) => { if (f.isMesh) f.scale.set(1 + Math.sin(t * 10 + i) * 0.12, 1 + Math.sin(t * 7 + i * 2) * 0.22, 1 + Math.sin(t * 9 + i) * 0.12); }); });
  return { group: g, light() { if (lit) return; lit = true; flame.visible = true; smoke = smokeColumn(ex, x, 7, z, { rise: 14, size: 3.2, drift: 3 }); }, isLit: () => lit };
}

export function buildChimney(ex, x, z, { h = 14, color = 0x7a3a2a, smoke = true } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.add(cyl(0.9, 1.5, h, color, 0, h / 2, 0, 10)); g.add(cyl(1.1, 0.9, 0.5, 0x2a2a2a, 0, h + 0.2, 0, 10)); ex.scene.add(sh(g)); ex.colliders.push({ x, z, r: 1.5 });
  if (smoke) smokeColumn(ex, x, h + 0.8, z, { color: 0x4a4a4a, rise: 16, size: 4.5, drift: 4, n: 8, rate: 0.07 }); return g;
}

export function buildFactory(ex, x, z, rot, { len = 14, wid = 7, color = 0x7a3f2e } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  g.add(box(wid, 6, len, color, 0, 3, 0)); const roof = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.4, 0.4, len + 0.4), std(0x3a3a40)); roof.position.y = 6.2; g.add(roof);
  for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) g.add(box(0.1, 1.7, 1.3, 0xe8c36a, s * (wid / 2 + 0.03), 3.6, i * (len / 5.4), { flat: false, extra: { emissive: new THREE.Color(0x5a3a10) } }));
  for (let i = 0; i < 3; i++) g.add(box(wid * 0.9, 1, 1.2, 0x333339, 0, 6.9, -len / 2 + 2 + i * (len / 3)));
  g.add(box(2, 3, 0.15, 0x241c14, 0, 1.5, len / 2 + 0.05));
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, hx: wid / 2 + 0.2, hz: len / 2 + 0.2, rot }); return g;
}

export function buildCottage(ex, x, z, rot, { color = 0x7b5a3d, roof = 0x5a4a44 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; g.add(box(4.4, 2.4, 5.4, color, 0, 1.2, 0));
  const tri = new THREE.Shape([new THREE.Vector2(-2.6, 0), new THREE.Vector2(2.6, 0), new THREE.Vector2(0, 1.9)]); const r = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 6, bevelEnabled: false }), std(roof, { r: 1 })); r.position.set(0, 2.4, -3); g.add(r);
  g.add(box(0.9, 1.7, 0.1, 0x2a1e14, 0, 0.85, 2.72)); g.add(box(0.7, 0.7, 0.1, 0xe8d28a, 1.3, 1.5, 2.72, { flat: false, extra: { emissive: new THREE.Color(0x3a2a08) } })); g.add(box(0.5, 1.6, 0.5, 0x5a3a2a, 1.2, 3.8, -1));
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, hx: 2.3, hz: 2.8, rot }); return g;
}

// ribbon of water between points (canal or river), as a flat coloured strip slightly above ground. skip(x,z) lets a bridge open a crossing.
export function buildWaterStrip(ex, pts, { width = 4, color = 0x3f6f80, skip = null } = {}) {
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); const m = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, L + width * 0.3), new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set((ax + bx) / 2, 0.05, (az + bz) / 2); m.rotation.y = Math.atan2(bx - ax, bz - az); m.receiveShadow = true; ex.scene.add(m);
    const n = Math.max(2, Math.round(L / 1.4)); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (!skip?.(x, z)) ex.colliders.push({ x, z, r: width * 0.5 - 0.05 }); } }
}

// the Iron Bridge: one iron arch over the river with a humped walkable deck. heightAt(x,z) tells the explorer how high to lift the player.
export function buildIronBridge(ex, x, z, rot, { span = 14, wid = 4, H = 2.4, river = 6 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; const iron = 0x3c4046, L = span + 4;
  const h = (lz) => H * Math.max(0, 1 - Math.pow(2 * lz / L, 2));
  const N = 14; for (let i = 0; i < N; i++) { const z0 = -L / 2 + (i + 0.5) * L / N, y = h(z0), slope = (h(z0 + 0.3) - h(z0 - 0.3)) / 0.6; const slab = box(wid, 0.25, L / N + 0.15, 0x50443a, 0, y - 0.12, z0); slab.rotation.x = -Math.atan(slope); g.add(slab); for (const sx of [-1, 1]) { const rail = box(0.1, 0.9, L / N + 0.15, iron, sx * (wid / 2 - 0.05), y + 0.4, z0); rail.rotation.x = -Math.atan(slope); g.add(rail); } }
  for (const sx of [-1, 1]) { const arch = new THREE.Mesh(new THREE.TorusGeometry(span / 2, 0.18, 6, 24, Math.PI), std(iron, { m: 0.4 })); arch.rotation.set(0, Math.PI / 2, 0); arch.scale.set(1, (H - 0.45) / (span / 2), 1); arch.position.set(sx * (wid / 2 - 0.1), 0.1, 0); g.add(arch);
    for (let i = -5; i <= 5; i++) { const lz = i * span / 10.4, archY = 0.1 + (H - 0.45) * Math.sqrt(Math.max(0, 1 - Math.pow(2 * lz / span, 2))), top = h(lz) - 0.25, hh = top - archY; if (hh > 0.1) g.add(box(0.1, hh, 0.1, iron, sx * (wid / 2 - 0.05), archY + hh / 2, lz)); } }
  ex.scene.add(sh(g));
  const c = Math.cos(rot), s = Math.sin(rot);
  const heightAt = (wx, wz) => { const dx = wx - x, dz = wz - z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < wid / 2 + 0.2 && Math.abs(lz) < L / 2 ? h(lz) : 0; };
  const inZone = (wx, wz) => { const dx = wx - x, dz = wz - z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < wid / 2 + 0.6 && Math.abs(lz) < span / 2 + 3; };
  // the river itself is blocked beside the deck, open under it (the deck is the crossing)
  const cx = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  for (const sx of [-1, 1]) { const [bx, bz] = cx(sx * (wid / 2 + 1.9), 0); ex.colliders.push({ x: bx, z: bz, hx: 1.5, hz: river / 2 + 0.3, rot }); }
  ex.updaters.push((dt, t, p) => { ex.fig.root.position.y = heightAt(p.x, p.z); });
  return { group: g, heightAt, inZone, skip: (wx, wz) => { const dx = wx - x, dz = wz - z, lx = dx * c - dz * s; return Math.abs(lx) < wid / 2 + 3.4; } };
}

export function buildRailway(ex, a, b, { gauge = 1.5 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]), g = new THREE.Group(); g.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); g.rotation.y = ang;
  for (let d = -L / 2; d <= L / 2; d += 0.9) g.add(box(2.4, 0.12, 0.28, 0x4a3320, 0, 0.07, d));
  for (const s of [-1, 1]) g.add(box(0.12, 0.16, L, 0x555a60, s * gauge / 2, 0.2, 0, { m: 0.5 }));
  ex.scene.add(sh(g)); return g;
}

// Stephenson's Rocket-style locomotive; setSteam(true) lets it breathe, run(true) lets it trundle back and forth
export function buildLocomotive(ex, x, z, rot) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const yellow = 0xe0b43a, white = 0xefe9d8, black = 0x1e1e22;
  const boiler = cyl(0.55, 0.55, 3.2, yellow, 0, 1.6, 0.4, 14); boiler.rotation.x = Math.PI / 2; g.add(boiler);
  const fire = box(1.1, 1.3, 1.1, white, 0, 1.55, -1.7); g.add(fire); const tender = box(1.3, 0.9, 2.2, 0x3a2a1a, 0, 0.95, -3.4); g.add(tender);
  const coal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6, 0), std(black)); coal.position.set(0, 1.5, -3.4); coal.scale.set(1.1, 0.6, 1.5); coal.visible = false; g.add(coal);
  const stack = cyl(0.3, 0.22, 1.6, black, 0, 2.5, 1.6, 8); g.add(stack);
  const wheels = []; [[1.0, 1.4], [1.0, -1.1], [0.45, -2.9], [0.45, -3.8]].forEach(([r, zz], i) => [-1, 1].forEach((s) => { const w = cyl(i < 2 ? 0.8 : 0.5, i < 2 ? 0.8 : 0.5, 0.18, 0xb08a3a, s * 0.95, i < 2 ? 0.8 : 0.5, zz, 12); w.rotation.z = Math.PI / 2; g.add(w); wheels.push(w); }));
  const pist = [-1, 1].map((s) => { const p = cyl(0.12, 0.12, 1.6, black, s * 0.8, 0.9, 1.1, 6); p.rotation.x = Math.PI / 2 - 0.2; g.add(p); return p; });
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, hx: 1.4, hz: 3.2, rot });
  const steam = smokeColumn(ex, x + Math.sin(rot) * 1.6, 3.4, z + Math.cos(rot) * 1.6, { color: 0xf0f0f0, rise: 6, size: 2, drift: 0.5, rate: 0.12 }); steam.setOn(false);
  let moving = 0, phase = 0;
  ex.updaters.push((dt) => { if (moving) { phase += dt * 6; wheels.forEach((w) => { w.rotation.x -= dt * 6; }); pist.forEach((p, i) => { p.position.z = 1.1 + Math.sin(phase + i * Math.PI) * 0.25; }); } });
  return { group: g, setSteam: (v) => steam.setOn(v), setCoal: (v) => { coal.visible = v; }, run: (v) => { moving = v ? 1 : 0; } };
}

export function buildWaterMill(ex, x, z, rot) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  g.add(box(6, 9, 11, 0x8a7d66, 0, 4.5, 0)); const tri = new THREE.Shape([new THREE.Vector2(-3.5, 0), new THREE.Vector2(3.5, 0), new THREE.Vector2(0, 2.6)]); const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 11.6, bevelEnabled: false }), std(0x4a4a50, { r: 1 })); rf.position.set(0, 9, -5.8); g.add(rf);
  for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) g.add(box(0.1, 0.9, 0.9, 0xe8d28a, 3.03, 2.2 + r * 2, c * 1.9, { flat: false, extra: { emissive: new THREE.Color(0x3a2a08) } }));
  const wheel = new THREE.Group(); wheel.position.set(4.3, 2.8, 0); wheel.rotation.z = 0; g.add(wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.15, 6, 20), std(0x5a3a22)); rim.rotation.y = Math.PI / 2; wheel.add(rim); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const sp = box(0.12, 5.4, 0.12, 0x5a3a22, 0, 0, 0); sp.rotation.x = a; wheel.add(sp); const pad = box(0.9, 0.12, 0.7, 0x5a3a22, 0, Math.cos(a) * 2.7, Math.sin(a) * 2.7); wheel.add(pad); }
  ex.updaters.push((dt) => { wheel.rotation.x += dt * 0.8; });
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, hx: 3.2, hz: 5.7, rot }); return g;
}

// the Bayeux display: a long cloth under a canopy
export function buildEmbroidery(ex, x, z, rot) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const k = c.getContext('2d'); k.fillStyle = '#e8dcb8'; k.fillRect(0, 0, 1024, 96); k.fillStyle = '#9a4a3a'; k.fillRect(0, 0, 1024, 10); k.fillRect(0, 86, 1024, 10);
  const cols = ['#3a5a7a', '#9a3a2a', '#6a7a3a', '#3a3a3a', '#b88a2a']; for (let i = 0; i < 26; i++) { k.fillStyle = cols[i % 5]; k.fillRect(i * 38 + 6, 30 + (i % 3) * 5, 14, 36); k.beginPath(); k.arc(i * 38 + 13, 24 + (i % 3) * 5, 7, 0, 7); k.fill(); if (i % 4 === 1) { k.fillStyle = '#7a5a2a'; k.fillRect(i * 38 + 22, 34, 3, 30); } }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.95), new THREE.MeshStandardMaterial({ map: tex, roughness: 1, side: THREE.DoubleSide })); cloth.position.set(0, 1.5, 0); g.add(cloth);
  g.add(box(10.4, 0.1, 1.1, 0x4a3320, 0, 2.15, 0)); g.add(box(10.4, 0.5, 1.0, 0x6b4a2e, 0, 0.25, 0)); [-1, 1].forEach((s) => g.add(box(0.2, 2.2, 0.2, 0x4a3320, s * 5.1, 1.1, 0)));
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, hx: 5.3, hz: 0.7, rot }); return g;
}

export function buildAbbeyRuin(ex, x, z, rot) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; const stone = 0xa59d8c;
  [[-3, -4, 6], [3, -4, 4.4], [-3, 4, 3.5], [3, 4, 5.2]].forEach(([a, b, h]) => { g.add(box(1, h, 1, stone, a, h / 2, b)); });
  g.add(box(7, 1, 1, stone, 0, 5.9, -4)); g.add(box(1.4, 3, 8, stone, -3, 1.5, 0)); g.add(box(8, 1.2, 1, stone, 0, 0.6, 4.3));
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, hx: 3.6, hz: 4.8, rot }); return g;
}

export function buildStandard(ex, x, z, color = 0xc22a2a) { // Dragon of Wessex banner is drawn as a plain pennant with a gold bar
  const g = new THREE.Group(); g.position.set(x, 0, z); g.add(cyl(0.06, 0.07, 5, 0x4a3320, 0, 2.5, 0, 6)); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2, 8, 1), std(color, { flat: false, extra: { side: THREE.DoubleSide } })); f.position.set(1.15, 4.3, 0); g.add(f);
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.25), std(0xd9b44a, { flat: false, extra: { side: THREE.DoubleSide } })); bar.position.set(1.15, 4.3, 0.01); g.add(bar);
  const pos = f.geometry.attributes.position, base = Float32Array.from(pos.array); ex.updaters.push((dt, t) => { for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(base[i * 3] * 3 - t * 4) * 0.09 * (base[i * 3] + 1.1)); pos.needsUpdate = true; });
  ex.scene.add(sh(g)); return g;
}

export function buildCoalTip(ex, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); const m = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.6, 7), std(0x232326, { r: 1 })); m.position.y = 1.1; m.scale.z = 0.8; g.add(m);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + (i % 3) * 0.06, 0), std(0x0e0e10)); l.position.set(Math.cos(i * 1.2) * 3.3, 0.18, Math.sin(i * 1.2) * 2.4); g.add(l); }
  ex.scene.add(sh(g)); ex.colliders.push({ x, z, r: 2.6 }); return g;
}
