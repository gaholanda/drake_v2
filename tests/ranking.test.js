import test from "node:test";
import assert from "node:assert/strict";
import { calcularRanking } from "../js/features/ranking.js";

const usuarios = new Map([
  ["a", { nome: "Ana" }],
  ["b", { nome: "Bia" }],
  ["c", { nome: "Caio" }]
]);
const jogos = [
  { id: "j1", data: { finalizado: true, rodada: 1 } },
  { id: "j2", data: { finalizado: true, rodada: 2 } }
];

test("ranking geral soma bônus e desempata por nome", () => {
  const palpites = [
    { userId: "a", gameId: "j1", pontos: 15, acertoExato: true },
    { userId: "b", gameId: "j1", pontos: 15, acertoExato: true }
  ];
  const ranking = calcularRanking("geral", usuarios, palpites, [{ userId: "a", pontos: 5 }], jogos);
  assert.equal(ranking[0].uid, "a");
  assert.equal(ranking[0].posicao, 1);
});

test("filtro por rodada ignora bônus", () => {
  const palpites = [{ userId: "a", gameId: "j1", pontos: 15, acertoExato: true }];
  const ranking = calcularRanking("1", usuarios, palpites, [{ userId: "a", pontos: 99 }], jogos);
  assert.equal(ranking[0].pontos, 15);
});

test("empates completos dividem posição", () => {
  const palpites = [
    { userId: "a", gameId: "j1", pontos: 10, acertoResultado: true },
    { userId: "b", gameId: "j1", pontos: 10, acertoResultado: true }
  ];
  const ranking = calcularRanking("geral", usuarios, palpites, [], jogos);
  assert.equal(ranking[0].posicao, 1);
  assert.equal(ranking[1].posicao, 1);
  assert.equal(ranking[2].posicao, 3);
});
