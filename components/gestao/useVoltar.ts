"use client";

import { useEffect, useRef } from "react";

/** Numa subpágina do painel, o programa do canto dá lugar a «← Voltar a …». Sem rótulo, não há botão */
export function useVoltar(rotulo: string | null, onVoltar: () => void) {
  const voltarRef = useRef(onVoltar);
  voltarRef.current = onVoltar;
  useEffect(() => {
    const moldura = window.frameElement as HTMLIFrameElement | null;
    const canto = moldura?.closest("#mq-producao")?.querySelector(".d-ar");
    if (!rotulo || !moldura || !canto) return;
    const botao = canto.ownerDocument.createElement("button");
    botao.type = "button";
    botao.className = "d-voltar";
    // A seta em ícone: o carácter «←» ficava pequeno demais
    botao.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M11 5l-7 7 7 7"/></svg>';
    botao.append(`Voltar a ${rotulo}`);
    // O painel esconde o botão enquanto a secção dele não está à vista
    botao.dataset.sec = moldura.dataset.sec;
    botao.hidden = moldura.hidden;
    // O painel abre secções pelo «data-sec» de quem é clicado: sem parar aqui, voltava a abrir esta
    botao.onclick = (e) => {
      e.stopPropagation();
      voltarRef.current();
    };
    canto.append(botao);
    const tirar = () => botao.remove();
    window.addEventListener("pagehide", tirar);
    return () => {
      window.removeEventListener("pagehide", tirar);
      // sai a deslizar antes de ir embora; sem secção, o painel já não o volta a mostrar
      botao.dataset.sec = "";
      botao.hidden = true;
      setTimeout(tirar, 350);
    };
  }, [rotulo]);
}
