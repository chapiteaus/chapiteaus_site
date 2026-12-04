
(function () {
  const fxCanvas = document.createElement('canvas');
  fxCanvas.id = 'fx-canvas';
  document.body.appendChild(fxCanvas);

  const ctx = fxCanvas.getContext('2d');

  let W, H;
  let stars = [];
  let sunRays = [];
  let sunBurstCooldown = 0;

  // SAKURA
  let sakuraPetals = [];
  let sakuraSparks = [];

  const PETAL_COUNT = 65;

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

    sakuraPetals = [];
    sakuraSparks = [];

    for (let i = 0; i < PETAL_COUNT; i++) {
      sakuraPetals.push(makePetal(true));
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
  // СОЗДАНИЕ ЛЕПЕСТКОВ
  // =====================================

  function makePetal(randomY = false) {
    return {
      x: Math.random() * W,
      y: randomY
        ? Math.random() * H
        : -30 - Math.random() * 100,

      size: 6 + Math.random() * 9,

      vx: -0.5 + Math.random() * 1,
      vy: 0.45 + Math.random() * 1.2,

      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: -0.025 + Math.random() * 0.05,

      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.025,
      swayAmount: 0.6 + Math.random() * 1.5,

      // Полностью непрозрачные лепестки
      alpha: 1,

      scaleX: 0.7 + Math.random() * 0.5,

      // История движения для белого следа
      trail: [],

      dead: false
    };
  }

  // =====================================
  // СГОРАНИЕ ЛЕПЕСТКОВ
  // =====================================

  function createPetalBurn(x, y, size) {
    const amount = 12 + Math.floor(Math.random() * 12);

    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 2.2;

      sakuraSparks.push({
        x,
        y,

        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,

        size: 1 + Math.random() * 2.5,

        life: 1,
        decay: 0.025 + Math.random() * 0.035,

        color: Math.random() > 0.5
          ? '255, 177, 135'
          : '255, 225, 190'
      });
    }
  }

  // =====================================
  // БЕЛЫЙ СЛЕД ЛЕПЕСТКОВ
  // =====================================

  function drawPetalTrail(p) {
    for (let i = 0; i < p.trail.length; i++) {
      const point = p.trail[i];

      const progress = (i + 1) / p.trail.length;

      const alpha = progress * 0.22;
      const size = p.size * (0.12 + progress * 0.12);

      ctx.save();

      ctx.globalAlpha = alpha;

      ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowBlur = 9;

      ctx.fillStyle = '#ffffff';

      ctx.beginPath();
      ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // =====================================
  // РИСОВАНИЕ ЛЕПЕСТКА
  // =====================================

  function drawPetal(p) {
    ctx.save();

    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    // Лепесток всегда полностью белый
    ctx.globalAlpha = 1;

    // Мягкое белое свечение
    ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
    ctx.shadowBlur = 12;

    const gradient = ctx.createLinearGradient(
      -p.size,
      -p.size,
      p.size,
      p.size
    );

    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.5, '#fffefe');
    gradient.addColorStop(1, '#f8f5f6');

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.moveTo(0, -p.size);

    ctx.bezierCurveTo(
      p.size * 0.9,
      -p.size * 0.8,
      p.size * 1.3,
      p.size * 0.3,
      0,
      p.size
    );

    ctx.bezierCurveTo(
      -p.size * 1.3,
      p.size * 0.3,
      -p.size * 0.9,
      -p.size * 0.8,
      0,
      -p.size
    );

    ctx.fill();

    // Центральная прожилка
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(225, 215, 220, 0.45)';
    ctx.lineWidth = 0.6;

    ctx.beginPath();

    ctx.moveTo(0, -p.size * 0.6);

    ctx.quadraticCurveTo(
      p.size * 0.1,
      0,
      0,
      p.size * 0.7
    );

    ctx.stroke();

    ctx.restore();
  }

  // =====================================
  // ОБНОВЛЕНИЕ САКУРЫ
  // =====================================

  function updateSakura() {
    const sunRadius = moon.radius * 1.12;

    for (let i = 0; i < sakuraPetals.length; i++) {
      const p = sakuraPetals[i];

      // Плавное движение
      p.sway += p.swaySpeed;

      p.x += p.vx + Math.sin(p.sway) * p.swayAmount;
      p.y += p.vy;

      p.rotation += p.rotationSpeed;

      // Запоминаем предыдущие позиции
      p.trail.push({
        x: p.x,
        y: p.y
      });

      // Ограничиваем длину следа
      if (p.trail.length > 12) {
        p.trail.shift();
      }

      // Проверка столкновения с солнцем
      const distance = Math.hypot(
        p.x - moon.x,
        p.y - moon.y
      );

      if (distance < sunRadius + p.size * 0.4) {
        createPetalBurn(p.x, p.y, p.size);

        sakuraPetals[i] = makePetal(false);
        continue;
      }

      // Возвращаем лепесток после выхода за экран
      if (
        p.y > H + 40 ||
        p.x < -50 ||
        p.x > W + 50
      ) {
        sakuraPetals[i] = makePetal(false);
        continue;
      }

      // Сначала след
      drawPetalTrail(p);

      // Затем сам лепесток
      drawPetal(p);
    }

    // =====================================
    // ЧАСТИЦЫ СГОРАНИЯ
    // =====================================

    for (let i = sakuraSparks.length - 1; i >= 0; i--) {
      const spark = sakuraSparks[i];

      spark.x += spark.vx;
      spark.y += spark.vy;

      spark.vx *= 0.97;
      spark.vy *= 0.97;

      spark.life -= spark.decay;

      if (spark.life <= 0) {
        sakuraSparks.splice(i, 1);
        continue;
      }

      ctx.save();

      ctx.globalAlpha = spark.life;

      ctx.shadowColor = `rgba(${spark.color}, 0.9)`;
      ctx.shadowBlur = 12;

      ctx.fillStyle = `rgba(${spark.color}, ${spark.life})`;

      ctx.beginPath();

      ctx.arc(
        spark.x,
        spark.y,
        spark.size * spark.life,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
    }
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

    // ПАДАЮЩИЕ ЗВЁЗДЫ С ПРИТЯЖЕНИЕМ

    const attractionRadius = 260;
    const attractedCount = 9;

    const nearestStars = stars
      .map((s, index) => ({
        index,
        distance: Math.hypot(
          mouse.x - s.x,
          mouse.y - s.y
        )
      }))
      .filter(s => s.distance < attractionRadius)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, attractedCount);

    const attractedIndexes = new Set(
      nearestStars.map(s => s.index)
    );

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];

      const dx = mouse.x - s.x;
      const dy = mouse.y - s.y;

      const distance = Math.max(1, Math.hypot(dx, dy));

      const attracted =
        hasMouseMoved &&
        attractedIndexes.has(i);

      s.sway += s.swaySpeed;

      s.y += s.vy;
      s.x += s.vx + Math.sin(s.sway) * 0.6;

      if (attracted) {
        const power = 1 - distance / attractionRadius;
        const force = power * 0.095;

        s.x += (dx / distance) * force * 18;
        s.y += (dy / distance) * force * 18;

        s.x += Math.sin(s.sway * 2) * power * 1.5;
        s.y -= power * 0.7;
      }

      if (
        s.y > H + 20 ||
        s.x < -30 ||
        s.x > W + 30
      ) {
        stars[i] = makeFallingStar(false);
        continue;
      }

      ctx.save();

      ctx.translate(s.x, s.y);

      const glow = attracted ? 24 : 14;
      const alpha = attracted
        ? Math.min(1, s.alpha + 0.3)
        : s.alpha;

      ctx.shadowColor = attracted
        ? `rgba(255, 205, 135, ${alpha})`
        : `rgba(255, 220, 100, ${alpha})`;

      ctx.shadowBlur = glow;

      ctx.strokeStyle = attracted
        ? `rgba(255, 225, 170, ${alpha})`
        : `rgba(255, 240, 150, ${alpha})`;

      ctx.lineWidth = attracted ? 2 : 1.5;

      ctx.beginPath();

      ctx.moveTo(-s.r * 4, 0);
      ctx.lineTo(s.r * 4, 0);

      ctx.moveTo(0, -s.r * 4);
      ctx.lineTo(0, s.r * 4);

      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, Math.PI * 2);

      ctx.fillStyle = attracted
        ? `rgba(255, 250, 220, ${alpha})`
        : `rgba(255, 255, 220, ${alpha})`;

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
    // Персиковый фон
    const bg = ctx.createLinearGradient(
      0, 0, W, H
    );

    bg.addColorStop(0, '#f8d9d0');
    bg.addColorStop(0.25, '#fbe2d8');
    bg.addColorStop(0.5, '#f6d5ca');
    bg.addColorStop(0.75, '#fce5d9');
    bg.addColorStop(1, '#f7d9d1');

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Мягкое свечение
    const glow = ctx.createRadialGradient(
      moon.x,
      moon.y,
      20,
      moon.x,
      moon.y,
      Math.max(W, H) * 0.8
    );

    glow.addColorStop(0, 'rgba(255, 242, 218, 0.25)');
    glow.addColorStop(0.5, 'rgba(255, 205, 175, 0.12)');
    glow.addColorStop(1, 'rgba(255, 185, 165, 0)');

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Солнце
    drawSun();

    // Лепестки поверх фона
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
