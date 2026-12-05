import * as THREE from 'three';
import { levels, getLevel } from '../levels/index.js';
import { createWorld } from './world.js';
import { Player } from './player.js';
import { createInput } from './input.js';
import { createParticleSystem } from './particles.js';
import { createHud, formatDuration } from '../components/GameHUD.js';
import { createMenu, calculateStars, formatStars } from '../components/LevelSelect.js';
import { createCharacterPicker } from '../components/CharacterPicker.js';
import { gameSounds } from '../audio/soundEffects.js';
import { isAudioMuted, toggleAudioMuted } from '../audio/audioContext.js';
import { startBackgroundMusic, startBossMusic, startHomeMusic, pauseBackgroundMusic } from '../audio/backgroundMusic.js';

const MAX_LIVES = 5;

export function initGame() {
  const gameStage = document.querySelector('#game-stage');
  const canvas = document.querySelector('#game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 280);
  scene.add(new THREE.HemisphereLight(0xf3ffff, 0x72a779, 1.35));
  const sunlight = new THREE.DirectionalLight(0xffffe3, 1.9);
  sunlight.position.set(-16, 28, 18);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(window.innerWidth < 760 ? 1024 : 1536, window.innerWidth < 760 ? 1024 : 1536);
  sunlight.shadow.camera.left = -26;
  sunlight.shadow.camera.right = 26;
  sunlight.shadow.camera.top = 26;
  sunlight.shadow.camera.bottom = -26;
  sunlight.shadow.camera.near = 1;
  sunlight.shadow.camera.far = 95;
  sunlight.shadow.bias = -0.0005;
  scene.add(sunlight);
  scene.add(sunlight.target);
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(4.5, 24, 18), new THREE.MeshBasicMaterial({ color: 0xfff0ba }));
  sunDisc.position.set(28, 28, -100);
  scene.add(sunDisc);

  const input = createInput();
  const hud = createHud();
  const menu = createMenu(levels);
  const characterPicker = createCharacterPicker(menu.totalBestCrystals());
  const particles = createParticleSystem(scene);
  const player = new Player(scene, characterPicker.selectedId());
  characterPicker.onSelect((characterId) => player.setCharacter(characterId));
  let currentLevel = getLevel(1);
  let world;
  let isPlaying = false;
  let isPaused = false;
  let lives = MAX_LIVES;
  let levelElapsedSeconds = 0;
  let respawnCount = 0;
  let lastDisplayedSecond = -1;
  let previousTime = 0;
  let quakeWasActive = false;
  let rafId = 0;

  const cameraGoal = new THREE.Vector3();
  const lookGoal = new THREE.Vector3();
  const cameraLook = new THREE.Vector3();

  const pauseScreen = document.querySelector('#pause-screen');
  const completeScreen = document.querySelector('#complete-screen');
  const gameOverScreen = document.querySelector('#game-over-screen');
  const gameOverLevelName = document.querySelector('#game-over-level-name');
  const gameOverReplayButton = document.querySelector('#game-over-replay-button');
  const gameOverMenuButton = document.querySelector('#game-over-menu-button');
  const homeScreen = document.querySelector('#home-screen');
  const continueButton = document.querySelector('#continue-button');
  const openLevelsButton = document.querySelector('#open-levels-button');
  const levelBackButton = document.querySelector('#level-back-button');
  const optionsButton = document.querySelector('#options-button');
  const creditsButton = document.querySelector('#credits-button');
  const exitButton = document.querySelector('#exit-button');
  const optionsDialog = document.querySelector('#options-dialog');
  const creditsDialog = document.querySelector('#credits-dialog');
  const homeAudioButton = document.querySelector('#home-audio-button');
  const resetGameDataButton = document.querySelector('#reset-game-data-button');
  const closeOptionsButton = document.querySelector('#close-options-button');
  const closeCreditsButton = document.querySelector('#close-credits-button');
  const homeFeedback = document.querySelector('#home-feedback');
  const homeLevelCount = document.querySelector('#home-level-count');
  const homeCrystalCount = document.querySelector('#home-crystal-count');
  const homeCharacterCount = document.querySelector('#home-character-count');
  const muteButton = document.querySelector('#mute-button');
  const pauseButton = document.querySelector('#pause-button');
  const resumeButton = document.querySelector('#resume-button');
  const restartLevelButton = document.querySelector('#restart-level-button');
  const menuButton = document.querySelector('#menu-button');
  const replayButton = document.querySelector('#replay-button');
  const nextLevelButton = document.querySelector('#next-level-button');
  const finishMenuButton = document.querySelector('#finish-menu-button');

  function syncMuteButton() {
    const muted = isAudioMuted();
    if (muteButton) {
      muteButton.textContent = muted ? '🔇' : '🔊';
      muteButton.setAttribute('aria-pressed', String(muted));
      muteButton.setAttribute('aria-label', muted ? 'Nyalakan suara' : 'Matikan suara');
    }
    if (homeAudioButton) homeAudioButton.textContent = muted ? 'SOUND OFF' : 'SOUND ON';
  }

  function updateSunlightFollow() {
    const px = player.root.position.x;
    const pz = player.root.position.z;
    sunlight.position.set(px - 16, 28, pz + 18);
    sunlight.target.position.set(px, 0, pz - 8);
    sunlight.target.updateMatrixWorld();
  }

  function syncHomeStats() {
    if (homeLevelCount) homeLevelCount.textContent = String(levels.length);
    const crystalCount = menu.totalBestCrystals();
    if (homeCrystalCount) homeCrystalCount.textContent = String(crystalCount);
    if (homeCharacterCount) {
      homeCharacterCount.textContent = String(crystalCount >= 10 ? 5 : crystalCount >= 5 ? 4 : 3);
    }
  }

  function setSceneColors(level) {
    scene.background = new THREE.Color(level.colors.sky);
    scene.fog = new THREE.Fog(level.colors.fog, 35, 205);
  }

  function loadLevel(id) {
    const next = getLevel(id);
    world?.dispose();
    currentLevel = next;
    world = createWorld(scene, currentLevel);
    setSceneColors(currentLevel);
    const startY = currentLevel.start.y ?? world.getGroundHeight(currentLevel.start.x, currentLevel.start.z) ?? 0;
    player.reset({ x: currentLevel.start.x, y: startY, z: currentLevel.start.z });
    levelElapsedSeconds = 0;
    respawnCount = 0;
    lastDisplayedSecond = 0;
    quakeWasActive = false;
    updateSunlightFollow();

    hud.setLevel(currentLevel);
    hud.setCrystals(0, currentLevel.crystals.length);
    camera.position.set(currentLevel.start.x, startY + 6.3, currentLevel.start.z + 10.2);
    cameraLook.set(currentLevel.start.x, startY + 0.85, currentLevel.start.z - 4.8);
    camera.lookAt(cameraLook);
  }

  function startLevelMusic() {
    if (currentLevel.boss) startBossMusic();
    else startBackgroundMusic();
  }

  function startGame(id = menu.selectedId()) {
    lives = MAX_LIVES;
    loadLevel(id);
    homeScreen.hidden = true;
    menu.hide();
    pauseScreen.hidden = true;
    completeScreen.hidden = true;
    gameOverScreen.hidden = true;
    hud.show();
    hud.setLives(lives, MAX_LIVES);
    isPlaying = true;
    startLevelMusic();
    isPaused = false;
    if (currentLevel.boss) {
      hud.announce(`BOSS ${currentLevel.id}: ${currentLevel.boss.name}! Terus bergerak!`, 'warning');
    }
  }

  function pauseGame() {
    if (!isPlaying) return;
    isPlaying = false;
    pauseBackgroundMusic();
    isPaused = true;
    pauseScreen.hidden = false;
  }

  function resumeGame() {
    if (!isPaused) return;
    pauseScreen.hidden = true;
    isPaused = false;
    isPlaying = true;
    startLevelMusic();
  }

  function finishGameOver() {
    isPlaying = false;
    isPaused = false;
    pauseBackgroundMusic();
    hud.clearAnnouncement();
    hud.hide();
    gameOverLevelName.textContent = currentLevel.title;
    gameOverScreen.hidden = false;
  }

  function finishLevel() {
    isPlaying = false;
    gameOverScreen.hidden = true;
    gameSounds.finish();
    pauseBackgroundMusic();
    const count = world.collectedCount();
    const stars = calculateStars(currentLevel, count, levelElapsedSeconds);
    const prevTotal = menu.totalBestCrystals();
    menu.unlock(currentLevel.id + 1);
    menu.saveRecord(currentLevel.id, count, levelElapsedSeconds, stars, respawnCount);
    const nextTotal = menu.totalBestCrystals();
    characterPicker.refresh(nextTotal);
    syncHomeStats();
    const unlockedNewCharacter = prevTotal < 5 && nextTotal >= 5 ? 'Piko terbuka! ' : prevTotal < 10 && nextTotal >= 10 ? 'Luna terbuka! ' : '';

    const parTime = currentLevel.parTime ?? 60;
    const score = count * 1000
      + stars * 250
      + Math.max(0, Math.round((parTime - levelElapsedSeconds) * 20))
      + Math.max(0, 300 - respawnCount * 50);
    document.querySelector('#complete-title').textContent = currentLevel.title;
    document.querySelector('#complete-score').textContent = String(score).padStart(6, '0');
    document.querySelector('#complete-stars').textContent = formatStars(stars);
    document.querySelector('#complete-summary').textContent = `${unlockedNewCharacter}Lintasan berhasil ditaklukkan!`;
    document.querySelector('#complete-crystal-count').textContent = `${count} / ${currentLevel.crystals.length}`;
    document.querySelector('#complete-time').textContent = formatDuration(levelElapsedSeconds);
    document.querySelector('#complete-respawns').textContent = respawnCount === 0 ? '0 jatuh (Sempurna!)' : `${respawnCount} jatuh`;
    document.querySelector('#complete-par-hint').textContent = `3★: semua kristal + waktu ≤ ${formatDuration(parTime)}`;
    nextLevelButton.hidden = currentLevel.id >= levels.length;
    completeScreen.hidden = false;
  }

  function resize() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function frame(time) {
    rafId = requestAnimationFrame(frame);
    const seconds = time * 0.001;
    const dt = Math.min((time - previousTime) * 0.001 || 0, 0.035);
    previousTime = time;
    world.update(dt, seconds, isPlaying, player.root.position.z);
    particles.update(dt);

    if (isPlaying) {
      const earthquake = world.earthquakeIntensity();
      if (earthquake > 0 && !quakeWasActive) hud.announce('GEMPA BUMI! Tetap bergerak dan hindari meteor!', 'warning');
      quakeWasActive = earthquake > 0;
      levelElapsedSeconds += dt;
      const wholeSec = Math.floor(levelElapsedSeconds);
      if (wholeSec !== lastDisplayedSecond) {
        lastDisplayedSecond = wholeSec;
        hud.setStats(levelElapsedSeconds, respawnCount);
      }

      const controls = input.read();
      player.update(dt, controls, world, {
        onJump: () => {
          gameSounds.jump();
          particles.emitDust({ x: player.root.position.x, y: player.root.position.y + 0.04, z: player.root.position.z, color: 0xe9f5d1, count: 9, scale: 1.05 });
        },
        onLand: () => {
          particles.emitDust({ x: player.root.position.x, y: player.root.position.y + 0.05, z: player.root.position.z, color: 0xf3e7c7, count: 12, scale: 1.25, life: 0.48 });
        },
        onBounce: (pad) => {
          gameSounds.bounce();
          particles.emitBurst({ x: pad.x, y: pad.y + 0.35, z: pad.z, color: 0xffd15c, count: 12, speed: 4.2, upward: 4.0, scale: 1, life: 0.48 });
        },
        onHit: () => {
          gameSounds.hit();
          particles.emitBurst({ x: player.root.position.x, y: player.root.position.y + 0.9, z: player.root.position.z, color: 0xff7b5c, count: 14, speed: 5.2, upward: 3.2, scale: 1, life: 0.48 });
          lives = Math.max(0, lives - 1);
          hud.setLives(lives, MAX_LIVES);
          hud.announce(`Kena rintangan! Sisa nyawa ${lives}`, 'warning');
          if (lives === 0) finishGameOver();
        },
        onCheckpoint: (checkpoint) => {
          gameSounds.checkpoint();
          particles.emitBurst({ x: checkpoint.x, y: (checkpoint.y ?? player.root.position.y) + 1.4, z: checkpoint.z, color: 0xffd36b, count: 14, speed: 4.0, upward: 3.5, scale: 1, life: 0.55 });
          hud.announce(`Checkpoint tercapai: ${checkpoint.name}`, 'success');
        },
        onRespawn: () => {
          respawnCount += 1;
          hud.setStats(levelElapsedSeconds, respawnCount);
          gameSounds.respawn();
          hud.announce('Ups! Kamu kembali ke checkpoint.', 'warning');
        },
      });

      if (isPlaying) {
        const collected = world.collectAt(player.root.position.x, player.root.position.z, player.root.position.y);
        if (collected) {
          gameSounds.collect();
          particles.emitBurst({ x: collected.x, y: collected.y, z: collected.z, color: 0x5ef2df, count: 12, speed: 3.8, upward: 3.0, scale: 0.95, life: 0.5 });
          const count = world.collectedCount();
          hud.setCrystals(count, currentLevel.crystals.length);
          hud.announce('Kristal ditemukan!', 'success');
        }
        hud.updateProgress(currentLevel, player.root.position.z);
        updateSunlightFollow();
        if (player.root.position.z <= currentLevel.finishZ && world.isOnTrack(player.root.position.x, player.root.position.z)) finishLevel();
      }
    }

    cameraGoal.set(player.root.position.x * 0.6, player.root.position.y + 6.1, player.root.position.z + 10.8);
    lookGoal.set(player.root.position.x * 0.7, player.root.position.y + 0.85, player.root.position.z - 4.9);
    camera.position.lerp(cameraGoal, 1 - Math.exp(-dt * 3.6));
    cameraLook.lerp(lookGoal, 1 - Math.exp(-dt * 4.2));
    const quakeShake = isPlaying ? world.earthquakeIntensity() : 0;
    camera.position.x += Math.sin(seconds * 61) * quakeShake * 0.22;
    camera.position.y += Math.cos(seconds * 47) * quakeShake * 0.1;
    camera.lookAt(cameraLook);
    renderer.render(scene, camera);
  }

  const onMuteClick = () => {
    toggleAudioMuted();
    syncMuteButton();
  };
  const onHomeAudioClick = () => {
    toggleAudioMuted();
    syncMuteButton();
  };
  const onResetGameData = () => {
    if (!window.confirm('Reset semua data game? Progres, rekor, karakter pilihan, dan pengaturan suara akan dihapus.')) return;
    try {
      ['pulauParkourUnlockedLevel', 'pulauParkourRecords', 'pulauParkourCharacter', 'pulauParkourMuted']
        .forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.error('Gagal menghapus data game tersimpan.', error);
      if (homeFeedback) homeFeedback.textContent = 'Data game gagal direset. Coba muat ulang halaman.';
      return;
    }
    window.location.reload();
  };
  const onShowOptions = () => {
    optionsDialog.hidden = false;
    creditsDialog.hidden = true;
    startHomeMusic();
  };
  const onShowCredits = () => {
    creditsDialog.hidden = false;
    optionsDialog.hidden = true;
    startHomeMusic();
  };
  const onCloseHomeDialog = () => {
    optionsDialog.hidden = true;
    creditsDialog.hidden = true;
    if (!homeScreen.hidden) startHomeMusic();
  };
  const onExit = () => {
    if (!window.confirm('Keluar dari Pulau Parkour?')) return;
    window.close();
    if (!window.closed && homeFeedback) {
      homeFeedback.textContent = 'Browser tidak mengizinkan game menutup tab sendiri. Tutup tab atau keluar lewat layar utama perangkat.';
    }
  };
  const onRestartLevel = () => startGame(currentLevel.id);
  const onGameOverRetry = () => startGame(currentLevel.id);
  const onGameOverMenu = () => {
    gameOverScreen.hidden = true;
    hud.hide();
    menu.select(currentLevel.id);
    menu.show();
    startHomeMusic();
  };
  const onBackToMenu = () => {
    isPaused = false;
    isPlaying = false;
    pauseScreen.hidden = true;
    hud.hide();
    menu.show();
  };
  const onBackToHome = () => {
    isPaused = false;
    isPlaying = false;
    pauseScreen.hidden = true;
    completeScreen.hidden = true;
    gameOverScreen.hidden = true;
    hud.hide();
    menu.hide();
    homeScreen.hidden = false;
    onCloseHomeDialog();
    startHomeMusic();
  };
  const onOpenLevels = () => {
    homeScreen.hidden = true;
    menu.show();
    startHomeMusic();
  };
  const onContinue = () => {
    const unlocked = Math.max(1, Math.min(levels.length, Number(localStorage.getItem('pulauParkourUnlockedLevel')) || 1));
    startGame(unlocked);
  };
  const onNextLevel = () => startGame(Math.min(currentLevel.id + 1, levels.length));
  const onFinishMenu = () => {
    completeScreen.hidden = true;
    hud.hide();
    menu.show();
    startHomeMusic();
  };
  const onKeyDown = (event) => {
    if (event.code === 'Escape') {
      if (!optionsDialog.hidden || !creditsDialog.hidden) onCloseHomeDialog();
      else if (isPlaying) pauseGame();
      else if (isPaused) resumeGame();
    }
  };
  const onButtonClick = (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    gameSounds.buttonClick();
  };

  setSceneColors(currentLevel);
  loadLevel(1);
  menu.hide();
  homeScreen.hidden = false;
  syncHomeStats();
  startHomeMusic();
  resize();
  syncMuteButton();

  window.addEventListener('resize', resize);
  window.addEventListener('keydown', onKeyDown);
  gameStage.addEventListener('click', onButtonClick);
  menu.start((id) => startGame(id));
  continueButton?.addEventListener('click', onContinue);
  openLevelsButton?.addEventListener('click', onOpenLevels);
  levelBackButton?.addEventListener('click', onBackToHome);
  optionsButton?.addEventListener('click', onShowOptions);
  creditsButton?.addEventListener('click', onShowCredits);
  exitButton?.addEventListener('click', onExit);
  homeAudioButton?.addEventListener('click', onHomeAudioClick);
  resetGameDataButton?.addEventListener('click', onResetGameData);
  closeOptionsButton?.addEventListener('click', onCloseHomeDialog);
  closeCreditsButton?.addEventListener('click', onCloseHomeDialog);
  muteButton?.addEventListener('click', onMuteClick);
  pauseButton.addEventListener('click', pauseGame);
  resumeButton.addEventListener('click', resumeGame);
  restartLevelButton.addEventListener('click', onRestartLevel);
  menuButton.addEventListener('click', onBackToHome);
  replayButton.addEventListener('click', onRestartLevel);
  nextLevelButton.addEventListener('click', onNextLevel);
  finishMenuButton.addEventListener('click', onFinishMenu);
  gameOverReplayButton.addEventListener('click', onGameOverRetry);
  gameOverMenuButton.addEventListener('click', onGameOverMenu);

  rafId = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(rafId);
    pauseBackgroundMusic();
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKeyDown);
    gameStage.removeEventListener('click', onButtonClick);
    continueButton?.removeEventListener('click', onContinue);
    openLevelsButton?.removeEventListener('click', onOpenLevels);
    levelBackButton?.removeEventListener('click', onBackToHome);
    optionsButton?.removeEventListener('click', onShowOptions);
    creditsButton?.removeEventListener('click', onShowCredits);
    exitButton?.removeEventListener('click', onExit);
    homeAudioButton?.removeEventListener('click', onHomeAudioClick);
    resetGameDataButton?.removeEventListener('click', onResetGameData);
    closeOptionsButton?.removeEventListener('click', onCloseHomeDialog);
    closeCreditsButton?.removeEventListener('click', onCloseHomeDialog);
    muteButton?.removeEventListener('click', onMuteClick);
    pauseButton.removeEventListener('click', pauseGame);
    resumeButton.removeEventListener('click', resumeGame);
    restartLevelButton.removeEventListener('click', onRestartLevel);
    menuButton.removeEventListener('click', onBackToHome);
    replayButton.removeEventListener('click', onRestartLevel);
    nextLevelButton.removeEventListener('click', onNextLevel);
    finishMenuButton.removeEventListener('click', onFinishMenu);
    gameOverReplayButton.removeEventListener('click', onGameOverRetry);
    gameOverMenuButton.removeEventListener('click', onGameOverMenu);
    world?.dispose();
    particles.dispose();
    player.dispose();
    input.dispose();
    hud.dispose();
    menu.dispose();
    sunDisc.geometry.dispose();
    sunDisc.material.dispose();
    renderer.dispose();
  };
}
