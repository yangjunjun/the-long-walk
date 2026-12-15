import { scenes } from "./catalog";
import { ctx, BW, FLOOR, TAU, smooth } from "../engine/world";
// Water is drawn in tile/world coordinates, so the streams stay attached to the wall.
const streams = [
  { x: 617, y: 494, end: 708, w: 3.3, phase: 1.1, period: 13.2 },
  { x: 749, y: 455, end: 709, w: 2.3, phase: 5.2, period: 16.7 },
  { x: 1237, y: 216, end: 711, w: 8, phase: 0, period: 11.6 },
];
export function renderWater(t: number, tileId: number) {
  for (let j = 0; j < streams.length; j++) {
    const a = streams[j],
      phase = ((t + a.phase + Math.abs(tileId) * 2.9) % a.period) / a.period;
    // Slow rise and fall of a brief trickle, with quiet intervals.
    const strength = smooth(phase / 0.12) * (1 - smooth((phase - 0.43) / 0.22));
    if (strength < 0.005) continue;
    ctx.save();
    const alpha = ctx.globalAlpha;
    const len = a.end - a.y;
    const wet = ctx.createLinearGradient(0, a.y, 0, a.end);
    wet.addColorStop(0, "#dce8c400");
    wet.addColorStop(0.12, "#e7ebd4");
    wet.addColorStop(0.85, "#c2d1ba");
    wet.addColorStop(1, "#d4e7cd00");
    ctx.strokeStyle = wet;
    ctx.lineCap = "round";
    ctx.globalAlpha = alpha * strength * 0.15;
    ctx.lineWidth = a.w;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.bezierCurveTo(
      a.x - 3,
      a.y + len * 0.25,
      a.x + 4,
      a.y + len * 0.6,
      a.x - 3,
      a.end,
    );
    ctx.stroke();
    for (let k = 0; k < 34; k++) {
      const u =
        (((t * (0.59 + (k % 4) * 0.075) + k * 0.127 + j * 0.39) % 1) + 1) % 1;
      const yy = a.y + len * u,
        xx = a.x + Math.sin(k * 13.7) * a.w * 0.72 + Math.sin(u * 7 + k) * 1.3;
      const streak = 4 + (k % 6) * 3.5;
      ctx.globalAlpha =
        alpha *
        strength *
        (0.1 + (k % 5) * 0.045) *
        smooth(u / 0.08) *
        (1 - smooth((u - 0.92) / 0.08));
      ctx.strokeStyle = k % 4 === 0 ? "#fff4d3" : "#ccdcca";
      ctx.lineWidth = 0.45 + (k % 3) * 0.28;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx - 0.6, Math.min(a.end, yy + streak));
      ctx.stroke();
    }
    // A few fine droplets break away when the trickle reaches the ground.
    for (let k = 0; k < 14; k++) {
      const u = (t * 0.9 + k * 0.173) % 1;
      const x = a.x + Math.sin(k * 18.4) * u * (4 + a.w * 1.3),
        y = a.end - 2 - Math.sin(u * Math.PI) * (2 + (k % 4) * 1.5);
      ctx.globalAlpha = alpha * strength * (1 - u) * 0.22;
      ctx.fillStyle = "#d9e6d1";
      ctx.fillRect(x, y, 0.6 + (k % 3) * 0.3, 0.8);
    }
    ctx.restore();
  }
}
// The statues remain fixed in world space. Fog, birds and falling debris are independent layers.
export function renderStatues(t: number, tileId: number) {
  ctx.save();
  const alpha = ctx.globalAlpha;
  // Broad, soft, low-lying mist, clipped above the walkway.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, FLOOR - 2);
  ctx.clip();
  for (let k = 0; k < 7; k++) {
    const x =
      ((((k * 329 + t * (5 + (k % 3) * 2) + tileId * 81) % (BW + 560)) +
        (BW + 560)) %
        (BW + 560)) -
      280;
    const y = 685 + 12 * Math.sin(k * 2.3 + t * 0.11),
      r = 180 + (k % 3) * 52;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.15);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, "#c3b29b");
    g.addColorStop(0.45, "#c3b29b66");
    g.addColorStop(1, "#c3b29b00");
    ctx.globalAlpha = alpha * (0.095 + 0.03 * Math.sin(t * 0.13 + k));
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  ctx.restore();
  // Small silhouettes cross the gaps between the colossi once per ~29 seconds.
  const flight = (((t + tileId * 7 + 3) % 29) + 29) % 29;
  if (flight < 12) {
    for (let k = 0; k < 5; k++) {
      const u = (flight - k * 0.34) / 10.5;
      if (u <= 0 || u >= 1) continue;
      const x = 570 + u * 850 - k * 13,
        y = 287 - u * 77 + Math.sin(u * 5 + k * 0.7) * 13 + k * 11;
      const wing = Math.sin(t * 12 + k * 1.7),
        size = 3.5 + (k % 3) * 0.8;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha =
        alpha * 0.66 * smooth(u / 0.08) * (1 - smooth((u - 0.88) / 0.12));
      ctx.strokeStyle = "#161813";
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-size, wing * size * 0.7);
      ctx.quadraticCurveTo(-size * 0.45, -1, 0, 0);
      ctx.quadraticCurveTo(size * 0.45, -1, size, wing * size * 0.7);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Rare short showers of small stone fragments, from damaged edges.
  const sources = [
    { x: 1520, y: 195, period: 23, phase: 7 },
    { x: 616, y: 377, period: 37, phase: 14 },
  ];
  for (let j = 0; j < sources.length; j++) {
    const a = sources[j],
      phase = (((t + a.phase + tileId * 4.7) % a.period) + a.period) % a.period;
    for (let k = 0; k < 6; k++) {
      const age = phase - k * 0.16;
      if (age < 0 || age > 3.6) continue;
      const x = a.x + Math.sin(k * 18.7) * 12 + age * Math.sin(k * 4.8) * 3,
        y = a.y + age * 10 + age * age * 34;
      if (y >= FLOOR - 4) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(age * (0.6 + k * 0.15) + k);
      ctx.globalAlpha =
        alpha * 0.65 * smooth(age / 0.13) * (1 - smooth((y - FLOOR + 40) / 36));
      ctx.fillStyle = k % 3 === 0 ? "#b09a72" : "#635a47";
      const r = 1.1 + (k % 3) * 0.55;
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.5);
      ctx.lineTo(r * 0.7, -r);
      ctx.lineTo(r, r * 0.8);
      ctx.lineTo(-r * 0.6, r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}
// Sea of Time: subtle live reflections, drifting mist and intermittent spray.
export function renderSea(t: number, tileId: number) {
  const alpha = ctx.globalAlpha;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, FLOOR - 3);
  ctx.clip();
  // Animated wave highlights, in the same world coordinates as the painted sea.
  for (let k = 0; k < 125; k++) {
    const seed = (((Math.sin(k * 78.233 + 12.1) * 43758.5453) % 1) + 1) % 1;
    const u = (((Math.sin(k * 17.83 + 4) * 21252.1) % 1) + 1) % 1;
    const depth = (k % 19) / 18,
      y = 556 + depth * 145 + Math.sin(t * 0.8 + k * 1.7) * 2.2 * depth;
    let x = (((seed * BW + t * (7 + depth * 16)) % BW) + BW) % BW;
    if (x < 285 || x > 1560 || (x > 330 && x < 505 && y < 601)) continue;
    const moon = Math.exp(-((x - 1280) ** 2) / (2 * (100 + depth * 125) ** 2));
    const pulse = Math.pow(
      0.5 + 0.5 * Math.sin(t * (0.85 + u * 0.8) + k * 2.1),
      3,
    );
    const len = (3 + depth * 28) * (0.4 + u * 0.8);
    ctx.globalAlpha =
      alpha * pulse * (0.035 + 0.14 * moon) * (0.4 + 0.6 * depth);
    ctx.strokeStyle = moon > 0.45 ? "#e3edf0" : "#a4c5ce";
    ctx.lineWidth = 0.5 + depth * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.45, y - 1.1 * depth, x + len, y + 0.3);
    ctx.stroke();
  }
  // Low mist drifting slowly above the waterline.
  for (let k = 0; k < 8; k++) {
    const x =
      ((((k * 293 + t * (4 + (k % 3)) + tileId * 101) % (BW + 480)) +
        (BW + 480)) %
        (BW + 480)) -
      240;
    const y = 558 + Math.sin(k * 3.4 + t * 0.15) * 15,
      r = 155 + (k % 4) * 40;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.12);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, "#bdcdd3");
    g.addColorStop(0.45, "#a6c4d16b");
    g.addColorStop(1, "#a6c4d100");
    ctx.globalAlpha = alpha * 0.085;
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  // Waves occasionally strike the bases of the near columns.
  for (const [x, y, period, phase] of [
    [205, 635, 8.7, 1.1],
    [507, 600, 12.4, 3.6],
    [1600, 640, 10.5, 6.1],
  ]) {
    const p = (((t + phase + tileId * 2.1) % period) + period) % period;
    for (let k = 0; k < 35; k++) {
      const a = p - k * 0.021;
      if (a < 0 || a > 1.5) continue;
      const vx = Math.sin(k * 12.37) * 47,
        vy = 22 + (k % 9) * 8;
      const yy = y - vy * a + 42 * a * a;
      if (yy > y + 5) continue;
      ctx.globalAlpha = alpha * 0.48 * smooth(a / 0.11) * (1 - a / 1.5);
      ctx.fillStyle = "#e0e9e5";
      ctx.beginPath();
      ctx.arc(x + vx * a, yy, 0.45 + (k % 3) * 0.5, 0, TAU);
      ctx.fill();
    }
  }
  // A distant flock occasionally crosses the moon.
  const flight = (((t + tileId * 9 + 12) % 41) + 41) % 41;
  if (flight < 15) {
    for (let k = 0; k < 4; k++) {
      const u = (flight - k * 0.49) / 12;
      if (u <= 0 || u >= 1) continue;
      const x = 920 + u * 575 - k * 14,
        y = 226 - u * 62 + k * 8 + 6 * Math.sin(u * 4 + k),
        sz = 3.7 + (k % 2),
        wing = Math.sin(t * 8 + k) * sz * 0.65;
      ctx.globalAlpha =
        alpha * 0.62 * smooth(u / 0.12) * (1 - smooth((u - 0.9) / 0.1));
      ctx.strokeStyle = "#263941";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - sz, y + wing);
      ctx.quadraticCurveTo(x - sz * 0.5, y - 1, x, y);
      ctx.quadraticCurveTo(x + sz * 0.5, y - 1, x + sz, y + wing);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Abandoned city: slow fog, flocks, windblown debris and occasional drips.
export function renderCity(t: number, tileId: number) {
  const a = ctx.globalAlpha;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, FLOOR - 2);
  ctx.clip();
  const mod = (x: number, n: number) => ((x % n) + n) % n;
  for (let k = 0; k < 9; k++) {
    const x =
        mod(k * 271 + t * (6 + (k % 3) * 2) + tileId * 61, BW + 520) - 260,
      y = 625 + Math.sin(k * 2.7 + t * 0.12) * 36,
      r = 160 + (k % 4) * 58;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.17);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, "#c2ccc1");
    g.addColorStop(0.45, "#b7c5ba60");
    g.addColorStop(1, "#b7c5ba00");
    ctx.globalAlpha = a * (0.095 + 0.025 * Math.sin(t * 0.22 + k));
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  // Distant birds; intermittent groups rather than a constant particle shower.
  const flight = mod(t + tileId * 7 + 2, 34);
  for (let k = 0; k < 7; k++) {
    const u = (flight - k * 0.32) / 12;
    if (u <= 0 || u >= 1) continue;
    const x = 920 + u * 700 - k * 20,
      y = 235 - u * 78 + Math.sin(u * 5 + k * 0.7) * 14 + k * 7,
      sz = 2.8 + (k % 3) * 0.8,
      wing = Math.sin(t * 9 + k * 1.7) * sz * 0.7;
    ctx.globalAlpha =
      a * 0.63 * smooth(u / 0.1) * (1 - smooth((u - 0.88) / 0.12));
    ctx.strokeStyle = "#303c39";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x - sz, y + wing);
    ctx.quadraticCurveTo(x - sz * 0.4, y - 1, x, y);
    ctx.quadraticCurveTo(x + sz * 0.4, y - 1, x + sz, y + wing);
    ctx.stroke();
  }
  // Paper scraps and dry leaves tumble close to the walkway with gusts.
  for (let k = 0; k < 15; k++) {
    const period = 17 + (k % 5) * 2.4,
      u = mod(t + k * 3.73 + tileId * 2.8, period) / period;
    if (u > 0.65) continue;
    const q = u / 0.65;
    const x = mod(k * 197 - q * (360 + (k % 4) * 75), BW),
      y =
        FLOOR -
        6 -
        (15 + (k % 4) * 12) * Math.pow(Math.sin(q * Math.PI), 1.3) -
        7 * Math.sin(q * 19 + k) ** 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(q * 9 + k);
    ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.sin(q * 12 + k)));
    ctx.globalAlpha =
      a * 0.64 * smooth(q / 0.13) * (1 - smooth((q - 0.85) / 0.15));
    ctx.fillStyle = k % 3 === 0 ? "#d2c9ad" : "#85815a";
    ctx.beginPath();
    ctx.moveTo(-2.8, -1.2);
    ctx.lineTo(2.4, -1.7);
    ctx.lineTo(3, 1.2);
    ctx.lineTo(-2, 1.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Intermittent rainwater dripping from ruined viaduct edges.
  for (const [x, y, end, period, phase] of [
    [362, 414, 707, 18.1, 2],
    [775, 534, 707, 23.4, 9],
    [1668, 420, 709, 19.7, 5],
  ]) {
    const p = mod(t + phase + tileId * 3, period);
    if (p > 4.6) continue;
    for (let k = 0; k < 12; k++) {
      const age = p - k * 0.21;
      if (age < 0 || age > 2.1) continue;
      const yy = y + 38 * age + 70 * age * age;
      if (yy > end) continue;
      ctx.globalAlpha =
        a * 0.32 * smooth(age / 0.12) * (1 - smooth((yy - end + 18) / 18));
      ctx.strokeStyle = "#d4ded5";
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(x + Math.sin(k * 6.7) * 3, yy);
      ctx.lineTo(
        x + Math.sin(k * 6.7) * 3 - 0.4,
        Math.min(end, yy + 4 + age * 4),
      );
      ctx.stroke();
    }
  }
  ctx.restore();
}

// The Edge of the World: distant ochre haze, red sunlight, and ground-hugging sand.
export function renderDesert(t: number, tileId: number) {
  const a = ctx.globalAlpha,
    mod = (x: number, n: number) => ((x % n) + n) % n,
    dir = tileId % 2 !== 0 ? 1 : -1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, FLOOR - 4);
  ctx.clip();
  // Gentle changes in atmospheric scattering around the painted sun.
  const sun = ctx.createRadialGradient(1245, 305, 135, 1245, 305, 410);
  sun.addColorStop(0, "#e64e1d00");
  sun.addColorStop(0.58, "#f37e3640");
  sun.addColorStop(1, "#f37e3600");
  ctx.globalAlpha = a * (0.1 + 0.055 * Math.sin(t * 0.16));
  ctx.fillStyle = sun;
  ctx.fillRect(800, 0, 850, 700);
  // Distant valley haze moves slowly; lower sand travels much faster.
  for (let k = 0; k < 14; k++) {
    const near = k >= 7,
      r = 190 + (k % 4) * 65,
      span = BW + r * 2;
    const x =
      mod(
        k * 293 +
          dir * t * (near ? 20 + (k % 4) * 5 : 3 + (k % 3) * 2) +
          tileId * 71,
        span,
      ) - r;
    const y =
      (near ? 655 : 520) + Math.sin(k * 2.4 + t * 0.16) * (near ? 16 : 42);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, near ? 0.105 : 0.16);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, near ? "#d7a274" : "#cc9064");
    g.addColorStop(0.45, "#cb91634b");
    g.addColorStop(1, "#cb916300");
    ctx.globalAlpha =
      a * (near ? 0.15 : 0.075) * (0.72 + 0.28 * Math.sin(t * 0.38 + k));
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
  }
  // Individual grains remain low, subtle, and travel left in screen space even on mirrored tiles.
  const gust =
    0.6 + 0.25 * Math.sin(t * 0.63) + 0.15 * Math.sin(t * 1.13 + 0.7);
  ctx.lineCap = "round";
  for (let k = 0; k < 90; k++) {
    const depth = (k % 19) / 18,
      speed = 14 + depth * 43,
      span = BW + 70;
    const x = mod(k * 149.71 + dir * t * speed + tileId * 23, span) - 35;
    const y = FLOOR - 8 - (1 - depth) * 107 - 4 * Math.sin(t * 0.8 + k);
    const pulse = 0.5 + 0.5 * Math.sin(t * 0.63 + k * 2.8);
    ctx.globalAlpha = a * (0.04 + 0.13 * depth) * gust * pulse;
    ctx.strokeStyle = k % 5 === 0 ? "#f0c29b" : "#c18a5c";
    ctx.lineWidth = 0.38 + depth * 0.55;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - dir * (2 + depth * 11), y - 0.45);
    ctx.stroke();
  }
  ctx.restore();
}

// The Forgotten Library: falling parchment, light shafts and subtle fabric movement.
export function renderLibrary(t: number, tileId: number) {
  const a = ctx.globalAlpha,
    mod = (x: number, n: number) => ((x % n) + n) % n,
    dir = tileId % 2 !== 0 ? 1 : -1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, FLOOR - 3);
  ctx.clip();
  // Repaint the hanging fabric in thin strips with a very small, anchored wave.
  // Fade at the edges so the surrounding stonework remains visually fixed.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(310, 0);
  ctx.lineTo(455, 0);
  ctx.lineTo(449, 205);
  ctx.lineTo(306, 205);
  ctx.closePath();
  ctx.clip();
  for (let y = 0; y < 205; y += 4) {
    const bend =
      Math.sin(t * 0.8 - y * 0.034) *
      2.6 *
      smooth(y / 95) *
      (1 - smooth((y - 160) / 45));
    ctx.drawImage(scenes[6].image, 305 - bend, y, 151, 4, 305, y, 151, 4.2);
  }
  ctx.restore();
  // Dust motes travel within the large diagonal ray, not uniformly over the image.
  for (let k = 0; k < 76; k++) {
    const y = mod(k * 97.61 + t * (1.5 + (k % 5) * 0.55), 645) + 12;
    const x =
      1390 -
      y * 0.72 +
      Math.sin(k * 73.9) * 0.5 * 190 +
      Math.sin(t * 0.36 + k) * 9;
    const r = 0.45 + (k % 5) * 0.22;
    ctx.globalAlpha =
      a *
      (0.07 + 0.24 * (0.5 + 0.5 * Math.sin(t * 0.66 + k * 2.1))) *
      smooth(y / 50) *
      (1 - smooth((y - 600) / 58));
    ctx.fillStyle = k % 4 === 0 ? "#fff0c7" : "#e5c38a";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  // Rare leaves of parchment float down, twisting along their long axis.
  for (let k = 0; k < 7; k++) {
    const period = 31 + k * 3.7,
      age = mod(t + k * 8.13 + tileId * 4.7, period),
      duration = 13 + (k % 3) * 2.4;
    if (age >= duration) continue;
    const u = age / duration,
      x = mod(
        260 +
          k * 219 +
          dir * age * (5 + (k % 3)) +
          Math.sin(age * 0.79 + k) * 28,
        BW,
      ),
      y = 35 + u * (FLOOR - 49);
    const w = 5 + (k % 3) * 1.5,
      h = w * 1.45;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(dir * (age * 0.43 + Math.sin(age * 0.9 + k) * 0.6));
    ctx.scale(0.13 + 0.87 * Math.abs(Math.cos(age * 1.25 + k)), 1);
    ctx.globalAlpha =
      a * 0.75 * smooth(u / 0.1) * (1 - smooth((u - 0.92) / 0.08));
    ctx.fillStyle = "#cbb68c";
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.quadraticCurveTo(0, -h * 0.36, w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.quadraticCurveTo(0, h * 0.37, -w / 2, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#796647";
    ctx.lineWidth = 0.55;
    for (let row = 0; row < 3; row++) {
      const yy = -h * 0.24 + row * h * 0.22;
      ctx.beginPath();
      ctx.moveTo(-w * 0.31, yy);
      ctx.lineTo(w * 0.29, yy);
      ctx.stroke();
    }
    ctx.restore();
  }
  // A tiny loose page on a book stack occasionally lifts in the breeze.
  const p = mod(t + tileId * 5, 22),
    u = p / 2.6;
  if (u < 1) {
    const f = Math.sin(Math.PI * u);
    ctx.save();
    ctx.translate(235, 677);
    ctx.globalAlpha = a * 0.72 * f;
    ctx.fillStyle = "#d6bd8d";
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.quadraticCurveTo(
      -3,
      -5 - 10 * f,
      11 * Math.cos(Math.PI * u),
      -2 - 7 * f,
    );
    ctx.lineTo(10 * Math.cos(Math.PI * u), 1 - 4 * f);
    ctx.quadraticCurveTo(-3, -2 - 8 * f, -10, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Origin of Life: animated distant waterfall, airborne pollen, leaves and fireflies.
export function renderForest(t: number, tileId: number) {
  const a = ctx.globalAlpha,
    mod = (x: number, n: number) => ((x % n) + n) % n,
    dir = tileId % 2 !== 0 ? 1 : -1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, FLOOR - 4);
  ctx.clip();
  // The three cascades are aligned with the painted waterfall, in artwork coordinates.
  const cascades = [
    [1365, 286, 76, 49],
    [1305, 323, 132, 173],
    [1261, 544, 122, 66],
  ];
  for (let j = 0; j < cascades.length; j++) {
    const [x, y, w, h] = cascades[j];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + 9);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w * 0.85, y + h);
    ctx.lineTo(x - w * 0.06, y + h);
    ctx.closePath();
    ctx.clip();
    for (let k = 0; k < 33; k++) {
      const f = (k * 0.6180339) % 1,
        xx = x + f * w + Math.sin(t * 0.65 + k) * 1.6;
      const yy = y + mod(k * 43.7 + t * (45 + f * 45), h + 34) - 17;
      const len = 8 + f * 26;
      const g = ctx.createLinearGradient(xx, yy, xx, yy + len);
      g.addColorStop(0, "#cfeee700");
      g.addColorStop(0.4, "#e0f8ed");
      g.addColorStop(1, "#d3f7ef00");
      ctx.globalAlpha = a * (0.045 + 0.14 * f);
      ctx.strokeStyle = g;
      ctx.lineWidth = 0.5 + f * 1.5;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx - 1, yy + len);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Low water spray and drifting, translucent forest mist.
  for (let k = 0; k < 11; k++) {
    const r = 105 + (k % 4) * 37,
      x =
        k < 5
          ? 1350 + Math.sin(t * 0.15 + k * 2.2) * 87
          : mod(k * 277 + dir * t * (3 + (k % 3)), BW + 2 * r) - r;
    const y =
      k < 5
        ? 525 + (k % 2) * 61 + Math.sin(t * 0.4 + k) * 15
        : 650 + Math.sin(t * 0.14 + k) * 27;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, k < 5 ? 0.28 : 0.15);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, "#bbdfd5");
    g.addColorStop(0.5, "#bbdfd54d");
    g.addColorStop(1, "#bbdfd500");
    ctx.globalAlpha =
      a * (k < 5 ? 0.12 : 0.075) * (0.75 + 0.25 * Math.sin(t * 0.45 + k));
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
  }
  // Pollen concentrated in the light shafts.
  for (let k = 0; k < 62; k++) {
    const y = mod(k * 67.9 + t * (1.2 + (k % 5) * 0.4), 620),
      x =
        1460 -
        y * 0.85 +
        Math.sin(k * 78.13) * 160 +
        Math.sin(t * 0.35 + k) * 13;
    ctx.globalAlpha =
      a *
      (0.11 + 0.23 * (0.5 + 0.5 * Math.sin(t * 0.6 + k))) *
      smooth(y / 50) *
      (1 - smooth((y - 565) / 55));
    ctx.fillStyle = "#f1e6a5";
    ctx.beginPath();
    ctx.arc(x, y, 0.5 + (k % 4) * 0.26, 0, TAU);
    ctx.fill();
  }
  // Fireflies softly pulse instead of blinking abruptly.
  for (let k = 0; k < 18; k++) {
    const x = mod(k * 171.73 + Math.sin(t * 0.21 + k) * 32 + dir * t * 0.9, BW),
      y = 390 + mod(k * 71.9, 280) + Math.sin(t * 0.43 + k) * 12;
    const glow = Math.pow(
      0.5 + 0.5 * Math.sin(t * (0.9 + (k % 4) * 0.14) + k * 2.39),
      3,
    );
    if (glow < 0.02) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
    g.addColorStop(0, "#edffae");
    g.addColorStop(0.2, "#d9f18b95");
    g.addColorStop(1, "#d9f18b00");
    ctx.globalAlpha = a * glow * 0.52;
    ctx.fillStyle = g;
    ctx.fillRect(x - 9, y - 9, 18, 18);
    ctx.globalAlpha = a * glow * 0.88;
    ctx.fillStyle = "#f0ffbe";
    ctx.beginPath();
    ctx.arc(x, y, 0.85, 0, TAU);
    ctx.fill();
  }
  // Occasional individual leaves, rotating as they fall.
  for (let k = 0; k < 9; k++) {
    const period = 29 + k * 3.1,
      age = mod(t + k * 7.31 + tileId * 5, period),
      duration = 15 + (k % 3) * 2;
    if (age >= duration) continue;
    const u = age / duration,
      x = mod(
        k * 227 + dir * age * (7 + (k % 3) * 2) + Math.sin(age * 0.8 + k) * 26,
        BW,
      ),
      y = 30 + u * (FLOOR - 44);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(dir * (age * 0.6 + Math.sin(age * 0.8 + k)));
    ctx.scale(0.25 + 0.75 * Math.abs(Math.cos(age * 1.13 + k)), 1);
    ctx.globalAlpha =
      a * 0.8 * smooth(u / 0.08) * (1 - smooth((u - 0.93) / 0.07));
    ctx.fillStyle = ["#a8ab52", "#8a9344", "#c8ae59"][k % 3];
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(0, -3.7, 5, 0);
    ctx.quadraticCurveTo(0, 3.7, -4, 0);
    ctx.fill();
    ctx.strokeStyle = "#555f32";
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// Beyond the Stars: cold drifting motes, parallax stars, and rare meteors.
export function renderSpace(t: number, tileId: number) {
  const a = ctx.globalAlpha,
    mod = (x: number, n: number) => ((x % n) + n) % n,
    dir = tileId % 2 !== 0 ? 1 : -1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, FLOOR - 4);
  ctx.clip();
  // Fine stardust drifts close to the horizon and around the walker.
  for (let k = 0; k < 40; k++) {
    const depth = (k % 12) / 11,
      speed = 2 + depth * 8;
    const x = mod(k * 137.9 + dir * t * speed + tileId * 23, BW + 60) - 30;
    const y = 420 + depth * 250 + Math.sin(t * 0.45 + k * 1.7) * 10;
    const r = 0.45 + depth * 1.2;
    ctx.globalAlpha =
      a * (0.025 + 0.07 * depth) * (0.55 + 0.45 * Math.sin(t * 0.7 + k * 2.4));
    ctx.fillStyle =
      k % 5 === 0 ? "#efe8ff" : k % 3 === 0 ? "#b6c8ff" : "#d6dfff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  // Slow parallax stars, subtle and only in the upper sky.
  for (let k = 0; k < 30; k++) {
    const near = k % 2 === 0,
      speed = near ? 1.8 : 0.55;
    const x =
      mod(k * 191.3 + dir * t * speed + tileId * (near ? 39 : 17), BW + 40) -
      20;
    const y = 25 + ((k * 67) % 360) + Math.sin(k + t * 0.13) * 4;
    const r = near ? 1.4 : 0.95;
    const tw = 0.45 + 0.55 * Math.sin(t * (near ? 0.9 : 0.5) + k * 1.8);
    ctx.globalAlpha = a * (near ? 0.12 : 0.07) * tw;
    ctx.fillStyle = near ? "#f7f8ff" : "#c6d3ff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    if (near) {
      ctx.strokeStyle = "rgba(230,235,255,.08)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x - r * 3, y);
      ctx.lineTo(x + r * 3, y);
      ctx.moveTo(x, y - r * 3);
      ctx.lineTo(x, y + r * 3);
      ctx.stroke();
    }
  }
  // A few translucent nebula wisps glide across the mid distance.
  for (let k = 0; k < 7; k++) {
    const x =
      mod(k * 329 + dir * t * (1.1 + (k % 3) * 0.35) + tileId * 61, BW + 540) -
      270;
    const y = 155 + (k % 3) * 88 + Math.sin(t * 0.12 + k) * 22,
      r = 175 + (k % 3) * 56;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.24);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, k % 2 === 0 ? "#8d8dca" : "#6674b4");
    g.addColorStop(0.45, "#7584c33f");
    g.addColorStop(1, "#7584c300");
    ctx.globalAlpha = a * (0.015 + 0.007 * Math.sin(t * 0.21 + k));
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  // Rare distant meteors.
  const flight = mod(t + tileId * 5.3, 48);
  for (let k = 0; k < 3; k++) {
    const u = (flight - k * 3.2) / 2.4;
    if (u <= 0 || u >= 1) continue;
    const x = 1500 - u * 480 - k * 120,
      y = 120 + u * 150 + k * 22;
    const len = 48 + u * 30;
    const g = ctx.createLinearGradient(x, y, x + len, y - len * 0.18);
    g.addColorStop(0, "rgba(235,240,255,0)");
    g.addColorStop(0.55, "rgba(230,235,255,.45)");
    g.addColorStop(1, "rgba(255,255,255,.95)");
    ctx.globalAlpha =
      a * 0.55 * smooth(u / 0.08) * (1 - smooth((u - 0.84) / 0.16));
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.1 + k * 0.35;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y - len * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}

// Frozen Eternity: animated auroral light, windborne snow and glacial haze.
export function renderIce(t: number, tileId: number) {
  const a = ctx.globalAlpha,
    mod = (x: number, n: number) => ((x % n) + n) % n,
    dir = tileId % 2 !== 0 ? 1 : -1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, FLOOR - 2);
  ctx.clip();
  // Aurora: understated, broad veils of light, confined to the dark open sky.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(610, 0);
  ctx.lineTo(BW, 0);
  ctx.lineTo(BW, 265);
  ctx.lineTo(1480, 245);
  ctx.lineTo(1170, 270);
  ctx.lineTo(870, 280);
  ctx.lineTo(750, 202);
  ctx.lineTo(630, 150);
  ctx.closePath();
  ctx.clip();
  for (let j = 0; j < 2; j++) {
    for (let k = 0; k < 72; k++) {
      const x = 645 + k * 17.5,
        y =
          57 +
          j * 71 +
          Math.sin(x * 0.0047 + t * 0.045 + j * 0.9) * 43 +
          Math.sin(x * 0.009 - t * 0.06 + j) * 18;
      const len = 64 + 26 * (0.5 + 0.5 * Math.sin(x * 0.018 + t * 0.1 + j));
      const g = ctx.createLinearGradient(x, y - len, x, y + 22);
      g.addColorStop(0, "#74bcb000");
      g.addColorStop(0.62, j === 1 ? "#9b8fba39" : "#7ebdad42");
      g.addColorStop(0.87, j === 1 ? "#a69cbb30" : "#9ac5bc48");
      g.addColorStop(1, "#9ac5bc00");
      ctx.globalAlpha =
        a * (0.025 + 0.024 * Math.sin(x * 0.011 + t * 0.12 + j) ** 2);
      ctx.fillStyle = g;
      ctx.fillRect(x, y - len, 23, len + 22);
    }
  }
  ctx.restore();
  // Long, quiet ribbons of mist in the valley. Two speeds suggest depth.
  for (let k = 0; k < 13; k++) {
    const near = k >= 7,
      r = 230 + (k % 4) * 85,
      x = mod(k * 317 + dir * t * (near ? 9 : 3) + tileId * 71, BW + 2 * r) - r,
      y =
        (near ? 670 : 490) +
        Math.sin(t * 0.09 + k) * 52 +
        (near ? 0 : (k % 3) * 40);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, near ? 0.105 : 0.13);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, "#a8cad7");
    g.addColorStop(0.45, "#a8cad744");
    g.addColorStop(1, "#a8cad700");
    ctx.globalAlpha =
      a * (near ? 0.067 : 0.042) * (0.8 + 0.2 * Math.sin(t * 0.12 + k));
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
  }
  // Sparse, slow snow: subdued highlights, rather than a snowstorm.
  for (let k = 0; k < 75; k++) {
    const d = (k % 17) / 16,
      y = mod(k * 97.31 + t * (5 + d * 12), FLOOR + 40) - 20,
      x =
        mod(
          k * 137.71 + dir * t * (8 + d * 15) + Math.sin(t * 0.39 + k) * 7,
          BW + 40,
        ) - 20;
    ctx.globalAlpha =
      a *
      (0.045 + d * 0.16) *
      smooth(y / 35) *
      (1 - smooth((y - FLOOR + 30) / 30));
    ctx.fillStyle = "#d8e8ef";
    ctx.beginPath();
    ctx.arc(x, y, 0.32 + d * 0.7, 0, TAU);
    ctx.fill();
  }
  // Rare tiny ice fragments fall from the nearby left-hand glacier only.
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 3; k++) {
      const p = mod(t + j * 16 + tileId * 4, 43 + j * 12) - k * 0.24;
      if (p < 0 || p > 3.1) continue;
      const x = (j ? 585 : 290) + Math.sin(k * 23.1) * 9 + p * 4,
        y = (j ? 210 : 350) + p * 7 + p * p * 31;
      if (y > FLOOR - 12) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p * 1.1 + k);
      ctx.globalAlpha = a * 0.26 * (1 - smooth((p - 2.2) / 0.9));
      ctx.fillStyle = "#afc6d2";
      ctx.beginPath();
      ctx.moveTo(-1, -2);
      ctx.lineTo(1.7, -0.7);
      ctx.lineTo(0.4, 2.1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  ctx.restore();
}

// Small world-space details keep the foreground clear for the walker.
export function renderFinale(kind: number, t: number, tile: number) {
  const alpha = ctx.globalAlpha;
  const seed = (n: number) =>
    (((Math.sin(n * 19.83 + tile * 4.17) * 43117.1) % 1) + 1) % 1;
  ctx.save();
  if (kind === 10) {
    // Trails of rising air between the whale's ribs.
    ctx.strokeStyle = "#afe5e8";
    for (let i = 0; i < 47; i++) {
      const u = (seed(i) + t * (0.019 + 0.012 * seed(i + 4))) % 1;
      const x =
        90 + Math.floor(seed(i + 8) * 7) * 259 + Math.sin(u * 14 + i) * 13;
      ctx.globalAlpha = alpha * 0.31 * Math.sin(Math.PI * u);
      ctx.beginPath();
      ctx.arc(x, FLOOR - 600 * u, 0.7 + seed(i + 3) * 2, 0, TAU);
      ctx.stroke();
    }
  } else if (kind === 11) {
    ctx.strokeStyle = "#e4edf9";
    for (let i = 0; i < 23; i++) {
      const u = (t * 0.14 + seed(i)) % 1;
      ctx.globalAlpha = alpha * 0.18 * Math.sin(Math.PI * u);
      ctx.beginPath();
      ctx.ellipse(
        seed(i + 2) * BW,
        496 + seed(i + 3) * 198,
        3 + u * 50,
        1 + u * 3,
        0,
        0,
        TAU,
      );
      ctx.stroke();
    }
  } else if (kind === 12) {
    // A moving band of warm light through the high clock face.
    ctx.globalCompositeOperation = "screen";
    ctx.translate(1250 + Math.sin(t * 0.12) * 48, 0);
    ctx.transform(1, 0, -0.7, 1, 0, 0);
    const beam = ctx.createLinearGradient(-185, 0, 185, 0);
    beam.addColorStop(0, "#ffdc9100");
    beam.addColorStop(0.48, "#ffdc911a");
    beam.addColorStop(1, "#ffdc9100");
    ctx.fillStyle = beam;
    ctx.fillRect(-185, 0, 370, FLOOR);
  } else if (kind === 14) {
    for (let i = 0; i < 8; i++) {
      const x = seed(i) * BW + Math.sin(0.05 * t + i) * 92;
      ctx.save();
      ctx.translate(x, 485 + seed(i + 6) * 154);
      ctx.scale(1, 0.19);
      const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 340);
      haze.addColorStop(0, "#e6daf51f");
      haze.addColorStop(1, "#e6daf500");
      ctx.fillStyle = haze;
      ctx.fillRect(-340, -340, 680, 680);
      ctx.restore();
    }
  } else {
    const ash = kind === 13;
    ctx.fillStyle = ash ? "#ff8434" : "#ffe5a1";
    for (let i = 0; i < 86; i++) {
      const u = (seed(i) + t * (ash ? 0.05 : 0.023)) % 1;
      const x = seed(i + 2) * BW + Math.sin(t * 0.8 + i) * 12 - u * 75;
      ctx.globalAlpha = alpha * (ash ? 0.65 : 0.48) * Math.sin(u * Math.PI);
      ctx.beginPath();
      ctx.ellipse(
        x,
        FLOOR - u * (ash ? 390 : 184),
        0.7,
        1.2 + seed(i) * 1.5,
        Math.sin(t + i),
        0,
        TAU,
      );
      ctx.fill();
    }
  }
  ctx.restore();
}
