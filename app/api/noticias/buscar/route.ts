import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { requireAuth } from '@/lib/arquivo-guarda';
import { buscarNoticias } from '@/lib/noticias-externas';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const correr = async (ensaio: boolean) => {
  try {
    return NextResponse.json(await buscarNoticias(ensaio));
  } catch (e) {
    console.error('[noticias/buscar]', e);
    return NextResponse.json({ error: 'Não foi possível buscar as notícias' }, { status: 500 });
  }
};

/** Botão do painel */
export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;
  return correr(req.nextUrl.searchParams.get('dry') === '1');
}

/** Agendador do servidor, com `Authorization: Bearer <CRON_SECRET>` */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const sent = Buffer.from((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  if (!secret || sent.length !== Buffer.byteLength(secret) || !timingSafeEqual(sent, Buffer.from(secret))) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  return correr(req.nextUrl.searchParams.get('dry') === '1');
}
