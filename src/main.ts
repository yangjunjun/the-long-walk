import "./ui/style.css";
import {
  canvas,
  ctx,
  BW,
  BH,
  FLOOR,
  VELOCITY,
  WALKER_SCALE,
  smooth,
} from "./engine/world";
import { scenes } from "./scenes/catalog";
import * as fx from "./scenes/effects";
import { renderWalker } from "./character/walker";
import { createPicker } from "./ui/picker";
import { initMusic } from "./audio/mixer";
let W = 0,
  H = 0,
  dpr = 1,
  scale = 1,
  offset = 0,
  time = 0,
  last = 0,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let sceneTarget = 0,
  waterTime = 0,
  ready = false;
let sceneWeights = Array.from(scenes, (_, i) => +(i === 0)),
  sceneFrom = sceneWeights.slice(),
  transitionProgress = 1;
const enablePicker = createPicker((index) => {
  sceneFrom = sceneWeights.slice();
  sceneTarget = index;
  transitionProgress = 0;
});
const syncSurf = initMusic(() => sceneWeights);
const speed = document.getElementById("speed") as HTMLInputElement;
function resize() {
  W = innerWidth;
  H = innerHeight;
  dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  scale = H / BH;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (ready) draw();
}
addEventListener("resize", resize);
function drawBackground(image: HTMLImageElement, alpha: number, kind: number) {
  if (alpha <= 0) return;
  const tile = BW * scale,
    camera = BW / 2 - W / (2 * scale) + offset,
    first = Math.floor(camera / BW),
    left = (first * BW - camera) * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = first, x = left; x < W; i++, x += tile) {
    ctx.save();
    ctx.translate(x + (i % 2 !== 0 ? tile : 0), 0);
    ctx.scale(i % 2 !== 0 ? -scale : scale, scale);
    ctx.drawImage(image, 0, 0, BW, BH);
    if (kind === 1) fx.renderWater(waterTime, i);
    else if (kind === 2) fx.renderStatues(waterTime, i);
    else if (kind === 3) fx.renderSea(waterTime, i);
    else if (kind === 4) fx.renderCity(waterTime, i);
    else if (kind === 5) fx.renderDesert(waterTime, i);
    else if (kind === 6) fx.renderLibrary(waterTime, i);
    else if (kind === 7) fx.renderForest(waterTime, i);
    else if (kind === 8) fx.renderSpace(waterTime, i);
    else if (kind === 9) fx.renderIce(waterTime, i);
    ctx.restore();
  }
  ctx.restore();
}
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#100f0e";
  ctx.fillRect(0, 0, W, H);
  let sum = 0;
  for (let i = 0; i < scenes.length; i++) {
    const w = sceneWeights[i];
    if (w > 0) {
      sum += w;
      drawBackground(scenes[i].image, w / sum, i);
    }
  }
  // Slow concealed gait: only shoes and slight fabric movement are visible.
  // All distances are in original artwork pixels. The camera and the gait share
  // the same world velocity, so a planted foot stays fixed relative to the floor.
  const footY = FLOOR * scale;
  ctx.save();
  ctx.translate(W * 0.52, footY);
  ctx.scale(scale * WALKER_SCALE, scale * WALKER_SCALE);
  // Keep the original walker; subtle illumination changes only in the statue hall.
  if (sceneWeights[2] > 0.001) {
    const world = BW / 2 + (W * 0.02) / scale + offset;
    let x = ((world % (2 * BW)) + 2 * BW) % (2 * BW);
    if (x > BW) x = 2 * BW - x;
    const light = Math.max(
      Math.exp(-(((x - 400) / 125) ** 2)),
      Math.exp(-(((x - 1010) / 105) ** 2)),
      Math.exp(-(((x - 1620) / 125) ** 2)),
    );
    ctx.filter = `brightness(${1 + sceneWeights[2] * (0.14 * light - 0.08)})`;
  }
  if (sceneWeights[3] > 0.001)
    ctx.filter = `saturate(${1 - 0.44 * sceneWeights[3]}) brightness(${1 + 0.045 * sceneWeights[3]})`;
  if (sceneWeights[9] > 0.001)
    ctx.filter = `saturate(${1 - 0.33 * sceneWeights[9]}) brightness(${1 - 0.06 * sceneWeights[9]})`;
  renderWalker(time);
  ctx.restore();
  // Subtle warm dust crossing the hall, without distracting from the central figure.
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const px =
      (((((Math.sin(i * 127.1) * 43758.5) % 1) + 1) % 1) * W +
        time * (3 + (i % 4))) %
      W;
    const py =
      (((((Math.cos(i * 43.7) * 21931.7) % 1) + 1) % 1) * H * 0.81 +
        time * (0.6 + (i % 3))) %
      (H * 0.81);
    ctx.globalAlpha = 0.06 + 0.09 * (0.5 + 0.5 * Math.sin(time * 0.7 + i));
    ctx.fillStyle =
      sceneWeights[9] > 0.5
        ? "#d6edf6"
        : sceneWeights[8] > 0.5
          ? "#cad7ff"
          : sceneWeights[7] > 0.5
            ? "#e0e9ae"
            : sceneWeights[6] > 0.5
              ? "#e8d3a7"
              : sceneWeights[5] > 0.5
                ? "#d3a477"
                : sceneWeights[4] > 0.5
                  ? "#c4c9b6"
                  : sceneWeights[3] > 0.5
                    ? "#b9d7e0"
                    : sceneWeights[1] > 0.5
                      ? "#dce4bb"
                      : sceneWeights[2] > 0.5
                        ? "#ddc9a5"
                        : "#f4c28d";
    ctx.beginPath();
    ctx.arc(
      px,
      py,
      (0.35 + (i % 3) * 0.16) * Math.min(1.4, scale),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}
function tick(t: number) {
  let dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
  last = t;
  let transition = transitionProgress < 1;
  if (transition) {
    transitionProgress = Math.min(1, transitionProgress + dt / 1.8);
    const u = smooth(transitionProgress);
    sceneWeights = sceneFrom.map(
      (w, i) => w * (1 - u) + (i === sceneTarget ? u : 0),
    );
  }
  if (!paused) {
    let v = Number(speed.value);
    time += dt * v;
    waterTime += dt;
    offset = (offset + dt * VELOCITY * v * WALKER_SCALE) % (BW * 2);
  }
  if (!paused || transition) draw();
  syncSurf();
  requestAnimationFrame(tick);
}
function sync() {
  (document.getElementById("pauseIcon") as HTMLElement).classList.toggle(
    "hidden",
    paused,
  );
  (document.getElementById("playIcon") as HTMLElement).classList.toggle(
    "hidden",
    !paused,
  );
  (document.getElementById("play") as HTMLElement).setAttribute(
    "aria-label",
    paused ? "播放" : "暂停",
  );
}
function toggle() {
  paused = !paused;
  sync();
}
(document.getElementById("play") as HTMLElement).onclick = toggle;
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen)
      await document.documentElement.requestFullscreen();
  } catch (e) {
    console.warn(e);
  }
}
(document.getElementById("full") as HTMLElement).onclick = full;
if (!document.fullscreenEnabled)
  (document.getElementById("full") as HTMLElement).style.display = "none";
addEventListener("keydown", (e) => {
  if ((e.target as Element).matches("input,button")) return;
  if (e.code === "Space") {
    e.preventDefault();
    toggle();
  }
  if (e.key.toLowerCase() === "f") full();
});
Promise.all(scenes.map((s) => s.image.decode()))
  .then(() => {
    ready = true;
    enablePicker();
    resize();
    sync();
    draw();
    requestAnimationFrame(tick);
  })
  .catch((e) => {
    console.error(e);
    document.body.textContent = "场景资源加载失败，请重新打开页面。";
  });
