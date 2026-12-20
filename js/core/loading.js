let overlay;

function ensureOverlay() {
  if (overlay) return overlay;
  overlay = document.createElement("div");
  overlay.className = "app-loading";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.innerHTML = '<span class="app-loading-spinner" aria-hidden="true"></span><span class="app-loading-text">Carregando...</span>';
  document.body.appendChild(overlay);
  return overlay;
}

export function setLoading(isLoading, text = "Carregando...") {
  const element = ensureOverlay();
  element.querySelector(".app-loading-text").textContent = text;
  element.classList.toggle("is-visible", isLoading);
  element.setAttribute("aria-hidden", String(!isLoading));
}

export async function withLoading(asyncFunction, elementOrKey, text = "Carregando...") {
  if (elementOrKey instanceof HTMLElement) elementOrKey.disabled = true;
  setLoading(true, text);
  try {
    return await asyncFunction();
  } finally {
    setLoading(false);
    if (elementOrKey instanceof HTMLElement) elementOrKey.disabled = false;
  }
}
