"use client";

import { Edit2 } from "lucide-react";
import { Avatar, quando, rotulo, type Utilizador } from "./comum";

/** Só ligações http(s) viram link */
const ligacao = (v: string) => (/^https?:\/\//i.test(v) ? <a href={v} target="_blank" rel="noopener noreferrer">{v}</a> : v);

export default function Ver({ u, onEditar, onEliminar }: { u: Utilizador; onEditar: () => void; onEliminar: () => void }) {
  const nome = `${u.first_name} ${u.last_name}`.trim() || "—";
  const linhas: [string, React.ReactNode][] = [
    ["Nome", nome],
    ["Nome de utilizador", u.username],
    ["E-mail", <a key="e" href={`mailto:${u.email}`}>{u.email}</a>],
    ["Alcunha", u.alcunha || "—"],
    ["Telefone", u.telefone || "—"],
    ["Profissão", u.profissao || "—"],
    ["Cargo", u.cargo || "—"],
    ...(u.website ? [["Website", ligacao(u.website)] as [string, React.ReactNode]] : []),
    ["Papel", rotulo(u.papel)],
    ...(u.bio ? [["Biografia", u.bio] as [string, React.ReactNode]] : []),
    ["Artigos publicados", `${u.artigos} ${u.artigos === 1 ? "artigo" : "artigos"}`],
    ["Conta criada", quando(u.criada)],
    ["Última entrada", quando(u.ultima)],
  ];
  return (
    <div className="entra-itens">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1>Perfil: <strong>{u.username}</strong></h1>
          <p>Utilizadores › Ver perfil</p>
        </div>
        {!u.fixo && !u.eu && (
          <button type="button" className="bt cheio" onClick={onEditar}>
            <Edit2 className="h-4 w-4" /> Editar utilizador
          </button>
        )}
      </header>
      <div className="cartao caixa">
        <div className="foto topo">
          <Avatar foto={u.foto} gravatar={u.gravatar} nome={nome === "—" ? u.username : nome} grande />
          <div className="min-w-0">
            <h3>{nome}</h3>
            <p>@{u.username}</p>
            <span className="etiqueta">{rotulo(u.papel)}</span>
          </div>
        </div>
        {linhas.map(([n, v]) => (
          <div key={n} className="linha ver">
            <span className="rot">{n}</span>
            <span className="valor">{v}</span>
          </div>
        ))}
      </div>
      {!u.fixo && !u.eu && (
        <div className="botoes mt-4">
          <button type="button" className="bt cheio" onClick={onEditar}>
            Editar utilizador
          </button>
          <button type="button" className="bt perigo" onClick={onEliminar}>
            Eliminar utilizador
          </button>
        </div>
      )}
    </div>
  );
}
