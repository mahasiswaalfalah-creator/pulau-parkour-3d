import { CHARACTERS } from '../game/characters.js';

const storageKey = 'pulauParkourCharacter';

export function createCharacterPicker(initialCrystals = 0) {
  const root = document.querySelector('#character-list');
  const headingMeta = document.querySelector('#character-unlock-info');
  let totalCrystals = initialCrystals;
  const storedId = localStorage.getItem(storageKey);
  const isUnlocked = (character) => totalCrystals >= (character.unlockCrystals ?? 0);
  const storedChar = CHARACTERS.find((c) => c.id === storedId);
  let selectedId = storedChar && isUnlocked(storedChar) ? storedChar.id : CHARACTERS[0].id;
  let onSelect = () => {};

  function render() {
    root.replaceChildren();
    if (headingMeta) {
      headingMeta.textContent = `5 karakter • ${totalCrystals} ◇`;
    }
    CHARACTERS.forEach((character) => {
      const unlocked = isUnlocked(character);
      const req = character.unlockCrystals ?? 0;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `character-card${selectedId === character.id ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
      button.disabled = !unlocked;
      button.setAttribute(
        'aria-label',
        unlocked ? `${character.name}, ${character.role}` : `${character.name} terkunci, butuh ${req} kristal total`,
      );
      button.setAttribute('aria-pressed', String(selectedId === character.id));
      button.title = unlocked ? `${character.name} — ${character.role}` : `Butuh ${req} kristal total`;
      button.style.setProperty('--character-color', `#${character.colors.jacket.toString(16).padStart(6, '0')}`);
      button.innerHTML = `<span class="character-avatar">${unlocked ? character.icon : '🔒'}</span><strong>${character.name}</strong>${unlocked ? '' : `<small class="character-lock">${req}◇</small>`}`;
      button.addEventListener('click', () => {
        if (!unlocked) return;
        selectedId = character.id;
        localStorage.setItem(storageKey, selectedId);
        render();
        onSelect(selectedId);
      });
      root.append(button);
    });
  }

  render();
  return {
    selectedId: () => selectedId,
    onSelect(callback) { onSelect = callback; },
    refresh(nextTotalCrystals) {
      totalCrystals = nextTotalCrystals;
      const current = CHARACTERS.find((c) => c.id === selectedId);
      if (!current || !isUnlocked(current)) {
        selectedId = CHARACTERS[0].id;
        localStorage.setItem(storageKey, selectedId);
        onSelect(selectedId);
      }
      render();
    },
  };
}
