import test from "node:test";
import assert from "node:assert/strict";
import { excelDataParaPartes, excelHoraParaPartes } from "../js/features/excelImport.js";

test("converte data textual", () => {
  assert.deepEqual(excelDataParaPartes("20/12/26"), { ano: 2026, mes: 11, dia: 20 });
});

test("converte hora textual", () => {
  assert.deepEqual(excelHoraParaPartes("19:30"), { hora: 19, minuto: 30 });
});

test("converte fração de dia", () => {
  assert.deepEqual(excelHoraParaPartes(0.75), { hora: 18, minuto: 0 });
});
