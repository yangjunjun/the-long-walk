import { read, save } from "../engine/preferences";
import { scenes } from "../scenes/catalog";

export function createStory(current: () => number) {
  const line = document.getElementById("story")!;
  const toggle = document.querySelector<HTMLInputElement>("#showStory")!;
  toggle.checked = read("story") !== "false";
  let animation: Animation | undefined;
  function clear() {
    animation?.cancel();
    line.textContent = "";
  }
  function show() {
    clear();
    if (!toggle.checked) return;
    line.textContent = scenes[current()].line;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    animation = line.animate(
      reduced
        ? [{ opacity: 0.9 }, { opacity: 0.9 }]
        : [
            { opacity: 0 },
            { opacity: 0.92, offset: 0.22 },
            { opacity: 0.92, offset: 0.68 },
            { opacity: 0 },
          ],
      { delay: 450, duration: 7800, easing: "ease-in-out" },
    );
    animation.onfinish = () => {
      line.textContent = "";
    };
  }
  toggle.onchange = () => {
    save("story", toggle.checked);
    show();
  };
  addEventListener("keydown", (e) => {
    if (
      e.key.toLowerCase() === "t" &&
      !e.repeat &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey
    )
      toggle.click();
  });
  return { show, clear };
}
