const indicator = document.querySelector("#status"),
  checkButton = document.querySelector("#check");
document.querySelector("#version").textContent =
  "Cubitos Offline · v" + VERSION;
async function enableOffline() {
  const reg = await navigator.serviceWorker.register("./sw.js", {
    updateViaCache: "none",
  });
  const show = () =>
    (indicator.textContent = reg.waiting
      ? "Update downloaded. Close all game tabs and reopen."
      : reg.active
        ? "Offline ready"
        : "Downloading game…");
  function watch() {
    const worker = reg.installing;
    if (worker)
      worker.addEventListener("statechange", () => {
        if (worker.state === "redundant")
          indicator.textContent = "Download failed. Retry online.";
        else setTimeout(show, 50);
      });
  }
  reg.addEventListener("updatefound", watch);
  watch();
  show();
  navigator.serviceWorker.ready.then(show);
  checkButton.onclick = async () => {
    indicator.textContent = "Checking…";
    try {
      await reg.update();
      show();
    } catch {
      indicator.textContent =
        "Cannot check now. Reconnect to check for updates.";
    }
  };
}
enableOffline().catch(() => {
  indicator.textContent = "Offline cache unavailable. Use HTTPS or localhost.";
  checkButton.hidden = true;
});
