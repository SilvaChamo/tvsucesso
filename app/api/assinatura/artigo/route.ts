import { NextRequest, NextResponse } from 'next/server';
import { db, leitorActual, podeLerExclusivas } from '@/lib/leitores';
import { sanitizarCorpo } from '@/lib/corpo-noticia';

export const dynamic = 'force-dynamic';

/** Texto completo de uma exclusiva, só para a redacção e para leitores com subscrição activa */
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') || '';
  const headers = { 'Cache-Control': 'private, no-store' };
  const { data } = await db().from('noticias').select('body').eq('slug', slug).eq('estado', 'publicado').maybeSingle();
  if (!data) return NextResponse.json({ error: 'Notícia inexistente' }, { status: 404 });
  if (!(await podeLerExclusivas())) return NextResponse.json({ access: false, reason: (await leitorActual()) ? 'plano' : 'login' }, { headers });
  return NextResponse.json({ access: true, body: ((data.body as string[]) ?? []).map((p) => (/<[a-z][\s\S]*>/i.test(p) ? sanitizarCorpo(p) : sanitizarCorpo(`<p>${p.replace(/</g, '&lt;')}</p>`))) }, { headers });
}
