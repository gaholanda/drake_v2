import test from "node:test";
import assert from "node:assert/strict";
import { calcularPontuacaoPalpite, lerPlacar } from "../js/features/scoring.js";

test("valida placar inteiro de 0 a 99", () => {
  assert.equal(lerPlacar("05"), 5);
  assert.equal(lerPlacar("100"), null);
  assert.equal(lerPlacar("a"), null);
});

test("placar exato recebe 35 pontos", () => {
  assert.deepEqual(calcularPontuacaoPalpite({ casa: 2, fora: 1 }, { casa: 2, fora: 1 }), {
    categoria: "exato",
    pontos: 35,
    acertoExato: true,
    acertoResultado: false
  });
});

test("goleada exata recebe categoria especial", () => {
  assert.equal(calcularPontuacaoPalpite({ casa: 5, fora: 1 }, { casa: 5, fora: 1 }).categoria, "especial");
});

test("palpite totalmente diferente recebe zero", () => {
  assert.equal(calcularPontuacaoPalpite({ casa: 2, fora: 1 }, { casa: 0, fora: 2 }).pontos, 0);
});
