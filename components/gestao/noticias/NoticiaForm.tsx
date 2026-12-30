"use client";

import { useVoltar } from "@/components/gestao/useVoltar";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUp, Calendar, ChevronUp, Crop, Eye, Key, RefreshCw, RotateCcw, Sun, Trash2 } from "lucide-react";
import { CarregandoTexto } from "@/components/Carregando";
import AdminSelect from "./AdminSelect";
import RedesCartao, { activa, REDES, type Partilha, type Rede } from "./RedesCartao";
import ImageChooser, { uploadToLibrary, type ChosenImage } from "./ImageChooser";
import NewsPreview from "./NewsPreview";
import { adoptarFoto, originalOf, replacePhoto, restorePhoto, type CropRect } from "@/lib/client-image";
import { JanelaFoto, fonteEditavel, notaAoGuardar, tipoDaFoto, type Formato } from "@/components/gestao/arquivo/EditorFoto";
import { paraHtmlEditor } from "@/lib/html-noticia";
import { gravarNoticia, type EstadoNoticia, type NoticiaGestao } from "@/lib/noticias-gestao";
import { cmsError } from "@/lib/cms";

// O editor de texto é pesado e só corre no navegador
const RichEditor = dynamic(() => import("./RichEditor"), {
  ssr: false,
  loading: () => <div className="flex min-h-[360px] items-center justify-center text-[13px] text-[#50575e]"></div>,
});

const ESTADOS: [EstadoNoticia, string][] = [
  ["publicado", "Publicar"],
  ["revisao", "Pendente para revisão"],
  ["rascunho", "Rascunho"],
  ["arquivado", "Arquivar"],
];
const ACCAO: Record<EstadoNoticia, string> = { publicado: "Publicar", revisao: "Enviar", rascunho: "Guardar", arquivado: "Arquivar", lixo: "Guardar" };

// Mudar a chave quando muda a ordem de origem, para ela valer mesmo em quem já tinha mexido nas caixas
const CARTOES = ["publicar", "imagem", "categorias", "redes"];
const ORDEM_KEY = "esj-noticia-cartoes-2";
const campo = "w-full border border-[#8c8f94] bg-white outline-none focus:border-[#1C2E5C] focus:ring-1 focus:ring-[#1C2E5C]";
const cartao = "bg-white border border-[#ccd0d4] rounded-[8px] shadow-sm";
const ligacao = "text-[13px] text-[#1C2E5C] underline underline-offset-2";

function BotaoFoto({ label, icon: Icon, onClick, className = "hover:bg-black/80" }: { label: string; icon: typeof Crop; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={`flex h-8 w-8 items-center justify-center bg-black/55 text-white ${className}`}>
      <Icon className="h-4 w-4" />
    </button>
  );
}

function Cabecalho({ titulo, aberto, alternar, subir, descer }: { titulo: string; aberto: boolean; alternar: () => void; subir?: () => void; descer?: () => void }) {
  return (
    <div className={`flex cursor-pointer items-center justify-between p-2.5 ${aberto ? "border-b border-[#ccd0d4]" : ""}`} onClick={alternar}>
      <h2 className="whitespace-nowrap text-[clamp(12px,1.5vw,14px)] font-semibold text-[#1d2327]">{titulo}</h2>
      <div className="flex items-center gap-1">
        {([["cima", subir, ArrowUp], ["baixo", descer, ArrowDown]] as const).map(([dir, mover, Icon]) => (
          <button
            key={dir}
            type="button"
            disabled={!mover}
            title={`Mover para ${dir}`}
            aria-label={`Mover ${titulo} para ${dir}`}
            onClick={(e) => {
              e.stopPropagation();
              mover?.();
            }}
            className="p-0.5 text-gray-500 hover:text-[#1d2327] disabled:cursor-default disabled:opacity-30"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
        <ChevronUp className={`h-4 w-4 text-gray-500 transition-transform ${aberto ? "" : "rotate-180"}`} />
      </div>
    </div>
  );
}

type Props = {
  noticia: NoticiaGestao | null;
  /** Categorias já usadas noutras notícias. */
  categoriasUsadas: string[];
  /** Secção do painel de onde se veio, para o botão «Voltar». */
  seccao?: string;
  /** Categorias já escolhidas num artigo novo. */
  categoriasIniciais?: string[];
  onSair: () => void;
  onAction: (mensagem: string) => void;
};

export default function NoticiaForm({ noticia, categoriasUsadas, seccao = "Notícias", categoriasIniciais = [], onSair, onAction }: Props) {
  const [titulo, setTitulo] = useState(noticia?.title ?? "");
  const [conteudo, setConteudo] = useState(() => paraHtmlEditor((noticia?.body ?? []).join("\n")));
  const [resumo, setResumo] = useState(noticia?.excerpt ?? "");
  const [estado, setEstado] = useState<EstadoNoticia>(noticia?.estado && noticia.estado !== "lixo" ? noticia.estado : "publicado");
  const [categorias, setCategorias] = useState<string[]>(noticia?.categorias ?? categoriasIniciais);
  const [destaque, setDestaque] = useState(noticia?.destaque ?? true);
  const [foto, setFoto] = useState(noticia && noticia.image !== "/studentes.jpg" ? noticia.image : "");
  const [legenda, setLegenda] = useState(noticia?.legenda ?? "");
  const [autor, setAutor] = useState(noticia?.autor ?? "");
  const [manterData, setManterData] = useState(!!noticia && (noticia.estado ?? "publicado") === "publicado");
  const [ocupado, setOcupado] = useState(false);
  const [escolher, setEscolher] = useState(false);
  const [editar, setEditar] = useState<{ recortarJa: boolean; src: string } | null>(null);
  const [preVer, setPreVer] = useState(false);
  const recorte = noticia?.recorte && noticia.recorte.url === noticia.image ? noticia.recorte : null;
  const [original, setOriginal] = useState<string | null>(recorte?.original ?? null);
  const [area, setArea] = useState<CropRect | null>(recorte?.rect ?? null);
  const [fechados, setFechados] = useState<Record<string, boolean>>({});
  const [ordem, setOrdem] = useState(CARTOES);
  const [novaCategoria, setNovaCategoria] = useState<string | null>(null);
  // Foto vinda do computador: aparece logo e segue para a biblioteca em segundo plano.
  const aEnviar = useRef<Promise<string> | null>(null);
  const tituloRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useVoltar(seccao, onSair);
  // Dentro do painel o título vai para o topo dele; aberto sozinho, fica aqui
  const [noTopo, setNoTopo] = useState(false);
  const tituloPagina = noticia ? "Editar artigo" : "Adicionar artigo";
  useLayoutEffect(() => {
    const topo = window.frameElement?.closest("#mq-producao")?.querySelector(".d-title span");
    if (!topo) return;
    const antes = topo.textContent;
    const por = () => (topo.textContent = tituloPagina);
    por();
    setNoTopo(true);
    // Ao voltar à secção o painel repõe o título dele: volta a pôr-se o do editor
    window.addEventListener("mq-mostrar", por);
    return () => {
      window.removeEventListener("mq-mostrar", por);
      topo.textContent = antes;
    };
  }, [tituloPagina]);
  // Em duas colunas, a mais curta fica fixa enquanto a outra corre; se não couber na janela, prende pelo fundo
  useEffect(() => {
    const colunas = [...(formRef.current?.children ?? [])] as HTMLElement[];
    // No painel a moldura tem a altura do conteúdo e quem corre é a página de fora, onde o «sticky»
    // de dentro não actua: faz-se a mesma conta com o deslocamento dela (margem, para não prender os popups)
    const moldura = window.frameElement;
    const area = moldura?.closest(".d-content");
    const prender = () => {
      const a = area?.getBoundingClientRect();
      // a moldura está ampliada: as medidas de fora passam à escala de dentro
      const k = a ? moldura!.getBoundingClientRect().width / window.innerWidth : 1;
      const alto = a ? (Math.min(a.bottom, window.parent.innerHeight) - a.top) / k : window.innerHeight;
      colunas.forEach((c) => {
        const topo = Math.min(18, alto - c.offsetHeight - 18);
        c.style.top = `${topo}px`;
        if (!a) return;
        const linha = c.parentElement!;
        const y = (moldura!.getBoundingClientRect().top - a.top) / k + linha.getBoundingClientRect().top;
        // em ecrãs estreitos a moldura não cresce: corre por dentro e o «sticky» chega
        const cresceu = document.documentElement.scrollHeight <= window.innerHeight + 1;
        const d = cresceu && getComputedStyle(c).position === "sticky" ? Math.max(0, Math.min(topo - y, linha.offsetHeight - c.offsetHeight)) : 0;
        c.style.marginTop = d ? `${d}px` : "";
      });
    };
    area?.addEventListener("scroll", prender);
    const obs = new ResizeObserver(prender);
    colunas.forEach((c) => obs.observe(c));
    window.addEventListener("resize", prender);
    return () => {
      obs.disconnect();
      area?.removeEventListener("scroll", prender);
      window.removeEventListener("resize", prender);
    };
  }, []);
  const [partilha, setPartilha] = useState<Partilha | null>(null);
  const [trocadas, setTrocadas] = useState<Rede[]>([]);
  // Notícia que já esteve no ar: as redes vêm desmarcadas
  const jaPublicada = !!noticia && (noticia.estado ?? "publicado") === "publicado";
  const redesMarcadas = (partilha?.networks ?? []).filter((n) => activa(n) && !n.shared && jaPublicada === trocadas.includes(n.network)).map((n) => n.network);

  const lerPartilha = () =>
    fetch(`/api/noticias/partilhar?slug=${encodeURIComponent(noticia?.slug ?? "")}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setPartilha(d))
      .catch(() => {});

  useEffect(() => {
    void lerPartilha();
    // Ao voltar do separador das ligações, lê outra vez
    const voltar = () => document.visibilityState === "visible" && void lerPartilha();
    document.addEventListener("visibilitychange", voltar);
    return () => document.removeEventListener("visibilitychange", voltar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activarRede = async (n: Rede) => {
    await fetch("/api/redes-sociais", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [n]: true }) });
    await lerPartilha();
  };

  /** A notícia já está no site: se a partilha falhar, a publicação não se desfaz */
  const partilhar = async (slug: string) => {
    try {
      const res = await fetch("/api/noticias/partilhar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, networks: redesMarcadas }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      return (d.results as { network: Rede; message: string }[]).map((r) => `${REDES[r.network].nome}: ${r.message}`).join(" · ");
    } catch (err) {
      return `Não foi possível partilhar nas redes (${(err as Error).message})`;
    }
  };

  useEffect(() => {
    try {
      const guardada: unknown = JSON.parse(localStorage.getItem(ORDEM_KEY) || "[]");
      if (!Array.isArray(guardada)) return;
      const validos = CARTOES.filter((c) => guardada.includes(c)).sort((a, b) => guardada.indexOf(a) - guardada.indexOf(b));
      setOrdem([...validos, ...CARTOES.filter((c) => !validos.includes(c))]);
    } catch {
      /* sem armazenamento: fica a ordem normal */
    }
  }, []);

  useLayoutEffect(() => {
    const el = tituloRef.current;
    if (!el) return;
    // Uma só linha: a letra encolhe até o título caber (mínimo 8px; só aí passa para outra linha)
    const ajustar = () => {
      el.style.fontSize = "";
      el.style.whiteSpace = "nowrap";
      const estilo = getComputedStyle(el);
      const margem = parseFloat(estilo.paddingLeft) + parseFloat(estilo.paddingRight);
      let letra = parseFloat(estilo.fontSize);
      while (el.scrollWidth > el.clientWidth && letra > 8) {
        letra = Math.max(8, Math.min(letra - 0.5, letra * (el.clientWidth - margem) / (el.scrollWidth - margem)));
        el.style.fontSize = `${letra}px`;
      }
      if (el.scrollWidth > el.clientWidth) el.style.whiteSpace = "";
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + 2}px`;
    };
    ajustar();
    // Quando a largura muda o título pode passar a duas linhas
    let largura = el.clientWidth;
    const observador = new ResizeObserver(() => {
      if (el.clientWidth === largura) return;
      largura = el.clientWidth;
      ajustar();
    });
    observador.observe(el);
    return () => observador.disconnect();
  }, [titulo]);

  const mover = (chave: string, passo: -1 | 1) => {
    const outro = ordem[ordem.indexOf(chave) + passo];
    if (!outro) return undefined;
    return () => {
      const nova = ordem.map((c) => (c === chave ? outro : c === outro ? chave : c));
      setOrdem(nova);
      try {
        localStorage.setItem(ORDEM_KEY, JSON.stringify(nova));
      } catch {
        /* sem armazenamento */
      }
    };
  };
  const cabecalho = (chave: string, nome: string) => (
    <Cabecalho titulo={nome} aberto={!fechados[chave]} alternar={() => setFechados((f) => ({ ...f, [chave]: !f[chave] }))} subir={mover(chave, -1)} descer={mover(chave, 1)} />
  );

  const todasCategorias = Array.from(new Set([...categoriasUsadas, ...categorias]));
  const marcarCategoria = (c: string) => setCategorias((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));
  const juntarCategoria = () => {
    const nome = (novaCategoria ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    if (!nome) return;
    const final = todasCategorias.find((c) => c.toLowerCase() === nome.toLowerCase()) ?? nome.charAt(0).toUpperCase() + nome.slice(1);
    setCategorias((l) => (l.includes(final) ? l : [...l, final]));
    setNovaCategoria(null);
  };

  const escolhida = (img: ChosenImage) => {
    setFoto(img.url);
    aEnviar.current = null;
    if (!img.uploading) return;
    const envio = img.uploading;
    aEnviar.current = envio;
    envio
      .then((final) => {
        setOriginal((o) => (o === img.url ? final : o));
        if (aEnviar.current !== envio) return;
        aEnviar.current = null;
        setFoto((atual) => (atual === img.url ? final : atual));
      })
      .catch(() => onAction("Não foi possível enviar a foto para a biblioteca. Escolha-a de novo"));
  };
  const esquecerRecorte = () => {
    setOriginal(null);
    setArea(null);
  };
  const abrirEditor = (recortarJa: boolean) => {
    setEditar({ recortarJa, src: foto });
    void originalOf(foto).then((o) => { if (o !== foto) setOriginal((atual) => atual || o); });
  };
  const guardarFoto = async (blob: Blob, _formato: Formato, rect: CropRect) => {
    // Uma foto ainda a seguir do computador: espera-se por ela, para não ficarem duas
    const atual = foto.startsWith("blob:") && aEnviar.current ? await aEnviar.current : foto;
    const ficheiro = new File([blob], `destaque.${blob.type.split("/")[1].replace("jpeg", "jpg")}`, { type: blob.type });
    // Grava por cima da própria foto; só as do site antigo (ou sem permissão) viram uma foto nova
    const url = (await replacePhoto(atual, ficheiro)) ?? (await replacePhoto(await adoptarFoto(atual), ficheiro)) ?? (await uploadToLibrary(ficheiro, titulo));
    const antes = await originalOf(url);
    aEnviar.current = null;
    setFoto(url);
    setOriginal((o) => (antes !== url ? antes : o || atual));
    setArea(rect);
    setEditar(null);
    return url;
  };
  const repor = async () => {
    if (!original) return;
    try {
      escolhida({ url: await restorePhoto(foto, original) });
      esquecerRecorte();
    } catch (err) {
      onAction((err as Error).message);
    }
  };

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) return onAction("Indique o título da notícia");
    if (estado !== "rascunho" && !resumo.trim()) return onAction("Escreva o resumo da notícia");
    setOcupado(true);
    try {
      let imagem = foto;
      if (aEnviar.current) imagem = await aEnviar.current;
      else if (imagem.startsWith("blob:")) throw new Error("A foto ainda não foi enviada. Escolha-a de novo");
      const slug = await gravarNoticia({
        slug: noticia?.slug,
        title: titulo.trim(),
        excerpt: resumo.trim(),
        html: conteudo,
        image: imagem,
        estado,
        categorias,
        destaque,
        legenda: imagem ? legenda.trim() : "",
        recorte: original && area ? { url: imagem, original, rect: area } : null,
        data: manterData ? noticia?.published_at : undefined,
        autor: categorias.includes("Opinião") ? autor : undefined,
      });
      const redes = estado === "publicado" && redesMarcadas.length ? ` · ${await partilhar(slug)}` : "";
      onAction((estado === "publicado" ? "A notícia foi publicada em /noticias" : "A notícia foi guardada") + redes);
      onSair();
    } catch (err) {
      onAction(err instanceof Error ? err.message : cmsError(err));
    } finally {
      setOcupado(false);
    }
  };

  const data = manterData && noticia ? noticia.published_at : new Date().toISOString();
  const botao = "h-9 rounded-[4px] px-4 text-[13px] font-medium disabled:opacity-50";
  const cartoes: Record<string, ReactNode> = {
    publicar: (
      <div key="publicar" className={cartao}>
        {cabecalho("publicar", "Publicar")}
        <div className={`space-y-2.5 p-3 text-[13px] text-[#50575e] ${fechados.publicar ? "hidden" : ""}`}>
          <div className="flex items-center gap-2">
            <Key className="h-4 w-4 shrink-0 text-gray-400" />
            <span>
              Estado: <strong>{ESTADOS.find(([v]) => v === estado)?.[1]}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-gray-400" />
            <span>
              Visibilidade: <strong>{estado === "publicado" ? "Público" : "Privado"}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span>
              Data: <strong>{new Date(data).toLocaleDateString("pt-PT")}</strong>
            </span>
          </div>
          {noticia && (
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={manterData} onChange={(e) => setManterData(e.target.checked)} />
              Manter a data de publicação
            </label>
          )}
          <AdminSelect aria-label="Estado" compact value={estado} onChange={(e) => setEstado(e.target.value as EstadoNoticia)} className="selector-estado h-8 w-full border border-[#8c8f94] bg-white !gap-1 px-1.5 text-[12px]">
            {ESTADOS.map(([v, nome]) => (
              <option key={v} value={v}>
                {nome}
              </option>
            ))}
          </AdminSelect>
          <button type="button" onClick={() => setPreVer(true)} className={`block ${ligacao}`}>
            Pré-visualizar notícia
          </button>
        </div>
        <div className="flex gap-2 border-t border-[#ccd0d4] bg-[#f6f7f7] p-3">
          <button type="submit" disabled={ocupado} className={`${botao} botao-publicar flex-1 bg-[#1C2E5C] text-white hover:bg-[#0F1C3F]`}>
            {ocupado ? "A guardar…" : noticia && estado === (noticia.estado ?? "publicado") ? "Actualizar" : ACCAO[estado]}
          </button>
          <button type="button" disabled={ocupado} onClick={onSair} className={`${botao} botao-publicar flex-1 border border-[#ccd0d4] bg-white text-[#50575e]`}>
            Cancelar
          </button>
        </div>
      </div>
    ),
    redes: partilha && (
      <div key="redes" className={cartao}>
        {cabecalho("redes", "Redes sociais")}
        <div className={`space-y-2 p-3 text-[13px] text-[#50575e] ${fechados.redes ? "hidden" : ""}`}>
          <RedesCartao
            partilha={partilha}
            marcadas={redesMarcadas}
            jaPublicada={jaPublicada}
            alternar={(n) => setTrocadas((l) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]))}
            activar={(n) => void activarRede(n)}
          />
        </div>
      </div>
    ),
    categorias: (
      <div key="categorias" className={cartao}>
        {cabecalho("categorias", "Categorias")}
        <div className={`text-[13px] ${fechados.categorias ? "hidden" : ""}`}>
          <label className="flex cursor-pointer items-center gap-2 border-b border-[#ccd0d4] bg-[#fcf9e8] p-3">
            <input type="checkbox" checked={!destaque} onChange={(e) => setDestaque(!e.target.checked)} />
            <span className="font-semibold text-[#2c3338]">Não destacar notícia</span>
          </label>
          <div className="max-h-[200px] space-y-1.5 overflow-y-auto p-3">
            {todasCategorias.map((c) => (
              <label key={c} className="flex cursor-pointer items-start gap-2 text-[#2c3338]">
                <input type="checkbox" className="mt-0.5" checked={categorias.includes(c)} onChange={() => marcarCategoria(c)} />
                {c}
              </label>
            ))}
          </div>
          <div className="border-t border-[#f0f0f1] px-3 py-2.5">
            <button type="button" onClick={() => setNovaCategoria((v) => (v === null ? "" : null))} className={ligacao}>
              Adicionar categoria
            </button>
            {novaCategoria !== null && (
              <div className="mt-2 flex items-center gap-1.5">
                <input
                  autoFocus
                  aria-label="Nova categoria"
                  placeholder="Nova categoria"
                  maxLength={40}
                  value={novaCategoria}
                  onChange={(e) => setNovaCategoria(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    juntarCategoria();
                  }}
                  className="h-9 min-w-0 flex-1 rounded border border-[#8c8f94] px-2 text-[13px]"
                />
                <button type="button" onClick={juntarCategoria} className="h-9 shrink-0 rounded border border-[#ccd0d4] px-4 text-[13px] text-[#1C2E5C]">
                  Guardar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    imagem: (
      <div key="imagem" className={cartao}>
        {cabecalho("imagem", "Imagem de destaque")}
        <div className={`p-3 ${fechados.imagem ? "hidden" : ""}`}>
          {foto ? (
            <div className="space-y-3">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={foto} className="block h-auto w-full border border-[#ccd0d4]" alt="" />
                <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
                  <BotaoFoto label="Substituir" icon={RefreshCw} onClick={() => setEscolher(true)} />
                  <BotaoFoto label="Recortar" icon={Crop} onClick={() => abrirEditor(true)} />
                  <BotaoFoto label="Clarear" icon={Sun} onClick={() => abrirEditor(false)} />
                  {original && <BotaoFoto label="Repor" icon={RotateCcw} onClick={repor} />}
                  <BotaoFoto
                    label="Eliminar"
                    icon={Trash2}
                    className="hover:bg-[#d63638]"
                    onClick={() => {
                      aEnviar.current = null;
                      esquecerRecorte();
                      setFoto("");
                    }}
                  />
                </div>
              </div>
              <label className="block text-[12px] font-semibold text-[#50575e]">
                Legenda da foto
                <textarea rows={2} maxLength={300} value={legenda} onChange={(e) => setLegenda(e.target.value)} placeholder="Escreva a legenda da foto…" className="mt-1 w-full rounded border border-[#ccd0d4] p-2 text-[13px] font-normal text-[#2c3338]" />
              </label>
              {foto.startsWith("blob:") && <CarregandoTexto texto="A enviar para a biblioteca…" />}
            </div>
          ) : (
            <button type="button" onClick={() => setEscolher(true)} className={`text-left ${ligacao}`}>
              Definir imagem de destaque
            </button>
          )}
        </div>
      </div>
    ),
  };

  return (
    <div className="ec-admin ec-editor editor-noticia text-[#2c3338]">
      {!noTopo && <h1 className="mb-4 text-[clamp(18px,1.2vw+13px,24px)] font-normal text-[#1d2327]">{tituloPagina}</h1>}
      <form ref={formRef} onSubmit={guardar} className="flex flex-col gap-[18px] min-[640px]:flex-row">
        <div className="min-w-0 flex-1 space-y-[18px] min-[640px]:sticky min-[640px]:self-start">
          <textarea
            ref={tituloRef}
            rows={1}
            placeholder="Adicionar título"
            aria-label="Título"
            maxLength={200}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value.replace(/\s*\n+\s*/g, " "))}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            className={`${campo} block !min-h-[clamp(34px,32px+0.6vw,40px)] resize-y rounded-[6px] px-3 py-[calc((clamp(34px,32px+0.6vw,40px)-2px-1.375em)/2)] text-[clamp(13px,0.4vw+11px,15px)] leading-snug`}
          />
          <div className={`${cartao} overflow-hidden`}>
            <RichEditor value={conteudo} newsTitle={titulo} onChange={setConteudo} />
          </div>
          <div className={`${cartao} overflow-hidden`}>
            <h2 className="border-b border-[#ccd0d4] p-3 text-[14px] font-semibold text-[#1d2327]">Excerto (Resumo)</h2>
            <div className="p-4">
              <textarea rows={3} aria-label="Resumo" value={resumo} onChange={(e) => setResumo(e.target.value)} className={`${campo} p-2 text-[14px]`} />
              <p className="mt-1 text-right text-[12px] text-[#646970]">Sem limite de texto: nos cartões mostram-se 2 linhas</p>
            </div>
          </div>
          {categorias.includes("Opinião") && (
            <div className={`${cartao} overflow-hidden`}>
              <h2 className="border-b border-[#ccd0d4] p-3 text-[14px] font-semibold text-[#1d2327]">Autor</h2>
              <div className="p-4">
                <input type="text" aria-label="Autor" maxLength={120} value={autor} onChange={(e) => setAutor(e.target.value)} placeholder="Nome de quem escreveu" className={`${campo} h-9 px-2 text-[14px]`} />
              </div>
            </div>
          )}
        </div>

        <div className="flex w-full flex-col gap-[18px] min-[640px]:sticky min-[640px]:w-[clamp(210px,26vw,262px)] min-[640px]:shrink-0 min-[640px]:self-start">{ordem.map((c) => cartoes[c])}</div>
      </form>

      {preVer && (
        <NewsPreview title={titulo} category={categorias[0] ?? ""} date={data} summary={resumo} content={conteudo} image={foto} caption={legenda} onClose={() => setPreVer(false)} />
      )}
      {editar && foto && (
        <JanelaFoto
          src={fonteEditavel(editar.src)}
          tipo={tipoDaFoto(editar.src)}
          nota={notaAoGuardar(editar.src)}
          recortarJa={editar.recortarJa}
          clarearJa={!editar.recortarJa}
          aoGuardar={guardarFoto}
          aoCancelar={() => setEditar(null)}
          aoRepor={original ? () => { setEditar(null); void repor(); } : undefined}
        />
      )}
      {escolher && (
        <ImageChooser
          title="Imagem de destaque"
          onClose={() => setEscolher(false)}
          onChoose={(img) => {
            esquecerRecorte();
            escolhida(img);
          }}
        />
      )}
    </div>
  );
}
