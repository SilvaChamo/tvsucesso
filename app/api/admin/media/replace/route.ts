import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/base-dados';
import { requireAuth } from '@/lib/arquivo-guarda';
import { bucket } from '@/lib/jornal';
import { fotoExterna } from '@/lib/fotos-externas';
import { pedir } from '@/lib/noticias-externas';

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
);
const BUCKET = bucket();
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const MAX_BYTES = 4 * 1024 * 1024; // limite do pedido
const NAME = /^(?:(?:galeria(?:\/albuns\/[\w-]+)?|arquivo\/[a-z0-9-]+|partilhado\/imagens|news|wp\/\d{4}\/\d{2})\/)?[A-Za-z0-9][\w.\-]*\.(?:jpe?g|png|webp|gif)$/i;

/** Traz uma foto de outro site (lista fechada) pelo servidor: esses sites não deixam o navegador editá-la. */
export async function GET(req: NextRequest) {
  const guard = await requireAuth('usar_media', 'gerir_biblioteca', 'upload_imagens', 'publicar_artigos');
  if ('error' in guard) return guard.error;
  const url = req.nextUrl.searchParams.get('url') ?? '';
  if (!fotoExterna(url)) return NextResponse.json({ error: 'Endereço inválido.' }, { status: 400 });
  const res = await pedir(url, 15000).catch(() => null); // só segue redireccionamentos dentro do mesmo site
  const type = res?.headers.get('content-type')?.split(';')[0] ?? '';
  if (!res?.ok || !TYPES[type] || Number(res.headers.get('content-length') ?? 0) > 15 * 1024 * 1024) {
    return NextResponse.json({ error: 'Não foi possível obter a foto do site de origem.' }, { status: 502 });
  }
  return new NextResponse(res.body, { headers: { 'content-type': type, 'cache-control': 'private, max-age=300' } });
}

/**
 * Grava a imagem editada na biblioteca (galeria, arquivo ou fotos partilhadas), no próprio servidor.
 * Substitui o ficheiro com o mesmo nome ou cria um novo (`name` = caminho de destino).
 */
export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const name = String(form?.get('name') ?? '');
  // As fotos partilhadas (e-mail da redacção) seguem as regras da área Partilhado.
  const guard = name.startsWith('partilhado/')
    ? await requireAuth('gerir_biblioteca', 'upload_imagens', 'publicar_artigos')
    : await requireAuth('usar_media', 'gerir_biblioteca', 'upload_imagens', 'publicar_artigos');
  if ('error' in guard) return guard.error;

  const file = form?.get('file') as File | null;
  if (!form || !file) return NextResponse.json({ error: 'Nenhuma imagem enviada.' }, { status: 400 });
  // Só os sítios da biblioteca: raiz e pasta da galeria, fotos das notícias, pastas do arquivo e fotos partilhadas.
  if (!NAME.test(name) || name.includes('..')) return NextResponse.json({ error: 'Nome inválido.' }, { status: 400 });
  if (!TYPES[file.type]) return NextResponse.json({ error: 'Só são aceites imagens JPG, PNG, WEBP ou GIF.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'A imagem editada excede 4 MB. Reduza as dimensões.' }, { status: 400 });

  // Substituir uma foto que já existe: só quem gere a biblioteca (administrador e editor). Os outros só criam fotos novas.
  const dir = name.includes('/') ? name.slice(0, name.lastIndexOf('/')) : '';
  const leaf = name.slice(name.lastIndexOf('/') + 1);
  const { data: same } = await supabaseAdmin.storage.from(BUCKET).list(dir, { search: leaf, limit: 100 });
  const exists = (same ?? []).some((f) => f.name === leaf);
  if (exists) {
    const manager = await requireAuth('gerir_biblioteca', 'publicar_artigos');
    if ('error' in manager) return NextResponse.json({ error: 'Só administrador e editor podem substituir uma foto existente. Guarde como nova.' }, { status: 403 });
  }

  if (exists) {
    // Primeira edição com histórico: a base é a foto de agora; uma original mais antiga fica guardada à parte
    const { data: h } = await supabaseAdmin.from('media_details').select('edicao').eq('file_name', name).maybeSingle();
    if (!h?.edicao) await supabaseAdmin.storage.from(BUCKET).move(`_originais/${name}`, `_originais/anteriores/${Date.now()}/${name}`);
    const { error: copyError } = await supabaseAdmin.storage.from(BUCKET).copy(name, `_originais/${name}`);
    if (copyError && !/exist|duplicate|409/i.test(copyError.message)) return NextResponse.json({ error: 'Não foi possível guardar o original. A foto não foi alterada.' }, { status: 500 });
  }

  const { error } = await supabaseAdmin.storage.from(BUCKET).upload(name, Buffer.from(await file.arrayBuffer()), {
    contentType: file.type,
    upsert: exists,
    cacheControl: '31536000',
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ name, url: supabaseAdmin.storage.from(BUCKET).getPublicUrl(name).data.publicUrl });
}

/** Histórico da foto e, para a que veio de outro site, a notícia passa a usar a da biblioteca.
 *  No servidor porque pelo navegador só o administrador pode escrever nestas tabelas. */
export async function PATCH(req: NextRequest) {
  const guard = await requireAuth('usar_media', 'gerir_biblioteca', 'upload_imagens', 'publicar_artigos');
  if ('error' in guard) return guard.error;
  const { name, edicao, de } = (await req.json().catch(() => ({}))) as { name?: string; edicao?: unknown; de?: string };
  if (!name || !NAME.test(name) || name.includes('..')) return NextResponse.json({ error: 'Nome inválido.' }, { status: 400 });
  // Mexer no histórico ou na notícia pede a mesma permissão que substituir a foto
  const manager = await requireAuth('gerir_biblioteca', 'publicar_artigos');
  if ('error' in manager) return manager.error;
  if (de) {
    const image = supabaseAdmin.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
    const { data, error } = await supabaseAdmin.from('noticias').update({ image }).eq('image', de).select('id');
    if (error || !data?.length) return NextResponse.json({ error: 'A foto foi guardada, mas a notícia não foi actualizada.' }, { status: 500 });
  }
  if (edicao !== undefined) {
    if (edicao !== null && (!Array.isArray(edicao) || edicao.length > 20)) return NextResponse.json({ error: 'Histórico inválido.' }, { status: 400 });
    const { error } = await supabaseAdmin.from('media_details').upsert({ file_name: name, edicao }, { onConflict: 'file_name' });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
