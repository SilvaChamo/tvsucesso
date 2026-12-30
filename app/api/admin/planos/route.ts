import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/arquivo-guarda';
import { loadPlanos, savePlanos } from '@/lib/leitores';
import { validarPlanos } from '@/lib/assinaturas-types';

export const dynamic = 'force-dynamic';

/** Planos de subscrição e instruções de pagamento */
export async function GET() {
  const guard = await requireAuth('editar_definicoes');
  if ('error' in guard) return guard.error;
  return NextResponse.json(await loadPlanos());
}

export async function PUT(req: NextRequest) {
  const guard = await requireAuth('editar_definicoes');
  if ('error' in guard) return guard.error;
  try {
    const result = validarPlanos(await req.json());
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    await savePlanos(result.config);
    return NextResponse.json({ ok: true, ...result.config });
  } catch {
    return NextResponse.json({ error: 'Erro ao guardar os planos' }, { status: 500 });
  }
}
