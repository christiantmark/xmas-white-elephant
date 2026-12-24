(() => {
  const stage = document.getElementById("stage");
  const walker = document.getElementById("walker");
  const machine = stage && stage.querySelector(".machine");
  const friend = document.getElementById("friend");
  if (!stage || !walker || !machine || !friend) return;
  const pad = [...document.querySelectorAll(".dpad [data-direction]")];
  const keyMap = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
  const heldKeys = new Set();
  const heldPointers = new Map();
  const speed = 190;
  let pos = null;
  let last = 0;

  function box() {
    return {
      l: machine.offsetLeft - 8,
      r: machine.offsetLeft + machine.offsetWidth + 8,
      t: machine.offsetTop,
      b: machine.offsetTop + machine.offsetHeight + 4
    };
  }

  const blocked = (x, y) => {
    const m = box();
    const f = friend.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const nearFriend = Math.abs(x - (f.left + f.width / 2 - s.left)) < 36 && Math.abs(y - (f.bottom - s.top)) < 24;
    return nearFriend || (x > m.l && x < m.r && y > m.t && y < m.b);
  };

  function place() {
    walker.style.left = `${pos.x}px`;
    walker.style.top = `${pos.y}px`;
  }

  function frame(now) {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!pos) pos = { x: w / 2, y: h - 30 };
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    const active = new Set([...heldKeys, ...heldPointers.values()]);
    const dx = Number(active.has("right")) - Number(active.has("left"));
    const dy = Number(active.has("down")) - Number(active.has("up"));
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      const nx = Math.max(16, Math.min(w - 16, pos.x + (dx / len) * speed * dt));
      const ny = Math.max(84, Math.min(h - 8, pos.y + (dy / len) * speed * dt));
      if (!blocked(nx, pos.y)) pos.x = nx;
      if (!blocked(pos.x, ny)) pos.y = ny;
    }
    pos.x = Math.min(pos.x, w - 16);
    pos.y = Math.min(pos.y, h - 8);
    place();
    requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", (event) => {
    const dir = keyMap[event.key];
    if (!dir || event.altKey || event.ctrlKey || event.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)) return;
    event.preventDefault();
    heldKeys.add(dir);
  });
  window.addEventListener("keyup", (event) => {
    const dir = keyMap[event.key];
    if (dir) heldKeys.delete(dir);
  });
  const clear = () => {
    heldKeys.clear();
    heldPointers.clear();
    pad.forEach((b) => b.classList.remove("pressed"));
  };
  pad.forEach((button) => {
    const release = (event) => {
      heldPointers.delete(event.pointerId);
      if (![...heldPointers.values()].includes(button.dataset.direction)) button.classList.remove("pressed");
    };
    button.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      heldPointers.set(event.pointerId, button.dataset.direction);
      button.classList.add("pressed");
      button.setPointerCapture(event.pointerId);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => button.addEventListener(n, release));
  });
  window.addEventListener("blur", clear);
  requestAnimationFrame(frame);
})();
