let timer = null;

export function showGlobalMessage(message, type = "") {
  const element = document.getElementById("globalMessage");
  if (!element) return;
  clearTimeout(timer);
  element.textContent = message;
  element.className = type;
  if (message) {
    timer = setTimeout(() => {
      element.textContent = "";
      element.className = "";
    }, 9000);
  }
}

export function traduzirErroAuth(error) {
  const code = error?.code || "";
  if (code === "auth/email-already-in-use") return "Já existe uma conta com esse email.";
  if (code === "auth/invalid-email") return "Email inválido.";
  if (code === "auth/weak-password") return "Senha muito fraca (mínimo 6 caracteres).";
  return error?.message || "Erro desconhecido.";
}
