"use client";

import Spinner from "@/components/Spinner";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import AdminSelect from "@/components/gestao/noticias/AdminSelect";
import type { Ficha } from "@/lib/contas";
import { EscolherFoto, Senha, pedir, rotulo, useFoto } from "./comum";

type Conta = Ficha & { papel: string };

const Campo = ({ nome, children }: { nome: ReactNode; children: ReactNode }) => (
  <label className="campo">
    <span className="rot">{nome}</span>
    {children}
  </label>
);

function Formulario({ conta, onSair }: { conta: Conta; onSair?: () => void }) {
  const [form, setForm] = useState(conta);
  const [senha, setSenha] = useState("");
  const [repetida, setRepetida] = useState("");
  const [aviso, setAviso] = useState<{ t: string; ok?: boolean } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const foto = useFoto(conta.foto);
  const campo = (c: keyof Conta) => ({ value: String(form[c] ?? ""), onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [c]: e.target.value })) });
  const nome = `${form.first_name} ${form.last_name}`.trim();
  const mostrado = (form.displayNameType === "alcunha" && form.alcunha) || nome || form.username;

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (senha !== repetida) return setAviso({ t: "As palavras-passe não coincidem" });
    const dados = new FormData();
    for (const c of ["first_name", "last_name", "alcunha", "displayNameType", "website", "bio", "telefone", "profissao", "cargo"] as const) dados.set(c, form[c]);
    if (senha) dados.set("senha", senha);
    foto.juntar(dados);
    setOcupado(true);
    const falhou = await pedir("/api/perfil", { method: "POST", body: dados });
    setOcupado(false);
    if (falhou) return setAviso({ t: falhou });
    setSenha("");
    setRepetida("");
    setAviso({ t: "✓ Perfil atualizado com sucesso", ok: true });
  };

  return (
    <form onSubmit={guardar} className="entra-itens">
      <header>
        <h1>O seu perfil</h1>
        <p>Utilizadores › O seu perfil</p>
      </header>
      {aviso && <p role="status" className={aviso.ok ? "certo" : "erro"}>{aviso.t}</p>}
      <div className="cartao caixa">
        <div className="topo">
          <EscolherFoto estado={foto} gravatar={conta.gravatar} nome={mostrado} texto="Alterar foto">
            <h3>{mostrado}</h3>
            <p>@{form.username}</p>
            <span className="etiqueta">{rotulo(form.papel)}</span>
          </EscolherFoto>
        </div>
        <section>
          <h2>Informações pessoais</h2>
          <div className="duas">
            <div>
              <Campo nome="Nome próprio">
                <input type="text" placeholder="Seu nome" {...campo("first_name")} />
              </Campo>
              <Campo nome="Apelido">
                <input type="text" placeholder="Seu apelido" {...campo("last_name")} />
              </Campo>
              <Campo nome="Alcunha">
                <input type="text" placeholder="Como quer ser chamado" {...campo("alcunha")} />
              </Campo>
              <Campo nome="E-mail">
                <input type="email" value={form.email} disabled />
              </Campo>
            </div>
            <div>
              <Campo nome="Telefone">
                <input type="tel" placeholder="+258 84 123 4567" {...campo("telefone")} />
              </Campo>
              <Campo nome="Profissão">
                <input type="text" placeholder="Ex: Jornalista, Engenheiro" {...campo("profissao")} />
              </Campo>
              <Campo nome="Cargo">
                <input type="text" placeholder="Ex: Editor Chefe" {...campo("cargo")} />
              </Campo>
              <Campo nome="Website">
                <input type="url" placeholder="https://..." {...campo("website")} />
              </Campo>
            </div>
          </div>
          <h2>Sobre</h2>
          <textarea rows={4} aria-label="Biografia" placeholder="Escreva uma breve biografia sobre si..." {...campo("bio")} />
          <h2>Informações da conta</h2>
          <div className="tres">
            <Campo nome="Nome de utilizador">
              <span className="lido">{form.username}</span>
            </Campo>
            <Campo nome="Papel">
              <span className="lido">{rotulo(form.papel)}</span>
            </Campo>
            <div className="campo">
              <span className="rot">Exibir nome como</span>
              <AdminSelect {...campo("displayNameType")} className="w-full">
                <option value="first_name">{form.first_name || "Nome próprio"}</option>
                <option value="last_name">{form.last_name || "Apelido"}</option>
                <option value="full_name">{nome || "Nome completo"}</option>
                <option value="alcunha">{form.alcunha || "Alcunha"}</option>
              </AdminSelect>
            </div>
          </div>
          <h2>Alterar palavra-passe</h2>
          <div className="duas">
            <Campo nome="Nova palavra-passe">
              <Senha minLength={8} placeholder="Deixe em branco para não alterar" value={senha} onChange={(e) => setSenha(e.target.value)} />
            </Campo>
            <Campo nome="Confirmar palavra-passe">
              <Senha placeholder="Repita a nova palavra-passe" value={repetida} onChange={(e) => setRepetida(e.target.value)} />
            </Campo>
          </div>
        </section>
        <div className="botoes rodape">
          <button type="submit" disabled={ocupado} className="bt cheio">
            {ocupado ? "A guardar..." : "Guardar alterações"}
          </button>
          {onSair && (
            <button type="button" className="bt simples" onClick={onSair}>
              Cancelar
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

/** «O seu perfil», como no painel único */
export default function Perfil({ onSair }: { onSair?: () => void }) {
  const [conta, setConta] = useState<Conta | null>(null);
  const [erro, setErro] = useState("");
  useEffect(() => {
    fetch("/api/perfil", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setConta)
      .catch(() => setErro("Não foi possível ler a conta"));
  }, []);
  if (!conta) return erro ? <p role="status" className="estado">{erro}</p> : <Spinner />;
  return <Formulario conta={conta} onSair={onSair} />;
}
