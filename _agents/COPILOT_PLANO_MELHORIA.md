# Plano de Melhoria — Bolão Boteco do Francis

## 1. Objetivo

Evoluir o Bolão Boteco do Francis de uma aplicação estática com CSS e JavaScript embutidos para uma estrutura modular, mantível, testável e preparada para uso offline, sem alterar o comportamento funcional existente.

Este plano considera o estado atual observado:

- `index.html`: tela de autenticação e troca de senha.
- `admin.html`: administração de participantes, jogos, palpites, bônus, ranking e conta.
- `participante.html`: palpites, ranking, bônus, regras e perfil.
- Firebase Authentication e Firestore são usados diretamente pelos arquivos HTML.
- `admin.html` e `participante.html` possuem milhares de linhas e concentram HTML, CSS e lógica de negócio.
- `manifest.json` já existe, mas não há Service Worker ou tela offline.
- Não há suíte automatizada de testes.

## 2. Princípios de execução

1. Preservar o comportamento atual antes de introduzir melhorias.
2. Fazer mudanças incrementais, com validação após cada fase.
3. Não misturar refatoração estrutural com mudanças de regra de negócio.
4. Separar responsabilidades: configuração, acesso ao Firebase, regras de domínio, controladores e interface.
5. Evitar arquivos JavaScript com mais de 600 linhas.
6. Não duplicar lógica entre páginas; compartilhar somente o que realmente é comum.
7. Manter compatibilidade com a aplicação estática e com o Firebase atual.
8. Criar testes antes ou junto das extrações de lógica crítica.

## 3. Estrutura alvo

```text
drake_v2/
├── pages/
│   ├── index.html
│   ├── admin.html
│   └── participante.html
├── templates/
│   ├── header.html
│   ├── footer.html
│   └── message.html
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
│   │   ├── dom.js
│   │   ├── errors.js
│   │   └── utils.js
│   ├── services/
│   │   ├── auth-service.js
│   │   ├── firestore-service.js
│   │   ├── jogos-service.js
│   │   ├── palpites-service.js
│   │   └── ranking-service.js
│   ├── features/
│   │   ├── ranking/
│   │   ├── scoring/
│   │   ├── profile/
│   │   └── bonus/
│   └── pages/
│       ├── index/
│       │   └── index.js
│       ├── admin/
│       │   ├── admin.js
│       │   └── controllers/
│       └── participante/
│           ├── participante.js
│           └── controllers/
├── tests/
│   ├── unit/
│   └── e2e/
├── manifest.json
├── service-worker.js
├── offline.html
├── package.json
└── README.md
```

Os nomes acima são uma recomendação. O código deve ser organizado pelo domínio, não por tamanho arbitrário.

## 4. Fases do plano

### Fase 0 — Preparação e linha de base

Objetivo: criar segurança para refatorar sem alterar o comportamento.

- [ ] Registrar o comportamento atual das três páginas com um checklist manual.
- [ ] Identificar todos os IDs, classes, eventos e chamadas ao Firebase usados por cada página.
- [ ] Mapear fluxos críticos:
  - login, troca de senha e redirecionamento;
  - cadastro e edição de participantes;
  - cadastro, edição, importação e exclusão de jogos;
  - registro e edição de palpites;
  - cálculo e atualização do ranking;
  - bônus e correções;
  - perfil do participante;
  - logout e encerramento por inatividade.
- [ ] Criar um inventário das regras de pontuação e dos formatos de dados do Firestore.
- [ ] Definir o ambiente de testes e comandos de validação.
- [ ] Criar uma versão inicial do README com os comandos de desenvolvimento e teste.

Critério de conclusão:

- Os fluxos críticos estão documentados.
- Há uma forma reproduzível de validar a aplicação antes e depois das mudanças.

### Fase 1 — Fundação técnica e compartilhada

Objetivo: eliminar duplicações básicas e criar módulos reutilizáveis.

- [ ] Criar `package.json` com scripts de teste e validação.
- [ ] Criar módulos de utilidade para:
  - formatação de data/hora;
  - escape de HTML;
  - leitura segura de placar;
  - normalização de valores;
  - mensagens globais;
  - estados de carregamento.
- [ ] Criar módulo de configuração do Firebase.
- [ ] Criar camada de acesso ao Firestore sem incorporar lógica de interface.
- [ ] Criar helpers comuns de DOM e manipulação de eventos.
- [ ] Centralizar tradução de erros do Firebase.
- [ ] Definir um padrão único para `loading`, sucesso, erro e estado vazio.

Critério de conclusão:

- A lógica compartilhada pode ser importada por todas as páginas.
- Não há configuração ou tradução de erro duplicada entre páginas.

### Fase 2 — Extração do CSS

Objetivo: remover CSS embutido e padronizar estilos.

- [ ] Extrair os estilos de `index.html` para `assets/css/index.css`.
- [ ] Extrair os estilos de `admin.html` para `assets/css/admin.css`.
- [ ] Extrair os estilos de `participante.html` para `assets/css/participante.css`.
- [ ] Criar `base.css` para reset, tipografia, variáveis e estilos globais.
- [ ] Criar `components.css` para botões, formulários, mensagens, tabelas, tabs e estados.
- [ ] Remover estilos inline quando houver repetição ou regra reutilizável.
- [ ] Manter estilos inline apenas para valores dinâmicos, quando realmente necessário.
- [ ] Revisar visualmente as três páginas em tamanhos desktop e mobile.

Critério de conclusão:

- Os HTML não possuem blocos `<style>`.
- Estilos comuns estão em arquivos compartilhados.
- Não houve alteração visual não planejada.

### Fase 3 — Modularização do JavaScript

Objetivo: separar responsabilidades e reduzir arquivos grandes.

#### 3.1. `index.html`

- [ ] Extrair autenticação, troca de senha e redirecionamento para `js/pages/index/index.js`.
- [ ] Extrair chamadas de autenticação para `auth-service.js`.
- [ ] Separar a apresentação de mensagens e loading da regra de autenticação.

#### 3.2. `admin.html`

- [ ] Extrair o script principal para `js/pages/admin/admin.js`.
- [ ] Criar controladores separados por domínio:
  - participantes;
  - jogos;
  - palpites;
  - ranking;
  - bônus;
  - conta;
  - importação de planilha.
- [ ] Extrair regras de pontuação e classificação para `js/features/scoring/`.
- [ ] Extrair operações do Firestore para services específicos.
- [ ] Garantir que nenhum módulo JavaScript ultrapasse 600 linhas.

#### 3.3. `participante.html`

- [ ] Extrair o script principal para `js/pages/participante/participante.js`.
- [ ] Criar controladores separados para:
  - palpites;
  - calendário;
  - ranking;
  - perfil;
  - bônus;
  - regras;
  - histórico.
- [ ] Reutilizar os módulos de pontuação, formatação e serviços extraídos na fase anterior.
- [ ] Garantir que nenhum módulo JavaScript ultrapasse 600 linhas.

Critério de conclusão:

- Não há JavaScript embutido nos HTML.
- Cada módulo tem responsabilidade única.
- Os módulos compartilhados são usados pelas páginas que precisam deles.
- Nenhum arquivo JavaScript excede 600 linhas.

### Fase 4 — Reorganização das páginas e templates

Objetivo: melhorar a organização dos arquivos estáticos.

- [ ] Mover os HTML para `pages/`.
- [ ] Atualizar todos os caminhos de CSS, JS, imagens, manifest e favicon.
- [ ] Identificar blocos repetidos entre `admin.html` e `participante.html`.
- [ ] Criar templates para cabeçalho, navegação, área do usuário e mensagens globais.
- [ ] Definir como os templates serão carregados em uma aplicação estática.
- [ ] Verificar links, redirecionamentos e caminhos relativos.
- [ ] Mover imagens para `assets/img` e ícones para `assets/icons`.

Critério de conclusão:

- A nova estrutura é consistente.
- Os links funcionam em servidor local e em hospedagem estática.
- Blocos repetidos estão centralizados ou há justificativa clara para não reutilizá-los.

### Fase 5 — Estados de carregamento e feedback

Objetivo: melhorar a experiência durante operações assíncronas.

- [ ] Criar componente visual de carregamento reutilizável.
- [ ] Exibir loading em login, autenticação, consulta ao Firestore e salvamentos.
- [ ] Desabilitar ações repetidas enquanto uma operação estiver em andamento.
- [ ] Preservar mensagens de sucesso e erro existentes, com apresentação padronizada.
- [ ] Exibir estados vazios consistentes.
- [ ] Garantir que loading seja removido mesmo quando uma operação falhar.

Critério de conclusão:

- Toda operação assíncrona relevante possui feedback visível.
- Não há ação dupla por clique repetido.
- Erros não deixam a interface travada.

### Fase 6 — Offline e Service Worker

Objetivo: permitir navegação básica sem conexão e cachear recursos estáticos.

- [ ] Criar `offline.html` com uma experiência simples e informativa.
- [ ] Criar `service-worker.js`.
- [ ] Definir uma lista explícita de recursos essenciais para pré-cache.
- [ ] Usar estratégia de cache adequada:
  - cache-first para recursos estáticos versionados;
  - network-first ou network-only para dados do Firebase;
  - fallback para `offline.html` em navegação.
- [ ] Implementar atualização e remoção de caches antigos.
- [ ] Registrar o Service Worker apenas em ambiente servido por HTTP/HTTPS.
- [ ] Testar primeiro acesso, uso offline, atualização do Service Worker e retorno da conexão.

Critério de conclusão:

- O usuário recebe uma tela offline em vez de erro do navegador.
- Recursos estáticos essenciais continuam disponíveis offline.
- Dados do Firebase não são apresentados como atualizados quando vieram de cache inadequado.

### Fase 7 — Testes automatizados

Objetivo: proteger regras críticas e fluxos principais.

#### Testes unitários

- [ ] Pontuação de palpites.
- [ ] Categorização de palpites.
- [ ] Cálculo do ranking.
- [ ] Formatação e normalização de dados.
- [ ] Tradução de erros.
- [ ] Tratamento de datas, horários e prazos.

#### Testes de integração

- [ ] Serviços do Firebase com mocks.
- [ ] Fluxos de autenticação.
- [ ] Persistência de jogos, palpites e bônus.
- [ ] Atualização do ranking.

#### Testes E2E

- [ ] Login e redirecionamento por perfil.
- [ ] Cadastro e edição de participante.
- [ ] Cadastro e edição de jogo.
- [ ] Registro de palpite.
- [ ] Visualização do ranking.
- [ ] Resposta a bônus.
- [ ] Estado offline e fallback.

Critério de conclusão:

- Regras críticas possuem testes unitários.
- Fluxos principais possuem testes E2E.
- Os testes são executáveis por um único comando.

### Fase 8 — Revisão, documentação e estabilização

- [ ] Revisar os módulos para garantir responsabilidade única.
- [ ] Verificar que não existem arquivos JavaScript acima de 600 linhas.
- [ ] Remover código morto, logs temporários e duplicações.
- [ ] Revisar acessibilidade básica: labels, foco, contraste e navegação por teclado.
- [ ] Revisar mensagens para português consistente.
- [ ] Atualizar README com arquitetura, comandos e convenções.
- [ ] Documentar os serviços, formatos de dados e regras de pontuação.
- [ ] Executar validação completa em desktop e mobile.
- [ ] Fazer uma revisão final dos diffs para separar mudanças estruturais de mudanças funcionais.

Critério de conclusão:

- A aplicação preserva os fluxos existentes.
- Os testes passam.
- A documentação reflete a estrutura real.
- Não há mudanças funcionais não documentadas.

## 5. Ordem recomendada

1. Fase 0 — linha de base.
2. Fase 1 — fundação compartilhada.
3. Fase 2 — extração de CSS.
4. Fase 3 — modularização JavaScript.
5. Fase 4 — reorganização de páginas e templates.
6. Fase 5 — loading e feedback.
7. Fase 6 — offline e Service Worker.
8. Fase 7 — testes automatizados.
9. Fase 8 — revisão e estabilização.

As fases 5 e 7 podem avançar em paralelo com a fase 3, desde que os testes sejam escritos para os módulos já extraídos.

## 6. Validação por entrega

Cada fase deve terminar com:

- revisão do diff;
- validação manual dos fluxos afetados;
- execução dos testes disponíveis;
- confirmação de que nenhum caminho ou referência foi quebrado;
- atualização da documentação diretamente relacionada.

Antes de concluir o projeto:

- executar os testes unitários, integração e E2E;
- validar os três HTML em servidor local;
- testar autenticação, permissão por perfil e redirecionamento;
- testar operações de leitura e escrita no Firestore;
- validar carregamento, erro, estado vazio e offline;
- validar responsive em telas pequenas;
- verificar o Service Worker em primeiro acesso, atualização e modo offline.

## 7. Riscos e mitigação

### Mudança acidental de regras de negócio

Risco: a extração de módulos alterar pontuação, filtros ou cálculo do ranking.

Mitigação:

- criar testes para as regras antes da extração;
- comparar entradas e saídas da implementação atual;
- manter o comportamento original até que os testes estejam verdes.

### Quebra de caminhos em hospedagem estática

Risco: mover HTML e assets sem atualizar referências.

Mitigação:

- centralizar caminhos em uma convenção simples;
- validar links em servidor local;
- testar navegação e redirecionamento após a movimentação.

### Cache incorreto no Service Worker

Risco: servir dados antigos ou impedir atualização de arquivos.

Mitigação:

- versionar o cache;
- separar cache de assets e dados;
- remover caches antigos;
- testar atualização do Service Worker.

### Refatoração excessiva

Risco: mudar muitas responsabilidades ao mesmo tempo e dificultar a revisão.

Mitigação:

- dividir em commits ou entregas pequenas;
- não combinar refatoração com mudança funcional;
- manter critérios de aceite por fase.

## 8. Definição de pronto

O plano será concluído quando:

- os HTML não tiverem CSS ou JavaScript embutido;
- a estrutura de pastas estiver organizada conforme a arquitetura alvo;
- os módulos JavaScript tiverem responsabilidade clara e nenhum exceder 600 linhas;
- a lógica compartilhada estiver centralizada;
- loading, estados vazios e erros estiverem padronizados;
- o Service Worker e a tela offline estiverem funcionando;
- os testes críticos estiverem automatizados;
- os fluxos existentes estiverem preservados;
- o README e os documentos técnicos estiverem atualizados.
