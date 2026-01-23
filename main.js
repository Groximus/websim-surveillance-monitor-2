class Subject {
  constructor(id, x, y, width, height, color) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.lastUpdate = Date.now();
  }

  update(canvasWidth, canvasHeight) {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0 || this.x + this.width > canvasWidth) {
      this.vx *= -1;
      this.x = Math.max(0, Math.min(this.x, canvasWidth - this.width));
    }

    if (this.y < 0 || this.y + this.height > canvasHeight) {
      this.vy *= -1;
      this.y = Math.max(0, Math.min(this.y, canvasHeight - this.height));
    }

    if (Math.random() < 0.02) {
      this.vx += (Math.random() - 0.5) * 0.5;
      this.vy += (Math.random() - 0.5) * 0.5;
      
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (speed > 3) {
        this.vx = (this.vx / speed) * 3;
        this.vy = (this.vy / speed) * 3;
      }
    }
  }

  draw(ctx) {
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y - 20, 60, 20);

    ctx.fillStyle = '#000';
    ctx.font = 'bold 12px Noto Sans';
    ctx.fillText(`ID: ${this.id}`, this.x + 5, this.y - 6);
  }
}

class SurveillanceSystem {
  constructor() {
    this.video = document.getElementById('videoFeed');
    this.canvas = document.getElementById('detectionCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.subjects = new Map();
    this.nextId = 1;
    this.totalDetected = 0;
    this.eventLog = document.getElementById('eventLog');
    
    this.colors = [
      '#ef4444', '#f97316', '#f59e0b', '#eab308',
      '#84cc16', '#22c55e', '#10b981', '#14b8a6',
      '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
      '#8b5cf6', '#a855f7', '#d946ef', '#ec4899'
    ];

    this.init();
  }

  init() {
    this.video.src = 'https://assets.mixkit.co/videos/preview/mixkit-people-walking-on-a-shopping-street-4566-large.mp4';
    
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    document.getElementById('clearLog').addEventListener('click', () => {
      this.eventLog.innerHTML = '';
    });

    this.video.addEventListener('loadedmetadata', () => {
      this.startDetection();
      this.animate();
    });
  }

  resizeCanvas() {
    const rect = this.video.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  startDetection() {
    setInterval(() => {
      if (Math.random() < 0.3 && this.subjects.size < 8) {
        this.addSubject();
      }

      if (Math.random() < 0.15 && this.subjects.size > 0) {
        this.removeRandomSubject();
      }
    }, 2000);
  }

  addSubject() {
    const id = this.nextId++;
    const width = 60 + Math.random() * 40;
    const height = 100 + Math.random() * 60;
    const x = Math.random() * (this.canvas.width - width);
    const y = Math.random() * (this.canvas.height - height);
    const color = this.colors[Math.floor(Math.random() * this.colors.length)];

    const subject = new Subject(id, x, y, width, height, color);
    this.subjects.set(id, subject);
    this.totalDetected++;

    this.logEvent('enter', `Subject ${id} detected`, color);
    this.updateStats();
  }

  removeRandomSubject() {
    const ids = Array.from(this.subjects.keys());
    if (ids.length === 0) return;

    const id = ids[Math.floor(Math.random() * ids.length)];
    const subject = this.subjects.get(id);
    this.subjects.delete(id);

    this.logEvent('exit', `Subject ${id} exited frame`, subject.color);
    this.updateStats();
  }

  logEvent(type, message, color) {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    
    const time = new Date().toLocaleTimeString();
    const timeSpan = document.createElement('span');
    timeSpan.className = 'log-time';
    timeSpan.textContent = time;

    const messageSpan = document.createElement('span');
    messageSpan.className = 'log-message';
    messageSpan.textContent = message;

    if (color) {
      const idBadge = document.createElement('span');
      idBadge.className = 'subject-id';
      idBadge.style.backgroundColor = color;
      idBadge.style.color = '#000';
      const id = message.match(/\d+/)[0];
      idBadge.textContent = `#${id}`;
      messageSpan.prepend(idBadge);
      messageSpan.prepend(' ');
    }

    entry.appendChild(timeSpan);
    entry.appendChild(messageSpan);

    this.eventLog.insertBefore(entry, this.eventLog.firstChild);

    if (this.eventLog.children.length > 100) {
      this.eventLog.removeChild(this.eventLog.lastChild);
    }
  }

  updateStats() {
    document.getElementById('activeCount').textContent = this.subjects.size;
    document.getElementById('totalCount').textContent = this.totalDetected;
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const subject of this.subjects.values()) {
      subject.update(this.canvas.width, this.canvas.height);
      subject.draw(this.ctx);
    }

    requestAnimationFrame(() => this.animate());
  }
}

new SurveillanceSystem();