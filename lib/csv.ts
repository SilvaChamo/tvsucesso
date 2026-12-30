/** Célula de CSV: texto de visitantes nunca é lido como fórmula pelo Excel nem parte a linha */
export const celula = (v: unknown) => {
  let s = String(v ?? '').replace(/[\r\n]+/g, ' ');
  if (/^[=+\-@\t]/.test(s)) s = `'${s}`;
  return /[;"']/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
