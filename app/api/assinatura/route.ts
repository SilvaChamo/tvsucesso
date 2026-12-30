import { NextRequest, NextResponse } from 'next/server';
import { db, daRedaccao, leitorActual, loadPlanos, paraPedido } from '@/lib/leitores';
import { subscricaoActiva, type Exclusiva } from '@/lib/assinaturas-types';
import { tooManyAttempts } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const erro = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Estado de quem está com sessão: plano, pedido em curso, planos à venda e últimas exclusivas */
export async function GET() {
  try {
    const leitor = await leitorActual();
    const redaccao = await daRedaccao();
    if (!leitor && !redaccao) return erro('Inicie sessão para continuar', 401);
    const [config, pedidos, exclusivas] = await Promise.all([
      loadPlanos(),
      leitor ? db().from('pedidos').select('*').eq('leitor_id', leitor.id).order('created_at', { ascending: false }).limit(1) : Promise.resolve({ data: [], error: null }),
      db().from('noticias').select('slug, title, date_label, categorias').eq('exclusiva', true).eq('estado', 'publicado').order('published_at', { ascending: false }).limit(12),
    ]);
    if (pedidos.error || exclusivas.error) throw pedidos.error || exclusivas.error;
    const sub = leitor?.subscricao;
    return NextResponse.json({
      user: { name: leitor?.nome ?? 'Redacção', email: leitor?.email ?? '', redaccao: !leitor },
      subscription: sub ? { ...sub, active: subscricaoActiva(sub) } : null,
      pedido: pedidos.data?.[0] ? paraPedido(pedidos.data[0] as never) : null,
      plans: config.plans.filter((p) => p.active),
      payment: config.payment,
      exclusivas: (exclusivas.data ?? []).map((n): Exclusiva => ({ slug: n.slug, title: n.title, date: n.date_label, category: n.categorias?.[0] ?? '' })),
    });
  } catch (e) {
    console.error('[assinatura]', e);
    return erro('Erro ao ler a subscrição', 500);
  }
}

/** Pedido de subscrição: o leitor paga fora do site e indica a referência; a redacção confirma */
export async function POST(req: NextRequest) {
  try {
    const leitor = await leitorActual();
    if (!leitor) return erro('Inicie sessão para continuar', 401);
    if (tooManyAttempts(`pedido|${leitor.id}`, 5, 60 * 60 * 1000)) return erro('Demasiados pedidos. Tente mais tarde', 429);
    const body = (await req.json()) as { planId?: unknown; reference?: unknown };
    const referencia = String(body.reference ?? '').replace(/<[^>]*>/g, '').trim().slice(0, 80);
    if (referencia.length < 3) return erro('Indique a referência do pagamento (por exemplo, o código da transacção M-Pesa)');
    const plano = (await loadPlanos()).plans.find((p) => p.id === String(body.planId) && p.active);
    if (!plano) return erro('Plano inexistente');
    if (plano.price == null) return erro('Este plano ainda não está disponível');
    const { error } = await db().from('pedidos').insert({ leitor_id: leitor.id, plano_id: plano.id, plano_nome: plano.name, preco: plano.price, meses: plano.months, referencia });
    if (error?.code === '23505') return erro('Já tem um pedido a aguardar confirmação', 409);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[assinatura]', e);
    return erro('Não foi possível enviar o pedido', 500);
  }
}
