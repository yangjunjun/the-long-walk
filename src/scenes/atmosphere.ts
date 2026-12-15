import { BW, BH, FLOOR, ctx, clamp } from "../engine/world";
import { scenes } from "./catalog";

// Sample the strip behind the walker once. Interpolate in mirrored world
// coordinates so that brightness follows real openings in the architecture.
const strips: Float32Array[] = [];
export function prepareLighting() {
  const strip = document.createElement("canvas");
  strip.width = 96;
  strip.height = 1;
  const sample = strip.getContext("2d", { willReadFrequently: true })!;
  for (const { image } of scenes) {
    sample.drawImage(
      image,
      0,
      ((FLOOR - 80) * image.height) / BH,
      image.width,
      (80 * image.height) / BH,
      0,
      0,
      96,
      1,
    );
    const pixels = sample.getImageData(0, 0, 96, 1).data;
    strips.push(
      Float32Array.from(
        { length: 96 },
        (_, i) =>
          (pixels[i * 4] * 0.2126 +
            pixels[i * 4 + 1] * 0.7152 +
            pixels[i * 4 + 2] * 0.0722) /
          255,
      ),
    );
  }
}
export function lightWalker(weights: number[], world: number) {
  const x = clamp((1 - Math.abs(((world / BW) % 2) - 1)) * 96 - 0.5, 0, 95);
  const i = Math.floor(x);
  let light = 0;
  weights.forEach((weight, k) => {
    const row = strips[k];
    light += weight * (row[i] + (row[Math.min(95, i + 1)] - row[i]) * (x - i));
  });
  const cool = weights[3] * 0.44 + weights[8] * 0.25 + weights[9] * 0.33;
  ctx.filter =
    "brightness(" +
    (0.88 + Math.min(0.24, light * 0.56)) +
    ") saturate(" +
    (1 - cool) +
    ")";
}

// A damped spring delays the train's response to gusts. Advance only in tick.
const breeze = [
  0.28, 0.52, 0.34, 0.94, 0.85, 1.26, 0.19, 0.6, 0.06, 0.87, 0.22, 0.53, 0.24,
  0.76, 1.05, 0.68,
];
let velocity = 0;
export let wind = 0.35;
export function advanceWind(weights: number[], t: number, dt: number) {
  const strength = weights.reduce((sum, w, i) => sum + w * breeze[i], 0);
  const target =
    strength *
    (0.78 + 0.33 * Math.sin(1.32 * t) + 0.18 * Math.sin(2.37 * t + 0.8));
  velocity += ((target - wind) * 14 - velocity * 5) * dt;
  wind += velocity * dt;
}
const tones = [
  "#f4c28d",
  "#dce4bb",
  "#ddc9a5",
  "#b9d7e0",
  "#c4c9b6",
  "#d3a477",
  "#e8d3a7",
  "#e0e9ae",
  "#cad7ff",
  "#d6edf6",
  "#91e4ec",
  "#eedcd3",
  "#f4cd87",
  "#ff7b43",
  "#d7cced",
  "#ffe09d",
];
// Camera-relative particles travel at three depths. Larger flakes and leaves
// pass in front of the camera, while distant motes stay near the horizon.
export function atmosphere(
  weights: number[],
  t: number,
  travel: number,
  width: number,
  height: number,
  scale: number,
) {
  ctx.save();
  weights.forEach((weight, k) => {
    if (weight <= 0.001) return;
    ctx.fillStyle = tones[k];
    for (let i = 0; i < 42; i++) {
      const layer = i % 3;
      const depth = [0.32, 0.88, 1.85][layer];
      const leaf = layer === 2 && (k === 1 || k === 7) && i % 2 === 0;
      const fall = leaf ? 15 : k === 9 ? 10 : 1.1;
      const span = width + 40;
      const px =
        (i * 0.618034 * span -
          (travel * depth +
            t * (1 + (i % 4)) * breeze[k] * depth +
            Math.sin(t * 0.55 + i) * depth * 4) *
            scale) %
        span;
      const x = ((px + span) % span) - 20;
      const y =
        ((i * 0.414214 * height + t * fall * depth * scale) % (height + 40)) -
        20;
      ctx.globalAlpha =
        weight *
        (leaf ? 0.36 : 0.08 + 0.045 * layer) *
        (0.72 + 0.28 * Math.sin(t * 0.8 + i));
      const r = (leaf ? 3.8 : 0.35 + 0.32 * layer) * scale;
      ctx.beginPath();
      ctx.ellipse(
        x,
        y,
        r,
        leaf ? r * (0.2 + 0.22 * Math.abs(Math.sin(t + i))) : r,
        t * 0.75 + i,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  });
  ctx.restore();
}
