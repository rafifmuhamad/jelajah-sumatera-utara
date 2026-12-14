import * as THREE from 'three';
import { createInfoBoardTexture, createWoodTexture, createGorgaTexture } from './textures.js';

export function createInWorldInfoBoard({
  position = [0, 0, 0],
  rotationY = 0,
  subtitle = 'WARISAN BUDAYA',
  title = 'Judul Papan',
  lines = [],
  accent = '#8b1815'
}) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);
  group.rotation.y = rotationY;

  const woodTex = createWoodTexture('#4c2c18', '#2d180b');
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 });
  const gorgaTex = createGorgaTexture('classic');
  const gorgaMat = new THREE.MeshStandardMaterial({ map: gorgaTex, roughness: 0.7 });

  const postGeo = new THREE.CylinderGeometry(0.08, 0.1, 2.55, 8);
  const leftPost = new THREE.Mesh(postGeo, woodMat);
  leftPost.position.set(-1.12, 1.275, 0);
  leftPost.castShadow = true;
  group.add(leftPost);

  const rightPost = new THREE.Mesh(postGeo, woodMat);
  rightPost.position.set(1.12, 1.275, 0);
  rightPost.castShadow = true;
  group.add(rightPost);

  const frameGeo = new THREE.BoxGeometry(2.48, 1.66, 0.14);
  const frameMesh = new THREE.Mesh(frameGeo, woodMat);
  frameMesh.position.set(0, 1.72, 0);
  frameMesh.castShadow = true;
  group.add(frameMesh);

  const boardTex = createInfoBoardTexture({ subtitle, title, lines, accent });
  const faceMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.55 });
  const faceGeo = new THREE.PlaneGeometry(2.26, 1.48);
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.set(0, 1.72, 0.076);
  group.add(faceMesh);

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 0.52), gorgaMat);
  roofLeft.position.set(-0.68, 2.74, 0);
  roofLeft.rotation.z = 0.28;
  roofLeft.castShadow = true;
  group.add(roofLeft);

  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 0.52), gorgaMat);
  roofRight.position.set(0.68, 2.74, 0);
  roofRight.rotation.z = -0.28;
  roofRight.castShadow = true;
  group.add(roofRight);

  return group;
}
