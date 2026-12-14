import * as THREE from 'three';

export function createGorgaTexture(variant = 'classic') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = variant === 'gold' ? '#24140e' : '#1b1412';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#9c1b18';
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, 484, 484);

  ctx.strokeStyle = '#f5f0e6';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, 456, 456);

  for (let i = 48; i < 464; i += 46) {
    ctx.fillStyle = i % 92 === 0 ? '#a81d19' : '#f5f0e6';
    ctx.beginPath();
    ctx.moveTo(i, 36);
    ctx.lineTo(i + 23, 66);
    ctx.lineTo(i + 46, 36);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(i, 476);
    ctx.lineTo(i + 23, 446);
    ctx.lineTo(i + 46, 476);
    ctx.closePath();
    ctx.fill();
  }

  const drawSpiral = (cx, cy, maxR) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#a81d19';
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 3.5; a += 0.15) {
      const r = (a / (Math.PI * 3.5)) * maxR;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f7f3eb';
    ctx.beginPath();
    for (let a = 0.35; a < Math.PI * 3.3; a += 0.15) {
      const r = (a / (Math.PI * 3.5)) * (maxR - 6);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (a === 0.35) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawSpiral(165, 256, 78);
  drawSpiral(347, 256, 78);

  ctx.strokeStyle = '#e0a63b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(256, 120);
  ctx.lineTo(315, 256);
  ctx.lineTo(256, 392);
  ctx.lineTo(197, 256);
  ctx.closePath();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createUlosTexture(type = 'ragidup') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (type === 'sibolang') {
    ctx.fillStyle = '#182232';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? '#3f5b78' : '#d8e0e8';
      ctx.fillRect(18, y, 220, 4);
    }
  } else if (type === 'sadum') {
    ctx.fillStyle = '#8b1714';
    ctx.fillRect(0, 0, 256, 512);
    const colors = ['#f2b636', '#ffffff', '#191414', '#e0582b'];
    for (let y = 20; y < 492; y += 24) {
      ctx.fillStyle = colors[(y / 24) % colors.length];
      ctx.fillRect(14, y, 228, 7);
    }
  } else {
    ctx.fillStyle = '#7b1614';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = '#181414';
    ctx.fillRect(0, 0, 44, 512);
    ctx.fillRect(212, 0, 44, 512);
    ctx.fillStyle = '#f4efe6';
    ctx.fillRect(54, 155, 148, 202);
    ctx.fillStyle = '#7b1614';
    for (let y = 168; y < 345; y += 18) {
      ctx.fillRect(64, y, 128, 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTexture(baseColor = '#5b361e', grainColor = '#3a2010') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = grainColor;
  for (let i = 0; i < 65; i++) {
    const y = (i * 19) % 256;
    ctx.globalAlpha = 0.25 + (i % 4) * 0.1;
    ctx.fillRect(0, y, 256, 2 + (i % 3));
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createCobbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#6e665f';
  ctx.fillRect(0, 0, 512, 512);

  const shades = ['#857c73', '#786f66', '#91877d', '#665e57'];
  const rows = 8;
  const cols = 6;
  const rw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (rw * 0.5);
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = shades[(r * 3 + c + 4) % shades.length];
      ctx.beginPath();
      ctx.roundRect(c * rw + offset + 4, r * rh + 4, rw - 8, rh - 8, 10);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 46);
  return tex;
}

export function createGrassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#477a38';
  ctx.fillRect(0, 0, 256, 256);

  const tones = ['#3d6b30', '#548c42', '#4c803c', '#5e9649'];
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = tones[i % tones.length];
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillRect(x, y, 4, 7);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(38, 48);
  return tex;
}

export function createGateBannerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#6f1311';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#e5ab3c';
  ctx.lineWidth = 12;
  ctx.strokeRect(12, 12, 1000, 232);

  ctx.fillStyle = '#f8f2e4';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HORAS! SELAMAT DATANG DI', 512, 86);

  ctx.fillStyle = '#ffd166';
  ctx.font = '900 56px sans-serif';
  ctx.fillText('JELAJAH BUDAYA SUMATERA UTARA', 512, 162);

  ctx.fillStyle = '#f2e6cf';
  ctx.font = '600 22px sans-serif';
  ctx.fillText('Danau Toba • Rumah Bolon • Tari Tor-Tor • Kain Ulos • Kuliner • Sigale-gale & Sipiso-piso', 512, 212);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createInfoBoardTexture({ subtitle, title, lines, accent = '#8b1815' }) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f5ebd6';
  ctx.fillRect(0, 0, 768, 512);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 768, 128);

  ctx.strokeStyle = '#3b2110';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 754, 498);

  ctx.fillStyle = '#ffd372';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(subtitle.toUpperCase(), 36, 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px sans-serif';
  ctx.fillText(title, 36, 98);

  ctx.fillStyle = '#24160d';
  ctx.font = '600 25px sans-serif';
  let y = 182;
  for (const line of lines) {
    ctx.fillText(line, 36, y);
    y += 42;
  }

  ctx.fillStyle = accent;
  ctx.fillRect(36, 434, 696, 46);
  ctx.fillStyle = '#fff8eb';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Dekati lokasi atau tekan TUR SINEMATIK untuk penjelasan otomatis', 384, 464);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
