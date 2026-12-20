# Plano de Melhoria — Bolão Boteco do Francis (`drake_v2`)

Este documento consolida e detalha o plano de melhoria arquitetural, visual e operacional do projeto **Bolão Boteco do Francis**, tendo como base o diagnóstico em [SOBRE_PROJETO.md](file:///c:/Users/glaub/workspace/drake_v2/_md/SOBRE_PROJETO.md) e as diretrizes iniciais em [PLANO_MELHORIA.md](file:///c:/Users/glaub/workspace/drake_v2/_md/PLANO_MELHORIA.md).

---

## 1. Diagnóstico do Estado Atual

Com base na inspeção da estrutura atual de `drake_v2/`:

- **Monolitos HTML com CSS e JS embutidos**:
  - [index.html](file:///c:/Users/glaub/workspace/drake_v2/index.html) (~16,9 KB / 473 linhas)
  - [admin.html](file:///c:/Users/glaub/workspace/drake_v2/admin.html) (~113,3 KB)
  - [participante.html](file:///c:/Users/glaub/workspace/drake_v2/participante.html) (~114,9 KB)
  - Toda a estilização (`<style>`) e lógica (`<script type="module">`) reside dentro dos arquivos HTML, dificultando manutenção, reutilização e testes.
- **Duplicação de código e regras de negócio**:
  - Configuração do Firebase (`firebaseConfig` e inicialização do SDK v10.12.2), helpers utilitários (`escapeHtml`, `lerPlacar`, `traduzirErroAuth`, `slugTime`, formatação de datas) e regras de pontuação (`categoriaDoPalpite`, `calcularPontuacaoPalpite`) ficam acoplados às páginas.
  - Tokens visuais (`:root` com variáveis CSS do tema) e estilos de componentes (cards, botões, tabelas, modais, mensagens) estão replicados entre os HTMLs.
- **Estrutura de pastas parcialmente preparada**:
  - Já existem diretórios vazios criados para a refatoração (`pages/`, `templates/`, `assets/css/`, `assets/icons/`, `assets/img/escudos/`, `js/config/`, `js/core/`, `js/pages/{admin,index,participante}/`, `tests/`), enquanto os arquivos ativos ainda estão na raiz (`*.html`, `escudos/`, `icon-192.png`, `icon-512.png`, `logo-256.png`).
- **Lacunas de UX, PWA e Qualidade**:
  - Ausência de indicadores consistentes de carregamento (`loading`) durante operações assíncronas com Firebase Auth e Firestore.
  - [manifest.json](file:///c:/Users/glaub/workspace/drake_v2/manifest.json) já existe na raiz, mas não há `service-worker.js` nem `offline.html` para cache de estáticos e suporte offline.
  - Não há `package.json` nem suíte de testes automatizados em `tests/`.

---

## 2. Objetivos e Diretrizes Técnicas

1. **Zero regressão funcional**: Manter 100% das funcionalidades atuais (autenticação, gestão de participantes/pagamentos, cadastro e importação Excel de jogos, registro de palpites, cálculo e exibição de classificação).
2. **Arquitetura modular nativa (ES Modules)**: Organizar o JavaScript em módulos ES (`import`/`export`) compatíveis diretamente com navegadores modernos e hospedagem estática, sem exigir bundler complexo para rodar a aplicação.
3. **Separação clara de responsabilidades**:
   - `config/`: configurações (Firebase, constantes de pontuação e rotas).
   - `core/`: utilitários puros, formatadores, estado de carregamento, sistema de mensagens e carregador de templates.
   - `services/`: comunicação isolada com Firebase Auth e Firestore.
   - `features/`: regras de negócio reutilizáveis (cálculo de pontuação, ranking, escudos/times).
   - `pages/{page}/controllers/`: orquestração da interface e eventos de cada tela.
4. **Experiência de usuário resiliente**: Estados explícitos de loading/erro, feedback visual padronizado, cache de assets estáticos e tela offline dedicada.
5. **Testabilidade**: Isolar lógica pura (pontuação, ranking, parsers, validações) para permitir execução de testes automatizados rápidos via Node/Vitest.

---

## 3. Estrutura de Pastas Alvo

Alinhada ao [PLANO_MELHORIA.md](file:///c:/Users/glaub/workspace/drake_v2/_md/PLANO_MELHORIA.md) e aproveitando os diretórios já existentes em `drake_v2/`:

```text
drake_v2/
├── index.html                    # Entrypoint raiz (ou redirect/shell para compatibilidade com start_url)
├── pages/                        # Páginas HTML da aplicação
│   ├── index.html
│   ├── admin.html
│   └── participante.html
├── templates/                    # Fragmentos HTML reutilizáveis (header, nav, modal, loader, toast)
├── assets/
│   ├── css/
│   │   ├── tokens.css            # Variáveis :root e tipografia
│   │   ├── base.css              # Reset, layout base, botões, cards, mensagens, loading
│   │   ├── index.css
│   │   ├── admin.css
│   │   └── participante.css
│   ├── img/
│   │   ├── logo-256.png
│   │   └── escudos/              # Escudos dos times (migrados de drake_v2/escudos/)
│   └── icons/
│       ├── icon-192.png
│       └── icon-512.png
├── js/
│   ├── config/
│   │   ├── firebase.js           # firebaseConfig, inicialização de app/auth/db e app secundário
│   │   └── constants.js          # Regras de pontuação, coleções Firestore, rotas
│   ├── core/
│   │   ├── dom.js                # escapeHtml, helpers de seleção/renderização
│   │   ├── date.js               # formatDataHora, dataHoraMs, toDatetimeLocalValue
│   │   ├── loading.js            # Controle de estado de carregamento (global e por botão/seção)
│   │   ├── notifications.js      # showGlobalMessage e feedback de erro/sucesso
│   │   ├── templates.js          # Carregamento e injeção de fragmentos de templates/
│   │   └── pwa.js                # Registro do Service Worker e detecção online/offline
│   ├── services/
│   │   ├── authService.js        # Login, logout, troca de senha, criação de usuário secundário
│   │   ├── participantesService.js
│   │   ├── pagamentosService.js
│   │   ├── jogosService.js
│   │   ├── palpitesService.js
│   │   └── rankingService.js
│   ├── features/
│   │   ├── scoring.js            # lerPlacar, categoriaDoPalpite, calcularPontuacaoPalpite
│   │   ├── ranking.js            # Cálculo e ordenação da classificação
│   │   ├── teams.js              # slugTime, iniciaisTime, corTime, resolução de escudos
│   │   └── excelImport.js        # Leitura/parse de planilhas XLSX (excelDataParaPartes, etc.)
│   └── pages/
│       ├── index/
│       │   ├── index.js
│       │   └── controllers/
│       │       └── loginController.js
│       ├── participante/
│       │   ├── participante.js
│       │   └── controllers/
│       │       ├── palpitesController.js
│       │       ├── classificacaoController.js
│       │       └── perfilController.js
│       └── admin/
│           ├── admin.js
│           └── controllers/
│               ├── participantesController.js
│               ├── pagamentosController.js
│               ├── jogosController.js
│               ├── palpitesController.js
│               ├── rankingController.js
│               └── importacaoController.js
├── tests/                        # Testes automatizados (unitários de lógica pura)
├── manifest.json
├── service-worker.js
├── offline.html
├── package.json
└── README.md
```

> **Nota sobre caminhos de páginas e PWA**: Como servidores estáticos (GitHub Pages, Firebase Hosting, etc.) servem `index.html` na raiz por padrão, recomenda-se manter um `index.html` na raiz (seja como a própria página de login apontando para `./assets/...` e `./js/...`, ou como redirecionamento imediato para `./pages/index.html`) para garantir que `start_url: "./index.html"` no `manifest.json` continue funcionando sem quebra de links.

---

## 4. Plano de Execução em Fases

### Fase 1 — Fundação, Configuração e Núcleo Compartilhado
**Objetivo**: Eliminar duplicação de configuração Firebase, regras de negócio e utilitários, além de criar a infraestrutura de loading.

- [ ] **1.1. Configuração Firebase (`js/config/firebase.js` e `js/config/constants.js`)**
  - Extrair `firebaseConfig` e exports de `app`, `auth`, `db` (Firestore) usando o SDK v10.12.2.
  - Encapsular helper `criarAppSecundario()` para criação de contas de participantes pelo admin sem derrubar a sessão atual.
  - Centralizar nomes de coleções do Firestore e parâmetros de pontuação em `constants.js`.
- [ ] **1.2. Utilitários Core (`js/core/`)**
  - `dom.js`: `escapeHtml` e helpers seguros de manipulação de DOM.
  - `date.js`: `formatDataHora`, `dataHoraMs`, `toDatetimeLocalValue`.
  - `notifications.js`: unificar `showGlobalMessage(text, type)` e `traduzirErroAuth(err)`.
  - `loading.js`: implementar gerenciador de estado de carregamento (overlay global com spinner acessível + helper `withLoading(elementOrKey, asyncFn)` para desabilitar botões e exibir feedback durante chamadas ao Firebase).
- [ ] **1.3. Regras de Negócio Puras (`js/features/`)**
  - `scoring.js`: extrair `lerPlacar`, `categoriaDoPalpite`, `calcularPontuacaoPalpite`, `badgeCategoria`.
  - `teams.js`: extrair `slugTime`, `iniciaisTime`, `corTime` e caminho padronizado para `assets/img/escudos/`.
  - `ranking.js`: extrair lógica pura de consolidação e desempate da classificação.
- [ ] **1.4. Camada de Serviços (`js/services/`)**
  - Isolar chamadas `getDoc`, `getDocs`, `setDoc`, `addDoc`, `updateDoc`, `deleteDoc` e `afetaRanking` em módulos de serviço por domínio (`authService`, `jogosService`, `palpitesService`, `participantesService`, `pagamentosService`, `rankingService`).

**Critério de aceite**: Todos os módulos em `js/config/`, `js/core/`, `js/features/` e `js/services/` criados sem dependência circular e com funções puras desacopladas do DOM.

---

### Fase 2 — Organização de Assets e Separação do CSS
**Objetivo**: Centralizar recursos visuais e remover todo `<style>` inline dos arquivos HTML.

- [ ] **2.1. Reorganização de Imagens e Ícones**
  - Mover os arquivos de `drake_v2/escudos/*.png` para `drake_v2/assets/img/escudos/` (removendo arquivos temporários como `teste.png`, se não utilizados).
  - Mover `logo-256.png` para `assets/img/logo-256.png` e `icon-192.png`, `icon-512.png` para `assets/icons/`.
  - Atualizar `manifest.json` e referências de `<link rel="icon">` / `<link rel="apple-touch-icon">`.
- [ ] **2.2. Extração e Modularização do CSS (`assets/css/`)**
  - Criar `tokens.css` com todas as variáveis `:root` (cores, sombras, tema claro).
  - Criar `base.css` com estilos compartilhados (reset, tipografia *Barlow Condensed*, cards, botões, inputs, tabelas, badges, modais, mensagens globais e componente de `loading`).
  - Criar `index.css`, `admin.css` e `participante.css` apenas com as regras específicas de cada página.

**Critério de aceite**: Nenhum arquivo HTML contém blocos `<style>` inline; todas as imagens e escudos carregam a partir de `assets/`.

---

### Fase 3 — Templates HTML e Refatoração das Páginas
**Objetivo**: Reduzir o tamanho e a complexidade de `index.html`, `admin.html` e `participante.html`, separando markup, templates e controladores.

- [ ] **3.1. Templates Reutilizáveis (`templates/` + `js/core/templates.js`)**
  - Identificar blocos repetidos entre `admin.html` e `participante.html` (ex.: cabeçalho/navbar com link ativo e botão sair, container de mensagem global, modal de alteração de senha, overlay de loading).
  - Criar arquivos parciais em `templates/` e um carregador assíncrono simples via `fetch` em `js/core/templates.js` (com cache em memória para evitar requisições repetidas).
- [ ] **3.2. Modularização de `index` (`js/pages/index/`)**
  - Extrair lógica de login e redirecionamento por perfil (`admin` vs `participante`) para `loginController.js` e `index.js`.
- [ ] **3.3. Modularização de `participante` (`js/pages/participante/`)**
  - Separar em controladores: registro/edição de palpites (`palpitesController.js`), visualização de classificação (`classificacaoController.js`) e painel do usuário/senha (`perfilController.js`).
- [ ] **3.4. Modularização de `admin` (`js/pages/admin/`)**
  - Quebrar o monolito `admin.html` em controladores focados:
    - `participantesController.js`
    - `pagamentosController.js`
    - `jogosController.js`
    - `importacaoController.js` (lógica SheetJS/XLSX isolada em `js/features/excelImport.js`)
    - `palpitesController.js`
    - `rankingController.js` (recalculo agendado e status do ranking)
- [ ] **3.5. Aplicação de Estados de Loading**
  - Integrar `loading.js` no carregamento inicial de cada página e em ações críticas (salvar palpite, salvar jogo, importar planilha, recalcular ranking, login).

**Critério de aceite**: Nenhum HTML contém `<script>` inline de lógica de negócio; todas as telas operam com `<script type="module" src="...">` e exibem feedback de carregamento nas operações com Firebase.

---

### Fase 4 — PWA, Service Worker e Experiência Offline
**Objetivo**: Melhorar performance de carregamento, habilitar cache de estáticos e oferecer tratamento adequado quando sem internet.

- [ ] **4.1. Página Offline (`offline.html`)**
  - Criar `offline.html` utilizando `tokens.css`/`base.css` (ou CSS mínimo embutido para garantia de renderização sem rede) informando que o usuário está sem conexão, com botão para tentar recarregar.
- [ ] **4.2. Service Worker (`service-worker.js`)**
  - Versionar cache (`CACHE_NAME`, ex.: `bolao-francis-v1`).
  - Pré-cachear shell da aplicação (HTMLs, CSSs, JS principais, `manifest.json`, `offline.html`, logo e ícones).
  - Estratégias de fetch:
    - **Network-First com fallback para `offline.html`** em requisições de navegação (`request.mode === 'navigate'`).
    - **Cache-First (ou Stale-While-Revalidate)** para assets estáticos locais (`assets/`, `js/`, `templates/`).
    - **Network-Only (bypass)** para requisições externas do Firebase (`googleapis.com`, `firebaseio.com`, `gstatic.com`), garantindo que dados em tempo real e autenticação nunca sirvam respostas obsoletas do cache do SW.
- [ ] **4.3. Registro e Detecção de Rede (`js/core/pwa.js`)**
  - Registrar `service-worker.js` nas páginas e exibir banner discreto quando `navigator.onLine` ficar `false`.

**Critério de aceite**: Aplicação instalável como PWA, assets estáticos servidos do cache em visitas subsequentes e `offline.html` exibida ao navegar sem conexão.

---

### Fase 5 — Testes Automatizados e Documentação
**Objetivo**: Garantir confiabilidade das regras críticas de negócio após a refatoração e documentar o projeto.

- [ ] **5.1. Setup de Testes (`package.json` e `tests/`)**
  - Criar `package.json` com script `"test"` (recomendado: `vitest` ou `node --test` nativo para zero dependências externas).
  - Escrever testes unitários cobrindo:
    - `scoring.test.js`: `lerPlacar`, `categoriaDoPalpite` (placar exato, vencedor/empate, erro), `calcularPontuacaoPalpite`.
    - `ranking.test.js`: ordenação por pontos, critérios de desempate e empates.
    - `teams.test.js`: geração de `slugTime` e fallback de `iniciaisTime`.
    - `date.test.js` e `excelImport.test.js`: conversão de datas/horas do Excel e validação de linhas da planilha.
- [ ] **5.2. Documentação (`README.md`)**
  - Documentar visão geral do projeto, estrutura de pastas, como rodar localmente (servidor estático local, ex.: `npx serve` ou extensão Live Server, necessário para ES Modules e Service Worker), e como executar os testes.

**Critério de aceite**: Todos os testes em `tests/` executam e passam via comando único, e `README.md` reflete fielmente a estrutura final.

---

## 5. Riscos, Pontos de Atenção e Ordem Recomendada

1. **ES Modules exigem servidor HTTP**: Ao testar localmente, `file://` bloqueia `import`/`export` e `fetch` de `templates/` por política CORS. Sempre validar usando servidor HTTP local.
2. **Caminhos relativos ao mover HTMLs para `pages/`**: Se as páginas ficarem em `pages/*.html`, referências a CSS, JS, `manifest.json` e `assets/img/escudos/` precisarão respeitar a profundidade de pasta (ex.: `../assets/...` ou caminhos relativos à origem). Validar cada rota e o escopo do `service-worker.js` (que deve permanecer na raiz `drake_v2/service-worker.js` para ter escopo sobre toda a aplicação).
3. **Cache do Service Worker durante desenvolvimento**: Implementar limpeza de caches antigos no evento `activate` do `service-worker.js` para evitar servir versões antigas após deploys.
4. **Ordem de execução sugerida**: Executar de forma incremental (**Fase 1 → Fase 2 → Fase 3 → Fase 4 → Fase 5**), validando o login, a tela do participante e o painel admin no navegador ao final de cada fase antes de avançar para a próxima.
