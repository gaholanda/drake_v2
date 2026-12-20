export function createPagamentosController(ctx) {
  let pagamentos = new Map();
  let pagamentosDisponivel = true;
  let totalParticipantes = 0;

  async function load() {
    try {
      const snapshot = await ctx.getDocs(ctx.collection(ctx.db, "pagamentos"));
      pagamentos = new Map();
      snapshot.forEach((doc) => pagamentos.set(doc.id, doc.data().pago === true));
      pagamentosDisponivel = true;
    } catch (error) {
      console.error(error);
      pagamentosDisponivel = false;
    }
  }

  function atualizarContagem() {
    const element = document.getElementById("contagemPagos");
    if (!pagamentosDisponivel) {
      element.textContent = "Controle de pagamento indisponível: publique as regras novas do Firestore.";
      return;
    }
    const pagos = [...pagamentos.values()].filter(Boolean).length;
    element.innerHTML = `<strong>${pagos} de ${totalParticipantes}</strong> já pagaram`;
  }

  function criarControle(uid) {
    const label = document.createElement("label");
    label.className = "pago-label";
    if (!pagamentosDisponivel) {
      label.textContent = "-";
      return label;
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = pagamentos.get(uid) === true;
    const text = document.createElement("span");
    const atualizarVisual = () => {
      text.textContent = checkbox.checked ? "Pago" : "Não";
      label.classList.toggle("sim", checkbox.checked);
    };
    atualizarVisual();

    checkbox.addEventListener("change", async () => {
      checkbox.disabled = true;
      try {
        await ctx.setDoc(ctx.doc(ctx.db, "pagamentos", uid), {
          pago: checkbox.checked,
          atualizadoEm: ctx.Timestamp.now()
        });
        pagamentos.set(uid, checkbox.checked);
        atualizarVisual();
        atualizarContagem();
      } catch (error) {
        console.error(error);
        checkbox.checked = !checkbox.checked;
        ctx.showGlobalMessage("Erro ao salvar pagamento: " + error.message, "error");
      } finally {
        checkbox.disabled = false;
      }
    });

    label.append(checkbox, text);
    return label;
  }

  return {
    load,
    criarControle,
    atualizarContagem,
    setTotal: (total) => { totalParticipantes = total; },
    getPagamentos: () => pagamentos,
    isDisponivel: () => pagamentosDisponivel
  };
}
