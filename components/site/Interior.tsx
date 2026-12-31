"use client";
import { useEffect } from "react";

// Comportamentos das páginas copiadas: o que no original era feito pelos scripts do WordPress
export default function Interior() {
  useEffect(() => {
    // o Elementor esconde os fundos até marcar o bloco como carregado
    document.querySelectorAll(".e-con").forEach((e) => e.classList.add("e-lazyloaded"));
    document.querySelectorAll<HTMLAnchorElement>("a.elementor-item").forEach((a) => {
      const href = a.getAttribute("href");
      // a página de um programa pertence à Programação
      const aqui = href === location.pathname || (href === "/programacao" && location.pathname.startsWith("/programacao/"));
      a.classList.toggle("elementor-item-active", aqui);
      if (aqui) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    // leitor da rádio: o mesmo fornecedor (caster.fm) que o original usa
    let radio: HTMLScriptElement | undefined;
    if (document.querySelector(".cstrEmbed")) {
      radio = document.createElement("script");
      radio.src = "https://cdn.cloud.caster.fm/widgets/embed.js";
      document.body.append(radio);
    }

    // o menu sobe com a página e, já fora de vista, desce e fica fixo (o mesmo do Entretenimento)
    const topo = document.querySelector<HTMLElement>("header.elementor-location-header");
    const fixar = () => {
      if (!topo) return;
      const r = topo.getBoundingClientRect(),
        fixo = topo.classList.contains("mq-fixo");
      if (!fixo && r.bottom < 0) {
        topo.style.minHeight = r.height + "px";
        topo.classList.add("mq-fixo");
      } else if (fixo && r.top >= 0) {
        topo.classList.remove("mq-fixo");
        topo.style.minHeight = "";
      }
    };
    addEventListener("scroll", fixar, { passive: true });
    fixar();

    // os atalhos do rodapé apontam para secções do Entretenimento
    document.querySelectorAll<HTMLAnchorElement>('footer a[href^="#"]').forEach((a) => {
      if (a.getAttribute("href")!.length > 1) a.setAttribute("href", "/entretenimento" + a.getAttribute("href"));
    });

    const clique = (e: Event) => {
      const alvo = e.target as Element;
      const botao = alvo.closest(".elementor-menu-toggle");
      if (botao) {
        const aberto = botao.classList.toggle("elementor-active");
        botao.setAttribute("aria-expanded", String(aberto));
        return;
      }
    };
    document.addEventListener("click", clique);
    return () => {
      document.removeEventListener("click", clique);
      removeEventListener("scroll", fixar);
      radio?.remove();
    };
  }, []);
  return null;
}
