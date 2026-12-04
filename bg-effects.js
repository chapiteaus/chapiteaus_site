(function () {
  const fxCanvas = document.createElement('canvas');
  fxCanvas.id = 'fx-canvas';
  Object.assign(fxCanvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '0'
  });
  document.body.appendChild(fxCanvas);

  const ctx = fxCanvas.getContext('2d');
  let W, H;
  let stars = [];
  let sunRays = [];
  let sunBurstCooldown = 0;

  let starSparks = [];
  let sakuraPetals = [];
  let petalBurns = [];

  const moon = { x: 0, y: 0, radius: 200 };
  let mouse = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2
  };
  let hasMouseMoved = false;
  const brandEl = document.querySelector('.brand');

  const wind = {
    x: 0, y: 0, targetX: 0, targetY: 0,
    timer: 0, gust: 0
  };

  function updateMoonPosition() {
    if (!brandEl) return;
    const rect = brandEl.getBoundingClientRect();
    moon.x = rect.left + rect.width / 2;
    moon.y = rect.top + rect.height / 2;
    moon.radius = rect.height * 1.8;
    if (moon.radius < 150) moon.radius = 150;
    if (moon.radius > 450) moon.radius = 450;
  }

  function resize() {
    W = fxCanvas.width = window.innerWidth;
    H = fxCanvas.height = window.innerHeight;
    updateMoonPosition();
    init();
  }

  window.addEventListener('resize', resize);
  window.addEventListener('scroll', updateMoonPosition);
  window.addEventListener('mousemove', (e) => {
    hasMouseMoved = true;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  function init() {
    stars = [];
    for (let i = 0; i < 40; i++) stars.push(makeFallingStar(true));
    sunRays = [];
    sunBurstCooldown = 12;
    starSparks = [];
    sakuraPetals = [];
    petalBurns = [];
    for (let i = 0; i < 24; i++) sakuraPetals.push(makePetal(true));
  }

  function makeFallingStar(randomY) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -30,
      r: 1 + Math.random() * 2,
      vy: 0.8 + Math.random() * 2,
      vx: -0.3 + Math.random() * 0.6,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.025,
      alpha: 0.6 + Math.random() * 0.4,
      attracted: false,
      burst: false
    };
  }

  function makePetal(randomY = false) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -12 - Math.random() * 50,
      size: 4 + Math.random(),
      vx: (Math.random() - 0.5) * 0.8,
      vy: 0.45 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.025 + Math.random() * 0.07,
      curve: 0.7 + Math.random() * 2.4,
      curve2: 0.3 + Math.random() * 1.7,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.12,
      flutter: Math.random() * Math.PI * 2,
      trail: [],
      alpha: 0.65 + Math.random() * 0.35,
      life: 1
    };
  }

  function updateWind() {
    wind.timer--;
    if (wind.timer <= 0) {
      const angle = Math.random() * Math.PI * 2;
      wind.gust = 0.35 + Math.random() * 1.9;
      wind.targetX = Math.cos(angle) * wind.gust;
      wind.targetY = Math.sin(angle) * wind.gust * 0.38;
      wind.timer = 45 + Math.random() * 150;
    }
    wind.x += (wind.targetX - wind.x) * 0.018;
    wind.y += (wind.targetY - wind.y) * 0.018;
  }

  function spawnStarSparks(x, y, amount = 8) {
    for (let i = 0; i < amount; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3.2;
      starSparks.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 0.8,
        gravity: 0.035 + Math.random() * 0.055,
        size: 0.7 + Math.random() * 1.5,
        life: 1,
        decay: 0.012 + Math.random() * 0.018
      });
    }
  }

  function updateStarSparks() {
    for (let i = starSparks.length - 1; i >= 0; i--) {
      const p = starSparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.life -= p.decay;

      if (p.life <= 0) {
        starSparks.splice(i, 1);
      } else {
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.shadowColor = 'rgba(255, 220, 120, 0.95)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#ffe9a6';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function updatePetalBurns() {
    for (let i = petalBurns.length - 1; i >= 0; i--) {
      const b = petalBurns[i];
      b.life -= 0.045;
      b.radius += 0.65;

      if (b.life <= 0) {
        petalBurns.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = b.life;

      const g = ctx.createRadialGradient(
        b.x, b.y, 0,
        b.x, b.y, b.radius
      );

      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.35, 'rgba(255,244,220,0.65)');
      g.addColorStop(1, 'rgba(255,220,190,0)');

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSakuraPetals() {
    updateWind();
    const sunRadius = moon.radius * 1.12;

    for (let i = sakuraPetals.length - 1; i >= 0; i--) {
      const p = sakuraPetals[i];

      p.phase += p.phaseSpeed;
      p.flutter += 0.09 + Math.random() * 0.035;
      p.rotation += p.spin + Math.sin(p.flutter) * 0.018;

      const curveX =
        Math.sin(p.phase) * p.curve +
        Math.sin(p.phase * 0.47 + p.flutter) * p.curve2;

      const curveY = Math.cos(p.phase * 0.73) * 0.34;

      p.vx += wind.x * 0.035 + curveX * 0.018;
      p.vy += wind.y * 0.025 + curveY * 0.012;

      p.vx *= 0.986;
      p.vy = Math.max(-1.2, Math.min(2.4, p.vy * 0.995 + 0.008));

      p.x += p.vx + wind.x * 0.22 + curveX * 0.32;
      p.y += p.vy + wind.y * 0.18 +
        Math.sin(p.phase * 1.3) * 0.22;

      p.trail.push({ x: p.x, y: p.y, life: 1 });

      if (p.trail.length > 8) p.trail.shift();

      p.trail.forEach(t => t.life -= 0.13);

      for (let j = 0; j < p.trail.length; j++) {
        const t = p.trail[j];

        if (t.life <= 0) continue;

        ctx.save();
        ctx.globalAlpha = t.life * p.alpha * 0.22;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(t.x, t.y, 0.55 + j * 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;
      ctx.shadowColor = 'rgba(255,255,255,0.85)';
      ctx.shadowBlur = 5;
      ctx.fillStyle = 'rgba(255,255,255,0.96)';

      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.62);
      ctx.bezierCurveTo(
        p.size * 0.72, -p.size * 0.55,
        p.size * 0.78, p.size * 0.42,
        0, p.size * 0.62
      );
      ctx.bezierCurveTo(
        -p.size * 0.7, p.size * 0.35,
        -p.size * 0.62, -p.size * 0.48,
        0, -p.size * 0.62
      );

      ctx.fill();
      ctx.restore();

      const distToSun = Math.hypot(
        p.x - moon.x,
        p.y - moon.y
      );

      if (distToSun <= sunRadius * 0.98) {
        petalBurns.push({
          x: p.x,
          y: p.y,
          radius: 2,
          life: 1
        });

        sakuraPetals.splice(i, 1);
        continue;
      }

      if (p.y > H + 30 || p.x < -40 || p.x > W + 40) {
        sakuraPetals.splice(i, 1);
      }
    }

    while (sakuraPetals.length < 24) {
      sakuraPetals.push(makePetal());
    }

    updatePetalBurns();
  }

  function loop() {
    const theme = document.documentElement.getAttribute('data-theme');

    ctx.clearRect(0, 0, W, H);
    updateMoonPosition();

    if (theme === 'light') {
      drawDay();
    } else {
      drawNight();
    }

    requestAnimationFrame(loop);
  }

  function getCraters() {
    const craters = [];

    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2 +
        Math.sin(i * 13.5) * 0.8;

      const dist = 0.1 +
        Math.abs(Math.sin(i * 7.3)) * 0.7;

      craters.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: 0.03 +
          Math.abs(Math.cos(i * 11.1)) * 0.09
      });
    }

    return craters;
  }

  const craters = getCraters();

  class SunRay {
    constructor(sunRadius) {
      this.trail = [];
      this.progress = 0;
      this.duration = 210 + Math.random() * 110;
      this.curveSide = Math.random() < 0.5 ? -1 : 1;
      this.curveOffset =
        (65 + Math.random() * 170) * this.curveSide;

      this.curvePhase = Math.random() * Math.PI * 2;
      this.curveWobble = 10 + Math.random() * 24;
      this.radius = 1.7 + Math.random() * 1.8;
      this.alpha = 0.55 + Math.random() * 0.4;

      const angle = Math.atan2(
        mouse.y - moon.y,
        mouse.x - moon.x
      ) + (Math.random() - 0.5) * 0.55;

      const startRadius =
        sunRadius * (0.94 + Math.random() * 0.1);

      this.startX = moon.x + Math.cos(angle) * startRadius;
      this.startY = moon.y + Math.sin(angle) * startRadius;

      this.x = this.startX;
      this.y = this.startY;

      this.targetX = mouse.x;
      this.targetY = mouse.y;

      this.finished = false;
      this.dead = false;
      this.fade = 1;
    }

    update() {
      if (!this.finished) {
        this.targetX +=
          (mouse.x - this.targetX) * 0.025;

        this.targetY +=
          (mouse.y - this.targetY) * 0.025;

        const dx = this.targetX - this.startX;
        const dy = this.targetY - this.startY;
        const distance = Math.max(1, Math.hypot(dx, dy));

        const normalX = -dy / distance;
        const normalY = dx / distance;

        this.progress = Math.min(
          1,
          this.progress + 1 / this.duration
        );

        const t = this.progress * this.progress *
          (3 - 2 * this.progress);

        const invT = 1 - t;

        const wobble = Math.sin(
          this.progress * Math.PI * 2.4 +
          this.curvePhase
        ) * this.curveWobble *
          Math.sin(Math.PI * this.progress);

        const bend =
          this.curveOffset *
          Math.sin(Math.PI * this.progress) + wobble;

        const controlX =
          (this.startX + this.targetX) / 2 +
          normalX * bend;

        const controlY =
          (this.startY + this.targetY) / 2 +
          normalY * bend;

        this.x =
          invT * invT * this.startX +
          2 * invT * t * controlX +
          t * t * this.targetX;

        this.y =
          invT * invT * this.startY +
          2 * invT * t * controlY +
          t * t * this.targetY;

        this.trail.push({
          x: this.x,
          y: this.y,
          life: 1
        });

        if (this.trail.length > 38) {
          this.trail.shift();
        }

        this.trail.forEach(point => {
          point.life -= 0.026;
        });

        if (this.progress >= 1) {
          this.x = this.targetX;
          this.y = this.targetY;
          this.finished = true;
        }
      } else {
        this.trail.forEach(point => {
          point.life -= 0.035;
        });

        this.fade -= 0.035;

        if (
          this.fade <= 0 ||
          this.trail.every(point => point.life <= 0)
        ) {
          this.dead = true;
        }
      }
    }

    draw() {
      const color = '255, 158, 111';

      this.trail.forEach((point, i) => {
        if (point.life <= 0) return;

        const sizeFactor =
          i / Math.max(1, this.trail.length - 1);

        ctx.beginPath();
        ctx.arc(
          point.x,
          point.y,
          0.5 + sizeFactor * 2.2,
          0,
          Math.PI * 2
        );

        ctx.fillStyle =
          `rgba(${color}, ${point.life *
            this.alpha * this.fade * 0.55})`;

        ctx.fill();
      });

      if (!this.finished) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.shadowColor = 'rgba(255, 160, 110, 0.95)';
        ctx.shadowBlur = 13;
        ctx.fillStyle =
          `rgba(255, 205, 155, ${this.alpha})`;

        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function launchSunBurst(sunRadius) {
    const amount = 2 + Math.floor(Math.random() * 2);

    for (let i = 0; i < amount; i++) {
      sunRays.push(new SunRay(sunRadius));
    }

    sunBurstCooldown = 18 + Math.random() * 108;
  }

  function drawNight() {
    if (hasMouseMoved) {
      const dx = mouse.x - moon.x;
      const dy = mouse.y - moon.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      const maxDist = Math.max(W, H) * 0.8;
      const spreadFactor = Math.min(1, distance / maxDist);

      const spreadAngle =
        (8 + spreadFactor * 27) * (Math.PI / 180);

      const beamLength = distance + 100;

      ctx.save();
      ctx.translate(moon.x, moon.y);
      ctx.rotate(angle);

      const beamGrad =
        ctx.createLinearGradient(0, 0, beamLength, 0);

      beamGrad.addColorStop(
        0,
        'rgba(220, 235, 255, 0.25)'
      );

      beamGrad.addColorStop(
        0.5,
        'rgba(220, 235, 255, 0.1)'
      );

      beamGrad.addColorStop(
        1,
        'rgba(220, 235, 255, 0)'
      );

      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(
        0,
        0,
        beamLength,
        -spreadAngle,
        spreadAngle
      );

      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // ЛУНА
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.shadowColor = 'rgba(200, 220, 255, 0.5)';
    ctx.shadowBlur = 80;

    const moonGrad = ctx.createRadialGradient(
      moon.x - moon.radius * 0.3,
      moon.y - moon.radius * 0.3,
      moon.radius * 0.1,
      moon.x,
      moon.y,
      moon.radius
    );

    moonGrad.addColorStop(0, '#ffffff');
    moonGrad.addColorStop(0.6, '#dbe4f0');
    moonGrad.addColorStop(1, '#8b9ab5');

    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(
      moon.x,
      moon.y,
      moon.radius,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // КРАТЕРЫ
    ctx.globalAlpha = 0.15;
    ctx.translate(moon.x, moon.y);

    craters.forEach(c => {
      const cx = c.x * moon.radius;
      const cy = c.y * moon.radius;
      const cr = c.r * moon.radius;

      ctx.fillStyle = 'rgba(80, 95, 125, 0.6)';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath();
      ctx.arc(
        cx - cr * 0.3,
        cy - cr * 0.3,
        cr * 0.4,
        0,
        Math.PI * 2
      );

      ctx.fill();
    });

    ctx.restore();

    // ЗВЁЗДЫ С ПРИТЯЖЕНИЕМ К КУРСОРУ
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];

      if (!s.burst) {
        s.sway += s.swaySpeed;

        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;
        const dist = Math.hypot(dx, dy);

        if (hasMouseMoved && dist < 155) {
          const force = (1 - dist / 155) * 0.22;

          s.vx += (dx / Math.max(1, dist)) * force;
          s.vy += (dy / Math.max(1, dist)) * force;

          s.attracted = true;
        }

        s.vy += 0.008;
        s.y += s.vy;
        s.x += s.vx + Math.sin(s.sway) * 0.6;
        s.vx *= 0.995;

        if (hasMouseMoved && dist < 9) {
          s.burst = true;

          spawnStarSparks(
            s.x,
            s.y,
            7 + Math.floor(Math.random() * 5)
          );

          stars[i] = makeFallingStar(false);
          continue;
        }

        if (s.y > H + 20) {
          stars[i] = makeFallingStar(false);
          continue;
        }
      }

      ctx.save();
      ctx.translate(s.x, s.y);

      ctx.shadowColor =
        `rgba(255, 220, 100, ${s.alpha})`;

      ctx.shadowBlur = s.attracted ? 22 : 14;
      ctx.strokeStyle =
        `rgba(255, 240, 150, ${s.alpha})`;

      ctx.lineWidth = 1.5;
      ctx.beginPath();

      ctx.moveTo(-s.r * 4, 0);
      ctx.lineTo(s.r * 4, 0);
      ctx.moveTo(0, -s.r * 4);
      ctx.lineTo(0, s.r * 4);

      ctx.stroke();
      ctx.beginPath();

      ctx.arc(0, 0, s.r, 0, Math.PI * 2);

      ctx.fillStyle =
        `rgba(255, 255, 220, ${s.alpha})`;

      ctx.fill();
      ctx.restore();
    }

    updateStarSparks();
  }

  // СОЛНЦЕ
  function drawSun() {
    const sunRadius = moon.radius * 1.12;
    const time = performance.now();
    const rotation = time * 0.00012;

    // ЛУЧИ
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const rayCount = 36;

    for (let i = 0; i < rayCount; i++) {
      const angle =
        (i / rayCount) * Math.PI * 2 + rotation;

      const dx = Math.cos(angle);
      const dy = Math.sin(angle);

      const distances = [];

      if (dx > 0) distances.push((W - moon.x) / dx);
      if (dx < 0) distances.push((0 - moon.x) / dx);
      if (dy > 0) distances.push((H - moon.y) / dy);
      if (dy < 0) distances.push((0 - moon.y) / dy);

      const validDistances = distances.filter(d => d > 0);

      if (!validDistances.length) continue;

      const edgeDistance = Math.min(...validDistances);
      const startDistance = sunRadius * 0.82;
      const endDistance = Math.max(
        startDistance,
        edgeDistance
      );

      const x1 = moon.x + dx * startDistance;
      const y1 = moon.y + dy * startDistance;
      const x2 = moon.x + dx * endDistance;
      const y2 = moon.y + dy * endDistance;

      const rayGradient =
        ctx.createLinearGradient(x1, y1, x2, y2);

      const strength = i % 3 === 0 ? 0.19 : 0.09;

      rayGradient.addColorStop(
        0,
        `rgba(255, 190, 140, ${strength})`
      );

      rayGradient.addColorStop(
        0.35,
        `rgba(255, 190, 150, ${strength * 0.55})`
      );

      rayGradient.addColorStop(
        1,
        'rgba(255, 190, 150, 0)'
      );

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);

      ctx.strokeStyle = rayGradient;
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.4;
      ctx.stroke();
    }

    ctx.restore();

    // САМО СОЛНЦЕ
    ctx.save();
    ctx.globalAlpha = 0.94;
    ctx.shadowColor = 'rgba(255, 170, 125, 0.82)';
    ctx.shadowBlur = 85;

    const sunGrad = ctx.createRadialGradient(
      moon.x - sunRadius * 0.28,
      moon.y - sunRadius * 0.3,
      sunRadius * 0.08,
      moon.x,
      moon.y,
      sunRadius
    );

    sunGrad.addColorStop(0, '#fffdf2');
    sunGrad.addColorStop(0.42, '#ffe6bd');
    sunGrad.addColorStop(0.76, '#ffc18f');
    sunGrad.addColorStop(
      1,
      'rgba(255, 151, 139, 0.82)'
    );

    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(
      moon.x,
      moon.y,
      sunRadius,
      0,
      Math.PI * 2
    );

    ctx.fill();
    ctx.restore();

    // ОРБИТЫ
    ctx.save();
    ctx.translate(moon.x, moon.y);
    ctx.rotate(-rotation * 0.65);
    ctx.globalCompositeOperation = 'screen';

    ctx.beginPath();
    ctx.arc(0, 0, sunRadius * 1.13, 0, Math.PI * 2);

    ctx.strokeStyle = 'rgba(255, 218, 180, 0.32)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(255, 190, 140, 0.8)';
    ctx.shadowBlur = 18;
    ctx.stroke();

    ctx.rotate(rotation * 1.8);
    ctx.setLineDash([18, 30]);

    ctx.beginPath();
    ctx.arc(0, 0, sunRadius * 1.2, 0, Math.PI * 2);

    ctx.strokeStyle = 'rgba(255, 230, 205, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.restore();

    // ИСКРЫ К КУРСОРУ
    const distanceToMouse = Math.hypot(
      mouse.x - moon.x,
      mouse.y - moon.y
    );

    if (
      hasMouseMoved &&
      distanceToMouse > sunRadius + 12
    ) {
      sunBurstCooldown--;

      if (sunBurstCooldown <= 0) {
        launchSunBurst(sunRadius);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      sunRays.forEach(ray => {
        ray.update();
        ray.draw();
      });

      ctx.restore();

      sunRays = sunRays.filter(ray => !ray.dead);
    } else {
      sunRays.forEach(ray => {
        ray.finished = true;
        ray.update();
      });

      sunRays = sunRays.filter(ray => !ray.dead);
    }
  }

  function drawDay() {
    const bg = ctx.createLinearGradient(0, 0, W, H);

    bg.addColorStop(
      0,
      'rgba(255, 218, 194, 0.25)'
    );

    bg.addColorStop(
      0.5,
      'rgba(255, 205, 177, 0.20)'
    );

    bg.addColorStop(
      1,
      'rgba(255, 229, 207, 0.23)'
    );

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawSun();
    drawSakuraPetals();
  }

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.attributeName === 'data-theme') {
        setTimeout(() => {
          ctx.clearRect(0, 0, W, H);
          init();
        }, 50);

        break;
      }
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  resize();
  requestAnimationFrame(loop);
})();
