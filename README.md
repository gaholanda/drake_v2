# Bolão Boteco do Francis

Aplicação web estática para gestão de palpites, participantes, jogos e classificação.

## Estrutura

- `pages/`: páginas HTML da aplicação.
- `templates/`: fragmentos HTML reutilizáveis.
- `assets/css/`: tokens, estilos base e estilos por página.
- `assets/img/` e `assets/icons/`: recursos visuais.
- `js/config/`: configuração do Firebase e constantes.
- `js/core/`: DOM, datas, mensagens, loading, templates e PWA.
- `js/features/`: pontuação, ranking, times e importação Excel.
- `js/pages/`: módulos e controladores das páginas.
- `tests/`: testes das regras críticas.

## Executar

Use um servidor HTTP local, porque os módulos ES e templates precisam de HTTP:

```bash
python -m http.server 8080
```

Abra `http://localhost:8080`.

## Testes

```bash
npm test
```

Os testes cobrem pontuação, ranking, times e conversão de datas do Excel.

## Firebase

A configuração pública do Firebase fica em `js/config/firebase.js`. Regras de segurança e credenciais administrativas devem ser configuradas no Firebase, não neste repositório.
