import * as THREE from 'three';
import { createCobbleTexture, createGrassTexture, createWoodTexture, createGorgaTexture } from './textures.js';

export function buildEnvironment(scene) {
  scene.background = new THREE.Color('#84c0e8');
  scene.fog = new THREE.FogExp2('#9ecce6', 0.0036);

  const hemiLight = new THREE.HemisphereLight('#fff7e8', '#3c5a32', 1.05);
  hemiLight.position.set(0, 50, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff1d6', 1.9);
  sunLight.position.set(55, 72, -35);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 260;
  const d = 85;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Daratan rumput membentang hingga ke belakang Zona 7 (Z = -230) agar tidak terpotong
  const grassTex = createGrassTexture();
  const groundMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.92,
    metalness: 0.02
  });

  const groundGeo = new THREE.PlaneGeometry(150, 280);
  groundGeo.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.set(-63, 0, -96);
  ground.receiveShadow = true;
  scene.add(ground);

  // Jalan Utama Lurus Batu Alam
  const roadTex = createCobbleTexture();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.85,
    metalness: 0.05
  });
  const roadGeo = new THREE.PlaneGeometry(6.4, 184);
  roadGeo.rotateX(-Math.PI / 2);
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.position.set(0, 0.02, -79);
  road.receiveShadow = true;
  scene.add(road);

  // Kerb Batu Kiri & Kanan Jalan
  const kerbMat = new THREE.MeshStandardMaterial({ color: '#8d8377', roughness: 0.85 });
  const kerbGeo = new THREE.BoxGeometry(0.45, 0.14, 184);
  const kerbLeft = new THREE.Mesh(kerbGeo, kerbMat);
  kerbLeft.position.set(-3.4, 0.07, -79);
  kerbLeft.receiveShadow = true;
  scene.add(kerbLeft);

  const kerbRight = new THREE.Mesh(kerbGeo, kerbMat);
  kerbRight.position.set(3.4, 0.07, -79);
  kerbRight.receiveShadow = true;
  scene.add(kerbRight);

  const nearHillMat = new THREE.MeshStandardMaterial({
    color: '#284a32',
    roughness: 0.94,
    flatShading: true
  });
  const midHillMat = new THREE.MeshStandardMaterial({
    color: '#345c44',
    roughness: 0.95,
    flatShading: true
  });
  const farHillMat = new THREE.MeshStandardMaterial({
    color: '#477063',
    roughness: 0.96,
    flatShading: true
  });

  function addHill(x, z, radius, height, mat, seed = 1) {
    const geo = new THREE.ConeGeometry(radius, height, 14);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vy = pos.getY(i);
      const ratio = 1 - Math.max(0, (vy + height * 0.5) / height);
      pos.setX(i, pos.getX(i) + Math.sin(i * 1.9 + seed) * 2.2 * ratio);
      pos.setZ(i, pos.getZ(i) + Math.cos(i * 2.3 + seed) * 2.2 * ratio);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, height * 0.5 - 2.0, z);
    scene.add(mesh);
  }

  // Barisan perbukitan barat (sisi kiri jauh)
  const westHills = [
    [-62, 12, 34, 24], [-70, -16, 38, 28], [-76, -46, 42, 32],
    [-74, -78, 40, 30], [-72, -112, 42, 34], [-70, -148, 44, 34], [-68, -188, 46, 36]
  ];
  westHills.forEach(([x, z, r, h], idx) => addHill(x, z, r, h, idx % 2 === 0 ? nearHillMat : midHillMat, idx + 1));

  // Pegunungan utara jauh di belakang Zona 7 (Z = -215) agar area Zona 7 di Z = -154 terbuka lebar & tidak tertutup gunung!
  const northHills = [
    [-42, -212, 42, 32], [2, -218, 46, 34], [48, -214, 46, 35], [92, -206, 48, 36]
  ];
  northHills.forEach(([x, z, r, h], idx) => addHill(x, z, r, h, farHillMat, idx + 20));

  // Barisan pegunungan seberang Danau Toba di sisi timur
  const eastLakeHills = [
    [124, -168, 52, 38], [140, -128, 56, 42], [148, -88, 60, 44],
    [144, -48, 56, 40], [130, -12, 52, 36]
  ];
  eastLakeHills.forEach(([x, z, r, h], idx) => addHill(x, z, r, h, farHillMat, idx + 40));

  buildInstancedFoliage(scene);
  buildRoadsideDecor(scene);
}

function buildInstancedFoliage(scene) {
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#4d321e', roughness: 0.9 });
  const leafDarkMat = new THREE.MeshStandardMaterial({ color: '#244d26', roughness: 0.85 });
  const leafLightMat = new THREE.MeshStandardMaterial({ color: '#356832', roughness: 0.82 });

  const treePositions = [
    [-16, -6, 1.15], [-24, -14, 1.3], [-19, -32, 1.0], [-28, -42, 1.35],
    [-21, -58, 1.1], [-27, -72, 1.25], [-19, -86, 1.05], [-26, -102, 1.3],
    [-20, -116, 1.15], [-28, -134, 1.35], [-22, -150, 1.1], [-18, -168, 1.2],
    [14, -4, 1.1], [22, -12, 1.25], [16, -28, 1.0], [18, -46, 1.15],
    [15, -60, 0.95], [16, -112, 1.05], [18, -132, 1.2], [18, -152, 1.05],
    [-12, 8, 1.1], [12, 8, 1.15], [-20, 14, 1.3], [20, 14, 1.25]
  ];

  const count = treePositions.length;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 3.4, 7);
  const crown1Geo = new THREE.ConeGeometry(1.9, 3.6, 8);
  const crown2Geo = new THREE.ConeGeometry(1.45, 3.0, 8);

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const crowns1 = new THREE.InstancedMesh(crown1Geo, leafDarkMat, count);
  const crowns2 = new THREE.InstancedMesh(crown2Geo, leafLightMat, count);

  trunks.castShadow = true;
  crowns1.castShadow = true;

  const dummy = new THREE.Object3D();
  treePositions.forEach(([x, z, s], i) => {
    dummy.position.set(x, 1.7 * s, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = i * 1.1;
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 4.1 * s, z);
    dummy.updateMatrix();
    crowns1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 5.7 * s, z);
    dummy.updateMatrix();
    crowns2.setMatrixAt(i, dummy.matrix);
  });

  scene.add(trunks, crowns1, crowns2);

  const bushGeo = new THREE.DodecahedronGeometry(0.65, 1);
  const bushMat = new THREE.MeshStandardMaterial({ color: '#3b7334', roughness: 0.85 });
  const bushCoords = [];
  for (let z = 4; z >= -146; z -= 9) {
    if (Math.abs(z + 18) > 4 && Math.abs(z + 44) > 5 && Math.abs(z + 75) > 7 && Math.abs(z + 106) > 4 && Math.abs(z + 132) > 4) {
      bushCoords.push([-4.2, z]);
      bushCoords.push([4.2, z]);
    }
  }
  const bushes = new THREE.InstancedMesh(bushGeo, bushMat, bushCoords.length);
  bushCoords.forEach(([x, z], i) => {
    const sc = 0.75 + (i % 3) * 0.22;
    dummy.position.set(x, 0.35 * sc, z);
    dummy.scale.set(sc * 1.2, sc * 0.85, sc * 1.2);
    dummy.rotation.y = i * 0.8;
    dummy.updateMatrix();
    bushes.setMatrixAt(i, dummy.matrix);
  });
  scene.add(bushes);
}

function buildRoadsideDecor(scene) {
  const woodTex = createWoodTexture('#4a2b18', '#2c180c');
  const gorgaTex = createGorgaTexture('classic');
  const postMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#ffe8a3',
    emissive: '#ffb84d',
    emissiveIntensity: 1.4
  });

  const postGeo = new THREE.CylinderGeometry(0.09, 0.12, 3.2, 8);
  const lanternGeo = new THREE.BoxGeometry(0.34, 0.42, 0.34);
  const roofGeo = new THREE.ConeGeometry(0.36, 0.28, 4);
  const roofMat = new THREE.MeshStandardMaterial({ color: '#7b1614', roughness: 0.7 });

  for (let z = -4; z >= -142; z -= 19) {
    for (const side of [-1, 1]) {
      const x = side * 3.85;
      const group = new THREE.Group();
      group.position.set(x, 0, z);

      const post = new THREE.Mesh(postGeo, postMat);
      post.position.y = 1.6;
      post.castShadow = true;
      group.add(post);

      const lantern = new THREE.Mesh(lanternGeo, lampGlowMat);
      lantern.position.y = 3.25;
      group.add(lantern);

      const cap = new THREE.Mesh(roofGeo, roofMat);
      cap.position.y = 3.58;
      cap.rotation.y = Math.PI / 4;
      group.add(cap);

      const flagGeo = new THREE.PlaneGeometry(0.45, 1.3);
      const flagMat = new THREE.MeshStandardMaterial({
        map: gorgaTex,
        side: THREE.DoubleSide,
        roughness: 0.75
      });
      const flag = new THREE.Mesh(flagGeo, flagMat);
      flag.position.set(side * -0.28, 2.2, 0);
      group.add(flag);

      scene.add(group);
    }
  }

  const benchPositions = [
    [-4.6, -30, Math.PI / 2],
    [4.6, -60, -Math.PI / 2],
    [-4.6, -94, Math.PI / 2],
    [4.6, -122, -Math.PI / 2]
  ];
  const seatGeo = new THREE.BoxGeometry(1.7, 0.1, 0.55);
  const backGeo = new THREE.BoxGeometry(1.7, 0.45, 0.08);
  const legGeo = new THREE.BoxGeometry(0.1, 0.45, 0.5);

  benchPositions.forEach(([x, z, rotY]) => {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    bench.rotation.y = rotY;

    const seat = new THREE.Mesh(seatGeo, postMat);
    seat.position.y = 0.45;
    seat.castShadow = true;
    bench.add(seat);

    const back = new THREE.Mesh(backGeo, postMat);
    back.position.set(0, 0.72, -0.23);
    back.rotation.x = -0.15;
    bench.add(back);

    for (const lx of [-0.65, 0.65]) {
      const leg = new THREE.Mesh(legGeo, postMat);
      leg.position.set(lx, 0.22, 0);
      bench.add(leg);
    }
    scene.add(bench);
  });
}
