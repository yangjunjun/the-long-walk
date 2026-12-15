import { ctx, CYCLE, VELOCITY, STANCE, TAU, smooth } from "../engine/world";
type Foot = ReturnType<typeof footPose>;
function footPose(t: number, offset: number) {
  const p = (((t / CYCLE + offset) % 1) + 1) % 1;
  const reach = (VELOCITY * CYCLE * STANCE) / 2;
  let x,
    lift = 0,
    angle;
  if (p < STANCE) {
    const u = p / STANCE;
    x = reach - 2 * reach * u;
    angle = -0.075 * (1 - smooth(u / 0.2)) + 0.11 * smooth((u - 0.74) / 0.26);
  } else {
    const u = (p - STANCE) / (1 - STANCE),
      v = -VELOCITY * CYCLE * (1 - STANCE);
    // Hermite swing: matches the ground velocity at lift-off and landing.
    x =
      -reach * (2 * u * u * u - 3 * u * u + 1) +
      v * (u * u * u - 2 * u * u + u) +
      reach * (-2 * u * u * u + 3 * u * u) +
      v * (u * u * u - u * u);
    lift = 0.75 * Math.pow(Math.sin(Math.PI * u), 1.65);
    angle = 0.11 * (1 - smooth(u / 0.65)) - 0.075 * smooth((u - 0.6) / 0.4);
  }
  // Keep the bottom of the shoe on the floor at every stance angle.
  const shoe = [
    [-2.1, -1.5],
    [0.9, -1.8],
    [3.6, -0.1],
    [3.8, 0.8],
    [-2.1, 0.8],
  ];
  const c = Math.cos(angle),
    q = Math.sin(angle);
  const lowest = Math.max(...shoe.map(([a, b]) => a * q + b * c));
  return { x, y: -lift - lowest, angle, p, shoe };
}
// Only the tips of the shoes are drawn. The floor-length robe occludes the legs.
function drawShoe(f: Foot, near: boolean) {
  ctx.save();
  ctx.translate(f.x + 1.4, f.y);
  ctx.rotate(f.angle);
  ctx.beginPath();
  f.shoe.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = near ? "#e8d4b0" : "#a28b70";
  ctx.fill();
  ctx.restore();
}
// A deliberately minimal, painted silhouette. At the intended distance,
// gesture, flowing cloth and contrast matter more than facial detail.
function drawCloth(t: number, bob: number, hipX: number, front: Foot) {
  const phase = (t / CYCLE) * TAU;
  const gust =
    0.55 +
    0.27 * Math.sin((TAU * t) / 4.8) +
    0.18 * Math.sin((TAU * t) / 2.65 + 0.8);
  // The trailing hem slides along the floor; wind travels through the fabric above it.
  const tailX = -87 + 1.5 * Math.sin((TAU * t) / 4.8 - 0.6);
  const ground = -bob - 0.35;
  const tip = ground - 5 - 6 * gust,
    mid = ground - 9 - 4 * Math.sin((TAU * t) / 3.7 - 1.1);
  const hem = 1.1 + 0.3 * Math.cos(2 * phase);
  const fx = 8 + front.x * 0.25;
  ctx.save();
  ctx.translate(hipX, bob);
  // Back hair: a single ink-dark shape, lightly caught by the wind.
  ctx.fillStyle = "#322a23";
  ctx.beginPath();
  ctx.moveTo(-4, -76);
  ctx.bezierCurveTo(-11, -76, -8, -63, -17, -54);
  ctx.bezierCurveTo(-23, -47, -27, -47 - 4 * gust, -32, -43 - 5 * gust);
  ctx.bezierCurveTo(-19, -43, -9, -46, 0, -62);
  ctx.lineTo(3, -73);
  ctx.closePath();
  ctx.fill();
  // Main floor-length dress and continuously deforming train.
  ctx.fillStyle = "#eee5d2";
  ctx.beginPath();
  ctx.moveTo(-2, -67);
  ctx.bezierCurveTo(5, -66, 7, -56, 5, -46);
  ctx.bezierCurveTo(5, -29, fx - 1, -9, fx, -hem - bob);
  ctx.bezierCurveTo(-4, -hem - bob, -19, ground, -35, ground);
  ctx.bezierCurveTo(-52, ground, -69, ground, tailX, ground);
  ctx.quadraticCurveTo(tailX - 2, ground, tailX + 1, tip);
  ctx.bezierCurveTo(-71, tip - 3, -55, mid - 4, -37, -24);
  ctx.bezierCurveTo(-21, -35, -11, -46, -8, -57);
  ctx.quadraticCurveTo(-7, -65, -2, -67);
  ctx.closePath();
  ctx.fill();
  // Two broad flat folds instead of detailed fabric texture.
  ctx.fillStyle = "#bdb29d";
  ctx.beginPath();
  ctx.moveTo(-3, -47);
  ctx.bezierCurveTo(-8, -31, -27, -14, -55, mid + 2);
  ctx.quadraticCurveTo(-72, tip + 3, tailX + 2, ground - 0.65);
  ctx.bezierCurveTo(-57, ground, -24, ground, -16, -5);
  ctx.quadraticCurveTo(-4, -17, -3, -47);
  ctx.fill();
  ctx.fillStyle = "#fff7e7";
  ctx.beginPath();
  ctx.moveTo(1, -64);
  ctx.bezierCurveTo(5, -57, 4, -39, 3, -29);
  ctx.quadraticCurveTo(4, -12, fx, -hem - bob);
  ctx.lineTo(-6, -hem - bob);
  ctx.quadraticCurveTo(-2, -28, -2, -46);
  ctx.closePath();
  ctx.fill();
  // Relaxed sleeve, aligned with the side of the torso.
  const arm = 0.4 * Math.sin(phase + 0.8);
  ctx.fillStyle = "#d6cbb6";
  ctx.beginPath();
  ctx.moveTo(-5, -63);
  ctx.quadraticCurveTo(1, -60, 1, -52);
  ctx.lineTo(-1 + arm, -36);
  ctx.lineTo(-8 + arm, -37);
  ctx.quadraticCurveTo(-9, -51, -5, -63);
  ctx.fill();
  // Head, neck and simple profile; no eyes or realistic facial features.
  ctx.fillStyle = "#d7c1a4";
  ctx.fillRect(-3, -70, 5, 6);
  ctx.beginPath();
  ctx.moveTo(0, -80);
  ctx.quadraticCurveTo(6, -80, 6, -75);
  ctx.lineTo(8, -73);
  ctx.lineTo(6, -72);
  ctx.quadraticCurveTo(6, -68, 1, -68);
  ctx.lineTo(-3, -72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#342a22";
  ctx.beginPath();
  ctx.moveTo(-5, -73);
  ctx.quadraticCurveTo(-8, -79, -2, -81);
  ctx.quadraticCurveTo(5, -83, 6, -77);
  ctx.quadraticCurveTo(1, -77, 0, -72);
  ctx.lineTo(-4, -68);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
export function renderWalker(t: number) {
  const a = footPose(t, 0),
    b = footPose(t, 0.5),
    p = (t / CYCLE) * TAU;
  // Two vertical weight transfers per complete stride; low in double support.
  const bob = 0.12 * Math.cos(2 * p - 0.42),
    hipX = 0.08 * Math.sin(p);
  ctx.save();
  ctx.scale(1, 0.22);
  const trailShadow = ctx.createLinearGradient(-90, 0, -5, 0);
  trailShadow.addColorStop(0, "#20140e00");
  trailShadow.addColorStop(0.25, "#20140e55");
  trailShadow.addColorStop(1, "#20140e00");
  ctx.fillStyle = trailShadow;
  ctx.fillRect(-90, -2, 85, 6);
  const g = ctx.createRadialGradient(-6, 0, 1, -6, 0, 24);
  g.addColorStop(0, "#20140e66");
  g.addColorStop(1, "#20140e00");
  ctx.fillStyle = g;
  ctx.fillRect(-30, -16, 55, 32);
  ctx.restore();
  drawShoe(b, false);
  drawShoe(a, true);
  drawCloth(t, bob, hipX, a.x > b.x ? a : b);
}
