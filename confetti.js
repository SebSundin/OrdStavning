const CONFETTI_COLORS = [
  "#FF6B6B",
  "#FFD93D",
  "#6BCB77",
  "#4D96FF",
  "#FF8FB1",
  "#A66CFF",
  "#FF9F45",
];

/**
 * Lättvikts konfetti-firande på en helskärms-canvas.
 */
export class ConfettiController {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.rafId = null;
    this.handleResize = this.resize.bind(this);
    window.addEventListener("resize", this.handleResize);
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  burst() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    this.resize();
    const width = window.innerWidth;
    const height = window.innerHeight;
    const count = width < 500 ? 70 : 110;

    for (let i = 0; i < count; i += 1) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * 0.15 : width * 0.85;
      const originY = height * 0.42;
      const spreadAngle = fromLeft
        ? -Math.PI * 0.45 + (Math.random() - 0.5) * 0.9
        : -Math.PI * 0.55 + (Math.random() - 0.5) * 0.9;
      const speed = 6 + Math.random() * 9;

      this.particles.push({
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 30,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 3,
        size: 7 + Math.random() * 7,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        shape: i % 3 === 0 ? "circle" : "rect",
        alpha: 1,
      });
    }

    if (!this.rafId) {
      this.animate();
    }
  }

  clear() {
    this.particles = [];
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  animate() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.ctx.clearRect(0, 0, width, height);

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.99;
      p.rotation += p.vRot;

      if (p.y > height * 0.78) {
        p.alpha -= 0.03;
      }

      if (p.alpha <= 0 || p.y > height + 30) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.fillStyle = p.color;

      if (p.shape === "circle") {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        this.ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
      }

      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(() => this.animate());
    } else {
      this.rafId = null;
    }
  }
}
