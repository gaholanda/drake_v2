export const FIRESTORE_COLLECTIONS = {
  users: "users",
  pagamentos: "pagamentos",
  jogos: "jogos",
  palpites: "palpites",
  bonusPerguntas: "bonusPerguntas",
  bonusRespostas: "bonusRespostas",
  perfis: "perfis",
  resumo: "resumo"
};

export const RANKING_COLLECTIONS = [
  FIRESTORE_COLLECTIONS.jogos,
  FIRESTORE_COLLECTIONS.palpites,
  FIRESTORE_COLLECTIONS.bonusPerguntas,
  FIRESTORE_COLLECTIONS.bonusRespostas,
  FIRESTORE_COLLECTIONS.users
];

export const ROUTES = {
  login: "index.html",
  admin: "admin.html",
  participante: "participante.html"
};
