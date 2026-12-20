# Plano de melhoria — Bolão Boteco do Francis

## Objetivo

Melhorar manutenção, escalabilidade, performance e experiência do usuário do Bolão Boteco do Francis, preservando as funcionalidades atuais de autenticação, administração, registro de palpites e classificação.

Este plano parte dos problemas descritos em `SOBRE_PROJETO.md` e organiza as melhorias propostas em `PLANO_MELHORIA.md` em etapas incrementais, com validação antes de cada avanço.

## Escopo

### Funcionalidades preservadas

- Login e redirecionamento por papel do usuário.
- Cadastro e gestão de usuários.
- Gestão de jogos, resultados e rodadas.
- Registro e edição de palpites.
- Cálculo e apresentação da classificação.
- Gestão de pagamentos e bônus, quando aplicável.
- Uso de autenticação e Firestore do Firebase.

### Resultados esperados

- HTML, CSS e JavaScript separados por responsabilidade.
- Código comum reutilizado entre as páginas.
- Estrutura de pastas previsível e escalável.
- Estados de carregamento e erros consistentes.
- Aplicação utilizável em situações de ausência de conexão.
- Cache controlado por Service Worker.
- Testes automatizados para os fluxos críticos.
- Documentação atualizada para execução, testes e arquitetura.

## Estratégia de execução

1. Criar uma linha de base antes de mudar o código.
2. Extrair arquivos sem alterar comportamento.
3. Modularizar o JavaScript por responsabilidade.
4. Reutilizar templates e estilos comuns.
5. Introduzir loading, offline e Service Worker.
6. Automatizar testes e validar a aplicação completa.

Cada etapa deve terminar com uma validação funcional. Não se deve remover o HTML antigo antes de confirmar que a nova versão está funcionando.

## Estrutura-alvo

```text
drake_v2/
├── pages/
│   ├── index.html
│   ├── admin.html
│   └── participante.html
├── templates/
│   ├── header.html
│   ├── footer.html
│   └── loading.html
├── assets/
│   ├── css/
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── index.css
│   │   ├── admin.css
│   │   └── participante.css
│   ├── img/
│   └── icons/
├── js/
│   ├── config/
│   │   └── firebase.js
│   ├── core/
│   │   ├── auth.js
│   │   ├── router.js
│   │   └── utils.js
│   ├── services/
│   │   ├── auth-service.js
│   │   ├── firestore-service.js
│   │   └── ranking-service.js
│   ├── features/
│   │   ├── jogos/
│   │   ├── palpites/
│   │   ├── participantes/
│   │   └── bonus/
│   └── pages/
│       ├── index/
│       ├── admin/
│       └── participante/
├── tests/
│   ├── unit/
│   └── e2e/
├── manifest.json
├── service-worker.js
├── offline.html
├── package.json
└── README.md
```

As páginas existentes podem permanecer temporariamente na raiz durante a migração. Ao final, os links, `start_url`, manifest e Service Worker devem apontar para a estrutura final.

## Etapa 1 — Inventário e linha de base

### Ações

- Catalogar os elementos, estilos e scripts embutidos em `index.html`, `admin.html` e `participante.html`.
- Identificar funções, constantes, eventos e chamadas ao Firebase repetidos entre páginas.
- Registrar os fluxos críticos:
  - login e redirecionamento;
  - criação e edição de usuários;
  - criação e edição de jogos;
  - salvamento de palpites;
  - cálculo e exibição do ranking;
  - uso de pagamentos e bônus.
- Salvar uma lista de arquivos e URLs usados pela aplicação, incluindo imagens, ícones e dependências externas.
- Definir o comportamento esperado de mensagens de erro, autenticação e carregamento.

### Critérios de aceite

- Existe inventário completo dos recursos e fluxos críticos.
- Os fluxos atuais foram validados antes das mudanças.
- Não houve alteração de comportamento nesta etapa.

## Etapa 2 — Separação de CSS

### Ações

- Criar `assets/css/base.css` para reset, tipografia, cores, espaçamentos e estilos globais.
- Criar `assets/css/components.css` para componentes compartilhados, como botões, mensagens, cartões, tabelas e loading.
- Criar um arquivo CSS específico para cada página:
  - `assets/css/index.css`;
  - `assets/css/admin.css`;
  - `assets/css/participante.css`.
- Remover os blocos `<style>` dos HTML.
- Consolidar classes e regras duplicadas em componentes comuns.
- Padronizar nomes de classes e eliminar estilos conflitantes ou não utilizados.
- Migrar imagens e ícones para `assets/img` e `assets/icons`, mantendo os caminhos atualizados.

### Critérios de aceite

- Nenhuma página depende de CSS embutido.
- Os estilos comuns estão em arquivos compartilhados.
- O layout e o comportamento visual dos fluxos críticos permanecem equivalentes.
- Não há referências quebradas a imagens ou estilos.

## Etapa 3 — Separação e modularização do JavaScript

### Ações

- Remover os blocos `<script>` embutidos e carregar módulos externos.
- Centralizar a configuração do Firebase em `js/config/firebase.js`.
- Criar serviços para acesso ao Firebase, autenticação e persistência.
- Separar regras de negócio de manipulação do DOM.
- Criar controladores específicos por página em `js/pages/{page}/controllers`.
- Criar módulos de funcionalidades para jogos, palpites, participantes, pagamentos e bônus.
- Centralizar utilidades comuns, como formatação de datas, escapes de HTML, validações e mensagens.
- Aplicar nomenclatura consistente em inglês ou português, sem misturar padrões.
- Evitar acesso direto ao Firestore fora dos serviços.

### Responsabilidades sugeridas

- `config`: configuração e inicialização de serviços externos.
- `core`: utilidades, autenticação compartilhada e navegação.
- `services`: operações com Firebase e persistência.
- `features`: regras de negócio e estados de cada funcionalidade.
- `pages`: composição de uma página e seus controladores.

### Critérios de aceite

- Nenhuma página contém lógica JavaScript embutida.
- Funções comuns não estão duplicadas entre páginas.
- Cada módulo possui uma responsabilidade clara.
- O Firebase é inicializado em um único local.
- Os fluxos críticos continuam funcionando após a extração.

## Etapa 4 — Templates HTML reutilizáveis

### Ações

- Identificar blocos repetidos, como cabeçalho, navegação, mensagens, loading e rodapé.
- Criar templates em `templates/`.
- Definir uma estratégia simples de inclusão, compatível com uma aplicação estática.
- Substituir blocos repetidos pelos templates.
- Evitar templates que dependam de JavaScript complexo para renderização básica.

### Critérios de aceite

- Blocos repetidos estão centralizados.
- Alterações em componentes comuns exigem edição em apenas um local.
- A navegação e os elementos compartilhados mantêm o mesmo comportamento.

## Etapa 5 — Organização das páginas e recursos

### Ações

- Mover os HTML para `pages/`.
- Atualizar links internos, redirecionamentos, imports, manifest e Service Worker.
- Manter os nomes públicos das páginas durante a migração ou criar redirecionamentos explícitos.
- Colocar todas as imagens em `assets/img` e todos os ícones em `assets/icons`.
- Remover arquivos antigos somente após a validação da nova estrutura.

### Critérios de aceite

- A estrutura final corresponde ao modelo proposto.
- Todos os links internos e recursos externos resolvem corretamente.
- Não existem arquivos duplicados ou caminhos quebrados.
- A navegação direta para páginas continua funcionando.

## Etapa 6 — Estados de carregamento e feedback

### Ações

- Criar componente de loading reutilizável.
- Exibir loading durante operações assíncronas do Firebase.
- Desabilitar ações que possam gerar requisições duplicadas.
- Restaurar o estado normal do botão após sucesso ou erro.
- Exibir mensagens claras para erros de rede, autenticação, validação e persistência.
- Evitar que uma operação falhe silenciosamente.

### Critérios de aceite

- Toda operação assíncrona relevante possui feedback visual.
- O usuário não consegue enviar a mesma ação repetidamente por clique duplo.
- Erros são apresentados de forma compreensível.
- O estado de carregamento é removido em todos os caminhos de sucesso e erro.

## Etapa 7 — Tela offline e Service Worker

### Ações

- Criar `offline.html` com orientação simples ao usuário.
- Criar `service-worker.js` com estratégia explícita de cache.
- Cachear somente recursos necessários ao carregamento inicial e à tela offline.
- Usar cache-first para recursos estáticos versionados.
- Usar network-first ou estratégia equivalente para dados dinâmicos do Firebase.
- Nunca armazenar dados sensíveis ou respostas privadas do usuário no cache.
- Implementar atualização do Service Worker sem impedir o uso da versão antiga.
- Definir limpeza de caches antigos.
- Registrar o Service Worker apenas em ambiente servido por HTTP(S), não em `file://`.

### Critérios de aceite

- A aplicação apresenta `offline.html` quando uma página não está disponível offline.
- Recursos estáticos essenciais continuam disponíveis após a primeira visita.
- Dados dinâmicos não ficam desatualizados indefinidamente.
- A atualização do Service Worker não deixa caches antigos acumulados.
- Não há exposição de dados privados no cache.

## Etapa 8 — Manifest e experiência PWA

### Ações

- Revisar `manifest.json` após a mudança de estrutura.
- Atualizar `start_url`, `scope`, ícones e caminhos de recursos.
- Validar nome, nome curto, tema, orientação e telas de início.
- Garantir que o manifest seja carregado por todas as páginas públicas.

### Critérios de aceite

- O manifest referencia apenas arquivos existentes.
- A aplicação pode ser instalada com os ícones corretos.
- A página inicial definida pelo manifest corresponde à estrutura final.

## Etapa 9 — Testes automatizados

### Ações

- Criar `package.json` com scripts de teste e validação.
- Adicionar testes unitários para funções puras:
  - formatação de datas;
  - cálculo de pontuação;
  - regras de ranking;
  - validações;
  - tratamento de erros.
- Adicionar testes de integração para serviços com Firebase mockado.
- Adicionar testes E2E para os fluxos críticos:
  - login e redirecionamento;
  - criação de usuário;
  - criação de jogo;
  - salvamento de palpite;
  - exibição do ranking;
  - estado offline.
- Definir dados de teste independentes do ambiente real.
- Não executar testes contra dados de produção.

### Critérios de aceite

- Os testes cobrem os fluxos críticos e regras de negócio principais.
- O teste falha ao detectar regressões nos fluxos definidos.
- Os testes podem ser executados por um comando único.
- Nenhum teste depende de dados reais do Firebase.

## Etapa 10 — Documentação e entrega

### Ações

- Atualizar `README.md` com:
  - requisitos;
  - instalação;
  - execução local;
  - estrutura do projeto;
  - scripts de teste;
  - configuração do Firebase;
  - estratégia de cache;
  - procedimentos de deploy.
- Documentar convenções de módulos, nomes e estilos.
- Registrar as decisões de arquitetura relevantes.
- Criar checklist de validação antes do deploy.

### Critérios de aceite

- Um desenvolvedor consegue executar e testar o projeto seguindo o README.
- A documentação corresponde ao código final.
- O checklist de deploy foi aplicado.

## Ordem recomendada das mudanças

1. Inventário e linha de base.
2. Extração de CSS.
3. Extração de JavaScript.
4. Modularização de serviços e regras de negócio.
5. Templates e estrutura de pastas.
6. Loading e feedback.
7. Offline, Service Worker e manifest.
8. Testes.
9. Documentação e deploy.

As etapas 2 e 3 podem ser feitas por página, mas devem usar os módulos comuns desde o início.

## Riscos e mitigação

### Regressão causada pela quantidade de lógica em `admin.html`

- Mitigar extraindo uma funcionalidade por vez.
- Manter testes de comportamento para cada grupo de funções.
- Não alterar regras de pontuação ou ranking durante a extração.

### Mudança de comportamento do Firebase

- Mitigar centralizando a configuração e mantendo as operações existentes no início.
- Testar autenticação e leitura/gravação em ambiente separado.
- Não usar dados de produção nos testes.

### Caminhos quebrados após mover páginas e arquivos

- Mitigar atualizar links e imports em lote por página.
- Validar todas as URLs e recursos após cada mudança.

### Cache desatualizado ou dados privados armazenados

- Mitigar usar cache apenas para recursos estáticos.
- Versionar os caches e remover versões antigas.
- Não armazenar respostas privadas do Firestore.

### Alteração visual não prevista

- Mitigar preservar classes e regras durante a extração inicial.
- Fazer a consolidação visual somente após confirmar equivalência.

## Checklist final

- [ ] Os três HTML não possuem CSS ou JavaScript embutido.
- [ ] O código comum foi consolidado.
- [ ] Os serviços do Firebase estão centralizados.
- [ ] A estrutura de pastas alvo está aplicada.
- [ ] Imagens e ícones estão em `assets`.
- [ ] Loading e mensagens de erro estão presentes nas operações assíncronas.
- [ ] A tela offline funciona.
- [ ] O Service Worker usa cache versionado e remove caches antigos.
- [ ] O manifest aponta para recursos existentes.
- [ ] Testes unitários, de integração e E2E passam.
- [ ] Não há referências quebradas.
- [ ] Os fluxos críticos foram validados em ambiente de teste.
- [ ] `README.md` está atualizado.
