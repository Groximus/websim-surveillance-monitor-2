import { SubjectTracker } from "./tracker.js";

const video = document.getElementById("camera");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const logEl = document.getElementById("log");
const subjectCountEl = document.getElementById("subject-count");
const eventCountEl = document.getElementById("event-count");
const uptimeEl = document.getElementById("uptime");

let eventCount = 0;
let startTime = Date.now();
let animationId = null;

const tracker = new SubjectTracker(handleTrackerEvent);

function formatTime(ts) {
  const date = new Date(ts);
  return date.toTimeString().slice(0, 8);
}

function formatUptime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function addLogEntry({ text, badge, color }) {
  const row = document.createElement("div");
  row.className = "log-entry";

  const timeSpan = document.createElement("span");
  timeSpan.className = "log-entry-time";
  timeSpan.textContent = formatTime(Date.now());

  const textSpan = document.createElement("span");
  textSpan.className = "log-entry-text";
  textSpan.textContent = text;

  row.appendChild(timeSpan);
  row.appendChild(textSpan);

  if (badge) {
    const badgeSpan = document.createElement("span");
    badgeSpan.className = "log-badge";
    badgeSpan.textContent = badge;
    badgeSpan.style.backgroundColor = color || "#444";
    row.appendChild(badgeSpan);
  }

  logEl.appendChild(row);
  eventCount += 1;
  eventCountEl.textContent = eventCount.toString();

  // Keep scroll at bottom
  logEl.scrollTop = logEl.scrollHeight;
}

function handleTrackerEvent(ev) {
  const { id, type, color } = ev;
  if (type === "enter") {
    addLogEntry({
      text: `Subject #${id} entered frame.`,
      badge: `ID ${id}`,
      color,
    });
  } else if (type === "exit") {
    addLogEntry({
      text: `Subject #${id} left frame.`,
      badge: `ID ${id}`,
      color,
    });
  }
}

function resizeCanvasToVideo() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function drawOverlay(subjects) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!subjects.length) return;

  const w = canvas.width / window.devicePixelRatio;
  const h = canvas.height / window.devicePixelRatio;

  subjects.forEach((s) => {
    const x = s.x * w;
    const y = s.y * h;
    const bw = s.w * w;
    const bh = s.h * h;

    // Rectangle
    ctx.lineWidth = 2;
    ctx.strokeStyle = s.color;
    ctx.strokeRect(x, y, bw, bh);

    // Label background
    const label = `ID ${s.id}`;
    ctx.font = "12px system-ui, sans-serif";
    const textWidth = ctx.measureText(label).width;
    const paddingX = 4;
    const paddingY = 2;
    const labelWidth = textWidth + paddingX * 2;
    const labelHeight = 14 + paddingY * 2;

    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(x, y - labelHeight, labelWidth, labelHeight);

    // Label border
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y - labelHeight, labelWidth, labelHeight);

    // Text
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + paddingX, y - labelHeight / 2);
  });
}

function animate() {
  const subjects = tracker.update();
  subjectCountEl.textContent = tracker.getSubjectCount().toString();
  drawOverlay(subjects);
  animationId = requestAnimationFrame(animate);
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "environment",
      },
      audio: false,
    });
    video.srcObject = stream;

    addLogEntry({
      text: "Camera stream started.",
      badge: "SYSTEM",
      color: "#4b9cff",
    });
  } catch (err) {
    console.error(err);
    addLogEntry({
      text: "Camera access denied or unavailable.",
      badge: "ERROR",
      color: "#ff4b5c",
    });
  }
}

function initUptimeTimer() {
  startTime = Date.now();
  uptimeEl.textContent = "00:00";
  setInterval(() => {
    const elapsed = Date.now() - startTime;
    uptimeEl.textContent = formatUptime(elapsed);
  }, 1000);
}

function init() {
  resizeCanvasToVideo();
  window.addEventListener("resize", resizeCanvasToVideo);

  initUptimeTimer();
  startCamera();

  addLogEntry({
    text: "Surveillance system initialized.",
    badge: "SYSTEM",
    color: "#4caf50",
  });

  animationId = requestAnimationFrame(animate);
}

document.addEventListener("DOMContentLoaded", init);