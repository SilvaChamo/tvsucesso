import { NextRequest, NextResponse } from "next/server";
import { listNoticias } from "@/lib/noticias";
import { itemDoSite, simples } from "@/lib/noticias-site";
import { actualizarNoticias } from "@/lib/trazer-wp";

export const dynamic = "force-dynamic";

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
  const items = todas.slice((page - 1) * porPagina, page * porPagina).map((n) => itemDoSite(n, category));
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
