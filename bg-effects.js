(function () {
  const fxCanvas = document.createElement('canvas');
  fxCanvas.id = 'fx-canvas';
  document.body.appendChild(fxCanvas);

  const ctx = fxCanvas.getContext('2d');

  let W, H;
  let stars = [];
  let sunRays = [];
  let sunBurstCooldown = 0;

  // ДОБАВЛЕНО: лепестки и частицы сгорания
  let petals = [];
  let petalBurns = [];
  let wind = 0;
  let targetWind = 0;
  let windTimer = 0;

  const PETAL_COUNT = 85;

  const moon = { x: 0, y: 0, radius: 200 };

  let mouse = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2
  };

  let hasMouseMoved = false;

  const brandEl = document.querySelector('.brand');

  // =====================================
  // ПОЗИЦИЯ СОЛНЦА И ЛУНЫ
  // =====================================

  function updateMoonPosition() {
    if (!brandEl) return;

    const rect = brandEl.getBoundingClientRect();

    moon.x = rect.left + rect.width / 2;
    moon.y = rect.top + rect.height / 2;
    moon.radius = rect.height * 1.8;

    if (moon.radius < 150) moon.radius = 150;
    if (moon.radius > 450) moon.radius = 450;
  }

  // =====================================
  // ИЗМЕНЕНИЕ РАЗМЕРА
  // =====================================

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

  // =====================================
  // ИНИЦИАЛИЗАЦИЯ
  // =====================================

  function init() {
    stars = [];

    for (let i = 0; i < 40; i++) {
      stars.push(makeFallingStar(true));
    }

    sunRays = [];
    sunBurstCooldown = 12;

    // ДОБАВЛЕНО: инициализация лепестков
    petals = [];
    petalBurns = [];
    wind = 0;
    targetWind = 0;
    windTimer = 0;

    for (let i = 0; i < PETAL_COUNT; i++) {
      petals.push(makePetal(true));
    }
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
      alpha: 0.6 + Math.random() * 0.4
    };
  }

  // =====================================
  // ЛЕПЕСТКИ САКУРЫ — НОВЫЙ ЭФФЕКТ
  // ТОЛЬКО СВЕТЛАЯ ТЕМА
  // =====================================

  function makePetal(initial = false) {
    const side = Math.floor(Math.random() * 4);

    let x;
    let y;

    if (initial) {
      x = Math.random() * W;
      y = Math.random() * H;
    } else {
      // Новые лепестки появляются за краями экрана
      if (side === 0) {
        x = -20;
        y = Math.random() * H;
      } else if (side === 1) {
        x = W + 20;
        y = Math.random() * H;
      } else if (side === 2) {
        x = Math.random() * W;
        y = -20;
      } else {
        x = Math.random() * W;
        y = H + 20;
      }
    }

    return {
      x,
      y,
      vx: 1 + Math.random() * 3,
      vy: random(-2, 2),
      size: random(3.5, 4.5),
      angle: Math.random() * Math.PI * 2,
      rotation: random(-0.12, 0.12),
      phase: Math.random() * Math.PI * 2,
      curve: random(0.5, 2),
      gust: random(0.7, 1.5),
      trail: []
    };
  }

  function createPetalBurn(x, y) {
    const count = 9;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = random(0.5, 2.4);

      petalBurns.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: random(0.8, 2),
        life: 1,
        decay: random(0.025, 0.055)
      });
    }
  }

  function updatePetalBurns() {
    for (let i = petalBurns.length - 1; i >= 0; i--) {
      const p = petalBurns[i];

      p.x += p.vx;
      p.y += p.vy;

      p.vx *= 0.97;
      p.vy *= 0.97;

      p.life -= p.decay;

      if (p.life <= 0) {
        petalBurns.splice(i, 1);
        continue;
      }

      ctx.save();

      ctx.globalAlpha = p.life;

      ctx.fillStyle = '#ffd6a0';
      ctx.shadowColor = '#ffb36b';
      ctx.shadowBlur = 8;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function updateSakura() {
    // Порывы ветра постоянно меняются
    windTimer--;

    if (windTimer <= 0) {
      targetWind = random(-1.8, 4.5);
      windTimer = random(35, 110);
    }

    wind += (targetWind - wind) * 0.025;

    const sunRadius = moon.radius * 1.12;

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];

      p.phase += 0.045 * p.gust;

      // Хаотичное движение с изгибами
      const curveX = Math.sin(p.phase) * p.curve;
      const curveY = Math.cos(p.phase * 1.3) * p.curve;

      p.vx += wind * 0.035 + curveX * 0.025;
      p.vy += curveY * 0.035;

      p.vx *= 0.985;
      p.vy *= 0.985;

      // Ограничение скорости
      p.vx = Math.max(-2.5, Math.min(7, p.vx));
      p.vy = Math.max(-4, Math.min(4, p.vy));

      p.x += p.vx;
      p.y += p.vy;

      p.angle += p.rotation + p.vx * 0.012;

      // Белый след
      p.trail.push({
        x: p.x,
        y: p.y,
        life: 1
      });

      if (p.trail.length > 6) {
        p.trail.shift();
      }

      p.trail.forEach(point => {
        point.life -= 0.16;
      });

      // Столкновение с солнцем
      const dx = p.x - moon.x;
      const dy = p.y - moon.y;
      const distance = Math.hypot(dx, dy);

      if (distance <= sunRadius + p.size) {
        createPetalBurn(p.x, p.y);
        petals[i] = makePetal(false);
        continue;
      }

      // Если лепесток улетел за экран
      if (
        p.x < -50 ||
        p.x > W + 50 ||
        p.y < -50 ||
        p.y > H + 50
      ) {
        petals[i] = makePetal(false);
        continue;
      }

      // Рисуем белый след
      ctx.save();

      p.trail.forEach(point => {
        if (point.life <= 0) return;

        ctx.globalAlpha = point.life * 0.35;
        ctx.fillStyle = '#ffffff';

        ctx.beginPath();
        ctx.arc(
          point.x,
          point.y,
          p.size * 0.45,
          0,
          Math.PI * 2
        );

        ctx.fill();
      });

      ctx.restore();

      // Рисуем сам лепесток
      ctx.save();

      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';

      ctx.beginPath();
      ctx.ellipse(
        0,
        0,
        p.size,
        p.size * 0.58,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
    }

    updatePetalBurns();
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  // =====================================
  // ГЛАВНЫЙ ЦИКЛ
  // =====================================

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

  // =====================================
  // КРАТЕРЫ ЛУНЫ
  // =====================================

  function getCraters() {
    const craters = [];

    for (let i = 0; i < 28; i++) {
      const angle =
        (i / 28) * Math.PI * 2 +
        Math.sin(i * 13.5) * 0.8;

      const dist = 0.1 + Math.abs(Math.sin(i * 7.3)) * 0.7;

      craters.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: 0.03 + Math.abs(Math.cos(i * 11.1)) * 0.09
      });
    }

    return craters;
  }

  const craters = getCraters();

  // =====================================
  // СОЛНЕЧНЫЕ ИСКРЫ
  // =====================================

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

      const angle =
        Math.atan2(mouse.y - moon.y, mouse.x - moon.x) +
        (Math.random() - 0.5) * 0.55;

      const startRadius = sunRadius * (0.94 + Math.random() * 0.1);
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
        this.targetX += (mouse.x - this.targetX) * 0.025;
        this.targetY += (mouse.y - this.targetY) * 0.025;

        const dx = this.targetX - this.startX;
        const dy = this.targetY - this.startY;

        const distance = Math.max(1, Math.hypot(dx, dy));

        const normalX = -dy / distance;
        const normalY = dx / distance;

        this.progress = Math.min(
          1,
          this.progress + 1 / this.duration
        );

        const t =
          this.progress * this.progress *
          (3 - 2 * this.progress);

        const invT = 1 - t;

        const wobble =
          Math.sin(
            this.progress * Math.PI * 2.4 +
            this.curvePhase
          ) *
          this.curveWobble *
          Math.sin(Math.PI * this.progress);

        const bend =
          this.curveOffset *
          Math.sin(Math.PI * this.progress) +
          wobble;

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
          `rgba(${color}, ${point.life * this.alpha * this.fade * 0.55})`;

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

  // =====================================
  // СОЗДАНИЕ ГРУПП ИСКР
  // =====================================

  function launchSunBurst(sunRadius) {
    const amount = 2 + Math.floor(Math.random() * 2);

    for (let i = 0; i < amount; i++) {
      sunRays.push(new SunRay(sunRadius));
    }

    sunBurstCooldown = 18 + Math.random() * 108;
  }

  // =====================================
  // НОЧНАЯ ТЕМА
  // =====================================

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

      const beamGrad = ctx.createLinearGradient(
        0, 0, beamLength, 0
      );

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

    // ПАДАЮЩИЕ ЗВЁЗДЫ
    // ДОБАВЛЕНО: притяжение ближайших звёзд к курсору

    const nearestStars = [];

    if (hasMouseMoved) {
      for (const s of stars) {
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;
        const distance = Math.hypot(dx, dy);

        if (distance < 280) {
          nearestStars.push({ star: s, distance });
        }
      }
    }

    nearestStars.sort((a, b) => a.distance - b.distance);

    const attractedStars = new Set(
      nearestStars.slice(0, 9).map(item => item.star)
    );

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];

      s.sway += s.swaySpeed;
      s.y += s.vy;
      s.x += s.vx + Math.sin(s.sway) * 0.6;

      // Притягиваются только ближайшие 9 звёзд
      if (attractedStars.has(s)) {
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;
        const distance = Math.hypot(dx, dy) || 1;

        const force = (1 - distance / 280) * 0.14;

        s.x += (dx / distance) * force;
        s.y += (dy / distance) * force;
      }

      if (s.y > H + 20) {
        stars[i] = makeFallingStar(false);
        continue;
      }

      ctx.save();

      ctx.translate(s.x, s.y);

      ctx.shadowColor =
        `rgba(255, 220, 100, ${s.alpha})`;

      ctx.shadowBlur = 14;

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
  }

  // =====================================
  // СОЛНЦЕ С ВРАЩАЮЩИМИСЯ ЛУЧАМИ
  // =====================================

  function drawSun() {
    const sunRadius = moon.radius * 1.12;

    const time = performance.now();
    const rotation = time * 0.00012;

    // ДЛИННЫЕ ЛУЧИ ДО КРАЁВ ЭКРАНА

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

      const validDistances =
        distances.filter(d => d > 0);

      if (!validDistances.length) continue;

      const edgeDistance = Math.min(...validDistances);

      const startDistance = sunRadius * 0.82;
      const endDistance =
        Math.max(startDistance, edgeDistance);

      const x1 = moon.x + dx * startDistance;
      const y1 = moon.y + dy * startDistance;

      const x2 = moon.x + dx * endDistance;
      const y2 = moon.y + dy * endDistance;

      const rayGradient = ctx.createLinearGradient(
        x1, y1, x2, y2
      );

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
    sunGrad.addColorStop(1, 'rgba(255, 151, 139, 0.82)');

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

    // ВРАЩАЮЩИЕСЯ ОРБИТЫ

    ctx.save();

    ctx.translate(moon.x, moon.y);
    ctx.rotate(-rotation * 0.65);

    ctx.globalCompositeOperation = 'screen';

    ctx.beginPath();
    ctx.arc(
      0,
      0,
      sunRadius * 1.13,
      0,
      Math.PI * 2
    );

    ctx.strokeStyle = 'rgba(255, 218, 180, 0.32)';
    ctx.lineWidth = 2;

    ctx.shadowColor = 'rgba(255, 190, 140, 0.8)';
    ctx.shadowBlur = 18;

    ctx.stroke();

    ctx.rotate(rotation * 1.8);

    ctx.setLineDash([18, 30]);

    ctx.beginPath();
    ctx.arc(
      0,
      0,
      sunRadius * 1.2,
      0,
      Math.PI * 2
    );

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

  // =====================================
  // СВЕТЛАЯ ТЕМА
  // =====================================

  function drawDay() {
    const bg = ctx.createLinearGradient(0, 0, W, H);

    bg.addColorStop(0, 'rgba(255, 226, 235, 0.22)');
    bg.addColorStop(0.5, 'rgba(255, 210, 224, 0.16)');
    bg.addColorStop(1, 'rgba(255, 235, 222, 0.20)');

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Солнце и его эффекты
    drawSun();

    // ДОБАВЛЕНО: лепестки только в светлой теме
    updateSakura();
  }

  // =====================================
  // ПЕРЕКЛЮЧЕНИЕ ТЕМЫ
  // =====================================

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

  // =====================================
  // ЗАПУСК
  // =====================================

  resize();
  requestAnimationFrame(loop);

})();
