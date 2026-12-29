"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import AdminSelect from "@/components/gestao/noticias/AdminSelect";
import { PAPEIS } from "@/lib/papeis";
import { EscolherFoto, Senha, pedir, reporComAviso, rotulo, useFoto, type Utilizador } from "./comum";

const Linha = ({ nome, children }: { nome: ReactNode; children: ReactNode }) => (
  <div className="linha">
    <span className="rot">{nome}</span>
    <div className="min-w-0">{children}</div>
  </div>
);
const Obrigatorio = () => <span className="text-[#d63638]">*</span>;

const REDES = [
  ["facebook", "Facebook", "https://facebook.com/..."],
  ["instagram", "Instagram", "https://instagram.com/..."],
  ["linkedin", "LinkedIn", "https://linkedin.com/in/..."],
  ["x", "X (Twitter)", "https://x.com/..."],
] as const;

/** «Adicionar novo utilizador» (sem `u`) e «Editar utilizador», como no painel único */
export default function Ficha({ u, onSair }: { u?: Utilizador; onSair: (guardou?: boolean) => void }) {
  const [form, setForm] = useState({
    username: u?.username ?? "",
    email: u?.email ?? "",
    first_name: u?.first_name ?? "",
    last_name: u?.last_name ?? "",
    alcunha: u?.alcunha ?? "",
    displayNameType: u?.displayNameType ?? "full_name",
    website: u?.website ?? "",
    bio: u?.bio ?? "",
    telefone: u?.telefone ?? "",
    profissao: u?.profissao ?? "",
    cargo: u?.cargo ?? "",
    facebook: u?.facebook ?? "",
    instagram: u?.instagram ?? "",
    linkedin: u?.linkedin ?? "",
    x: u?.x ?? "",
    papel: u?.papel ?? "subscritor",
    senha: "",
  });
  const [repetida, setRepetida] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const foto = useFoto(u?.foto ?? "");
  const campo = (c: keyof typeof form) => ({ value: form[c], onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [c]: e.target.value })) });
  const nome = `${form.first_name} ${form.last_name}`.trim();
  const administrador = u?.papel === "administrador";
  const semIgualar = form.senha !== repetida;

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (semIgualar) return setErro("As palavras-passe não coincidem");
    const dados = new FormData();
    if (u) dados.set("id", u.id);
    for (const [c, v] of Object.entries(form)) dados.set(c, v);
    // Ao editar, o nome de utilizador e o papel do administrador não mudam; a senha vazia fica a que está
    if (u) ["username", ...(form.senha ? [] : ["senha"]), ...(administrador ? ["papel"] : [])].forEach((c) => dados.delete(c));
    foto.juntar(dados);
    setOcupado(true);
    const falhou = await pedir("/api/utilizadores", { method: "POST", body: dados });
    setOcupado(false);
    if (falhou) return setErro(falhou);
    onSair(true);
  };

  const fotoPerfil = (
    <Linha nome="Foto de perfil">
      <EscolherFoto estado={foto} gravatar={u?.gravatar} nome={nome || form.username} texto="Selecionar foto" />
    </Linha>
  );
  const email = (
    <Linha nome={u ? <>E-mail <Obrigatorio /></> : "E-mail (obrigatório)"}>
      <input type="email" required {...campo("email")} />
    </Linha>
  );
  const nomes = (
    <>
      <Linha nome={u ? "Nome próprio" : <>Nome próprio <Obrigatorio /></>}>
        <input type="text" required={!u} {...campo("first_name")} />
      </Linha>
      <Linha nome={u ? "Apelido" : <>Apelido <Obrigatorio /></>}>
        <input type="text" required={!u} {...campo("last_name")} />
      </Linha>
      <Linha nome="Alcunha">
        <input type="text" {...campo("alcunha")} />
        <small>Opcional. Se preenchida, aparecerá como o nome do autor</small>
      </Linha>
      <Linha nome="Exibir o nome publicamente como">
        <AdminSelect {...campo("displayNameType")} className="w-full">
          <option value="first_name">{form.first_name || "Nome próprio"}</option>
          <option value="last_name">{form.last_name || "Apelido"}</option>
          <option value="full_name">{nome || "Nome e Apelido"}</option>
          <option value="alcunha">{form.alcunha || "Alcunha"}</option>
        </AdminSelect>
      </Linha>
    </>
  );
  const website = (
    <Linha nome="Website">
      <input type="url" {...campo("website")} />
    </Linha>
  );
  const trabalho = (
    <>
      <Linha nome="Telefone">
        <input type="tel" placeholder="+258 84 123 4567" {...campo("telefone")} />
      </Linha>
      <Linha nome="Profissão">
        <input type="text" placeholder="Ex: Jornalista, Engenheiro, etc." {...campo("profissao")} />
      </Linha>
      <Linha nome="Cargo">
        <input type="text" placeholder="Ex: Editor Chefe, Repórter, etc." {...campo("cargo")} />
      </Linha>
    </>
  );
  const papel = (
    <Linha nome="Papel">
      <AdminSelect {...campo("papel")} disabled={administrador} className="w-full">
        {PAPEIS.map((p) => (
          <option key={p} value={p}>
            {rotulo(p)}
          </option>
        ))}
      </AdminSelect>
      {administrador && <small>O papel do administrador não pode ser alterado</small>}
    </Linha>
  );
  const redes = (
    <>
      <h2>Redes sociais</h2>
      {REDES.map(([c, n, ex]) => (
        <Linha key={c} nome={n}>
          <input type="url" placeholder={ex} {...campo(c)} />
        </Linha>
      ))}
    </>
  );

  return (
    <form onSubmit={guardar} className="entra-itens">
      <header>
        <h1>{u ? <>Editar utilizador: <strong>{u.username}</strong></> : "Adicionar novo utilizador"}</h1>
        <p>{u ? "Utilizadores › Editar" : "Crie um novo utilizador e adicione-o a este site"}</p>
      </header>
      {erro && <p role="status" className="erro">{erro}</p>}

      {u ? (
        <>
          <h2>Informações pessoais</h2>
          {fotoPerfil}
          {nomes}
          <Linha nome="Nome de utilizador">
            <span className="lido">{u.username}</span>
            <small>O nome de utilizador não pode ser alterado</small>
          </Linha>
          {email}
          {website}
          <Linha nome="Descrição biográfica">
            <textarea rows={4} placeholder="Informação biográfica sobre este utilizador..." {...campo("bio")} />
          </Linha>
          {trabalho}
          <h2>Gestão da conta</h2>
          {papel}
          {redes}
          <h2>Palavra-passe</h2>
          <Linha nome="Nova palavra-passe">
            <Senha minLength={8} placeholder="Deixe em branco para não alterar" {...campo("senha")} />
          </Linha>
          <Linha nome="Confirmar palavra-passe">
            <Senha placeholder="Repita a nova palavra-passe" value={repetida} onChange={(e) => setRepetida(e.target.value)} />
            {form.senha && repetida && semIgualar && <small className="!text-[#d63638]">As palavras-passe não coincidem</small>}
          </Linha>
          <Linha nome="Enviar reposição">
            <button type="button" className="bt" onClick={() => reporComAviso(u.email)}>
              Enviar email de reposição de senha
            </button>
          </Linha>
        </>
      ) : (
        <>
          <h2>Nome</h2>
          <Linha nome="Nome de utilizador (obrigatório)">
            <input type="text" required {...campo("username")} />
          </Linha>
          {email}
          {nomes}
          {website}
          {trabalho}
          {fotoPerfil}
          <h2>Palavra-passe</h2>
          <Linha nome="Palavra-passe (obrigatório)">
            <Senha required minLength={8} {...campo("senha")} />
          </Linha>
          <Linha nome={<>Confirmar palavra-passe <Obrigatorio /></>}>
            <Senha required value={repetida} onChange={(e) => setRepetida(e.target.value)} />
          </Linha>
          <h2>Papel</h2>
          {papel}
          {redes}
        </>
      )}

      <div className="botoes mt-6">
        <button type="submit" disabled={ocupado} className="bt cheio">
          {ocupado ? "A guardar..." : u ? "Atualizar utilizador" : "Adicionar novo utilizador"}
        </button>
        <button type="button" className="bt simples" onClick={() => onSair()}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
