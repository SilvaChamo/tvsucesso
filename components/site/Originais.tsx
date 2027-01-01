"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Os scripts do próprio site original (copiados para public/original): categorias, pesquisa, programas,
// vídeos, relógio trabalham como lá. Só nas páginas novas
export default function Originais() {
  const caminho = usePathname();
  useEffect(() => {
    const w = window as unknown as { originaisLigados?: boolean };
    if (w.originaisLigados) return;
    w.originaisLigados = true;
    const pagina = caminho.split("/")[1] || "home";
    // cada página carrega os scripts que a página original carrega
    const lista = ["/original/js/locais.js", `/original/config-${pagina}.js`, "/original/js/tvsg-info-widgets.js"];
    if (pagina !== "radio-sucesso") lista.push("/original/js/tvsg-public.js");
    if (pagina === "home" || pagina === "noticia") lista.push("/original/js/tvsg-news-portal.js");
    lista.push("/original/js/tvsg-chat.js", "/original/js/tvsg-newsletter.js");
    // o que a página inicial já carregou cedo não se carrega outra vez (o tvsg-public corre de novo para o resto)
    const cedo = (src: string) => !src.includes("tvsg-public") && document.querySelector(`script[data-cedo][src^="${src}?"]`);
    for (const src of lista.filter((s) => !cedo(s))) {
      const s = document.createElement("script");
      s.src = `${src}?v=${process.env.NEXT_PUBLIC_VERSAO}`;
      s.async = false; // correm pela ordem da lista
      document.body.append(s);
    }
  }, [caminho]);
  return null;
}
