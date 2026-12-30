import { NextResponse } from 'next/server';
import { createClient } from '@/lib/base-dados';
import { requireAuth } from '@/lib/arquivo-guarda';
import { bucket } from '@/lib/jornal';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { autoRefreshToken: false, persistSession: false } });
const BUCKET = bucket();
const SPECIAL = ['_lixo', '_arquivo', '_originais', 'arquivo', 'partilhado', 'avatares'];
const IMAGE = /\.(jpe?g|png|gif|webp|avif|svg|bmp)$/i;
const PROTECTED = /logo|background|banner|footer|header|brand|capa|revista|edi[cç][aã]o|bilingual|favicon|publicidade/i; // fotos do próprio site (capas da revista incluídas): nunca se propõem para limpar

type Item = { name: string; id: string | null; created_at?: string; metadata?: { size?: number; eTag?: string } | null };

async function walk(prefix = ''): Promise<Item[]> {
  const out: Item[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await db.storage.from(BUCKET).list(prefix, { limit: 1000, offset });
    if (error) throw new Error(error.message);
    for (const it of (data ?? []) as unknown as Item[]) {
      if (it.name.startsWith('.') || it.name === '_pasta.json') continue;
      if (it.id === null) { if (!(prefix === '' && SPECIAL.includes(it.name))) out.push(...(await walk(`${prefix}${it.name}/`))); }
      else out.push({ ...it, name: `${prefix}${it.name}` });
    }
    if (!data || data.length < 1000) break;
  }
  return out;
}

/** Identifica «a mesma foto»: sem pasta, extensão, hora de envio, tamanho (-1024x682, e o «-1» que o segue), «-scaled» nem «-e1707…»; «images-2» e «images» são fotos diferentes. */
const sameKey = (name: string) =>
  (name.split('/').pop() ?? name).toLowerCase()
    .replace(/\.[a-z0-9]+$/, '').replace(/^\d{10,}[-_]/, '').replace(/-e\d{10,}$/, '')
    .replace(/-\d{2,5}x\d{2,5}(-\d{1,2})?/g, '').replace(/-scaled/g, '');

/**
 * Fotos usadas fora das notícias: definições do site (programas, redes, newsletter…) e fotos de perfil.
 * Se algo não se conseguir ler, a análise falha: uma foto em uso nunca pode aparecer como livre.
 */
async function siteReferences(): Promise<string> {
  const texts: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('definicoes').select('*').order('chave').range(from, from + 999);
    if (error) throw new Error(error.message);
    texts.push(JSON.stringify(data ?? []));
    if ((data?.length ?? 0) < 1000) break;
  }
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error(error.message);
    texts.push(...data.users.map((u) => String(u.user_metadata?.avatar_url ?? '')));
    if (data.users.length < 1000) break;
  }
  return texts.join(' ');
}

/**
 * Auditoria da biblioteca: para cada foto, em que notícias é usada (foto principal ou dentro do texto), se é usada na
 * configuração do site e se há outras cópias da mesma foto (ficheiro igual, ou tamanhos com o mesmo nome). Só quem gere a biblioteca.
 */
export async function GET() {
  const guard = await requireAuth('gerir_biblioteca', 'publicar_artigos');
  if ('error' in guard) return guard.error;
  try {
    const filesP = walk();
    const configP = (async () => {
      let text = '';
      const { data: cfg } = await db.storage.from(BUCKET).list('partilhado/_config', { limit: 100 });
      await Promise.all((cfg ?? []).filter((f) => f.name.endsWith('.json')).map(async (f) => {
        const { data: blob } = await db.storage.from(BUCKET).download(`partilhado/_config/${f.name}`);
        if (blob) text += ` ${await blob.text()}`;
      }));
      return `${text} ${await siteReferences()}`;
    })();

    // Notícias do site (a base devolve 1000 por pedido): a foto principal, as do texto e a original do recorte
    const used = new Map<string, { id: string; title: string }[]>();
    const ref = new RegExp(`/${BUCKET}/([^"'\\s)<>?#]+)`, 'g');
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from('noticias').select('id:slug,title,image,body,recorte').order('id').range(from, from + 999);
      if (error) throw new Error(error.message);
      for (const n of (data ?? []) as { id: string; title: string; image: string; body: string[] | null; recorte: unknown }[]) {
        for (const x of `${n.image} ${(n.body ?? []).join(' ')} ${JSON.stringify(n.recorte)}`.matchAll(ref)) {
          let name = x[1].replace(/^_originais\//, '');
          try { name = decodeURIComponent(name); } catch { /* fica como está */ }
          const list = used.get(name) ?? [];
          if (!list.some((y) => y.id === n.id)) list.push({ id: n.id, title: n.title });
          used.set(name, list);
        }
      }
      if ((data?.length ?? 0) < 1000) break;
    }

    const [allFiles, config] = await Promise.all([filesP, configP]);
    const files = allFiles.filter((f) => IMAGE.test(f.name));

    const parent = new Map<string, string>();
    const root = (k: string): string => { const p = parent.get(k); return p ? root(p) : k; };
    for (const f of files) {
      if (!f.metadata?.eTag) continue;
      const a = root(sameKey(f.name)), b = root(`conteudo:${f.metadata.eTag}`);
      if (a !== b) parent.set(a, b);
    }
    const groupOf = (name: string) => root(sameKey(name));
    const groups = new Map<string, number>();
    for (const f of files) groups.set(groupOf(f.name), (groups.get(groupOf(f.name)) ?? 0) + 1);

    return NextResponse.json({
      files: files.map((f) => ({
        name: f.name,
        url: db.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl,
        size: f.metadata?.size ?? 0,
        created: f.created_at ?? '',
        news: used.get(f.name) ?? [],
        config: config.includes(f.name) || config.includes(encodeURI(f.name)),
        protegida: PROTECTED.test(f.name),
        group: groupOf(f.name),
        copies: groups.get(groupOf(f.name)) ?? 1,
      })),
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Erro ao analisar a biblioteca.' }, { status: 500 });
  }
}
