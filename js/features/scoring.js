export function lerPlacar(value) {
  const normalized = String(value).trim();
  return /^\d{1,2}$/.test(normalized) ? Number.parseInt(normalized, 10) : null;
}

export function categoriaDoPalpite(real, palpite) {
  const rc = Number(real.casa), rf = Number(real.fora);
  const pc = Number(palpite.casa), pf = Number(palpite.fora);
  const sentido = (a, b) => (a > b ? 1 : a < b ? -1 : 0);
  const rs = sentido(rc, rf), ps = sentido(pc, pf);
  const casaCerta = rc === pc, foraCerta = rf === pf;
  if (casaCerta && foraCerta) {
    return Math.abs(rc - rf) >= 4 || rc + rf >= 6 ? "especial" : "exato";
  }
  if (rs === ps) {
    if (rs === 0) return "empate";
    const golsVencedor = rs === 1 ? casaCerta : foraCerta;
    const golsPerdedor = rs === 1 ? foraCerta : casaCerta;
    if (golsVencedor) return "vencedor_gols";
    if (rc - rf === pc - pf) return "vencedor_dif";
    if (golsPerdedor) return "vencedor_perd";
    return "vencedor";
  }
  const mesmaMargem = Math.abs(rc - rf) === Math.abs(pc - pf);
  const umTime = casaCerta || foraCerta;
  if (mesmaMargem && umTime) return "dif_gols";
  if (mesmaMargem) return "diferenca";
  if (umTime) return "gols_time";
  return "errou";
}

export const CATEGORIAS = {
  especial: { nome: "Placar Especial", pontos: 50, cor: "#e03131", desc: "Acertou o placar exato de uma goleada: diferença de 4 gols ou mais, ou pelo menos 6 gols no total." },
  exato: { nome: "Placar Exato", pontos: 35, cor: "#e8590c", desc: "Acertou o placar exato da partida, sem ser goleada." },
  vencedor_gols: { nome: "Vencedor + Gols", pontos: 25, cor: "#2b8a3e", desc: "Acertou quem venceu e quantos gols o vencedor fez, mas errou o placar completo." },
  vencedor_dif: { nome: "Vencedor + Diferença", pontos: 20, cor: "#1971c2", desc: "Acertou quem venceu e a diferença de gols, mas errou os gols de cada time." },
  empate: { nome: "Empate", pontos: 20, cor: "#1c7ed6", desc: "Apostou em empate e o jogo empatou, mas com placar diferente do palpite." },
  vencedor_perd: { nome: "Vencedor + Perd.", pontos: 15, cor: "#9c36b5", desc: "Acertou quem venceu e quantos gols o perdedor fez." },
  vencedor: { nome: "Vencedor", pontos: 10, cor: "#37b24d", desc: "Acertou somente quem venceu a partida." },
  dif_gols: { nome: "Diff + Gols", pontos: 10, cor: "#1098ad", desc: "Errou o resultado, mas acertou a diferença de gols e os gols de pelo menos um dos times." },
  diferenca: { nome: "Diferença", pontos: 5, cor: "#c2255c", desc: "Errou o resultado, mas a diferença de gols do palpite foi igual à do jogo." },
  gols_time: { nome: "Gols de um Time", pontos: 5, cor: "#a61e4d", desc: "Errou o resultado, mas acertou os gols de um dos dois times." },
  errou: { nome: "Errou", pontos: 0, cor: "#868e96", desc: "Não se encaixou em nenhuma categoria." }
};

export const CATEGORIAS_EXATAS = ["especial", "exato"];
export const CATEGORIAS_RESULTADO = ["vencedor_gols", "vencedor_dif", "empate", "vencedor_perd", "vencedor"];

export function calcularPontuacaoPalpite(real, palpite) {
  const categoria = categoriaDoPalpite(real, palpite);
  return {
    categoria,
    pontos: CATEGORIAS[categoria].pontos,
    acertoExato: CATEGORIAS_EXATAS.includes(categoria),
    acertoResultado: CATEGORIAS_RESULTADO.includes(categoria)
  };
}
