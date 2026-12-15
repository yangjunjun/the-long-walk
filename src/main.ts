import {
  prepareLighting,
  lightWalker,
  wind,
  advanceWind,
  atmosphere,
} from "./scenes/atmosphere";
import "./ui/style.css";
import { read, save, slider } from "./engine/preferences";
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
import { createModes } from "./ui/modes";
import { setupOffline } from "./ui/offline";
import { createStory } from "./ui/story";
import { initMusic } from "./audio/mixer";
let W = 0,
  H = 0,
  dpr = 1,
  scale = 1,
  offset = 0,
  time = 0,
  last = 0,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let sceneTarget = Math.max(
    0,
    scenes.findIndex((s) => s.name === read("scene")),
  ),
  waterTime = 0,
  ready = false;
let sceneWeights = Array.from(scenes, (_, i) => +(i === sceneTarget)),
  sceneFrom = sceneWeights.slice(),
  transitionProgress = 1;
const speed = slider("speed");
const journey = document.querySelector<HTMLButtonElement>("#journey")!;
const capture = document.querySelector<HTMLButtonElement>("#capture")!;
let roaming = read("journey") !== "false",
  elapsed = 0,
  fadeSeconds = 1.8,
  automaticFade = false;
function syncJourney() {
  journey.setAttribute("aria-pressed", String(roaming));
  journey.title = (roaming ? "关闭" : "开启") + "无尽旅途 · 每 4 分钟切换 (J)";
}
syncJourney();
journey.onclick = () => {
  roaming = !roaming;
  elapsed = 0;
  save("journey", roaming);
  syncJourney();
};
const story = createStory(() => sceneTarget);
const picker = createPicker(sceneTarget, (index, automatic) => {
  last = 0;
  story.clear();
  elapsed = 0;
  automaticFade = automatic;
  fadeSeconds = automatic ? 8 : 1.8;
  save("scene", scenes[index].name);
  sceneFrom = sceneWeights.slice();
  sceneTarget = index;
  transitionProgress = 0;
});
const audio = initMusic(() => sceneWeights);
const modes = createModes(setPaused, audio.fade, audio.finish);
setupOffline();
// Repaint the same instant at export resolution without advancing the simulation.
capture.onclick = () => {
  const link = document.createElement("a");
  link.download =
    "孤行-" + scenes[sceneTarget].name + "-" + Date.now() + ".png";
  try {
    dpr = Math.min(3840 / Math.max(W, H), Math.sqrt(8294400 / (W * H)));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    draw();
    canvas.toBlob((blob) => {
      if (!blob) return;
      link.href = URL.createObjectURL(blob);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    });
  } finally {
    resize();
  }
};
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
    else if (kind >= 10) fx.renderFinale(kind, waterTime, i);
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
  lightWalker(sceneWeights, BW / 2 + (W * 0.02) / scale + offset);
  renderWalker(time, wind);
  ctx.restore();
  atmosphere(
    sceneWeights,
    waterTime,
    time * VELOCITY * WALKER_SCALE,
    W,
    H,
    scale,
  );
}
document.addEventListener("visibilitychange", () => {
  last = 0;
});
function tick(t: number) {
  // Keep the audio sequencer ticking during still frames without repainting.
  const idle = paused && (transitionProgress === 1 || automaticFade);
  const interval = idle ? 200 : modes.lowPower() ? 1000 / 30 : 1000 / 60;
  if (document.hidden || (last && t - last < interval - 1)) {
    requestAnimationFrame(tick);
    return;
  }
  const seconds = last ? (t - last) / 1000 : 0;
  const dt = Math.min(seconds, 0.05);
  if (!paused && roaming && !document.hidden) {
    elapsed += seconds;
    if (elapsed >= 240) picker.advance();
  }
  last = document.hidden ? 0 : t;
  const transition = transitionProgress < 1 && (!paused || !automaticFade);
  if (transition) {
    transitionProgress = Math.min(
      1,
      transitionProgress + Math.min(seconds, 0.25) / fadeSeconds,
    );
    if (transitionProgress === 1) story.show();
    const u = smooth(transitionProgress);
    sceneWeights = sceneFrom.map(
      (w, i) => w * (1 - u) + (i === sceneTarget ? u : 0),
    );
  }
  if (!paused) {
    const v = Number(speed.value) * smooth(modes.pace());
    time += dt * v;
    waterTime += dt;
    advanceWind(sceneWeights, waterTime, dt);
    offset = (offset + dt * VELOCITY * v * WALKER_SCALE) % (BW * 2);
  }
  if (!paused || transition) draw();
  audio.tick(time);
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
function setPaused(value: boolean) {
  paused = value;
  last = 0;
  if (!paused) audio.resume();
  sync();
}
function toggle() {
  setPaused(!paused);
  modes.pause(paused);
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
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.key.toLowerCase() === "j") journey.click();
  if (e.key.toLowerCase() === "s") capture.click();
  if ((e.target as Element).matches("input,button")) return;
  if (e.code === "Space") {
    e.preventDefault();
    toggle();
  }
  if (e.key.toLowerCase() === "f") full();
});
async function loadScene(index: number) {
  const scene = scenes[index];
  scene.image.src = scene.src;
  await scene.image.decode();
  prepareLighting(index);
  scene.loaded = true;
}
async function start() {
  // Paint the saved scene first; decode the rest in small batches.
  try {
    await loadScene(sceneTarget);
  } catch (error) {
    if (!sceneTarget) throw error;
    sceneWeights[sceneTarget] = 0;
    sceneTarget = 0;
    sceneWeights[0] = 1;
    await loadScene(0);
    picker.restore(0);
  }
  ready = true;
  capture.disabled = false;
  document.querySelector<HTMLButtonElement>("#modeButton")!.disabled = false;
  resize();
  sync();
  story.show();
  requestAnimationFrame(tick);
  const rest = scenes.map((_, i) => i).filter((i) => i !== sceneTarget);
  for (let i = 0; i < rest.length; i += 3) {
    await Promise.allSettled(rest.slice(i, i + 3).map(loadScene));
  }
  picker.enable();
}
start().catch((e) => {
  console.error(e);
  if (!ready) document.body.textContent = "场景资源加载失败，请重新打开页面。";
  else
    document.getElementById("sceneSwitch")!.title =
      "部分场景加载失败，请联网刷新";
});
