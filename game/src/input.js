// Senja di Danau Kail — keyboard and mouse input.
// One clear job: turn clicks and keys into game actions.

export function makeInput(canvas, hooks) {
  const state = { mouseX: 0, mouseY: 0, holding: false };

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    state.mouseX = p.x; state.mouseY = p.y;
    state.holding = true;
    hooks.press(p.x, p.y);
  });
  window.addEventListener('pointerup', () => { state.holding = false; });
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    state.mouseX = p.x; state.mouseY = p.y;
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      if (k === ' ') state.holding = true;
      hooks.press(state.mouseX, state.mouseY, k);
    } else if (k === 's') hooks.toggleShop();
    else if (k === 'm') hooks.toggleMute();
    else if (k === 'j') hooks.sellAll();
    else if (k === 'escape') hooks.closePanels();
    else if (k === '1' || k === '2' || k === '3') hooks.buy(k);
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') state.holding = false;
  });

  return state;
}

// Hit test helpers shared by the main loop's click handling.
export function inRect(x, y, rx, ry, rw, rh) {
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
}
