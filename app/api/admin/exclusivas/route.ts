import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/arquivo-guarda';
import { db } from '@/lib/leitores';

export const dynamic = 'force-dynamic';

/** Notícias publicadas, com a indicação de quais são exclusivas para assinantes */
export async function GET() {
  const guard = await requireAuth('publicar_artigos');
  if ('error' in guard) return guard.error;
  const { data, error } = await db().from('noticias').select('slug, title, date_label, categorias, exclusiva').eq('estado', 'publicado').order('published_at', { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: 'Erro ao carregar' }, { status: 500 });
  return NextResponse.json({ posts: (data ?? []).map((n) => ({ slug: n.slug, title: n.title, date: n.date_label, category: n.categorias?.[0] ?? '', exclusive: n.exclusiva })) });
}

/** Marca ou desmarca uma notícia como exclusiva */
export async function PUT(req: NextRequest) {
  const guard = await requireAuth('publicar_artigos');
  if ('error' in guard) return guard.error;
  const { slug, exclusive } = (await req.json().catch(() => ({}))) as { slug?: unknown; exclusive?: unknown };
  const { data, error } = await db().from('noticias').update({ exclusiva: exclusive === true }).eq('slug', String(slug ?? '')).select('slug');
  if (error) return NextResponse.json({ error: 'Erro ao guardar' }, { status: 500 });
  if (!data?.length) return NextResponse.json({ error: 'Notícia inexistente' }, { status: 404 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}
