/** Sites cujas fotos o navegador não deixa editar: vêm pelo nosso servidor. Lista fechada (nunca um endereço qualquer) */
const SITES = ['tvsucesso.co.mz', 'opais.co.mz', 'jornalnoticias.co.mz', 'cartamz.com', 'media.cartamz.com', 'jornaldomingo.co.mz', '360mozambique.com'];

export function fotoExterna(url: string): boolean {
  if (!URL.canParse(url)) return false;
  const u = new URL(url);
  return u.protocol === 'https:' && SITES.includes(u.hostname.replace(/^www\./, '')) && u.pathname.length > 1;
}
