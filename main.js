import { TrackerManager } from "./tracker.js";

const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const cameraStatusEl = document.getElementById("camera-status");
const viewCountEl = document.getElementById("view-count");
const logListEl = document.getElementById("log-list");
const clockEl = document.getElementById("clock");

let tracker = new TrackerManager({ width: 0, height: 0 });
let lastTime = performance.now();
let started = false;

// Camera setup
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "environment",
      },
      audio: false,
    });
    video.srcObject = stream;
    cameraStatusEl.textContent = "Camera: live";
    cameraStatusEl.style.color = "#6ee7b7";
  } catch (err) {
    cameraStatusEl.textContent = "Camera: unavailable";
    cameraStatusEl.style.color = "#f97373";
    appendLog("system", "Camera access denied or unavailable");
  }
}

// Resize canvas to match video
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
  tracker.resize(rect.width, rect.height);
}

// Logging
function appendLog(type, text) {
  const entry = document.createElement("div");
  entry.className = "log-entry";

  const timeSpan = document.createElement("span");
  timeSpan.className = "log-time";
  timeSpan.textContent = new Date().toLocaleTimeString([], {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const labelSpan = document.createElement("span");
  labelSpan.className = "log-label";
  if (type === "enter") labelSpan.classList.add("enter");
  if (type === "exit") labelSpan.classList.add("exit");
  labelSpan.textContent =
    type === "enter"
      ? "ENTER"
      : type === "exit"
      ? "EXIT"
      : type.toUpperCase();

  const textSpan = document.createElement("span");
  textSpan.className = "log-text";
  textSpan.textContent = text;

  entry.appendChild(timeSpan);
  entry.appendChild(labelSpan);
  entry.appendChild(textSpan);

  logListEl.appendChild(entry);
  logListEl.scrollTop = logListEl.scrollHeight;
}

// Clock
function startClock() {
  const updateClock = () => {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString([], {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };
  updateClock();
  setInterval(updateClock, 1000);
}

// Render rectangles
function draw() {
  const now = performance.now();
  const dt = now - lastTime;
  lastTime = now;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Update tracker simulation
  const exitedIds = tracker.update(dt, now);
  for (const id of exitedIds) {
    tracker.removeSubject(id);
    appendLog("exit", `Subject #${id} left view`);
  }

  const subjects = tracker.getActiveSubjects();
  viewCountEl.textContent = `Active subjects: ${subjects.length}`;

  for (const s of subjects) {
    drawSubject(s);
  }

  requestAnimationFrame(draw);
}

function drawSubject(s) {
  const { x, y, w, h, color, id } = s;

  // Outer rectangle
  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(x, y, w, h);

  // Label background
  const labelText = `ID ${id}`;
  ctx.font = "11px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI'";
  const textWidth = ctx.measureText(labelText).width;
  const padding = 4;
  const labelWidth = textWidth + padding * 2;
  const labelHeight = 16;

  const labelX = x;
  const labelY = y - labelHeight - 2 < 0 ? y + 2 : y - labelHeight - 2;

  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(labelX, labelY, labelWidth, labelHeight);

  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(labelX, labelY, labelWidth, labelHeight);

  // Label text
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(labelText, labelX + padding, labelY + labelHeight / 2);
}

// Boot
function init() {
  if (started) return;
  started = true;

  startCamera();
  startClock();

  // initial resize after layout
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // create initial subjects
  for (let i = 0; i < 3; i++) {
    const id = tracker.spawnSubject(performance.now());
    if (id != null) {
      appendLog("enter", `Subject #${id} detected`);
    }
  }

  // future spawns logged from update loop
  const originalSpawn = tracker.spawnSubject.bind(tracker);
  tracker.spawnSubject = (now) => {
    const id = originalSpawn(now);
    if (id != null) {
      appendLog("enter", `Subject #${id} detected`);
    }
    return id;
  };

  requestAnimationFrame((t) => {
    lastTime = t;
    draw();
  });

  appendLog("system", "Surveillance system online");
}

// Start immediately (best-effort; camera permissions still need user approval)
document.addEventListener("DOMContentLoaded", init);