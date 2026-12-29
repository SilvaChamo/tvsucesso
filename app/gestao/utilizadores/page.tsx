"use client";

import Spinner from "@/components/Spinner";
import { Fragment, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { botaoTopo, cabeca, celula, coluna, linhaLista, rodapeLista, tabela } from "@/components/gestao/lista";
import { useVoltar } from "@/components/gestao/useVoltar";
import AdminSelect from "@/components/gestao/noticias/AdminSelect";
import Ficha from "@/components/gestao/utilizadores/Ficha";
import Perfil from "@/components/gestao/utilizadores/Perfil";
import Ver from "@/components/gestao/utilizadores/Ver";
import { Avatar, enviarReposicao, pedir, quando, reporComAviso, rotulo, type Utilizador } from "@/components/gestao/utilizadores/comum";
import { PAPEIS } from "@/lib/papeis";
import { aviso, popup } from "@/lib/popup";

const botao = `bt ${botaoTopo}`;

type Vista = { v: "lista" | "novo" | "perfil" } | { v: "ver" | "editar"; id: string };

export default function Utilizadores() {
  const [vista, setVista] = useState<Vista>({ v: "lista" });
  const [lista, setLista] = useState<Utilizador[] | null>(null);
  const [erro, setErro] = useState("");
  const [procura, setProcura] = useState("");
  const [marcados, setMarcados] = useState<string[]>([]);
  const [lote, setLote] = useState("");
  const [novoPapel, setNovoPapel] = useState("");

  const inicio = () => setVista({ v: "lista" });
  useVoltar(vista.v === "lista" ? "Dashboard" : "Utilizadores", () =>
    vista.v === "lista" ? window.parent.document.querySelector<HTMLElement>("#mq-producao .mq-side [data-sec]")?.click() : inicio(),
  );

  const carregar = () =>
    fetch("/api/utilizadores", { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (r.ok) setLista(j.utilizadores);
        else setErro(j.error);
      })
      .catch(() => setErro("Não foi possível ler os utilizadores"));
  useEffect(() => {
    carregar();
  }, []);
  // Submenu «Utilizadores» do painel
  useEffect(() => {
    const ir = () => {
      const moldura = window.frameElement;
      const pedido = moldura?.getAttribute("data-sub");
      if (!pedido) return;
      moldura?.removeAttribute("data-sub");
      setVista({ v: pedido === "novo" ? "novo" : pedido === "perfil" ? "perfil" : "lista" });
    };
    ir();
    window.addEventListener("mq-sub", ir);
    return () => window.removeEventListener("mq-sub", ir);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [vista]);

  /** Devolve verdadeiro se eliminou */
  const eliminar = async (quem: Utilizador[]) => {
    if (!quem.length) return false;
    const alvo = quem.length === 1 ? `o utilizador «${quem[0].username}»` : `${quem.length} utilizadores`;
    if ((await popup(`Eliminar ${alvo}? Não se pode anular`, undefined, "Eliminar")) === null) return false;
    const falhas = (await Promise.all(quem.map((u) => pedir(`/api/utilizadores?id=${u.id}`, { method: "DELETE" })))).filter(Boolean);
    if (falhas.length) await aviso(falhas[0]!);
    setMarcados([]);
    await carregar();
    return !falhas.length;
  };

  const q = procura.trim().toLocaleLowerCase("pt");
  const vistos = (lista ?? []).filter((u) => `${u.username} ${u.nome} ${u.email}`.toLocaleLowerCase("pt").includes(q));
  const escolhidos = vistos.filter((u) => marcados.includes(u.id));
  const alteraveis = escolhidos.filter((u) => !u.fixo && !u.eu);

  const aplicar = async () => {
    if (lote === "eliminar") await eliminar(alteraveis);
    if (lote === "repor" && escolhidos.length) {
      const falhas = (await Promise.all(escolhidos.map((u) => enviarReposicao(u.email)))).filter(Boolean);
      await aviso(falhas[0] ?? "Emails de reposição enviados");
    }
  };
  const mudarPapel = async () => {
    // O papel do administrador não muda
    const alvo = alteraveis.filter((u) => u.papel !== "administrador");
    if (!novoPapel || !alvo.length) return;
    const falhas = (
      await Promise.all(
        alvo.map((u) => {
          const dados = new FormData();
          dados.set("id", u.id);
          dados.set("papel", novoPapel);
          return pedir("/api/utilizadores", { method: "POST", body: dados });
        }),
      )
    ).filter(Boolean);
    if (falhas.length) await aviso(falhas[0]!);
    setMarcados([]);
    carregar();
  };

  const escolhido = "id" in vista ? lista?.find((u) => u.id === vista.id) : undefined;
  const sair = (guardou?: boolean) => {
    inicio();
    if (guardou) carregar();
  };

  return (
    <main className="ec-admin lista-noticias cantos contas min-h-screen bg-[#f0f1f3] p-3 md:p-[18px]">
      {erro && <p role="status" className="erro">{erro}</p>}
      {vista.v === "novo" && <Ficha key="novo" onSair={sair} />}
      {vista.v === "perfil" && <Perfil onSair={() => sair(true)} />}
      {vista.v === "editar" && escolhido && <Ficha key={escolhido.id} u={escolhido} onSair={sair} />}
      {vista.v === "ver" && escolhido && (
        <Ver
          u={escolhido}
          onEditar={() => setVista({ v: "editar", id: escolhido.id })}
          onEliminar={async () => {
            if (await eliminar([escolhido])) inicio();
          }}
        />
      )}

      {vista.v === "lista" && (
        <>
          <div className="barra">
            <div className="lotes">
              <AdminSelect value={lote} onChange={(e) => setLote(e.target.value)} className="w-full" aria-label="Ações por lotes">
                <option value="">Ações por lotes</option>
                <option value="eliminar">Eliminar</option>
                <option value="repor">Enviar reposição de palavra-passe</option>
              </AdminSelect>
            </div>
            <button type="button" className={botao} onClick={aplicar}>Aplicar</button>
            <div className="papeis">
              <AdminSelect value={novoPapel} onChange={(e) => setNovoPapel(e.target.value)} className="w-full" aria-label="Mudar papel">
                <option value="">Mudar papel para...</option>
                {PAPEIS.map((p) => (
                  <option key={p} value={p}>{rotulo(p)}</option>
                ))}
              </AdminSelect>
            </div>
            <button type="button" className={botao} onClick={mudarPapel}>Alterar</button>
            <div className="fim">
              <input type="text" className="campo-busca" aria-label="Pesquisar utilizadores" placeholder="Pesquisar utilizadores" value={procura} onChange={(e) => setProcura(e.target.value)} />
              <button type="button" className={`bt cheio ${botaoTopo}`} onClick={() => setVista({ v: "novo" })}>
                <Plus className="h-4 w-4" /> Utilizador
              </button>
            </div>
          </div>
          <div className="overflow-x-auto border border-[#ccd0d4] bg-white">
            <table className={tabela}>
              <thead>
                <tr className={cabeca}>
                  <th className="w-10 p-2 text-center">
                    <input type="checkbox" aria-label="Marcar todos" checked={!!vistos.length && escolhidos.length === vistos.length} onChange={(e) => setMarcados(e.target.checked ? vistos.map((u) => u.id) : [])} />
                  </th>
                  <th className={coluna}>Nome de utilizador</th>
                  <th className={coluna}>Nome</th>
                  <th className={coluna}>Alcunha</th>
                  <th className={coluna}>E-mail</th>
                  <th className={coluna}>Papel</th>
                  <th className={coluna}>Artigos</th>
                  <th className={coluna}>Última entrada</th>
                </tr>
              </thead>
              <tbody>
                {!vistos.length && (
                  <tr>
                    <td colSpan={8} className="p-10 text-center text-gray-500">{lista ? "Nenhum utilizador encontrado" : erro ? "" : <Spinner />}</td>
                  </tr>
                )}
                {vistos.map((u, i) => {
                  // A própria conta muda-se em «O seu perfil»; a do super admin não se mexe daqui
                  const editar = u.eu ? () => setVista({ v: "perfil" }) : u.fixo ? null : () => setVista({ v: "editar", id: u.id });
                  return (
                    <tr key={u.id} className={linhaLista(marcados.includes(u.id), i)}>
                      <td className="p-2 pt-4 text-center align-top">
                        <input type="checkbox" aria-label={`Marcar ${u.username}`} checked={marcados.includes(u.id)} onChange={(e) => setMarcados((m) => (e.target.checked ? [...m, u.id] : m.filter((i) => i !== u.id)))} />
                      </td>
                      <td className={celula}>
                        <div className="quem">
                          <Avatar foto={u.foto} gravatar={u.gravatar} nome={u.nome || u.username} />
                          <div className="flex flex-col gap-1">
                            <button type="button" className="nome" onClick={editar ?? (() => setVista({ v: "ver", id: u.id }))}>{u.username}</button>
                            {/* As mesmas acções ao passar o rato que na lista das notícias */}
                            <div className="flex items-center gap-x-[3px] whitespace-nowrap text-[10px] font-medium leading-none text-gray-500 md:invisible md:group-focus-within:visible md:group-hover:visible min-[1500px]:gap-x-1.5 min-[1500px]:text-[11px] [@media(hover:none)]:md:!visible">
                              {(
                                [
                                  editar && ["Editar", editar],
                                  ["Ver", () => setVista({ v: "ver", id: u.id })],
                                  !u.fixo && !u.eu && ["Eliminar", () => eliminar([u]), true],
                                  ["Enviar reposição de senha", () => reporComAviso(u.email)],
                                ].filter(Boolean) as [string, () => void, boolean?][]
                              ).map(([t, on, perigo], k) => (
                                <Fragment key={t}>
                                  {k > 0 && <span className="text-gray-300">|</span>}
                                  <button type="button" onClick={on} className={perigo ? "hover:text-[#d63638]" : "hover:text-[#159BDB]"}>{t}</button>
                                </Fragment>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className={celula}>{u.first_name || "—"}</td>
                      <td className={celula}>{u.alcunha || "—"}</td>
                      <td className={celula}><a className="lig" href={`mailto:${u.email}`}>{u.email}</a></td>
                      <td className={celula}>{rotulo(u.papel)}</td>
                      <td className={`${celula} text-center`}>{u.artigos}</td>
                      <td className={`${celula} pr-5`}>{quando(u.ultima)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {lista && <p className={rodapeLista}>{vistos.length} {vistos.length === 1 ? "item" : "itens"}</p>}
        </>
      )}
    </main>
  );
}
