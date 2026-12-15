const appetizers = [
  { name: "Garlic Bread", emoji: "🥖", colors: ["#7c2d12", "#ea580c"] },
  { name: "Chips & Guac", emoji: "🥑", colors: ["#14532d", "#22c55e"] },
  { name: "Deviled Eggs", emoji: "🥚", colors: ["#713f12", "#facc15"] },
  { name: "Mozzarella Sticks", emoji: "🧀", colors: ["#854d0e", "#f59e0b"] },
  { name: "Bruschetta", emoji: "🍅", colors: ["#7f1d1d", "#ef4444"] },
  { name: "Spinach Dip", emoji: "🥣", colors: ["#166534", "#4ade80"] }
];

const mains = [
  { name: "Steak", emoji: "🥩", colors: ["#7f1d1d", "#b91c1c"] },
  { name: "Salad", emoji: "🥗", colors: ["#166534", "#22c55e"] },
  { name: "Chicken Pasta", emoji: "🐔", colors: ["#9a3412", "#ea580c"] },
  { name: "Chicken Wings", emoji: "🍗", colors: ["#7c2d12", "#d97706"] },
  { name: "Salmon and Rice", emoji: "🍣", colors: ["#0f766e", "#14b8a6"] },
  { name: "Chicken Fried Rice", emoji: "🍚", colors: ["#92400e", "#eab308"] },
  { name: "Chicken Quesadillas", emoji: "🌮", colors: ["#854d0e", "#f59e0b"] },
  { name: "Loaded Baked Potato", emoji: "🥔", colors: ["#78350f", "#f59e0b"] },
  { name: "Taco Night", emoji: "🌮", colors: ["#991b1b", "#ef4444"] },
  { name: "Spaghetti & Meatballs", emoji: "🍝", colors: ["#7f1d1d", "#dc2626"] }
];

const desserts = [
  { name: "Brownie Sundae", emoji: "🍨", colors: ["#4c1d95", "#7c3aed"] },
  { name: "Chocolate Chip Cookies", emoji: "🍪", colors: ["#7c2d12", "#d97706"] },
  { name: "Apple Crisp", emoji: "🍎", colors: ["#9a3412", "#ef4444"] },
  { name: "Cinnamon Donuts", emoji: "🍩", colors: ["#854d0e", "#f59e0b"] },
  { name: "Cheesecake Cups", emoji: "🍰", colors: ["#9f1239", "#f472b6"] },
  { name: "Ice Cream Float", emoji: "🥤", colors: ["#1e3a8a", "#3b82f6"] }
];

const nothingItem = { name: "NOTHING", emoji: "💨", colors: ["#1e293b", "#334155"] };

const spinBtn = document.getElementById("risk-spin-btn");
const statusLabel = document.getElementById("status");
const courseResult = document.getElementById("course-result");
const appReel = document.getElementById("app-reel");
const mainReel = document.getElementById("main-reel");
const dessertReel = document.getElementById("dessert-reel");
const confettiCanvas = document.getElementById("confetti-canvas");
const lever = document.querySelector(".lever");
const ctx = confettiCanvas.getContext("2d");

const reelCopies = 7;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let isSpinning = false;

function animateLever() {
  if (!lever) return;
  lever.classList.remove("pull");
  void lever.offsetWidth;
  lever.classList.add("pull");
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function cardImage(item) {
  const [c1, c2] = item.colors;
  const safeName = escapeXml(item.name);
  const svg = `
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'>
  <defs>
    <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0%' stop-color='${c1}' />
      <stop offset='100%' stop-color='${c2}' />
    </linearGradient>
  </defs>
  <rect width='640' height='480' fill='url(#g)' />
  <circle cx='560' cy='88' r='78' fill='rgba(255,255,255,0.12)' />
  <text x='320' y='250' text-anchor='middle' font-size='180'>${item.emoji}</text>
  <text x='320' y='428' text-anchor='middle' font-family='Arial, sans-serif' font-size='44' font-weight='800' fill='white'>${safeName}</text>
</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function withImages(items) {
  return items.map((item) => ({ ...item, image: cardImage(item) }));
}

const appItems = withImages([...appetizers, nothingItem]);
const mainItems = withImages([...mains, nothingItem]);
const dessertItems = withImages([...desserts, nothingItem]);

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
  const distance = finalIndex * rowHeight;
  const start = performance.now();

  return new Promise((resolve) => {
    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(t);
      reel.style.transform = `translateY(${-distance * eased}px)`;

      if (t < 1) {
        requestAnimationFrame(tick);
        return;
      }

      resolve();
    };

    requestAnimationFrame(tick);
  });
}

function randomIndex(max) {
  return Math.floor(Math.random() * max);
}

spinBtn.addEventListener("click", async () => {
  if (isSpinning) return;

  if (audioCtx.state === "suspended") {
    await audioCtx.resume();
  }

  isSpinning = true;
  spinBtn.disabled = true;
  spinBtn.textContent = "SPINNING...";
  statusLabel.classList.remove("win", "lose");
  statusLabel.textContent = "ROLLING";
  courseResult.classList.remove("full");
  courseResult.textContent = "";

  animateLever();
  playSpinLoopPulse();

  const winFullCourse = Math.random() < 0.5;
  const appTarget = winFullCourse ? randomIndex(appetizers.length) : appItems.length - 1;
  const mainTarget = winFullCourse ? randomIndex(mains.length) : mainItems.length - 1;
  const dessertTarget = winFullCourse ? randomIndex(desserts.length) : dessertItems.length - 1;

  await Promise.all([
    spinReel(appReel, appItems.length, appTarget, 2500, 6),
    spinReel(mainReel, mainItems.length, mainTarget, 3200, 7),
    spinReel(dessertReel, dessertItems.length, dessertTarget, 2850, 6)
  ]);

  if (!winFullCourse) {
    statusLabel.classList.add("lose");
    statusLabel.textContent = "NOTHING";
    courseResult.textContent = "💨";
    playLoseSound();
  } else {
    const appetizer = appetizers[appTarget].name;
    const main = mains[mainTarget].name;
    const dessert = desserts[dessertTarget].name;

    statusLabel.classList.add("win");
    statusLabel.textContent = "FULL COURSE";
    courseResult.classList.add("full");
    courseResult.textContent = `${appetizer} • ${main} • ${dessert}`;
    burstConfetti();
    playWinSound();
  }

  spinBtn.disabled = false;
  spinBtn.textContent = "SPIN RISK";
  isSpinning = false;
});

resizeConfettiCanvas();
window.addEventListener("resize", resizeConfettiCanvas);
