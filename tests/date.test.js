import test from "node:test";
import assert from "node:assert/strict";
import { dataHoraMs, toDatetimeLocalValue } from "../js/core/date.js";

test("converte valor para milissegundos", () => {
  assert.equal(dataHoraMs("2026-12-20T12:00:00"), new Date("2026-12-20T12:00:00").getTime());
});

test("gera valor datetime-local", () => {
  const date = new Date(2026, 11, 20, 19, 30);
  assert.equal(toDatetimeLocalValue(date), "2026-12-20T19:30");
});
