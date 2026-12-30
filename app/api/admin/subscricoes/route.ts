import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/arquivo-guarda';
import { db, paraPedido } from '@/lib/leitores';
import { somarMeses, subscricaoActiva, type Subscricao } from '@/lib/assinaturas-types';

export const dynamic = 'force-dynamic';

const erro = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Pedidos de subscrição e lista de assinantes (leitores com subscrição, activa ou já terminada) */
export async function GET() {
  const guard = await requireAuth('editar_definicoes');
  if ('error' in guard) return guard.error;
  const [pedidos, leitores] = await Promise.all([
    db().from('pedidos').select('*, leitores(email, nome)').order('created_at', { ascending: false }).limit(1000),
    db().from('leitores').select('id, email, nome, subscricao').not('subscricao', 'is', null).limit(1000),
  ]);
  if (pedidos.error || leitores.error) return erro('Erro ao ler as subscrições', 500);
  const assinantes = (leitores.data ?? [])
    .map((l) => ({ id: l.id, name: l.nome, email: l.email, sub: l.subscricao as Subscricao, active: subscricaoActiva(l.subscricao as Subscricao) }))
    .sort((a, b) => b.sub.until.localeCompare(a.sub.until));
  return NextResponse.json({ pedidos: (pedidos.data ?? []).map((p) => paraPedido(p as never)), assinantes });
}

/** «aprovar» / «rejeitar» um pedido (id), ou «revogar» a subscrição de um leitor (userId) */
export async function POST(req: NextRequest) {
  const guard = await requireAuth('editar_definicoes');
  if ('error' in guard) return guard.error;
  try {
    const { action, id, userId, note } = (await req.json()) as { action?: string; id?: string; userId?: string; note?: string };
    if (action === 'revogar') {
      const { error } = await db().from('leitores').update({ subscricao: null }).eq('id', String(userId));
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    if (action !== 'aprovar' && action !== 'rejeitar') return erro('Acção inválida');
    // Só um pedido ainda pendente muda: dois cliques não dão dois períodos
    const { data: pedido, error } = await db()
      .from('pedidos')
      .update({ estado: action === 'aprovar' ? 'aprovado' : 'rejeitado', decided_at: new Date().toISOString(), nota: action === 'rejeitar' && note ? String(note).replace(/<[^>]*>/g, '').trim().slice(0, 200) : null })
      .eq('id', String(id))
      .eq('estado', 'pendente')
      .select('*')
      .maybeSingle();
    if (error) throw error;
    if (!pedido) return erro('Este pedido já foi tratado', 409);
    if (action === 'aprovar') {
      try {
        const { data: leitor, error: e1 } = await db().from('leitores').select('subscricao').eq('id', pedido.leitor_id).single();
        if (e1) throw e1;
        const actual = leitor.subscricao as Subscricao | null;
        const activa = subscricaoActiva(actual);
        // Renovar antes de acabar soma ao tempo que ainda resta
        const sub: Subscricao = { planId: pedido.plano_id, planName: pedido.plano_nome, since: activa ? actual!.since : new Date().toISOString(), until: somarMeses(activa ? new Date(actual!.until) : new Date(), pedido.meses).toISOString() };
        const { error: e2 } = await db().from('leitores').update({ subscricao: sub }).eq('id', pedido.leitor_id);
        if (e2) throw e2;
      } catch (e) {
        await db().from('pedidos').update({ estado: 'pendente', decided_at: null }).eq('id', pedido.id);
        throw e;
      }
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[subscricoes]', e);
    return erro('Erro ao tratar o pedido', 500);
  }
}
