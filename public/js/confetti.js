/*
 * Lightweight confetti on a <canvas>. Turns itself off for people who
 * prefer reduced motion.
 */
window.Confetti = (() => {
  'use strict';

  const COLORS = ['#FFD23F', '#20C3B4', '#FF6B6B', '#9B7BFF', '#3B82F6', '#FF9F1C', '#22C55E', '#ffffff'];
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let canvas = null;
  let ctx = null;
  let particles = [];
  let running = false;
  let width = 0;
  let height = 0;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'confetti-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const rand = (min, max) => min + Math.random() * (max - min);

  function makeParticle(x, y, vx, vy, gravity) {
    return {
      x, y, vx, vy, gravity,
      size: rand(6, 11),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: Math.random() < 0.3 ? 'circle' : 'rect',
      rotation: rand(0, Math.PI * 2),
      spin: rand(-0.25, 0.25),
      wobble: rand(0, Math.PI * 2),
      life: 0,
      maxLife: rand(110, 170)
    };
  }

  function burst(x, y, count = 50) {
    if (reducedMotion) return;
    ensureCanvas();
    for (let i = 0; i < count; i++) {
      const angle = rand(-Math.PI, 0);
      const speed = rand(4, 11);
      particles.push(makeParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 2, 0.32));
    }
    start();
  }

  function rain(count = 160) {
    if (reducedMotion) return;
    ensureCanvas();
    for (let i = 0; i < count; i++) {
      const p = makeParticle(rand(0, width), rand(-height * 0.8, -20), rand(-1.5, 1.5), rand(2, 5), 0.06);
      p.maxLife = 400;
      particles.push(p);
    }
    start();
  }

  function start() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  function frame() {
    ctx.clearRect(0, 0, width, height);
    particles = particles.filter((p) => p.life < p.maxLife && p.y < height + 40);
    for (const p of particles) {
      p.life++;
      p.vx *= 0.99;
      p.vy = Math.min(p.vy + p.gravity, 9);
      p.wobble += 0.1;
      p.x += p.vx + Math.sin(p.wobble) * 0.6;
      p.y += p.vy;
      p.rotation += p.spin;
      const fade = Math.min(1, (p.maxLife - p.life) / 30);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    }
    if (particles.length) {
      requestAnimationFrame(frame);
    } else {
      running = false;
      ctx.clearRect(0, 0, width, height);
    }
  }

  return { burst, rain };
})();
