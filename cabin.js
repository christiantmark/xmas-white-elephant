(() => {
  'use strict';

  const storageKey = 'christmas-cabin-key';
  const message = document.getElementById('message');
  const keyStatus = document.getElementById('key-status');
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
      found: '✦  KEY FOUND · +1 BONUS SPIN',
      used: '✦  KEY ALREADY USED',
      unavailable: '✧  KEY STORAGE UNAVAILABLE'
    };
    keyStatus.textContent = labels[state] || '✧  A LITTLE SECRET AWAITS';
  }

  function searchTrash() {
    let state = readKey();
    if (state === null) {
      try {
        window.localStorage.setItem(storageKey, 'found');
        state = readKey();
        if (state === 'found') {
          updateKeyStatus(state);
          message.textContent = 'A little golden key! You found a key and earned +1 bonus spin!';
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

  document.querySelectorAll('[data-inspect]').forEach((button) => {
    button.addEventListener('click', () => {
      const object = button.dataset.inspect;
      if (object === 'trash') {
        searchTrash();
      } else if (descriptions[object]) {
        message.textContent = descriptions[object];
      }
    });
  });

  // Keep the indicator current if the key changes in another open tab.
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) updateKeyStatus(readKey());
  });
  window.addEventListener('pageshow', () => updateKeyStatus(readKey()));

  updateKeyStatus(readKey());
})();