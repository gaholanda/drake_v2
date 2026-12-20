# Entendimento dos Estilos (CSS) — `drake_v2`

Este documento descreve a organização, os tokens visuais, os componentes, a responsividade e as particularidades dos estilos presentes nos arquivos [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html), [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) e [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html).

---

## 1. Organização Geral

- **CSS embutido por página:** Não há arquivos `.css` externos. Cada página HTML possui um bloco `<style>` principal no `<head>`.
- **Bloco `<style>` secundário (widget de senha):** [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html) (L434–444) e [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (L2752–2765) incluem um segundo `<style>` ao final do `<body>` para `.senha-wrap` e `button.olho-senha`.
- **Tipografia e reset:** Todas as páginas importam a fonte **`Barlow Condensed`** (pesos `400;500;600;700;800`) do Google Fonts, aplicam `* { box-sizing: border-box; }` e definem `margin: 0; min-height: 100vh; background: var(--bg); color: var(--text); font-family: "Barlow Condensed", sans-serif;` no `body`.

---

## 2. Design System e Tokens (`:root`)

Os três arquivos HTML declaram exatamente o mesmo conjunto de **22 variáveis CSS** no `:root`, formando um tema claro inspirado no Sofascore:

| Grupo | Variáveis | Valores |
| --- | --- | --- |
| **Superfícies e bordas** | `--bg`, `--card`, `--surface`, `--input-bg`, `--border`, `--border-soft` | `#edf1f6`, `#ffffff`, `#f5f7fa`, `#ffffff`, `#d9dee7`, `#eceff4` |
| **Cor primária** | `--primary`, `--primary-hover`, `--primary-soft`, `--primary-soft-2`, `--on-primary` | `#374df5`, `#2a3ed8`, `rgba(55,77,245,0.08)`, `rgba(55,77,245,0.16)`, `#ffffff` |
| **Tipografia** | `--text`, `--text-strong`, `--text-muted` | `#222226`, `#121217`, `#6b7385` |
| **Semânticas** | `--success`, `--success-soft`, `--danger`, `--danger-soft`, `--warning`, `--warning-soft` | `#0e9f3a`, `#e53935`, `#b57800` e suas variantes `rgba` |
| **Pódio** | `--gold`, `--silver`, `--bronze` | `#c99400`, `#8a94a3`, `#b06a2c` |
| **Elevação** | `--shadow`, `--shadow-lg` | Sombras sutis em `rgba(18, 18, 23, ...)` |

---

## 3. Componentes Compartilhados Entre Páginas

### 3.1. Cabeçalho e Navegação (`admin.html` e `participante.html`)
- `header`: Barra superior em `var(--primary)` com sombra azulada, padding `18px 32px` e layout flex (`space-between`).
- `.header-left` + `.logo`: Logotipo `72x72` em círculo branco (`border-radius: 50%; padding: 4px; background: #ffffff`).
- `header h1`: `36px`, peso `800`, `text-wrap: balance`, branco.
- `.main-nav`: Links de navegação entre `participante.html` e `admin.html`, com sublinhado em `.active` (`text-underline-offset: 4px`).
- `.user-area` + `#logoutBtn`: Botão outline branco que inverte para fundo branco e texto `--primary` no `:hover`.

### 3.2. Estrutura Principal, Mensagens e Abas (`admin.html` e `participante.html`)
- `main`: Container centralizado (`max-width: 1000px; padding: 32px 24px 60px`).
- `#globalMessage`: Área de feedback com variantes `.error` (`--danger`) e `.success` (`--success`).
- `.tabs`, `.tab-btn`, `.tab-panel`: Abas com borda inferior ativa (`2px solid var(--primary)`); painéis alternam `display: none` / `display: block` via `.active`.
- `.table-scroll`: Wrapper com `overflow-x: auto` e `-webkit-overflow-scrolling: touch` para tabelas largas.
- `.empty-msg`: Texto centralizado em `--text-muted` para listas vazias.

### 3.3. Campo de Senha com Olho (`index.html` e `admin.html`)
- `.senha-wrap`: Container `position: relative` com `padding-right: 42px` no `input`.
- `button.olho-senha`: Botão `32x32` posicionado à direita (`top: 50%; right: 6px; transform: translateY(-50%)`) exibindo ícone SVG de `20x20`.

---

## 4. Estilos Específicos por Página

### 4.1. `index.html` (Login e 1º Acesso)
- **`body` centralizado:** Usa `display: flex; align-items: center; justify-content: center` para centralizar o card vertical e horizontalmente.
- **`.card`:** Cartão branco (`max-width: 380px`, `border-radius: 14px`, `padding: 40px 32px`, borda `var(--primary-soft)`), logo `120x120`, título `32px` e subtítulo.
- **Formulário:** `.field` com labels `13px`, inputs com foco em `var(--primary)`, `button.primary-btn` em largura total e `.link-btn` para `"Esqueci minha senha"`.

### 4.2. `admin.html` (Painel Administrativo)
- **`.content-card`:** Cartão branco único (`border-radius: 14px`, `padding: 24px`) que envolve todas as abas.
- **`form.inline-form`:** Grid responsivo `repeat(auto-fit, minmax(140px, 1fr))` sobre fundo `--surface`; suporta `.field.largo` (`grid-column: span 2`) para o texto da pergunta bônus.
- **Tabelas e badges:** `table` com cabeçalho em caixa alta (`13px`), linhas separadas por `--border-soft`, e `.badge` em pílula (`border-radius: 999px`) nas variantes `.ok`, `.pending` e `.admin`.
- **Controles de linha e ações:** Botões de edição inline (`.edit-participante-btn`, `.edit-jogo-btn`, `.edit-palpite-btn`, `.save-edit-btn`, `.cancel-edit-btn`), exclusão outline vermelha (`.delete-*-btn`), botões `.acao-btn` (e `.acao-btn.cheio`), `.placar-input` (`48px`), e `.pago-label` com checkbox `18x18` (`accent-color: var(--success)`).
- **Seções expansíveis de jogos (`details.jogos-secao`):** Cartões em `--surface` com marcador customizado (`summary::before { content: "▸" }` rotacionado `90deg` em `[open]`).
- **Verificação de escudos:** `.escudo` (`26x26` circular) sobrepondo `img` (`background: var(--card)`) e `code.arquivo-escudo` (`user-select: all`).
- **Bônus admin:** `.bonus-admin-card`, `.bonus-correcao` e `.bonus-correcao-topo`.

### 4.3. `participante.html` (Área do Participante)
- **Navegação de dias e calendário popover:**
  - `.rodada-nav`, `.rodada-arrow` (`40x40`), `.seletor-data-btn`.
  - `.calendario-popover` (`280px`, `z-index: 20`, sombra `--shadow-lg`) com `.calendario-grid` em 7 colunas (`aspect-ratio: 1`) e estados `.vazio`, `.tem-jogo`, `.hoje` (anel `--gold`) e `.selecionado`.
- **Lista e cards de jogos (estilo placar):**
  - `#listaJogosDia:not(:empty)` forma um cartão único com `.rodada-titulo` (`--surface`, caixa alta) e linhas `.jogo-card`.
  - `.jogo-tempo` (`64px` à esquerda com borda direita), `.jogo-status` (`.aberto`, `.pendente`), `.jogo-prazo` (prefixo `⏱ ` via `::before`, variante `.urgente` em `--danger`), e `.jogo-card.pendente` destacado com borda interna esquerda laranja (`box-shadow: inset 3px 0 0 var(--warning)`).
  - `.jogo-times`, `.time-linha` (variantes `.vencedor` em peso `800` e `.perdedor` em `--text-muted`), `.escudo` (`22x22` com `.escudo.com-imagem`), `.placar-input` (`44px`, borda `--success` quando `.jogo-card.salvo`).
  - `.palpite-estado` (`46px` à direita) com estados `.salvo`, `.salvando` (spinner CSS com `@keyframes girar`), `.incompleto`, `.apagado` e `.erro`.
- **Pendências e badges:** `.tab-badge` (pílula laranja nas abas) e `.aviso-pendentes` (banner em `--warning-soft` com `.aviso-btn` e `.aviso-btn.secundario`).
- **Ranking e estatísticas:**
  - `.stats-row` (`repeat(auto-fit, minmax(220px, 1fr))`) com `.stat-card` (borda superior `3px solid var(--primary)`) e `.stat-card.lider` (borda `--gold`).
  - `.ranking-card`, `.ranking-card-header`, `.whatsapp-btn` (verde `#1fa855` / `#178a45`).
  - `table.ranking-table` com destaque de fundo para `.posicao-1`, `.posicao-2`, `.posicao-3`, `.numero-podio` (sublinhado `4px` em ouro/prata/bronze), `.barra-bg` + `.barra-fill` (gradiente `--primary` → `#7d8dff`), e `.nome-btn`.
- **Modais (Palpites, Histórico e Perfil):**
  - `.modal-overlay` (`position: fixed; inset: 0; z-index: 1000`), `.modal-box` (`max-width: 560px; max-height: 80vh`), `.modal-header`, `table.modal-table`, `tr.linha-usuario` (`--primary-soft`).
  - `.tipo-acerto` (pílula para categoria de pontuação).
- **Bônus, Regras e Perfil:**
  - `.bonus-card` (com `.pendente` usando borda esquerda `--warning`), `.bonus-pontos`, `.bonus-acertou`, `.bonus-errou`.
  - `.regras-card` e `table.regras-tabela`.
  - `.avatar` (`28x28`, e `.avatar.grande` `88x88`), `.perfil-btn` (pílula translúcida no header), `.nome-bloco` / `.nome-cadastro`, `.perfil-form` e `.perfil-salvar`.

---

## 5. Responsividade (Media Queries)

| Arquivo | Breakpoint | Principais Adaptações |
| --- | --- | --- |
| `index.html` | `@media (max-width: 400px)` | Alinha o card ao topo (`padding-top: 48px`), reduz padding do `.card` (`28px 22px`), `h1` para `28px` e logo para `100x100`. |
| `admin.html` | `@media (max-width: 640px)` | Header empilhado em coluna, logo `56x56`, `h1` `24px`, `.tabs` com rolagem horizontal sem quebra de linha, `form.inline-form` em 1 coluna, tabelas em `13px` e `.placar-input` em `40px`. |
| `participante.html` | `@media (max-width: 640px)` | Mesmas adaptações de header/tabs do `admin.html`; reduz `.calendario-popover` para `240px`; `.stats-row` vira grid de 2 colunas com `.stat-card.lider` ocupando largura total (`grid-column: 1 / -1`); `.whatsapp-btn` com `flex: 1`; em `table.ranking-table`, **oculta as colunas 4 e 5** (`Acertos exatos` e `Acertos de resultado`) para caber em telas estreitas. |

---

## 6. Observações Sobre os Estilos Atuais

- **Replicação de CSS entre arquivos:** Todo o bloco `:root`, reset, header, tabs e regras mobile de header/tabs estão duplicados entre `admin.html` e `participante.html` (e `:root` também em `index.html`).
- **Classes de pontuação não utilizadas em `participante.html`:** As classes `.tipo-acerto.exato`, `.tipo-acerto.resultado` e `.tipo-acerto.errou` (L563–565) permanecem no `<style>`, mas `badgeCategoria()` aplica `color` e `background` inline a partir do objeto `CATEGORIAS`.
- **Estilos inline pontuais no HTML de `admin.html`:** Elementos da aba `Jogos` (bloco de importação Excel, botões de seleção/exclusão em lote) e da aba `Palpites` (botão `Atualizar lista`) utilizam atributos `style="..."` diretamente nas tags HTML em vez de classes CSS dedicadas.
- **Diferença sutil em `.escudo img`:** Em `admin.html`, `.escudo img` define `background: var(--card)` para cobrir as iniciais; em `participante.html`, as iniciais e o fundo colorido são ocultados via classe `.escudo.com-imagem` (`background: transparent !important; color: transparent`) adicionada no `onload` da imagem.
