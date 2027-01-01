import { NextResponse } from "next/server";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import base from "@/lib/programas.json";
import { COM_VIDEO } from "@/lib/com-video";

export const dynamic = "force-dynamic";

const edicoes = async () => {
  const db = getSupabaseAdmin();
  return (db && (await db.from("definicoes").select("valor").eq("chave", "videos-edicoes").maybeSingle()).data?.valor) || {};
};

const RUBRICAS = ["Magia do Amor", "Terapia de Amor", "Porta da Esperança"];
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

// Reportagens: a mesma fonte da página oficial, para mostrar exactamente o mesmo
// shortcut: depende do WordPress de tvsucesso.co.mz; quando esse site for desligado, passar para a API do YouTube com chave
const OFICIAL = "https://tvsucesso.co.mz/wp-json/tv-schedule/v1/youtube-videos";
async function reportagens(q: URLSearchParams) {
  const source = ["videos", "streams"].find((s) => s === q.get("source")) ?? "all";
  const p = new URLSearchParams({ channel_id: CANAL, source, per_page: String(Math.min(50, Math.max(13, Number(q.get("per_page")) || 13))) });
  const latest = q.get("reportagens") === "latest";
  if (latest) p.set("known_id", (q.get("known_id") ?? "").slice(0, 20));
  else {
    p.set("search", (q.get("search") ?? "").slice(0, 100));
    p.set("page", String(Math.max(1, Number(q.get("page")) || 1)));
  }
  // a resposta guardada sai logo; passado um minuto renova-se por trás
  const url = OFICIAL + (latest ? "/latest?" : "?") + p;
  const ler = () =>
    fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20000) }).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      const dados = await r.json();
      if (!q.get("search") && Number(q.get("page") || 1) == 1) await marcarNoAr(dados.items || []);
      if (respostas.size > 200) respostas.clear(); // cada pesquisa é uma chave
      respostas.set(url, { ate: Date.now() + (latest ? 20000 : 60000), dados });
      return dados;
    });
  const g = respostas.get(url);
  const serve = g && Date.now() - g.ate < 7 * 86400_000 ? g : undefined; // a cópia sai logo até 7 dias e renova-se por trás
  if (serve && serve.ate < Date.now()) ler().catch(() => {});
  try {
    if (!serve) return NextResponse.json(await ler());
    // numa cópia com mais de 10 min o que estava no ar já pode ter acabado
    const d = serve.dados as { items?: { is_live: boolean }[] };
    return NextResponse.json(Date.now() - serve.ate > 600000 && d.items ? { ...d, items: d.items.map((v) => ({ ...v, is_live: false })) } : d);
  } catch {
    return NextResponse.json({ error: "Sem resposta" }, { status: 502 });
  }
}
const respostas = new Map<string, { ate: number; dados: unknown }>();

// o painel leva os mesmos vídeos de Notícias e Debate que a página pública «Reportagens»
let doSite: { ate: number; lista: Video[] } | null = null;
let aLerSite: Promise<Video[]> | null = null;
// a cópia guardada sai logo e renova-se por trás; só a primeira leitura se espera
async function reportagensDoSite() {
  if (doSite && Date.now() < doSite.ate) return doSite.lista;
  aLerSite ??= lerReportagens().finally(() => (aLerSite = null));
  return doSite ? doSite.lista : aLerSite;
}
async function lerReportagens() {
  const nomes = base.filter((p) => p.genero === "Notícias" || p.genero === "Debate").map((p) => p.nome);
  let falhou = false;
  const listas = await Promise.all(
    nomes.map((nome) =>
      fetch(OFICIAL + "?" + new URLSearchParams({ channel_id: CANAL, source: "all", search: nome, page: "1", per_page: "50" }), { cache: "no-store", signal: AbortSignal.timeout(20000) })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j) =>
          (j.items as { id: string; title: string; views?: string; duration: string }[])
            .filter((v) => v.duration && simples(v.title).includes(simples(nome)))
            .map((v): Video => ({ id: v.id, titulo: v.title, vistas: soNumero(v.views) })),
        )
        .catch(() => ((falhou = true), [] as Video[])),
    ),
  );
  const lista = listas.flat();
  doSite = { ate: Date.now() + (falhou ? 60000 : 3600000), lista }; // uma leitura falhada volta a tentar daí a um minuto
  return lista;
}

// sem duração pode estar no ar ou só agendado: só o YouTube sabe
// shortcut: lê a página do vídeo; passar à API do YouTube se a página mudar ou bloquear o servidor
async function marcarNoAr(items: { id: string; duration: string; is_live: boolean }[]) {
  await Promise.all(
    items.slice(0, 4).filter((v) => !v.duration).map(async (v) => {
      v.is_live = await fetch("https://www.youtube.com/watch?v=" + encodeURIComponent(v.id), {
        cache: "no-store",
        headers: { cookie: "SOCS=CAI" },
        signal: AbortSignal.timeout(2500),
      })
        // ao servidor o YouTube nem sempre manda «isLiveNow»: vale também «isLive», se não for só um agendamento
        .then(async (r) => {
          const t = await r.text();
          return t.includes('"isLiveNow":true') || (t.includes('"isLive":true') && !t.includes('"isUpcoming":true'));
        })
        .catch(() => v.is_live);
    }),
  );
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  if (q.has("reportagens")) return reportagens(q);
  const nomes = new URL(req.url).searchParams.getAll("programa").filter((n) => base.some((p) => p.nome === n)).slice(0, 30);
  if (nomes.length) return NextResponse.json({ videos: (await Promise.all(nomes.map(doPrograma))).flat() });
  // «site»: a página pública mostra a mesma lista do painel, com o que lá se mudou, apagou ou acrescentou
  const site = new URL(req.url).searchParams.has("site");
  if (!site && !(await pedirSuperAdmin())) return NextResponse.json({ error: "Inicie a sessão" }, { status: 401 });
  const juntar = async (dados: { recentes: Video[]; arquivo: Video[] }) => {
    if (site) return NextResponse.json({ ...dados, edicoes: await edicoes() });
    const ja = new Set([...dados.recentes, ...dados.arquivo].map((v) => v.id));
    // e os de cada programa que o site público mostra (Entretenimento, Infantil, rubricas do Concerto…)
    const [rep, progs] = await Promise.all([reportagensDoSite(), Promise.all([...COM_VIDEO, ...RUBRICAS].map(doPrograma))]);
    const mais = [...rep, ...progs.flat()].filter((v) => !ja.has(v.id) && !!ja.add(v.id));
    return NextResponse.json({ ...dados, arquivo: [...dados.arquivo, ...mais] });
  };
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
