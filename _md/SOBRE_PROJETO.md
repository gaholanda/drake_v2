# Bolão Boteco do Francis

## Sobre o projeto

A aplicação Bolão Boteco do Francis é um gerenciador de palpites para jogos de futebol, com o objetivo de permitir que os usuários façam seus palpites e acompanhem a classificação do bolão. O projeto foi desenvolvido como uma aplicação web estática, utilizando HTML, CSS e JavaScript.

## Funcionalidades

- Cadastro de usuários: Permite que os usuários se registrem na plataforma para participar do bolão.
- Registro de palpites: Os usuários podem registrar seus palpites para os jogos de futebol disponíveis no bolão.
- Classificação: A aplicação calcula e exibe a classificação dos participantes com base nos palpites registrados.

## Tipos de usuários

- Administrador: Tem acesso a todas as funcionalidades da aplicação, incluindo a gestão de usuários e jogos.
- Participante: Pode registrar palpites e visualizar a classificação do bolão.

## Tecnologias utilizadas

- HTML: Estrutura da aplicação web.
- CSS: Estilização da aplicação web.
- JavaScript: Lógica de funcionamento da aplicação, incluindo registro de palpites e cálculo da classificação.
- Firebase: utilizado para autenticação de usuários e armazenamento de dados.

## Estrutura atual do projeto

- `index.html`: Página principal da aplicação, onde está a tela de login.
- `admin.html`: Página de administração, onde o administrador pode gerenciar usuários e jogos.
- `participante.html`: Página de participação, onde os usuários podem registrar seus palpites e visualizar a classificação.

## Problemas conhecidos

- Os arquivos HTML (index.html, admin.html e participante.html) possuem códigos CSS e JavaScript embutidos, o que dificulta a manutenção e a escalabilidade da aplicação.
- Existe uma grande complexidade na lógica de funcionamento da aplicação, principalmente no arquivo `admin.html`, que contém funções para gerenciar usuários e jogos, além de calcular a classificação dos participantes.
- Existe uma repetição de classes e estilos CSS nos arquivos HTML, o que pode levar a inconsistências na aparência da aplicação.
- Não existe uma configuração de cache para os arquivos estáticos, o que pode impactar a performance da aplicação.
- Não existe indicadores de 'carregando...' para as operações que envolvem comunicação com o Firebase, o que pode gerar uma experiência ruim para o usuário.
s