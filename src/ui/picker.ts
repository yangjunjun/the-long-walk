import { scenes } from "../scenes/catalog";
export function createPicker(
  sceneTarget: number,
  select: (i: number, automatic: boolean) => void,
) {
  let ready = false;
  const sceneSwitch = document.getElementById(
    "sceneSwitch",
  ) as HTMLButtonElement;
  const bottomUI = document.getElementById("bottomUI") as HTMLElement,
    scenePicker = document.getElementById("scenePicker") as HTMLElement,
    scenePanel = document.getElementById("scenePanel") as HTMLElement,
    sceneGrid = document.getElementById("sceneGrid") as HTMLElement;
  sceneSwitch.disabled = true;
  let panelOpen = false;
  function setPanel(open: boolean) {
    panelOpen = !!open;
    scenePicker.classList.toggle("open", panelOpen);
    bottomUI.classList.toggle("open", panelOpen);
    sceneSwitch.setAttribute("aria-expanded", String(panelOpen));
    scenePanel.inert = !panelOpen;
    if (panelOpen) {
      const r = scenePicker.getBoundingClientRect();
      const safe = Math.max(12, Math.min(innerWidth * 0.025, 36));
      const width = Math.min(730, innerWidth - 2 * safe);
      const left = Math.max(
        safe,
        Math.min(r.right - width, innerWidth - safe - width),
      );
      scenePanel.style.left = left - r.left + "px";
      scenePanel.style.right = "auto";
      scenePanel.style.width = width + "px";
    }
  }
  function updateSelection() {
    (document.getElementById("sceneNumber") as HTMLElement).textContent =
      String(sceneTarget + 1).padStart(2, "0") +
      " / " +
      String(scenes.length).padStart(2, "0");
    (document.getElementById("sceneTitle") as HTMLElement).textContent =
      scenes[sceneTarget].name;
    sceneGrid
      .querySelectorAll(".scene-card")
      .forEach((card, i) =>
        card.setAttribute("aria-pressed", String(i === sceneTarget)),
      );
  }
  function changeScene(index?: number, automatic = false) {
    if (index === undefined) {
      index = sceneTarget;
      do {
        index = (index + 1) % scenes.length;
      } while (index !== sceneTarget && !scenes[index].loaded);
    }
    if (
      !ready ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= scenes.length ||
      !scenes[index].loaded ||
      index === sceneTarget
    )
      return;
    sceneTarget = index;
    select(index, automatic);
    updateSelection();
  }
  scenes.forEach((scene, i) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "scene-card";
    card.setAttribute(
      "aria-label",
      String(i + 1).padStart(2, "0") + " " + scene.name,
    );
    card.setAttribute("aria-pressed", String(i === sceneTarget));
    const image = document.createElement("img");
    image.src = scene.thumb;
    image.alt = "";
    image.draggable = false;
    const caption = document.createElement("span");
    caption.className = "card-caption";
    const index = document.createElement("span");
    index.className = "card-index";
    index.textContent = String(i + 1).padStart(2, "0");
    const name = document.createElement("span");
    name.className = "card-name";
    name.textContent = scene.name;
    caption.append(index, name);
    const check = document.createElement("span");
    check.className = "card-check";
    check.setAttribute("aria-hidden", "true");
    check.textContent = "✓";
    card.append(image, caption, check);
    card.addEventListener("click", (e) => {
      changeScene(i);
      if (e.detail === 0) sceneSwitch.focus();
      else card.blur();
      setPanel(false);
    });
    sceneGrid.append(card);
  });
  scenePicker.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && ready) setPanel(true);
  });
  scenePicker.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") {
      if (scenePanel.contains(document.activeElement)) return;
      setPanel(false);
    }
  });
  sceneSwitch.addEventListener("click", (e) => {
    if (!ready) return;
    setPanel(
      e.detail === 0 || matchMedia("(hover: none)").matches ? !panelOpen : true,
    );
    if (e.detail === 0 && panelOpen)
      sceneGrid.querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
  });
  scenePicker.addEventListener("focusout", (e) => {
    if (
      !scenePicker.contains(e.relatedTarget as Node) &&
      !scenePicker.matches(":hover")
    )
      setPanel(false);
  });
  sceneGrid.addEventListener("keydown", (e) => {
    const cards = Array.from(sceneGrid.querySelectorAll("button")),
      i = cards.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const delta = (
      { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 } as Record<
        string,
        number
      >
    )[e.key];
    if (delta !== undefined) {
      e.preventDefault();
      cards[Math.max(0, Math.min(cards.length - 1, i + delta))].focus();
    }
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panelOpen) {
      if (scenePanel.contains(document.activeElement)) sceneSwitch.focus();
      setPanel(false);
      return;
    }
    if (
      !(e.target as Element).matches("input,button") &&
      e.key.toLowerCase() === "n"
    ) {
      e.preventDefault();
      changeScene();
    }
  });
  addEventListener("pointerdown", (e) => {
    if (!bottomUI.contains(e.target as Node)) {
      setPanel(false);
      bottomUI.classList.remove("touch-visible");
      if (bottomUI.contains(document.activeElement))
        (document.activeElement as HTMLElement).blur();
    } else if (e.pointerType === "touch") {
      bottomUI.classList.add("touch-visible");
    }
  });
  addEventListener("resize", () => {
    if (panelOpen) setPanel(true);
  });
  bottomUI.addEventListener("pointerleave", (e) => {
    if (
      e.pointerType === "mouse" &&
      bottomUI.contains(document.activeElement) &&
      !document.activeElement?.matches(":focus-visible")
    )
      (document.activeElement as HTMLElement).blur();
  });
  updateSelection();
  return {
    restore(index: number) {
      sceneTarget = index;
      updateSelection();
    },
    enable() {
      sceneGrid
        .querySelectorAll<HTMLButtonElement>(".scene-card")
        .forEach((card, i) => {
          if (!scenes[i].loaded) {
            card.disabled = true;
            card.title = "场景未加载，请联网刷新";
          }
        });
      ready = true;
      sceneSwitch.disabled = false;
    },
    advance() {
      changeScene(undefined, true);
    },
  };
}
