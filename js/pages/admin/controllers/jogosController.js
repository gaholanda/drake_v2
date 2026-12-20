import { formatDataHora, dataHoraMs, toDatetimeLocalValue } from "../../../core/date.js";
import { slugTime, iniciaisTime, corTime } from "../../../features/teams.js";
export function createJogosController(ctx) {
      const formJogo = document.getElementById("formJogo");
      const listaJogosProximos = document.getElementById("listaJogosProximos");
      const listaJogosAguardando = document.getElementById("listaJogosAguardando");
      const listaJogosFinalizados = document.getElementById("listaJogosFinalizados");
      const jogosProximosEmptyMsg = document.getElementById("jogosProximosEmptyMsg");
      const jogosAguardandoEmptyMsg = document.getElementById("jogosAguardandoEmptyMsg");
      const jogosFinalizadosEmptyMsg = document.getElementById("jogosFinalizadosEmptyMsg");
      const contagemJogosProximos = document.getElementById("contagemJogosProximos");
      const contagemJogosAguardando = document.getElementById("contagemJogosAguardando");
      const contagemJogosFinalizados = document.getElementById("contagemJogosFinalizados");

      // Rodada: número de 1 a 99. Aceita "3" ou "Rodada 3". Vazio → null.
      // Retorna undefined se o valor estiver preenchido mas for inválido.
      function lerRodada(valor) {
        const v = String(valor ?? "").trim();
        if (v === "") return null;
        const m = v.match(/^(?:rodada\s*)?(\d{1,2})$/i);
        if (!m) return undefined;
        const n = parseInt(m[1], 10);
        return n >= 1 ? n : undefined;
      }

      async function salvarJogo(docId, { timeCasa, timeFora, dataHora, rodada, placarCasa, placarFora }) {
        const updateData = { timeCasa, timeFora, dataHora, rodada };
        const temPlacar = placarCasa !== null && placarFora !== null;
        if (temPlacar) {
          updateData.placarCasa = placarCasa;
          updateData.placarFora = placarFora;
          updateData.finalizado = true;
        }

        await ctx.updateDoc(ctx.doc(ctx.db, "jogos", docId), updateData);

        if (temPlacar) {
          // Calcula e grava a pontuação de cada palpite feito para esse jogo
          const palpitesRef = ctx.collection(ctx.db, "palpites");
          const palpitesQuery = ctx.query(palpitesRef, ctx.where("gameId", "==", docId));
          const palpitesSnap = await ctx.getDocs(palpitesQuery);

          await Promise.all(palpitesSnap.docs.map((p) => {
            const palpite = p.data();
            const resultado = ctx.calcularPontuacaoPalpite(
              { casa: placarCasa, fora: placarFora },
              { casa: palpite.placarCasa, fora: palpite.placarFora }
            );
            return ctx.updateDoc(p.ref, resultado);
          }));
        }
      }

      function criarLinhaJogo(docId, data, editing) {
        const tr = document.createElement("tr");
        const placar = data.finalizado
          ? `${ctx.escapeHtml(data.placarCasa)} x ${ctx.escapeHtml(data.placarFora)}`
          : "Pendente";

        if (!editing) {
          tr.innerHTML = `
            <td><input type="checkbox" class="jogo-checkbox" data-id="${docId}"></td>
            <td>${data.rodada ? ctx.escapeHtml(data.rodada) : "-"}</td>
            <td>${ctx.escapeHtml(data.timeCasa)}</td>
            <td>${ctx.escapeHtml(data.timeFora)}</td>
            <td>${formatDataHora(data.dataHora)}</td>
            <td>${placar}</td>
            <td>
              <button type="button" class="edit-jogo-btn">Editar</button>
              <button type="button" class="delete-jogo-btn">Excluir</button>
            </td>
          `;

          tr.querySelector(".edit-jogo-btn").addEventListener("click", () => {
            tr.replaceWith(criarLinhaJogo(docId, data, true));
          });

          const deleteBtn = tr.querySelector(".delete-jogo-btn");
          deleteBtn.addEventListener("click", async () => {
            const confirmado = confirm(
              `Excluir o jogo ${data.timeCasa} x ${data.timeFora}? Os palpites já feitos para esse jogo também serão excluídos. Essa ação não pode ser desfeita.`
            );
            if (!confirmado) return;

            deleteBtn.disabled = true;
            try {
              const palpitesRef = ctx.collection(ctx.db, "palpites");
              const palpitesQuery = ctx.query(palpitesRef, ctx.where("gameId", "==", docId));
              const palpitesSnap = await ctx.getDocs(palpitesQuery);
              await Promise.all(palpitesSnap.docs.map((p) => ctx.deleteDoc(p.ref)));

              await ctx.deleteDoc(ctx.doc(ctx.db, "jogos", docId));
              ctx.showGlobalMessage("Jogo e palpites relacionados excluídos com sucesso.", "success");
              loadJogos();
            } catch (err) {
              console.error(err);
              ctx.showGlobalMessage("Erro ao excluir jogo: " + err.message, "error");
              deleteBtn.disabled = false;
            }
          });

          return tr;
        }

        tr.innerHTML = `
          <td></td>
          <td><input type="number" min="1" max="99" step="1" class="placar-input" data-campo="rodada" value="${data.rodada ? ctx.escapeHtml(data.rodada) : ""}"></td>
          <td><input type="text" class="edit-input" data-campo="timeCasa" value="${ctx.escapeHtml(data.timeCasa)}"></td>
          <td><input type="text" class="edit-input" data-campo="timeFora" value="${ctx.escapeHtml(data.timeFora)}"></td>
          <td><input type="datetime-local" class="edit-input" data-campo="dataHora" value="${toDatetimeLocalValue(data.dataHora)}"></td>
          <td>
            <input type="number" min="0" max="99" step="1" class="placar-input" data-placar-casa value="${data.finalizado ? ctx.escapeHtml(data.placarCasa) : ""}">
            x
            <input type="number" min="0" max="99" step="1" class="placar-input" data-placar-fora value="${data.finalizado ? ctx.escapeHtml(data.placarFora) : ""}">
          </td>
          <td>
            <button type="button" class="save-edit-btn">Salvar</button>
            <button type="button" class="cancel-edit-btn">Cancelar</button>
          </td>
        `;

        const inputCasa = tr.querySelector('[data-campo="timeCasa"]');
        const inputFora = tr.querySelector('[data-campo="timeFora"]');
        const inputDataHora = tr.querySelector('[data-campo="dataHora"]');
        const inputRodada = tr.querySelector('[data-campo="rodada"]');
        const inputPlacarCasa = tr.querySelector('[data-placar-casa]');
        const inputPlacarFora = tr.querySelector('[data-placar-fora]');
        const saveBtn = tr.querySelector(".save-edit-btn");
        const cancelBtn = tr.querySelector(".cancel-edit-btn");

        cancelBtn.addEventListener("click", () => {
          tr.replaceWith(criarLinhaJogo(docId, data, false));
        });

        saveBtn.addEventListener("click", async () => {
          const timeCasa = inputCasa.value.trim();
          const timeFora = inputFora.value.trim();
          const dataHoraValor = inputDataHora.value;

          if (!timeCasa || !timeFora || !dataHoraValor) {
            ctx.showGlobalMessage("Preencha time da casa, visitante e data/hora.", "error");
            return;
          }

          const dataHoraDate = new Date(dataHoraValor);
          if (isNaN(dataHoraDate.getTime())) {
            ctx.showGlobalMessage("Data/hora inválida.", "error");
            return;
          }

          const rodada = lerRodada(inputRodada.value);
          if (rodada === undefined) {
            ctx.showGlobalMessage("Rodada inválida: use um número de 1 a 99 ou deixe em branco.", "error");
            return;
          }

          const placarCasaVal = inputPlacarCasa.value;
          const placarForaVal = inputPlacarFora.value;
          const algumPlacarPreenchido = placarCasaVal !== "" || placarForaVal !== "";
          const ambosPlacaresPreenchidos = placarCasaVal !== "" && placarForaVal !== "";

          if (algumPlacarPreenchido && !ambosPlacaresPreenchidos) {
            ctx.showGlobalMessage("Preencha o placar dos dois times ou deixe os dois em branco.", "error");
            return;
          }

          let placarCasa = null;
          let placarFora = null;
          if (ambosPlacaresPreenchidos) {
            placarCasa = ctx.lerPlacar(placarCasaVal);
            placarFora = ctx.lerPlacar(placarForaVal);
            if (placarCasa === null || placarFora === null) {
              ctx.showGlobalMessage("Placar inválido: use números inteiros de 0 a 99.", "error");
              return;
            }
          }

          saveBtn.disabled = true;
          try {
            await salvarJogo(docId, {
              timeCasa,
              timeFora,
              dataHora: ctx.Timestamp.fromDate(dataHoraDate),
              rodada,
              placarCasa,
              placarFora
            });
            ctx.showGlobalMessage(
              ambosPlacaresPreenchidos ? "Jogo e resultado salvos com sucesso." : "Jogo atualizado com sucesso.",
              "success"
            );
            loadJogos();
          } catch (err) {
            console.error(err);
            ctx.showGlobalMessage("Erro ao atualizar jogo: " + err.message, "error");
            saveBtn.disabled = false;
          }
        });

        return tr;
      }

      async function loadJogos() {
        const jogosRef = ctx.collection(ctx.db, "jogos");
        let snapshot;
        try {
          snapshot = await ctx.getDocs(ctx.query(jogosRef, ctx.orderBy("dataHora", "asc")));
        } catch (err) {
          snapshot = await ctx.getDocs(jogosRef);
        }

        // Reordena no cliente como garantia, mesmo se a query acima cair no fallback sem orderBy.
        const docsOrdenados = [...snapshot.docs].sort(
          (a, b) => dataHoraMs(a.data().dataHora) - dataHoraMs(b.data().dataHora)
        );

        const agoraMs = Date.now();
        const docsProximos = docsOrdenados.filter(
          (docSnap) => !docSnap.data().finalizado && dataHoraMs(docSnap.data().dataHora) >= agoraMs
        );
        const docsAguardando = docsOrdenados
          .filter((docSnap) => !docSnap.data().finalizado && dataHoraMs(docSnap.data().dataHora) < agoraMs)
          .reverse();
        const docsFinalizados = docsOrdenados.filter((docSnap) => docSnap.data().finalizado).reverse();

        listaJogosProximos.innerHTML = "";
        listaJogosAguardando.innerHTML = "";
        listaJogosFinalizados.innerHTML = "";
        jogosProximosEmptyMsg.style.display = docsProximos.length === 0 ? "block" : "none";
        jogosAguardandoEmptyMsg.style.display = docsAguardando.length === 0 ? "block" : "none";
        jogosFinalizadosEmptyMsg.style.display = docsFinalizados.length === 0 ? "block" : "none";
        contagemJogosProximos.textContent = `(${docsProximos.length})`;
        contagemJogosAguardando.textContent = `(${docsAguardando.length})`;
        contagemJogosFinalizados.textContent = `(${docsFinalizados.length})`;

        const selecionarTodosJogosCb = document.getElementById("selecionarTodosJogos");
        if (selecionarTodosJogosCb) selecionarTodosJogosCb.checked = false;

        docsProximos.forEach((docSnap) => {
          listaJogosProximos.appendChild(criarLinhaJogo(docSnap.id, docSnap.data(), false));
        });
        docsAguardando.forEach((docSnap) => {
          listaJogosAguardando.appendChild(criarLinhaJogo(docSnap.id, docSnap.data(), false));
        });
        docsFinalizados.forEach((docSnap) => {
          listaJogosFinalizados.appendChild(criarLinhaJogo(docSnap.id, docSnap.data(), false));
        });

        renderEscudos(docsOrdenados.map((d) => d.data()));
      }

      // ---------- Escudos ----------
      // Mesma regra do participante.html: "São Paulo" → escudos/sao-paulo.png
      function renderEscudos(jogos) {
        const lista = document.getElementById("listaEscudos");
        const porSlug = new Map();
        jogos.forEach((j) => {
          [j.timeCasa, j.timeFora].forEach((nome) => {
            const slug = slugTime(nome);
            if (slug && !porSlug.has(slug)) porSlug.set(slug, nome);
          });
        });
        const times = [...porSlug.entries()].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));

        document.getElementById("escudosEmptyMsg").style.display = times.length === 0 ? "block" : "none";
        lista.innerHTML = "";
        let encontrados = 0;
        const contagem = document.getElementById("contagemEscudos");
        const atualizarContagem = () => { contagem.textContent = `(${encontrados} de ${times.length})`; };
        atualizarContagem();

        times.forEach(([slug, nome]) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td><span class="escudo" style="background:${corTime(nome)}">${ctx.escapeHtml(iniciaisTime(nome))}</span></td>
            <td>${ctx.escapeHtml(nome)}</td>
            <td><code class="arquivo-escudo">assets/img/escudos/${slug}.png</code></td>
            <td><span class="badge pending">Verificando…</span></td>
          `;
          const img = new Image();
          img.alt = "";
          img.onload = () => {
            tr.querySelector(".escudo").appendChild(img);
            tr.lastElementChild.innerHTML = '<span class="badge ok">Encontrado</span>';
            encontrados++;
            atualizarContagem();
          };
          img.onerror = () => {
            tr.lastElementChild.innerHTML = '<span class="badge pending">Faltando</span>';
          };
          img.src = `../assets/img/escudos/${slug}.png`;
          lista.appendChild(tr);
        });
      }

      const selecionarTodosJogos = document.getElementById("selecionarTodosJogos");
      selecionarTodosJogos.addEventListener("change", () => {
        document.querySelectorAll(".jogo-checkbox").forEach((cb) => {
          cb.checked = selecionarTodosJogos.checked;
        });
      });

      const excluirSelecionadosJogosBtn = document.getElementById("excluirSelecionadosJogosBtn");
      excluirSelecionadosJogosBtn.addEventListener("click", async () => {
        const idsSelecionados = Array.from(document.querySelectorAll(".jogo-checkbox:checked")).map(
          (cb) => cb.dataset.id
        );

        if (idsSelecionados.length === 0) {
          ctx.showGlobalMessage("Selecione ao menos um jogo para excluir.", "error");
          return;
        }

        const confirmado = confirm(
          `Excluir ${idsSelecionados.length} jogo(s) selecionado(s)? Os palpites relacionados também serão excluídos. Essa ação não pode ser desfeita.`
        );
        if (!confirmado) return;

        excluirSelecionadosJogosBtn.disabled = true;
        try {
          const idsSet = new Set(idsSelecionados);
          const palpitesSnap = await ctx.getDocs(ctx.collection(ctx.db, "palpites"));
          const palpitesParaExcluir = palpitesSnap.docs.filter((p) => idsSet.has(p.data().gameId));
          await Promise.all(palpitesParaExcluir.map((p) => ctx.deleteDoc(p.ref)));
          await Promise.all(idsSelecionados.map((id) => ctx.deleteDoc(ctx.doc(ctx.db, "jogos", id))));

          ctx.showGlobalMessage(`${idsSelecionados.length} jogo(s) e seus palpites foram excluídos.`, "success");
          loadJogos();
        } catch (err) {
          console.error(err);
          ctx.showGlobalMessage("Erro ao excluir jogos selecionados: " + err.message, "error");
        } finally {
          excluirSelecionadosJogosBtn.disabled = false;
        }
      });

      const excluirTodosJogosBtn = document.getElementById("excluirTodosJogosBtn");
      excluirTodosJogosBtn.addEventListener("click", async () => {
        const confirmado = confirm(
          "Excluir TODOS os jogos cadastrados? Todos os palpites relacionados também serão excluídos. Essa ação não pode ser desfeita."
        );
        if (!confirmado) return;

        excluirTodosJogosBtn.disabled = true;
        try {
          const jogosSnap = await ctx.getDocs(ctx.collection(ctx.db, "jogos"));
          if (jogosSnap.empty) {
            ctx.showGlobalMessage("Não há jogos cadastrados para excluir.", "info");
            return;
          }

          const palpitesSnap = await ctx.getDocs(ctx.collection(ctx.db, "palpites"));
          await Promise.all(palpitesSnap.docs.map((p) => ctx.deleteDoc(p.ref)));
          await Promise.all(jogosSnap.docs.map((j) => ctx.deleteDoc(j.ref)));

          ctx.showGlobalMessage(`${jogosSnap.size} jogo(s) e seus palpites foram excluídos.`, "success");
          loadJogos();
        } catch (err) {
          console.error(err);
          ctx.showGlobalMessage("Erro ao excluir jogos: " + err.message, "error");
        } finally {
          excluirTodosJogosBtn.disabled = false;
        }
      });

      

  return { load: loadJogos };
}
