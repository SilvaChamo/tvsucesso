/** Regras do que o site envia para a produção (inscrições, pedidos, cartas e interesses) */
export const TIPOS = ["inscricao", "terapia", "porta", "interesse"] as const;
export type Tipo = (typeof TIPOS)[number];
export const MAX_ANEXOS = 5;
export const MAX_BYTES = 6 * 1024 * 1024;

export const estadoInicial = (tipo: Tipo) => (tipo === "inscricao" ? "Por aprovar" : tipo === "interesse" ? "Por confirmar" : "Por ler");

/** O tipo do ficheiro pelos primeiros bytes (o que o navegador declara não conta); null = não aceite */
export function tipoFicheiro(b: Uint8Array) {
  const h = Array.from(b.slice(0, 12), (x) => x.toString(16).padStart(2, "0")).join("");
  if (h.startsWith("ffd8ff")) return "image/jpeg";
  if (h.startsWith("89504e47")) return "image/png";
  if (h.startsWith("52494646") && h.slice(16) === "57454250") return "image/webp";
  if (h.startsWith("25504446")) return "application/pdf";
  return null;
}

/** null = pode gravar; senão, o que falta */
export function falta(campos: Record<string, string>) {
  if (!(campos["Nome completo"] || campos["Nome"])) return "Indique o nome";
  if (!(Number(campos["Idade"]) >= 18)) return "A idade mínima é 18 anos";
  if (!campos["Telefone (só a produção vê)"]) return "Indique o telefone";
  return null;
}
