import homeMusicUrl from './home-puzzle.mp3';
import gameMusicUrl from './game-vodevil.mp3';
import bossMusicUrl from './boss-battle.mp3';
import { isAudioMuted, onMuteChange } from './audioContext.js';

const tracks = {
  home: { url: homeMusicUrl, volume: 0.55 },
  game: { url: gameMusicUrl, volume: 0.48 },
  boss: { url: bossMusicUrl, volume: 0.52 },
};

let player;
let loadedMode = null;
let requestedMode = 'home';
let shouldPlay = false;
let fadeTimer = null;

function getPlayer() {
  if (!player) {
    player = new Audio();
    player.loop = true;
    player.preload = 'auto';
    player.volume = 0;
    player.addEventListener('error', () => {
      console.error('Gagal memuat musik latar.', player.error);
    });
  }
  return player;
}

function stopFade() {
  if (fadeTimer !== null) window.clearInterval(fadeTimer);
  fadeTimer = null;
}

function fadeTo(target, duration, onComplete) {
  const audio = getPlayer();
  stopFade();
  const startVolume = audio.volume;
  const startTime = performance.now();
  fadeTimer = window.setInterval(() => {
    const progress = Math.min(1, (performance.now() - startTime) / duration);
    audio.volume = startVolume + (target - startVolume) * progress;
    if (progress >= 1) {
      stopFade();
      onComplete?.();
    }
  }, 24);
}

function playMode(mode) {
  requestedMode = mode;
  shouldPlay = true;
  if (isAudioMuted()) {
    player?.pause();
    return;
  }

  const audio = getPlayer();
  const track = tracks[mode];
  stopFade();
  if (loadedMode !== mode) {
    audio.pause();
    audio.volume = 0;
    audio.src = track.url;
    audio.load();
    loadedMode = mode;
  }

  const playRequest = audio.play();
  if (playRequest) {
    playRequest.then(() => fadeTo(track.volume, 350)).catch((error) => {
      if (error.name !== 'NotAllowedError') {
        console.error(`Gagal memutar musik ${mode}.`, error);
      }
    });
  }
}

onMuteChange((muted) => {
  if (muted) {
    stopFade();
    if (player) {
      player.pause();
      player.volume = 0;
    }
  } else if (shouldPlay) {
    playMode(requestedMode);
  }
});

export function startBackgroundMusic() {
  playMode('game');
}

export function startBossMusic() {
  playMode('boss');
}

export function startHomeMusic() {
  playMode('home');
}

export function pauseBackgroundMusic() {
  shouldPlay = false;
  if (!player) return;
  if (isAudioMuted()) {
    stopFade();
    player.pause();
    player.volume = 0;
    return;
  }
  fadeTo(0, 180, () => player.pause());
}
