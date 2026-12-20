export function createRankingController(ctx) {
      let recalculoTimer = null;
      let recalculoEmAndamento = false;
      let recalculoPendente = false;
      const rankingStatus = document.getElementById("rankingStatus");
      const recalcularRankingBtn = document.getElementById("recalcularRankingBtn");

      function agendarRecalculoRanking() {
        clearTimeout(recalculoTimer);
        rankingStatus.textContent = "Ranking: atualizando…";
        // Espera 2 s: várias alterações seguidas (ex.: lançar resultado) viram um recálculo só.
        recalculoTimer = setTimeout(recalcularRanking, 2000);
      }

      function mostrarStatusRanking(ts) {
        rankingStatus.textContent = ts ? `Ranking atualizado em ${ctx.formatDataHora(ts)}` : "Ranking ainda não gerado";
      }

      async function verificarResumoRanking() {
        try {
          const snap = await ctx.getDoc(ctx.doc(ctx.db, "resumo", "ranking"));
          if (snap.exists()) mostrarStatusRanking(snap.data().atualizadoEm);
          else await recalcularRanking();
        } catch (err) {
          console.error(err);
          rankingStatus.textContent = "Ranking pronto indisponível: publique as regras novas do Firestore.";
        }
      }

      async function recalcularRanking() {
        if (recalculoEmAndamento) { recalculoPendente = true; return; }
        recalculoEmAndamento = true;
        recalcularRankingBtn.disabled = true;
        try {
          const [jogosSnap, palpitesSnap] = await Promise.all([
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
            console.warn("Bônus fora do ranking pronto:", err);
          }

          const jogosPorId = new Map();
          jogosSnap.forEach((d) => jogosPorId.set(d.id, d.data()));

          // palpites: { gameId: { uid: [placarCasa, placarFora, pontos, categoria] } }
          // Só jogos finalizados: os palpites de jogos abertos continuam secretos.
          // Aproveita para corrigir palpites com pontos fora da regra atual
          // (ex.: jogos encerrados antes da mudança de pontuação).
          const palpites = {};
          const correcoes = [];
          palpitesSnap.forEach((d) => {
            const p = d.data();
            const jogo = jogosPorId.get(p.gameId);
            if (!jogo?.finalizado || !p.userId) return;
            const certo = ctx.calcularPontuacaoPalpite(
              { casa: jogo.placarCasa, fora: jogo.placarFora },
              { casa: p.placarCasa, fora: p.placarFora }
            );
            if (p.pontos !== certo.pontos || p.categoria !== certo.categoria ||
                !!p.acertoExato !== certo.acertoExato || !!p.acertoResultado !== certo.acertoResultado) {
              // fsUpdateDoc direto: não dispara outro recálculo.
              correcoes.push(ctx.fsUpdateDoc(d.ref, certo));
            }
            (palpites[p.gameId] = palpites[p.gameId] || {})[p.userId] = [
              Number(p.placarCasa), Number(p.placarFora), certo.pontos, certo.categoria
            ];
          });
          await Promise.all(correcoes);
          if (correcoes.length) console.info(`${correcoes.length} palpite(s) recalculado(s) com a regra atual.`);

          // bonus: { perguntaId: { uid: [resposta, pontos ou null] } } — só perguntas com prazo encerrado.
          const bonus = {};
          if (perguntasSnap && respostasSnap) {
            const encerradas = new Set();
            perguntasSnap.forEach((d) => { if (ctx.dataHoraMs(d.data().prazo) <= Date.now()) encerradas.add(d.id); });
            respostasSnap.forEach((d) => {
              const r = d.data();
              if (!encerradas.has(r.perguntaId) || !r.userId) return;
              (bonus[r.perguntaId] = bonus[r.perguntaId] || {})[r.userId] = [
                String(r.resposta ?? ""), typeof r.pontos === "number" ? r.pontos : null
              ];
            });
          }

          const atualizadoEm = ctx.Timestamp.now();
          await ctx.fsSetDoc(ctx.doc(ctx.db, "resumo", "ranking"), { versao: 2, atualizadoEm, palpites, bonus });
          mostrarStatusRanking(atualizadoEm);
        } catch (err) {
          console.error(err);
          rankingStatus.textContent = "Erro ao atualizar o ranking: " + err.message;
        } finally {
          recalculoEmAndamento = false;
          recalcularRankingBtn.disabled = false;
          if (recalculoPendente) { recalculoPendente = false; agendarRecalculoRanking(); }
        }
      }

      recalcularRankingBtn.addEventListener("click", async () => {
        clearTimeout(recalculoTimer);
        await recalcularRanking();
        if (!rankingStatus.textContent.startsWith("Erro")) ctx.showGlobalMessage("Ranking atualizado para os participantes.", "success");
      });

      

  return { agendar: agendarRecalculoRanking, verificar: verificarResumoRanking, recalcular: recalcularRanking };
}
