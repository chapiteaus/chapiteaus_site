(function () {
  const canvas = document.getElementById('cursor-canvas');
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
  }
  resize();
  addEventListener('resize', resize);

  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  const K = 0.035;
  const DAMP = 0.92;
  const TRAIL_LENGTH = 50;
  const TRAIL_DECAY = 0.018;

  class Sprite {
    constructor() {
      this.x = mouse.x; this.y = mouse.y;
      this.vx = 0; this.vy = 0;
      this.trail = [];
    }

    update() {
      this.vx += (mouse.x - this.x) * K;
      this.vy += (mouse.y - this.y) * K;
      this.vx *= DAMP; this.vy *= DAMP;
      this.x += this.vx; this.y += this.vy;

      this.trail.push({ x: this.x, y: this.y, life: 1 });
      if (this.trail.length > TRAIL_LENGTH) this.trail.shift();
      this.trail.forEach(p => p.life -= TRAIL_DECAY);
    }

    draw() {
      const theme = document.documentElement.dataset.theme;
      const color = theme === 'dark' ? '255,255,255' : '255,122,182';

      this.trail.forEach((p, i) => {
        if (p.life <= 0) return;
        const t = i / this.trail.length;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 0.4 + t * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${p.life * 0.45})`;
        ctx.fill();
      });

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.shadowColor = `rgba(${color}, .95)`;
      ctx.shadowBlur = 22;

      if (theme === 'dark') {
        ctx.fillStyle = `rgba(${color}, 1)`;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? 2 : 6.5;
          const a = (Math.PI / 4) * i;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = `rgba(${color}, .95)`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 3, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  const sprite = new Sprite();

  function drawDot() {
    const theme = document.documentElement.dataset.theme;
    const color = theme === 'dark' ? '255,255,255' : '255,122,182';
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${color}, .9)`;
    ctx.fill();
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    sprite.update();
    sprite.draw();
    drawDot();
    requestAnimationFrame(loop);
  }
  loop();

  // === МАГНИТНЫЕ КНОПКИ ===
  // Находим все элементы с классом .magnetic и притягиваем их к курсору
  const magneticElements = document.querySelectorAll('.magnetic');

  magneticElements.forEach(el => {
    let x = 0, y = 0;
    let targetX = 0, targetY = 0;

    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      targetX = relX * 0.35;
      targetY = relY * 0.35;
    });

    el.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
    });

    function animateMagnetic() {
      x += (targetX - x) * 0.15;
      y += (targetY - y) * 0.15;
      el.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(animateMagnetic);
    }
    animateMagnetic();
  });
})();