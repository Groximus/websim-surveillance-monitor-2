export class TrackerManager {
  constructor({ width, height }) {
    this.width = width;
    this.height = height;
    this.subjects = new Map();
    this.nextId = 1;
    this.colors = [
      "#f97373",
      "#facc15",
      "#4ade80",
      "#22d3ee",
      "#a855f7",
      "#fb7185",
      "#2dd4bf",
      "#f97316",
    ];
    this.lastSpawn = 0;
    this.spawnInterval = 2500; // ms
    this.maxSubjects = 6;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  update(dt, now) {
    // spawn new subjects
    if (
      this.subjects.size < this.maxSubjects &&
      now - this.lastSpawn > this.spawnInterval
    ) {
      this.spawnSubject(now);
      this.lastSpawn = now;
    }

    // update each subject
    const exits = [];
    for (const [id, s] of this.subjects.entries()) {
      s.x += s.vx * (dt / 16.67);
      s.y += s.vy * (dt / 16.67);
      s.lifetime -= dt;

      // bounce inside bounds
      if (s.x < 0 || s.x + s.w > this.width) {
        s.vx *= -1;
        s.x = Math.max(0, Math.min(this.width - s.w, s.x));
      }
      if (s.y < 0 || s.y + s.h > this.height) {
        s.vy *= -1;
        s.y = Math.max(0, Math.min(this.height - s.h, s.y));
      }

      if (s.lifetime <= 0) {
        exits.push(id);
      }
    }

    return exits;
  }

  spawnSubject(now) {
    if (!this.width || !this.height) return;

    const w = this.randomRange(0.15, 0.3) * this.width;
    const h = this.randomRange(0.25, 0.4) * this.height;
    const x = this.randomRange(0, this.width - w);
    const y = this.randomRange(0, this.height - h);

    const speed = this.randomRange(20, 60); // px/s
    const angle = Math.random() * Math.PI * 2;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    const id = this.nextId++;
    const color = this.colors[id % this.colors.length];

    this.subjects.set(id, {
      id,
      x,
      y,
      w,
      h,
      vx,
      vy,
      color,
      lifetime: this.randomRange(7000, 15000),
      createdAt: now,
    });

    return id;
  }

  removeSubject(id) {
    this.subjects.delete(id);
  }

  getActiveSubjects() {
    return Array.from(this.subjects.values());
  }

  randomRange(min, max) {
    return min + Math.random() * (max - min);
  }
}