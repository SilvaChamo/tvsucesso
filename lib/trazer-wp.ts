/**
 * As notícias do site antigo (WordPress, leitura pública) vêm para a nossa base, com as imagens no nosso balde.
 * Entra cada uma uma única vez (ids em «definicoes», para uma apagada não voltar); se a corrigirem lá, actualiza-se aqui.
 */
import sharp from "sharp";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { sanitizarCorpo } from "@/lib/corpo-noticia";

const ORIGEM = "https://tvsucesso.co.mz/";
const FONTE = ORIGEM + "wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia,wp:term";
const NOMES: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", hellip: "…" };
const texto = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x?)?(\w+);/g, (tudo, num, v) => (num ? String.fromCodePoint(parseInt(v, num === "#x" ? 16 : 10)) : NOMES[v] ?? tudo))
    .replace(/\s+/g, " ")
    .trim();

type Admin = NonNullable<ReturnType<typeof getSupabaseAdmin>>;

/** Copia uma imagem do site antigo para o nosso balde, leve; se falhar fica o endereço de origem */
async function copiar(admin: Admin, url: string): Promise<string> {
  if (!url.startsWith(ORIGEM + "wp-content/")) return url;
  try {
    const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20000) });
    if (!r.ok) return url;
    const leve = await sharp(Buffer.from(await r.arrayBuffer())).rotate().resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer();
    const nome = "noticias/wp/" + decodeURIComponent(url.split("/").pop()!).replace(/\.\w+$/, "").replace(/[^A-Za-z0-9_-]+/g, "-") + ".webp";
    const store = admin.storage.from("tvsucesso-media");
    const { error } = await store.upload(nome, leve, { contentType: "image/webp", upsert: true, cacheControl: "31536000" });
    return error ? url : store.getPublicUrl(nome).data.publicUrl;
  } catch {
    return url;
  }
}

export async function trazerDoSiteAntigo(): Promise<number> {
  const admin = getSupabaseAdmin();
  if (!admin) throw new Error("A base de dados não está configurada");
  const res = await fetch(FONTE, { cache: "no-store", signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error("O site da TV Sucesso não respondeu");
  const posts = (await res.json()) as any[];
  const ler = async (chave: string) => {
    const r = await admin.from("definicoes").select("valor").eq("chave", chave).maybeSingle();
    if (r.error) throw new Error(r.error.message);
    return r.data?.valor;
  };
  const trazidas = new Set<number>(((await ler("wp_trazidas")) as number[]) ?? []);
  const alteradas = ((await ler("wp_alteradas")) as Record<string, string>) ?? {};

  let novas = 0;
  for (const p of posts) {
    const nova = !trazidas.has(p.id);
    const mudou = !!alteradas[p.id] && alteradas[p.id] !== p.modified_gmt;
    const imagem = p._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "/logo.jpg";
    if (nova || mudou) {
      const titulo = texto(p.title.rendered);
      const publicada = new Date(`${p.date_gmt}Z`);
      const linha = {
        slug: p.slug,
        title: titulo,
        excerpt: texto(p.excerpt.rendered).replace(/\s*\[…\]$/, "").slice(0, 300),
        body: [sanitizarCorpo(p.content.rendered) || titulo],
        image: await copiar(admin, imagem),
        published_at: publicada.toISOString(),
        date_label: publicada.toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Maputo" }),
        categorias: (p._embedded?.["wp:term"] ?? []).flat().filter((t: any) => t.taxonomy === "category" && t.slug !== "uncategorized").map((t: any) => texto(t.name)),
      };
      const { error } = await admin.from("noticias").upsert(linha, { onConflict: "slug", ignoreDuplicates: nova });
      if (error) throw new Error(error.message);
      if (nova) novas++;
      trazidas.add(p.id);
    } else {
      // trazida antes desta cópia de imagens: a imagem passa agora para o nosso balde
      const { data } = await admin.from("noticias").select("image").eq("slug", p.slug).maybeSingle();
      if (data?.image?.startsWith(ORIGEM)) {
        const nossa = await copiar(admin, data.image);
        if (nossa !== data.image) await admin.from("noticias").update({ image: nossa }).eq("slug", p.slug);
      }
    }
    alteradas[p.id] = p.modified_gmt;
  }
  for (const [chave, valor] of [["wp_trazidas", Array.from(trazidas)], ["wp_alteradas", alteradas]] as const) {
    const { error } = await admin.from("definicoes").upsert({ chave, valor, updated_at: new Date().toISOString() }, { onConflict: "chave" });
    if (error) throw new Error(error.message);
  }
  return novas;
}

let ultima = 0;
/** Chamada quando alguém lê as notícias: no máximo de 5 em 5 minutos, por trás, sem fazer esperar */
export function actualizarNoticias() {
  if (Date.now() - ultima < 300_000) return;
  ultima = Date.now();
  void trazerDoSiteAntigo().catch((e) => console.error("Notícias do site antigo:", e.message));
}
