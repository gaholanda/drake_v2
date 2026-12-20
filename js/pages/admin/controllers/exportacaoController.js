export function createExportacaoController(ctx) {
      const exportarBtn = document.getElementById("exportarBtn");

      function tipoAcertoTexto(p, jogo) {
        if (!jogo?.finalizado) return "";
        return ctx.CATEGORIAS[ctx.categoriaDoPalpite({ casa: jogo.placarCasa, fora: jogo.placarFora }, { casa: p.placarCasa, fora: p.placarFora })].nome;
      }

      exportarBtn.addEventListener("click", async () => {
        if (typeof ctx.XLSX === "undefined") {
          ctx.showGlobalMessage("A biblioteca de planilhas não carregou. Recarregue a página e tente de novo.", "error");
          return;
        }
        exportarBtn.disabled = true;
        const textoOriginal = exportarBtn.textContent;
        exportarBtn.textContent = "Gerando...";
        try {
          const [usersSnap, jogosSnap, palpitesSnap] = await Promise.all([
            ctx.getDocs(ctx.collection(ctx.db, "users")),
            ctx.getDocs(ctx.collection(ctx.db, "jogos")),
            ctx.getDocs(ctx.collection(ctx.db, "palpites"))
          ]);
          let perguntasSnap = null, respostasSnap = null;
          try {
            [perguntasSnap, respostasSnap] = await Promise.all([
              ctx.getDocs(ctx.collection(ctx.db, "bonusPerguntas")),
              ctx.getDocs(ctx.collection(ctx.db, "bonusRespostas"))
            ]);
          } catch (err) {
            console.warn("Bônus indisponível na exportação:", err);
          }
          await ctx.loadPagamentos();

          const usuarios = new Map();
          usersSnap.forEach((d) => usuarios.set(d.id, d.data()));
          const nomeDe = (uid) => usuarios.get(uid)?.nome || usuarios.get(uid)?.email || uid;

          const jogos = new Map();
          jogosSnap.forEach((d) => jogos.set(d.id, d.data()));
          const jogosOrdenados = [...jogos.entries()].sort((a, b) => ctx.dataHoraMs(a[1].dataHora) - ctx.dataHoraMs(b[1].dataHora));
          const descJogo = (j) => j ? `${j.timeCasa} x ${j.timeFora}` : "(jogo excluído)";
          const dataDe = (v) => (ctx.dataHoraMs(v) ? ctx.formatDataHora(v).replace(",", "") : "");

          const perguntas = new Map();
          perguntasSnap?.forEach((d) => perguntas.set(d.id, d.data()));
          const respostas = respostasSnap ? respostasSnap.docs.map((d) => d.data()) : [];

          // Ranking geral (mesma regra da página do participante)
          const stats = new Map();
          usuarios.forEach((u, uid) => stats.set(uid, { nome: nomeDe(uid), pontos: 0, bonus: 0, exatos: 0, resultado: 0 }));
          palpitesSnap.forEach((d) => {
            const p = d.data();
            const s = stats.get(p.userId);
            if (!s || !jogos.get(p.gameId)?.finalizado) return;
            s.pontos += Number(p.pontos) || 0;
            if (p.acertoExato) s.exatos++;
            if (p.acertoResultado) s.resultado++;
          });
          respostas.forEach((r) => {
            const s = stats.get(r.userId);
            if (!s) return;
            const pts = Number(r.pontos) || 0;
            s.pontos += pts;
            s.bonus += pts;
          });
          const ranking = [...stats.values()].sort((a, b) =>
            b.pontos - a.pontos || b.exatos - a.exatos || b.resultado - a.resultado || a.nome.localeCompare(b.nome, "pt-BR"));
          ranking.forEach((r, i) => {
            const ant = ranking[i - 1];
            r.posicao = ant && ant.pontos === r.pontos && ant.exatos === r.exatos && ant.resultado === r.resultado ? ant.posicao : i + 1;
          });

          const wb = ctx.XLSX.utils.book_new();
          const addAba = (nome, linhas, larguras) => {
            const ws = ctx.XLSX.utils.json_to_sheet(linhas.length ? linhas : [{ "(vazio)": "" }]);
            if (larguras) ws["!cols"] = larguras.map((w) => ({ wch: w }));
            ctx.XLSX.utils.book_append_sheet(wb, ws, nome);
          };

          addAba("Ranking", ranking.map((r) => ({
            "Posição": r.posicao, "Participante": r.nome, "Pontos": r.pontos,
            "Pontos de bônus": r.bonus, "Placar exato": r.exatos, "Acertos de resultado": r.resultado
          })), [8, 28, 8, 14, 12, 18]);

          addAba("Participantes", [...usuarios.entries()]
            .sort((a, b) => nomeDe(a[0]).localeCompare(nomeDe(b[0]), "pt-BR"))
            .map(([uid, u]) => ({
              "Nome": u.nome || "", "Email": u.email || "",
              "Perfil": u.role === "admin" ? "Administrador" : "Participante",
              "Já logou": ctx.jaLogou(u) ? "Sim" : "Não",
              "Pago": ctx.pagamentosDisponivel() ? (ctx.getPagamentos().get(uid) ? "Sim" : "Não") : ""
            })), [28, 32, 14, 10, 8]);

          addAba("Jogos", jogosOrdenados.map(([, j]) => ({
            "Rodada": j.rodada ?? "", "Data/Hora": dataDe(j.dataHora),
            "Casa": j.timeCasa, "Visitante": j.timeFora,
            "Placar casa": j.finalizado ? j.placarCasa : "", "Placar visitante": j.finalizado ? j.placarFora : "",
            "Finalizado": j.finalizado ? "Sim" : "Não"
          })), [8, 18, 22, 22, 11, 15, 11]);

          const ordemJogo = new Map(jogosOrdenados.map(([id], i) => [id, i]));
          addAba("Palpites", palpitesSnap.docs.map((d) => d.data())
            .sort((a, b) => (ordemJogo.get(a.gameId) ?? 1e9) - (ordemJogo.get(b.gameId) ?? 1e9) ||
              nomeDe(a.userId).localeCompare(nomeDe(b.userId), "pt-BR"))
            .map((p) => {
              const j = jogos.get(p.gameId);
              return {
                "Participante": nomeDe(p.userId), "Rodada": j?.rodada ?? "", "Data/Hora": j ? dataDe(j.dataHora) : "",
                "Jogo": descJogo(j), "Palpite": `${p.placarCasa} x ${p.placarFora}`,
                "Resultado": j?.finalizado ? `${j.placarCasa} x ${j.placarFora}` : "",
                "Pontos": j?.finalizado ? (Number(p.pontos) || 0) : "", "Tipo": tipoAcertoTexto(p, j)
              };
            }), [24, 8, 18, 34, 9, 10, 8, 13]);

          if (perguntasSnap) {
            addAba("Bônus", respostas
              .sort((a, b) => (perguntas.get(a.perguntaId)?.texto || "").localeCompare(perguntas.get(b.perguntaId)?.texto || "", "pt-BR") ||
                nomeDe(a.userId).localeCompare(nomeDe(b.userId), "pt-BR"))
              .map((r) => ({
                "Pergunta": perguntas.get(r.perguntaId)?.texto || "(pergunta excluída)",
                "Participante": nomeDe(r.userId), "Resposta": r.resposta,
                "Acertou": typeof r.pontos === "number" ? (r.acertou ? "Sim" : "Não") : "Não corrigida",
                "Pontos": typeof r.pontos === "number" ? r.pontos : ""
              })), [34, 24, 24, 14, 8]);
          }

          const hoje = new Date();
          const pad = (n) => String(n).padStart(2, "0");
          ctx.XLSX.writeFile(wb, `bolao-backup-${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}-${pad(hoje.getDate())}.xlsx`);
          ctx.showGlobalMessage("Backup gerado. Confira a pasta de downloads.", "success");
        } catch (err) {
          console.error(err);
          ctx.showGlobalMessage("Erro ao gerar o backup: " + err.message, "error");
        } finally {
          exportarBtn.disabled = false;
          exportarBtn.textContent = textoOriginal;
        }
      });

      

  return { exportar: null };
}
