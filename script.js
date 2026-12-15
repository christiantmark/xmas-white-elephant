const meals = [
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

const spinBtn = document.getElementById("spin-btn");
const statusLabel = document.getElementById("status");
const courseResult = document.getElementById("course-result");
const riskHost = document.getElementById("risk-host");
const riskYesBtn = document.getElementById("risk-yes");
const riskNoBtn = document.getElementById("risk-no");
const riskLink = document.getElementById("risk-link");
const mainReel = document.getElementById("main-reel");
const pickGrid = document.getElementById("pick-grid");
const spinCounter = document.getElementById("spin-count");
const lever = document.querySelector(".lever");

const reelCopies = 8;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

let isSpinning = false;
let spinCount = 0;

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function animateLever() {
  if (!lever) return;
  lever.classList.remove("pull");
  void lever.offsetWidth;
  lever.classList.add("pull");
}

function mealCardImage(item) {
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

const mealImageMap = new Map(meals.map((meal) => [meal.name, mealCardImage(meal)]));

function renderReel(reel, items) {
  reel.textContent = "";
  for (const item of items) {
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

function makeMealStripData() {
  return Array.from({ length: reelCopies }, () => meals.map((meal) => ({
    name: meal.name,
    image: mealImageMap.get(meal.name)
  }))).flat();
}

renderReel(mainReel, makeMealStripData());

for (const meal of meals) {
  const card = document.createElement("article");
  card.className = "pick-card";

  const img = document.createElement("img");
  img.src = mealImageMap.get(meal.name);
  img.alt = meal.name;

  const label = document.createElement("p");
  label.textContent = meal.name;

  card.append(img, label);
  pickGrid.appendChild(card);
}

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
  for (let i = 0; i < 14; i += 1) {
    playTone({
      frequency: 180 + i * 17,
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

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function getReelRowHeight(reel) {
  const firstItem = reel.querySelector("li");
  if (!firstItem) return 132;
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

function showRiskPrompt() {
  riskHost.hidden = false;
  riskLink.hidden = true;
  riskYesBtn.hidden = false;
  riskNoBtn.hidden = false;
  courseResult.textContent = "Feeling risky?";
}

spinBtn.addEventListener("click", async () => {
  if (isSpinning) return;

  if (audioCtx.state === "suspended") {
    await audioCtx.resume();
  }

  isSpinning = true;
  spinCount += 1;
  spinCounter.textContent = `Spins: ${spinCount}`;
  spinBtn.disabled = true;
  spinBtn.textContent = "SPINNING...";
  statusLabel.classList.remove("win", "lose");
  statusLabel.textContent = "SPINNING";
  riskHost.hidden = true;

  animateLever();
  playSpinLoopPulse();
  const winningIndex = Math.floor(Math.random() * meals.length);
  await spinReel(mainReel, meals.length, winningIndex, 3200, 7);

  statusLabel.classList.add("win");
  statusLabel.textContent = meals[winningIndex].name;
  if (spinCount === 1) {
    showRiskPrompt();
  }
  playWinSound();

  spinBtn.disabled = false;
  spinBtn.textContent = "SPIN AGAIN";
  isSpinning = false;
});

riskYesBtn.addEventListener("click", () => {
  courseResult.textContent = "Follow me!";
  riskYesBtn.hidden = true;
  riskNoBtn.hidden = true;
  riskLink.hidden = false;
});

riskNoBtn.addEventListener("click", () => {
  riskHost.hidden = true;
});
