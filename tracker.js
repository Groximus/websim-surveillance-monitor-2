// Simple simulated subject tracker for demo purposes

let nextId = 1;

function randomColor(seed) {
  // deterministic-ish simple color based on id/seed
  const hue = (seed * 67) % 360;
  return `hsl(${hue}, 75%, 55%)`;
}

export class SubjectTracker {
  constructor(onEvent) {
    this.subjects = new Map(); // id -> subject
    this.onEvent = onEvent;
    this.lastUpdate = performance.now();
  }

  _createSubject() {
    const id = nextId++;
    const color = randomColor(id);
    const subject = {
      id,
      color,
      // normalized positions (0-1)
      x: Math.random() * 0.6 + 0.1,
      y: Math.random() * 0.5 + 0.1,
      w: Math.random() * 0.2 + 0.18,
      h: Math.random() * 0.22 + 0.15,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.12,
      alive: true,
    };
    this.subjects.set(id, subject);
    this.onEvent?.({
      type: "enter",
      id,
      color,
    });
  }

  _removeSubject(id) {
    const s = this.subjects.get(id);
    if (!s) return;
    this.subjects.delete(id);
    this.onEvent?.({
      type: "exit",
      id,
      color: s.color,
    });
  }

  update() {
    const now = performance.now();
    const dt = (now - this.lastUpdate) / 1000;
    this.lastUpdate = now;

    // Occasionally spawn or remove subjects
    if (Math.random() < 0.02 && this.subjects.size < 6) {
      this._createSubject();
    } else if (Math.random() < 0.015 && this.subjects.size > 0) {
      const ids = [...this.subjects.keys()];
      const id = ids[Math.floor(Math.random() * ids.length)];
      this._removeSubject(id);
    }

    // Move subjects
    for (const s of this.subjects.values()) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      // Bounce off edges
      if (s.x < 0.05 || s.x + s.w > 0.95) s.vx *= -1;
      if (s.y < 0.05 || s.y + s.h > 0.95) s.vy *= -1;
      s.x = Math.min(Math.max(s.x, 0.05), 0.95 - s.w);
      s.y = Math.min(Math.max(s.y, 0.05), 0.95 - s.h);
    }

    return [...this.subjects.values()];
  }

  getSubjectCount() {
    return this.subjects.size;
  }
}