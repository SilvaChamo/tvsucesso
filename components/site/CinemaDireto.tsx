"use client";
import { useEffect, useRef, useState } from "react";
import programas from "@/lib/programas.json";
import { abrirLeitor } from "./leitor";

const chave = (t = "") => " " + t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/magia de amor/g, "magia do amor").trim() + " ";
const ler = (url: string) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject())).catch(() => null);

/** Está no ar agora, pela grelha de hoje (hora de Maputo) */
async function noAr(nome: string) {
  const [dia, agora] = new Date().toLocaleString("sv-SE", { timeZone: "Africa/Maputo" }).split(" ");
  const hora = agora.slice(0, 5);
  const grelha = await ler("/api/grelha-do-dia?date=" + dia);
  return !!grelha?.channels?.[0]?.programs?.some((p: any) => chave(p.title) == chave(nome) && p.start <= hora && hora < (p.end > p.start ? p.end : "24:00"));
}

/** A última edição: a de data mais recente no título; sem datas, o primeiro vídeo do canal */
async function ultimoVideo(nome: string) {
  const oficial = programas.find((p) => chave(p.nome) == chave(nome))?.nome;
  // três fontes: uma leitura falhada não deixa o programa sem vídeo
  const q = encodeURIComponent(oficial ?? nome);
  const [canal, procura, arquivo] = await Promise.all([ler("/api/videos-youtube?site=1"), ler("/api/videos-youtube?programa=" + q), ler("/api/videos-youtube?reportagens=pagina&search=" + q)]);
  const data = (t: string) => {
    const m = t.match(/(\d{2})\s*[|/.-]\s*(\d{2})\s*[|/.-]\s*(\d{4})/);
    return m ? m[3] + m[2] + m[1] : "";
  };
  const achados: { id: string; titulo: string }[] = [...(canal?.recentes ?? []), ...(procura?.videos ?? []), ...(arquivo?.items ?? []).filter((v: any) => v.duration && !v.is_live).map((v: any) => ({ id: v.id, titulo: v.title }))].filter((v) => chave(v.titulo).includes(chave(nome)));
  return achados.sort((a, b) => data(b.titulo).localeCompare(data(a.titulo)))[0];
}

/** Todos os botões que assistem ao directo abrem-no em cinema; fecha-se na página de onde se abriu */
export default function CinemaDireto() {
  const [aTocar, setATocar] = useState(false);
  const cinema = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const abrir = () => {
      // um só som de cada vez
      document.querySelectorAll<HTMLMediaElement>("video,audio").forEach((m) => m.pause());
      setATocar(true);
      if (!cinema.current?.open) cinema.current?.showModal();
    };
    // apanha o clique antes dos scripts da página
    const clique = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLElement>('a[href*="assistir-ao-vivo"]');
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      // a janela do programa fecha-se: ao sair do vídeo ou do directo volta-se à página
      a.closest(".tvsg-modal")?.querySelector<HTMLElement>(".tvsg-modal-close")?.click();
      a.closest("dialog")?.close();
      const nome = a.dataset.programa;
      if (!nome) return abrir();
      // o ecrã de cinema é só para o programa que está no ar; os outros mostram a última edição
      noAr(nome).then(async (aoVivo) => {
        if (aoVivo) return abrir();
        const v = await ultimoVideo(nome);
        if (!v) return location.assign("/programacao/" + encodeURIComponent(nome));
        abrirLeitor([{ id: v.id, title: v.titulo, url: "https://www.youtube.com/watch?v=" + v.id, thumbnail: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, programa: nome }], 0);
      });
    };
    window.addEventListener("mq-directo", abrir);
    window.addEventListener("click", clique, true);
    return () => {
      window.removeEventListener("click", clique, true);
      window.removeEventListener("mq-directo", abrir);
    };
  }, []);

  return (
    <dialog className="mq-cinema" ref={cinema} aria-label="Tv Sucesso em direto" onClose={() => setATocar(false)}>
      <button type="button" aria-label="Fechar" onClick={() => cinema.current?.close()}>×</button>
      {aTocar && <iframe src="https://player.kick.com/TvSucesso?autoplay=true" title="Tv Sucesso em direto" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
    </dialog>
  );
}
