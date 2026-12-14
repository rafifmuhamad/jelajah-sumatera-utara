import * as THREE from 'three';

export class FirstPersonPlayer {
  constructor(camera) {
    this.camera = camera;
    this.eyeHeight = 1.72;
    this.moveSpeed = 5.4;
    this.yaw = 0;
    this.pitch = -0.02;
    this.position = new THREE.Vector3(0, this.eyeHeight, 7.5);
    this.bobTimer = 0;

    this.bounds = {
      minX: -14.5,
      maxX: 16.5,
      minZ: -153.5,
      maxZ: 10.5
    };

    // Penghalang sederhana agar pemain tidak menembus bangunan/area danau.
    // Radius dibuat sedikit lebih kecil dari ukuran visual agar pemain tetap
    // bisa mendekat dan mengaktifkan zona interaksi.
    this.circleColliders = [
      { x: -4.3, z: -4, radius: 0.9 },
      { x: 4.3, z: -4, radius: 0.9 },
      { x: 10.5, z: -24, radius: 4.0 },
      { x: -12.5, z: -49, radius: 4.0 },
      { x: -10.5, z: -104, radius: 4.0 },
      { x: 9.8, z: -128, radius: 4.0 },
    ];
    this.playerRadius = 0.38;

    this.syncCamera();
  }

  reset() {
    this.yaw = 0;
    this.pitch = -0.02;
    this.position.set(0, this.eyeHeight, 7.5);
    this.bobTimer = 0;
    this.syncCamera();
  }

  update(dt, moveVec, lookDelta) {
    this.yaw -= lookDelta.dx * 0.0042;
    this.pitch -= lookDelta.dy * 0.0036;
    const maxPitch = Math.PI * 0.38;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    const velocity = new THREE.Vector3();
    velocity.addScaledVector(forward, moveVec.forward);
    velocity.addScaledVector(right, moveVec.right);

    const speedMag = velocity.length();
    if (speedMag > 0.001) {
      if (speedMag > 1) velocity.normalize();
      const moveX = velocity.x * this.moveSpeed * dt;
      const moveZ = velocity.z * this.moveSpeed * dt;

      // Uji sumbu X dan Z secara terpisah supaya pemain masih bisa
      // bergeser menyusuri sisi bangunan ketika menabrak sudutnya.
      const nextX = THREE.MathUtils.clamp(
        this.position.x + moveX,
        this.bounds.minX,
        this.bounds.maxX
      );
      if (!this.collidesAt(nextX, this.position.z)) this.position.x = nextX;

      const nextZ = THREE.MathUtils.clamp(
        this.position.z + moveZ,
        this.bounds.minZ,
        this.bounds.maxZ
      );
      if (!this.collidesAt(this.position.x, nextZ)) this.position.z = nextZ;
      this.bobTimer += dt * 9.5;
    } else {
      this.bobTimer = 0;
    }

    this.position.x = THREE.MathUtils.clamp(this.position.x, this.bounds.minX, this.bounds.maxX);
    this.position.z = THREE.MathUtils.clamp(this.position.z, this.bounds.minZ, this.bounds.maxZ);

    const bobOffset = speedMag > 0.05 ? Math.sin(this.bobTimer) * 0.045 : 0;
    this.position.y = this.eyeHeight + bobOffset;

    this.syncCamera();
  }

  collidesAt(x, z) {
    // Garis pantai timur: pemain boleh berdiri di pasir, tetapi tidak
    // berjalan ke permukaan Danau Toba.
    const onPierDeck = x >= 7.5 && x <= 25.0 && z >= -78.0 && z <= -73.8;
    if (!onPierDeck && x + this.playerRadius > 11.65 && z < -45 && z > -180) return true;

    return this.circleColliders.some((obstacle) => {
      const dx = x - obstacle.x;
      const dz = z - obstacle.z;
      const minDistance = obstacle.radius + this.playerRadius;
      return dx * dx + dz * dz < minDistance * minDistance;
    });
  }

  syncCamera() {
    this.camera.position.copy(this.position);
    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }
}
