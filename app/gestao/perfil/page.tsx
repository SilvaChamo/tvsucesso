"use client";

import { useVoltar } from "@/components/gestao/useVoltar";
import Perfil from "@/components/gestao/utilizadores/Perfil";

export default function PaginaPerfil() {
  useVoltar("Dashboard", () => window.parent.document.querySelector<HTMLElement>("#mq-producao .mq-side [data-sec]")?.click());
  return (
    <main className="ec-admin lista-noticias cantos contas min-h-screen bg-[#f0f1f3] p-3 md:p-[18px]">
      <Perfil />
    </main>
  );
}
