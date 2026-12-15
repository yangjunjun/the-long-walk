interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}
export function setupOffline() {
  const status = document.getElementById("offlineState")!;
  const install = document.getElementById("install")!;
  addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    install.hidden = false;
    install.onclick = async () => {
      install.hidden = true;
      await (event as InstallEvent).prompt();
    };
  });
  addEventListener("appinstalled", () => {
    install.hidden = true;
  });
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
    status.textContent = "离线功能不可用";
    return;
  }
  const failed = () => {
    status.textContent = "离线保存失败，请联网刷新";
  };
  navigator.serviceWorker
    .register("./sw.js")
    .then((reg) => {
      if (reg.installing)
        reg.installing.addEventListener("statechange", (e) => {
          if ((e.target as ServiceWorker).state === "redundant" && !reg.active)
            failed();
        });
      navigator.serviceWorker.ready.then(() => {
        status.textContent = "已可离线使用";
        const check = () => {
          if (reg.waiting)
            status.textContent = "更新已就绪，关闭全部页面后重开";
        };
        check();
        reg.addEventListener("updatefound", () =>
          reg.installing?.addEventListener("statechange", check),
        );
        reg.installing?.addEventListener("statechange", check);
      });
    })
    .catch(failed);
}
