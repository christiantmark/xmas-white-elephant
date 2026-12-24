(() => {
  'use strict';

  const storageKey = 'christmas-cabin-key';
  const message = document.getElementById('message');
  const keyStatus = document.getElementById('key-status');
  const playerElement = document.getElementById('player');
  const directionButtons = [...document.querySelectorAll('[data-direction]')];
  const heldKeys = new Set();
  const heldPointers = new Map();
  const keyDirections = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  const player = { x: 480, y: 455, moving: false };
  let lastFrame = 0;
  let elapsed = 0;
  const discoveries = new Set();
  let savedKeyState = null;
  const descriptions = {
    fireplace: 'The fire crackles softly. Two little stockings are hanging from the mantel, waiting for Christmas morning.',
    moose: 'A very distinguished moose watches over the cabin. He looks quite pleased with his festive garland.',
    chair: 'A well-loved armchair, a soft cushion, and a warm mug: the perfect spot to watch the snow fall.'
  };

  function readKey() {
    try {
      const value = window.localStorage.getItem(storageKey);
      if (value === null || value === 'found' || value === 'used') return value;
      // Do not overwrite an unexpected value and accidentally award another key.
      return 'unavailable';
    } catch (error) {
      return 'unavailable';
    }
  }

  function updateKeyStatus(state) {
    const labels = {
      found: 'You found a little golden key! It adds one bonus spin to the dinner machine.',
      used: 'The golden key has already been used for your bonus spin.',
      unavailable: 'This browser could not save your key.'
    };
    keyStatus.hidden = !labels[state];
    keyStatus.textContent = labels[state] || '';
  }

  function searchTrash() {
    let state = readKey();
    if (state === null) {
      try {
        window.localStorage.setItem(storageKey, 'found');
        state = readKey();
        if (state === 'found') {
          updateKeyStatus(state);
          message.textContent = 'You hear something clink inside the old tin. A little golden key! It gives you +1 bonus spin.';
          return;
        }
      } catch (error) {
        state = 'unavailable';
      }
    }

    updateKeyStatus(state);
    if (state === 'found') {
      message.textContent = 'You already found the golden key! Your +1 bonus spin is still saved.';
    } else if (state === 'used') {
      message.textContent = 'You already found this golden key, and its bonus spin has already been used.';
    } else {
      message.textContent = 'There might be a key in here, but this browser cannot save your find. No bonus spin was awarded; please check your storage settings and try again.';
    }
  }

  function interactAtNearbyObject() {
    const objects = [
      { id: 'window', x: 170, y: 220, radius: 64, text: 'Snow drifts past the frosted window. The village looks peaceful from here.' },
      { id: 'chair', x: 170, y: 350, radius: 64, text: descriptions.chair },
      { id: 'fireplace', x: 480, y: 340, radius: 66, text: descriptions.fireplace },
      { id: 'moose', x: 480, y: 215, radius: 52, text: descriptions.moose },
      { id: 'bookshelf', x: 780, y: 270, radius: 64, text: 'A whole shelf of well-loved Christmas stories.' },
      { id: 'trash', x: 855, y: 385, radius: 58, text: null }
    ];
    const nearby = objects.find(object => Math.hypot(player.x - object.x, player.y - object.y) < object.radius);
    if (!nearby) {
      savedKeyState = null;
      return;
    }
    if (nearby.id === savedKeyState) return;
    savedKeyState = nearby.id;
    if (nearby.id === 'trash') {
      searchTrash();
    } else if (!discoveries.has(nearby.id)) {
      discoveries.add(nearby.id);
      message.textContent = nearby.text;
    }
  }

  function animate(now) {
    const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
    lastFrame = now;
    elapsed = now;
    const active = new Set([...heldKeys, ...heldPointers.values()]);
    let dx = Number(active.has('right')) - Number(active.has('left'));
    let dy = Number(active.has('down')) - Number(active.has('up'));
    player.moving = Boolean(dx || dy);
    if (player.moving) {
      const length = Math.hypot(dx, dy);
      dx /= length;
      dy /= length;
      player.x = Math.max(34, Math.min(926, player.x + dx * 165 * delta));
      player.y = Math.max(251, Math.min(478, player.y + dy * 165 * delta));
      if (dy > 0 && player.y >= 474 && player.x >= 420 && player.x <= 540) {
        window.location.assign('index.html?from=cabin');
        return;
      }
      interactAtNearbyObject();
    } else {
      savedKeyState = null;
    }
    const step = player.moving && Math.floor(elapsed / 140) % 2 === 1 ? 2 : 0;
    playerElement.setAttribute('transform', `translate(${Math.round(player.x)} ${Math.round(player.y + step)})`);
    requestAnimationFrame(animate);
  }

  window.addEventListener('keydown', event => {
    const direction = keyDirections[event.key];
    if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    heldKeys.add(direction);
  });
  window.addEventListener('keyup', event => {
    const direction = keyDirections[event.key];
    if (!direction) return;
    event.preventDefault();
    heldKeys.delete(direction);
  });
  function clearInput() {
    heldKeys.clear();
    heldPointers.clear();
    directionButtons.forEach(button => button.classList.remove('pressed'));
  }
  directionButtons.forEach(button => {
    const release = event => {
      heldPointers.delete(event.pointerId);
      if (![...heldPointers.values()].includes(button.dataset.direction)) button.classList.remove('pressed');
    };
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      event.preventDefault();
      heldPointers.set(event.pointerId, button.dataset.direction);
      button.classList.add('pressed');
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('click', event => {
      if (event.detail !== 0) return;
      const direction = button.dataset.direction;
      heldKeys.add(direction);
      window.setTimeout(() => heldKeys.delete(direction), 160);
    });
  });
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearInput(); });
  window.addEventListener('pageshow', () => updateKeyStatus(readKey()));
  requestAnimationFrame(animate);

  // Keep the indicator current if the key changes in another open tab.
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) updateKeyStatus(readKey());
  });
  updateKeyStatus(readKey());
})();