import { registerServiceWorker, observeNetworkStatus } from "./pwa.js";
import { setLoading } from "./loading.js";
import { loadTemplate } from "./templates.js";

export async function initAppShell() {
  setLoading(true);
  observeNetworkStatus();
  registerServiceWorker();

  const placeholders = [...document.querySelectorAll("[data-template]")];
  await Promise.all(placeholders.map(async (placeholder) => {
    let html = await loadTemplate(placeholder.dataset.template);
    const userArea = placeholder.dataset.userArea === "participante"
      ? '<button type="button" class="perfil-btn" id="perfilBtn"><span id="perfilAvatarTopo"></span><span class="user-info" id="userInfo"></span></button><button id="logoutBtn">Sair</button>'
      : '<span class="user-info" id="userInfo"></span><button id="logoutBtn">Sair</button>';
    html = html
      .replace("{{USER_AREA}}", userArea)
      .replace("{{NAV_STYLE}}", placeholder.dataset.navHidden === "true" ? ' style="display:none;"' : "");
    placeholder.outerHTML = html;
  }));
}

export function finishAppShell() {
  setLoading(false);
}
