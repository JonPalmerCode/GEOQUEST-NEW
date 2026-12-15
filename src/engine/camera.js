import * as THREE from 'three';

// Third-person follow camera (mouse look, scroll zoom), with a slight over-the-shoulder offset.
export class CameraRig {
  constructor() {
    this.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);
    this.yaw = Math.PI * 0.5; this.pitch = 0.32; this.dist = 5.6; this.target = new THREE.Vector3();
    this.forward = new THREE.Vector3(); this.right = new THREE.Vector3(); this._goal = new THREE.Vector3();
  }
  update(dt, player, input, locked) {
    const sens = locked ? 0.0024 : 0.0032;
    this.yaw -= input.look.x * sens; this.pitch = THREE.MathUtils.clamp(this.pitch + input.look.y * sens, -0.35, 1.3);
    this.dist = THREE.MathUtils.clamp(this.dist + input.zoom * 0.6, 3, 10);
    this.forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); this.right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    this._goal.set(player.x, 1.45, player.z).addScaledVector(this.right, 0.45);
    this.target.lerp(this._goal, 1 - Math.exp(-dt * 12));
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    this.camera.position.set(this.target.x + Math.sin(this.yaw) * cp * this.dist, Math.max(0.35, this.target.y + sp * this.dist), this.target.z + Math.cos(this.yaw) * cp * this.dist);
    this.camera.lookAt(this.target);
  }
}
