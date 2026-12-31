"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Os scripts do próprio site original (copiados para public/original): categorias, pesquisa, programas,
// vídeos, relógio e o banner trabalham como lá. Só nas páginas novas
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
    if (pagina === "home") {
      const plugin = "/original/wp-content/plugins/revslider/public/js/";
      // a configuração do banner entra antes do motor, que arranca logo que é lido
      lista.push(plugin + "libs/tptools.js", "/original/js/banner.js", plugin + "sr7.js");
    }
    lista.push("/original/js/tvsg-chat.js", "/original/js/tvsg-newsletter.js");
    for (const src of lista) {
      const s = document.createElement("script");
      s.src = `${src}?v=${process.env.NEXT_PUBLIC_VERSAO}`;
      s.async = false; // correm pela ordem da lista
      // o motor do banner só arranca com o "load" da página, que aqui já passou
      if (src.endsWith("sr7.js")) s.onload = () => window.dispatchEvent(new Event("load"));
      document.body.append(s);
    }
  }, [caminho]);
  return null;
}
