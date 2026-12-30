import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { runDueSchedules } from '@/lib/newsletter';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

/**
 * Newsletter diária (à hora escolhida no painel, 20:00 de origem) e envios agendados, chamada pelo agendador com
 *   Authorization: Bearer <CRON_SECRET>
 * Só envia o que já está na hora. Sem CRON_SECRET, a rota fica desligada.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const sent = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const ok = Boolean(secret) && sent.length === secret!.length && timingSafeEqual(Buffer.from(sent), Buffer.from(secret!));
  if (!ok) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  try {
    return NextResponse.json(await runDueSchedules());
  } catch (err: any) {
    console.error('[newsletter] cron falhou:', err?.message || err);
    return NextResponse.json({ error: err?.message || 'Falhou' }, { status: 500 });
  }
}
