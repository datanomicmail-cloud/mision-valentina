export function burst(world, x, y, color, count = 10) {
  for (let i = 0; i < count; i++)
    world.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 140,
      vy: -30 - Math.random() * 100,
      life: 0.25 + Math.random() * 0.4,
      max: 0.65,
      color,
      size: 1 + Math.random() * 2,
    });
}
export function impact(world, x, y, color = "#ffe094", powerful = false) {
  burst(world, x, y, color, powerful ? 24 : 10);
  world.rings.push({ x, y, color, life: 0.35, max: 0.35 });
  if (powerful) world.hitstop = 0.025;
}
