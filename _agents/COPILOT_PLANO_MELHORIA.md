# Plano completo de melhoria — Bolão Boteco do Francis

## 1. Objetivo

Evoluir a aplicação estática atual para uma base modular, organizada e testável, preservando o comportamento de login, cadastro, palpites, classificação, administração e acesso por perfil. A melhoria também deve oferecer feedback durante carregamentos lentos, uma tela offline clara e cache controlado pelos arquivos estáticos.

Este plano transforma as estratégias de `PLANO_MELHORIA.md` em etapas executáveis e adiciona critérios de aceite, dependências, riscos e validações.

A modularização será aplicada a todo o JavaScript, com controladores novos sempre que forem necessários para separar responsabilidades e reduzir a complexidade. Os controladores não serão criados apenas para reproduzir a divisão atual das páginas; eles serão introduzidos onde houver uma fronteira clara entre inicialização, coordenação e regras de domínio.

## 2. Premissas

- A aplicação continuará sendo uma aplicação web estática com HTML, CSS, JavaScript e Firebase.
- Não será adotado framework frontend nesta etapa.
- Os módulos usarão ES Modules nativos para manter a implantação simples.
- O formato atual dos documentos no Firestore e os nomes das coleções serão preservados durante a migração.
- A configuração pública do Firebase será centralizada, mas regras de segurança devem ser auditadas separadamente.
- A migração será incremental: o código antigo só será removido depois da comparação funcional da versão modularizada.
- A estrutura de arquivos será alterada em etapas, evitando redirects, links ou imports quebrados.

## 3. Estado atual observado

- `index.html`: tela de login, autenticação e troca inicial de senha.
- `admin.html`: administração de usuários, pagamentos, jogos, palpites, bônus e ranking.
- `participante.html`: perfil, calendário, palpites, ranking, histórico e bônus.
- CSS e JavaScript estão embutidos nos arquivos HTML.
- `admin.html` concentra uma quantidade elevada de responsabilidades.
- Há regras de pontuação, formatação e ranking duplicadas entre páginas.
- Não há service worker, testes automatizados ou configuração de build/teste versionada.
- Não há indicadores consistentes de carregamento para todas as operações Firebase.
- Os recursos visuais estão espalhados na raiz do projeto.

## 4. Estrutura-alvo

```text
drake_v2/
├── pages/ <!-- arquivos HTML das páginas -->
│   ├── index.html
│   ├── admin.html
│   └── participante.html
├── templates/ <!-- templates HTML reutilizáveis -->
│   ├── header.html
│   ├── footer.html
│   └── navigation.html
├── assets/ <!-- arquivos estáticos -->
│   ├── css/
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── login.css
│   │   ├── admin.css
│   │   └── participante.css
│   ├── img/
│   │   ├── logo-256.png
│   │   ├── escudos/
│   │   └── ...
│   └── icons/
│       ├── icon-192.png
│       └── icon-512.png
├── js/ <!-- arquivos JavaScript -->
│   ├── config/
│   │   └── firebase.js
│   ├── core/
│   │   ├── constants.js
│   │   ├── date.js
│   │   ├── html.js
│   │   ├── scoring.js
│   │   └── ranking.js
│   ├── services/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── games.js
│   │   ├── bets.js
│   │   ├── bonus.js
│   │   ├── profiles.js
│   │   └── ranking.js
│   ├── features/
│   │   ├── password-toggle.js
│   │   ├── session-inactivity.js
│   │   └── loading.js
│   └── pages/
│       ├── login/
│       │   ├── *
│       │   └── controlers/
│       │       └── *
│       ├── admin/
│       │   ├── *
│       │   └── controlers/
│       │       └── *
│       └── participante/
│           ├── *
│           └── controlers/
│               └── *
├── tests/ <!-- testes automatizados -->
│   ├── unit/
│   └── integration/
├── manifest.json
├── service-worker.js
├── offline.html
├── package.json
└── README.md
```

Decisões:

- `pages` contém os arquivos HTML das páginas.
- `templates` contém os blocos HTML reutilizáveis.
- `assets` contém os arquivos estáticos, incluindo CSS, imagens e ícones.
- `js` contém todo o JavaScript frontend.
- `tests` contém os testes automatizados.
- Todas as imagens serão movidas para `assets/img` ou `assets/icons`, conforme o uso.
- O `manifest.json`, links internos, redirects e service worker deverão usar os novos caminhos.
- Cada página terá seu próprio controlador em `js/pages/[pagina]/controlers/`: login para `index.html`, admin para `admin.html` e participante para `participante.html`.
- Os controladores serão pequenos; a lógica será distribuída por recursos e serviços.
- Novos controladores poderão ser criados durante a migração sempre que uma responsabilidade exigir uma fronteira própria.

## 5. Responsabilidades dos módulos

### 5.1. Núcleo puro (`js/core`)

Somente lógica sem DOM, rede ou Firebase:

- `constants.js`: papéis, coleções, categorias e limites.
- `date.js`: conversão de datas, chaves de dia e formatos.
- `html.js`: escape de HTML e templates seguros.
- `scoring.js`: validação de placar e cálculo de pontos.
- `ranking.js`: agregação, filtros, desempate e posições.

### 5.2. Serviços (`js/services`)

Centralizam o acesso ao Firebase:

- `auth.js`: sessão, logout e observação de autenticação.
- `users.js`: usuários e status de cadastro.
- `games.js`: jogos e importação.
- `bets.js`: palpites.
- `bonus.js`: perguntas e respostas.
- `profiles.js`: perfis e fotos.
- `ranking.js`: leitura e gravação de `resumo/ranking`.

Cada serviço deve receber dados explícitos, retornar dados normalizados e preservar o schema atual.

### 5.3. Recursos de interface (`js/features`)

- `password-toggle.js`: mostrar/ocultar senha.
- `session-inactivity.js`: expiração após uma hora.
- `loading.js`: feedback de loading, `aria-busy` e proteção contra envio duplicado.

### 5.4. Templates HTML (`templates`)

- `header.html`: cabeçalho compartilhado e metadados comuns.
- `footer.html`: rodapé compartilhado, quando aplicável.
- `navigation.html`: menu de navegação compartilhado entre páginas internas.

Os templates devem conter somente marcação reutilizável. Dados específicos da página serão fornecidos por atributos, placeholders ou módulos de montagem.

### 5.5. Controladores (`js/pages`)

- `login/controlers/*`: login, redefinição e troca inicial de senha.
- `admin/controlers/*`: coordenação dos recursos administrativos.
- `participante/controlers/*`: coordenação dos recursos do participante.

Os controladores podem montar recursos, mas não devem conter regras de domínio ou chamadas diretas ao Firestore. Novos controladores serão criados sempre que necessário para manter essa separação.

## 6. Plano de execução

### Fase 0 — Linha de base

1. Criar uma matriz dos fluxos críticos:
   - login, sessão existente e logout;
   - redefinição e troca inicial de senha;
   - acesso por papel;
   - usuários e pagamentos;
   - jogos e importação XLSX;
   - palpites;
   - ranking;
   - bônus;
   - expiração por inatividade.
2. Ler integralmente `index.html`, `admin.html` e `participante.html` antes da refatoração, registrando:
   - CSS inline;
   - JavaScript inline;
   - funções comuns repetidas;
   - funções específicas de cada página;
   - dependências externas;
   - chamadas ao Firebase;
   - redirects e links internos.
   - blocos HTML repetidos que possam virar templates;
   - diferenças entre cabeçalho, rodapé e menu das páginas.
3. Registrar os campos atuais das coleções:
   - `users`, `jogos`, `palpites`, `perfis`, `pagamentos`;
   - `bonusPerguntas`, `bonusRespostas`, `resumo`.
4. Documentar os campos relevantes:
   - `role`, `precisaTrocarSenha`, `pago`, `atualizadoEm`;
   - `placarCasa`, `placarFora`, `finalizado`, `rodada`;
   - `pontos`, `acertoExato`, `acertoResultado`;
   - `versao`, `atualizadoEm`, `palpites`, `bonus`.
5. Auditar as regras de segurança do Firebase e documentar a configuração aplicada no console.

Critério de saída:

- fluxos críticos e contrato de dados registrados;
- nenhum schema ou regra de segurança será alterado nesta fase.

### Fase 1 — Fundação

1. Criar `package.json` com scripts de teste, lint e validação.
2. Adicionar Vitest ou framework equivalente para testes unitários e DOM.
3. Criar a estrutura de pastas definida na seção 4.
4. Criar `js/config/firebase.js` com a instância compartilhada.
5. Criar `assets/css/base.css` com variáveis, reset e tipografia.
6. Criar `assets/css/components.css` com campos, botões, mensagens e loading.
7. Criar os CSS específicos de login, admin e participante.
8. Criar um validador que detecte `<style>` e `<script>` inline.
9. Criar `templates/header.html`, `templates/footer.html` e `templates/navigation.html` apenas após identificar os blocos realmente comuns.

Critério de saída:

- a aplicação antiga continua funcionando;
- estrutura e scripts de validação existem;
- `npm test` e a validação básica executam.

### Fase 2 — Domínio puro

1. Extrair para `core/scoring.js`:
   - placar inteiro de 0 a 99;
   - categoria do palpite;
   - pontos por acerto exato, resultado ou nenhum acerto.
2. Extrair para `core/ranking.js`:
   - soma de pontos;
   - filtro por rodada;
   - pontos de bônus;
   - desempate;
   - posições compartilhadas.
3. Extrair para `core/date.js`:
   - Timestamp, Date e string;
   - chave de data;
   - valor `datetime-local`;
   - rótulos de dia e hora.
4. Extrair `escapeHtml` e utilidades de template para `core/html.js`.
5. Criar testes comparando os novos módulos com casos conhecidos da versão atual.

Critério de saída:

- testes de domínio passam;
- casos limite, empates e dados ausentes estão cobertos;
- módulos não acessam DOM, rede ou Firebase.

### Fase 3 — Serviços Firebase

1. Criar uma única inicialização de `app`, `auth` e `db`.
2. Criar serviços por coleção.
3. Preservar os nomes de coleções, IDs e campos atuais.
4. Garantir que os serviços:
   - recebam dados explícitos;
   - retornem dados normalizados;
   - lancem erros com contexto;
   - não manipulem DOM.
5. Preservar a criação de usuários administrativos:
   - app secundário;
   - persistência em memória;
   - encerramento da sessão secundária;
   - sessão do administrador intacta.
6. Preservar `resumo/ranking`:
   - schema atual;
   - debounce;
   - cálculo pendente;
   - prevenção de concorrência.

Critério de saída:

- os serviços cobrem todas as operações atuais;
- controladores não acessam Firestore diretamente;
- escritas preservam campos e IDs.

### Fase 4 — Migração das páginas e templates

Migrar uma página por vez:

1. `index.html`
   - criar `js/pages/login/controlers/*` como controlador exclusivo da página;
   - CSS para `login.css`;
   - autenticação para `js/pages/login/controlers/*`;
   - botão de senha para `password-toggle.js`;
   - preservar mensagens e redirects.
2. `participante.html`
   - criar `js/pages/participante/controlers/*` como controlador da página;
   - CSS para `participante.css`;
   - separar perfil, calendário, palpites, ranking, histórico e bônus;
   - usar `core/ranking.js` e `services/ranking.js`;
   - preservar o fallback de cálculo.
3. `admin.html`
   - criar `js/pages/admin/controlers/*` como controlador da página;
   - CSS para `admin.css`;
   - separar usuários/pagamentos, jogos/importação, palpites, ranking e bônus;
   - manter XLSX como dependência externa explícita;
   - usar o mesmo `core/scoring.js` do participante.
4. Remover scripts inline ao final de cada migração.
5. Substituir cabeçalhos, rodapés e menus repetidos por templates compartilhados.
6. Montar os templates por JavaScript ou pelo mecanismo estático escolhido, preservando os atributos e IDs usados pelas páginas.
7. Comparar os fluxos antigos e novos antes de excluir os arquivos antigos.

Critério de saída:

- HTML carrega apenas arquivos externos;
- blocos HTML repetidos foram substituídos por templates;
- cada página tem controlador pequeno;
- regras de domínio não estão duplicadas;
- fluxos críticos foram validados em navegador.

### Fase 5 — Loading e feedback

1. Criar `features/loading.js`.
2. Implementar um estado de carregamento inicial da página, especialmente para conexões lentas:
   - exibir um indicador antes do carregamento dos módulos;
   - manter o feedback visível até a inicialização mínima da página;
   - evitar conteúdo vazio sem explicação;
   - remover o indicador após sucesso ou erro.
3. Aplicar loading a:
   - autenticação e validação de cadastro;
   - redefinição/troca de senha;
   - leituras de usuários, perfis, jogos, palpites e bônus;
   - gravações e exclusões administrativas;
   - cálculo de ranking;
   - importação XLSX.
4. Usar `aria-busy`, texto alternativo ou spinner.
5. Bloquear double-submit e liberar estado em `finally`.
6. Criar estados vazios para:
   - nenhum jogo;
   - nenhum palpite;
   - nenhum participante;
   - nenhuma pergunta de bônus;
   - ranking ainda não gerado.
7. Normalizar mensagens:
   - distinguir rede, permissão, validação e regra de negócio;
   - não mostrar detalhes técnicos ao usuário;
   - registrar o erro com contexto no console.

Critério de saída:

- toda operação assíncrona tem feedback;
- o carregamento inicial da página tem feedback em conexões lentas;
- loading é liberado após sucesso e erro;
- estados vazios e erros são claros e acessíveis.

### Fase 6 — Service worker e cache

1. Criar `service-worker.js` com versão explícita.
2. Criar `offline.html` como tela dedicada, sem dependência do Firebase:
   - informar que a conexão está indisponível;
   - explicar que a conexão deve ser restaurada;
   - oferecer uma ação de tentar novamente;
   - manter o layout legível em desktop e mobile.
3. Pré-cachear somente o shell necessário:
   - páginas;
   - CSS;
   - módulos essenciais;
   - manifest;
   - imagens principais;
   - `offline.html`.
4. Usar:
   - `network-first` para HTML;
   - `stale-while-revalidate` para CSS, JS e imagens;
   - nunca cachear chamadas do Firebase;
   - não cachear URLs de autenticação/sessão.
5. Registrar o service worker após o carregamento.
6. Remover caches antigos somente após ativação.
7. Definir uma estratégia de atualização e informar o usuário quando necessário.
8. Direcionar navegações offline para `offline.html` quando o shell solicitado não estiver em cache.

Critério de saída:

- assets repetidos não são baixados desnecessariamente;
- nova versão substitui o cache antigo;
- Firebase continua usando rede;
- modo offline tem uma página de fallback.

### Fase 7 — Testes e validação

#### Testes unitários

- placar válido e inválido;
- pontuação exata, resultado e nenhum acerto;
- ranking geral e por rodada;
- empates e posições compartilhadas;
- ordenação por nome em português;
- conversão de datas;
- papéis e redirects;
- normalização de documentos;
- debounce e concorrência do ranking.

Os testes unitários devem validar as funções comuns extraídas e os casos de regra de negócio sem depender do Firebase.

#### Testes de DOM/integração

- login com loading;
- sessão existente;
- erro de autenticação;
- mostrar/ocultar senha;
- páginas admin e participante;
- estado vazio;
- loading liberado após erro.

Os testes automatizados devem validar os controladores de cada página e os fluxos principais após a refatoração.

#### Validação manual

Executar em desktop e mobile:

- login/logout;
- sessão expirada;
- troca inicial de senha;
- usuário, pagamento, jogo, palpite e bônus;
- perfil e ranking;
- importação XLSX;
- atualização do service worker;
- modo offline.

O modo offline deve ser testado com o service worker ativo e sem acesso à rede.

Critério de saída:

- `npm test` passa;
- validação de HTML/CSS/JS passa;
- matriz manual está concluída.

### Fase 8 — Limpeza e rollout

1. Remover os HTML antigos após equivalência funcional.
2. Remover CSS/JS inline restantes.
3. Mover todas as imagens para `assets/img` ou `assets/icons`.
4. Atualizar `README.md`:
   - estrutura;
   - pré-requisitos;
   - comandos;
   - testes;
   - configuração do Firebase;
   - cache;
   - contrato de dados.
5. Atualizar `manifest.json`.
6. Implantar em homologação e executar a matriz.
7. Fazer rollout em horário de baixo uso.
8. Manter versão anterior para rollback por uma rodada.
9. Monitorar erros de autenticação, Firestore, ranking e console.

Critério de saída:

- não há código inline legado;
- README permite reproduzir o ambiente;
- homologação aprovada;
- rollback disponível.

## 7. Ordem das dependências

```text
linha de base -> fundação -> domínio -> serviços -> páginas ->
loading -> service worker -> testes -> limpeza/rollout
```

Regras:

- não mover CSS antes de criar `base.css` e `components.css`;
- não migrar páginas antes de extrair o domínio usado por elas;
- não criar service worker antes de estabilizar caminhos;
- não remover código antigo antes da comparação funcional;
- não alterar schema ou regras de segurança no mesmo commit da modularização.

## 8. Critérios de aceite globais

1. Os HTML não possuem CSS ou JavaScript inline.
2. Pontuação e ranking têm uma única implementação compartilhada.
3. Controladores não acessam Firestore diretamente.
4. Todas as operações assíncronas têm feedback e liberam loading.
5. Erros são visíveis ao usuário quando afetam a ação e registrados com contexto.
6. `resumo/ranking` mantém o schema atual.
7. O service worker não cacheia dados do Firebase.
8. Todas as imagens estão em `assets/img` ou `assets/icons`.
9. Testes cobrem regras críticas e fluxos principais.
10. Links, redirects, manifest e service worker apontam para os novos caminhos.
11. Login, papéis, palpites, ranking, bônus e administração continuam funcionando.
12. O carregamento inicial apresenta feedback em conexões lentas.
13. A tela offline é exibida quando a aplicação não tem conectividade e o conteúdo não está em cache.
14. Cada página possui um controlador próprio, com lógica comum reutilizada em módulos separados.
15. Cabeçalhos, rodapés e menus repetidos são fornecidos por templates compartilhados.

## 9. Riscos e mitigação

### Contrato Firestore alterado

- Mitigação: matriz de campos, testes de serviço e comparação antes/depois.

### Pontuação divergente

- Mitigação: módulo único `core/scoring.js`, testes de equivalência e casos conhecidos.

### Ranking inválido

- Mitigação: manter schema atual, testar cálculo e comparar com o ranking anterior.

### Service worker servir versão antiga

- Mitigação: versão de cache explícita e teste de atualização.

### Sessão do administrador interrompida

- Mitigação: app secundário em memória e teste da sessão principal.

### Regras de segurança excessivas

- Mitigação: auditoria antes da migração e documentação das regras.

### Migração grande dificultar rollback

- Mitigação: migrar página por página e manter versão anterior.

### Templates alterarem IDs ou atributos usados pelo JavaScript

- Mitigação: comparar o DOM antes/depois, testar os IDs/atributos críticos e manter uma matriz de compatibilidade.

### Tela offline não ser exibida

- Mitigação: testar navegação offline com service worker ativo e validar o fallback no primeiro carregamento e após atualização.

## 10. Checklist de conclusão

- [ ] Linha de base e contrato do Firestore registrados.
- [ ] Estrutura criada.
- [ ] Templates HTML criados.
- [ ] CSS extraído.
- [ ] Imagens movidas para `assets`.
- [ ] Domínio puro criado e testado.
- [ ] Serviços Firebase criados.
- [ ] Login migrado.
- [ ] Participante migrado.
- [ ] Admin migrado.
- [ ] Loading e erros aplicados.
- [ ] Loading inicial aplicado.
- [ ] Tela offline criada e validada.
- [ ] Service worker validado.
- [ ] Testes unitários e DOM passando.
- [ ] Checklist manual concluído.
- [ ] README e manifest atualizados.
- [ ] Homologação aprovada.
- [ ] Rollback disponível.
- [ ] Código inline removido.
- [ ] Templates compartilhados validados.
