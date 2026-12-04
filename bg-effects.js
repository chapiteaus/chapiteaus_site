
(() => {
  const oldCanvas = document.getElementById("fx-canvas");
  if (oldCanvas) oldCanvas.remove();

  const canvas = document.createElement("canvas");
  canvas.id = "fx-canvas";
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "0"
  });

  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const mouse = { x: -1000, y: -1000 };
  const stars = [];
  const petals = [];
  const burns = [];

  const STAR_COUNT = 110;
  const PETAL_COUNT = 65;
  const TRAIL_LENGTH = 4;

  let isDay = document.documentElement.dataset.theme === "light";
  let sun = { x: 0, y: 0, radius: 55 };
  let moon = { x: 0, y: 0 };

  const random = (min, max) =>
    Math.random() * (max - min) + min;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    updateSunPosition();
    updateMoonPosition();
  }

  function updateSunPosition() {
    sun.x = width * 0.82;
    sun.y = height * 0.2;
    sun.radius = Math.max(38, Math.min(width, height) * 0.065);
  }

  function updateMoonPosition() {
    moon.x = width * 0.82;
    moon.y = height * 0.2;
  }

  window.addEventListener("resize", resize);

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener("mouseleave", () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  // ЗВЁЗДЫ
  function createStar() {
    return {
      x: random(0, width),
      y: random(0, height),
      size: random(0.5, 2),
      speed: random(0.15, 0.65),
      alpha: random(0.3, 0.9),
      phase: random(0, Math.PI * 2)
    };
  }

  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push(createStar());
  }

  function updateStars(time) {
    const nearest = [];

    for (const star of stars) {
      const dx = mouse.x - star.x;
      const dy = mouse.y - star.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 260) {
        nearest.push({ star, distance });
      }
    }

    nearest.sort((a, b) => a.distance - b.distance);

    const attracted = new Set(
      nearest.slice(0, 9).map(item => item.star)
    );

    for (const star of stars) {
      star.y -= star.speed;

      if (star.y < -5) {
        star.y = height + 5;
        star.x = random(0, width);
      }

      if (attracted.has(star)) {
        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;

        const force = (1 - distance / 260) * 0.055;

        star.x += (dx / distance) * force * distance;
        star.y += (dy / distance) * force * distance;
      }

      const twinkle =
        0.55 + Math.sin(time * 0.002 + star.phase) * 0.35;

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${star.alpha * twinkle})`;
      ctx.fill();
    }
  }

  // ЛУНА
  function drawMoon(time) {
    const glow = ctx.createRadialGradient(
      moon.x, moon.y, 5,
      moon.x, moon.y, 100
    );

    glow.addColorStop(0, "rgba(220,225,255,0.2)");
    glow.addColorStop(1, "rgba(220,225,255,0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(moon.x, moon.y, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.shadowColor = "rgba(220,230,255,0.65)";
    ctx.shadowBlur = 25;

    ctx.fillStyle = "#f1f1ff";
    ctx.beginPath();
    ctx.arc(moon.x, moon.y, 39, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(moon.x + 17, moon.y - 13, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.globalCompositeOperation = "source-over";

    // Лёгкие искры возле луны
    for (let i = 0; i < 4; i++) {
      const angle = time * 0.0003 + i * Math.PI / 2;
      const x = moon.x + Math.cos(angle) * 55;
      const y = moon.y + Math.sin(angle) * 55;

      ctx.fillStyle = "rgba(220,230,255,0.7)";
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // СОЛНЦЕ
  function drawSun(time) {
    const pulse = Math.sin(time * 0.001) * 3;
    const radius = sun.radius + pulse;

    const glow = ctx.createRadialGradient(
      sun.x, sun.y, radius * 0.5,
      sun.x, sun.y, radius * 2.8
    );

    glow.addColorStop(0, "rgba(255,190,120,0.4)");
    glow.addColorStop(0.45, "rgba(255,190,140,0.16)");
    glow.addColorStop(1, "rgba(255,190,140,0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, radius * 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.shadowColor = "rgba(255,170,100,0.55)";
    ctx.shadowBlur = 30;

    const gradient = ctx.createRadialGradient(
      sun.x - radius * 0.3,
      sun.y - radius * 0.3,
      2,
      sun.x,
      sun.y,
      radius
    );

    gradient.addColorStop(0, "#fff8dc");
    gradient.addColorStop(0.55, "#ffe0a8");
    gradient.addColorStop(1, "#ffb77d");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ПЕРСИКОВЫЙ ДНЕВНОЙ ФОН
  function drawDay() {
    const gradient = ctx.createLinearGradient(
      0, 0, width, height
    );

    gradient.addColorStop(0, "#ffe6d5");
    gradient.addColorStop(0.45, "#fbd7c7");
    gradient.addColorStop(1, "#f7c9b8");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const light = ctx.createRadialGradient(
      sun.x, sun.y, 0,
      sun.x, sun.y, Math.max(width, height) * 0.8
    );

    light.addColorStop(0, "rgba(255,235,190,0.3)");
    light.addColorStop(1, "rgba(255,235,190,0)");

    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);
  }

  // СОЗДАНИЕ ЛЕПЕСТКА
  function makePetal() {
    const fromLeft = Math.random() > 0.5;

    return {
      x: fromLeft ? random(-100, -10) : random(0, width),
      y: random(0, height),

      // Маленький размер, примерно как курсор
      size: random(2, 4.5),

      // Быстрое движение по ветру
      vx: random(1.5, 4),
      vy: random(0.7, 2.5),

      rotation: random(0, Math.PI * 2),
      rotationSpeed: random(-0.09, 0.09),

      phase: random(0, Math.PI * 2),
      sway: random(0.4, 1.8),

      trail: [],
      opacity: 1
    };
  }

  for (let i = 0; i < PETAL_COUNT; i++) {
    const petal = makePetal();
    petal.x = random(0, width);
    petal.y = random(0, height);
    petals.push(petal);
  }

  // КОРОТКИЙ БЕЛЫЙ СЛЕД
  function drawPetalTrail(p) {
    for (let i = 0; i < p.trail.length; i++) {
      const point = p.trail[i];
      const progress = (i + 1) / p.trail.length;
      const alpha = progress * 0.2;

      ctx.beginPath();
      ctx.arc(
        point.x,
        point.y,
        p.size * progress * 0.55,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fill();
    }
  }

  // РИСОВАНИЕ ЛЕПЕСТКА
  function drawPetal(p) {
    ctx.save();

    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    ctx.globalAlpha = 1;

    const gradient = ctx.createLinearGradient(
      -p.size,
      -p.size,
      p.size,
      p.size
    );

    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.5, "#fffdfd");
    gradient.addColorStop(1, "#f4f4f4");

    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      p.size * 0.75,
      p.size * 1.35,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }

  // ЧАСТИЦЫ СГОРАНИЯ
  function createPetalBurn(x, y) {
    for (let i = 0; i < 7; i++) {
      burns.push({
        x,
        y,
        vx: random(-1.5, 1.5),
        vy: random(-2.5, 0.5),
        size: random(1, 3),
        life: 1,
        decay: random(0.025, 0.05)
      });
    }
  }

  function updateBurns() {
    for (let i = burns.length - 1; i >= 0; i--) {
      const b = burns[i];

      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.025;
      b.life -= b.decay;

      if (b.life <= 0) {
        burns.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = b.life;
      ctx.fillStyle = "#ffcf9d";

      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size * b.life, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
    }
  }

  // ДВИЖЕНИЕ ЛЕПЕСТКОВ
  function updateSakura(time) {
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];

      // Порывы ветра и покачивание
      p.vx += Math.sin(time * 0.003 + p.phase) * 0.12;
      p.vy += Math.cos(time * 0.002 + p.phase) * 0.06;

      p.x += p.vx;
      p.y += p.vy + Math.sin(time * 0.004 + p.phase) * p.sway;

      p.rotation += p.rotationSpeed;

      // Сопротивление воздуха
      p.vx *= 0.995;
      p.vy *= 0.995;

      // Сохраняем короткий след
      p.trail.push({ x: p.x, y: p.y });

      if (p.trail.length > TRAIL_LENGTH) {
        p.trail.shift();
      }

      // Проверяем столкновение с солнцем
      const dx = p.x - sun.x;
      const dy = p.y - sun.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < sun.radius + p.size * 0.4) {
        createPetalBurn(p.x, p.y);
        Object.assign(p, makePetal());
        continue;
      }

      // Выход за границы экрана
      if (
        p.x > width + 30 ||
        p.x < -100 ||
        p.y > height + 50 ||
        p.y < -100
      ) {
        Object.assign(p, makePetal());
        p.x = -20;
        p.y = random(0, height);
      }

      drawPetalTrail(p);
      drawPetal(p);
    }

    updateBurns();
  }

  // ОСНОВНОЙ ЦИКЛ
  function animate(time) {
    ctx.clearRect(0, 0, width, height);

    if (isDay) {
      drawDay();
      drawSun(time);
      updateSakura(time);
    } else {
      ctx.fillStyle = "#080b19";
      ctx.fillRect(0, 0, width, height);

      updateStars(time);
      drawMoon(time);
    }

    requestAnimationFrame(animate);
  }

  // СЛЕЖЕНИЕ ЗА ТЕМОЙ
  const observer = new MutationObserver(() => {
    isDay = document.documentElement.dataset.theme === "light";
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });

  resize();
  requestAnimationFrame(animate);
})();
