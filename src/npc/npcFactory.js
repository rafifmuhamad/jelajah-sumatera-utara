import * as THREE from 'three';
import { createUlosTexture, createGorgaTexture } from '../world/textures.js';

export function createBatakNPC(options = {}) {
  const {
    skinColor = '#c68b59',
    shirtColor = '#1c1514',
    ulosType = 'ragidup',
    hasSortali = true,
    hasTaliTali = false,
    role = 'dancer',
    scale = 1
  } = options;

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.8 });
  const ulosTex = createUlosTexture(ulosType);
  const ulosMat = new THREE.MeshStandardMaterial({ map: ulosTex, roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e5ab3c', metalness: 0.5, roughness: 0.35 });
  const gorgaTex = createGorgaTexture('classic');
  const gorgaMat = new THREE.MeshStandardMaterial({ map: gorgaTex, roughness: 0.65 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.68, 8), shirtMat);
  leftLeg.position.set(-0.11, 0.34, 0);
  leftLeg.castShadow = true;
  root.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.68, 8), shirtMat);
  rightLeg.position.set(0.11, 0.34, 0);
  rightLeg.castShadow = true;
  root.add(rightLeg);

  const sarong = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.62, 12), ulosMat);
  sarong.position.set(0, 0.54, 0);
  sarong.castShadow = true;
  root.add(sarong);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.56, 12), shirtMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  root.add(torso);

  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.16), ulosMat);
  sash.position.set(0, 1.1, 0.06);
  sash.rotation.z = 0.32;
  root.add(sash);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 12), skinMat);
  head.position.set(0, 1.54, 0);
  head.castShadow = true;
  root.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.172, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    new THREE.MeshStandardMaterial({ color: '#181210', roughness: 0.9 })
  );
  hair.position.set(0, 1.56, -0.01);
  root.add(hair);

  if (hasSortali) {
    const sortali = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.176, 0.065, 16), gorgaMat);
    sortali.position.set(0, 1.61, 0);
    root.add(sortali);

    const ornament = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), goldMat);
    ornament.position.set(0, 1.61, 0.17);
    root.add(ornament);
  }

  if (hasTaliTali) {
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.24, 6), gorgaMat);
    crown.position.set(0, 1.72, 0);
    root.add(crown);
  }

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.25, 1.32, 0);
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.48, 8), skinMat);
  leftArm.position.set(0, -0.2, 0.06);
  leftArm.rotation.x = -0.35;
  leftArmPivot.add(leftArm);

  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.04), skinMat);
  leftHand.position.set(0, -0.43, 0.16);
  leftArmPivot.add(leftHand);
  root.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.25, 1.32, 0);
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.48, 8), skinMat);
  rightArm.position.set(0, -0.2, 0.06);
  rightArm.rotation.x = -0.35;
  rightArmPivot.add(rightArm);

  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.04), skinMat);
  rightHand.position.set(0, -0.43, 0.16);
  rightArmPivot.add(rightHand);
  root.add(rightArmPivot);

  return {
    root,
    role,
    leftArmPivot,
    rightArmPivot,
    leftLeg,
    rightLeg,
    torso
  };
}

export function updateNPCAnimations(npcs, time) {
  for (const npc of npcs) {
    const t = time + (npc.phase || 0);

    if (npc.role === 'dancer') {
      const bounce = Math.abs(Math.sin(t * 2.6)) * 0.06;
      // Pertahankan tinggi panggung (NPC penari dibuat pada Y = 0.65).
      // Sebelumnya posisi ditimpa menjadi 0 sehingga kaki penari masuk ke dek.
      npc.baseY ??= npc.root.position.y;
      npc.root.position.y = npc.baseY + bounce;
      npc.leftArmPivot.rotation.x = -0.85 + Math.sin(t * 2.6) * 0.22;
      npc.rightArmPivot.rotation.x = -0.85 + Math.sin(t * 2.6) * 0.22;
      npc.leftArmPivot.rotation.z = -0.35 + Math.cos(t * 1.3) * 0.12;
      npc.rightArmPivot.rotation.z = 0.35 - Math.cos(t * 1.3) * 0.12;
      npc.torso.rotation.y = Math.sin(t * 1.3) * 0.14;
    } else if (npc.role === 'drummer') {
      npc.leftArmPivot.rotation.x = -0.9 + Math.sin(t * 7.5) * 0.38;
      npc.rightArmPivot.rotation.x = -0.9 - Math.sin(t * 7.5) * 0.38;
      npc.torso.rotation.x = 0.08 + Math.sin(t * 3.75) * 0.04;
    } else if (npc.role === 'weaver') {
      npc.leftArmPivot.rotation.x = -0.75 + Math.sin(t * 2.2) * 0.18;
      npc.rightArmPivot.rotation.x = -0.75 - Math.sin(t * 2.2) * 0.18;
      npc.leftArmPivot.rotation.z = Math.sin(t * 2.2) * 0.25;
      npc.rightArmPivot.rotation.z = Math.sin(t * 2.2) * 0.25;
    } else if (npc.role === 'villager') {
      const walkAngle = t * 0.65;
      if (npc.basePos && npc.walkRadius) {
        const nx = npc.basePos[0] + Math.cos(walkAngle) * npc.walkRadius;
        const nz = npc.basePos[2] + Math.sin(walkAngle) * (npc.walkRadius * 0.55);
        const dx = -Math.sin(walkAngle) * npc.walkRadius;
        const dz = Math.cos(walkAngle) * (npc.walkRadius * 0.55);
        npc.root.position.set(nx, npc.basePos[1], nz);
        npc.root.rotation.y = Math.atan2(dx, dz);
      }
      npc.leftLeg.rotation.x = Math.sin(t * 4.5) * 0.35;
      npc.rightLeg.rotation.x = -Math.sin(t * 4.5) * 0.35;
      npc.leftArmPivot.rotation.x = -Math.sin(t * 4.5) * 0.25;
      npc.rightArmPivot.rotation.x = Math.sin(t * 4.5) * 0.25;
    } else {
      npc.torso.position.y = 1.08 + Math.sin(t * 1.8) * 0.015;
      npc.leftArmPivot.rotation.x = -0.15 + Math.sin(t * 1.5) * 0.06;
      npc.rightArmPivot.rotation.x = -0.25 + Math.cos(t * 1.5) * 0.08;
    }
  }
}
