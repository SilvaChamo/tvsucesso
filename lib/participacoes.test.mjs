import assert from "node:assert";
import { estadoInicial, falta, tipoFicheiro } from "./participacoes.ts";

const ok = { "Nome": "Ana", "Idade": "30", "Telefone (só a produção vê)": "84" };
assert.equal(falta(ok), null);
assert.ok(falta({ ...ok, "Nome": "" }));
assert.ok(falta({ ...ok, "Idade": "17" }));
assert.ok(falta({ ...ok, "Telefone (só a produção vê)": "" }));
assert.equal(estadoInicial("porta"), "Por ler");
assert.equal(tipoFicheiro(new Uint8Array([0x25, 0x50, 0x44, 0x46])), "application/pdf");
assert.equal(tipoFicheiro(new TextEncoder().encode("<svg></svg>")), null);
