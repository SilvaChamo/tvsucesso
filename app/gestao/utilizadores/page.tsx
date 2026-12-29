"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff, MoreVertical, Plus } from "lucide-react";
import { useVoltar } from "@/components/gestao/useVoltar";
import { PAPEIS } from "@/lib/papeis";

type Utilizador = { id: string; nome: string | null; email?: string; papel: string; ultima: string | null; criada: string; foto: string; eu: boolean; fixo: boolean };
type Popup = { modo: "novo" } | { modo: "ver" | "editar" | "eliminar"; u: Utilizador };

const quando = (d: string | null) => (d ? new Date(d).toLocaleString("pt-PT", { timeZone: "Africa/Maputo" }) : "Nunca");

function Foto({ u, grande }: { u: Utilizador; grande?: boolean }) {
  const t = grande ? "h-16 w-16 text-lg" : "h-8 w-8 text-[11px]";
  if (u.foto) return <img src={u.foto} alt="" className={`${t} shrink-0 rounded-full object-cover`} />;
  const siglas = (u.nome || u.email || "?").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return <span className={`${t} flex shrink-0 items-center justify-center rounded-full bg-[#1c2e5c] font-bold !text-white`}>{siglas}</span>;
}

export default function Utilizadores() {
  useVoltar("Dashboard", () => window.parent.document.querySelector<HTMLElement>("#mq-producao .mq-side [data-sec]")?.click());
  const [lista, setLista] = useState<Utilizador[] | null>(null);
  const [erro, setErro] = useState("");
  const [procura, setProcura] = useState("");
  const [menu, setMenu] = useState<{ u: Utilizador; x: number; y: number } | null>(null);
  const [popup, setPopup] = useState<Popup | null>(null);
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [ver, setVer] = useState(false);
  const caixa = useRef<HTMLDialogElement>(null);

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
  useEffect(() => {
    if (popup && !caixa.current?.open) caixa.current?.showModal();
  }, [popup]);

  const abrir = (p: Popup) => {
    setMenu(null);
    setAviso("");
    setVer(false);
    setPopup(p);
  };
  const fechar = () => setPopup(null);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!popup || popup.modo === "ver") return;
    setOcupado(true);
    const r = await (popup.modo === "eliminar"
      ? fetch(`/api/utilizadores?id=${popup.u.id}`, { method: "DELETE" })
      : fetch("/api/utilizadores", { method: "POST", body: new FormData(e.currentTarget) })
    ).catch(() => null);
    setOcupado(false);
    if (!r?.ok) return setAviso((await r?.json().catch(() => null))?.error ?? "Não foi possível guardar");
    fechar();
    carregar();
  };

  const q = procura.trim().toLocaleLowerCase("pt");
  const vistos = (lista ?? []).filter((u) => `${u.nome} ${u.email} ${u.papel}`.toLocaleLowerCase("pt").includes(q));
  const u = popup && popup.modo !== "novo" ? popup.u : null;

  return (
    <main className="ec-admin lista-noticias cantos min-h-screen bg-[#f0f1f3] p-3 md:p-[18px]">
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-2">
        <input type="text" aria-label="Pesquisar utilizadores" placeholder="Pesquisar utilizadores" value={procura} onChange={(e) => setProcura(e.target.value)} className="campo-busca h-9 w-full min-w-0 rounded-md border border-[#ccd0d4] bg-white px-3 text-[13px] outline-none sm:max-w-64" />
        <button type="button" onClick={() => abrir({ modo: "novo" })} className="flex h-9 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#1c2e5c] px-4 text-[13px] font-bold text-white sm:w-auto">
          <Plus className="h-4 w-4" />
          Adicionar utilizador
        </button>
      </div>
      {erro && <p role="status" className="mb-3 text-[13px] text-red-700">{erro}</p>}
      <div className="overflow-x-auto rounded-lg border border-[#ccd0d4] bg-white">
        <table className="w-full border-collapse text-[13px] text-[#1d2327]">
          <thead>
            <tr className="whitespace-nowrap border-b border-[#ccd0d4] bg-[#f6f7f7] text-left text-[15px]">
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Papel</th>
              <th className="px-4 py-3">Última entrada</th>
              <th className="px-4 py-3 text-right">Acção</th>
            </tr>
          </thead>
          <tbody>
            {vistos.map((u) => (
              <tr key={u.id} className="whitespace-nowrap even:bg-[#f6f7f9]">
                <td className="px-4 py-2 font-semibold">
                  <span className="flex items-center gap-2">
                    <Foto u={u} />
                    {u.nome}
                  </span>
                </td>
                <td className="px-4 py-2">{u.email}</td>
                <td className="px-4 py-2 capitalize">{u.papel}</td>
                <td className="px-4 py-2">{quando(u.ultima)}</td>
                <td className="px-4 py-2 text-right">
                  <button
                    type="button"
                    aria-label={`Acções de ${u.nome}`}
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setMenu({ u, x: r.right, y: r.bottom });
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#ccd0d4] bg-white"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {lista && <p className="mt-3 text-[13px] text-[#50575e]">{vistos.length} {vistos.length === 1 ? "utilizador" : "utilizadores"}</p>}

      {menu && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
          <div role="menu" className="fixed z-20 flex w-36 -translate-x-full flex-col bg-white text-[13px]" style={{ left: menu.x, top: menu.y }}>
            <button type="button" className="text-left" onClick={() => abrir({ modo: "ver", u: menu.u })}>
              Ver
            </button>
            {!menu.u.fixo && (
              <button type="button" className="text-left" onClick={() => abrir({ modo: "editar", u: menu.u })}>
                Editar
              </button>
            )}
            {!menu.u.fixo && !menu.u.eu && (
              <button type="button" className="text-left font-semibold text-[#b7791f]" onClick={() => abrir({ modo: "eliminar", u: menu.u })}>
                Eliminar
              </button>
            )}
          </div>
        </>
      )}

      {popup && (
        <dialog ref={caixa} className="popup-escuro !overflow-y-auto" onClose={fechar}>
          <form onSubmit={enviar} key={popup.modo + (u?.id ?? "")}>
            <h3>{{ novo: "Adicionar utilizador", ver: "Utilizador", editar: "Editar utilizador", eliminar: "Eliminar utilizador" }[popup.modo]}</h3>
            {popup.modo === "ver" && u && (
              <span className="flex flex-col items-center gap-1 text-center text-[13px]">
                <Foto u={u} grande />
                <strong className="mt-2">{u.nome}</strong>
                <span>{u.email}</span>
                <span className="capitalize">{u.papel}</span>
                <span>Conta criada: {quando(u.criada)}</span>
                <span>Última entrada: {quando(u.ultima)}</span>
              </span>
            )}
            {popup.modo === "eliminar" && u && <p className="text-center text-[13px]">Eliminar a conta de «{u.nome}»? Não se pode anular</p>}
            {(popup.modo === "novo" || popup.modo === "editar") && (
              <>
                <input type="hidden" name="id" value={u?.id ?? ""} />
                <label className="text-[13px]">
                  Nome
                  <input name="nome" required defaultValue={u?.nome ?? ""} placeholder="Nome e apelido" className="mt-1 block w-full" />
                </label>
                <label className="text-[13px]">
                  Email
                  <input name="email" type="email" required defaultValue={u?.email ?? ""} placeholder="Email de entrada" className="mt-1 block w-full" />
                </label>
                <label className="text-[13px]">
                  Senha
                  <span className="relative mt-1 block">
                    <input name="senha" type={ver ? "text" : "password"} required={!u} minLength={8} autoComplete="new-password" placeholder={u ? "Deixe vazio para manter" : "8 caracteres ou mais"} className="block w-full !pr-10" />
                    <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Esconder a senha" : "Mostrar a senha"} className="absolute right-0 top-0 !border-0 !px-3">
                      {ver ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </span>
                </label>
                <label className="text-[13px]">
                  Papel
                  {u?.eu && <input type="hidden" name="papel" value={u.papel} />}
                  <select name="papel" defaultValue={u?.papel ?? "editor"} disabled={u?.eu} className="mt-1 block h-9 w-full appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2712%27%20height=%278%27%3E%3Cpath%20d=%27M1%201l5%205%205-5%27%20fill=%27none%27%20stroke=%27%23cbd5e1%27%20stroke-width=%272%27/%3E%3C/svg%3E')] bg-[length:12px_8px] bg-[position:right_10px_center] bg-no-repeat pl-3 pr-10 capitalize">
                    {PAPEIS.map((p) => (
                      <option key={p} value={p}>
                        {p[0].toUpperCase() + p.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-[13px]">
                  Foto
                  <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full !py-1.5" />
                </label>
                <span className="text-[11px]">Só o administrador entra no painel</span>
              </>
            )}
            {aviso && <p role="status" className="text-center text-[13px] text-red-300">{aviso}</p>}
            <div>
              {popup.modo !== "ver" && (
                <button value="ok" disabled={ocupado}>
                  {popup.modo === "eliminar" ? "Eliminar" : "Guardar"}
                </button>
              )}
              <button type="button" onClick={() => caixa.current?.close()}>
                {popup.modo === "ver" ? "Fechar" : "Cancelar"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </main>
  );
}
