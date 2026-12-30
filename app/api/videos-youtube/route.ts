import { NextResponse } from "next/server";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import base from "@/lib/programas.json";

export const dynamic = "force-dynamic";

const edicoes = async () => {
  const db = getSupabaseAdmin();
  return (db && (await db.from("definicoes").select("valor").eq("chave", "videos-edicoes").maybeSingle()).data?.valor) || {};
};

const CANAL = "UCFsS7qMsi7OLtsORePv0axg"; // @TVSucessomoz
// Programas que já não cabem nos 15 últimos do canal: procuram-se pelo nome
const PROCURAR = ["batidas", "magia de amor", "porta da esperança", "terapia de amor", "moçambique em concerto"];
type Video = { id: string; titulo: string; vistas?: string }; // «vistas»: o número como o YouTube o mostra

const ler = (url: string) =>
  fetch(url, { cache: "no-store", headers: { "User-Agent": "Mozilla/5.0", "Accept-Language": "pt", Cookie: "SOCS=CAI" }, signal: AbortSignal.timeout(15000) })
    .then((r) => (r.ok ? r.text() : ""))
    .catch(() => "");

const texto = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const soNumero = (s?: string) => s?.replace(/\s*(visualizações|visualização|views?)\s*$/i, "").replace(/^de /, "") || undefined;

/** Os 15 mais recentes, pelo feed oficial do canal */
const recentes = async (): Promise<Video[]> =>
  [...(await ler("https://www.youtube.com/feeds/videos.xml?channel_id=" + CANAL)).matchAll(/<yt:videoId>([\w-]{11})<[\s\S]*?<title>([^<]*)<[\s\S]*?<media:statistics views="(\d+)"/g)].map((m) => ({
    id: m[1],
    titulo: texto(m[2]),
    vistas: Number(m[3]).toLocaleString("pt-PT"),
  }));

// shortcut: lê a página de pesquisa do canal (cerca de 30 por programa); se o YouTube a mudar ou se for preciso o histórico todo, passar para a API com chave
async function procurar(q: string): Promise<Video[]> {
  const pagina = await ler("https://www.youtube.com/@TVSucessomoz/search?query=" + encodeURIComponent(q));
  const dados = pagina.match(/ytInitialData = (\{[\s\S]*?\});<\/script>/)?.[1];
  const lista: Video[] = [];
  const andar = (o: any) => {
    if (!o || typeof o !== "object") return;
    const v = o.videoRenderer;
    const l = o.lockupViewModel;
    if (v?.videoId) lista.push({ id: v.videoId, titulo: v.title?.runs?.map((r: any) => r.text).join("") ?? "", vistas: soNumero(v.viewCountText?.simpleText) });
    else if (l?.contentType === "LOCKUP_CONTENT_TYPE_VIDEO") {
      const linhas = l.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows ?? [];
      const vistas = linhas.flatMap((x: any) => x.metadataParts ?? []).map((x: any) => x.text?.content).find((x: any) => /visualiza|views/i.test(x));
      lista.push({ id: l.contentId, titulo: l.metadata?.lockupMetadataViewModel?.title?.content ?? "", vistas: soNumero(vistas) });
    }
    else Object.values(o).forEach(andar);
  };
  try {
    andar(JSON.parse(dados ?? "null"));
  } catch {}
  return lista;
}

let guardado: { ate: number; dados: { recentes: Video[]; arquivo: Video[] } } | null = null;

/** Vídeos do canal da TV no YouTube; fica uma hora em memória */
// o site público pede os vídeos de um programa: só nomes da grelha, guardados uma hora
const guardados = new Map<string, { ate: number; lista: Video[] }>();
const simples = (t: string) => " " + t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
async function doPrograma(nome: string) {
  let g = guardados.get(nome);
  if (!g || g.ate < Date.now()) {
    const lista = (await procurar(nome)).filter((v) => simples(v.titulo).includes(simples(nome))).slice(0, 12);
    guardados.set(nome, (g = { ate: Date.now() + (lista.length ? 3600000 : 60000), lista }));
  }
  return g.lista.map((v) => ({ ...v, programa: nome }));
}

export async function GET(req: Request) {
  const nomes = new URL(req.url).searchParams.getAll("programa").filter((n) => base.some((p) => p.nome === n)).slice(0, 30);
  if (nomes.length) return NextResponse.json({ videos: (await Promise.all(nomes.map(doPrograma))).flat() });
  // «site»: a página pública mostra a mesma lista do painel, com o que lá se mudou, apagou ou acrescentou
  const site = new URL(req.url).searchParams.has("site");
  if (!site && !(await pedirSuperAdmin())) return NextResponse.json({ error: "Inicie a sessão" }, { status: 401 });
  const juntar = async (dados: object) => NextResponse.json(site ? { ...dados, edicoes: await edicoes() } : dados);
  if (!guardado || Date.now() > guardado.ate) {
    const [novos, ...achados] = await Promise.all([recentes(), ...PROCURAR.map(procurar)]);
    const vistos = new Set<string>();
    const unicos = (l: Video[]) => l.filter((v) => v.titulo && !vistos.has(v.id) && !!vistos.add(v.id));
    const dados = { recentes: unicos(novos), arquivo: unicos(achados.flat()) };
    // Uma leitura falhada não fica guardada
    if (!dados.recentes.length || !dados.arquivo.length) return juntar(dados);
    guardado = { ate: Date.now() + 3600_000, dados };
  }
  return juntar(guardado.dados);
}
