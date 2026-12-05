export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function createHud() {
  const root = document.querySelector('#game-hud');
  const levelName = document.querySelector('#hud-level-name');
  const percent = document.querySelector('#progress-percent');
  const progressFill = document.querySelector('#progress-fill');
  const distance = document.querySelector('#distance-left');
  const metaStats = document.querySelector('#hud-meta-stats');
  const crystals = document.querySelector('#hud-crystal-count');
  const lives = document.querySelector('#hud-lives');
  const message = document.querySelector('#game-message');
  let messageTimeout;

  return {
    show() { root.hidden = false; },
    hide() { root.hidden = true; },
    setLevel(level) {
      levelName.textContent = level.boss ? `BOSS · ${level.title}` : level.title;
      crystals.textContent = `0/${level.crystals.length}`;
      this.setLives(5);
      this.setStats(0, 0);
      this.updateProgress(level, level.start.z);
    },
    setLives(count, total = 5) {
      if (!lives) return;
      const current = Math.max(0, Math.min(total, count));
      lives.textContent = `${'♥'.repeat(current)}${'♡'.repeat(total - current)}`;
      lives.setAttribute('aria-label', `${current} dari ${total} nyawa`);
    },
    setStats(elapsedSeconds, respawns) {
      if (metaStats) metaStats.textContent = `⏱ ${formatDuration(elapsedSeconds)} • ↺ ${respawns}`;
    },
    updateProgress(level, z) {
      const total = level.start.z - level.finishZ;
      const traveled = level.start.z - z;
      const value = Math.max(0, Math.min(100, Math.floor((traveled / total) * 100)));
      percent.textContent = `${value}%`;
      progressFill.style.width = `${value}%`;
      distance.textContent = `${Math.max(0, Math.ceil(level.length * (1 - value / 100)))} m tersisa`;
      return value;
    },
    setCrystals(count, total) { crystals.textContent = `${count}/${total}`; },
    announce(text, tone = 'normal') {
      message.textContent = text;
      message.dataset.tone = tone;
      message.classList.add('visible');
      window.clearTimeout(messageTimeout);
      messageTimeout = window.setTimeout(() => message.classList.remove('visible'), 1900);
    },
    clearAnnouncement() {
      window.clearTimeout(messageTimeout);
      message.classList.remove('visible');
    },
    dispose() {
      window.clearTimeout(messageTimeout);
    },
  };
}
