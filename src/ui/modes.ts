import { read, save } from "../engine/preferences";

export function createModes(
  setPaused: (paused: boolean) => void,
  fade: (volume: number) => void,
  finishSound: () => void,
) {
  const panel = document.getElementById("modes")!;
  const trigger = document.getElementById("modeButton")!;
  const timing = document.getElementById("timing")!;
  const remaining = document.getElementById("remaining")!;
  const presets = document.getElementById("presets")!;
  const cancel = document.getElementById("cancelFocus")!;
  const status = document.getElementById("modeStatus")!;
  const ui = document.getElementById("bottomUI")!;
  let deadline = 0,
    frozen = 0,
    timer = 0;
  function note(message: string) {
    status.textContent = message;
    status.getAnimations().forEach((a) => a.cancel());
    status.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.74 }, { opacity: 0 }],
      3500,
    );
  }
  function wallpaper(on: boolean) {
    if (panel.matches(":popover-open")) panel.hidePopover();
    if (on) {
      document.querySelector<HTMLElement>("#mixer:popover-open")?.hidePopover();
      (document.activeElement as HTMLElement)?.blur();
      ui.classList.remove("touch-visible");
    }
    ui.inert = on;
    document.body.classList.toggle("wallpaper", on);
  }
  document.getElementById("wallpaper")!.onclick = () => wallpaper(true);
  document.getElementById("scene")!.addEventListener("click", () => {
    if (ui.inert) wallpaper(false);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ui.inert) wallpaper(false);
    if (
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !e.repeat &&
      e.key.toLowerCase() === "w"
    )
      wallpaper(!ui.inert);
  });
  function reset() {
    clearInterval(timer);
    timer = deadline = frozen = 0;
    timing.hidden = true;
    presets.hidden = false;
    trigger.removeAttribute("data-active");
    trigger.title = "观看模式";
  }
  function update() {
    const left = deadline ? Math.max(0, deadline - Date.now()) : frozen;
    if (!left) {
      reset();
      fade(0);
      finishSound();
      setPaused(true);
      wallpaper(false);
      note("专注结束 · 休息一下吧");
      return;
    }
    const total = Math.ceil(left / 1000);
    const clock = [Math.floor(total / 60), total % 60]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
    remaining.textContent = (deadline ? "还剩 " : "已暂停 ") + clock;
    trigger.title = "专注 · " + remaining.textContent;
    fade(deadline ? Math.min(1, left / 5000) : 1);
  }
  presets.addEventListener("click", (e) => {
    const button = (e.target as HTMLElement).closest("button");
    if (!button) return;
    setPaused(false);
    const minutes = Number(button.dataset.minutes);
    deadline = Date.now() + minutes * 60000;
    timing.hidden = false;
    presets.hidden = true;
    trigger.dataset.active = "true";
    timer = window.setInterval(update, 250);
    update();
    panel.hidePopover();
    trigger.blur();
    note(minutes + " 分钟专注已开始");
  });
  cancel.onclick = () => {
    reset();
    fade(1);
    note("计时已取消");
  };
  document.addEventListener("visibilitychange", () => {
    if (timer) update();
  });
  const efficient = document.querySelector<HTMLInputElement>("#efficient")!;
  efficient.checked = read("efficient") === "true";
  efficient.onchange = () => save("efficient", efficient.checked);
  return {
    pace: () =>
      deadline ? Math.max(0, Math.min(1, (deadline - Date.now()) / 5000)) : 1,
    lowPower: () => efficient.checked || ui.inert,
    pause(paused: boolean) {
      if (!timer) return;
      if (paused && deadline) {
        frozen = Math.max(0, deadline - Date.now());
        deadline = 0;
      } else if (!paused && !deadline) {
        deadline = Date.now() + frozen;
        frozen = 0;
      }
      update();
    },
  };
}
