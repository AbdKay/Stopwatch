// Elements
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const centisEl = document.getElementById("centis");

const startBtn = document.getElementById("start");
const resetBtn = document.getElementById("reset");
const lapBtn = document.getElementById("lap");
const lapsEl = document.getElementById("laps");

// State
let running = false;
let startAt = 0; // performance.now() when (re)started
let carried = 0; // accumulated ms from previous runs
let rafId = null;
let lapCount = 0;

// Helpers
function format(ms) {
  const totalCs = Math.floor(ms / 10); // centiseconds
  const cs = totalCs % 100;

  const totalSec = Math.floor(totalCs / 100);
  const s = totalSec % 60;

  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;

  const h = Math.floor(totalMin / 60);

  return {
    h: String(h).padStart(2, "0"),
    m: String(m).padStart(2, "0"),
    s: String(s).padStart(2, "0"),
    cs: String(cs).padStart(2, "0"),
  };
}

function render(ms) {
  const { h, m, s, cs } = format(ms);
  hoursEl.textContent = h;
  minutesEl.textContent = m;
  secondsEl.textContent = s;
  centisEl.textContent = cs;
}

function tick() {
  const now = performance.now();
  const t = now - startAt + carried; // compute from first principles for accuracy
  render(t);
  rafId = requestAnimationFrame(tick);
}

// Actions
function start() {
  if (running) return;
  running = true;
  startAt = performance.now();
  startBtn.classList.add("primary");
  startBtn.innerHTML = '<i class="fa-solid fa-pause"></i><span>Pause</span>';
  tick();
}

function pause() {
  if (!running) return;
  running = false;
  cancelAnimationFrame(rafId);
  carried += performance.now() - startAt;
  startBtn.classList.remove("primary");
  startBtn.innerHTML = '<i class="fa-solid fa-play"></i><span>Start</span>';
}

function reset() {
  pause();
  carried = 0;
  lapCount = 0;
  render(0);
  lapsEl.innerHTML = "";
  showEmptyLaps();
}

function lap() {
  if (!running) return;
  const now = performance.now();
  const t = now - startAt + carried;
  const { h, m, s, cs } = format(t);
  lapCount += 1;

  const li = document.createElement("li");
  li.innerHTML = `
    <span><span class="idx">#${String(lapCount).padStart(
      2,
      "0"
    )}</span>${h}:${m}:${s}.${cs}</span>
    <button aria-label="Delete lap ${lapCount}" title="Delete lap ${lapCount}">
      <i class="fa-solid fa-trash"></i>
    </button>
  `;
  li.querySelector("button").addEventListener("click", () => li.remove());

  removeEmptyLaps();
  lapsEl.prepend(li); // newest lap at top
}

// UI helpers
function showEmptyLaps() {
  if (lapsEl.children.length) return;
  const li = document.createElement("li");
  li.className = "empty";
  li.textContent = "No laps yet.";
  lapsEl.appendChild(li);
}

function removeEmptyLaps() {
  const empty = lapsEl.querySelector(".empty");
  if (empty) empty.remove();
}

// Events
startBtn.addEventListener("click", () => (running ? pause() : start()));
resetBtn.addEventListener("click", reset);
lapBtn.addEventListener("click", lap);

// Keyboard shortcuts: Space = start/pause, L = lap, R = reset
window.addEventListener("keydown", (e) => {
  // Avoid interfering with inputs/contenteditable
  if (e.target.tagName === "INPUT" || e.target.isContentEditable) return;

  if (e.code === "Space") {
    e.preventDefault();
    running ? pause() : start();
  }
  if (e.key.toLowerCase() === "l") lap();
  if (e.key.toLowerCase() === "r") reset();
});

// Init
render(0);
showEmptyLaps();
