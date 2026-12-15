import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildEarthTexture } from './land.js';
import { buildLongship } from '../shared/longship.js';
import { buildCaravan, animateCaravan } from '../shared/caravan.js';

const R = 6;
const SHIP_H = 0.09;

export function latLonToVec3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180), theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
}

const ease = (t) => t * t * (3 - 2 * t);

/**
 * Globe with a character piece (the longship) that sits on the current country and sails to the next one.
 * The globe itself never rotates: the camera orbits, so surface positions stay fixed and travel paths are simple.
 */
export function buildGlobe({ container, countries, startCountryId, onArrive, onLockedClick }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05080c);
  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 300);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.minDistance = 7.5; controls.maxDistance = 28; controls.autoRotate = true; controls.autoRotateSpeed = 0.35;
  controls.enablePan = false;

  scene.add(new THREE.AmbientLight(0x2a3a4a, 1.2));
  const sun = new THREE.DirectionalLight(0xdfe9f5, 1.7); sun.position.set(10, 8, 6); scene.add(sun);

  const globe = new THREE.Group(); scene.add(globe);
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 64), new THREE.MeshStandardMaterial({ map: buildEarthTexture(), roughness: 0.85 })));
  // thin atmosphere shell
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.035, 48, 48), new THREE.MeshBasicMaterial({ color: 0x5aa0d0, transparent: true, opacity: 0.07, side: THREE.BackSide })));

  const starPos = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const r = 80 + Math.random() * 40, t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
    starPos.set([r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)], i * 3);
  }
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xaad4ff, size: 0.3 })));

  // faint lat/long grid so the sphere reads as a map
  const gridMat = new THREE.LineBasicMaterial({ color: 0x2c5670, transparent: true, opacity: 0.5 });
  for (let lat = -60; lat <= 60; lat += 30) globe.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => latLonToVec3(lat, (i / 96) * 360 - 180, R * 1.002))), gridMat));
  for (let lon = -180; lon < 180; lon += 30) globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 61 }, (_, i) => latLonToVec3(-90 + (i / 60) * 180, lon, R * 1.002))), gridMat));

  // black outlines, only for countries that have content
  const lineMat = new THREE.LineBasicMaterial({ color: 0x0c0c0c });
  const fillMats = {};
  countries.forEach((c) => {
    if (!c.borderOutline) return;
    const pts = c.borderOutline.map(([lon, lat]) => latLonToVec3(lat, lon, R * 1.004));
    globe.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  });

  // beacons + generous invisible hit targets
  const hits = [];
  const beacon = {};
  countries.forEach((c) => {
    const pos = latLonToVec3(c.latLon[0], c.latLon[1], R * 1.02);
    const col = c.unlocked ? 0xd4a24c : 0x4a5568;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 4), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6 }));
    cone.position.copy(pos.clone().multiplyScalar(1.025)); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pos.clone().normalize());
    globe.add(cone); beacon[c.id] = cone;
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.copy(pos); hit.userData.id = c.id; globe.add(hit); hits.push(hit);
  });

  // the character piece
  const longship = buildLongship(); longship.scale.setScalar(0.5); globe.add(longship);
  const caravan = buildCaravan(); caravan.scale.multiplyScalar(0.75); caravan.visible = false; globe.add(caravan);
  let ship = longship, mode = 'sea';
  // Journeys that touch China follow the Silk Road by camel caravan; everything else is by sea.
  const modeFor = (a, b) => (a === 'china' || b === 'china' ? 'land' : 'sea');
  const setMode = (m) => { mode = m; ship = m === 'land' ? caravan : longship; longship.visible = m === 'sea'; caravan.visible = m === 'land'; };
  const shipPos = (dir, lift = 0) => dir.clone().multiplyScalar(R + (mode === 'land' ? 0.02 : SHIP_H) + (mode === 'land' ? 0 : lift));
  const placeShip = (dir, headingTo, lift = 0, t = 0) => {
    const up = dir.clone().normalize();
    ship.position.copy(shipPos(up, lift));
    // ship bow is +X; point it toward headingTo along the surface
    let fwd = headingTo ? headingTo.clone().sub(up.clone().multiplyScalar(headingTo.dot(up))) : new THREE.Vector3(1, 0, 0).cross(up);
    if (fwd.lengthSq() < 1e-6) fwd = new THREE.Vector3(0, 1, 0).cross(up);
    fwd.normalize();
    const z = new THREE.Vector3().crossVectors(fwd, up).normalize(); // right-handed: x(fwd) × y(up) = z
    ship.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fwd, up, z));
    // gentle sea motion
    if (mode === 'sea') { ship.rotateZ(Math.sin(t * 2.2) * 0.06); ship.rotateX(Math.sin(t * 1.7) * 0.04); } else animateCaravan(ship, t, !!travel);
  };

  let currentId = startCountryId;
  const byId = Object.fromEntries(countries.map((c) => [c.id, c]));
  const dirOf = (id) => latLonToVec3(byId[id].latLon[0], byId[id].latLon[1], 1);
  placeShip(dirOf(currentId), null, 0, 0);

  // wake / route line
  let routeLine = null;
  const wake = [];
  const wakeMat = new THREE.MeshBasicMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.7, depthWrite: false });
  const wakeGeo = new THREE.SphereGeometry(0.03, 6, 6);

  // camera starts looking at the current country
  const camDist = { v: 12.5 };
  const camDirNow = dirOf(currentId);
  camera.position.copy(camDirNow.clone().multiplyScalar(camDist.v)); camera.position.y += 2; controls.update();

  let travel = null; // {from,to,t,dur,toId,arcAngle}
  function sailTo(toId) {
    if (travel || toId === currentId) return false;
    const a = dirOf(currentId), b = dirOf(toId), angle = a.angleTo(b);
    setMode(modeFor(currentId, toId));
    travel = { a, b, toId, angle, t: 0, dur: THREE.MathUtils.clamp(2.4 + angle * 5, 3, 7), phase: 'sail' };
    controls.autoRotate = false; controls.enabled = false;
    // route preview
    const pts = []; for (let i = 0; i <= 48; i++) pts.push(shipPos(slerp(a, b, i / 48), Math.sin((i / 48) * Math.PI) * 0.25 + 0.02));
    routeLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0xd4a24c, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.8 }));
    routeLine.computeLineDistances(); globe.add(routeLine);
    return true;
  }
  function slerp(a, b, t) {
    const angle = a.angleTo(b); if (angle < 1e-5) return a.clone();
    const s = Math.sin(angle);
    return a.clone().multiplyScalar(Math.sin((1 - t) * angle) / s).add(b.clone().multiplyScalar(Math.sin(t * angle) / s)).normalize();
  }

  // pointer
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  const tip = document.createElement('div'); tip.className = 'gq-globe-tip'; container.appendChild(tip);
  function pick(e) {
    mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mouse, camera);
    // ignore beacons hidden behind the globe
    const globeHit = ray.intersectObjects([globe.children[0]])[0];
    const h = ray.intersectObjects(hits).find((x) => !globeHit || x.distance < globeHit.distance + 0.8);
    return h ? byId[h.object.userData.id] : null;
  }
  const onMove = (e) => {
    const c = travel ? null : pick(e);
    renderer.domElement.style.cursor = c ? 'pointer' : 'grab';
    if (c) { tip.style.display = 'block'; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 12 + 'px'; tip.textContent = c.id === currentId ? `${c.name} (you are here)` : c.unlocked ? `${modeFor(currentId, c.id) === 'land' ? 'Ride the Silk Road to' : 'Sail to'} ${c.name}` : `${c.name} — locked`; } else tip.style.display = 'none';
  };
  let downAt = null;
  const onDown = (e) => { downAt = [e.clientX, e.clientY]; };
  const onUp = (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return; // it was a drag
    if (travel) return;
    const c = pick(e); if (!c) return;
    if (c.id === currentId) { onArrive(c.id); return; }
    if (!c.unlocked) { onLockedClick?.(c); return; }
    sailTo(c.id);
  };
  renderer.domElement.addEventListener('pointermove', onMove);
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);
  const onResize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); };
  addEventListener('resize', onResize);

  const clock = new THREE.Clock(); let raf, time = 0, wakeT = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05); time += dt;
    Object.entries(beacon).forEach(([id, m]) => { m.rotation.y += dt * 1.2; m.scale.setScalar(id === currentId ? 1.3 + Math.sin(time * 3) * 0.12 : 1); });

    if (travel) {
      travel.t += dt / travel.dur;
      if (travel.phase === 'sail') {
        const k = Math.min(1, travel.t), e = ease(k);
        const pos = slerp(travel.a, travel.b, e), ahead = slerp(travel.a, travel.b, Math.min(1, e + 0.02));
        placeShip(pos, ahead, Math.sin(e * Math.PI) * 0.25, time);
        // camera follows from behind and above, pulling out then in
        const camDir = pos.clone(); const dist = 12 + Math.sin(e * Math.PI) * (2 + travel.angle * 6);
        camera.position.lerp(camDir.multiplyScalar(dist).add(new THREE.Vector3(0, 1.5, 0)), 1 - Math.exp(-dt * 3));
        camera.lookAt(0, 0, 0);
        wakeT += dt; if (wakeT > 0.05) { wakeT = 0; const w = new THREE.Mesh(wakeGeo, wakeMat.clone()); if (mode === 'land') w.material.color.set(0xd8b878); w.position.copy(ship.position).multiplyScalar((R + 0.03) / ship.position.length()); globe.add(w); wake.push({ m: w, life: 1 }); }
        if (k >= 1) { travel.phase = 'arrive'; travel.t = 0; travel.dur = 1.1; currentId = travel.toId; }
      } else {
        const e = ease(Math.min(1, travel.t));
        placeShip(travel.b, null, 0, time);
        camera.position.lerp(travel.b.clone().multiplyScalar(12 - e * 2.5), 1 - Math.exp(-dt * 4)); camera.lookAt(0, 0, 0);
        if (travel.t >= 1) { const id = travel.toId; if (routeLine) { routeLine.removeFromParent(); routeLine = null; } travel = null; onArrive(id); }
      }
    } else {
      placeShip(dirOf(currentId), null, 0, time);
      controls.update();
    }
    for (let i = wake.length - 1; i >= 0; i--) { const w = wake[i]; w.life -= dt * 0.7; w.m.material.opacity = Math.max(0, w.life) * 0.7; w.m.scale.setScalar(0.6 + (1 - w.life)); if (w.life <= 0) { w.m.removeFromParent(); w.m.material.dispose(); wake.splice(i, 1); } }
    renderer.render(scene, camera);
  }
  frame();

  return {
    sailTo, getMode: () => mode, getCurrent: () => currentId, isTravelling: () => !!travel,
    dispose() {
      cancelAnimationFrame(raf); removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onMove); renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose(); renderer.dispose(); tip.remove(); renderer.domElement.remove();
    },
    debug: { camera, ship },
  };
}
