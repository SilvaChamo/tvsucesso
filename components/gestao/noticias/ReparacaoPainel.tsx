"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Redo2, RefreshCw, Save, Search, Trash2, TriangleAlert, Undo2 } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import Spinner from "@/components/Spinner";
import { bucket } from "@/lib/jornal";
import { aviso, popup } from "@/lib/popup";

type Noticia = { slug: string; title: string; image: string | null; categorias: string[] | null };
type Feita = { noticia: Noticia; nova: string };

const botao = "inline-flex h-9 items-center justify-center gap-1.5 border border-[#ccd0d4] bg-white px-4 text-[13px] hover:bg-[#f6f7f7] disabled:opacity-40";
const principal = "inline-flex h-9 items-center justify-center gap-1.5 bg-[var(--cor-principal)] px-4 text-[13px] text-white disabled:opacity-50";
const titulo = "text-[clamp(18px,16.3px+.54vw,24px)] font-bold text-[#1d2327]";

const endereco = (nome: string) => (/^(https?:\/\/|\/)/.test(nome) ? nome : createBrowserSupabase().storage.from(bucket()).getPublicUrl(nome).data.publicUrl);
const curto = (nome: string) => nome.split("/").pop() ?? nome;
/** A foto abre? */
const abre = (url: string) =>
  new Promise<boolean>((ok) => {
    const img = new Image();
    img.onload = () => ok(true);
    img.onerror = () => ok(false);
    img.src = url;
  });

export default function ReparacaoPainel({ onMudou }: { onMudou: () => void }) {
  const [noticias, setNoticias] = useState<Noticia[] | null>(null);
  const [fotos, setFotos] = useState<string[]>([]);
  const [indice, setIndice] = useState(0);
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const [historico, setHistorico] = useState<Feita[]>([]);
  const [revisao, setRevisao] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<string | null>(null);
  const [procura, setProcura] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [refazer, setRefazer] = useState<Feita[]>([]);
  const [marcadas, setMarcadas] = useState<string[]>([]);

  const ler = useCallback(async () => {
    setNoticias(null);
    setIndice(0);
    setRevisao(null);
    const [{ data, error }, lista] = await Promise.all([
      createBrowserSupabase().from("noticias").select("slug, title, image, categorias").order("published_at", { ascending: false }),
      fetch("/api/admin/media/list").then((r) => r.json()).catch(() => ({})),
    ]);
    if (error) void aviso(error.message);
    setFotos(((lista.files ?? []) as { name: string }[]).map((f) => f.name).filter((n) => !/^https?:/.test(n) && /\.(jpe?g|png|webp|gif|avif)$/i.test(n)));
    // Em falta: sem foto, foto de substituição, ainda no WordPress (perde-se se ele sair), ou um endereço que já não abre
    const todas = (data ?? []) as Noticia[];
    const partidas = await Promise.all(todas.map(async (n) => !n.image || /CDATA|wp-content|^\/(logo|studentes)\.jpg$/.test(n.image) || !(await abre(endereco(n.image)))));
    setNoticias(todas.filter((_, i) => partidas[i]));
  }, []);
  useEffect(() => void ler(), [ler]);

  const actual = revisao !== null ? historico[revisao]?.noticia : noticias?.[Math.min(indice, noticias.length - 1)];
  const imagemActual = revisao !== null ? historico[revisao]?.nova : actual?.image;
  const termos = filtro ? [filtro.toLowerCase()] : (actual?.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3) ?? []);
  const sugestoes = fotos.filter((f) => termos.some((t) => curto(f).toLowerCase().includes(t))).slice(0, 15);
  const biblioteca = fotos.filter((f) => curto(f).toLowerCase().includes(procura.toLowerCase())).slice(0, 60);

  const salvar = async () => {
    if (!actual || !escolhida) return;
    setOcupado(true);
    const nova = endereco(escolhida);
    const { data, error } = await createBrowserSupabase().from("noticias").update({ image: nova, recorte: null }).eq("slug", actual.slug).select("slug");
    setOcupado(false);
    if (error || !data?.length) return void aviso(error?.message ?? "Não foi possível gravar. Inicie a sessão de novo");
    if (revisao !== null) setHistorico((h) => h.map((x, i) => (i === revisao ? { ...x, nova } : x)));
    else {
      setHistorico((h) => [...h, { noticia: actual, nova }]);
      setNoticias((l) => l!.filter((n) => n.slug !== actual.slug));
    }
    setEscolhida(null);
    setFiltro(null);
    onMudou();
  };

  const gravar = async (slug: string, image: string | null) => {
    const { data, error } = await createBrowserSupabase().from("noticias").update({ image, recorte: null }).eq("slug", slug).select("slug");
    if (error || !data?.length) void aviso(error?.message ?? "Não foi possível gravar. Inicie a sessão de novo");
    return Boolean(data?.length);
  };

  const desfazer = async () => {
    const ultima = historico[historico.length - 1];
    if (!ultima || !(await gravar(ultima.noticia.slug, ultima.noticia.image))) return;
    setHistorico((h) => h.slice(0, -1));
    setRefazer((r) => [...r, ultima]);
    setNoticias((l) => [ultima.noticia, ...(l ?? [])]);
    setRevisao(null);
    onMudou();
  };

  const voltarAFazer = async () => {
    const accao = refazer[refazer.length - 1];
    if (!accao || !(await gravar(accao.noticia.slug, accao.nova))) return;
    setRefazer((r) => r.slice(0, -1));
    setHistorico((h) => [...h, accao]);
    setNoticias((l) => l!.filter((n) => n.slug !== accao.noticia.slug));
    onMudou();
  };

  // Ctrl/Cmd+Z desfaz; com Shift refaz
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z" || e.target instanceof HTMLInputElement) return;
      e.preventDefault();
      void (e.shiftKey ? voltarAFazer() : desfazer());
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  /** Vão para o lixo da Galeria; as que estão em uso numa notícia são recusadas */
  const eliminar = async (nomes: string[]) => {
    if ((await popup(nomes.length === 1 ? `Mandar «${curto(nomes[0])}» para o lixo?` : `Mandar ${nomes.length} fotos para o lixo?`, undefined, "Eliminar")) === null) return;
    const r = await fetch("/api/admin/media/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "trash", names: nomes }) });
    if (!r.ok) return void aviso((await r.json()).error);
    setFotos((l) => l.filter((f) => !nomes.includes(f)));
    setMarcadas([]);
    setEscolhida(null);
  };

  const miniatura = (f: string) => (
    <div key={f} className="relative">
    <button type="button" onClick={() => setEscolhida(f)} aria-pressed={escolhida === f} title={curto(f)} className={`cartao relative block aspect-square w-full overflow-hidden border bg-white ${escolhida === f ? "border-green-600 ring-4 ring-green-500" : "border-[#ccd0d4]"}`}>
      <img src={endereco(f)} alt="" loading="lazy" className="h-full w-full object-cover" />
      {escolhida === f && <Check className="absolute bottom-2 right-2 h-6 w-6 rounded-full bg-green-600 p-1 text-white" />}
    </button>
      <input type="checkbox" aria-label={`Marcar ${curto(f)}`} checked={marcadas.includes(f)} onChange={(e) => setMarcadas((m) => (e.target.checked ? [...m, f] : m.filter((x) => x !== f)))} className="absolute left-2 top-2 h-4 w-4" />
      <button type="button" aria-label={`Eliminar ${curto(f)}`} title="Eliminar" onClick={() => void eliminar([f])} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center bg-white/90 text-red-600">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
  const grelha = "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4";

  return (
    <div className="cantos">
      <div className="mb-[18px] flex flex-wrap items-center justify-end gap-3">
        <span className="text-[13px] font-semibold">{noticias ? `${noticias.length} ${noticias.length === 1 ? "notícia" : "notícias"} a reparar` : "A analisar notícias e biblioteca…"}</span>
        {marcadas.length > 0 && <button type="button" onClick={() => void eliminar(marcadas)} className={`${botao} text-red-600`}><Trash2 className="h-4 w-4" /> Eliminar ({marcadas.length})</button>}
        <button type="button" aria-label="Desfazer" title="Desfazer" disabled={!historico.length} onClick={() => void desfazer()} className={botao}><Undo2 className="h-4 w-4" /></button>
        <button type="button" aria-label="Refazer" title="Refazer" disabled={!refazer.length} onClick={() => void voltarAFazer()} className={botao}><Redo2 className="h-4 w-4" /></button>
        <button type="button" onClick={() => void ler()} disabled={!noticias} className={botao}><RefreshCw className="h-4 w-4" /> Actualizar</button>
      </div>

      {!noticias && <Spinner />}
      {noticias && !actual && <p className="cartao border border-[#ccd0d4] bg-white p-10 text-center text-[13px]">Todas as notícias têm fotos válidas</p>}

      {actual && (
        <div className="grid gap-4 lg:grid-cols-[5fr_7fr]">
          <div className="cartao self-start border border-[#ccd0d4] bg-white p-5">
            <p className="mb-2 text-[12px] text-[#50575e]">{revisao !== null ? "Revisão de uma já alterada" : `Item ${Math.min(indice, noticias!.length - 1) + 1} de ${noticias!.length}`}{actual.categorias?.[0] ? ` · ${actual.categorias[0]}` : ""}</p>
            <h2 className={`${titulo} mb-3`}>{actual.title}</h2>
            {revisao !== null ? (
              <img src={imagemActual!} alt="" className="cartao mb-3 aspect-video w-full object-cover" />
            ) : (
              <div className="cartao mb-3 flex aspect-video flex-col items-center justify-center gap-2 border-2 border-dashed border-amber-300 bg-amber-50 p-4 text-amber-700">
                <TriangleAlert className="h-8 w-8" />
                <p className="text-[13px] font-semibold">Foto em falta ou link partido</p>
                <p className="max-w-full break-all text-center font-mono text-[12px]">{actual.image}</p>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-label="Alterada anterior" className={botao} disabled={!historico.length || revisao === 0} onClick={() => setRevisao((r) => (r === null ? historico.length - 1 : r - 1))}><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" aria-label="Alterada seguinte" className={botao} disabled={revisao === null} onClick={() => setRevisao((r) => (r === historico.length - 1 ? null : r! + 1))}><ChevronRight className="h-4 w-4" /></button>
              <button type="button" className={principal} onClick={() => setFiltro(curto(actual.image ?? "").split(/[-._]/)[0] || null)}><Search className="h-4 w-4" /> Procurar por link</button>
              <button type="button" className={botao} disabled={revisao !== null} onClick={() => { setFiltro(null); setEscolhida(null); setIndice((i) => (i + 1) % noticias!.length); }}>Saltar esta</button>
              {escolhida && <button type="button" className={principal} disabled={ocupado} onClick={() => void salvar()}><Save className="h-4 w-4" /> Guardar</button>}
            </div>
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className={titulo}>{filtro ? `Resultados para «${filtro}»` : "Sugestões pelo título"}</h3>
              {filtro && <button type="button" className={botao} onClick={() => setFiltro(null)}>Limpar filtro</button>}
            </div>
            {sugestoes.length ? <div className={grelha}>{sugestoes.map(miniatura)}</div> : <p className="text-[13px] text-[#50575e]">Nenhuma sugestão para este título</p>}
            <div className="mb-3 mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#ccd0d4] pt-4">
              <h3 className={titulo}>Outras fotos da biblioteca</h3>
              <input type="search" aria-label="Pesquisa manual" placeholder="Pesquisa manual…" value={procura} onChange={(e) => setProcura(e.target.value)} className="h-9 w-full border border-[#ccd0d4] bg-white px-3 text-[13px] sm:w-64" />
            </div>
            <div className={grelha}>{biblioteca.map(miniatura)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
