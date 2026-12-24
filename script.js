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
const bonusSpinBtn = document.getElementById("bonus-spin-btn");
const bonusStatus = document.getElementById("bonus-status");
const statusLabel = document.getElementById("status");
const courseResult = document.getElementById("course-result");
const riskHost = document.getElementById("risk-host");
const riskYesBtn = document.getElementById("risk-yes");
const riskNoBtn = document.getElementById("risk-no");
const riskLink = document.getElementById("risk-link");
const mainReel = document.getElementById("main-reel");
const pickGrid = document.getElementById("pick-grid");
const guideMeals = document.getElementById("guide-meals");
const spinCounter = document.getElementById("spin-count");
const lever = document.querySelector(".lever");

const reelCopies = 8;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

let isSpinning = false;
let spinCount = 0;
let mainUsed = false;
const cabinKeyStorage = "christmas-cabin-key";

function cabinKeyState() {
  try {
    return localStorage.getItem(cabinKeyStorage);
  } catch (error) {
    return null;
  }
}

function updateBonus() {
  const found = cabinKeyState() === "found";
  bonusSpinBtn.hidden = !found;
  bonusStatus.hidden = !found;
  if (found) bonusStatus.textContent = "✦ Cabin key found: 1 bonus spin ready! Use it whenever you like.";
}

window.addEventListener("storage", (event) => {
  if (event.key === cabinKeyStorage || event.key === null) updateBonus();
});
window.addEventListener("pageshow", updateBonus);
updateBonus();

function animateLever() {
  if (!lever) return;
  lever.classList.remove("pull");
  void lever.offsetWidth;
  lever.classList.add("pull");
}

const mealImageMap = new Map(meals.map((meal) => [meal.name, mealAssetPath(meal.name)]));

guideMeals.textContent = `${meals.slice(0, -1).map((meal) => meal.name).join(", ")}, and ${meals[meals.length - 1].name}.`;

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
  courseResult.textContent = "Feeling lucky?";
  riskHost.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function spin(useBonus = false) {
  if (isSpinning) return;
  if (!useBonus && mainUsed) return;

  if (useBonus) {
    try {
      if (localStorage.getItem(cabinKeyStorage) !== "found") {
        updateBonus();
        return;
      }
      localStorage.setItem(cabinKeyStorage, "used");
    } catch (error) {
      bonusStatus.hidden = false;
      bonusStatus.textContent = "Your bonus spin could not be saved. Check your browser storage settings and try again.";
      return;
    }
    updateBonus();
    bonusStatus.hidden = false;
    bonusStatus.textContent = "✦ Your cabin key bonus spin has been used.";
  }

  isSpinning = true;
  spinBtn.disabled = true;
  bonusSpinBtn.disabled = true;
  if (audioCtx.state === "suspended") {
    await audioCtx.resume();
  }

  spinCount += 1;
  spinCounter.textContent = `Spins: ${spinCount}`;
  spinBtn.disabled = true;
  spinBtn.textContent = "SPINNING...";
  statusLabel.classList.remove("win", "lose");
  statusLabel.textContent = "SPINNING";
  riskHost.hidden = true;

  animateLever();
  document.getElementById("friend").classList.add("cheering");
  playSpinLoopPulse();
  const winningIndex = Math.floor(Math.random() * meals.length);
  await spinReel(mainReel, meals.length, winningIndex, 3200, 7);

  document.getElementById("friend").classList.remove("cheering");
  statusLabel.classList.add("win");
  statusLabel.textContent = meals[winningIndex].name;
  if (!useBonus) mainUsed = true;
  if (mainUsed && cabinKeyState() !== "found") {
    showRiskPrompt();
  }
  playWinSound();

  spinBtn.disabled = mainUsed;
  bonusSpinBtn.disabled = false;
  spinBtn.textContent = mainUsed ? "SPIN USED" : "SPIN";
  isSpinning = false;
}

spinBtn.addEventListener("click", () => spin());
bonusSpinBtn.addEventListener("click", () => spin(true));

riskYesBtn.addEventListener("click", () => {
  courseResult.textContent = "Follow me!";
  riskYesBtn.hidden = true;
  riskNoBtn.hidden = true;
  riskLink.hidden = false;
});

riskNoBtn.addEventListener("click", () => {
  courseResult.textContent = "No rush. I’ll be right here when you’re ready.";
  riskNoBtn.hidden = true;
});
