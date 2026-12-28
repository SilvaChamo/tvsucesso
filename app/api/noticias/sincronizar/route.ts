import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { eSuperAdmin } from "@/lib/gestao-auth";
import { sanitizarCorpo } from "@/lib/corpo-noticia";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const FONTE = "https://tvsucesso.co.mz/wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia,wp:term";

const NOMES: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", hellip: "…" };
const texto = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x?)?(\w+);/g, (tudo, num, v) =>
      num ? String.fromCodePoint(parseInt(v, num === "#x" ? 16 : 10)) : NOMES[v] ?? tudo)
    .replace(/\s+/g, " ")
    .trim();

/**
 * Traz para o painel as notícias do site actual (WordPress, leitura pública).
 * Só acrescenta, e cada uma entra uma única vez: os ids já trazidos ficam em «definicoes»,
 * para uma apagada de vez ou com o endereço mudado não voltar.
 */
export async function POST() {
  const supabase = createServerSupabase();
  const { data: sessao } = await supabase.auth.getUser();
  if (!eSuperAdmin(sessao.user)) return NextResponse.json({ error: "Inicie a sessão" }, { status: 401 });

  const res = await fetch(FONTE, { cache: "no-store", signal: AbortSignal.timeout(10000) }).catch(() => null);
  if (!res?.ok) return NextResponse.json({ error: "O site da TV Sucesso não respondeu" }, { status: 502 });

  // «definicoes» só abre com a chave de serviço; a sessão de administrador já foi confirmada
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "A base de dados não está configurada" }, { status: 500 });
  const marca = await admin.from("definicoes").select("valor").eq("chave", "wp_trazidas").maybeSingle();
  if (marca.error) return NextResponse.json({ error: marca.error.message }, { status: 500 });
  const trazidas = new Set<number>((marca.data?.valor as number[]) ?? []);
  const novas = ((await res.json()) as any[]).filter((p) => !trazidas.has(p.id));
  if (!novas.length) return NextResponse.json({ novas: 0 });

  const linhas = novas.map((p) => {
    const publicada = new Date(`${p.date_gmt}Z`);
    const corpo = sanitizarCorpo(p.content.rendered);
    const titulo = texto(p.title.rendered);
    return {
      slug: p.slug,
      title: titulo,
      excerpt: texto(p.excerpt.rendered).replace(/\s*\[…\]$/, "").slice(0, 300),
      body: [corpo || titulo],
      image: p._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "/logo.jpg",
      published_at: publicada.toISOString(),
      date_label: publicada.toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Maputo" }),
      categorias: (p._embedded?.["wp:term"] ?? []).flat()
        .filter((t: any) => t.taxonomy === "category" && t.slug !== "uncategorized")
        .map((t: any) => texto(t.name)),
    };
  });

  const { error } = await supabase.from("noticias").upsert(linhas, { onConflict: "slug", ignoreDuplicates: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const gravada = await admin.from("definicoes").upsert(
    { chave: "wp_trazidas", valor: [...Array.from(trazidas), ...novas.map((p) => p.id)], updated_at: new Date().toISOString() },
    { onConflict: "chave" });
  if (gravada.error) return NextResponse.json({ error: gravada.error.message }, { status: 500 });
  return NextResponse.json({ novas: linhas.length });
}
