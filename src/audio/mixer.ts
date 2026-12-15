import { read, save, slider } from "../engine/preferences";
import { clamp } from "../engine/world";
export function initMusic(weights: () => number[]) {
  // Original 64-second instrumental loop. No external network resources.
  const score = document.getElementById("score") as HTMLAudioElement,
    musicButton = document.getElementById("music") as HTMLElement,
    volume = slider("audioVolume"),
    musicHint = document.getElementById("musicHint") as HTMLElement;
  const surf = document.getElementById("surf") as HTMLAudioElement;
  let surfPending = false,
    surfBlocked = false;
  const windAudio = document.getElementById("wind") as HTMLAudioElement;
  let windPending = false,
    windBlocked = false;
  function syncWind() {
    const gain =
      Number(volume.value) *
      (0.32 * weights()[4] + 0.48 * weights()[5] + 0.14 * weights()[6]);
    windAudio.volume = clamp(gain);
    if (score.paused || gain < 0.0005) {
      if (!windAudio.paused) windAudio.pause();
      return;
    }
    if (windAudio.paused && !windPending && !windBlocked) {
      windPending = true;
      windAudio
        .play()
        .catch(() => {
          windBlocked = true;
        })
        .finally(() => {
          windPending = false;
        });
    }
  }
  const forestAudio = document.getElementById(
    "forestAudio",
  ) as HTMLAudioElement;
  let forestPending = false,
    forestBlocked = false;
  function syncForest() {
    const gain = Number(volume.value) * 0.42 * weights()[7];
    forestAudio.volume = clamp(gain);
    if (score.paused || gain < 0.0005) {
      if (!forestAudio.paused) forestAudio.pause();
      return;
    }
    if (forestAudio.paused && !forestPending && !forestBlocked) {
      forestPending = true;
      forestAudio
        .play()
        .catch(() => {
          forestBlocked = true;
        })
        .finally(() => {
          forestPending = false;
        });
    }
  }
  const iceAudio = document.getElementById("iceAudio") as HTMLAudioElement;
  let icePending = false,
    iceBlocked = false;
  function syncIce() {
    const gain = Number(volume.value) * 0.55 * weights()[9];
    iceAudio.volume = clamp(gain);
    if (score.paused || gain < 0.0005) {
      if (!iceAudio.paused) iceAudio.pause();
      return;
    }
    if (iceAudio.paused && !icePending && !iceBlocked) {
      icePending = true;
      iceAudio
        .play()
        .catch(() => {
          iceBlocked = true;
        })
        .finally(() => {
          icePending = false;
        });
    }
  }
  function syncSurf() {
    syncWind();
    syncForest();
    syncIce();
    const gain = Number(volume.value) * 0.27 * weights()[3];
    surf.volume = clamp(gain);
    if (score.paused || gain < 0.0005) {
      if (!surf.paused) surf.pause();
      return;
    }
    if (surf.paused && !surfPending && !surfBlocked) {
      surfPending = true;
      surf
        .play()
        .catch(() => {
          surfBlocked = true;
        })
        .finally(() => {
          surfPending = false;
        });
    }
  }
  score.volume = Number(volume.value);
  function syncMusic() {
    const playing = !score.paused && !score.ended;
    musicButton.dataset.playing = String(playing);
    musicButton.setAttribute("aria-pressed", String(playing));
    musicButton.setAttribute("aria-label", playing ? "暂停配乐" : "开启配乐");
    musicButton.title = (playing ? "暂停配乐" : "开启配乐") + " (M)";
    (document.getElementById("musicSlash") as HTMLElement).classList.toggle(
      "hidden",
      playing,
    );
    if (playing) {
      activation.abort();
      musicHint.classList.add("hidden");
    }
  }
  const activation = new AbortController();
  function resumeOnInteraction(event: MouseEvent | KeyboardEvent) {
    if (musicButton.contains(event.target as Node)) return;
    if (
      event instanceof KeyboardEvent &&
      (event.key.toLowerCase() === "m" ||
        event.key === "Escape" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.repeat)
    )
      return;
    if (score.paused) startMusic();
  }
  async function startMusic() {
    surfBlocked = false;
    windBlocked = false;
    forestBlocked = false;
    iceBlocked = false;
    try {
      await score.play();
      syncSurf();
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "NotAllowedError")) return;
      const options = { signal: activation.signal };
      addEventListener("click", resumeOnInteraction, options);
      addEventListener("keydown", resumeOnInteraction, options);
      musicHint.textContent = "点击画面开启配乐";
      musicHint.classList.remove("hidden");
    }
    syncMusic();
  }
  function toggleMusic() {
    save("music", score.paused);
    if (score.paused) {
      startMusic();
    } else {
      activation.abort();
      score.pause();
      musicHint.classList.add("hidden");
      syncMusic();
    }
  }
  musicButton.addEventListener("click", toggleMusic);
  volume.addEventListener("input", () => {
    score.volume = Number(volume.value);
  });
  score.addEventListener("play", syncMusic);
  score.addEventListener("pause", () => {
    syncMusic();
    syncSurf();
  });
  score.addEventListener("error", () => {
    musicHint.textContent = "配乐加载失败";
    musicHint.classList.remove("hidden");
  });
  addEventListener("keydown", (e) => {
    if (
      !(e.target as Element).matches("input,button") &&
      e.key.toLowerCase() === "m"
    ) {
      e.preventDefault();
      toggleMusic();
    }
  });
  // Try immediately and retry on interaction only if autoplay is blocked.
  syncMusic();
  if (read("music") !== "false") startMusic();
  return syncSurf;
}
