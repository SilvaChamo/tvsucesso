"use client";

import { useEffect, useRef } from "react";
import arrancar from "./comportamento";

/** Liga o comportamento à marcação já montada, uma só vez */
export default function Arranque() {
  const marca = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = marca.current;
    if (!el || el.dataset.ok) return;
    el.dataset.ok = "1";
    arrancar();
    // os estilos do painel só descem para quem o abre (ou já tem sessão); a página espera por eles
    const painel = () => location.hash.startsWith("#producao") || localStorage.getItem("mqSessao");
    const mostrar = () => {
      document.getElementById("mq-espera")?.remove();
      document.getElementById("mq-gira")?.replaceChildren();
    };
    const carregar = () => import("./estiloPainel");
    // a página pública mostra-se logo; só quem abre o painel espera pelos estilos dele
    if (location.hash.startsWith("#producao")) carregar().finally(mostrar);
    else {
      mostrar();
      if (painel()) carregar();
      addEventListener("hashchange", () => painel() && carregar());
    }
  }, []);
  return <span ref={marca} className="marca-arranque" hidden />;
}
