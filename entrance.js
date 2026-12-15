(() => {
  'use strict';

  const canvas = document.getElementById('world');
  const ctx = canvas.getContext('2d');
  const start = document.getElementById('start');
  const message = document.getElementById('message');
  const instructions = document.getElementById('instructions');
  const cabinPrompt = document.getElementById('cabin-prompt');
  const cabinStay = document.getElementById('cabin-stay');
  const cabinDoor = document.getElementById('cabin-door');
  const cabinLock = document.getElementById('cabin-lock');
  const cabinCode = document.getElementById('cabin-code');
  const cabinLockMessage = document.getElementById('cabin-lock-message');
  const signPrompt = document.getElementById('sign-prompt');
  const signButton = document.getElementById('read-sign');
  const signCode = document.getElementById('sign-code');
  const signClose = document.getElementById('sign-close');
  const passcode = '2412';
  const buttons = [...document.querySelectorAll('[data-direction]')];
  const heldKeys = new Set();
  const heldPointers = new Map();
  const keys = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  const player = { x: 235, y: 352, facing: 'down', moving: false };
  const guide = { x: 350, y: 340, facing: 'down', moving: false };
  let playing = false;
  let navigating = false;
  let previousTime = 0;
  let animationTime = 0;
  let cabinArmed = true;
  let signArmed = true;

  function enableExploration() {
    buttons.forEach(button => { button.disabled = false; });
    cabinDoor.disabled = false;
    signButton.disabled = false;
  }

  function openCabin() {
    if (!playing || navigating || cabinPrompt.open || signPrompt.open) return;
    cabinArmed = false;
    player.moving = false;
    clearInput();
    cabinCode.value = '';
    cabinCode.removeAttribute('aria-invalid');
    cabinLockMessage.textContent = '';
    cabinPrompt.showModal();
    cabinCode.focus();
  }

  function openSign() {
    if (!playing || navigating || cabinPrompt.open || signPrompt.open) return;
    signArmed = false;
    player.moving = false;
    clearInput();
    signCode.textContent = passcode;
    signPrompt.showModal();
  }

  if (new URLSearchParams(window.location.search).get('from') === 'cabin') {
    player.y = 310;
    cabinArmed = false;
    playing = true;
    start.hidden = true;
    message.textContent = 'Welcome back! Follow the snowy path to the right whenever you’re ready.';
    instructions.innerHTML = '<span class="instruction-icon" aria-hidden="true">✳</span><p><strong>Explore the snowy village</strong><br /><span>Walk up to the sign and cabin door, or tap their labels. The sign has the cabin code.</span></p>';
    enableExploration();
  }

  ctx.imageSmoothingEnabled = false;
  const rect = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

  function tree(x, y, size = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
    rect('#614b3b', -5, 0, 10, 22);
    rect('#254f43', -25, -12, 50, 16); rect('#285b4a', -20, -29, 40, 20);
    rect('#326b55', -15, -45, 30, 20); rect('#3d7960', -8, -58, 16, 20);
    rect('#eaf3e4', -25, -13, 50, 5); rect('#eaf3e4', -20, -30, 40, 5);
    rect('#f6f7e9', -15, -46, 30, 5); rect('#f6f7e9', -8, -59, 16, 5);
    rect('#b9d8c6', -20, -8, 8, 4); rect('#b9d8c6', 8, -25, 8, 4);
    ctx.restore();
  }

  function cabin(x, y) {
    rect('#8c5141', x, y, 176, 112); rect('#aa6a52', x + 8, y + 9, 160, 96);
    for (let i = 0; i < 5; i++) rect('#965b48', x + 8, y + 22 + i * 18, 160, 3);
    rect('#5c3f39', x - 12, y - 10, 200, 20); rect('#7c4c3e', x, y - 28, 176, 21);
    rect('#75493d', x + 16, y - 44, 144, 20); rect('#e9f4e7', x - 13, y - 13, 202, 7);
    rect('#f6f8ea', x, y - 31, 176, 7); rect('#f6f8ea', x + 16, y - 47, 144, 7);
    rect('#614338', x + 126, y - 69, 22, 28); rect('#e8f3e5', x + 123, y - 71, 28, 6);
    rect('#614438', x + 67, y + 43, 42, 69); rect('#d3a56d', x + 72, y + 48, 32, 64);
    rect('#714c3b', x + 75, y + 52, 26, 60); rect('#e9c180', x + 94, y + 80, 4, 4);
    for (const wx of [18, 124]) {
      rect('#65463a', x + wx, y + 30, 34, 36); rect('#f5cf80', x + wx + 4, y + 34, 26, 28);
      rect('#805640', x + wx + 15, y + 34, 3, 28); rect('#805640', x + wx + 4, y + 46, 26, 3);
      rect('#f4f4e5', x + wx - 2, y + 65, 38, 5);
    }
    rect('#658b69', x + 81, y + 55, 14, 14); rect('#e6c46e', x + 86, y + 53, 4, 4);
  }

  function character(person, coat, hat, time) {
    const x = Math.round(person.x), y = Math.round(person.y);
    const step = person.moving && Math.floor(time / 130) % 2 ? 3 : 0;
    rect('#8cae9e', x - 13, y - 3, 26, 6);
    rect('#483c36', x - 10, y - 14 + step, 8, 11 - step); rect('#483c36', x + 2, y - 14, 8, 11 - step);
    rect(coat, x - 13, y - 32, 26, 20); rect('#f3e8cd', x - 3, y - 30, 6, 15);
    rect(coat, x - 16, y - 29, 5, 14); rect(coat, x + 11, y - 29, 5, 14);
    rect('#efbd98', x - 10, y - 48, 20, 17); rect('#68483b', x - 11, y - 50, 22, 6);
    rect(hat, x - 12, y - 55, 24, 8); rect(hat, x - 8, y - 60, 16, 6);
    rect('#f9f4df', x - 12, y - 51, 24, 4); rect('#f9f4df', x + 7, y - 61, 5, 5);
    if (person.facing !== 'up') {
      rect('#3d342d', x - 6, y - 43, 3, 3); rect('#3d342d', x + 3, y - 43, 3, 3);
      rect('#bd766a', x - 2, y - 38, 4, 2);
    }
  }

  function drawWorld(time) {
    rect('#c9dfd8', 0, 0, 960, 500);
    rect('#deede2', 0, 0, 960, 90); rect('#d1e5db', 0, 90, 960, 100);
    rect('#b8d4c7', 0, 163, 960, 8); rect('#d7e9dc', 0, 171, 960, 329);
    // A soft, stepped snow path leads the way through the village.
    rect('#c5ddd3', 0, 292, 960, 127); rect('#eaf1dd', 0, 305, 960, 100);
    rect('#f4f5e8', 0, 312, 960, 85); rect('#e8efdf', 0, 397, 960, 8);
    for (let i = 0; i < 40; i++) {
      const x = (i * 193 + 37) % 960, y = 30 + (i * 79) % 450;
      if (y < 285 || y > 425) { rect('#f5f9ec', x, y, 4, 4); rect('#bdd9cb', x + 4, y + 4, 3, 3); }
    }
    for (const [x, y, s] of [[43,188,1.3],[110,174,1],[336,176,.9],[402,192,1.2],[595,181,1],[660,188,1.2],[865,185,1],[933,198,1.25]]) tree(x,y,s);
    cabin(157, 170);
    // A little decorated tree and presents.
    tree(510, 253, 1.35);
    for (const [x,y,c] of [[498,195,'#e6be65'],[522,211,'#d75e4c'],[493,226,'#d75e4c'],[516,236,'#e6be65']]) rect(c,x,y,5,5);
    rect('#d8ad5b', 507, 168, 7, 7); rect('#db6d59', 475, 252, 22, 15); rect('#f4d18a', 484, 252, 4, 15);
    rect('#eac777', 526, 255, 19, 13); rect('#b95448', 533, 255, 4, 13);
    // Signpost and rightward destination.
    rect('#765441', 772, 220, 8, 59); rect('#765441', 734, 211, 85, 30); rect('#e8f2e3', 734, 208, 85, 5);
    rect('#f1ddb1', 792, 222, 15, 3); rect('#f1ddb1', 802, 218, 4, 11); rect('#f1ddb1', 806, 221, 4, 5);
    rect('#a6c8b7', 914, 313, 46, 85); rect('#e5f1df', 914, 320, 46, 71);
    rect('#c6decd', 932, 329, 28, 6); rect('#c6decd', 946, 323, 6, 18);
    tree(55, 474, 1.35); tree(147, 492, 1); tree(802, 490, 1.1); tree(918, 477, 1.4);
    character(guide, '#b54d3d', '#a84236', time);
    character(player, '#406f69', '#447b70', time);
  }

  function frame(time) {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    animationTime = time;
    if (playing && !navigating && !cabinPrompt.open && !signPrompt.open) {
      const active = new Set([...heldKeys, ...heldPointers.values()]);
      let dx = Number(active.has('right')) - Number(active.has('left'));
      let dy = Number(active.has('down')) - Number(active.has('up'));
      player.moving = Boolean(dx || dy);
      if (player.moving) {
        const length = Math.hypot(dx, dy); dx /= length; dy /= length;
        player.x = Math.max(17, Math.min(944, player.x + dx * 155 * delta));
        player.y = Math.max(280, Math.min(412, player.y + dy * 155 * delta));
        player.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      }
      // Re-arm only after leaving the area, so closing a dialog doesn't reopen it.
      if (player.y > 315 || player.x < 190 || player.x > 300) cabinArmed = true;
      if (player.y > 315 || player.x < 715 || player.x > 840) signArmed = true;
      if (cabinArmed && player.moving && player.y <= 288 && player.x >= 205 && player.x <= 285) openCabin();
      else if (signArmed && player.moving && player.y <= 288 && player.x >= 730 && player.x <= 825) openSign();
      // The guide stays a short distance ahead so the player can follow at their own pace.
      guide.moving = guide.x < 860 && guide.x - player.x < 160;
      if (guide.moving) { guide.x = Math.min(860, guide.x + 95 * delta); guide.facing = 'right'; }
      if (player.x >= 936) { navigating = true; window.location.assign('spinner.html'); }
    }
    drawWorld(animationTime);
    requestAnimationFrame(frame);
  }

  start.addEventListener('click', () => {
    playing = true;
    start.hidden = true;
    message.textContent = 'Yay! The cabin is locked, but the sign down the path has a clue. Let’s explore!';
    instructions.innerHTML = '<span class="instruction-icon" aria-hidden="true">✳</span><p><strong>Explore the snowy village</strong><br /><span>Use the arrows to walk up to the sign and cabin door, or tap their labels. The sign has the cabin code.</span></p>';
    enableExploration();
  });

  window.addEventListener('keydown', event => {
    const direction = keys[event.key];
    if (!direction || cabinPrompt.open || signPrompt.open || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (playing) heldKeys.add(direction);
  });
  window.addEventListener('keyup', event => {
    const direction = keys[event.key];
    if (!direction) return;
    event.preventDefault(); heldKeys.delete(direction);
  });
  function clearInput() {
    heldKeys.clear(); heldPointers.clear();
    buttons.forEach(button => button.classList.remove('pressed'));
  }
  cabinStay.addEventListener('click', () => cabinPrompt.close());
  cabinPrompt.addEventListener('close', clearInput);
  signClose.addEventListener('click', () => signPrompt.close());
  signPrompt.addEventListener('close', clearInput);
  cabinDoor.addEventListener('click', openCabin);
  signButton.addEventListener('click', openSign);
  cabinLock.addEventListener('submit', event => {
    event.preventDefault();
    if (cabinCode.value.trim() !== passcode) {
      cabinLockMessage.textContent = 'That code didn’t work. Check the sign and try again!';
      cabinCode.setAttribute('aria-invalid', 'true');
      cabinCode.focus();
      return;
    }
    cabinCode.removeAttribute('aria-invalid');
    navigating = true;
    window.location.assign('cabin.html');
  });
  cabinCode.addEventListener('input', () => {
    cabinCode.removeAttribute('aria-invalid');
    cabinLockMessage.textContent = '';
  });
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearInput(); });
  buttons.forEach(button => {
    const release = event => {
      heldPointers.delete(event.pointerId);
      if (![...heldPointers.values()].includes(button.dataset.direction)) button.classList.remove('pressed');
    };
    button.addEventListener('pointerdown', event => {
      if (!playing || event.button !== 0) return;
      event.preventDefault();
      heldPointers.set(event.pointerId, button.dataset.direction);
      button.classList.add('pressed');
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    // Keyboard and assistive-technology activation produces a click without a pointer.
    button.addEventListener('click', event => {
      if (!playing || event.detail !== 0) return;
      const direction = button.dataset.direction;
      heldKeys.add(direction);
      window.setTimeout(() => heldKeys.delete(direction), 160);
    });
  });
  requestAnimationFrame(frame);
})();