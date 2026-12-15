import * as THREE from 'three';
import { toyMaterial } from '../shared/toyMaterial.js';

// Checkpoint-1 stand-in for a country map: proves lazy loading, the country outline and the
// return-to-globe flow. Checkpoint 2 replaces this with the on-foot Denmark map.
export function buildCountry({ container, data, onReturnToGlobe }) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d1a24); scene.fog = new THREE.Fog(0x0d1a24, 14, 40);
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100); camera.position.set(0, 9, 12);
  const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  container.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xaac8e0, 0x22303a, 1.3)); const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(6, 10, 4); scene.add(sun);
  const shape = new THREE.Shape(data.outline.map(([x, z]) => new THREE.Vector2(x, z)));
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: false }), toyMaterial(0x6f8c68, { roughness: 0.9 }));
  slab.rotation.x = -Math.PI / 2; scene.add(slab);
  const onKey = (e) => { if (e.code === 'KeyG') onReturnToGlobe(); }; addEventListener('keydown', onKey);
  const onResize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }; addEventListener('resize', onResize);
  let raf; const clock = new THREE.Clock();
  (function loop() { raf = requestAnimationFrame(loop); slab.rotation.z = clock.getElapsedTime() * 0.15; camera.lookAt(0, 0, 0); renderer.render(scene, camera); })();
  const note = document.createElement('div'); note.className = 'gq-arrival';
  note.innerHTML = `<h2>${data.name}</h2><p>You have arrived. On-foot exploration of this country arrives at checkpoint 5.</p>`;
  container.appendChild(note);
  return { dispose() { cancelAnimationFrame(raf); removeEventListener('keydown', onKey); removeEventListener('resize', onResize); renderer.dispose(); renderer.domElement.remove(); note.remove(); } };
}
