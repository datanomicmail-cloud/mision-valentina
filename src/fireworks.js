// Castillo de fuegos sobre la Ciudad de las Artes y las Ciencias: un canvas, un RAF y un listener de visibilidad.
const IMAGE = { w: 1376, h: 768, water: 500 };
// Contorno aproximado de los estanques en coordenadas de bg_cac_valencia.jpg.
const POND = [
  [30, 492],
  [1330, 505],
  [1330, 560],
  [770, 742],
  [420, 742],
  [60, 560],
];
const COLORS = [
  "#ff4fd8",
  "#ffd36b",
  "#5ff4ff",
  "#4d7bff",
  "#3dff9a",
  "#ff6b5e",
  "#c48bff",
];
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = (min, max) => min + Math.random() * (max - min);

export function startFireworks(canvas) {
  const ctx = canvas.getContext("2d"),
    rockets = [],
    sparks = [],
    glitter = [],
    flashes = [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0,
    last = 0,
    clock = 0,
    launch = 0,
    width = 0,
    height = 0,
    scale = 1,
    waterY = 0,
    pond = [],
    maxSparks = 0,
    stopped = false;

  const resize = () => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // El fondo usa background-size: cover centrado; se proyecta la línea de agua real.
    const cover = Math.max(width / IMAGE.w, height / IMAGE.h),
      ox = (width - IMAGE.w * cover) / 2,
      oy = (height - IMAGE.h * cover) / 2;
    waterY = oy + IMAGE.water * cover;
    pond = POND.map(([x, y]) => [ox + x * cover, oy + y * cover]);
    scale = height / 540;
    maxSparks = reduced ? 160 : width * height < 600000 ? 1100 : 2200;
  };

  function fire(x) {
    const peak = height * between(0.06, 0.3);
    const gravity = height * 0.55;
    rockets.push({
      x,
      y: waterY,
      vx: between(-0.03, 0.03) * width,
      vy: -Math.sqrt(2 * gravity * (waterY - peak)),
      gravity,
      trail: [],
      color: "#fff3c4",
    });
  }

  function addSpark(x, y, vx, vy, color, life, drag, gravity, extra) {
    sparks.push({
      x,
      y,
      vx,
      vy,
      color,
      life,
      maxLife: life,
      drag,
      gravity,
      trail: [],
      ...extra,
    });
  }

  function explode(rocket) {
    const room = maxSparks - sparks.length;
    if (room < 30) return;
    const style = reduced
      ? "chrysanthemum"
      : pick(["chrysanthemum", "chrysanthemum", "willow", "palm", "heart"]);
    const count = Math.min(room, reduced ? 40 : Math.round(between(110, 150))),
      { x, y } = rocket,
      main = pick(COLORS),
      second = pick(COLORS.filter((color) => color !== main)),
      crackle = !reduced && Math.random() < 0.45;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + between(-0.02, 0.02);
      if (style === "willow") {
        const speed = between(95, 165) * scale;
        addSpark(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          i % 6 ? "#ffcc5c" : "#fff0b8",
          between(3.4, 4.6),
          1.55,
          34 * scale,
          { willow: true, length: 11 },
        );
      } else if (style === "palm") {
        const arm = Math.floor((i / count) * 12),
          speed = between(155, 200) * scale;
        addSpark(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 18 * scale,
          arm % 2 ? second : main,
          between(1.9, 2.5),
          1.05,
          44 * scale,
          { length: 9 },
        );
      } else if (style === "heart") {
        const t = angle,
          hx = 16 * Math.sin(t) ** 3,
          hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
        addSpark(
          x,
          y,
          hx * 10.5 * scale,
          hy * 10.5 * scale,
          i % 3 ? "#ff5fbf" : "#ffd0ec",
          between(1.9, 2.3),
          1.15,
          16 * scale,
          { length: 7 },
        );
      } else {
        const speed = between(120, 210) * scale;
        addSpark(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          i % 4 ? main : second,
          between(1.6, 2.5),
          1.1,
          30 * scale,
          { length: 8, crackle },
        );
      }
    }
    flashes.push({
      x,
      y,
      color: style === "willow" ? "#ffcc5c" : main,
      life: 0.5,
      radius: height * (reduced ? 0.18 : 0.5),
    });
  }

  function pop(spark) {
    // Crackle: microestallidos dorados al final de la vida del filamento.
    for (let i = 0; i < 5 && glitter.length < 1600; i++)
      glitter.push({
        x: spark.x,
        y: spark.y,
        vx: between(-40, 40) * scale,
        vy: between(-40, 30) * scale,
        life: between(0.25, 0.6),
        size: between(1, 2.1),
        color: i % 2 ? "#fff6d0" : "#ffcf5a",
      });
  }

  function step(dt) {
    launch -= dt;
    if (launch <= 0) {
      const salvo = reduced ? 1 : 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < salvo; i++) fire(width * between(0.08, 0.92));
      launch = reduced ? 2.2 : between(0.35, 0.65);
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i];
      rocket.trail.push(rocket.x, rocket.y);
      if (rocket.trail.length > 20) rocket.trail.splice(0, 2);
      rocket.x += rocket.vx * dt;
      rocket.y += rocket.vy * dt;
      rocket.vy += rocket.gravity * dt;
      if (!reduced && glitter.length < 1600)
        glitter.push({
          x: rocket.x + between(-1.5, 1.5),
          y: rocket.y + 4,
          vx: between(-12, 12) * scale,
          vy: between(10, 35) * scale,
          life: between(0.2, 0.45),
          size: between(0.8, 1.6),
          color: "#ffd98a",
        });
      if (rocket.vy >= -height * 0.04) {
        explode(rocket);
        rockets.splice(i, 1);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i];
      spark.life -= dt;
      if (spark.life <= 0 || spark.y > height) {
        if (spark.crackle && Math.random() < 0.55) pop(spark);
        sparks.splice(i, 1);
        continue;
      }
      spark.trail.push(spark.x, spark.y);
      if (spark.trail.length > spark.length * 2) spark.trail.splice(0, 2);
      const drag = Math.exp(-spark.drag * dt);
      spark.vx *= drag;
      spark.vy = spark.vy * drag + spark.gravity * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      // Sauce brocado: deja caer purpurina dorada mientras se derrama.
      if (spark.willow && Math.random() < 0.06 && glitter.length < 1600)
        glitter.push({
          x: spark.x,
          y: spark.y,
          vx: spark.vx * 0.2,
          vy: 12 * scale,
          life: between(0.5, 1.1),
          size: between(0.8, 1.7),
          color: "#ffd77a",
        });
    }
    for (let i = glitter.length - 1; i >= 0; i--) {
      const dot = glitter[i];
      dot.life -= dt;
      if (dot.life <= 0) {
        glitter.splice(i, 1);
        continue;
      }
      dot.x += dot.vx * dt;
      dot.y += dot.vy * dt;
      dot.vy += 60 * scale * dt;
    }
    for (let i = flashes.length - 1; i >= 0; i--)
      if ((flashes[i].life -= dt) <= 0) flashes.splice(i, 1);
  }

  function filament(points, head, color, alpha, lineWidth) {
    const n = points.length;
    if (n < 2) return;
    const gradient = ctx.createLinearGradient(
      points[0],
      points[1],
      head.x,
      head.y,
    );
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(0.55, color);
    gradient.addColorStop(1, "#ffffff");
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = gradient;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < n; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.lineTo(head.x, head.y);
    ctx.stroke();
  }

  function batches(items, alphaOf) {
    // Agrupa por color y cuatro niveles de opacidad; descarta lo invisible o sin estela.
    const groups = new Map();
    for (const item of items) {
      const level = Math.ceil(alphaOf(item) * 4);
      if (!level || (item.trail && item.trail.length < 2)) continue;
      const key = `${item.color}|${level}`;
      if (!groups.has(key))
        groups.set(key, [{ color: item.color, alpha: level / 4 }, []]);
      groups.get(key)[1].push(item);
    }
    return [...groups.values()];
  }

  function reflect(y) {
    return waterY + (waterY - y) * 0.42;
  }

  function drawReflections() {
    ctx.save();
    ctx.beginPath();
    pond.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    for (const flash of flashes) {
      const a = flash.life / 0.5,
        y = reflect(flash.y),
        glow = ctx.createRadialGradient(
          flash.x,
          y,
          0,
          flash.x,
          y,
          flash.radius * 0.7,
        );
      glow.addColorStop(0, flash.color);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = a * 0.45;
      ctx.fillStyle = glow;
      ctx.fillRect(
        flash.x - flash.radius,
        y - flash.radius * 0.35,
        flash.radius * 2,
        flash.radius * 0.7,
      );
    }
    ctx.lineWidth = 2.2;
    for (const [style, group] of batches(
      sparks,
      (spark) => Math.min(1, spark.life / spark.maxLife + 0.15) * 0.5,
    )) {
      ctx.globalAlpha = style.alpha;
      ctx.strokeStyle = style.color;
      ctx.beginPath();
      for (const spark of group) {
        const ripple = Math.sin(spark.y * 0.09 + clock * 4) * 4;
        ctx.moveTo(spark.trail[0] + ripple, reflect(spark.trail[1]));
        ctx.lineTo(spark.x - ripple, reflect(spark.y) + 3);
      }
      ctx.stroke();
    }
    for (const rocket of rockets) {
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = rocket.color;
      ctx.beginPath();
      ctx.moveTo(rocket.x, reflect(rocket.y));
      ctx.lineTo(
        rocket.x + Math.sin(clock * 9) * 3,
        reflect(rocket.y) - 12 * scale,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    for (const flash of flashes) {
      const a = flash.life / 0.5,
        glow = ctx.createRadialGradient(
          flash.x,
          flash.y,
          0,
          flash.x,
          flash.y,
          flash.radius,
        );
      glow.addColorStop(0, flash.color);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = a * (reduced ? 0.12 : 0.34);
      ctx.fillStyle = glow;
      ctx.fillRect(
        flash.x - flash.radius,
        flash.y - flash.radius,
        flash.radius * 2,
        flash.radius * 2,
      );
    }
    ctx.lineCap = "round";
    for (const rocket of rockets)
      filament(rocket.trail, rocket, rocket.color, 0.95, 2.4);
    // Filamentos agrupados por color y opacidad: pocas llamadas de dibujo aunque haya miles de chispas.
    const groups = batches(sparks, (spark) => {
      const fade = spark.life / spark.maxLife;
      return (
        Math.min(1, fade * 1.6) *
        (fade < 0.25 ? 0.55 + Math.random() * 0.45 : 1)
      );
    });
    for (const [style, group] of groups) {
      ctx.strokeStyle = style.color;
      // Cola antigua fina y tenue, tramo reciente intenso y halo corto: estela sedosa.
      for (const [from, to, width, alpha] of [
        [0, 0.5, 1.3, 0.45],
        [0.5, 1, 2.5, 1],
      ]) {
        ctx.globalAlpha = style.alpha * alpha;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (const spark of group) {
          const points = spark.trail.length / 2,
            start = Math.floor(points * from) * 2,
            end = Math.floor(points * to) * 2;
          ctx.moveTo(spark.trail[start], spark.trail[start + 1]);
          for (let i = start + 2; i < end; i += 2)
            ctx.lineTo(spark.trail[i], spark.trail[i + 1]);
          if (to === 1) ctx.lineTo(spark.x, spark.y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = style.alpha * 0.22;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      for (const spark of group) {
        ctx.moveTo(spark.x - spark.vx * 0.02, spark.y - spark.vy * 0.02);
        ctx.lineTo(spark.x, spark.y);
      }
      ctx.stroke();
    }
    // Núcleo blanco incandescente en la cabeza de cada filamento.
    ctx.strokeStyle = "#fff8e8";
    ctx.lineWidth = 1.5;
    for (const [style, group] of groups) {
      ctx.globalAlpha = style.alpha;
      ctx.beginPath();
      for (const spark of group) {
        const n = spark.trail.length;
        ctx.moveTo(spark.trail[n - 2], spark.trail[n - 1]);
        ctx.lineTo(spark.x, spark.y);
      }
      ctx.stroke();
    }
    for (const [style, group] of batches(glitter, (dot) =>
      Math.random() < 0.35 ? 0 : Math.min(1, dot.life * 2.5),
    )) {
      ctx.globalAlpha = style.alpha;
      ctx.fillStyle = style.color;
      ctx.beginPath();
      for (const dot of group) ctx.rect(dot.x, dot.y, dot.size, dot.size);
      ctx.fill();
    }
    drawReflections();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function frame(now) {
    raf = 0;
    if (stopped || document.hidden) return;
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 0;
    last = now;
    clock += dt;
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function clear() {
    rockets.length = sparks.length = glitter.length = flashes.length = 0;
    ctx.clearRect(0, 0, width, height);
  }
  function opening() {
    // Salva inicial: cinco carcasas gigantes repartidas por el cielo de la CAC.
    const shells = reduced ? 1 : 5;
    for (let i = 0; i < shells; i++)
      fire(width * ((i + 0.5) / shells + between(-0.04, 0.04)));
    launch = reduced ? 2.2 : 0.6;
  }
  const visibility = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (document.hidden) clear();
    else if (!stopped) {
      opening();
      raf = requestAnimationFrame(frame);
    }
  };
  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", visibility);
  if (!document.hidden) {
    opening();
    raf = requestAnimationFrame(frame);
  }
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("resize", resize);
    clear();
  };
}
