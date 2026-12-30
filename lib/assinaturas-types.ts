/** Subscrições: tipos e funções partilhadas entre o site e o painel (sem acesso à base de dados) */

export type Plano = {
  id: string;
  name: string;
  description?: string;
  /** Preço em meticais. Sem preço (null) o plano aparece como «Brevemente» e ainda não se pode pedir */
  price: number | null;
  /** Duração em meses (1 = mensal, 12 = anual) */
  months: number;
  features: string[];
  active: boolean;
};

export type PlanosConfig = { plans: Plano[]; payment: string };

export type EstadoPedido = 'pendente' | 'aprovado' | 'rejeitado';

export type Pedido = {
  id: string;
  userId: string;
  email: string;
  name: string;
  planId: string;
  planName: string;
  price: number | null;
  months: number;
  /** Referência do pagamento indicada pelo leitor (código M-Pesa / e-Mola, número da transferência…) */
  reference: string;
  status: EstadoPedido;
  note?: string;
  createdAt: string;
  decidedAt?: string;
};

export type Subscricao = { planId: string; planName: string; since: string; until: string };

export type Exclusiva = { slug: string; title: string; date: string; category: string };

export const subscricaoActiva = (s: Subscricao | null | undefined, agora = Date.now()) => !!s && new Date(s.until).getTime() > agora;

export const precoEmTexto = (p: Pick<Plano, 'price' | 'months'>) =>
  p.price == null ? 'Preço a anunciar' : `${new Intl.NumberFormat('pt-PT').format(p.price)} MT / ${p.months === 1 ? 'mês' : p.months === 12 ? 'ano' : `${p.months} meses`}`;

export const dataEmTexto = (iso: string) => new Date(iso).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Maputo' });

export const diasAte = (iso: string, agora = Date.now()) => Math.ceil((new Date(iso).getTime() - agora) / 86400000);

/** Soma meses a uma data sem saltar para o mês seguinte: 31 Jan + 1 mês = 28/29 Fev */
export function somarMeses(from: Date, months: number): Date {
  const d = new Date(from.getTime());
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d;
}

export const PLANOS_BASE: Plano[] = [
  { id: 'assinante-mensal', name: 'Assinante mensal', description: 'Para acompanhar de perto', price: null, months: 1, features: ['Notícias exclusivas'], active: true },
  { id: 'assinante-anual', name: 'Assinante anual', description: 'Um só pagamento por ano', price: null, months: 12, features: ['Tudo o que o plano mensal inclui'], active: true },
];

/** Valida e limpa os planos recebidos do painel */
export function validarPlanos(input: unknown): { ok: true; config: PlanosConfig } | { ok: false; error: string } {
  const body = (input ?? {}) as { plans?: unknown; payment?: unknown };
  if (!Array.isArray(body.plans)) return { ok: false, error: 'Planos inválidos' };
  if (body.plans.length > 12) return { ok: false, error: 'Demasiados planos (máximo 12)' };
  const clean = (v: unknown, max: number) => String(v ?? '').replace(/<[^>]*>/g, '').trim().slice(0, max);
  const semPonto = (v: unknown, max: number) => clean(v, max).replace(/\.+$/, '').trim();
  const ids = new Set<string>();
  const plans: Plano[] = [];
  for (const raw of body.plans as Record<string, unknown>[]) {
    const name = semPonto(raw?.name, 60);
    if (!name) return { ok: false, error: 'Todos os planos precisam de um nome' };
    const months = Number(raw.months);
    if (!Number.isInteger(months) || months < 1 || months > 36) return { ok: false, error: `Duração inválida em «${name}» (1 a 36 meses)` };
    const priceRaw = raw.price === null || raw.price === '' || raw.price === undefined ? null : Number(raw.price);
    if (priceRaw !== null && (!Number.isFinite(priceRaw) || priceRaw < 0 || priceRaw > 10_000_000)) return { ok: false, error: `Preço inválido em «${name}»` };
    let id = clean(raw.id, 40).replace(/[^a-z0-9-]/gi, '').toLowerCase() || Math.random().toString(36).slice(2, 10);
    while (ids.has(id)) id += 'x';
    ids.add(id);
    plans.push({
      id,
      name,
      description: semPonto(raw.description, 120) || undefined,
      price: priceRaw,
      months,
      features: (Array.isArray(raw.features) ? raw.features : []).map((f) => semPonto(f, 100)).filter(Boolean).slice(0, 10),
      active: raw.active !== false,
    });
  }
  return { ok: true, config: { plans, payment: clean(body.payment, 600) } };
}

/** O início de uma exclusiva, em texto simples: é o que qualquer leitor vê. Nunca passa de metade do texto */
export function inicioDoTexto(corpo: string[]): string {
  const nomes: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', hellip: '…' };
  const texto = corpo
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x?)?(\w+);/g, (tudo, num, v) => (num ? String.fromCodePoint(parseInt(v, num === '#x' ? 16 : 10) || 32) : nomes[v] ?? tudo))
    .replace(/\s+/g, ' ').trim();
  const n = Math.min(400, Math.floor(texto.length / 2));
  return n ? `${texto.slice(0, n).replace(/\s+\S*$/, '')}…` : '';
}
