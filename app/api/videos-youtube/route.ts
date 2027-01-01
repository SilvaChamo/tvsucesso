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
type Item = { id: string; title: string; duration?: string; thumbnail?: string; thumbnail_hd?: string; url?: string; embed_url?: string; views?: string; is_live?: boolean; painel?: boolean };
const idDe = (u = "") => u.match(/(?:[?&]v=|youtu\.be\/|\/live\/|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1];
const doId = (id: string) => ({ id, url: "https://www.youtube.com/watch?v=" + id, embed_url: "https://www.youtube-nocookie.com/embed/" + id, thumbnail: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, thumbnail_hd: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` });

// a capa escolhida no painel; a do YouTube que o painel guarda sozinho não conta (a original é maior)
const capa = (e: any) => (e.img && !e.img.includes("i.ytimg.com") ? { thumbnail: e.img, thumbnail_hd: e.img } : {});

/** Fora do site o que o painel apagou, arquivou ou eliminou (todos levam «apagado») */
async function semApagados<T extends { id: string }>(lista: T[]) {
  const fora = new Set(Object.entries((await edicoes()) as Record<string, any>).flatMap(([u, e]) => (e.apagado ? [idDe(u)] : [])));
  return lista.filter((v) => !fora.has(v.id));
}

/** O painel manda no que o site mostra: o que lá se apaga ou arquiva sai, os títulos e ligações mudados valem e os acrescentados entram no topo */
async function comPainel(dados: any, q: URLSearchParams) {
  if (!Array.isArray(dados?.items)) return dados;
  const ed: Record<string, any> = await edicoes();
  const porId = new Map(Object.entries(ed).flatMap(([u, e]) => (idDe(u) ? [[idDe(u)!, e] as const] : [])));
  let items: Item[] = (dados.items as Item[]).flatMap((v) => {
    const e = porId.get(v.id);
    if (!e) return [v];
    if (e.apagado) return [];
    const outro = idDe(e.url);
    return [{ ...v, ...(outro && outro !== v.id ? { ...doId(outro), views: undefined } : {}), ...(e.titulo ? { title: e.titulo } : {}), ...capa(e) }];
  });
  if (q.get("reportagens") !== "latest" && Number(q.get("page") || 1) === 1 && q.get("source") !== "streams") {
    const procura = simples(q.get("search") ?? "").trim();
    const novos = Object.entries(ed)
      .filter(([u, e]) => e.criado && !e.apagado && idDe(e.url || u) && simples(`${e.titulo} ${e.prog ?? ""}`).includes(procura))
      .sort(([, x], [, y]) => y.criado.localeCompare(x.criado))
      .map(([u, e]): Item => ({ ...doId(idDe(e.url || u)!), title: e.titulo ?? "", is_live: false, painel: true, ...capa(e) }));
    const ja = new Set(novos.map((v) => v.id));
    items = [...novos, ...items.filter((v) => !ja.has(v.id))];
  }
  return { ...dados, items };
}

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
    if (!serve) return NextResponse.json(await comPainel(await ler(), q));
    // numa cópia com mais de 10 min o que estava no ar já pode ter acabado
    const d = serve.dados as { items?: { is_live: boolean }[] };
    return NextResponse.json(await comPainel(Date.now() - serve.ate > 600000 && d.items ? { ...d, items: d.items.map((v) => ({ ...v, is_live: false })) } : d, q));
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

// O canal inteiro, para o painel mandar em todos os vídeos. A fonte só dá as páginas por ordem: percorre-se uma vez,
// guarda-se em «definicoes» e depois só se juntam os novos. shortcut: um registo de cerca de 1 MB; passar a tabela própria se o canal crescer muito
const CANAL_TODO = "videos-canal";
let canal: { lista: Video[]; ate: number; completo?: boolean } | null = null;
let aPercorrer = false;
async function percorrer() {
  if (aPercorrer) return;
  aPercorrer = true;
  const db = getSupabaseAdmin();
  const todos = new Map((canal?.lista ?? []).map((v) => [v.id, v]));
  const novos: Video[] = [];
  let fim = false;
  const guardar = async (completo: boolean) => {
    const lista = [...new Map([...novos, ...todos.values()].map((v) => [v.id, v])).values()];
    // por completar (a fonte ainda a carregar páginas antigas) volta a tentar daí a 10 minutos, não a cada pedido
    canal = { lista, ate: Date.now() + (completo ? 3600_000 : 600_000), completo };
    await db?.from("definicoes").upsert({ chave: CANAL_TODO, valor: canal, updated_at: new Date().toISOString() });
  };
  const antes = !!canal?.completo;
  try {
    for (let page = 1, vazias = 0; page <= 400; ) {
      const j = await fetch(OFICIAL + "?" + new URLSearchParams({ channel_id: CANAL, source: "all", page: String(page), per_page: "48" }), { cache: "no-store", signal: AbortSignal.timeout(30000) })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      const items: Item[] = j?.items ?? [];
      if (!items.length) {
        if (j && !j.has_more) { fim = true; break; }
        if (++vazias > 3) break;
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }
      vazias = 0;
      const desta = items.filter((v) => v.duration).map((v): Video => ({ id: v.id, titulo: v.title, vistas: soNumero(v.views) }));
      // com o canal já completo, pára na primeira página sem nada de novo
      const conhecidos = desta.every((v) => todos.has(v.id));
      novos.push(...desta);
      if (!j.has_more || (antes && conhecidos)) { fim = true; break; }
      if (page % 20 === 0) await guardar(antes);
      page++;
    }
    await guardar(antes || fim);
  } finally {
    aPercorrer = false;
  }
}
async function canalTodo() {
  canal ??= (await getSupabaseAdmin()?.from("definicoes").select("valor").eq("chave", CANAL_TODO).maybeSingle())?.data?.valor ?? null;
  if (!canal || Date.now() > canal.ate) percorrer().catch(() => {});
  return canal?.lista ?? [];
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
  if (nomes.length) return NextResponse.json({ videos: await semApagados((await Promise.all(nomes.map(doPrograma))).flat()) });
  // «site»: a página pública mostra a mesma lista do painel, com o que lá se mudou, apagou ou acrescentou
  const site = new URL(req.url).searchParams.has("site");
  if (!site && !(await pedirSuperAdmin())) return NextResponse.json({ error: "Inicie a sessão" }, { status: 401 });
  const juntar = async (dados: { recentes: Video[]; arquivo: Video[] }) => {
    if (site) return NextResponse.json({ recentes: await semApagados(dados.recentes), arquivo: await semApagados(dados.arquivo), edicoes: await edicoes() });
    const ja = new Set([...dados.recentes, ...dados.arquivo].map((v) => v.id));
    // e os de cada programa que o site público mostra (Entretenimento, Infantil, rubricas do Concerto…)
    const [rep, progs, todo] = await Promise.all([reportagensDoSite(), Promise.all([...COM_VIDEO, ...RUBRICAS].map(doPrograma)), canalTodo()]);
    const mais = [...rep, ...progs.flat(), ...todo].filter((v) => !ja.has(v.id) && !!ja.add(v.id));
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
