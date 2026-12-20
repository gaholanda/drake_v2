# Detalhamento das Responsabilidades JavaScript — `drake_v2`

Este documento mapeia todas as responsabilidades do código JavaScript nos três arquivos HTML da aplicação ([index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) e [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html)) e explica como elas se relacionam dentro de cada página e entre as páginas.

---

## 1. Visão Geral dos Módulos de Script

Cada página possui um `<script type="module">` principal conectado ao Firebase (`10.12.2`), e duas páginas (`index.html` e `admin.html`) possuem um segundo `<script>` IIFE isolado para alternância de visibilidade de senha.

| Arquivo | Scripts | Papel Principal |
| --- | --- | --- |
| `index.html` | 1. `<script type="module">` (L199–431)<br>2. `<script>` IIFE (L445–471) | Porta de entrada: autenticação, reset de senha, troca obrigatória no 1º acesso e roteamento por `role`. |
| `admin.html` | 1. SheetJS CDN (`xlsx@0.18.5`, L865)<br>2. `<script type="module">` (L866–2750)<br>3. `<script>` IIFE (L2766–2808) | Gestão do bolão (participantes, jogos, palpites, bônus, pagamentos), cálculo/persistência de `resumo/ranking` e backup Excel. |
| `participante.html` | 1. `<script type="module">` (L1327–3015) | Experiência do apostador: envio de palpites com auto-save, visualização de palpites fechados, ranking, histórico, perfil e bônus. |

---

## 2. Responsabilidades em `index.html`

### 2.1. Inicialização do Firebase e Estado da UI
- **Símbolos:** `app`, `auth` (`auth.languageCode = "pt-BR"`), `db`, `pendingUserDocRef`, `pendingRole`, `showMessage()`, `setLoading()`.
- **Responsabilidade:** Conectar ao projeto `bolao-drake` e controlar feedback visual e estado de carregamento dos botões.

### 2.2. Autenticação, Autorização e Roteamento
- **Símbolos:** `loginForm` (`submit`), `onAuthStateChanged(auth, ...)`, `handleUser(user)`, `redirecionar(role)`.
- **Fluxo:**
  1. Ao carregar, `onAuthStateChanged` verifica se já há sessão ativa; se não houver, checa `?sessaoExpirada` na URL para avisar sobre timeout de inatividade.
  2. No login (`signInWithEmailAndPassword`) ou na restauração de sessão, `handleUser()` lê `users/{user.uid}`.
  3. Se o documento não existir, força `signOut(auth)`.
  4. Se `userData.precisaTrocarSenha` for verdadeiro, armazena `pendingUserDocRef` e `pendingRole`, oculta `loginCard` e exibe `trocaSenhaCard`.
  5. Caso contrário, `redirecionar(role)` envia `"admin"` → `admin.html` e `"participante"` → `participante.html`.

### 2.3. Recuperação de Senha ("Esqueci minha senha")
- **Símbolos:** `esqueciSenhaBtn` (`click`), `sendPasswordResetEmail(auth, email)`.
- **Responsabilidade:** Valida o formato do e-mail preenchido em `#loginEmail` e dispara e-mail de redefinição em português, sem revelar se o e-mail existe (exceto erros de formato ou `auth/too-many-requests`).

### 2.4. Troca Obrigatória de Senha no 1º Acesso
- **Símbolos:** `trocaSenhaForm` (`submit`), `updatePassword()`, `updateDoc(pendingUserDocRef, { precisaTrocarSenha: false })`.
- **Relação:** Depende do estado preenchido por `handleUser()` (`pendingUserDocRef`, `pendingRole`) e finaliza chamando `redirecionar(pendingRole)`.

### 2.5. Widget de Visibilidade de Senha (IIFE)
- **Símbolos:** IIFE em L445–471 (`ocultar()`).
- **Responsabilidade:** Envolve todos os `input[type="password"]` em `<span class="senha-wrap">`, injeta botão de olho (SVG) para alternar `password`/`text` e restaura para `password` no `submit` do formulário.

---

## 3. Responsabilidades em `admin.html`

### 3.1. Interceptação de Escritas e Sincronização do Cache (`resumo/ranking`)
- **Símbolos:** `COLECOES_DO_RANKING`, `afetaRanking()`, wrappers `setDoc()`, `addDoc()`, `updateDoc()`, `deleteDoc()`, `agendarRecalculoRanking()`, `verificarResumoRanking()`, `recalcularRanking()`, `mostrarStatusRanking()`.
- **Como funciona e se relaciona:**
  - Todas as funções de negócio do `admin.html` chamam os wrappers locais (`setDoc`, `addDoc`, `updateDoc`, `deleteDoc`) em vez das funções diretas do Firestore (`fsSetDoc`, `fsAddDoc`, `fsUpdateDoc`, `fsDeleteDoc`).
  - Sempre que há escrita em `jogos`, `palpites`, `bonusPerguntas`, `bonusRespostas` ou `users`, `afetaRanking()` retorna `true` e dispara `agendarRecalculoRanking()` (debounce de 2s).
  - `recalcularRanking()` lê `jogos`, `palpites`, `bonusPerguntas` e `bonusRespostas`, recalcula e corrige no Firestore (`fsUpdateDoc` direto para evitar loop) qualquer palpite de jogo finalizado com pontuação/categoria desatualizada, filtra apenas jogos finalizados e perguntas bônus encerradas, e grava o resultado consolidado em `resumo/ranking` (`fsSetDoc`).

### 3.2. Guarda de Autenticação, Navegação e Inatividade
- **Símbolos:** `onAuthStateChanged()`, `marcarLinkAtivo()`, `logoutBtn`, `tabs` (`.tab-btn`), `TEMPO_INATIVIDADE_MS`, `reiniciarTimerInatividade()`.
- **Relação:**
  - Exige usuário autenticado com `users/{uid}.role === "admin"`; caso contrário, faz `signOut` e volta para `index.html`.
  - Após validar, dispara em paralelo o carregamento inicial de todas as áreas: `loadParticipantes()`, `loadJogos()`, `loadPalpites()`, `loadBonusAdmin()` e `verificarResumoRanking()`, além de configurar `atualizarPainelMinhaSenha(user)` e `meuNomeInput`.
  - Ao trocar para as abas `palpites` ou `bonus`, recarrega `loadPalpites()` ou `loadBonusAdmin()`.
  - Desloga automaticamente após 1 hora sem eventos de interação, redirecionando para `index.html?sessaoExpirada=1`.

### 3.3. Gestão da Conta do Próprio Administrador
- **Símbolos:** `formMeuNome`, `atualizarPainelMinhaSenha()`, `formMinhaSenha`, `formTrocarSenha`.
- **Responsabilidade:** Permite editar `users/{uid}.nome` (recarregando `loadParticipantes()`), vincular uma primeira senha via `linkWithCredential` (caso o provedor `"password"` não exista) ou alterar a senha atual após `reauthenticateWithCredential`.

### 3.4. Motor de Pontuação (Compartilhado por Cópia)
- **Símbolos:** `CATEGORIAS`, `CATEGORIAS_EXATAS`, `CATEGORIAS_RESULTADO`, `categoriaDoPalpite()`, `calcularPontuacaoPalpite()`, `badgeCategoria()`.
- **Relação:** Usado em quatro pontos do `admin.html`:
  1. Ao finalizar/editar placar de um jogo (`salvarJogo()`);
  2. Ao editar o palpite de um participante em jogo já finalizado (`criarLinhaPalpite()`);
  3. Na exibição da tabela de palpites (`badgeCategoria()`) e no backup Excel (`tipoAcertoTexto()`);
  4. No recálculo consolidado (`recalcularRanking()`).

### 3.5. Gestão de Participantes e Pagamentos
- **Símbolos:** `pagamentos` (`Map`), `loadPagamentos()`, `atualizarContagemPagos()`, `criarControlePago()`, `loadParticipantes()`, `jaLogou()`, `statusLoginHtml()`, `criarLinhaParticipanteAdmin()`, `criarLinhaParticipante()`, `criarContaParticipante()`, `formParticipante`.
- **Relações:**
  - `criarContaParticipante()` cria um app Firebase secundário temporário (`"secundario-" + Date.now()`) com `inMemoryPersistence` para chamar `createUserWithEmailAndPassword` sem deslogar o admin, e depois grava `users/{uid}` com `precisaTrocarSenha: true`.
  - A exclusão de um participante remove em cascata seus documentos em `palpites`, `bonusRespostas`, `pagamentos`, `perfis` e `users` (mas não remove a conta do Firebase Auth).
  - `pagamentos/{uid}` é mantido em coleção separada para não vazar status financeiro aos participantes.

### 3.6. Gestão de Jogos, Importação Excel e Verificação de Escudos
- **Símbolos:** `formJogo`, `salvarJogo()`, `criarLinhaJogo()`, `loadJogos()`, `selecionarTodosJogos`, `excluirSelecionadosJogosBtn`, `excluirTodosJogosBtn`, `excelDataParaPartes()`, `excelHoraParaPartes()`, `lerPlanilhaJogos()`, `importJogosBtn`, `slugTime()`, `iniciaisTime()`, `corTime()`, `renderEscudos()`.
- **Relações:**
  - `salvarJogo()` grava os dados do jogo e, se ambos os placares (`0–99`) forem informados, marca `finalizado: true` e atualiza todos os `palpites` desse `gameId` usando `calcularPontuacaoPalpite()`.
  - Exclusões (unitária, selecionados ou todos) removem primeiro os `palpites` associados ao(s) `gameId`(s) e depois os documentos de `jogos`.
  - `lerPlanilhaJogos()` usa `XLSX.read(..., { cellDates: true })` (SheetJS) e lê getters locais (`getFullYear`, `getHours`, etc.) para evitar desvio de fuso horário.
  - `loadJogos()` separa os jogos em 3 listas (`Próximos`, `Aguardando resultado`, `Finalizados`) e alimenta `renderEscudos()`, que testa via `new Image()` se `escudos/<slug>.png` existe no servidor.

### 3.7. Gestão de Palpites (Visão Admin)
- **Símbolos:** `palpitesCache`, `participantesMap`, `jogosMap`, `loadPalpites()`, `preencherFiltrosPalpites()`, `criarLinhaPalpite()`, `renderPalpites()`.
- **Responsabilidade:** Carrega todos os palpites, usuários e jogos, permite filtrar por participante/jogo, editar placar apostado (recalculando pontos se o jogo estiver finalizado) ou excluir palpites.

### 3.8. Gestão e Correção de Perguntas Bônus
- **Símbolos:** `formBonus`, `normalizarResposta()`, `lerPontosBonus()`, `limparFormBonus()`, `loadBonusAdmin()`, `criarCardBonusAdmin()`, `montarCorrecao()`.
- **Relações:**
  - Cria/edita perguntas em `bonusPerguntas` (se os pontos de uma pergunta editada mudarem, atualiza `bonusRespostas` já marcadas como `acertou === true`).
  - Na exclusão da pergunta, remove também todas as `bonusRespostas` vinculadas.
  - `montarCorrecao()` só libera marcação/salvamento após o prazo (`encerrada`) e oferece `normalizarResposta()` (sem acentos, minúsculas, espaços normalizados) para marcar acertos em lote antes de persistir `{ acertou, pontos }` em `bonusRespostas`.

### 3.9. Exportação / Backup em Excel
- **Símbolos:** `exportarBtn` (`click`), `tipoAcertoTexto()`, `XLSX.utils.book_new()`, `XLSX.writeFile()`.
- **Responsabilidade:** Lê `users`, `jogos`, `palpites`, `bonusPerguntas`, `bonusRespostas` e `pagamentos`, calcula o ranking geral com a mesma regra de desempate do participante e exporta `bolao-backup-AAAA-MM-DD.xlsx` com 5 abas (`Ranking`, `Participantes`, `Jogos`, `Palpites`, `Bônus`).

### 3.10. Widget de Visibilidade de Senha (IIFE)
- **Símbolos:** IIFE em L2766–2808 (código idêntico ao de `index.html`, aplicado aos campos de senha da aba `Minha Conta`).

---

## 4. Responsabilidades em `participante.html`

### 4.1. Guarda de Autenticação, Navegação, Relógio e Inatividade
- **Símbolos:** `onAuthStateChanged()`, `marcarLinkAtivo()`, `logoutBtn`, `tabs`, `TEMPO_INATIVIDADE_MS`, `reiniciarTimerInatividade()`, `setInterval` (L2996–3014).
- **Fluxo de inicialização (`onAuthStateChanged`):**
  1. Carrega `users/{uid}` para exibir nome/botão Admin se `role === "admin"`.
  2. Executa em sequência: `loadParticipantesNomes()` → `loadPerfis()` → `Promise.all([loadMeusPalpites(), loadBonus()])` → `loadJogosEDias()`.
  3. Renderiza `renderBonus()`, `renderRegrasBonus()` e `atualizarPendentes()`.
  4. Por fim, executa `carregarRanking()`.
- **Relógio periódico (`setInterval` a cada 30s):** Atualiza os contadores `.jogo-prazo`, força `renderDiaAtual()` se algum jogo fechar, força `renderBonus()` se alguma pergunta bônus expirar na janela de 30s, e chama `atualizarPendentes()`.

### 4.2. Utilitários de Data, Escudos e Pontuação
- **Símbolos:** `formatDataHora()`, `formatDuracao()`, `formatHora()`, `getDataHoraMs()`, `jogoAindaAberto()`, `getDataKey()`, `formatDiaLabel()`, `TIMES_DO_CORACAO`, `slugTime()`, `iniciaisTime()`, `corTime()`, `escudoHtml()`, `CATEGORIAS`, `categoriaDoPalpite()`, `calcularPontuacaoPalpite()`, `badgeCategoria()`, `renderRegrasPontuacao()`, `categoriaDe()`.
- **Relação:** `renderRegrasPontuacao()` é executada imediatamente no carregamento do script para popular a aba `Regras`. `jogoAindaAberto()` define o corte de `UMA_HORA_MS` (1h antes do jogo) usado tanto na renderização dos cards quanto na validação antes de salvar um palpite.

### 4.3. Perfil do Participante (Apelido, Foto e Time do Coração)
- **Símbolos:** `perfis` (`Map`), `nomeOriginal()`, `loadPerfis()`, `avatarHtml()`, `nomeComCadastroHtml()`, `timeCoracaoHtml()`, `atualizarTopoPerfil()`, `processarFoto()`, `renderPreviewFoto()`, `fecharPerfil()`, `perfilForm` (`submit`).
- **Relações:**
  - `loadPerfis()` sobrescreve o nome exibido em `participantesNomes` quando o usuário definiu `apelido`.
  - `processarFoto()` usa `<canvas>` para recortar no centro (`160x160`) e comprimir em JPEG até `<= 45000` bytes em Base64, salvando diretamente em `perfis/{uid}`.
  - Ao salvar o perfil, atualiza o topo (`atualizarTopoPerfil`), `participantesNomes` e, se `dadosRanking` já estiver carregado, atualiza os cards de estatísticas e a tabela do ranking sem nova leitura no Firestore.

### 4.4. Navegação por Dias e Calendário Popover
- **Símbolos:** `allJogos`, `diasDisponiveis`, `currentDiaIndex`, `calendarioAnoMes`, `renderDiaToken`, `loadJogosEDias()`, `encontrarDiaAtual()`, `renderCalendario()`, `renderDiaAtual()`, `prevDiaBtn`, `nextDiaBtn`, `seletorDataBtn`.
- **Relações:**
  - `encontrarDiaAtual()` posiciona inicialmente no primeiro dia que ainda possua algum jogo não finalizado.
  - `renderDiaAtual()` usa `renderDiaToken` para descartar respostas assíncronas antigas caso o usuário clique rápido entre dias, e agrupa os cards exibidos com cabeçalhos `Rodada N`.

### 4.5. Cards de Jogo e Auto-Save de Palpites
- **Símbolos:** `meusPalpites`, `loadMeusPalpites()`, `getPalpite()`, `getTodosPalpites()`, `aoFocarPlacar()`, `pularAoDigitar()`, `criarJogoCard()`, `mostrarEstado()`, `atualizarEstadoDigitado()`, `salvarPalpiteAutomatico()`, `agendarSalvamento()`.
- **Comportamento:**
  - **Jogo aberto (`!finalizado && jogoAindaAberto`):** Renderiza inputs numéricos (`0–99`). Ao digitar 1 dígito em campo elegível, `pularAoDigitar()` move o foco para o próximo input livre na tela. `agendarSalvamento()` salva após `800ms` sem digitação (ou imediatamente no `change`), gravando em `palpites/{uid}_{gameId}`, atualizando `meusPalpites` e chamando `atualizarPendentes()`. Controla concorrência via flags `salvando` e `salvarDeNovo`.
  - **Jogo fechado ou finalizado:** Exibe placar final (ou `-`) com destaque de vencedor/perdedor e vincula clique para `abrirModalPalpites(gameId, data)`.

### 4.6. Modais de Detalhe (Palpites do Jogo e Histórico do Participante)
- **Símbolos:** `abrirModalPalpites()`, `fecharModal()`, `abrirHistorico()`, `fecharHistorico()`.
- **Relações:**
  - `abrirModalPalpites()` aproveita `palpitesResumoPorJogo` (vindo de `resumo/ranking`) para jogos finalizados, evitando consultas extras ao Firestore; para jogos fechados ainda não finalizados, consulta `getTodosPalpites(gameId)`.
  - `abrirHistorico(uid)` consome inteiramente `dadosRanking` em memória (`allJogos`, `palpites`, `respostasBonus`) para listar todos os jogos encerrados e perguntas bônus fechadas do participante clicado.

### 4.7. Ranking, Estatísticas e Compartilhamento no WhatsApp
- **Símbolos:** `dadosRanking`, `rankingExibido`, `palpitesResumoPorJogo`, `carregarRanking()`, `calcularRanking()`, `preencherFiltroRanking()`, `tituloRanking()`, `renderRankingAtual()`, `renderStats()`, `renderRanking()`, `whatsappBtn` (`click`).
- **Relações:**
  - `carregarRanking()` prioriza `resumo/ranking` (1 leitura). Para perguntas bônus que encerraram após o `atualizadoEm` do resumo, busca apenas as faltantes via `getRespostasBonus()`. Se `resumo/ranking` não existir, faz fallback consultando `palpites` jogo a jogo apenas dos `jogosFinalizadosIds`.
  - `calcularRanking(filtro)` atende tanto `"geral"` (inclui `respostasBonus`) quanto rodadas específicas (somente `jogos` da rodada), aplicando os 4 níveis de desempate e empate compartilhado.
  - `whatsappBtn` formata `rankingExibido` em texto simples com negrito/itálico do WhatsApp e link para `index.html`, abrindo `https://wa.me/?text=...`.

### 4.8. Perguntas Bônus e Aviso de Pendências
- **Símbolos:** `bonusPerguntas`, `minhasRespostas`, `bonusDisponivel`, `bonusFechado()`, `getRespostasBonus()`, `loadBonus()`, `nomesDosTimes()`, `renderBonus()`, `renderRegrasBonus()`, `atualizarPendentes()`, `proximoPendente`.
- **Relações:**
  - `renderBonus()` permite responder perguntas abertas (gravando em `bonusRespostas/{uid}_{perguntaId}` e atualizando `atualizarPendentes()`) e consultar respostas de todos após o prazo.
  - `atualizarPendentes()` cruza `allJogos` + `meusPalpites` + `bonusPerguntas` + `minhasRespostas` para atualizar os badges numéricos nas abas `Palpites` e `Bônus` e o banner `#avisoPendentes` com atalhos diretos para o próximo jogo aberto ou para a aba `Bônus`.

---

## 5. Mapa de Relacionamento Entre Responsabilidades

```mermaid
flowchart TD
  subgraph Index["index.html"]
    I_Auth["Auth & Role Guard"] --> I_Troca["Troca de Senha (1º Acesso)"]
    I_Auth --> I_Reset["Esqueci Minha Senha"]
    I_Auth -->|"role = admin"| A_Guard
    I_Auth -->|"role = participante"| P_Guard
  end

  subgraph Admin["admin.html"]
    A_Guard["Auth Guard (admin) + Tabs + Inatividade"] --> A_Part["Participantes & Pagamentos"]
    A_Guard --> A_Jogos["Jogos + Import Excel + Escudos"]
    A_Guard --> A_Palp["Palpites (Admin)"]
    A_Guard --> A_Bonus["Bônus & Correção"]
    A_Guard --> A_Conta["Minha Conta"]
    A_Jogos --> A_Pont["Motor CATEGORIAS"]
    A_Palp --> A_Pont
    A_Part & A_Jogos & A_Palp & A_Bonus -->|"wrappers set/add/update/deleteDoc"| A_Cache["Recálculo Debounced -> resumo/ranking"]
    A_Cache --> A_Pont
    A_Export["Backup Excel"] --> A_Pont
  end

  subgraph Participante["participante.html"]
    P_Guard["Auth Guard + Relógio 30s + Inatividade"] --> P_Perf["Perfis (Apelido/Foto/Time)"]
    P_Guard --> P_Dias["Navegação por Dias & Calendário"]
    P_Guard --> P_Bonus["Bônus & Regras"]
    P_Guard --> P_Rank["Ranking + WhatsApp + Histórico"]
    P_Dias --> P_Auto["Cards & Auto-save Palpites"]
    P_Dias --> P_Modal["Modal Palpites do Jogo"]
    P_Auto & P_Bonus --> P_Pend["Aviso & Badges Pendentes"]
    P_Rank --> P_Pont["Motor CATEGORIAS (cópia)"]
    P_Modal --> P_Pont
    P_Perf --> P_Rank
  end

  A_Cache -.->|"Lê 1 doc (resumo/ranking)"| P_Rank
  A_Cache -.->|"Palpites finalizados"| P_Modal
```

### Principais acoplamentos entre os arquivos
1. **Contrato de dados Firestore:** IDs compostos (`${uid}_${gameId}` e `${uid}_${perguntaId}`) e o formato compacto de `resumo/ranking` (`palpites[gameId][uid] = [placarCasa, placarFora, pontos, categoria]` e `bonus[perguntaId][uid] = [resposta, pontos]`) acoplam diretamente `admin.html` (escritor) e `participante.html` (leitor).
2. **Duplicação de regras de negócio:** `CATEGORIAS`, `categoriaDoPalpite()`, `calcularPontuacaoPalpite()`, `slugTime()` e `TEMPO_INATIVIDADE_MS` existem em cópias independentes em `admin.html` e `participante.html`.
3. **Contrato de sessão expirada:** `admin.html` e `participante.html` redirecionam para `index.html?sessaoExpirada=1`, parâmetro tratado exclusivamente pelo `onAuthStateChanged` de `index.html`.
