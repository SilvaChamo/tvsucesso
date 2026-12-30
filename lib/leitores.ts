import 'server-only';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/base-dados';
import { createServerSupabase } from '@/lib/supabase/server';
import { eContaDaEsj } from '@/lib/contas-esj';
import { PLANOS_BASE, subscricaoActiva, type Pedido, type PlanosConfig, type Subscricao } from '@/lib/assinaturas-types';

export const db = () => createClient();

/* ---------- Senha e sessão do leitor (cookie assinado, sem sessão na base) ---------- */
export const COOKIE = 'tv_leitor';
export const DURACAO = 30 * 24 * 60 * 60;

export function cifrar(senha: string, sal = randomBytes(16).toString('hex')) {
  return `${sal}:${scryptSync(senha, sal, 64).toString('hex')}`;
}
export function confere(senha: string, guardada: string) {
  const a = Buffer.from(cifrar(senha, guardada.split(':')[0]));
  const b = Buffer.from(guardada);
  return a.length === b.length && timingSafeEqual(a, b);
}

function assinar(dados: string) {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error('Falta o AUTH_SECRET');
  return createHmac('sha256', s).update(`leitor:${dados}`).digest('hex');
}
export function criarSessao(id: string) {
  const dados = `${id}.${Math.floor(Date.now() / 1000) + DURACAO}`;
  return `${dados}.${assinar(dados)}`;
}
function lerSessao(valor: string | undefined) {
  const [id, ate, mac] = (valor || '').split('.');
  if (!mac || Number(ate) < Date.now() / 1000) return null;
  const certo = Buffer.from(assinar(`${id}.${ate}`));
  const dado = Buffer.from(mac);
  return certo.length === dado.length && timingSafeEqual(certo, dado) ? id : null;
}

export type Leitor = { id: string; email: string; nome: string; subscricao: Subscricao | null };

export async function leitorActual(): Promise<Leitor | null> {
  const id = lerSessao(cookies().get(COOKIE)?.value);
  if (!id) return null;
  const { data } = await db().from('leitores').select('id, email, nome, subscricao').eq('id', id).maybeSingle();
  return (data as Leitor) ?? null;
}

/** A redacção, com sessão no painel, lê tudo */
export async function daRedaccao() {
  const { data } = await createServerSupabase().auth.getUser();
  const papel = data.user?.app_metadata?.tv_role;
  return Boolean(eContaDaEsj(data.user) && ['administrador', 'editor', 'contribuidor'].includes(String(papel)));
}

export async function podeLerExclusivas() {
  return subscricaoActiva((await leitorActual())?.subscricao) || (await daRedaccao());
}

/* ---------- Planos ---------- */
const CHAVE_PLANOS = 'assinaturas_planos';

export async function loadPlanos(): Promise<PlanosConfig> {
  const { data, error } = await db().from('definicoes').select('valor').eq('chave', CHAVE_PLANOS).maybeSingle();
  if (error) throw new Error(error.message);
  const v = data?.valor as PlanosConfig | undefined;
  return v && Array.isArray(v.plans) ? { plans: v.plans, payment: v.payment || '' } : { plans: PLANOS_BASE, payment: '' };
}
export async function savePlanos(valor: PlanosConfig) {
  const { error } = await db().from('definicoes').upsert({ chave: CHAVE_PLANOS, valor, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

/* ---------- Pedidos ---------- */
type LinhaPedido = { id: string; leitor_id: string; plano_id: string; plano_nome: string; preco: number | null; meses: number; referencia: string; estado: Pedido['status']; nota: string | null; created_at: string; decided_at: string | null; leitores?: { email: string; nome: string } | null };

export const paraPedido = (l: LinhaPedido): Pedido => ({
  id: l.id,
  userId: l.leitor_id,
  email: l.leitores?.email ?? '',
  name: l.leitores?.nome ?? '',
  planId: l.plano_id,
  planName: l.plano_nome,
  price: l.preco === null ? null : Number(l.preco),
  months: l.meses,
  reference: l.referencia,
  status: l.estado,
  note: l.nota ?? undefined,
  createdAt: l.created_at,
  decidedAt: l.decided_at ?? undefined,
});
