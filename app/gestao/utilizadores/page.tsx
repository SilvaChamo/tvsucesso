"use client";

import { useEffect, useState } from "react";
import { useVoltar } from "@/components/gestao/useVoltar";

type Utilizador = { id: string; nome: string | null; email?: string; papel: string; ultima: string | null };

export default function Utilizadores() {
  useVoltar("Dashboard", () => window.parent.document.querySelector<HTMLElement>("#mq-producao .mq-side [data-sec]")?.click());
  const [lista, setLista] = useState<Utilizador[] | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    fetch("/api/utilizadores", { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (r.ok) setLista(j.utilizadores);
        else setErro(j.error);
      })
      .catch(() => setErro("Não foi possível ler os utilizadores"));
  }, []);

  return (
    <main className="ec-admin lista-noticias min-h-screen bg-[#f0f1f3] p-3 md:p-[18px]">
      {erro && <p role="status" className="mb-3 text-[13px] text-red-700">{erro}</p>}
      <div className="overflow-x-auto rounded-lg border border-[#ccd0d4] bg-white">
        <table className="w-full border-collapse text-[13px] text-[#1d2327]">
          <thead>
            <tr className="whitespace-nowrap border-b border-[#ccd0d4] bg-[#f6f7f7] text-left text-[15px]">
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Papel</th>
              <th className="px-4 py-3">Última entrada</th>
            </tr>
          </thead>
          <tbody>
            {(lista ?? []).map((u) => (
              <tr key={u.id} className="whitespace-nowrap even:bg-[#f6f7f9]">
                <td className="px-4 py-3 font-semibold">{u.nome}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.papel}</td>
                <td className="px-4 py-3">{u.ultima ? new Date(u.ultima).toLocaleString("pt-PT", { timeZone: "Africa/Maputo" }) : "Nunca"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {lista && <p className="mt-3 text-[13px] text-[#50575e]">{lista.length} {lista.length === 1 ? "utilizador" : "utilizadores"}</p>}
    </main>
  );
}
