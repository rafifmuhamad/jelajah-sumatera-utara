import './styles/main.css';
import * as THREE from 'three';
import { buildEnvironment } from './world/environment.js';
import { buildAllDestinations, updateDestinationAnimations } from './locations/destinations.js';
import { updateNPCAnimations } from './npc/npcFactory.js';
import { InputController } from './controls/inputController.js';
import { FirstPersonPlayer } from './player/firstPersonPlayer.js';
import { SoundManager } from './ui/soundManager.js';

const container = document.getElementById('game-container');
const startScreen = document.getElementById('start-screen');
const hud = document.getElementById('hud');
const btnStart = document.getElementById('btn-start');
const btnInteract = document.getElementById('btn-interact');
const btnInteractLabel = document.getElementById('btn-interact-label');
const hudLocationName = document.getElementById('hud-location-name');
const hudProgressText = document.getElementById('hud-progress-text');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudHint = document.getElementById('hud-hint');

// Elemen Overlay Tur Sinematik Otomatis
const cinematicOverlay = document.getElementById('cinematic-overlay');
const cinematicBadge = document.getElementById('cinematic-badge');
const cinematicTitle = document.getElementById('cinematic-title');
const cinematicNarration = document.getElementById('cinematic-narration');
const cinematicTimerFill = document.getElementById('cinematic-timer-fill');
const btnSkipCinematic = document.getElementById('btn-skip-cinematic');

// Elemen Modal Info
const infoModal = document.getElementById('info-modal');
const modalZoneTag = document.getElementById('modal-zone-tag');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const modalFactText = document.getElementById('modal-fact-text');
const btnReplayCinematic = document.getElementById('btn-replay-cinematic');
const btnCloseModal = document.getElementById('btn-close-modal');

// Elemen Pause & Selesai
const pauseModal = document.getElementById('pause-modal');
const pauseProgress = document.getElementById('pause-progress');
const btnPause = document.getElementById('btn-pause');
const btnResume = document.getElementById('btn-resume');
const btnRestart = document.getElementById('btn-restart');
const btnAudio = document.getElementById('btn-audio');

const completeModal = document.getElementById('complete-modal');
const completeStamps = document.getElementById('complete-stamps');
const btnContinueExplore = document.getElementById('btn-continue-explore');
const btnReplay = document.getElementById('btn-replay');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 340);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

buildEnvironment(scene);
const { npcs, zones, animatables } = buildAllDestinations(scene);

const player = new FirstPersonPlayer(camera);
const sound = new SoundManager();

const gameState = {
  started: false,
  paused: false,
  modalOpen: false,
  completedShown: false,
  activeZone: null,
  lastViewedZone: null,
  discoveredIds: new Set(),
  cinematic: {
    active: false,
    zone: null,
    elapsed: 0,
    duration: 7.5
  }
};

const input = new InputController(
  {
    joystickZone: document.getElementById('joystick-zone'),
    joystickStick: document.getElementById('joystick-stick'),
    touchLookZone: document.getElementById('touch-look-zone'),
    btnInteract
  },
  {
    onInteract: () => {
      if (!gameState.started || gameState.paused || gameState.modalOpen || gameState.cinematic.active) return;
      if (gameState.activeZone) {
        startZoneCinematic(gameState.activeZone);
      }
    },
    onPauseToggle: () => {
      if (!gameState.started || gameState.modalOpen || gameState.cinematic.active) return;
      setPaused(!gameState.paused);
    }
  }
);

function updateProgressUI() {
  const count = gameState.discoveredIds.size;
  const total = zones.length;
  hudProgressText.textContent = `${count} / ${total}`;
  pauseProgress.textContent = `${count} / ${total}`;
  hudProgressFill.style.width = `${(count / total) * 100}%`;
}

// Memulai Tur Sinematik Otomatis + Narasi Pemandu Budaya
function startZoneCinematic(zone) {
  const isFirstTime = !gameState.discoveredIds.has(zone.id);
  if (isFirstTime) {
    gameState.discoveredIds.add(zone.id);
    updateProgressUI();
    sound.playDiscoverChime();
  }

  gameState.lastViewedZone = zone;
  gameState.cinematic.active = true;
  gameState.cinematic.zone = zone;
  gameState.cinematic.elapsed = 0;

  hud.classList.add('hidden');
  infoModal.classList.add('hidden');
  cinematicBadge.textContent = `🎬 TUR SINEMATIK • ZONA ${zone.number}`;
  cinematicTitle.textContent = zone.name;
  cinematicNarration.textContent = zone.narration;
  cinematicTimerFill.style.width = '0%';
  cinematicOverlay.classList.remove('hidden');
}

function finishZoneCinematic() {
  const zone = gameState.cinematic.zone;
  gameState.cinematic.active = false;
  gameState.cinematic.zone = null;
  cinematicOverlay.classList.add('hidden');
  hud.classList.remove('hidden');

  if (zone) {
    openZoneModal(zone);
  }
}

function openZoneModal(zone) {
  gameState.modalOpen = true;
  gameState.lastViewedZone = zone;
  modalZoneTag.textContent = zone.tag;
  modalTitle.textContent = zone.name;
  modalBody.textContent = zone.description;
  modalFactText.textContent = zone.fact;
  infoModal.classList.remove('hidden');
}

function closeZoneModal() {
  infoModal.classList.add('hidden');
  gameState.modalOpen = false;

  if (gameState.discoveredIds.size === zones.length && !gameState.completedShown) {
    gameState.completedShown = true;
    showCompletionScreen();
  }
}

function showCompletionScreen() {
  gameState.modalOpen = true;
  completeStamps.innerHTML = zones
    .map((z) => `<div class="stamp-item">✅ ${z.shortTitle}</div>`)
    .join('');
  completeModal.classList.remove('hidden');
}

function setPaused(val) {
  gameState.paused = val;
  pauseModal.classList.toggle('hidden', !val);
}

function resetGame() {
  gameState.discoveredIds.clear();
  gameState.completedShown = false;
  gameState.modalOpen = false;
  gameState.paused = false;
  gameState.cinematic.active = false;
  updateProgressUI();
  player.reset();
  cinematicOverlay.classList.add('hidden');
  pauseModal.classList.add('hidden');
  completeModal.classList.add('hidden');
  infoModal.classList.add('hidden');
  hud.classList.remove('hidden');
}

btnStart.addEventListener('click', () => {
  startScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  gameState.started = true;
  sound.init();
});

btnSkipCinematic.addEventListener('click', finishZoneCinematic);
btnReplayCinematic.addEventListener('click', () => {
  if (gameState.lastViewedZone) {
    gameState.modalOpen = false;
    startZoneCinematic(gameState.lastViewedZone);
  }
});

btnCloseModal.addEventListener('click', closeZoneModal);
btnPause.addEventListener('click', () => setPaused(true));
btnResume.addEventListener('click', () => setPaused(false));
btnRestart.addEventListener('click', resetGame);
btnReplay.addEventListener('click', resetGame);
btnContinueExplore.addEventListener('click', () => {
  completeModal.classList.add('hidden');
  gameState.modalOpen = false;
});

btnAudio.addEventListener('click', () => {
  const active = sound.toggle();
  btnAudio.textContent = active ? '🔊' : '🔇';
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  updateDestinationAnimations(animatables, elapsed);
  updateNPCAnimations(npcs, elapsed);

  // Mode Tur Sinematik Otomatis (kamera meluncur halus menyorot objek + penjelasan muncul)
  if (gameState.cinematic.active && gameState.cinematic.zone) {
    const cin = gameState.cinematic;
    cin.elapsed += dt;
    const rawT = Math.min(cin.elapsed / cin.duration, 1);
    const smoothT = rawT * rawT * (3 - 2 * rawT);

    const { startPos, endPos, lookAt } = cin.zone.cinematic;
    camera.position.lerpVectors(startPos, endPos, smoothT);
    camera.lookAt(lookAt);

    cinematicTimerFill.style.width = `${rawT * 100}%`;

    if (rawT >= 1) {
      finishZoneCinematic();
    }

    renderer.render(scene, camera);
    return;
  }

  if (gameState.started && !gameState.paused && !gameState.modalOpen) {
    const moveVec = input.getMovementVector();
    const lookDelta = input.consumeLookDelta();
    player.update(dt, moveVec, lookDelta);

    let nearest = null;
    let nearestDist = Infinity;

    for (const z of zones) {
      const dist = player.position.distanceTo(z.triggerPos);
      if (dist <= z.radius && dist < nearestDist) {
        nearest = z;
        nearestDist = dist;
      }
    }

    gameState.activeZone = nearest;

    if (nearest) {
      hudLocationName.textContent = `${nearest.number}. ${nearest.name}`;
      btnInteract.disabled = false;
      btnInteractLabel.textContent = `TUR SINEMATIK
${nearest.shortTitle.toUpperCase()}`;
      hudHint.textContent = `Anda berada di ${nearest.name} — tekan TUR SINEMATIK untuk melihat penjelasan`;

      // Otomatis jalankan cinematic + penjelasan saat pertama kali mendekati zona
      if (!gameState.discoveredIds.has(nearest.id)) {
        startZoneCinematic(nearest);
      }
    } else {
      hudLocationName.textContent = 'Jalur Wisata Budaya Sumut';
      btnInteract.disabled = true;
      btnInteractLabel.textContent = `DEKATI
DESTINASI`;
      hudHint.textContent =
        gameState.discoveredIds.size < zones.length
          ? 'Susuri jalan utama ke depan untuk menemukan destinasi berikutnya'
          : 'Semua 7 zona budaya telah dijelajahi! Nikmati suasana Danau Toba';
    }
  }

  renderer.render(scene, camera);
}

animate();
