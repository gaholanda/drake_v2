export function calcularRanking(filtro, usuarios, palpites, respostasBonus, jogos) {
  const jogosPorId = new Map(jogos.map((j) => [j.id, j.data]));
  const stats = new Map();
  usuarios.forEach((usuario, uid) => stats.set(uid, {
    uid, nome: usuario.nome, pontos: 0, pontosBonus: 0, acertosExatos: 0, acertosResultado: 0
  }));
  palpites.forEach((palpite) => {
    const stat = stats.get(palpite.userId);
    const jogo = jogosPorId.get(palpite.gameId);
    if (!stat || !jogo?.finalizado) return;
    if (filtro !== "geral" && String(jogo.rodada) !== filtro) return;
    stat.pontos += Number(palpite.pontos) || 0;
    if (palpite.acertoExato) stat.acertosExatos += 1;
    if (palpite.acertoResultado) stat.acertosResultado += 1;
  });
  if (filtro === "geral") {
    respostasBonus.forEach((resposta) => {
      const stat = stats.get(resposta.userId);
      if (!stat) return;
      const pontos = Number(resposta.pontos) || 0;
      stat.pontos += pontos;
      stat.pontosBonus += pontos;
    });
  }
  const ranking = [...stats.values()].sort((a, b) =>
    b.pontos - a.pontos ||
    b.acertosExatos - a.acertosExatos ||
    b.acertosResultado - a.acertosResultado ||
    a.nome.localeCompare(b.nome, "pt-BR")
  );
  ranking.forEach((item, index) => {
    const anterior = ranking[index - 1];
    item.posicao = anterior &&
      anterior.pontos === item.pontos &&
      anterior.acertosExatos === item.acertosExatos &&
      anterior.acertosResultado === item.acertosResultado
      ? anterior.posicao : index + 1;
  });
  return ranking;
}
