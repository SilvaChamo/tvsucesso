import { getSupabase, getSupabaseCached } from "@/lib/supabase";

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
};

function fromRow(row: NoticiaRow): Noticia {
  return {
    slug: row.slug,
    date: row.date_label,
    title: row.title,
    excerpt: row.excerpt,
    image: row.image,
    body: row.body ?? [],
    views: row.views ?? 0,
    categorias: row.categorias ?? [],
    legenda: row.legenda ?? "",
    destaque: row.destaque ?? true,
  };
}

function visivel(row: NoticiaRow) {
  return !row.estado || row.estado === "publicado";
}

export async function listNoticias(): Promise<Noticia[]> {
  const supabase = getSupabaseCached(60);
  if (!supabase) return noticias;
  const comEstado = await supabase
    .from("noticias")
    .select("slug, date_label, title, excerpt, image, body, estado, destaque, categorias")
    .order("published_at", { ascending: false });
  // A base de dados manda: uma notícia retirada no painel não volta pela lista fixa
  if (!comEstado.error && comEstado.data) {
    return comEstado.data.filter(visivel).map(fromRow);
  }
  const { data, error } = await supabase
    .from("noticias")
    .select("slug, date_label, title, excerpt, image, body")
    .order("published_at", { ascending: false });
  if (error || !data?.length) return noticias;
  return data.map(fromRow);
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
  const supabase = getSupabaseCached(60);
  if (!supabase) {
    return noticias.filter((n) => n.slug !== excluirSlug).slice(0, limite);
  }
  const comEstado = await supabase
    .from("noticias")
    .select("slug, date_label, title, excerpt, image, body, estado, views")
    .order("views", { ascending: false })
    .limit(limite + 1);
  const data = !comEstado.error && comEstado.data?.length
    ? comEstado.data.filter(visivel)
    : (
        await supabase
          .from("noticias")
          .select("slug, date_label, title, excerpt, image, body, views")
          .order("views", { ascending: false })
          .limit(limite + 1)
      ).data;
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
  const supabase = getSupabaseCached(60);
  if (!supabase) return getNoticia(slug);
  const comEstado = await supabase
    .from("noticias")
    .select("slug, date_label, title, excerpt, image, body, estado, categorias, legenda")
    .eq("slug", slug)
    .maybeSingle();
  if (!comEstado.error) {
    return comEstado.data && visivel(comEstado.data) ? fromRow(comEstado.data) : undefined;
  }
  const { data, error } = await supabase
    .from("noticias")
    .select("slug, date_label, title, excerpt, image, body")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return getNoticia(slug);
  return fromRow(data);
}
