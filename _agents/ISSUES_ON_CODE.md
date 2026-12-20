# Problemas Identificados no Código — `drake_v2`

Este documento lista os problemas identificados nos arquivos [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html), [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) e arquivos auxiliares do projeto, classificados por complexidade.

---

## Complexidade Alta

### 1. Consistência do documento consolidado `resumo/ranking` depende exclusivamente da aba do administrador permanecer aberta
- **Onde:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`agendarRecalculoRanking`, `recalcularRanking`, wrappers `setDoc`/`addDoc`/`updateDoc`/`deleteDoc`).
- **Descrição:** O recálculo de `resumo/ranking` é agendado no navegador do administrador com um `setTimeout` de 2 segundos (`agendarRecalculoRanking`). Se o administrador fechar ou recarregar a página antes do disparo do timer ou durante a execução assíncrona de `recalcularRanking()`, o documento `resumo/ranking` permanece desatualizado em relação às coleções reais do Firestore, fazendo com que `participante.html` exiba pontuações, palpites ou bônus obsoletos.

### 2. Duplicação de regras de negócio críticas e configuração entre múltiplos arquivos
- **Onde:** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) e [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html).
- **Descrição:** Estruturas e funções críticas estão replicadas de forma independente nos arquivos HTML:
  - `CATEGORIAS`, `CATEGORIAS_EXATAS`, `CATEGORIAS_RESULTADO`, `categoriaDoPalpite()`, `calcularPontuacaoPalpite()`, `badgeCategoria()`, `slugTime()`, `iniciaisTime()`, `corTime()` e `TEMPO_INATIVIDADE_MS` existem em cópias separadas em `admin.html` e `participante.html`;
  - `firebaseConfig` está duplicado nos três arquivos;
  - A IIFE do botão de visibilidade de senha está duplicada em `index.html` e `admin.html`.
  Qualquer alteração em apenas um dos arquivos gera divergência de cálculo de pontuação, slugs de escudos ou comportamento de sessão.

### 3. Exclusão de participante deixa conta órfã no Firebase Authentication
- **Onde:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`criarLinhaParticipante`, evento de exclusão).
- **Descrição:** Ao excluir um participante, o código remove os documentos relacionados no Firestore (`palpites`, `bonusRespostas`, `pagamentos`, `perfis` e `users`), mas a conta do usuário permanece ativa no Firebase Authentication. Como consequência, o mesmo e-mail fica bloqueado para novo cadastro pela interface (`auth/email-already-in-use`).

### 4. Regras de segurança do Firestore (`firestore.rules`) ausentes do repositório
- **Onde:** Projeto `drake_v2` (referenciado em [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) e [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html)).
- **Descrição:** O arquivo `firestore.rules` não está versionado no diretório do projeto, embora toda a segurança de acesso (sigilo de palpites abertos, bloqueio de gravação após o prazo, restrição de `pagamentos` e `resumo/ranking`, validação de placares e perfis) dependa dessas regras no servidor. Falhas de permissão ou regras desatualizadas provocam degradação silenciosa de funcionalidades (`pagamentosDisponivel = false`, `bonusDisponivel = false`, fallback em `carregarRanking()`).

---

## Complexidade Média

### 5. Execução duplicada de `handleUser()` no fluxo de login
- **Onde:** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html) (`loginForm` submit e `onAuthStateChanged`).
- **Descrição:** Ao enviar o formulário de login, `signInWithEmailAndPassword()` é chamado e, em seguida, `handleUser(result.user)` é invocado diretamente. Simultaneamente, o login dispara o listener `onAuthStateChanged(auth, ...)`, que também invoca `handleUser(user)`. Isso provoca duas leituras concorrentes em `users/{uid}` e duas tentativas de redirecionamento ou exibição do formulário de troca de senha.

### 6. Fallback de `carregarRanking()` gera múltiplas leituras sequenciais/paralelas no Firestore
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`carregarRanking`).
- **Descrição:** Quando `resumo/ranking` não existe ou falha na leitura, `carregarRanking()` consulta `getTodosPalpites(gameId)` individualmente para cada jogo finalizado e `getRespostasBonus(p.id)` para cada pergunta bônus encerrada, multiplicando o número de leituras no Firestore proporcionalmente ao total de jogos e perguntas.

### 7. Leitura integral da coleção `palpites` em operações administrativas
- **Onde:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`excluirSelecionadosJogosBtn`, `excluirTodosJogosBtn`, `loadPalpites`, `recalcularRanking`, `exportarBtn`).
- **Descrição:** Ao excluir jogos selecionados (`excluirSelecionadosJogosBtn`), o código executa `getDocs(collection(db, "palpites"))` — lendo todos os palpites do banco — para então filtrar no cliente quais pertencem aos `gameId` selecionados. O mesmo padrão de leitura irrestrita ocorre em `loadPalpites()`, `recalcularRanking()` e `exportarBtn`.

### 8. Edição de jogo finalizado com placares em branco não reabre o jogo nem limpa o resultado
- **Onde:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`salvarJogo`, `criarLinhaJogo`).
- **Descrição:** Na edição inline de um jogo que já está `finalizado: true`, caso o administrador apague os dois campos de placar e clique em "Salvar", `salvarJogo()` apenas omite `placarCasa`, `placarFora` e `finalizado` do objeto `updateData`. O documento no Firestore continua com `finalizado: true` e com o placar anterior, embora a mensagem de feedback informe `"Jogo atualizado com sucesso."`.

### 9. Inconsistência na indexação de usuários entre `id` do documento e campo `data.uid`
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`loadParticipantesNomes`, `carregarRanking`, `nomeOriginal`).
- **Descrição:** `loadParticipantesNomes()` preenche `participantesNomes` usando `data.uid` (`if (data.uid) map.set(data.uid, ...)`), enquanto `carregarRanking()` e `nomeOriginal()` utilizam o ID do documento (`doc.id`). Se algum documento em `users` for criado manualmente sem o campo redundante `uid`, o participante aparece no ranking, mas seu nome não é resolvido em `participantesNomes` (exibindo `"Participante"` em modais de palpites e bônus).

### 10. Mutação temporária de estado global (`perfis`) apenas para renderizar preview
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`renderPreviewFoto`).
- **Descrição:** Para gerar a pré-visualização da foto no modal de perfil, `renderPreviewFoto()` altera diretamente o `Map` global `perfis` com a imagem em edição e depois tenta restaurar ou remover a entrada anterior.

### 11. Controle de prazos no cliente dependente do relógio do dispositivo
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`jogoAindaAberto`, `bonusFechado`, `setInterval`) e [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`loadJogos`, `criarCardBonusAdmin`, `recalcularRanking`).
- **Descrição:** Todas as verificações de abertura e encerramento de jogos e perguntas bônus comparam `Timestamp` com `Date.now()` do navegador do usuário. Dispositivos com data/hora desajustada exibem jogos ou perguntas como abertos/fechados de forma incorreta na interface.

### 12. Cálculo do ranking duplicado entre `participante.html` e exportação Excel de `admin.html`
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`calcularRanking`) e [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`exportarBtn` click).
- **Descrição:** A lógica de agregação de pontos, bônus, critérios de desempate e atribuição de posições compartilhadas é implementada de forma independente nos dois arquivos, criando risco de divergência entre o ranking exibido aos participantes e a aba `Ranking` do backup Excel.

### 13. Duplicação integral do Design System e estilos base entre arquivos
- **Onde:** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) e [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html).
- **Descrição:** Todo o bloco `:root` (22 variáveis CSS), reset global, estilos de `header`, `.main-nav`, `.tabs`, `#globalMessage`, `.table-scroll`, `.senha-wrap` e media queries de `@media (max-width: 640px)` estão replicados em múltiplas páginas sem folha de estilo compartilhada, exigindo manutenção manual sincronizada para qualquer ajuste visual.

### 14. Uso de `!important` e implementação divergente de `.escudo` entre páginas
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`.escudo.com-imagem`, `.ranking-card-header h2`) e [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`.escudo`, `.escudo img`).
- **Descrição:** Em `participante.html`, `.escudo.com-imagem` (linha 394) e `.ranking-card-header h2` (linha 762) utilizam `!important` para sobrescrever regras anteriores. Além disso, `.escudo` tem comportamento divergente entre os arquivos: em `admin.html` (`26x26`), `.escudo img` aplica `background: var(--card)` para cobrir as iniciais, enquanto em `participante.html` (`22x22`) a ocultação depende da classe `.com-imagem` aplicada via JavaScript.

### 15. Quebra de grid em `form.inline-form .field.largo` no mobile
- **Onde:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`.field.largo` na linha 330 e `@media (max-width: 640px)` na linha 545).
- **Descrição:** No breakpoint mobile (`max-width: 640px`), `form.inline-form` altera o layout para `grid-template-columns: 1fr`, mas `form.inline-form .field.largo` (usado no formulário da aba `Bônus`) mantém `grid-column: span 2`, gerando uma segunda coluna implícita no grid em telas estreitas.

### 16. Ocultação das colunas de desempate do ranking no mobile
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`@media (max-width: 640px)`, linhas 1074–1077).
- **Descrição:** A regra `display: none` nas colunas 4 e 5 de `table.ranking-table` esconde `Acertos exatos` e `Acertos de resultado` em telas de até `640px`, omitindo na visualização mobile os critérios que explicam o desempate entre participantes com a mesma pontuação.

---

## Complexidade Baixa

### 17. Seletor `.modal-titulo` errado em `abrirModalPalpites()`
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`abrirModalPalpites`, linha 2367).
- **Descrição:** A função executa `document.querySelector(".modal-titulo").textContent = ...`, o que seleciona o primeiro elemento `.modal-titulo` do documento — pertencente a `#perfilModalOverlay` ("Meu perfil") — em vez do título dentro de `#palpitesModalOverlay`. Como resultado, o título do modal de palpites nunca é atualizado com a rodada e o título do modal de perfil é sobrescrito.

### 18. Re-renderização periódica descarta digitação não salva no `setInterval` de 30s
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`setInterval` de 30s, linhas 2996–3014).
- **Descrição:** Quando algum jogo expira na janela de 30 segundos (`algumExpirou = true`), `renderDiaAtual()` é invocado e reconstrói todo o `#listaJogosDia` (`innerHTML = ""`). Se o participante estiver digitando o placar de outro jogo do mesmo dia dentro da janela de debounce de `800ms` antes do salvamento automático, o campo é destruído e o valor digitado é perdido.

### 19. Falta de bloqueio contra duplo envio no formulário de cadastro de jogo
- **Onde:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (`formJogo` submit).
- **Descrição:** Diferente de `formParticipante` e `formBonus`, o listener `submit` de `formJogo` não desabilita o botão de envio enquanto `addDoc(collection(db, "jogos"), ...)` está em execução, permitindo que cliques repetidos cadastrem o mesmo jogo várias vezes.

### 20. Lista fixa de times do coração dessincronizada dos times cadastrados nos jogos
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`TIMES_DO_CORACAO` vs `nomesDosTimes`).
- **Descrição:** `TIMES_DO_CORACAO` é uma lista estática hardcoded no script, enquanto as perguntas bônus do tipo `"time"` usam `nomesDosTimes()` (derivado dinamicamente dos jogos cadastrados). Times adicionados aos jogos que não constem em `TIMES_DO_CORACAO` não ficam disponíveis para escolha no perfil.

### 21. Metadados de nome e comentários desatualizados
- **Onde:** [manifest.json](file:///c:/Users/glaub/workspace/drake_v2/manifest.json) e [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html) (linha 69).
- **Descrição:** `manifest.json` ainda usa `"name": "Bolão Boteco do Francis 27"`, enquanto as páginas HTML exibem `"Boteco do Francis"`. Em `index.html`, o comentário CSS `/* evita o "27" sozinho na segunda linha */` faz referência a esse título antigo.

### 22. Arquivo residual sem utilização e `README.md` mínimo
- **Onde:** [escudos/teste.png](file:///c:/Users/glaub/workspace/drake_v2/escudos/teste.png) e [README.md](file:///c:/Users/glaub/workspace/drake_v2/README.md).
- **Descrição:** `escudos/teste.png` possui 2 bytes e não corresponde a nenhum time válido; `README.md` contém apenas `# drake`, sem documentação do projeto.

### 23. Dependência exclusiva de CDNs externas sem fallback local
- **Onde:** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) e [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html).
- **Descrição:** Firebase SDK (`10.12.2`), SheetJS (`xlsx@0.18.5`) e Google Fonts são carregados exclusivamente de CDNs externas (`gstatic.com`, `cdnjs.cloudflare.com`, `fonts.googleapis.com`). Apesar de possuir `manifest.json` de PWA, a aplicação não possui Service Worker nem assets locais para operação offline ou resiliência a indisponibilidade de CDN.

### 24. Estilos inline misturados ao HTML estrutural
- **Onde:** [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (aba `Jogos` e aba `Palpites`).
- **Descrição:** Contêineres e botões (como o bloco de importação de planilha, `#importJogosBtn`, `#excluirSelecionadosJogosBtn`, `#excluirTodosJogosBtn` e `#atualizarPalpitesBtn`) possuem propriedades visuais extensas definidas diretamente em atributos `style="..."` no HTML em vez de classes CSS dedicadas.

### 25. Regras CSS mortas (não utilizadas) em `participante.html`
- **Onde:** [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (`.tipo-acerto.exato`, `.tipo-acerto.resultado`, `.tipo-acerto.errou`, linhas 563–565).
- **Descrição:** Essas três classes permanecem definidas no `<style>`, mas nunca são aplicadas no DOM porque `badgeCategoria()` define `color` e `background` inline a partir de `CATEGORIAS`.

### 26. Bloco `<style>` secundário posicionado ao final do `<body>`
- **Onde:** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html) (linhas 434–444) e [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (linhas 2752–2765).
- **Descrição:** As regras de `.senha-wrap` e `button.olho-senha` são declaradas em um segundo bloco `<style>` no final do `<body>` em vez de estarem agrupadas com os demais estilos no `<head>`.
