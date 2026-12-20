export function createBonusController(ctx) {
      const formBonus = document.getElementById("formBonus");
      const bonusSalvarBtn = document.getElementById("bonusSalvarBtn");
      const bonusCancelarBtn = document.getElementById("bonusCancelarBtn");
      const listaBonusAdmin = document.getElementById("listaBonusAdmin");
      let bonusEditandoId = null;
      let bonusPerguntasAdmin = [];

      // Compara respostas ignorando maiúsculas, acentos e espaços extras.
      function normalizarResposta(v) {
        return String(v ?? "")
          .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
          .toLowerCase().replace(/\s+/g, " ").trim();
      }

      function lerPontosBonus(v) {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 500 ? n : null;
      }

      function limparFormBonus() {
        formBonus.reset();
        document.getElementById("bonusPontosInput").value = 50;
        bonusEditandoId = null;
        bonusSalvarBtn.textContent = "Adicionar";
        bonusCancelarBtn.style.display = "none";
      }

      bonusCancelarBtn.addEventListener("click", limparFormBonus);

      formBonus.addEventListener("submit", async (e) => {
        e.preventDefault();
        const texto = document.getElementById("bonusTexto").value.trim();
        const tipo = document.getElementById("bonusTipo").value === "texto" ? "texto" : "time";
        const pontos = lerPontosBonus(document.getElementById("bonusPontosInput").value);
        const prazoValor = document.getElementById("bonusPrazo").value;
        const prazoData = new Date(prazoValor);

        if (!texto) return ctx.showGlobalMessage("Escreva a pergunta.", "error");
        if (pontos === null) return ctx.showGlobalMessage("Pontos deve ser um número inteiro de 1 a 500.", "error");
        if (!prazoValor || isNaN(prazoData.getTime())) return ctx.showGlobalMessage("Informe o prazo para responder.", "error");

        const dados = { texto, tipo, pontos, prazo: ctx.Timestamp.fromDate(prazoData) };
        bonusSalvarBtn.disabled = true;
        try {
          if (bonusEditandoId) {
            await ctx.updateDoc(ctx.doc(ctx.db, "bonusPerguntas", bonusEditandoId), dados);
            // Se os pontos mudaram, atualiza quem já foi marcado como acerto.
            const respostas = await ctx.getDocs(ctx.query(ctx.collection(ctx.db, "bonusRespostas"), ctx.where("perguntaId", "==", bonusEditandoId)));
            await Promise.all(respostas.docs
              .filter((r) => r.data().acertou === true && r.data().pontos !== pontos)
              .map((r) => ctx.updateDoc(r.ref, { pontos })));
            ctx.showGlobalMessage("Pergunta atualizada.", "success");
          } else {
            await ctx.addDoc(ctx.collection(ctx.db, "bonusPerguntas"), dados);
            ctx.showGlobalMessage("Pergunta bônus adicionada.", "success");
          }
          limparFormBonus();
          loadBonusAdmin();
        } catch (err) {
          console.error(err);
          ctx.showGlobalMessage("Erro ao salvar pergunta: " + err.message, "error");
        } finally {
          bonusSalvarBtn.disabled = false;
        }
      });

      async function loadBonusAdmin() {
        const vazio = document.getElementById("bonusAdminEmptyMsg");
        try {
          const [perguntasSnap, respostasSnap, usersSnap] = await Promise.all([
            ctx.getDocs(ctx.collection(ctx.db, "bonusPerguntas")),
            ctx.getDocs(ctx.collection(ctx.db, "bonusRespostas")),
            ctx.getDocs(ctx.collection(ctx.db, "users"))
          ]);
          const nomes = new Map();
          usersSnap.forEach((d) => nomes.set(d.id, d.data().nome || d.data().email || "Participante"));

          const respostasPorPergunta = new Map();
          respostasSnap.forEach((d) => {
            const r = { id: d.id, ...d.data() };
            if (!respostasPorPergunta.has(r.perguntaId)) respostasPorPergunta.set(r.perguntaId, []);
            respostasPorPergunta.get(r.perguntaId).push(r);
          });

          bonusPerguntasAdmin = perguntasSnap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => ctx.dataHoraMs(a.prazo) - ctx.dataHoraMs(b.prazo));

          listaBonusAdmin.innerHTML = "";
          vazio.style.display = bonusPerguntasAdmin.length === 0 ? "block" : "none";
          vazio.textContent = "Nenhuma pergunta bônus cadastrada ainda.";

          bonusPerguntasAdmin.forEach((p) => {
            listaBonusAdmin.appendChild(criarCardBonusAdmin(p, respostasPorPergunta.get(p.id) || [], nomes));
          });
        } catch (err) {
          console.error(err);
          listaBonusAdmin.innerHTML = "";
          vazio.style.display = "block";
          vazio.textContent = "Não foi possível carregar o bônus. Publique as regras novas do Firestore (firestore.rules) e recarregue a página.";
        }
      }

      function criarCardBonusAdmin(p, respostas, nomes) {
        const card = document.createElement("div");
        card.className = "bonus-admin-card";
        const encerrada = ctx.dataHoraMs(p.prazo) <= Date.now();
        const corrigidas = respostas.filter((r) => typeof r.pontos === "number").length;
        const acertos = respostas.filter((r) => r.acertou === true).length;

        let statusBadge;
        if (!encerrada) statusBadge = '<span class="badge ok">Aberta</span>';
        else if (respostas.length > 0 && corrigidas === respostas.length) statusBadge = `<span class="badge admin">Corrigida · ${acertos} acerto${acertos === 1 ? "" : "s"}</span>`;
        else statusBadge = '<span class="badge pending">Encerrada · falta corrigir</span>';

        card.innerHTML = `
          <div class="bonus-admin-topo">
            <div>
              <div class="bonus-admin-texto">${ctx.escapeHtml(p.texto)}</div>
              <div class="bonus-admin-info">
                ${p.tipo === "texto" ? "Texto livre" : "Escolher um time"} · ${ctx.escapeHtml(p.pontos)} pts ·
                prazo ${ctx.formatDataHora(p.prazo)} · ${respostas.length} resposta${respostas.length === 1 ? "" : "s"}
              </div>
              <div style="margin-top:6px;">${statusBadge}</div>
            </div>
            <div class="bonus-admin-acoes">
              <button type="button" class="acao-btn" data-corrigir>${encerrada ? "Corrigir" : "Ver respostas"}</button>
              <button type="button" class="edit-participante-btn" data-editar>Editar</button>
              <button type="button" class="delete-participante-btn" data-excluir>Excluir</button>
            </div>
          </div>
          <div class="bonus-correcao" data-correcao hidden></div>
        `;

        card.querySelector("[data-editar]").addEventListener("click", () => {
          bonusEditandoId = p.id;
          document.getElementById("bonusTexto").value = p.texto || "";
          document.getElementById("bonusTipo").value = p.tipo === "texto" ? "texto" : "time";
          document.getElementById("bonusPontosInput").value = p.pontos;
          document.getElementById("bonusPrazo").value = toDatetimeLocalValue(p.prazo);
          bonusSalvarBtn.textContent = "Salvar alterações";
          bonusCancelarBtn.style.display = "inline-block";
          formBonus.scrollIntoView({ behavior: "smooth", block: "center" });
        });

        card.querySelector("[data-excluir]").addEventListener("click", async () => {
          if (!confirm(`Excluir a pergunta "${p.texto}" e todas as ${respostas.length} respostas? Essa ação não pode ser desfeita.`)) return;
          try {
            await Promise.all(respostas.map((r) => ctx.deleteDoc(ctx.doc(ctx.db, "bonusRespostas", r.id))));
            await ctx.deleteDoc(ctx.doc(ctx.db, "bonusPerguntas", p.id));
            if (bonusEditandoId === p.id) limparFormBonus();
            ctx.showGlobalMessage("Pergunta excluída.", "success");
            loadBonusAdmin();
          } catch (err) {
            console.error(err);
            ctx.showGlobalMessage("Erro ao excluir pergunta: " + err.message, "error");
          }
        });

        const area = card.querySelector("[data-correcao]");
        card.querySelector("[data-corrigir]").addEventListener("click", () => {
          area.hidden = !area.hidden;
          if (!area.hidden && !area.dataset.montado) {
            montarCorrecao(area, p, respostas, nomes, encerrada);
            area.dataset.montado = "1";
          }
        });

        return card;
      }

      function montarCorrecao(area, p, respostas, nomes, encerrada) {
        if (respostas.length === 0) {
          area.innerHTML = `<div class="empty-msg">Ninguém respondeu ainda.</div>`;
          return;
        }
        const ordenadas = [...respostas].sort((a, b) =>
          (nomes.get(a.userId) || "").localeCompare(nomes.get(b.userId) || "", "pt-BR"));

        area.innerHTML = `
          ${encerrada ? `
            <div class="bonus-correcao-topo">
              <input type="text" data-correta placeholder="Resposta certa (ex.: Palmeiras)">
              <button type="button" class="acao-btn" data-marcar>Marcar quem respondeu igual</button>
            </div>` : `<p class="texto-ajuda" style="margin:0 0 8px;">A pergunta ainda está aberta: a correção fica liberada depois do prazo.</p>`}
          <div class="table-scroll">
            <table>
              <thead><tr><th>Participante</th><th>Resposta</th><th>Acertou?</th></tr></thead>
              <tbody>
                ${ordenadas.map((r) => `
                  <tr>
                    <td>${ctx.escapeHtml(nomes.get(r.userId) || "Participante")}</td>
                    <td>${ctx.escapeHtml(r.resposta)}</td>
                    <td><label class="pago-label"><input type="checkbox" data-resposta-id="${ctx.escapeHtml(r.id)}"
                      ${r.acertou === true ? "checked" : ""} ${encerrada ? "" : "disabled"}> <span>${ctx.escapeHtml(p.pontos)} pts</span></label></td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
          ${encerrada ? `<div style="margin-top:12px; text-align:right;"><button type="button" class="acao-btn cheio" data-salvar-correcao>Salvar correção</button></div>` : ""}
        `;

        if (!encerrada) return;

        area.querySelector("[data-marcar]").addEventListener("click", () => {
          const correta = normalizarResposta(area.querySelector("[data-correta]").value);
          if (!correta) return ctx.showGlobalMessage("Digite a resposta certa primeiro.", "error");
          let marcados = 0;
          ordenadas.forEach((r) => {
            const cb = area.querySelector(`[data-resposta-id="${CSS.escape(r.id)}"]`);
            cb.checked = normalizarResposta(r.resposta) === correta;
            if (cb.checked) marcados++;
          });
          ctx.showGlobalMessage(`${marcados} resposta${marcados === 1 ? "" : "s"} marcada${marcados === 1 ? "" : "s"} como certa${marcados === 1 ? "" : "s"}. Confira e clique em "Salvar correção".`, "success");
        });

        const salvarBtn = area.querySelector("[data-salvar-correcao]");
        salvarBtn.addEventListener("click", async () => {
          salvarBtn.disabled = true;
          try {
            const pontosPergunta = lerPontosBonus(p.pontos) ?? 0;
            await Promise.all(ordenadas.map((r) => {
              const acertou = area.querySelector(`[data-resposta-id="${CSS.escape(r.id)}"]`).checked;
              return ctx.updateDoc(ctx.doc(ctx.db, "bonusRespostas", r.id), { acertou, pontos: acertou ? pontosPergunta : 0 });
            }));
            ctx.showGlobalMessage("Correção salva. Os pontos já entram no ranking geral.", "success");
            loadBonusAdmin();
          } catch (err) {
            console.error(err);
            ctx.showGlobalMessage("Erro ao salvar correção: " + err.message, "error");
            salvarBtn.disabled = false;
          }
        });
      }

      

  return { load: loadBonusAdmin };
}
