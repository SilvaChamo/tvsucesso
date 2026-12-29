/** Endereço (slug) a partir do nome; vazio se o nome não tiver letras nem números */
export const slugificar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
