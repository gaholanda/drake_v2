# Plano de Melhoria para Bolão Boteco do Francis

## Objetivo

O objetivo deste plano de melhoria é abordar os problemas conhecidos na aplicação Bolão Boteco do Francis, visando melhorar a manutenção, escalabilidade, performance e experiência do usuário.

## Estratégias de Melhoria

- Modularizar todo o código Javascript, separando as responsabilidades, criando controladores em novos arquivos, sempre que necessário, para reduzir a complexidade do código e facilitar a manutenção.
- Separar o código CSS dos arquivos HTML, criando arquivos CSS dedicados para cada página, a fim de melhorar a organização e facilitar a manutenção.
- Criar uma nova estrutura de pastas para o projeto que represente a modularização do código, com pastas separadas para arquivos HTML, CSS e JavaScript.
- Implementar um `service worker` para gerenciar o cache dos arquivos estáticos, melhorando a performance da aplicação.
- Todas as imagens devem estar em uma pasta chamada `assets`, com subpastas para cada tipo de imagem (ex: `assets/img`, `assets/icons`, etc.), garantindo uma melhor organização dos recursos visuais.
- Adicionar indicadores de 'carregando...' para operações que envolvem comunicação com o Firebase, para melhorar a experiência do usuário durante o carregamento de dados.
- Criar testes unitários para as funções JavaScript, garantindo que o código funcione corretamente e facilitando a identificação de problemas futuros.

