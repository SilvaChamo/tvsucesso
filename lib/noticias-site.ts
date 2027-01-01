/** As notícias da nossa base na forma que as listas do site esperam (a mesma do antigo /news do WordPress) */
import { listNoticias, type Noticia } from "@/lib/noticias";

export const simples = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, "-");

export function itemDoSite(n: Noticia, categoria = "") {
  const cat = n.categorias?.find((c) => !categoria || simples(c) === categoria) ?? "Notícias";
  return {
    id: n.slug,
    title: n.title,
    excerpt: n.excerpt,
    url: "/noticia/" + n.slug,
    thumb: n.image,
    thumb_lg: n.image,
    category: cat,
    category_slug: simples(cat),
    category_url: "/noticia?categoria=" + simples(cat),
    cat_slugs: (n.categorias ?? []).map(simples),
    cat_names: n.categorias ?? [],
    date_rel: n.publicada ? new Date(n.publicada).toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Maputo" }) : n.date,
    date_iso: n.publicada ?? "",
    is_breaking: false,
    author: "TV Sucesso",
  };
}

export type ItemDoSite = ReturnType<typeof itemDoSite>;

export const ultimasDoSite = async () => (await listNoticias()).slice(0, 24).map((n) => itemDoSite(n));
