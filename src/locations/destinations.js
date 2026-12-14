import * as THREE from 'three';
import {
  createGorgaTexture,
  createWoodTexture,
  createGateBannerTexture,
  createUlosTexture
} from '../world/textures.js';
import { createInWorldInfoBoard } from '../world/infoBoards.js';
import { createBatakNPC } from '../npc/npcFactory.js';

export function buildAllDestinations(scene) {
  const npcs = [];
  const zones = [];
  const animatables = {};

  const woodDarkMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture('#452715', '#261409'),
    roughness: 0.8
  });
  const woodWarmMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture('#6b4125', '#422512'),
    roughness: 0.78
  });
  const gorgaMat = new THREE.MeshStandardMaterial({
    map: createGorgaTexture('classic'),
    roughness: 0.68
  });
  const maroonMat = new THREE.MeshStandardMaterial({ color: '#7b1614', roughness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#d9a036', metalness: 0.55, roughness: 0.35 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#767068', roughness: 0.9 });

  const imgLoader = new THREE.TextureLoader();
  function createLandscapeFallback(kind) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 576;
    const ctx = canvas.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 576);
    sky.addColorStop(0, '#80b8d7');
    sky.addColorStop(0.62, '#e6d6ad');
    sky.addColorStop(1, '#789b70');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 576);

    if (kind === 'danau') {
      ctx.fillStyle = '#526f62';
      ctx.beginPath();
      ctx.moveTo(0, 330);
      ctx.lineTo(160, 185);
      ctx.lineTo(315, 300);
      ctx.lineTo(480, 165);
      ctx.lineTo(660, 305);
      ctx.lineTo(820, 190);
      ctx.lineTo(1024, 320);
      ctx.lineTo(1024, 430);
      ctx.lineTo(0, 430);
      ctx.fill();
      ctx.fillStyle = '#247b9b';
      ctx.fillRect(0, 350, 1024, 226);
      ctx.fillStyle = 'rgba(235,245,230,.38)';
      for (let y = 380; y < 560; y += 34) ctx.fillRect(0, y, 1024, 3);
      ctx.fillStyle = '#315e39';
      ctx.beginPath();
      ctx.ellipse(700, 380, 145, 32, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff7e8';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('DANAU TOBA • SUMATERA UTARA', 42, 72);
    } else {
      ctx.fillStyle = '#52665a';
      ctx.beginPath();
      ctx.moveTo(0, 80);
      ctx.lineTo(300, 160);
      ctx.lineTo(420, 85);
      ctx.lineTo(600, 175);
      ctx.lineTo(780, 75);
      ctx.lineTo(1024, 150);
      ctx.lineTo(1024, 576);
      ctx.lineTo(0, 576);
      ctx.fill();
      ctx.fillStyle = '#3d5148';
      ctx.beginPath();
      ctx.moveTo(0, 260);
      ctx.lineTo(360, 205);
      ctx.lineTo(470, 576);
      ctx.lineTo(0, 576);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(650, 200);
      ctx.lineTo(1024, 245);
      ctx.lineTo(1024, 576);
      ctx.lineTo(560, 576);
      ctx.fill();
      ctx.fillStyle = '#d8f3f2';
      ctx.fillRect(492, 190, 48, 330);
      ctx.fillStyle = 'rgba(220,248,255,.7)';
      ctx.fillRect(476, 205, 80, 300);
      ctx.fillStyle = '#247b9b';
      ctx.beginPath();
      ctx.ellipse(515, 520, 170, 35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff7e8';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('AIR TERJUN SIPISO-PISO', 42, 72);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  function createPhotoFrame(imgPath, width, height) {
    const frame = new THREE.Group();
    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.34, height + 0.34, 0.14),
      woodDarkMat
    );
    backing.position.y = height / 2 + 0.9;
    backing.castShadow = true;
    frame.add(backing);

    const photoMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      photoMat
    );
    photo.position.set(0, height / 2 + 0.9, 0.085);
    frame.add(photo);

    // Arsip ZIP tidak menyertakan foto Danau Toba dan Sipiso-piso.
    // Gunakan ilustrasi lokal sebagai fallback agar tidak muncul gambar rusak.
    const kind = imgPath.includes('danau') ? 'danau' : 'sipiso';
    imgLoader.load(
      imgPath,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        photoMat.map = tex;
        photoMat.needsUpdate = true;
      },
      undefined,
      () => {
        photoMat.map = createLandscapeFallback(kind);
        photoMat.needsUpdate = true;
      }
    );

    for (const sx of [-(width / 2 + 0.14), width / 2 + 0.14]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, height + 1.05, 8),
        woodDarkMat
      );
      post.position.set(sx, (height + 1.05) / 2, -0.02);
      frame.add(post);
    }

    return frame;
  }

  // =========================================================================
  // AREA 1 — GERBANG SUMATERA UTARA (Z = -4)
  // =========================================================================
  {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, -4);

    for (const side of [-1, 1]) {
      const px = side * 4.3;

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.1, 1.65), stoneMat);
      base.position.set(px, 0.55, 0);
      base.castShadow = true;
      base.receiveShadow = true;
      gateGroup.add(base);

      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 5.2, 1.15), woodDarkMat);
      pillar.position.set(px, 3.6, 0);
      pillar.castShadow = true;
      gateGroup.add(pillar);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.22, 3.6, 1.22), gorgaMat);
      panel.position.set(px, 3.6, 0);
      gateGroup.add(panel);

      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.1, 4), maroonMat);
      crown.position.set(px, 6.7, 0);
      crown.rotation.y = Math.PI / 4;
      gateGroup.add(crown);
    }

    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.95, 1.25), gorgaMat);
    crossBeam.position.set(0, 5.85, 0);
    crossBeam.castShadow = true;
    gateGroup.add(crossBeam);

    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.28, 2.2), woodDarkMat);
    roofLeft.position.set(-2.75, 7.15, 0);
    roofLeft.rotation.z = 0.34;
    gateGroup.add(roofLeft);

    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.28, 2.2), woodDarkMat);
    roofRight.position.set(2.75, 7.15, 0);
    roofRight.rotation.z = -0.34;
    gateGroup.add(roofRight);

    const bannerTex = createGateBannerTexture();
    const bannerMat = new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.45 });
    const bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.75), bannerMat);
    bannerMesh.position.set(0, 5.85, 0.65);
    gateGroup.add(bannerMesh);

    scene.add(gateGroup);

    const board1 = createInWorldInfoBoard({
      position: [4.8, 0, -8.5],
      rotationY: -0.55,
      subtitle: 'ZONA 1 • GERBANG PENYAMBUTAN',
      title: 'GORGA & FILOSOFI HORAS',
      accent: '#7b1614',
      lines: [
        '• Gorga adalah seni ukir tradisional Batak dengan tiga',
        '  warna sakral: Merah (keberanian), Putih (kesucian),',
        '  dan Hitam (kebijaksanaan & kewibawaan).',
        '• Sapaan "HORAS!" melambangkan doa keselamatan,',
        '  kesehatan, dan sukacita bagi setiap tamu.'
      ]
    });
    scene.add(board1);

    zones.push({
      id: 'gerbang',
      number: 1,
      name: 'Gerbang Sumatera Utara',
      shortTitle: 'Gerbang Gorga Batak',
      triggerPos: new THREE.Vector3(0, 0, -6.5),
      radius: 7.0,
      tag: 'ZONA 1 • GERBANG UTAMA',
      narration:
        'Horas! Selamat datang di Gerbang Budaya Sumatera Utara. Ukiran Gorga tiga warna—merah, putih, dan hitam—melambangkan keberanian, kesucian, serta kewibawaan masyarakat Batak.',
      description:
        'Gerbang masuk ini memadukan lengkung atap khas Batak Toba dengan ukiran Gorga tiga warna (merah, putih, hitam) yang melambangkan kosmologi Banua Ginjang, Banua Tonga, dan Banua Toru.',
      fact: 'Dalam tradisi Batak, tamu kehormatan selalu disambut dengan seruan "Horas!" sebanyak tiga kali sebagai ungkapan syukur kepada Tuhan Yang Maha Esa.',
      cinematic: {
        startPos: new THREE.Vector3(-4.2, 3.2, 5.5),
        endPos: new THREE.Vector3(4.2, 4.4, 3.8),
        lookAt: new THREE.Vector3(0, 4.3, -4.0)
      }
    });
  }

  // =========================================================================
  // AREA 2 — PANGGUNG TARI TOR-TOR & GONDANG (Sisi Kanan Jalan, Z = -24)
  // =========================================================================
  {
    const stageGroup = new THREE.Group();
    stageGroup.position.set(10.5, 0, -24);
    stageGroup.rotation.y = -Math.PI / 2;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.65, 6.4), woodDarkMat);
    deck.position.y = 0.325;
    deck.castShadow = true;
    deck.receiveShadow = true;
    stageGroup.add(deck);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.35, 6.55), gorgaMat);
    trim.position.y = 0.45;
    stageGroup.add(trim);

    for (const px of [-4.1, 4.1]) {
      for (const pz of [-2.8, 2.8]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.8, 10), woodDarkMat);
        post.position.set(px, 2.5, pz);
        post.castShadow = true;
        stageGroup.add(post);
      }
    }

    const backdrop = new THREE.Mesh(new THREE.BoxGeometry(8.4, 2.8, 0.18), gorgaMat);
    backdrop.position.set(0, 2.05, -2.85);
    stageGroup.add(backdrop);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.25, 7.0), maroonMat);
    canopy.position.set(0, 4.45, 0);
    stageGroup.add(canopy);

    const gondangRack = new THREE.Group();
    gondangRack.position.set(-2.7, 0.65, -1.2);
    const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 0.55), woodDarkMat);
    rackFrame.position.y = 0.42;
    gondangRack.add(rackFrame);

    for (let i = 0; i < 5; i++) {
      const rTop = 0.14 - i * 0.012;
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rTop * 0.82, 0.65, 12),
        maroonMat
      );
      drum.position.set(-0.85 + i * 0.42, 0.92, 0);
      drum.rotation.x = 0.22;
      gondangRack.add(drum);
    }
    stageGroup.add(gondangRack);

    const drummer = createBatakNPC({
      ulosType: 'sibolang',
      hasSortali: false,
      hasTaliTali: true,
      role: 'drummer'
    });
    drummer.root.position.set(-2.7, 0.65, -1.85);
    stageGroup.add(drummer.root);
    npcs.push({ ...drummer, phase: 0.2 });

    const dancerConfigs = [
      { x: -0.3, z: 0.6, ulos: 'ragidup', sortali: true, tali: false, phase: 0 },
      { x: 1.15, z: 0.4, ulos: 'sadum', sortali: true, tali: false, phase: 0.5 },
      { x: 2.55, z: 0.65, ulos: 'sibolang', sortali: false, tali: true, phase: 1.0 }
    ];
    dancerConfigs.forEach((dc) => {
      const dancer = createBatakNPC({
        ulosType: dc.ulos,
        hasSortali: dc.sortali,
        hasTaliTali: dc.tali,
        role: 'dancer'
      });
      dancer.root.position.set(dc.x, 0.65, dc.z);
      stageGroup.add(dancer.root);
      npcs.push({ ...dancer, phase: dc.phase });
    });

    scene.add(stageGroup);

    const board2 = createInWorldInfoBoard({
      position: [4.8, 0, -29.5],
      rotationY: -0.45,
      subtitle: 'ZONA 2 • SENI PERTUNJUKAN',
      title: 'TARI TOR-TOR & GONDANG',
      accent: '#8b1815',
      lines: [
        '• Tari Tor-Tor adalah tarian seremonial masyarakat Batak',
        '  yang diiringi tabuhan musik Gondang Sabangunan.',
        '• Gerakan tangan (manortor) melambangkan penghormatan,',
        '  doa restu, dan ikatan persaudaraan Dalihan Na Tolu.'
      ]
    });
    scene.add(board2);

    zones.push({
      id: 'tortor',
      number: 2,
      name: 'Panggung Tari Tor-Tor',
      shortTitle: 'Tari Tor-Tor',
      triggerPos: new THREE.Vector3(3.5, 0, -24),
      radius: 8.5,
      tag: 'ZONA 2 • SENI TARI & MUSIK',
      narration:
        'Ini adalah Panggung Tari Tor-Tor dan Gondang Sabangunan. Gerakan tangan manortor yang anggun mencerminkan doa restu, penghormatan leluhur, dan ikatan persaudaraan.',
      description:
        'Tari Tor-Tor ditampilkan pada upacara adat pernikahan, penyambutan tamu agung, maupun pesta syukur panen. Penari mengenakan kain Ulos dan menggerakkan telapak tangan mengikuti irama lima gendang Taganing.',
      fact: 'Sebelum menari, penari biasanya meminta izin dan berkat terlebih dahulu melalui alunan Gondang "Mula-mula" sebagai bentuk kerendahan hati.',
      cinematic: {
        startPos: new THREE.Vector3(2.5, 2.7, -18.5),
        endPos: new THREE.Vector3(2.8, 3.1, -29.2),
        lookAt: new THREE.Vector3(10.2, 2.1, -24.0)
      }
    });
  }

  // =========================================================================
  // AREA 3 — PERKAMPUNGAN RUMAH BOLON (Sisi Kiri Jalan, Z = -48)
  // =========================================================================
  {
    const villageGroup = new THREE.Group();
    villageGroup.position.set(-12.5, 0, -48);
    villageGroup.rotation.y = Math.PI / 2;

    const yard = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.8, 0.12, 20),
      new THREE.MeshStandardMaterial({ color: '#7d6952', roughness: 0.92 })
    );
    yard.position.y = 0.06;
    yard.receiveShadow = true;
    villageGroup.add(yard);

    const bolon = new THREE.Group();
    bolon.position.set(0, 0, -1.0);

    for (const px of [-2.4, -1.2, 0, 1.2, 2.4]) {
      for (const pz of [-1.7, 0, 1.7]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.9, 10), woodDarkMat);
        pillar.position.set(px, 0.95, pz);
        pillar.castShadow = true;
        bolon.add(pillar);
      }
    }

    const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.3, 4.5), woodDarkMat);
    floorDeck.position.y = 1.95;
    floorDeck.castShadow = true;
    bolon.add(floorDeck);

    const bodyWall = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.7, 4.0), woodWarmMat);
    bodyWall.position.y = 2.9;
    bodyWall.castShadow = true;
    bolon.add(bodyWall);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.14), gorgaMat);
    door.position.set(0, 2.72, 2.02);
    bolon.add(door);

    for (const wx of [-1.75, 1.75]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.62, 0.14), gorgaMat);
      win.position.set(wx, 2.95, 2.02);
      bolon.add(win);
    }

    const gorgaBelt = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.36, 4.1), gorgaMat);
    gorgaBelt.position.y = 3.55;
    bolon.add(gorgaBelt);

    const roofMat = new THREE.MeshStandardMaterial({
      color: '#221814',
      roughness: 0.9,
      side: THREE.DoubleSide
    });

    const prismShape = new THREE.Shape();
    prismShape.moveTo(-3.1, 0);
    prismShape.lineTo(3.1, 0);
    prismShape.lineTo(0, 2.25);
    prismShape.closePath();

    const prismGeo = new THREE.ExtrudeGeometry(prismShape, {
      depth: 5.4,
      bevelEnabled: false
    });
    prismGeo.translate(0, 0, -2.7);

    const solidRoofCore = new THREE.Mesh(prismGeo, roofMat);
    solidRoofCore.position.y = 3.72;
    solidRoofCore.castShadow = true;
    bolon.add(solidRoofCore);

    for (const endZ of [-2.85, 2.85]) {
      const hornL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.38), woodDarkMat);
      hornL.position.set(-1.55, 5.45, endZ);
      hornL.rotation.z = 0.62;
      bolon.add(hornL);

      const hornR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.38), woodDarkMat);
      hornR.position.set(1.55, 5.45, endZ);
      hornR.rotation.z = -0.62;
      bolon.add(hornR);

      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.45), gorgaMat);
      crest.position.set(0, 6.08, endZ);
      bolon.add(crest);
    }

    for (let s = 0; s < 6; s++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 0.32), woodWarmMat);
      rung.position.set(0, 0.3 + s * 0.3, 2.85 - s * 0.16);
      bolon.add(rung);
    }

    villageGroup.add(bolon);

    const villager1 = createBatakNPC({
      ulosType: 'sadum',
      hasSortali: true,
      role: 'villager'
    });
    villageGroup.add(villager1.root);
    npcs.push({
      ...villager1,
      basePos: [0, 0.12, 3.8],
      walkRadius: 2.3,
      phase: 0.4
    });

    scene.add(villageGroup);

    const board3 = createInWorldInfoBoard({
      position: [-4.8, 0, -41.5],
      rotationY: 0.52,
      subtitle: 'ZONA 3 • ARSITEKTUR TRADISIONAL',
      title: 'RUMAH BOLON BATAK TOBA',
      accent: '#5c3821',
      lines: [
        '• Rumah panggung ikonik dengan atap pelana berujung',
        '  menjulang yang kokoh menahan angin pegunungan.',
        '• Dihiasi ukiran Gorga & disusun dengan sistem pasak',
        '  kayu tradisional tanpa menggunakan paku besi.'
      ]
    });
    scene.add(board3);

    zones.push({
      id: 'rumah-bolon',
      number: 3,
      name: 'Perkampungan Rumah Bolon',
      shortTitle: 'Rumah Bolon',
      triggerPos: new THREE.Vector3(-3.5, 0, -48),
      radius: 9.0,
      tag: 'ZONA 3 • ARSITEKTUR ADAT',
      narration:
        'Di hadapan Anda berdiri Rumah Bolon, rumah adat panggung khas Batak Toba. Atapnya melengkung menyerupai punggung kerbau dan dirakit menggunakan pasak kayu tanpa sebatang paku pun.',
      description:
        'Rumah Bolon merupakan rumah adat suku Batak yang dibangun tanpa paku besi, melainkan menggunakan sistem pasak kayu yang sangat presisi dan tahan gempa. Kolong rumah dahulu digunakan untuk memelihara ternak.',
      fact: 'Jumlah anak tangga Rumah Bolon umumnya ganjil karena dalam kepercayaan Batak kuno angka ganjil melambangkan keberkahan bagi pemilik rumah.',
      cinematic: {
        startPos: new THREE.Vector3(-2.5, 3.0, -41.5),
        endPos: new THREE.Vector3(-2.8, 3.8, -54.5),
        lookAt: new THREE.Vector3(-12.5, 3.1, -48.0)
      }
    });
  }

  // =========================================================================
  // AREA 4 — PANORAMA DANAU TOBA & PULAU SAMOSIR (Sisi Kanan Jalan, Z = -76)
  // =========================================================================
  {
    const tobaGroup = new THREE.Group();
    tobaGroup.position.set(0, 0, -76);

    const shoreGeo = new THREE.PlaneGeometry(11.5, 64);
    shoreGeo.rotateX(-Math.PI / 2);
    const shoreMat = new THREE.MeshStandardMaterial({ color: '#c4a97e', roughness: 0.92 });
    const shore = new THREE.Mesh(shoreGeo, shoreMat);
    shore.position.set(9.0, 0.025, 0);
    shore.receiveShadow = true;
    tobaGroup.add(shore);

    const waterGeo = new THREE.PlaneGeometry(155, 220, 48, 48);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#14759e',
      emissive: '#083247',
      emissiveIntensity: 0.35,
      roughness: 0.15,
      metalness: 0.65
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.set(89.5, -0.22, -12);
    tobaGroup.add(waterMesh);
    animatables.waterGeo = waterGeo;
    animatables.waterBaseY = Float32Array.from(waterGeo.attributes.position.array);

    // Pulau Samosir di tengah danau
    const samosir = new THREE.Group();
    samosir.position.set(66, -0.25, -14);
    const islandBase = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 25, 3.2, 18),
      new THREE.MeshStandardMaterial({ color: '#3b6e35', roughness: 0.9 })
    );
    islandBase.position.y = 1.1;
    islandBase.scale.set(1.15, 1, 1.85);
    samosir.add(islandBase);

    const samosirPeak1 = new THREE.Mesh(
      new THREE.ConeGeometry(14, 15, 12),
      new THREE.MeshStandardMaterial({ color: '#2b5428', roughness: 0.92, flatShading: true })
    );
    samosirPeak1.position.set(-2, 8.2, -7);
    samosir.add(samosirPeak1);
    tobaGroup.add(samosir);

    // Dermaga Kayu
    const pier = new THREE.Group();
    pier.position.set(16.0, 0.25, 0);
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 2.7), woodWarmMat);
    pierDeck.castShadow = true;
    pier.add(pierDeck);

    for (let px = -6.5; px <= 7.5; px += 2.8) {
      for (const pz of [-1.1, 1.1]) {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.8, 8), woodDarkMat);
        piling.position.set(px, -0.35, pz);
        pier.add(piling);
      }
    }
    tobaGroup.add(pier);

    // Perahu Tradisional Batak (Solu)
    const boat = new THREE.Group();
    boat.position.set(17.5, -0.05, -4.8);
    boat.rotation.y = 0.28;
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.48, 5.6, 10), maroonMat);
    hull.rotation.z = Math.PI / 2;
    hull.scale.set(0.65, 1, 1.15);
    boat.add(hull);
    const boatTrim = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.18, 1.5), gorgaMat);
    boatTrim.position.y = 0.38;
    boat.add(boatTrim);
    tobaGroup.add(boat);
    animatables.boat = boat;

    const lakeGuest = createBatakNPC({
      ulosType: 'ragidup',
      hasSortali: true,
      role: 'lakeVisitor'
    });
    lakeGuest.root.position.set(17.0, 0.35, 0.4);
    lakeGuest.root.rotation.y = -Math.PI / 2;
    tobaGroup.add(lakeGuest.root);
    npcs.push({ ...lakeGuest, phase: 0.8 });

    // Bingkai Foto HD Danau Toba & Samosir menghadap jalan
    const tobaPhotoBoard = createPhotoFrame('/images/danau-toba.jpg', 5.6, 3.15);
    tobaPhotoBoard.position.set(5.4, 0, -79.5);
    tobaPhotoBoard.rotation.y = -0.78;
    scene.add(tobaPhotoBoard);

    scene.add(tobaGroup);

    const board4 = createInWorldInfoBoard({
      position: [4.8, 0, -71.5],
      rotationY: -0.5,
      subtitle: 'ZONA 4 • KEAJAIBAN ALAM DUNIA',
      title: 'DANAU TOBA & PULAU SAMOSIR',
      accent: '#135a78',
      lines: [
        '• Danau vulkanik terbesar di dunia (panjang ±100 km)',
        '  yang terbentuk dari letusan supervolcano Gunung Toba.',
        '• Di tengah danau berdiri Pulau Samosir yang menjadi',
        '  pusat peradaban serta sejarah budaya Batak Toba.'
      ]
    });
    scene.add(board4);

    zones.push({
      id: 'danau-toba',
      number: 4,
      name: 'Panorama Danau Toba & Samosir',
      shortTitle: 'Danau Toba',
      triggerPos: new THREE.Vector3(4.5, 0, -76),
      radius: 10.5,
      tag: 'ZONA 4 • DESTINASI ALAM IKONIK',
      narration:
        'Selamat datang di Danau Toba dan Pulau Samosir. Danau kaldera vulkanik terbesar di dunia sepanjang 100 kilometer ini menjadi jantung peradaban serta pusat sejarah budaya Batak Toba.',
      description:
        'Terbentang luas di hadapan Anda adalah Danau Toba beserta Pulau Samosir di tengahnya. Perahu tradisional Solu bersandar di dermaga kayu sebagai sarana transportasi masyarakat pesisir.',
      fact: 'Danau Toba telah resmi ditetapkan sebagai UNESCO Global Geopark karena nilai geologi, ekologi, dan warisan budayanya yang luar biasa.',
      cinematic: {
        startPos: new THREE.Vector3(2.0, 2.8, -73.0),
        endPos: new THREE.Vector3(14.5, 3.6, -75.5),
        lookAt: new THREE.Vector3(22.0, 2.2, -78.5)
      }
    });
  }

  // =========================================================================
  // AREA 5 — GALERI KAIN ULOS & TENUN TRADISIONAL (Sisi Kiri Jalan, Z = -104)
  // =========================================================================
  {
    const ulosGallery = new THREE.Group();
    ulosGallery.position.set(-10.5, 0, -104);
    ulosGallery.rotation.y = Math.PI / 2;

    const floor = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.35, 6.2), woodWarmMat);
    floor.position.y = 0.175;
    floor.receiveShadow = true;
    ulosGallery.add(floor);

    for (const px of [-3.9, 3.9]) {
      for (const pz of [-2.7, 2.7]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 3.4, 8), woodDarkMat);
        post.position.set(px, 1.9, pz);
        ulosGallery.add(post);
      }
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.24, 6.8), maroonMat);
    roof.position.y = 3.7;
    ulosGallery.add(roof);

    const ulosTypes = ['ragidup', 'sibolang', 'sadum'];
    ulosTypes.forEach((ut, idx) => {
      const gx = -2.4 + idx * 2.4;
      const frameGroup = new THREE.Group();
      frameGroup.position.set(gx, 0.35, -1.6);

      const standL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8), woodDarkMat);
      standL.position.set(-0.75, 1.25, 0);
      frameGroup.add(standL);

      const standR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8), woodDarkMat);
      standR.position.set(0.75, 1.25, 0);
      frameGroup.add(standR);

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 8), goldMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.y = 2.42;
      frameGroup.add(bar);

      const clothMat = new THREE.MeshStandardMaterial({
        map: createUlosTexture(ut),
        side: THREE.DoubleSide,
        roughness: 0.75
      });
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.05), clothMat);
      cloth.position.y = 1.38;
      frameGroup.add(cloth);

      ulosGallery.add(frameGroup);
    });

    const weaver = createBatakNPC({
      ulosType: 'ragidup',
      hasSortali: true,
      role: 'weaver'
    });
    weaver.root.position.set(0, 0.35, 0.45);
    ulosGallery.add(weaver.root);
    npcs.push({ ...weaver, phase: 0.3 });

    scene.add(ulosGallery);

    const board5 = createInWorldInfoBoard({
      position: [-4.8, 0, -98.5],
      rotationY: 0.48,
      subtitle: 'ZONA 5 • WARISAN WASRA NUSANTARA',
      title: 'GALERI TENUN KAIN ULOS',
      accent: '#7b1614',
      lines: [
        '• Kain Ulos merupakan simbol kehangatan, kasih sayang,',
        '  dan restu dalam setiap siklus kehidupan masyarakat Batak.',
        '• Motif populer: Ulos Ragidup (kehidupan), Sibolang',
        '  (duka/penghormatan), dan Sadum (sukacita & pesta).'
      ]
    });
    scene.add(board5);

    zones.push({
      id: 'kain-ulos',
      number: 5,
      name: 'Galeri Tenun Kain Ulos',
      shortTitle: 'Kain Ulos',
      triggerPos: new THREE.Vector3(-3.5, 0, -104),
      radius: 8.5,
      tag: 'ZONA 5 • KERAJINAN TENUN ADAT',
      narration:
        'Ini adalah Galeri Kain Ulos. Ditenun secara tradisional dengan alat tenun gedogan, Ulos melambangkan kehangatan kasih sayang, doa restu, dan penghormatan tertinggi.',
      description:
        'Kain Ulos ditenun secara tradisional menggunakan alat tenun gedogan dengan benang kapas yang diwarnai bahan alami. Memberikan Ulos (mangulosi) adalah bentuk penghormatan tertinggi.',
      fact: 'Proses menenun satu helai Ulos Ragidup kelas tinggi bisa memakan waktu berminggu-minggu karena kerumitan motif sambungan tengahnya.',
      cinematic: {
        startPos: new THREE.Vector3(-3.0, 2.4, -99.5),
        endPos: new THREE.Vector3(-3.2, 2.6, -108.5),
        lookAt: new THREE.Vector3(-10.5, 1.9, -104.0)
      }
    });
  }

  // =========================================================================
  // AREA 6 — KAWASAN KULINER KHAS SUMATERA UTARA (Sisi Kanan Jalan, Z = -128)
  // =========================================================================
  {
    const foodCourt = new THREE.Group();
    foodCourt.position.set(9.8, 0, -128);
    foodCourt.rotation.y = -Math.PI / 2;

    const patio = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.25, 5.8), stoneMat);
    patio.position.y = 0.125;
    patio.receiveShadow = true;
    foodCourt.add(patio);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.05, 1.25), woodDarkMat);
    counter.position.set(0, 0.75, 0.6);
    foodCourt.add(counter);

    const counterFront = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.55, 1.3), gorgaMat);
    counterFront.position.set(0, 0.78, 0.62);
    foodCourt.add(counterFront);

    // Sajian khas Sumatera Utara di atas meja: Arsik, Saksang, dan Bika Ambon.
    // Semua prop ditempatkan di atas permukaan counter (y ~= 1.29), bukan melayang.
    const plateMat = new THREE.MeshStandardMaterial({ color: '#eee5d2', roughness: 0.42 });
    const bowlMat = new THREE.MeshStandardMaterial({ color: '#f0e4cc', roughness: 0.38 });
    const foodGold = new THREE.MeshStandardMaterial({ color: '#c77a25', roughness: 0.72 });
    const foodRed = new THREE.MeshStandardMaterial({ color: '#7f321c', roughness: 0.78 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#315b2d', roughness: 0.9 });
    const foodTopY = 1.30;

    // Piring Arsik ikan mas dengan bumbu kuning dan daun aromatik.
    const arsik = new THREE.Group();
    arsik.position.set(-2.45, foodTopY, 0.58);
    const arsikPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.72, 0.10, 24), plateMat);
    arsikPlate.position.y = 0.06;
    arsik.add(arsikPlate);
    const fishBody = new THREE.Mesh(new THREE.SphereGeometry(0.43, 12, 8), foodGold);
    fishBody.scale.set(1.35, 0.38, 0.62);
    fishBody.position.y = 0.25;
    fishBody.rotation.z = -0.08;
    arsik.add(fishBody);
    const fishHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), foodGold);
    fishHead.position.set(0.55, 0.27, 0);
    arsik.add(fishHead);
    const fishTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), foodGold);
    fishTail.position.set(-0.64, 0.25, 0);
    fishTail.rotation.z = -Math.PI / 2;
    arsik.add(fishTail);
    for (let i = 0; i < 3; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 5), leafMat);
      leaf.scale.set(1.3, 0.12, 0.55);
      leaf.position.set(-0.18 + i * 0.2, 0.18, -0.28 + (i % 2) * 0.2);
      leaf.rotation.y = i * 0.8;
      arsik.add(leaf);
    }
    foodCourt.add(arsik);

    // Mangkuk Saksang: potongan daging berbumbu berwarna cokelat kemerahan.
    const saksang = new THREE.Group();
    saksang.position.set(0, foodTopY, 0.58);
    const saksangBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.34, 20, 1, false), bowlMat);
    saksangBowl.position.y = 0.18;
    saksang.add(saksangBowl);
    const stew = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.48, 0.12, 20), foodRed);
    stew.position.y = 0.37;
    saksang.add(stew);
    for (let i = 0; i < 7; i++) {
      const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), foodGold);
      const a = i * Math.PI * 2 / 7;
      chunk.position.set(Math.cos(a) * 0.29, 0.47 + (i % 2) * 0.035, Math.sin(a) * 0.29);
      chunk.scale.set(1.15, 0.75, 0.9);
      saksang.add(chunk);
    }
    foodCourt.add(saksang);

    // Bika Ambon: potongan kue kuning berpori di atas nampan kecil.
    const bika = new THREE.Group();
    bika.position.set(2.45, foodTopY, 0.58);
    const bikaTray = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.9), plateMat);
    bikaTray.position.y = 0.05;
    bika.add(bikaTray);
    const cakeMat = new THREE.MeshStandardMaterial({ color: '#e5ad35', roughness: 0.86 });
    for (let i = 0; i < 4; i++) {
      const slice = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.36), cakeMat);
      slice.position.set(-0.36 + (i % 2) * 0.48, 0.25, i < 2 ? -0.18 : 0.18);
      bika.add(slice);
      // Lubang-lubang kecil pada sisi kue memberi kesan sarang Bika Ambon.
      for (let j = 0; j < 3; j++) {
        const pore = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), foodGold);
        pore.position.set(slice.position.x - 0.12 + j * 0.12, 0.25 + (j % 2) * 0.07, 0.006 + slice.position.z);
        bika.add(pore);
      }
    }
    foodCourt.add(bika);

    for (const px of [-3.6, 3.6]) {
      for (const pz of [-1.4, 1.2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.1, 8), woodDarkMat);
        post.position.set(px, 1.75, pz);
        foodCourt.add(post);
      }
    }
    const stallRoof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.22, 3.4), maroonMat);
    stallRoof.position.set(0, 3.35, -0.1);
    stallRoof.rotation.x = 0.12;
    foodCourt.add(stallRoof);

    const vendor = createBatakNPC({
      ulosType: 'sadum',
      hasSortali: true,
      role: 'vendor'
    });
    vendor.root.position.set(0, 0.25, -0.45);
    foodCourt.add(vendor.root);
    npcs.push({ ...vendor, phase: 0.5 });

    scene.add(foodCourt);

    const board6 = createInWorldInfoBoard({
      position: [4.8, 0, -123.5],
      rotationY: -0.48,
      subtitle: 'ZONA 6 • WARISAN RASA NUSANTARA',
      title: 'KULINER KHAS SUMATERA UTARA',
      accent: '#9b4d12',
      lines: [
        '• Arsik: Ikan mas bumbu kuning khas Batak dengan rempah',
        '  andaliman, asam cikala, dan bawang batak.',
        '• Saksang & Daun Ubi Tumbuk: Hidangan rempah kaya cita rasa.',
        '• Bika Ambon: Kue legit bersarang khas Kota Medan.'
      ]
    });
    scene.add(board6);

    zones.push({
      id: 'kuliner',
      number: 6,
      name: 'Sentra Kuliner Khas Sumut',
      shortTitle: 'Kuliner Sumut',
      triggerPos: new THREE.Vector3(3.5, 0, -128),
      radius: 8.5,
      tag: 'ZONA 6 • GASTRONOMI TRADISIONAL',
      narration:
        'Selamat datang di Sentra Kuliner Sumatera Utara! Nikmati kekayaan cita rasa rempah endemik Andaliman pada hidangan Arsik dan Saksang, serta manis legitnya Bika Ambon khas Medan.',
      description:
        'Kekayaan kuliner Sumatera Utara bertumpu pada rempah endemik seperti Andaliman (merica Batak) yang memberi sensasi getir segar di lidah, berpadu dengan sajian manis legendaris Bika Ambon.',
      fact: 'Andaliman hanya tumbuh subur di dataran tinggi sekitar Danau Toba dan sulit dibudidayakan di luar wilayah Sumatera Utara!',
      cinematic: {
        startPos: new THREE.Vector3(3.0, 2.3, -123.5),
        endPos: new THREE.Vector3(3.2, 2.5, -132.5),
        lookAt: new THREE.Vector3(9.8, 1.6, -128.0)
      }
    });
  }

  // =========================================================================
  // AREA 7 — PATUNG SIGALE-GALE & AIR TERJUN SIPISO-PISO (Ujung Jalur, Z = -154)
  // Area terbuka lebar, bebas penghalang gunung, dilengkapi foto realistis HD
  // =========================================================================
  {
    const finaleGroup = new THREE.Group();
    finaleGroup.position.set(0, 0, -154);

    // Plaza batu luas menyatu dengan tanah
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(10.5, 11.2, 0.16, 28),
      stoneMat
    );
    plaza.position.y = 0.08;
    plaza.receiveShadow = true;
    finaleGroup.add(plaza);

    // 1. Peti Beroda & Patung Kayu SIGALE-GALE (Sisi Kiri Plaza)
    const sigaleGroup = new THREE.Group();
    sigaleGroup.position.set(-4.2, 0.16, -1.5);
    sigaleGroup.rotation.y = 0.38;

    const woodenBox = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 1.4), gorgaMat);
    woodenBox.position.y = 0.6;
    woodenBox.castShadow = true;
    sigaleGroup.add(woodenBox);

    for (const wx of [-0.8, 0.8]) {
      for (const wz of [-0.72, 0.72]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12), woodDarkMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.24, wz);
        sigaleGroup.add(wheel);
      }
    }

    const sigalePuppet = createBatakNPC({
      skinColor: '#9c663c',
      shirtColor: '#221512',
      ulosType: 'ragidup',
      hasSortali: false,
      hasTaliTali: true,
      role: 'dancer',
      scale: 1.15
    });
    sigalePuppet.root.position.set(0, 1.12, 0);
    sigaleGroup.add(sigalePuppet.root);
    npcs.push({ ...sigalePuppet, phase: 0.1 });

    finaleGroup.add(sigaleGroup);

    // 2. Tebing SIPISO-PISO dengan bukaan/lubang alami di tengah.
    // Dinding dibuat sebagai satu geometri berlubang (bukan dua bongkah yang
    // nyaris menutup aliran). Air terjun benar-benar berada di dalam bukaan.
    const waterfallGroup = new THREE.Group();
    waterfallGroup.position.set(4.5, 0.16, -2.5);
    waterfallGroup.rotation.y = -0.32;

    const cliffFaceMat = new THREE.MeshStandardMaterial({
      color: '#77786f', roughness: 0.96, flatShading: true
    });
    const cliffSideMat = new THREE.MeshStandardMaterial({
      color: '#555c54', roughness: 0.98, flatShading: true
    });
    const cliffTopMat = new THREE.MeshStandardMaterial({
      color: '#536d43', roughness: 0.98, flatShading: true
    });

    // Siluet luar tebing dan lubang berbentuk lengkung. Lubang menembus penuh
    // dinding sehingga langit/latar terlihat di sekeliling tirai air.
    const cliffShape = new THREE.Shape();
    cliffShape.moveTo(-5.15, 0.02);
    cliffShape.lineTo(5.15, 0.02);
    cliffShape.lineTo(5.35, 2.25);
    cliffShape.lineTo(4.95, 4.75);
    cliffShape.lineTo(4.05, 6.75);
    cliffShape.lineTo(2.65, 7.45);
    cliffShape.lineTo(-2.65, 7.45);
    cliffShape.lineTo(-4.05, 6.75);
    cliffShape.lineTo(-4.95, 4.75);
    cliffShape.lineTo(-5.35, 2.25);
    cliffShape.closePath();

    const waterfallOpening = new THREE.Path();
    waterfallOpening.moveTo(-1.62, 0.22);
    waterfallOpening.lineTo(-1.62, 5.55);
    waterfallOpening.quadraticCurveTo(-1.58, 6.45, -0.72, 6.63);
    waterfallOpening.quadraticCurveTo(0, 6.82, 0.72, 6.63);
    waterfallOpening.quadraticCurveTo(1.58, 6.45, 1.62, 5.55);
    waterfallOpening.lineTo(1.62, 0.22);
    waterfallOpening.closePath();
    cliffShape.holes.push(waterfallOpening);

    const cliffGeometry = new THREE.ExtrudeGeometry(cliffShape, {
      depth: 1.35, bevelEnabled: true, bevelSegments: 1,
      steps: 1, bevelSize: 0.12, bevelThickness: 0.12, curveSegments: 8
    });
    cliffGeometry.computeVertexNormals();
    const cliffWall = new THREE.Mesh(cliffGeometry, [cliffFaceMat, cliffSideMat]);
    cliffWall.position.set(0, 0, -0.72);
    cliffWall.castShadow = true;
    cliffWall.receiveShadow = true;
    waterfallGroup.add(cliffWall);

    // Pecahan batu rendah di kaki sisi luar untuk transisi tebing ke tanah.
    const talusGeo = new THREE.IcosahedronGeometry(1, 1);
    const talus = [
      { x: -4.35, y: 0.52, z: 0.05, sx: 1.05, sy: 0.62, sz: 0.9 },
      { x: -3.45, y: 0.34, z: 0.32, sx: 0.72, sy: 0.38, sz: 0.62 },
      { x: 4.35, y: 0.48, z: 0.02, sx: 1.0, sy: 0.58, sz: 0.9 },
      { x: 3.55, y: 0.32, z: 0.34, sx: 0.68, sy: 0.36, sz: 0.58 }
    ];
    talus.forEach((r, i) => {
      const mesh = new THREE.Mesh(talusGeo, i % 2 ? cliffSideMat : cliffFaceMat);
      mesh.position.set(r.x, r.y, r.z);
      mesh.scale.set(r.sx, r.sy, r.sz);
      mesh.rotation.set(0.08 * i, 0.31 * i, 0.12 * (i - 1));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      waterfallGroup.add(mesh);
    });

    // Bibir sungai kecil di atas lubang: sumber air terlihat datang dari puncak.
    const sourceWaterMat = new THREE.MeshStandardMaterial({
      color: '#398da5', roughness: 0.24, metalness: 0.08,
      transparent: true, opacity: 0.88
    });
    const sourceWater = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.10, 1.05), sourceWaterMat
    );
    sourceWater.position.set(0, 6.56, -0.02);
    waterfallGroup.add(sourceWater);

    // Tirai air berlapis, sedikit berombak, membentang dari puncak lubang
    // hingga kolam. Ditempatkan di belakang bibir batu, bukan di depan tebing.
    const streamMat = new THREE.MeshStandardMaterial({
      color: '#a9e7f0', emissive: '#247d99', emissiveIntensity: 0.12,
      roughness: 0.2, metalness: 0.02, transparent: true,
      opacity: 0.86, side: THREE.DoubleSide, depthWrite: false
    });
    const streamGeo = new THREE.PlaneGeometry(2.48, 6.25, 24, 48);
    const streamPos = streamGeo.attributes.position;
    for (let i = 0; i < streamPos.count; i++) {
      const x = streamPos.getX(i);
      const y = streamPos.getY(i);
      const edge = Math.abs(x) / 1.24;
      streamPos.setX(i, x + Math.sin(y * 1.7 + x * 2.6) * 0.055 * (0.25 + edge));
      streamPos.setZ(i, Math.sin(y * 2.4 + x * 4.0) * 0.035);
    }
    streamGeo.computeVertexNormals();
    const waterfallStream = new THREE.Mesh(streamGeo, streamMat);
    waterfallStream.position.set(0, 3.40, 0.43);
    waterfallStream.renderOrder = 3;
    waterfallGroup.add(waterfallStream);
    animatables.waterfall = waterfallStream;

    // Garis aliran tipis di permukaan tirai memberi kilau tanpa membuatnya
    // tampak seperti lembaran kaca/balok biru.
    const highlightMat = new THREE.MeshBasicMaterial({
      color: '#e4fbff', transparent: true, opacity: 0.25,
      side: THREE.DoubleSide, depthWrite: false
    });
    for (const x of [-0.82, -0.28, 0.36, 0.88]) {
      const highlight = new THREE.Mesh(
        new THREE.PlaneGeometry(0.035, 5.75, 1, 24), highlightMat
      );
      highlight.position.set(x, 3.38, 0.47);
      highlight.renderOrder = 4;
      waterfallGroup.add(highlight);
    }

    const poolMat = new THREE.MeshStandardMaterial({
      color: '#147f9d', emissive: '#06465b', emissiveIntensity: 0.12,
      roughness: 0.2, metalness: 0.1
    });
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.25, 40), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.23, 1.02);
    pool.scale.set(1.42, 0.82, 1);
    pool.receiveShadow = true;
    waterfallGroup.add(pool);

    // Riak melingkar sederhana di titik jatuh air.
    const rippleMat = new THREE.MeshBasicMaterial({
      color: '#a8eaf2', transparent: true, opacity: 0.42,
      side: THREE.DoubleSide, depthWrite: false
    });
    for (const radius of [0.55, 0.92, 1.28]) {
      const ripple = new THREE.Mesh(new THREE.RingGeometry(radius, radius + 0.035, 40), rippleMat);
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.set(0, 0.245, 1.02);
      ripple.scale.set(1.25, 0.72, 1);
      waterfallGroup.add(ripple);
    }

    const spray = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(Array.from({ length: 54 }, (_, i) =>
        new THREE.Vector3(Math.sin(i * 12.7) * 1.45, 0.25 + (i % 9) * 0.095, 0.95 + Math.cos(i * 8.3) * 0.72)
      )),
      new THREE.PointsMaterial({ color: '#e0faff', size: 0.065, transparent: true, opacity: 0.58 })
    );
    waterfallGroup.add(spray);

    // Rumput hanya di tepian luar tebing; tidak ada semak/batu di dalam lubang.
    for (const side of [-1, 1]) {
      const grassCap = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 1), cliffTopMat
      );
      grassCap.position.set(side * 4.05, 6.92, -0.25);
      grassCap.scale.set(1.15, 0.34, 0.88);
      grassCap.rotation.z = side * 0.08;
      grassCap.castShadow = true;
      waterfallGroup.add(grassCap);
    }

    finaleGroup.add(waterfallGroup);

    // 3. Bingkai Foto HD Realistis Air Terjun Sipiso-piso di tengah-kanan plaza
    const sipisoPhotoBoard = createPhotoFrame('/images/sipiso-piso.jpg', 5.2, 2.95);
    sipisoPhotoBoard.position.set(-8.0, 1.65, 1.7);
    sipisoPhotoBoard.rotation.y = 0.32;
    finaleGroup.add(sipisoPhotoBoard);

    scene.add(finaleGroup);

    const board7 = createInWorldInfoBoard({
      position: [-4.6, 0, -148.5],
      rotationY: 0.35,
      subtitle: 'ZONA 7 • LEGENDA & ALAM KARO',
      title: 'SIGALE-GALE & SIPISO-PISO',
      accent: '#7b1614',
      lines: [
        '• Sigale-gale: Boneka kayu legendaris dari Pulau Samosir',
        '  yang digerakkan sistem tali rahasia untuk menari Tor-Tor.',
        '• Air Terjun Sipiso-piso: Air terjun setinggi ±120 meter',
        '  di Tanah Karo yang bermuara langsung ke Danau Toba.'
      ]
    });
    scene.add(board7);

    zones.push({
      id: 'sigale-sipisopiso',
      number: 7,
      name: 'Sigale-gale & Air Terjun Sipiso-piso',
      shortTitle: 'Sigale-gale & Sipiso-piso',
      triggerPos: new THREE.Vector3(0, 0, -149.5),
      radius: 10.0,
      tag: 'ZONA 7 • LEGENDA & PESONA KARO',
      narration:
        'Anda telah tiba di destinasi puncak: Patung legendaris Sigale-gale dari Samosir yang menari dengan sistem tali rahasia, berdampingan dengan kemegahan Air Terjun Sipiso-piso setinggi 120 meter di Tanah Karo.',
      description:
        'Di ujung perjalanan budaya ini berdiri patung legendaris Sigale-gale dari Samosir berdampingan dengan tebing Air Terjun Sipiso-piso dari Kabupaten Karo yang menjulang di sisi utara Danau Toba.',
      fact: 'Nama "Sipiso-piso" berasal dari kata "piso" (pisau) karena derasnya aliran air terjun dari ketinggian 120 meter tampak tajam berkilau seperti bilah pisau.',
      cinematic: {
        startPos: new THREE.Vector3(-4.5, 3.1, -143.5),
        endPos: new THREE.Vector3(4.5, 3.8, -144.5),
        lookAt: new THREE.Vector3(0.2, 2.6, -155.5)
      }
    });
  }

  // Validasi layout destinasi saat build: mencegah ID ganda, koordinat tidak valid,
  // serta radius interaksi yang saling tumpang tindih tanpa sengaja.
  const zoneIds = new Set();
  zones.forEach((zone) => {
    if (zoneIds.has(zone.id)) console.warn(`[Layout] ID destinasi duplikat: ${zone.id}`);
    zoneIds.add(zone.id);
    if (!Number.isFinite(zone.triggerPos.x) || !Number.isFinite(zone.triggerPos.z) || zone.radius <= 0) {
      console.warn(`[Layout] Koordinat/radius destinasi tidak valid: ${zone.name}`);
    }
  });
  for (let i = 0; i < zones.length; i++) {
    for (let j = i + 1; j < zones.length; j++) {
      const a = zones[i];
      const b = zones[j];
      const distance = a.triggerPos.distanceTo(b.triggerPos);
      if (distance < a.radius + b.radius) {
        console.warn(`[Layout] Area interaksi ${a.name} dan ${b.name} berpotensi bertumpuk.`);
      }
    }
  }

  return { npcs, zones, animatables };
}

export function updateDestinationAnimations(animatables, elapsed) {
  if (animatables.waterGeo && animatables.waterBaseY) {
    const pos = animatables.waterGeo.attributes.position;
    const base = animatables.waterBaseY;
    for (let i = 0; i < pos.count; i++) {
      const idx = i * 3;
      const x = base[idx];
      const z = base[idx + 2];
      const wave =
        Math.sin(x * 0.14 + elapsed * 1.6) * 0.12 +
        Math.cos(z * 0.16 + elapsed * 1.2) * 0.1;
      pos.setY(i, base[idx + 1] + wave);
    }
    pos.needsUpdate = true;
  }

  if (animatables.boat) {
    animatables.boat.position.y = -0.05 + Math.sin(elapsed * 1.8) * 0.06;
    animatables.boat.rotation.z = Math.sin(elapsed * 1.4) * 0.035;
  }

  if (animatables.waterfall) {
    const pulse = 0.42 + Math.sin(elapsed * 8) * 0.12;
    animatables.waterfall.material.emissiveIntensity = pulse;
  }
}
