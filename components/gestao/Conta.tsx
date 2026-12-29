"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useVoltar } from "@/components/gestao/useVoltar";

const campo = "mt-1 block h-9 w-full rounded-md border border-[#ccd0d4] bg-white px-3 text-[13px] text-[#1d2327] disabled:bg-gray-100";

/** Formulário da conta: «Dados da conta» e «Mudar senha», cada um na sua secção do menu */
export default function Conta({ so }: { so: "dados" | "senha" }) {
  useVoltar("Dashboard", () => window.parent.document.querySelector<HTMLElement>("#mq-producao .mq-side [data-sec]")?.click());
  const [email, setEmail] = useState("");
  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [ver, setVer] = useState(false);
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    fetch("/api/perfil")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setEmail(d.email);
        setNome(d.nome);
      })
      .catch(() => setAviso("Não foi possível ler a conta"));
  }, []);

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    const r = await fetch("/api/perfil", { method: "POST", body: JSON.stringify(so === "senha" ? { senha } : { nome }) }).catch(() => null);
    setOcupado(false);
    if (r?.ok) setSenha("");
    setAviso(r?.ok ? "Guardado" : ((await r?.json().catch(() => null))?.error ?? "Não foi possível guardar"));
  };

  return (
    <main className="ec-admin lista-noticias cantos min-h-screen bg-[#f0f1f3] p-3 md:p-[18px]">
      <form onSubmit={guardar} className="cartao max-w-[420px] space-y-3 rounded-lg border border-[#ccd0d4] bg-white p-[18px] text-[13px] text-[#50575e]">
        {so === "dados" ? (
          <>
            <label className="block">
              Email
              <input value={email} disabled className={campo} />
            </label>
            <label className="block">
              Nome
              <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="O seu nome" className={campo} />
            </label>
          </>
        ) : (
          <label className="block">
            Senha nova
            <span className="relative block">
              <input type={ver ? "text" : "password"} value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="8 caracteres ou mais" required minLength={8} autoComplete="new-password" className={`${campo} pr-10`} />
              <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Esconder a senha" : "Mostrar a senha"} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {ver ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
          </label>
        )}
        <div className="flex items-center gap-3">
          <button type="submit" disabled={ocupado} className="h-9 rounded-md bg-[#1C2E5C] px-4 text-[13px] font-medium text-white disabled:opacity-50">
            Guardar
          </button>
          {aviso && <span role="status">{aviso}</span>}
        </div>
      </form>
    </main>
  );
}
