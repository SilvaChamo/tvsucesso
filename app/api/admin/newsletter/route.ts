import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/arquivo-guarda';
import { getAllPosts } from '@/lib/newsletter';
import { getQueue, listSubscribers, loadSchedules, loadState, mailConfigured, removeSendRecord, removeSubscriber, dailyAt } from '@/lib/newsletter';

export const dynamic = 'force-dynamic';

/** Resumo da newsletter para o painel: subscritores, fila de notícias por enviar e estado do último envio. */
export async function GET() {
  const guard = await requireAuth('acesso_total');
  if ('error' in guard) return guard.error;
  try {
    // tudo de uma vez e cada coisa só uma vez: a página demorava a abrir
    const [state, subscribers, schedules, all, daily] = await Promise.all([loadState(), listSubscribers(), loadSchedules(), getAllPosts(), dailyAt()]);
    const queue = await getQueue(state, all.posts, schedules);
    const card = (p: (typeof all.posts)[number]) => ({ slug: p.slug, title: p.title, category: p.category, categorySlug: p.categorySlug, date: p.date, image: p.image ?? null, excerpt: p.excerpt ?? '' });
    return NextResponse.json({
      subscribers,
      dailyAt: daily,
      queue: queue.map((p) => ({ slug: p.slug, title: p.title, category: p.category, categorySlug: p.categorySlug, date: p.date, image: p.image ?? null, excerpt: p.excerpt ?? '' })),
      schedules: schedules
        .sort((a, b) => a.at.localeCompare(b.at))
        .map((x) => ({ ...x, posts: x.slugs.map((slug) => all.posts.find((p) => p.slug === slug)).filter((p): p is (typeof all.posts)[number] => Boolean(p)).map(card) })),
      lastSentAt: state.lastSentAt ?? null,
      history: state.history.map((h) => ({ ...h, posts: (h.slugs ?? []).map((slug) => all.posts.find((p) => p.slug === slug)).filter((p): p is (typeof all.posts)[number] => Boolean(p)).map(card) })),
      smtp: mailConfigured(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Não foi possível carregar a newsletter' }, { status: 502 });
  }
}

/** Retira um subscritor da lista (`id`) ou um envio da lista de newsletters enviadas (`at`). */
export async function DELETE(req: NextRequest) {
  const guard = await requireAuth('acesso_total');
  if ('error' in guard) return guard.error;
  const body = await req.json().catch(() => ({}));
  if (typeof body.at === 'string' && body.at) {
    try {
      await removeSendRecord(body.at);
      return NextResponse.json({ ok: true });
    } catch (err: any) {
      return NextResponse.json({ error: err?.message || 'Não foi possível eliminar' }, { status: 502 });
    }
  }
  if (typeof body.id !== 'string' || !body.id) return NextResponse.json({ error: 'Subscritor inválido' }, { status: 400 });
  try {
    await removeSubscriber({ id: body.id });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Não foi possível remover' }, { status: 502 });
  }
}
