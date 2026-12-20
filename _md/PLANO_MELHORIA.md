# Plano de Melhoria para Bolão Boteco do Francis

## Objetivo

O objetivo deste plano de melhoria é abordar os problemas conhecidos na aplicação Bolão Boteco do Francis, visando melhorar a manutenção, escalabilidade, performance e experiência do usuário.

## Etapas de Melhoria

### 1. Refatoração do Código JavaScript

Ler cada um dos arquivos HTML (index.html, admin.html e participante.html) e refatorar o código Javascript de acordo com as seguintes diretrizes:

- Modularizar o código, unificando funções comuns em módulos separados para evitar duplicação e facilitar a manutenção.
- Criar controladores para cada página, encapsulando a lógica específica de cada uma delas.

### 2. Separação do Código CSS

- Separar o código CSS dos arquivos HTML, criando arquivos CSS dedicados para cada página, a fim de melhorar a organização e facilitar a manutenção.

### 3. Criação de templates HTML

Ler cada um dos arquivos HTML (index.html, admin.html e participante.html) e refatorar o código HTML de acordo com as seguintes diretrizes:

- Criar templates HTML para blocos de código que se repetem em várias páginas, como cabeçalhos, rodapés e menus de navegação, para evitar duplicação e facilitar a manutenção.

### 4. Estrutura de Pastas

- Criar uma nova estrutura de pastas para o projeto que represente a modularização do código, com pastas separadas para arquivos HTML, CSS e JavaScript, seguindo a seguintes sugestões:

```text
drake_v2/
├── pages/
│   ├── index.html
│   ├── admin.html
│   └── participante.htmls
├── assets/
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
├── js/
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
├── tests/
│   ├── unit/
│   └── integration/
├── manifest.json
├── service-worker.js
├── offline.html
├── package.json
└── README.md
```

### 5. Alocação de Imagens

- Todas as imagens devem estar em uma pasta chamada `assets`, com subpastas para cada tipo de imagem (ex: `assets/img`, `assets/icons`, etc.), garantindo uma melhor organização dos recursos visuais.

### 6. Implementação de estado de carregamento

- Implementar um estado de carregamento (loading) para melhorar a experiência do usuário durante o carregamento das páginas, especialmente em conexões lentas.

### 7. Implementação de tela offline

- Implementar uma tela offline para informar ao usuário quando a aplicação não estiver conectada à internet, garantindo uma melhor experiência em situações de falta de conectividade.

### 8. Implementação de Service Worker

- Implementar um `service worker` para gerenciar o cache dos arquivos estáticos, melhorando a performance da aplicação.

### 9. Testes Automatizados

- Implementar testes automatizados para validar o funcionamento da aplicação, garantindo que as funcionalidades principais estejam funcionando corretamente após as alterações.
