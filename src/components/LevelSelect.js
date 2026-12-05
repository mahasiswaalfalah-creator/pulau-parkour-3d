const unlockedStorageKey = 'pulauParkourUnlockedLevel';
const recordsStorageKey = 'pulauParkourRecords';
const levelsPerPage = 15;

function loadRecords() {
  try {
    const parsed = JSON.parse(localStorage.getItem(recordsStorageKey) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function calculateStars(level, crystals, elapsedSeconds) {
  let stars = 1;
  if (crystals >= level.crystals.length) stars += 1;
  if (elapsedSeconds <= (level.parTime ?? 60)) stars += 1;
  return stars;
}

export function formatStars(count) {
  return `${'★'.repeat(count)}${'☆'.repeat(Math.max(0, 3 - count))}`;
}

function formatLevelNumber(levelId) {
  return String(levelId).padStart(2, '0');
}

export function createMenu(levels) {
  const screen = document.querySelector('#menu-screen');
  const list = document.querySelector('#level-list');
  const startButton = document.querySelector('#start-button');
  const description = document.querySelector('#selected-description');
  const pageIndicator = document.querySelector('#level-page-indicator');
  const previousPageButton = document.querySelector('#level-page-previous');
  const nextPageButton = document.querySelector('#level-page-next');
  let selectedId = 1;
  let page = 0;
  let unlocked = Math.max(1, Math.min(levels.length, Number(localStorage.getItem(unlockedStorageKey)) || 1));
  let records = loadRecords();
  let onStart = () => {};
  const pageCount = Math.ceil(levels.length / levelsPerPage);

  function render() {
    list.replaceChildren();
    const pageLevels = levels.slice(page * levelsPerPage, (page + 1) * levelsPerPage);
    if (!pageLevels.some((level) => level.id === selectedId)) {
      selectedId = pageLevels.find((level) => level.id <= unlocked)?.id ?? pageLevels[0].id;
    }

    pageLevels.forEach((level) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `level-card${selectedId === level.id ? ' selected' : ''}${level.id > unlocked ? ' locked' : ''}${level.boss ? ' boss-level' : ''}`;
      button.disabled = level.id > unlocked;
      button.setAttribute('aria-label', `${button.disabled ? 'Terkunci: ' : ''}Level ${level.id}${level.boss ? ', BOSS' : ''}, ${level.title}`);
      const record = records[level.id];
      button.innerHTML = `<span class="level-card-stars">${formatStars(record?.bestStars ?? 0)}</span><span class="level-number">${button.disabled ? '🔒' : level.boss ? '👑' : formatLevelNumber(level.id)}</span><small class="level-card-title">${level.boss ? `BOSS · ${level.title}` : level.title}</small>`;
      button.addEventListener('click', () => {
        selectedId = level.id;
        description.textContent = level.subtitle;
        render();
      });
      list.append(button);
    });
    const selected = pageLevels.find((level) => level.id === selectedId) ?? pageLevels[0];
    description.textContent = selected.subtitle;
    startButton.innerHTML = `MULAI LEVEL ${formatLevelNumber(selected.id)} <span>↗</span>`;
    startButton.disabled = selected.id > unlocked;
    pageIndicator.textContent = `${formatLevelNumber(pageLevels[0].id)}–${formatLevelNumber(pageLevels[pageLevels.length - 1].id)} / ${levels.length}`;
    previousPageButton.disabled = page === 0;
    nextPageButton.disabled = page >= pageCount - 1;
  }

  const handleStart = () => onStart(selectedId);
  const handlePreviousPage = () => {
    page = Math.max(0, page - 1);
    render();
  };
  const handleNextPage = () => {
    page = Math.min(pageCount - 1, page + 1);
    render();
  };
  startButton.addEventListener('click', handleStart);
  previousPageButton.addEventListener('click', handlePreviousPage);
  nextPageButton.addEventListener('click', handleNextPage);
  render();
  return {
    element: screen,
    selectedId: () => selectedId,
    start(callback) { onStart = callback; },
    unlock(levelId) {
      unlocked = Math.max(unlocked, Math.min(levels.length, levelId));
      localStorage.setItem(unlockedStorageKey, String(unlocked));
      render();
    },
    saveRecord(levelId, crystals, elapsedSeconds, stars, respawns) {
      const prev = records[levelId];
      const next = {
        bestCrystals: Math.max(prev?.bestCrystals ?? 0, crystals),
        bestTime: prev?.bestTime != null ? Math.min(prev.bestTime, elapsedSeconds) : elapsedSeconds,
        bestStars: Math.max(prev?.bestStars ?? 0, stars),
        bestRespawns: prev?.bestRespawns != null ? Math.min(prev.bestRespawns, respawns) : respawns,
      };
      records = { ...records, [levelId]: next };
      localStorage.setItem(recordsStorageKey, JSON.stringify(records));
      render();
      return next;
    },
    totalBestCrystals() {
      return Object.values(records).reduce((sum, rec) => sum + (rec?.bestCrystals ?? 0), 0);
    },
    select(levelId) {
      if (levelId > unlocked) return;
      selectedId = levelId;
      page = Math.floor((levelId - 1) / levelsPerPage);
      render();
    },
    show() { screen.hidden = false; },
    hide() { screen.hidden = true; },
    dispose() {
      startButton.removeEventListener('click', handleStart);
      previousPageButton.removeEventListener('click', handlePreviousPage);
      nextPageButton.removeEventListener('click', handleNextPage);
    },
  };
}
