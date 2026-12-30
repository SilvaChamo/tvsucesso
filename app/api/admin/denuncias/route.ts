import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/arquivo-guarda';
import { createClient } from '@/lib/base-dados';

export const dynamic = 'force-dynamic';

const ESTADOS = ['nova', 'pauta', 'coberta'];
const CAMPOS = 'id,assunto,local,contacto,notas,data,estado';

async function guardado<T>(fazer: () => Promise<T>) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;
  try {
    return NextResponse.json(await fazer());
  } catch (e) {
    console.error('[denuncias]', e);
    return NextResponse.json({ error: 'Não foi possível guardar ou ler as denúncias' }, { status: 500 });
  }
}
const ler = async <T>(p: PromiseLike<{ data: T; error: unknown }>) => {
  const { data, error } = await p;
  if (error) throw error;
  return data;
};

export const GET = () => guardado(async () => ({ items: await ler(createClient().from('denuncias').select(CAMPOS).order('data', { ascending: false }).order('created_at', { ascending: false }).limit(300)) }));

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const texto = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  const assunto = texto(b.assunto, 200);
  if (!assunto || !/^\d{4}-\d{2}-\d{2}$/.test(String(b.data))) return NextResponse.json({ error: 'Indique o assunto e a data' }, { status: 400 });
  return guardado(async () => ler(createClient().from('denuncias').insert({ assunto, local: texto(b.local, 200), contacto: texto(b.contacto, 120), notas: texto(b.notas, 2000), data: b.data }).select('id')));
}

export async function PATCH(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  if (!ESTADOS.includes(b.estado)) return NextResponse.json({ error: 'Estado desconhecido' }, { status: 400 });
  return guardado(async () => ler(createClient().from('denuncias').update({ estado: b.estado }).eq('id', String(b.id)).select('id')));
}

export async function DELETE(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  return guardado(async () => ler(createClient().from('denuncias').delete().eq('id', String(b.id)).select('id')));
}
