# Plano de Melhoria para Bolão Boteco do Francis

## Objetivo

O objetivo deste plano de melhoria é abordar os problemas conhecidos na aplicação Bolão Boteco do Francis, visando melhorar a manutenção, escalabilidade, performance e experiência do usuário.

## Etapas de Melhoria

Ler cada um dos arquivos HTML (index.html, admin.html e participante.html) e refatorar o código de acordo com as seguintes diretrizes:

### 1. Refatoração do Código JavaScript

- Modularizar o código, unificando funções comuns, para evitar duplicação e facilitar a manutenção.
- Criar controladores para cada funcionalidade da aplicação, separando a lógica de negócios da interface do usuário.
- Implementar um padrão de nomenclatura consistente para funções, variáveis e arquivos, garantindo uma melhor legibilidade do código.

### 2. Separação do Código CSS

- Separar o código CSS dos arquivos HTML, criando arquivos CSS dedicados para cada página, a fim de melhorar a organização e facilitar a manutenção.

### 3. Criação de templates HTML

- Identificar blocos de código HTML que se repetem em várias páginas e criar templates, em arquivos separados, para esses blocos, permitindo a reutilização do código e facilitando futuras alterações.

### 4. Estrutura de Pastas

- Criar uma nova estrutura de pastas para o projeto que represente a modularização do código, com pastas separadas para arquivos HTML, CSS e JavaScript, seguindo a seguinte sugestão de estrutura:

```text
drake_v2/
├── pages/ <!-- pasta para arquivos HTML -->
├── templates/ <!-- pasta para templates HTML -->
├── assets/ <!-- pasta para arquivos estáticos -->
│   ├── css/ <!-- pasta para arquivos CSS -->
│   ├── img/ <!-- pasta para imagens -->
│   └── icons/ <!-- pasta para ícones -->
├── js/ <!-- pasta para arquivos JavaScript -->
│   ├── config/ <!-- pasta para arquivos de configuração -->
│   ├── core/ <!-- pasta para arquivos principais do sistema -->
│   ├── services/ <!-- pasta para arquivos de serviços -->
│   ├── features/ <!-- pasta para arquivos de funcionalidades específicas -->
│   ├── pages/ <!-- pasta para arquivos JS específicos de cada página -->
│   │   └── {page}/ <!-- pasta para arquivos JS de uma página -->
│   │      ├── {page}.js <!-- arquivo JS principal da página -->
│   │      └── controllers/ <!-- pasta para controladores da página -->
│   │         └── {controller}.js <!-- arquivo JS do controlador -->
├── tests/ <!-- pasta para testes automatizados -->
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
