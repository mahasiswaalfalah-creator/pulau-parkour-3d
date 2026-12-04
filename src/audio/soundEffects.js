import { getAudioContext, isAudioMuted } from './audioContext.js';
import buttonClickUrl from './button-click.mp3';

let buttonClickPlayer;

function buttonClick() {
  if (isAudioMuted()) return;
  if (!buttonClickPlayer) {
    buttonClickPlayer = new Audio(buttonClickUrl);
    buttonClickPlayer.preload = 'auto';
    buttonClickPlayer.volume = 0.62;
    buttonClickPlayer.addEventListener('error', () => {
      console.error('Gagal memuat suara klik tombol.', buttonClickPlayer.error);
    });
  }
  if (!buttonClickPlayer.paused) buttonClickPlayer.currentTime = 0;
  const playRequest = buttonClickPlayer.play();
  if (playRequest) {
    playRequest.catch((error) => {
      if (error.name !== 'NotAllowedError') {
        console.error('Gagal memutar suara klik tombol.', error);
      }
    });
  }
}

function tone(frequency, duration, volume = 0.035, wave = 'sine', endFrequency = frequency) {
  if (isAudioMuted()) return;
  const context = getAudioContext();
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime;
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export const gameSounds = {
  buttonClick,
  jump() { tone(320, 0.14, 0.025, 'triangle', 520); },
  bounce() { tone(280, 0.22, 0.04, 'sine', 760); },
  hit() { tone(180, 0.18, 0.045, 'sawtooth', 85); },
  collect() { tone(620, 0.11, 0.035, 'sine', 920); window.setTimeout(() => tone(920, 0.13, 0.022), 75); },
  checkpoint() { tone(440, 0.15, 0.03); window.setTimeout(() => tone(660, 0.2, 0.027), 110); },
  respawn() { tone(250, 0.22, 0.035, 'triangle', 130); },
  finish() { tone(520, 0.16, 0.035); window.setTimeout(() => tone(690, 0.18, 0.03), 120); window.setTimeout(() => tone(880, 0.28, 0.026), 255); },
};
