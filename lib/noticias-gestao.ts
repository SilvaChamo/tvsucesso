import { createBrowserSupabase } from "@/lib/supabase/browser";
import { slugify } from "@/lib/cms";
import { sanitizarCorpo } from "@/lib/corpo-noticia";

export type EstadoNoticia = "publicado" | "revisao" | "rascunho" | "arquivado" | "lixo";

export const ESTADO_NOME: Record<EstadoNoticia, string> = {
  publicado: "Publicada",
  revisao: "Pendente",
  rascunho: "Rascunho",
  arquivado: "Arquivada",
  lixo: "No lixo",
};

export const CATEGORIAS_BASE = ["Ciência e Ambiente", "Cultura e Entretenimento", "Desporto", "Economia", "Entretenimento", "Entrevistas", "Estilo de Vida", "Internacional", "Moçambique", "Mulher e Juventude", "Opinião", "Política", "Religião", "Sociedade", "Tecnologia", "Últimas"];

export type Recorte = { url: string; original: string; rect: { x: number; y: number; width: number; height: number; light?: number } };

export type NoticiaGestao = {
  slug: string;
  title: string;
  excerpt: string;
  body: string[] | null;
  image: string;
  estado: EstadoNoticia | null;
  views: number | null;
  published_at: string;
  categorias: string[] | null;
  destaque: boolean | null;
  legenda: string | null;
  recorte: Recorte | null;
  autor?: string | null;
};

const dataPorExtenso = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" });

export async function listarNoticiasPainel(): Promise<NoticiaGestao[]> {
  const { data, error } = await createBrowserSupabase()
    .from("noticias")
    .select("slug, title, excerpt, body, image, estado, views, published_at, categorias, destaque, legenda, recorte, autor")
    .order("published_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as NoticiaGestao[];
}

/** Grava uma notícia nova (sem `slug`) ou existente; devolve o slug, que só muda se a edição rápida o pedir. */
export async function gravarNoticia(input: {
  slug?: string;
  /** Endereço novo, pedido na edição rápida. */
  novoSlug?: string;
  title: string;
  excerpt: string;
  html: string;
  image: string;
  estado: EstadoNoticia;
  categorias: string[];
  destaque: boolean;
  legenda: string;
  recorte: Recorte | null;
  /** Data de publicação a manter; vazio = a de agora. */
  data?: string;
  /** Quem escreveu, nos artigos de opinião; sem valor não se mexe no que já lá está. */
  autor?: string;
}) {
  const supabase = createBrowserSupabase();
  const publicadaEm = input.data || new Date().toISOString();
  const html = sanitizarCorpo(input.html);
  const linha = {
    title: input.title,
    excerpt: input.excerpt,
    body: [html || input.excerpt || input.title],
    image: input.image || "/studentes.jpg",
    estado: input.estado,
    categorias: input.categorias,
    destaque: input.destaque,
    legenda: input.legenda,
    recorte: input.recorte,
    published_at: publicadaEm,
    date_label: dataPorExtenso(publicadaEm),
    ...(input.autor === undefined ? {} : { autor: input.autor.trim() || null }),
  };

  if (input.slug) {
    const slug = (input.novoSlug && slugify(input.novoSlug)) || input.slug;
    const eraNova = input.estado === "publicado" && (await porPublicar([input.slug])).length > 0;
    const { data, error } = await supabase.from("noticias").update({ ...linha, slug }).eq("slug", input.slug).select("slug");
    if (error?.code === "23505") throw new Error("Já existe uma notícia com esse endereço");
    if (error) throw error;
    if (!data?.length) throw new Error("Não foi possível gravar. Inicie a sessão de novo");
    if (eraNova) await juntarAoProximoEnvio(slug);
    return slug;
  }

  const base = slugify(input.title) || "noticia";
  for (let i = 1; i < 30; i += 1) {
    const slug = i === 1 ? base : `${base}-${i}`;
    const { error } = await supabase.from("noticias").insert({ ...linha, slug });
    if (!error) {
      if (input.estado === "publicado") await juntarAoProximoEnvio(slug);
      return slug;
    }
    if (error.code !== "23505") throw error;
  }
  throw new Error("Já existem muitas notícias com este título");
}

/** Das indicadas, as que ainda não estão publicadas */
async function porPublicar(slugs: string[]) {
  const { data } = await createBrowserSupabase().from("noticias").select("slug, estado").in("slug", slugs);
  return (data ?? []).filter((n) => n.estado && n.estado !== "publicado").map((n) => n.slug as string);
}

/** Notícia nova publicada: vai no próximo envio agendado da newsletter, se houver. Nunca impede a gravação */
async function juntarAoProximoEnvio(slug: string) {
  try {
    const res = await fetch("/api/admin/newsletter/agenda", { credentials: "include", cache: "no-store" });
    const { schedules } = (await res.json()) as { schedules?: { id: string; at: string }[] };
    const proximo = schedules?.find((x) => new Date(x.at).getTime() > Date.now() + 2 * 60_000);
    if (proximo) await fetch("/api/admin/newsletter/agenda", { method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: proximo.id, add: slug }) });
  } catch (e) {
    console.error("[newsletter] não juntou a notícia à próxima agenda:", e);
  }
}

export async function mudarEstado(slugs: string[], estado: EstadoNoticia) {
  const novas = estado === "publicado" ? await porPublicar(slugs) : [];
  const { error } = await createBrowserSupabase().from("noticias").update({ estado }).in("slug", slugs);
  if (error) throw error;
  for (const slug of novas) await juntarAoProximoEnvio(slug);
}

export async function apagarNoticias(slugs: string[]) {
  const { error } = await createBrowserSupabase().from("noticias").delete().in("slug", slugs);
  if (error) throw error;
}
