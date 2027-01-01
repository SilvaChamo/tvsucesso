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
    // painel montado: aparece e o spinner do arranque sai
    document.documentElement.classList.remove("monta-painel");
    document.getElementById("gira-arranque")?.remove();
    const painel = () => location.hash.startsWith("#producao") || localStorage.getItem("mqSessao");
    const mostrar = () => {
      document.getElementById("mq-espera")?.remove();
    };
    const carregar = () => import("./estiloPainel");
    // a página pública mostra-se logo
    if (location.hash.startsWith("#producao")) carregar().finally(mostrar);
    else {
      mostrar();
      if (painel()) carregar();
      addEventListener("hashchange", () => painel() && carregar());
    }
  }, []);
  return <span ref={marca} className="marca-arranque" hidden />;
}
