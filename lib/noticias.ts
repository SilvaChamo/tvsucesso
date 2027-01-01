import { createClient } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { ESQUEMA, supabaseUrl } from "@/lib/supabase-env";
import { inicioDoTexto } from "@/lib/assinaturas-types";

/**
 * Leitura no servidor com a chave de serviço (a base esconde as exclusivas à chave pública), guardada 60 s.
 * Por isso cada leitura tem de filtrar o estado «publicado» e cortar o texto das exclusivas.
 */
function leitura() {
  const url = supabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    db: { schema: ESQUEMA, retry: false },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60 } }) },
  });
}

export type Noticia = {
  slug: string;
  date: string;
  title: string;
  excerpt: string;
  image: string;
  body: string[];
  views?: number;
  categorias?: string[];
  legenda?: string;
  destaque?: boolean;
  exclusiva?: boolean;
  publicada?: string;
};

export const noticias: Noticia[] = [];

export const noticiasDestaque = noticias.slice(0, 4);

type NoticiaRow = {
  slug: string;
  date_label: string;
  title: string;
  excerpt: string;
  image: string;
  body: string[] | null;
  estado?: string | null;
  views?: number | null;
  categorias?: string[] | null;
  legenda?: string | null;
  destaque?: boolean | null;
  exclusiva?: boolean | null;
  published_at?: string | null;
};

function fromRow(row: NoticiaRow): Noticia {
  return {
    slug: row.slug,
    date: row.date_label,
    title: row.title,
    excerpt: row.excerpt,
    image: row.image,
    body: row.exclusiva ? [inicioDoTexto(row.body ?? [])] : row.body ?? [],
    exclusiva: row.exclusiva ?? false,
    publicada: row.published_at ?? "",
    views: row.views ?? 0,
    categorias: row.categorias ?? [],
    legenda: row.legenda ?? "",
    destaque: row.destaque ?? true,
  };
}

export async function listNoticias(): Promise<Noticia[]> {
  const supabase = leitura();
  if (!supabase) return noticias;
  const { data, error } = await supabase
    .from("noticias")
    .select("slug, date_label, title, excerpt, image, body, destaque, categorias, exclusiva, published_at")
    .eq("estado", "publicado")
    .order("published_at", { ascending: false });
  // A base de dados manda: uma notícia retirada no painel não volta pela lista fixa
  return !error && data ? data.map(fromRow) : noticias;
}

export async function listNoticiasDestaque(): Promise<Noticia[]> {
  const all = await listNoticias();
  return all.filter((n) => n.destaque !== false).slice(0, 4);
}

/**
 * Ordenadas por visualizações reais (coluna `views`), não por data — para a
 * secção "Notícias mais lidas". Sem Supabase configurado não há contagem
 * real disponível, por isso cai para a ordem por data (listNoticias).
 */
export async function listNoticiasMaisLidas(excluirSlug?: string, limite = 5): Promise<Noticia[]> {
  const supabase = leitura();
  if (!supabase) return noticias.filter((n) => n.slug !== excluirSlug).slice(0, limite);
  const { data } = await supabase
    .from("noticias")
    .select("slug, date_label, title, excerpt, image, body, views, exclusiva")
    .eq("estado", "publicado")
    .order("views", { ascending: false })
    .limit(limite + 1);
  if (!data?.length) return (await listNoticias()).filter((n) => n.slug !== excluirSlug).slice(0, limite);
  return data
    .map(fromRow)
    .filter((n) => n.slug !== excluirSlug)
    .slice(0, limite);
}

/** Regista mais uma visualização desta notícia (contador real, atómico). */
export async function registarVisualizacaoNoticia(slug: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  await supabase.rpc("incrementar_visualizacao_noticia", { noticia_slug: slug });
}

export function getNoticia(slug: string) {
  return noticias.find((item) => item.slug === slug);
}

export async function findNoticia(slug: string): Promise<Noticia | undefined> {
  const supabase = leitura();
  if (!supabase) return getNoticia(slug);
  const { data, error } = await supabase
    .from("noticias")
    .select("slug, date_label, title, excerpt, image, body, categorias, legenda, exclusiva, published_at")
    .eq("slug", slug)
    .eq("estado", "publicado")
    .maybeSingle();
  if (error) return getNoticia(slug);
  return data ? fromRow(data) : undefined;
}
