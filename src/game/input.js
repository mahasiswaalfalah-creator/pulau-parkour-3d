const movementCodes = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'ShiftLeft', 'ShiftRight', 'Space',
]);

export function createInput() {
  const down = new Set();
  let jumpRequested = false;
  const onKeyDown = (event) => {
    if (movementCodes.has(event.code)) event.preventDefault();
    if (event.code === 'Space' && !event.repeat) jumpRequested = true;
    down.add(event.code);
  };
  const onKeyUp = (event) => down.delete(event.code);
  const onBlur = () => down.clear();
  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const controls = [...document.querySelectorAll('[data-move], [data-action="jump"]')];
  const pointerStates = new Map();
  const pointerDown = (event) => {
    event.preventDefault();
    const button = event.currentTarget;
    button.setPointerCapture?.(event.pointerId);
    if (button.dataset.action === 'jump') jumpRequested = true;
    else pointerStates.set(button, button.dataset.move);
    button.classList.add('pressed');
  };
  const pointerUp = (event) => {
    event.preventDefault();
    const button = event.currentTarget;
    pointerStates.delete(button);
    button.classList.remove('pressed');
  };
  controls.forEach((button) => {
    button.addEventListener('pointerdown', pointerDown);
    button.addEventListener('pointerup', pointerUp);
    button.addEventListener('pointercancel', pointerUp);
    button.addEventListener('lostpointercapture', pointerUp);
  });

  return {
    read() {
      const touch = [...pointerStates.values()];
      const left = down.has('ArrowLeft') || down.has('KeyA') || touch.includes('left');
      const right = down.has('ArrowRight') || down.has('KeyD') || touch.includes('right');
      const forward = down.has('ArrowUp') || down.has('KeyW') || touch.includes('forward');
      const back = down.has('ArrowDown') || down.has('KeyS') || touch.includes('back');
      const move = { x: Number(right) - Number(left), z: Number(back) - Number(forward) };
      const length = Math.hypot(move.x, move.z) || 1;
      move.x /= length;
      move.z /= length;
      const state = {
        move,
        run: down.has('ShiftLeft') || down.has('ShiftRight') || touch.length > 0,
        jump: jumpRequested,
      };
      jumpRequested = false;
      return state;
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      controls.forEach((button) => {
        button.removeEventListener('pointerdown', pointerDown);
        button.removeEventListener('pointerup', pointerUp);
        button.removeEventListener('pointercancel', pointerUp);
        button.removeEventListener('lostpointercapture', pointerUp);
      });
    },
  };
}
