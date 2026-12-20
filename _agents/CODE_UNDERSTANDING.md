# Entendimento do Código — `drake_v2` (Bolão Boteco do Francis)

## 1. Visão Geral

O projeto **`drake_v2`** é uma aplicação web progressiva (**PWA**) estática, sem etapa de build ou bundler, escrita em **HTML, CSS e JavaScript (ES Modules)** puros. O sistema implementa um **bolão de futebol entre amigos** ("Bolão Boteco do Francis 27" / "Bolão do Paulistão entre amigos"), utilizando **Firebase Authentication** e **Cloud Firestore** (SDK `10.12.2` via CDN) como backend serverless.

- **Idioma da interface e código:** Português (`pt-BR`).
- **Identidade visual:** Tema claro inspirado no Sofascore (`#edf1f6` de fundo, `#374df5` como cor primária, fonte `Barlow Condensed` do Google Fonts).
- **Deploy esperado:** Hospedagem estática (ex.: GitHub Pages), com caminhos relativos e manifesto PWA (`manifest.json`).

---

## 2. Estrutura de Arquivos

| Arquivo / Pasta | Função |
| --- | --- |
| `index.html` | Tela de login, fluxo de "Esqueci minha senha" e troca obrigatória de senha no primeiro acesso (`precisaTrocarSenha`). Redireciona para `admin.html` ou `participante.html` conforme o papel (`role`). |
| `participante.html` | Área principal do usuário: envio/edição automática de palpites por dia, visualização de palpites dos outros após o fechamento, ranking geral e por rodada, histórico individual, perfil (apelido/foto/time do coração), perguntas bônus, regras e compartilhamento no WhatsApp. |
| `admin.html` | Painel administrativo: cadastro/edição/exclusão de participantes, controle de pagamento, cadastro/edição/importação em massa de jogos via Excel, verificação de escudos, gestão/edição de palpites, criação/correção de perguntas bônus, recálculo manual/automático do ranking consolidado e backup completo em Excel. |
| `manifest.json` | Manifesto PWA (`standalone`, `portrait`, ícones `icon-192.png` e `icon-512.png`). |
| `icon-192.png`, `icon-512.png`, `logo-256.png` | Ícones do PWA e logotipo exibido no cabeçalho e login. |
| `escudos/*.png` | Imagens dos escudos dos clubes (31 times + `teste.png`), mapeadas por slug do nome do time (ex.: `São Paulo` → `escudos/sao-paulo.png`). |
| `README.md` | Contém apenas `# drake`. |

---

## 3. Modelo de Dados (Cloud Firestore)

Projeto Firebase configurado: `bolao-drake` (`bolao-drake.firebaseapp.com`).

### Coleções utilizadas

1. **`users/{uid}`**
   - `nome` (string), `email` (string), `uid` (string), `role` (`"admin"` ou `"participante"`), `precisaTrocarSenha` (boolean).
2. **`jogos/{gameId}`**
   - `timeCasa` (string), `timeFora` (string), `dataHora` (`Timestamp`), `rodada` (number 1–99 ou `null`), `placarCasa` (number 0–99 ou `null`), `placarFora` (number 0–99 ou `null`), `finalizado` (boolean).
3. **`palpites/{uid}_{gameId}`**
   - ID determinístico no formato `${userId}_${gameId}`.
   - `userId`, `gameId`, `placarCasa` (0–99), `placarFora` (0–99).
   - Campos gravados pelo admin ao finalizar o jogo: `categoria`, `pontos`, `acertoExato` (boolean), `acertoResultado` (boolean).
4. **`bonusPerguntas/{perguntaId}`**
   - `texto` (string, até 120 chars), `tipo` (`"time"` ou `"texto"`), `pontos` (number 1–500), `prazo` (`Timestamp`).
5. **`bonusRespostas/{uid}_{perguntaId}`**
   - ID determinístico no formato `${userId}_${perguntaId}`.
   - `userId`, `perguntaId`, `resposta` (string).
   - Campos gravados na correção pelo admin: `acertou` (boolean), `pontos` (number).
6. **`perfis/{uid}`**
   - `apelido` (string, até 20 chars), `time` (string, time do coração), `foto` (data URL JPEG `160x160` comprimida para caber no limite do documento, `<= 45000` caracteres).
7. **`pagamentos/{uid}`**
   - Coleção restrita ao admin para controle financeiro sem exposição aos participantes: `pago` (boolean), `atualizadoEm` (`Timestamp`).
8. **`resumo/ranking`** (documento único de cache/otimização)
   - `versao` (`2`), `atualizadoEm` (`Timestamp`).
   - `palpites`: mapa `{ [gameId]: { [uid]: [placarCasa, placarFora, pontos, categoria] } }` contendo **apenas jogos finalizados** (preservando o sigilo de jogos abertos).
   - `bonus`: mapa `{ [perguntaId]: { [uid]: [resposta, pontos | null] } }` contendo **apenas perguntas com prazo encerrado**.

### Estratégia de economia de leituras (`resumo/ranking`)

Em `admin.html`, wrappers sobre `setDoc`, `addDoc`, `updateDoc` e `deleteDoc` interceptam qualquer escrita nas coleções `jogos`, `palpites`, `bonusPerguntas`, `bonusRespostas` e `users`, agendando via debounce de 2 segundos (`agendarRecalculoRanking`) a regeneração do documento `resumo/ranking`.

Em `participante.html`, `carregarRanking()` tenta ler primeiro `resumo/ranking` (1 leitura no Firestore) em vez de consultar os palpites de cada jogo finalizado individualmente; caso `resumo/ranking` não exista ou falhe, recorre ao modo reserva (leitura jogo a jogo).

---

## 4. Autenticação, Papéis e Segurança

- **Guarda de rota:** `index.html` verifica `onAuthStateChanged` e o campo `role` em `users/{uid}`. `admin.html` exige `role === "admin"`, enquanto `participante.html` aceita participantes e admins (exibindo o menu de navegação `Participante | Admin` apenas para admins).
- **Primeiro acesso:** Contas criadas pelo admin recebem `precisaTrocarSenha: true`. No primeiro login em `index.html`, o usuário é obrigado a definir uma nova senha (`updatePassword`) antes de acessar o sistema.
- **Criação de contas pelo admin:** `criarContaParticipante()` inicializa um app Firebase secundário com `inMemoryPersistence`, evitando que o login do novo participante derrube a sessão atual do administrador.
- **Expiração por inatividade:** Tanto `admin.html` quanto `participante.html` encerram a sessão (`signOut`) após **1 hora** sem interação (`mousemove`, `mousedown`, `keydown`, `scroll`, `touchstart`, `click`) e redirecionam para `index.html?sessaoExpirada=1`.
- **Regras do Firestore:** O arquivo `firestore.rules` não está presente neste diretório, mas o código referencia restrições esperadas no servidor: validação de placares (0–99), bloqueio de palpites após o prazo, proteção da coleção `pagamentos` apenas para admin e proteção de leitura de `palpites` de jogos ainda abertos.

---

## 5. Regras de Negócio

### Prazo dos palpites
- Um jogo fica aberto para palpites até **1 hora antes** de `dataHora` (`UMA_HORA_MS = 60 * 60 * 1000`).
- Após esse limite, os campos ficam bloqueados e o card do jogo passa a abrir um modal com os palpites de todos os participantes.

### Sistema de Pontuação (`CATEGORIAS`)
As categorias são **mutuamente exclusivas** (vale apenas a maior pontuação atingida no jogo):

| Chave | Nome | Pontos | Regra |
| --- | --- | --- | --- |
| `especial` | Placar Especial | 50 | Placar exato em goleada ($\|rc - rf\| \ge 4$ ou $rc + rf \ge 6$). |
| `exato` | Placar Exato | 35 | Placar exato sem ser goleada. |
| `vencedor_gols` | Vencedor + Gols | 25 | Acertou o vencedor e os gols do vencedor. |
| `vencedor_dif` | Vencedor + Diferença | 20 | Acertou o vencedor e o saldo de gols. |
| `empate` | Empate | 20 | Apostou em empate e deu empate (placar diferente). |
| `vencedor_perd` | Vencedor + Perd. | 15 | Acertou o vencedor e os gols do perdedor. |
| `vencedor` | Vencedor | 10 | Acertou apenas quem venceu. |
| `dif_gols` | Diff + Gols | 10 | Errou o resultado, mas acertou a diferença absoluta de gols e os gols de um dos times. |
| `diferenca` | Diferença | 5 | Errou o resultado, mas acertou a diferença absoluta de gols. |
| `gols_time` | Gols de um Time | 5 | Errou o resultado, mas acertou os gols de um dos dois times. |
| `errou` | Errou | 0 | Nenhuma das anteriores. |

### Classificação e Desempate
- **Ranking Geral:** soma pontos dos jogos finalizados + pontos das perguntas bônus corrigidas.
- **Ranking por Rodada:** soma apenas os jogos finalizados daquela rodada (sem bônus).
- **Critérios de desempate:**
  1. Maior pontuação total;
  2. Mais placares exatos (`especial` ou `exato`);
  3. Mais acertos de resultado (`vencedor_gols`, `vencedor_dif`, `empate`, `vencedor_perd`, `vencedor`);
  4. Ordem alfabética (`pt-BR`).
- Empates em todos os critérios compartilham a mesma posição (ex.: `1º`, `1º`, `3º`).

---

## 6. Funcionalidades Principais por Página

### `participante.html`
- **Aba Palpites:** Navegação por dias com jogos (setas `< >` e calendário popover), agrupamento por `Rodada N`, auto-save com debounce de `800ms` e ao sair do campo, avanço automático de foco entre os inputs de placar ao digitar 1 dígito, relógio regressivo atualizado a cada 30s e banner/badges de palpites e bônus pendentes.
- **Aba Ranking:** Cards de resumo (total de participantes, jogos finalizados, líder atual), filtro Geral/Rodada, barra proporcional de pontos, medalhas para top 3 (quando `pontos > 0`), botão de compartilhamento formatado para WhatsApp (`wa.me`) e modal de histórico detalhado ao clicar no nome de qualquer participante.
- **Aba Bônus:** Lista perguntas abertas (campo de seleção de time ou texto livre) e encerradas (exibe acerto/erro e permite carregar as respostas de todos os participantes).
- **Aba Regras:** Renderizada dinamicamente a partir de `CATEGORIAS`, `EXEMPLOS_CATEGORIA` e `bonusPerguntas`.
- **Modal Meu Perfil:** Permite definir apelido, escolher o time do coração (`TIMES_DO_CORACAO`) e enviar foto de perfil recortada/comprimida no cliente via `<canvas>`.

### `admin.html`
- **Aba Participantes:** Cadastro de novos participantes com senha provisória, edição de nome, exclusão em cascata no Firestore (palpites, respostas bônus, pagamento, perfil e `users`, alertando que a conta no Firebase Auth deve ser removida manualmente pelo console se necessário), marcação de pagamento e botões para atualizar ranking e baixar backup Excel.
- **Aba Jogos:** Cadastro individual, edição inline (incluindo lançamento de placar final, que dispara o cálculo de pontuação dos palpites daquele jogo), exclusão individual/em lote/total, importação de planilha `.xlsx`/`.xls` via **SheetJS** (`xlsx@0.18.5`) com cabeçalhos `Casa`, `Visitante`, `Data`, `Hora` e opcional `Rodada`, além de uma seção expansível que verifica a existência das imagens em `escudos/<slug>.png`.
- **Aba Palpites:** Listagem com filtros por participante e por jogo, edição de placar apostado (recalculando pontos se o jogo já estiver finalizado) e exclusão.
- **Aba Bônus:** Criação/edição/exclusão de perguntas bônus e painel de correção com botão auxiliar para marcar automaticamente respostas equivalentes (ignorando acentos, maiúsculas e espaços extras).
- **Aba Minha Conta:** Alteração de nome do admin e definição/troca de senha (`linkWithCredential` ou `reauthenticateWithCredential` + `updatePassword`).
- **Backup Excel (`exportarBtn`):** Gera um arquivo `bolao-backup-AAAA-MM-DD.xlsx` com 5 abas (`Ranking`, `Participantes`, `Jogos`, `Palpites` e `Bônus`).

---

## 7. Pontos de Atenção Técnicos

- **Código duplicado entre `admin.html` e `participante.html`:** Como não há módulos JS locais compartilhados, a tabela `CATEGORIAS`, as funções de cálculo de pontuação (`categoriaDoPalpite`, `calcularPontuacaoPalpite`), geração de slug/iniciais/cor de escudos e o timer de inatividade estão replicados nos dois arquivos (e o widget de mostrar/ocultar senha está replicado em `index.html` e `admin.html`). Alterações em regras de pontuação exigem atualização sincronizada.
- **Dependências via CDN:** Firebase SDK (`10.12.2`), SheetJS (`xlsx/0.18.5` apenas no `admin.html`) e Google Fonts (`Barlow Condensed`).
- **Fotos em Base64 no Firestore:** As fotos de perfil são armazenadas diretamente como strings JPEG Base64 no documento `perfis/{uid}` (limitadas a 45 KB na compressão), dispensando Firebase Storage.
