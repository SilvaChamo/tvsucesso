import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emissaoAgora, proximaEmissao } from "./grelha.ts";

const lista = JSON.parse(readFileSync(new URL("./programas.json", import.meta.url)));
const em = (dia, h, m = 0) => emissaoAgora(lista, new Date(2026, 11, dia, h, m)); // 28/12/2026 é segunda

assert.deepEqual(em(28, 17).no, { nome: "Batidas", ate: "18:00" });
assert.equal(em(28, 17).seguir.nome, "Cidadão Repórter");
assert.equal(em(28, 10).seguir.nome, "Casos do Dia");
assert.deepEqual(em(27, 17, 30).no, { nome: "Moçambique em Concerto", ate: "19:30" });
assert.equal(em(28, 23, 30).no.nome, "Último Jornal");
assert.deepEqual(em(28, 23, 30).seguir, { nome: "Momento de Oração", hora: "00:00", quando: "amanhã" });
assert.equal(em(29, 0, 2).no.nome, "Momento de Oração");
const seg = new Date(2026, 11, 28, 17);
assert.equal(proximaEmissao("Segunda a sexta, 16:00 – 18:00", seg).noAr, true);
assert.equal(proximaEmissao("Todos os dias, 00:00 – 00:05", seg).quando, "Amanhã");
assert.ok(proximaEmissao("Segunda a sexta, 16:00 – 18:00", seg).ordem < proximaEmissao("Segunda, 18:00 – 19:00", seg).ordem);
assert.equal(proximaEmissao("", seg), undefined);
console.log("grelha: ok");
