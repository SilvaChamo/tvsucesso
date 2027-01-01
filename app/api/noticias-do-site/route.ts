import { NextRequest, NextResponse } from "next/server";
import { listNoticias } from "@/lib/noticias";
import { actualizarNoticias } from "@/lib/trazer-wp";

export const dynamic = "force-dynamic";

const simples = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, "-");

/** As notícias publicadas, da nossa base, na forma que as listas do site esperam */
export async function GET(req: NextRequest) {
  actualizarNoticias();
  const q = req.nextUrl.searchParams;
  const category = q.get("category") ?? "", search = simples((q.get("search") ?? "").slice(0, 100));
  const page = Math.max(1, parseInt(q.get("page") ?? "1") || 1), porPagina = Math.min(50, Math.max(1, parseInt(q.get("per_page") ?? "10") || 10));
  const fora = new Set((q.get("exclude") ?? "").split(","));
  const todas = (await listNoticias()).filter(
    (n) => !fora.has(n.slug) && (!category || n.categorias?.some((c) => simples(c) === category)) && (!search || simples(`${n.title} ${n.excerpt}`).includes(search)),
  );
  const items = todas.slice((page - 1) * porPagina, page * porPagina).map((n) => {
    const cat = n.categorias?.find((c) => !category || simples(c) === category) ?? "Notícias";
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
      date_iso: n.publicada,
      is_breaking: false,
      author: "TV Sucesso",
    };
  });
  return NextResponse.json({
    items,
    category,
    category_name: category ? items[0]?.category ?? "" : "",
    page,
    per_page: porPagina,
    total: todas.length,
    total_pages: Math.ceil(todas.length / porPagina),
    has_more: page * porPagina < todas.length,
  });
}
