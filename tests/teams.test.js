import test from "node:test";
import assert from "node:assert/strict";
import { slugTime, iniciaisTime } from "../js/features/teams.js";

test("gera slug sem acentos", () => {
  assert.equal(slugTime("São Paulo"), "sao-paulo");
});

test("gera iniciais para nomes compostos", () => {
  assert.equal(iniciaisTime("Botafogo-SP"), "B");
  assert.equal(iniciaisTime("Atlético Mineiro"), "AM");
});
