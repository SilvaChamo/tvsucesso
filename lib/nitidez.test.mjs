import assert from "node:assert/strict";
import { afiar } from "./client-image.ts";

const foto = (tons) => Uint8ClampedArray.from(tons.flatMap((t) => [t, t, t, 255]));
const tons = (d) => [...d].filter((_, i) => i % 4 === 0);

const lisa = foto([90, 90, 90, 90]);
afiar(lisa, 4, 1, 1);
assert.deepEqual(tons(lisa), [90, 90, 90, 90]); // sem contornos, nada muda

const contorno = foto([100, 100, 200, 200]);
afiar(contorno, 4, 1, 0.5);
assert.deepEqual(tons(contorno), [100, 50, 250, 200]); // o contorno fica mais marcado
assert.equal(contorno[3], 255); // a transparência não se mexe
const suave = foto([100, 100, 200, 200]);
afiar(suave, 4, 1, -0.2);
assert.deepEqual(tons(suave), [100, 120, 180, 200]); // força negativa suaviza o contorno
console.log("nitidez ok");
