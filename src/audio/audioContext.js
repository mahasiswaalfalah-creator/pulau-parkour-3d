const muteStorageKey = 'pulauParkourMuted';

let sharedContext = null;
let muted = localStorage.getItem(muteStorageKey) === 'true';
const listeners = new Set();

export function getAudioContext() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  sharedContext ??= new Context();
  if (sharedContext.state === 'suspended') sharedContext.resume();
  return sharedContext;
}

export function isAudioMuted() {
  return muted;
}

export function setAudioMuted(nextMuted) {
  muted = Boolean(nextMuted);
  localStorage.setItem(muteStorageKey, String(muted));
  listeners.forEach((listener) => listener(muted));
  return muted;
}

export function toggleAudioMuted() {
  return setAudioMuted(!muted);
}

export function onMuteChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
