const nothingItem = { name: "Nothing", image: "assets/meals/nothing.svg" };
const appItems = [
  { name: "Appetizer of your choice", image: "assets/meals/appetizer-choice.svg" },
  nothingItem
];
const mainItems = [
  { name: "Main of your choice", image: "assets/meals/main-choice.svg" },
  nothingItem
];
const dessertItems = [
  { name: "Dessert of your choice", image: "assets/meals/dessert-choice.svg" },
  nothingItem
];

const spinBtn = document.getElementById("risk-spin-btn");
const statusLabel = document.getElementById("status");
const courseResult = document.getElementById("course-result");
const appReel = document.getElementById("app-reel");
const mainReel = document.getElementById("main-reel");
const dessertReel = document.getElementById("dessert-reel");
const confettiCanvas = document.getElementById("confetti-canvas");
const lever = document.querySelector(".lever");
const ctx = confettiCanvas.getContext("2d");

const reelCopies = 8;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let isSpinning = false;
let hasSpun = false;
const riskStorage = "christmas-risk-result";

function savedResult() {
  try {
    return localStorage.getItem(riskStorage);
  } catch (error) {
    return null;
  }
}

function saveResult(value) {
  try {
    localStorage.setItem(riskStorage, value);
  } catch (error) {
    // Without storage, the limit only lasts until the page is reloaded.
  }
}

function showResult(won) {
  statusLabel.classList.add(won ? "win" : "lose");
  statusLabel.textContent = won ? "FULL COURSE" : "NOTHING";
  courseResult.classList.toggle("full", won);
  courseResult.textContent = won
    ? "Appetizer of your choice • Main of your choice • Dessert of your choice"
    : "💨";
  spinBtn.disabled = true;
  spinBtn.textContent = "SPIN USED";
}

function restoreResult() {
  const saved = savedResult();
  if (saved !== "win" && saved !== "lose") return;
  hasSpun = true;
  for (const reel of [appReel, mainReel, dessertReel]) {
    const index = saved === "win" ? 0 : 1;
    reel.dataset.currentIndex = String(index);
    reel.style.transform = `translateY(${-index * getReelRowHeight(reel)}px)`;
  }
  showResult(saved === "win");
}

function animateLever() {
  if (!lever) return;
  lever.classList.remove("pull");
  void lever.offsetWidth;
  lever.classList.add("pull");
}

function makeStrip(items) {
  return Array.from({ length: reelCopies }, () => items).flat();
}

function renderReel(reel, stripItems) {
  reel.textContent = "";
  for (const item of stripItems) {
    const li = document.createElement("li");
    const card = document.createElement("div");
    card.className = "reel-card";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.name;

    const caption = document.createElement("span");
    caption.textContent = item.name;

    card.append(img, caption);
    li.appendChild(card);
    reel.appendChild(li);
  }
}

renderReel(appReel, makeStrip(appItems));
renderReel(mainReel, makeStrip(mainItems));
renderReel(dessertReel, makeStrip(dessertItems));

function playTone({ frequency, duration, type = "sine", volume = 0.055, when = 0 }) {
  const start = audioCtx.currentTime + when;
  const end = start + duration;

  const oscillator = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain);
  gain.connect(audioCtx.destination);
  oscillator.start(start);
  oscillator.stop(end + 0.015);
}

function playSpinLoopPulse() {
  for (let i = 0; i < 15; i += 1) {
    playTone({
      frequency: 185 + i * 18,
      duration: 0.08,
      type: "triangle",
      volume: 0.035,
      when: i * 0.1
    });
  }
}

function playWinSound() {
  playTone({ frequency: 523.25, duration: 0.15, type: "square", when: 0 });
  playTone({ frequency: 659.25, duration: 0.15, type: "square", when: 0.11 });
  playTone({ frequency: 783.99, duration: 0.24, type: "square", when: 0.22 });
}

function playLoseSound() {
  playTone({ frequency: 196, duration: 0.18, type: "sawtooth", when: 0 });
  playTone({ frequency: 146.83, duration: 0.3, type: "sawtooth", when: 0.14 });
}

function resizeConfettiCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const { width, height } = confettiCanvas.getBoundingClientRect();
  confettiCanvas.width = Math.floor(width * ratio);
  confettiCanvas.height = Math.floor(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function burstConfetti() {
  const colors = ["#ef4444", "#22c55e", "#3b82f6", "#f59e0b", "#a855f7", "#f472b6"];
  const particles = Array.from({ length: 140 }, () => ({
    x: confettiCanvas.clientWidth / 2,
    y: confettiCanvas.clientHeight * 0.26,
    r: 3 + Math.random() * 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 7,
    vy: -2 - Math.random() * 7,
    gravity: 0.08 + Math.random() * 0.06,
    drag: 0.993,
    rotate: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.22,
    life: 120 + Math.random() * 40
  }));

  let frame = 0;
  const render = () => {
    frame += 1;
    ctx.clearRect(0, 0, confettiCanvas.clientWidth, confettiCanvas.clientHeight);

    for (const p of particles) {
      p.vx *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotate += p.vr;
      p.life -= 1;
      if (p.life <= 0) continue;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotate);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.4);
      ctx.restore();
    }

    if (frame < 180) {
      requestAnimationFrame(render);
      return;
    }

    ctx.clearRect(0, 0, confettiCanvas.clientWidth, confettiCanvas.clientHeight);
  };

  requestAnimationFrame(render);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function getReelRowHeight(reel) {
  const firstItem = reel.querySelector("li");
  if (!firstItem) return 120;
  return firstItem.getBoundingClientRect().height;
}

function spinReel(reel, itemCount, targetIndex, duration, loops) {
  const rowHeight = getReelRowHeight(reel);
  const finalIndex = loops * itemCount + targetIndex;
  const startIndex = Number(reel.dataset.currentIndex || 0);
  const startOffset = startIndex * rowHeight;
  const distance = (finalIndex - startIndex) * rowHeight;
  const start = performance.now();
  reel.style.transform = `translateY(${-startOffset}px)`;

  return new Promise((resolve) => {
    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(t);
      reel.style.transform = `translateY(${-startOffset - distance * eased}px)`;

      if (t < 1) {
        requestAnimationFrame(tick);
        return;
      }

      reel.dataset.currentIndex = String(targetIndex);
      resolve();
    };

    requestAnimationFrame(tick);
  });
}

spinBtn.addEventListener("click", async () => {
  if (isSpinning || hasSpun || savedResult()) {
    restoreResult();
    return;
  }

  isSpinning = true;
  hasSpun = true;
  spinBtn.disabled = true;
  spinBtn.textContent = "SPINNING...";
  statusLabel.classList.remove("win", "lose");
  statusLabel.textContent = "ROLLING";
  courseResult.classList.remove("full");
  courseResult.textContent = "";

  animateLever();
  playSpinLoopPulse();

  const winFullCourse = Math.random() < 0.5;
  const target = winFullCourse ? 0 : 1;
  saveResult(winFullCourse ? "win" : "lose");
  if (audioCtx.state === "suspended") {
    await audioCtx.resume();
  }

  await Promise.all([
    spinReel(appReel, appItems.length, target, 2500, 6),
    spinReel(mainReel, mainItems.length, target, 3200, 7),
    spinReel(dessertReel, dessertItems.length, target, 2850, 6)
  ]);

  showResult(winFullCourse);
  if (winFullCourse) {
    burstConfetti();
    playWinSound();
  } else {
    playLoseSound();
  }
  isSpinning = false;
});

restoreResult();
window.addEventListener("pageshow", () => {
  if (!isSpinning) restoreResult();
});

resizeConfettiCanvas();
window.addEventListener("resize", resizeConfettiCanvas);
