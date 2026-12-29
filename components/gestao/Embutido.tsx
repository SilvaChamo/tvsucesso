"use client";

import { useState } from "react";
import NoticiasPainel from "@/components/gestao/noticias/NoticiasPainel";
import Entrada from "@/components/gestao/Entrada";
import RedesSociais from "@/components/gestao/noticias/RedesSociais";

/** As páginas copiadas da ESJ, abertas dentro da área branca do painel */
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
          <NoticiasPainel opiniao={pagina === "opiniao"} onAction={avisar} onIrNewsletter={() => avisar("Os horários de envio criam-se na secção Newsletter, que não faz parte deste painel")} />
        )}
      </Entrada>
    </main>
  );
}
