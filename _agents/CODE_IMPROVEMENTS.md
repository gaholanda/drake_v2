# Plano de Correção e Melhorias — `drake_v2`

Este plano detalha as ações para corrigir os 26 problemas (código, estrutura e estilo) listados em [ISSUES_ON_CODE.md](file:///c:/Users/glaub/workspace/drake_v2/_agents/ISSUES_ON_CODE.md), mantendo a arquitetura estática atual (HTML + ES Modules, sem etapa de build obrigatória) e priorizando primeiro correções de alto retorno e baixo risco, seguidas pela modularização e pelos ajustes estruturais de backend/segurança.

---

## Fase 1 — Correções Pontuais e Bugs Imediatos

### 1.1. Corrigir seletor de título no modal de palpites (Issue #17)
- **Arquivo:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`abrirModalPalpites`)
- **Ação:** Substituir `document.querySelector(".modal-titulo")` por `#palpitesModalOverlay .modal-titulo` (ou atribuir um `id="modalTitulo"` dedicado no HTML do modal).
- **Validação:** Abrir um jogo fechado/finalizado, verificar se o título do modal exibe `Rodada N · Palpites do jogo` e confirmar que o título de `#perfilModalOverlay` continua sendo `"Meu perfil"`.

### 1.2. Evitar perda de digitação na re-renderização periódica (Issue #18)
- **Arquivo:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`setInterval` de 30s, `criarJogoCard`)
- **Ação:** Antes de chamar `renderDiaAtual()` quando `algumExpirou` for verdadeiro, verificar se algum `.placar-input` dentro de `#listaJogosDia` está com foco (`document.activeElement`) ou disparar `salvarPalpiteAutomatico()` dos cards com alteração pendente, ou ainda atualizar apenas o(s) card(s) cujo prazo expirou em vez de limpar todo `#listaJogosDia`.
- **Validação:** Simular a expiração de um jogo enquanto outro campo de placar está em edição e confirmar que o valor digitado não é perdido.

### 1.3. Bloquear duplo envio em `formJogo` (Issue #19)
- **Arquivo:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`formJogo` submit)
- **Ação:** Desabilitar o botão `submit` de `formJogo` antes do `await addDoc(...)` e reabilitá-lo no bloco `finally`, seguindo o mesmo padrão de `formParticipante` e `formBonus`.
- **Validação:** Clicar repetidamente no botão "Adicionar jogo" e verificar que apenas um documento é criado no Firestore.

### 1.4. Eliminar mutação do estado global `perfis` em `renderPreviewFoto()` (Issue #10)
- **Arquivo:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`renderPreviewFoto`, `avatarHtml`)
- **Ação:** Parametrizar `avatarHtml(uid, nome, classeExtra = "", fotoOverride = undefined)` para aceitar uma foto explícita no preview, removendo a escrita e restauração temporária no `Map` global `perfis`.
- **Validação:** Abrir o modal de perfil, selecionar e remover fotos sem salvar, fechar o modal e confirmar que `perfis` permanece inalterado.

### 1.5. Limpar metadados, comentários e arquivos residuais (Issues #21 e #22)
- **Arquivos:** [manifest.json](file:///c:/Users/glaub/workspace/drake_v2/manifest.json), [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [escudos/teste.png](file:///c:/Users/glaub/workspace/drake_v2/escudos/teste.png), [README.md](file:///c:/Users/glaub/workspace/drake_v2/README.md)
- **Ação:**
  - Alinhar `"name"` em `manifest.json` com o título exibido nas páginas (`"Boteco do Francis"`) e remover o comentário obsoleto da linha 69 de `index.html`;
  - Remover `escudos/teste.png`;
  - Atualizar `README.md` com descrição básica, estrutura de arquivos e instruções de deploy/regras Firebase.

### 1.6. Corrigir quebra de grid em `.field.largo` no mobile e remover CSS morto (Issues #15 e #25)
- **Arquivos:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) e [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html)
- **Ação:**
  - Em `admin.html`, dentro de `@media (max-width: 640px)`, adicionar `form.inline-form .field.largo { grid-column: span 1; }` para evitar coluna implícita no formulário de bônus em telas estreitas.
  - Em `participante.html`, remover as classes não utilizadas `.tipo-acerto.exato`, `.tipo-acerto.resultado` e `.tipo-acerto.errou`.
- **Validação:** Testar a aba `Bônus` de `admin.html` em viewport `<= 640px` confirmando layout em coluna única.

---

## Fase 2 — Eliminação de Duplicação via Módulos ES e CSS Compartilhado

Como a aplicação já usa `<script type="module">` e é servida via HTTP(S) (GitHub Pages / servidor local), é possível extrair o código e os estilos compartilhados para pastas `js/` e `css/` sem introduzir bundler.

### 2.1. Extrair módulos compartilhados (Issues #2 e #12)
- **Novos arquivos sugeridos:**
  - `js/firebase-config.js`: exporta `firebaseConfig` e inicialização padrão (`app`, `auth`, `db`).
  - `js/pontuacao.js`: exporta `CATEGORIAS`, `CATEGORIAS_EXATAS`, `CATEGORIAS_RESULTADO`, `categoriaDoPalpite()`, `calcularPontuacaoPalpite()`, `badgeCategoria()` e `calcularRanking()` (parametrizado para servir tanto à tela do participante quanto ao backup Excel do admin).
  - `js/escudos.js`: exporta `slugTime()`, `iniciaisTime()`, `corTime()` e `escudoHtml()`.
  - `js/sessao.js`: exporta o controlador de inatividade (`iniciarControleInatividade(auth, timeoutMs)`).
  - `js/senha-olho.js`: substitui a IIFE duplicada em `index.html` e `admin.html`.
- **Arquivos alterados:** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html), [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html).
- **Validação:** Verificar no navegador que login, troca de senha, cadastro de jogos, cálculo de pontuação, ranking, backup Excel e timeout de inatividade continuam funcionando sem erros de importação.

### 2.2. Extrair folha de estilos base e padronizar componentes visuais (Issues #13, #14, #24 e #26)
- **Novo arquivo sugerido:** `css/base.css` contendo `:root` (os 22 tokens), reset (`*`, `body`), `header`, `.main-nav`, `.user-area`, `#logoutBtn`, `main`, `#globalMessage`, `.tabs`, `.table-scroll`, `.empty-msg`, `.escudo` e `.senha-wrap` / `button.olho-senha`.
- **Arquivos alterados:** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html), [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html).
- **Ação:**
  - Importar `css/base.css` no `<head>` das três páginas, eliminando a duplicação do Design System e o `<style>` secundário ao final do `<body>` (Issue #26).
  - Unificar o comportamento de `.escudo` e `.escudo img` entre `admin.html` e `participante.html`, removendo o uso de `!important` em `.escudo.com-imagem` e `.ranking-card-header h2` ajustando a especificidade dos seletores (Issue #14).
  - Substituir os atributos `style="..."` extensos das abas `Jogos` e `Palpites` de `admin.html` por classes CSS dedicadas reutilizando `.acao-btn` e `.surface-box` (Issue #24).
- **Validação:** Inspecionar visualmente as três páginas em desktop e mobile garantindo paridade visual sem `!important` ou estilos duplicados.

---

## Fase 3 — Integridade de Dados, Fluxo de Auth e Otimização de Leituras

### 3.1. Eliminar chamada duplicada de `handleUser()` no login (Issue #5)
- **Arquivo:** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html) (`loginForm` submit e `onAuthStateChanged`)
- **Ação:** Centralizar o pós-login em `onAuthStateChanged` (deixando o `submit` de `loginForm` apenas executar `signInWithEmailAndPassword` e tratar erros de credencial), ou adicionar uma guarda de execução em andamento (`handlingUid`) em `handleUser()` para evitar leituras e redirecionamentos duplicados.
- **Validação:** Fazer login com conta normal e com conta `precisaTrocarSenha: true` observando na aba Network que `users/{uid}` é lido apenas uma vez.

### 3.2. Permitir reabertura/limpeza de placar ao editar jogo finalizado (Issue #8)
- **Arquivo:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`salvarJogo`, `criarLinhaJogo`)
- **Ação:** Quando um jogo que possuía `finalizado: true` for salvo com os dois campos de placar em branco, definir explicitamente `placarCasa: null`, `placarFora: null`, `finalizado: false` em `updateData` e limpar os campos de pontuação (`pontos`, `categoria`, `acertoExato`, `acertoResultado`) dos `palpites` vinculados (ou solicitar confirmação antes de reabrir o jogo).
- **Validação:** Editar um jogo finalizado, apagar os placares, salvar e verificar que o jogo retorna para "Próximos jogos" ou "Aguardando resultado" e sai da contagem de finalizados no ranking.

### 3.3. Padronizar indexação de usuários por `doc.id` (Issue #9)
- **Arquivo:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`loadParticipantesNomes`)
- **Ação:** Usar `docSnap.id` como chave em `participantesNomes.set(docSnap.id, ...)` em vez de `if (data.uid)`, garantindo alinhamento com `carregarRanking()` e `nomeOriginal()`.
- **Validação:** Testar com um documento em `users` sem o campo interno `uid` e confirmar que o nome é resolvido nos modais de palpites e bônus.

### 3.4. Reduzir leituras na coleção `palpites` no painel admin (Issue #7)
- **Arquivo:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`excluirSelecionadosJogosBtn`, `loadPalpites`)
- **Ação:**
  - Em `excluirSelecionadosJogosBtn`, consultar palpites filtrando pelos `gameId` selecionados (`where("gameId", "in", lote)` em lotes de até 30 IDs, limite do operador `in` no Firestore) em vez de ler toda a coleção `palpites`.
  - Em `loadPalpites()`, carregar sob demanda (quando o admin abrir a aba `Palpites`) em vez de disparar na carga inicial do `onAuthStateChanged`, e aplicar filtro de `where("gameId", "==", ...)` ou `where("userId", "==", ...)` quando um filtro estiver selecionado.
- **Validação:** Selecionar 2 jogos e excluir, verificando redução de leituras no Firestore.

### 3.5. Sincronizar lista de times do coração com os jogos cadastrados (Issue #20)
- **Arquivo:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`TIMES_DO_CORACAO`, modal de perfil)
- **Ação:** Unir `TIMES_DO_CORACAO` com `nomesDosTimes()` (removendo duplicatas e ordenando em `pt-BR`) ao montar as opções de `#perfilTime`, mantendo compatibilidade com times já escolhidos.
- **Validação:** Cadastrar um jogo com um time novo no admin e verificar se ele aparece no seletor "Time do coração" do perfil.

### 3.6. Mitigar impacto do fallback em `carregarRanking()` (Issue #6)
- **Arquivo:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`carregarRanking`)
- **Ação:** Exibir aviso claro quando `resumo/ranking` estiver indisponível, e no fallback armazenar o resultado calculado em `sessionStorage` com TTL curto (ex.: 2–5 minutos) para evitar repetir `N + M` leituras a cada recarregamento de página durante uma eventual ausência do resumo.

### 3.7. Exibir critérios de desempate do ranking no mobile (Issue #16)
- **Arquivo:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`@media (max-width: 640px)`, `renderRanking`)
- **Ação:** Em vez de ocultar completamente as colunas `Acertos exatos` e `Acertos de resultado` sem alternativa visual, exibir um resumo compacto abaixo da pontuação na célula `.pontos-col` apenas em telas estreitas (ex.: `2 exatos · 4 res.`) mantendo a tabela legível sem perder informação de desempate.
- **Validação:** Abrir a aba `Ranking` em viewport `<= 640px` com participantes empatados em pontos e verificar que os critérios de desempate ficam visíveis.

---

## Fase 4 — Segurança, Consistência no Servidor e Resiliência

### 4.1. Versionar `firestore.rules` e alinhar validação de prazos (Issues #4 e #11)
- **Novo arquivo:** `firestore.rules` na raiz de `drake_v2`.
- **Ação:**
  - Extrair do console do Firebase (ou reconstruir) as regras de segurança cobrindo `users`, `jogos`, `palpites`, `bonusPerguntas`, `bonusRespostas`, `perfis`, `pagamentos` e `resumo/ranking`.
  - Garantir nas regras do servidor que a comparação de prazo use `request.time` (horário do servidor Firebase), tornando o bloqueio independente do relógio local (`Date.now()`) do dispositivo.
  - Opcionalmente, usar um marcador de tempo de referência do servidor ou tratar `permission-denied` de forma consistente na UI quando o relógio do cliente estiver atrasado.

### 4.2. Tornar `resumo/ranking` e exclusão de conta no Auth independentes do navegador do admin (Issues #1 e #3)
- **Escopo:** Backend serverless (Firebase Cloud Functions — requer plano Blaze — ou script administrativo Node.js com Firebase Admin SDK).
- **Ação:**
  - **Para `resumo/ranking` (Issue #1):** Se o projeto puder utilizar Cloud Functions, mover `recalcularRanking()` para triggers `onDocumentWritten` em `jogos`, `palpites`, `bonusPerguntas`, `bonusRespostas` e `users`, eliminando o risco de a aba do admin ser fechada durante o debounce de 2s. Caso não haja Cloud Functions, adicionar aviso `beforeunload` em `admin.html` enquanto `recalculoTimer` ou `recalculoEmAndamento` estiver ativo, e executar `recalcularRanking()` imediatamente (sem debounce) em ações críticas como finalizar jogo ou corrigir bônus.
  - **Para contas órfãs no Auth (Issue #3):** Criar Cloud Function callable restrita a `role === "admin"` usando Firebase Admin SDK (`admin.auth().deleteUser(uid)`) para remover o login do Authentication junto com os dados do Firestore; alternativamente, disponibilizar um fluxo de reativação/vinculação caso o e-mail já exista no Auth.

### 4.3. Resiliência offline / PWA (Issue #23)
- **Arquivos:** Novo `sw.js` (Service Worker), [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html), [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html)
- **Ação:** Registrar um Service Worker básico para cache de assets estáticos (`HTML`, `js/*.js`, `escudos/*.png`, ícones) com estratégia *network-first* para documentos HTML e *cache-first* para imagens de escudos, melhorando o comportamento de PWA instalado e reduzindo falhas intermitentes de rede.

---

## Ordem Recomendada de Execução

1. **Fase 1** (correções rápidas de bugs e limpeza imediata).
2. **Fase 2** (extração de `js/` compartilhado para eliminar duplicação).
3. **Fase 3** (fluxo de login, reabertura de jogos, indexação de usuários e otimização de leituras).
4. **Fase 4** (versionamento de `firestore.rules`, proteção contra fechamento/Cloud Functions e Service Worker).
