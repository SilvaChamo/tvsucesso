"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

const campo = "h-9 w-full rounded-[7px] border border-[#ccd0d4] px-3 text-sm outline-none focus:border-[#1C2E5C]";

export default function Acesso({ criar }: { criar?: boolean }) {
  const [ver, setVer] = useState(false);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const dados = { email: String(f.get("email")).trim(), password: String(f.get("senha")) };
    setOcupado(true);
    setErro("");
    if (criar) {
      const r = await fetch("/api/acesso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });
      if (!r.ok) {
        setErro((await r.json().catch(() => ({}))).error || "Não foi possível criar o acesso");
        setOcupado(false);
        return;
      }
    }
    const { error } = await createBrowserSupabase().auth.signInWithPassword(dados);
    if (error) {
      setErro("Email ou senha errados");
      setOcupado(false);
      return;
    }
    const next = new URLSearchParams(location.search).get("next");
    // Aberto dentro do painel, fica na moldura; directamente, abre o painel
    location.href = window.top !== window ? (next?.startsWith("/gestao/") ? next : "/gestao/noticias") : "/maquete-mocambique-em-concerto.html#producao/noticias";
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f0f1f3] p-4">
      <form onSubmit={enviar} className="w-full max-w-[360px] space-y-3 rounded-[12px] border border-[#d8dbe2] bg-white p-5">
        <h1 className="text-lg font-bold text-[#1C2E5C]">{criar ? "Criar o acesso ao painel" : "Entrar no painel"}</h1>
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className={campo} />
        <div className="relative">
          <input name="senha" type={ver ? "text" : "password"} required minLength={8} placeholder="Senha" aria-label="Senha" className={`${campo} pr-10`} />
          <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Esconder a senha" : "Mostrar a senha"} className="absolute right-3 top-2.5 text-gray-500">
            {ver ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {erro && <p role="alert" className="text-[13px] text-red-700">{erro}</p>}
        <button type="submit" disabled={ocupado} className="h-9 w-full rounded-[7px] bg-[#1C2E5C] text-[13px] font-bold text-white disabled:opacity-60">
          {criar ? "Criar acesso" : "Entrar"}
        </button>
        {!criar && (
          <a href="/primeiro-acesso" className="block text-[13px] text-[#1C2E5C] underline">
            Criar o primeiro acesso
          </a>
        )}
      </form>
    </main>
  );
}
