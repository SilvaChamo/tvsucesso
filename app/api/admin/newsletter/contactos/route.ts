import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/arquivo-guarda';
import { checkMailbox, listContacts } from '@/lib/contactos';
import { listSubscribers, removeSubscriber } from '@/lib/newsletter';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireAuth('acesso_total');
  if ('error' in guard) return guard.error;
  return NextResponse.json({ contacts: await listContacts() });
}

/** Elimina contactos: saem da newsletter e da campanha. */
export async function DELETE(req: NextRequest) {
  const guard = await requireAuth('acesso_total');
  if ('error' in guard) return guard.error;
  const { emails } = await req.json().catch(() => ({}));
  if (!Array.isArray(emails) || !emails.length || !emails.every((e) => typeof e === 'string' && e)) return NextResponse.json({ error: 'Contacto inválido' }, { status: 400 });
  try {
    for (const email of emails) await removeSubscriber({ email });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Não foi possível eliminar' }, { status: 502 });
  }
}

/** `verificar` um endereço, ou `responder` a quem escreveu (só a contactos da lista). */
export async function POST(req: NextRequest) {
  const guard = await requireAuth('acesso_total');
  if ('error' in guard) return guard.error;
  const { action, email } = await req.json().catch(() => ({}));
  const [contacts, subscribers] = await Promise.all([listContacts(), listSubscribers()]);
  const contact = contacts.find((c) => c.email === email);
  if (!contact && !subscribers.some((s) => s.email === email)) return NextResponse.json({ error: 'Contacto desconhecido' }, { status: 404 });
  try {
    if (action === 'verificar') return NextResponse.json({ existe: await checkMailbox(email) });
    return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Não foi possível concluir' }, { status: 502 });
  }
}
