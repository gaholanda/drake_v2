export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost") return;
  navigator.serviceWorker.register("../service-worker.js").catch((error) => {
    console.error("Falha ao registrar service worker:", error);
  });
}

export function observeNetworkStatus() {
  const update = () => document.documentElement.classList.toggle("is-offline", !navigator.onLine);
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  update();
}
