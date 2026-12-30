"use client";

import { useState } from "react";
import NoticiasPainel from "@/components/gestao/noticias/NoticiasPainel";
import Entrada from "@/components/gestao/Entrada";
import RedesSociais from "@/components/gestao/noticias/RedesSociais";

/** As páginas copiadas da ESJ, abertas dentro da área branca do painel */
/** Abre a Newsletter do painel no separador Agendamento (fora do painel, a própria página) */
function abrirNewsletter() {
  const item = window.parent.document.querySelector<HTMLElement>(".mq-side [data-sec=newsletter]");
  if (!item || window.parent === window) {
    window.location.href = "/gestao/newsletter?aba=agenda";
    return;
  }
  window.sessionStorage.setItem("nlAba", "agenda");
  // Fora do clique em curso: chamado de dentro dele, o menu do painel não recebe o evento
  window.setTimeout(() => item.click(), 0);
}

export default function Embutido({ pagina }: { pagina: "noticias" | "opiniao" | "redes" }) {
  const [aviso, setAviso] = useState("");
  const avisar = (m: string) => {
    setAviso(m);
    setTimeout(() => setAviso(""), 6000);
  };
  return (
    <main className="min-h-screen bg-[#f0f1f3] p-3 md:p-[18px]">
      {aviso && (
        <p role="status" className="fixed inset-x-3 top-3 z-[11000] rounded-md bg-[#1C2E5C] px-4 py-2 text-[13px] text-white shadow-lg">
          {aviso}
        </p>
      )}
      <Entrada>
        {pagina === "redes" ? (
          <RedesSociais />
        ) : (
          <NoticiasPainel opiniao={pagina === "opiniao"} onAction={avisar} onIrNewsletter={abrirNewsletter} />
        )}
      </Entrada>
    </main>
  );
}
