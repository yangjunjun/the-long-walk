import { read, save, slider } from "../engine/preferences";
import { soundscape } from "./soundscape";

export function initMusic(weights: () => number[]) {
  const score = document.querySelector<HTMLAudioElement>("#score")!;
  const button = document.querySelector<HTMLButtonElement>("#music")!;
  const hint = document.getElementById("musicHint")!;
  const music = slider("audioVolume"),
    ambient = slider("ambientVolume"),
    feet = slider("stepVolume");
  const layers = ["surf", "wind", "forestAudio", "iceAudio"].map((id) => ({
    element: document.getElementById(id) as HTMLAudioElement,
    bus: null as GainNode | null,
    pending: false,
    blocked: false,
  }));
  let context: AudioContext | undefined,
    graph: ReturnType<typeof soundscape> | undefined;
  // Keep native playback available until the browser permits Web Audio.
  function connect() {
    if (!context || context.state !== "running" || graph) return;
    const c = context;
    graph = soundscape(c);
    c.createMediaElementSource(score).connect(graph.music);
    score.volume = 1;
    for (const layer of layers) {
      layer.bus = c.createGain();
      layer.bus.gain.value = 0;
      c.createMediaElementSource(layer.element)
        .connect(layer.bus)
        .connect(graph.ambient);
      layer.element.volume = 1;
    }
    sync();
  }
  function unlock() {
    if (!window.AudioContext) return;
    try {
      context ??= new AudioContext();
    } catch {
      return; // Native tracks can still play when an audio device is unavailable.
    }
    if (context.state === "running") connect();
    else
      void context
        .resume()
        .then(connect)
        .catch(() => {});
  }
  let fade = 1,
    ended = false;
  function mix() {
    const w = weights();
    const gains = [
      0.27 * w[3] + 0.13 * w[10] + 0.08 * w[11],
      0.32 * w[4] +
        0.48 * w[5] +
        0.14 * w[6] +
        0.11 * w[12] +
        0.28 * w[13] +
        0.36 * w[14] +
        0.12 * w[15],
      0.42 * w[7] + 0.24 * w[15],
      0.55 * w[9],
    ];
    layers.forEach((layer, i) => {
      const audio = layer.element;
      const value = gains[i];
      if (layer.bus)
        layer.bus.gain.setTargetAtTime(
          value,
          layer.bus.context.currentTime,
          0.035,
        );
      else audio.volume = fade * Number(ambient.value) * value;
      if (score.paused || value < 0.0005) {
        if (!audio.paused) audio.pause();
      } else if (audio.paused && !layer.pending && !layer.blocked) {
        layer.pending = true;
        audio
          .play()
          .catch((e) => {
            layer.blocked = e.name === "NotAllowedError";
          })
          .finally(() => {
            layer.pending = false;
          });
      }
    });
  }
  function sync() {
    const playing = !score.paused;
    graph?.volumes(
      playing,
      fade * +music.value,
      fade * +ambient.value,
      fade * +feet.value,
    );
    if (!graph) score.volume = fade * +music.value;
    mix();
    button.dataset.playing = String(playing);
    button.setAttribute("aria-pressed", String(playing));
    const label = playing ? "关闭声音" : "开启声音";
    button.setAttribute("aria-label", label);
    button.title = label + " (M)";
    document.getElementById("musicSlash")!.classList.toggle("hidden", playing);
    if (playing) hint.classList.add("hidden");
  }
  let enabled = read("music") !== "false";
  let blocked = false;
  async function start() {
    blocked = false;
    unlock();
    try {
      await score.play();
    } catch (error) {
      if (!enabled) return;
      blocked =
        error instanceof DOMException && error.name === "NotAllowedError";
      hint.textContent = blocked ? "点击画面开启声音" : "配乐加载失败";
      hint.classList.remove("hidden");
    }
    sync();
  }
  function toggle() {
    if (ended) {
      ended = false;
      fade = 1;
    }
    enabled = score.paused;
    save("music", enabled);
    if (enabled) {
      for (const layer of layers) layer.blocked = false;
      void start();
    } else {
      score.pause();
      blocked = false;
      hint.classList.add("hidden");
      sync();
    }
  }
  function activate(e: MouseEvent | KeyboardEvent) {
    if (ended || !enabled || button.contains(e.target as Node)) return;
    if (
      e instanceof KeyboardEvent &&
      (e.key.toLowerCase() === "m" ||
        e.key === "Escape" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.repeat)
    )
      return;
    if (layers.some((layer) => layer.blocked)) {
      for (const layer of layers) layer.blocked = false;
      mix();
    }
    if (blocked) void start();
    else if (context?.state !== "running") unlock();
  }
  addEventListener("click", activate);
  addEventListener("keydown", activate);
  addEventListener("keydown", (e) => {
    if (
      !e.repeat &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      e.key.toLowerCase() === "m"
    ) {
      e.preventDefault();
      toggle();
    }
  });
  button.addEventListener("click", toggle);
  for (const input of [music, ambient, feet]) {
    const update = () => {
      input.nextElementSibling!.textContent =
        Math.round(+input.value * 100) + "%";
    };
    update();
    input.addEventListener("input", () => {
      update();
      sync();
    });
  }
  score.addEventListener("play", sync);
  score.addEventListener("pause", sync);
  sync();
  if (enabled) void start();
  let previous = weights();
  return {
    fade(value: number) {
      if (fade !== value) {
        fade = value;
        sync();
      }
    },
    finish() {
      ended = true;
      blocked = false;
      score.pause();
      sync();
    },
    resume() {
      if (!ended) return;
      ended = false;
      fade = 1;
      if (enabled) void start();
    },
    tick(time: number) {
      const current = weights();
      if (previous !== current) {
        mix();
        previous = current;
      }
      graph?.tick(
        current,
        time,
        score.currentTime,
        !score.paused && !document.hidden,
      );
    },
  };
}
