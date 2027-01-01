"use client";
// Na página inicial, os cartões de Entretenimento abrem o mesmo popup do resto do site, com os outros vídeos em fila
import { useEffect } from "react";
import { abrirLeitor } from "./leitor";

const CARTAO = ".elementor-1648 .tvsg-fb-gallery .tvsg-fb-card";
const endereco = (c: HTMLElement): string => JSON.parse(c.dataset.tvsgFbVideo || "{}").url || "";

export default function PopupEntretenimento() {
  useEffect(() => {
    const abrir = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " ") return;
      const c = (e.target as Element).closest<HTMLElement>(CARTAO);
      if (!c) return;
      // trava o popup antigo, preso a cada cartão
      e.preventDefault();
      e.stopPropagation();
      const cartoes = [...c.closest(".tvsg-fb-gallery")!.querySelectorAll<HTMLElement>(".tvsg-fb-card")]
        // na fila só os da mesma categoria (programa) do vídeo que se abriu
        .filter((o) => o.dataset.program === c.dataset.program);
      const videos = cartoes.map((o) => ({
        id: /[?&]v=([\w-]{11})/.exec(endereco(o))?.[1] || endereco(o),
        url: endereco(o),
        title: o.querySelector("h3")?.textContent?.trim() || "Vídeo",
        // o do YouTube é montado pelo popup a partir do id
        embed_url: endereco(o).includes("facebook.com") ? "https://www.facebook.com/plugins/video.php?autoplay=true&show_text=false&href=" + encodeURIComponent(endereco(o)) : undefined,
        thumbnail: o.querySelector("img")?.src || "",
        programa: o.querySelector(".tvsg-fb-subtitle")?.textContent?.trim(),
      }));
      abrirLeitor(videos, Math.max(0, videos.findIndex((v) => v.url === endereco(c))));
    };
    // as Reportagens da página inicial: o mesmo popup, para a fila levar o programa todo
    const reportagem = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " ") return;
      const c = (e.target as Element).closest<HTMLElement>(".elementor-1648 .tvsg-yt-card");
      if (!c || (e.target as Element).closest("a")) return;
      e.preventDefault();
      e.stopPropagation();
      const cartoes = [...c.closest(".tvsg-yt-gallery")!.querySelectorAll<HTMLElement>(".tvsg-yt-card:not(.is-carousel-clone)")];
      const videos = cartoes.map((o) => ({ ...JSON.parse(o.dataset.tvsgYtVideo || "{}"), embed_url: undefined }));
      const id = c.dataset.videoId;
      abrirLeitor(videos, Math.max(0, videos.findIndex((v) => v.id === id)));
    };
    window.addEventListener("click", reportagem, true);
    window.addEventListener("keydown", reportagem, true);
    window.addEventListener("click", abrir, true);
    window.addEventListener("keydown", abrir, true);
    return () => {
      window.removeEventListener("click", reportagem, true);
      window.removeEventListener("keydown", reportagem, true);
      window.removeEventListener("click", abrir, true);
      window.removeEventListener("keydown", abrir, true);
    };
  }, []);
  return null;
}
