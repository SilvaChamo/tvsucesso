"use client";

import { useCallback, useEffect, useState } from "react";
import { Folder, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { aviso, popup } from "@/lib/popup";
import Spinner from "@/components/Spinner";

type Categoria = { slug: string; name: string; description: string; count: number };
type Form = { name: string; description: string };

const VAZIO: Form = { name: "", description: "" };
const campo = "h-9 w-full min-w-0 border border-[#ccd0d4] bg-white px-3 text-[13px]";
const icone = "inline-flex h-8 w-8 items-center justify-center hover:bg-[#f0f1f3] disabled:opacity-50";

export default function CategoriasPainel({ onMudou, onAbrir }: { onMudou: () => void; onAbrir: (nome: string) => void }) {
  const [lista, setLista] = useState<Categoria[] | null>(null);
  const [nova, setNova] = useState<Form | null>(null);
  const [edicao, setEdicao] = useState<(Form & { slug: string }) | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const ler = useCallback(async () => {
    const r = await fetch("/api/categorias", { cache: "no-store" });
    const j = await r.json();
    if (r.ok) setLista(j.options);
    else { setFalhou(true); void aviso(j.error); }
  }, []);
  useEffect(() => void ler(), [ler]);

  const pedir = async (method: "POST" | "PUT" | "DELETE", corpo?: object, query = "") => {
    setOcupado(true);
    try {
      const r = await fetch(`/api/categorias${query}`, { method, headers: { "Content-Type": "application/json" }, body: corpo && JSON.stringify(corpo) });
      const j = await r.json();
      if (!r.ok) { void aviso(j.error); return false; }
      setLista(j.options);
      onMudou();
      return true;
    } catch {
      void aviso("Sem ligação ao servidor");
      return false;
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="cantos">
      <button type="button" onClick={() => setNova(VAZIO)} className="mb-[18px] inline-flex h-9 items-center gap-1.5 bg-[var(--cor-principal)] px-4 text-[13px] text-white">
        <Plus className="h-4 w-4" /> Adicionar categoria
      </button>

      {nova && (
        <form
          className="cartao mb-4 border border-[#ccd0d4] bg-white p-5"
          onSubmit={async (e) => { e.preventDefault(); if (await pedir("POST", nova)) setNova(null); }}
        >
          <h3 className="mb-3 text-[clamp(18px,16.3px+.54vw,24px)] font-bold text-[#1d2327]">Nova categoria</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="min-w-0 text-[13px]">Nome<input required autoFocus className={`${campo} mt-1`} placeholder="Ex: Reportagem" value={nova.name} onChange={(e) => setNova({ ...nova, name: e.target.value })} /></label>
            <label className="min-w-0 text-[13px]">Descrição<input className={`${campo} mt-1`} placeholder="Breve descrição" value={nova.description} onChange={(e) => setNova({ ...nova, description: e.target.value })} /></label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="submit" disabled={ocupado} className="inline-flex h-9 items-center gap-1.5 bg-[var(--cor-principal)] px-4 text-[13px] text-white disabled:opacity-50"><Save className="h-4 w-4" /> Guardar</button>
            <button type="button" onClick={() => setNova(null)} className="inline-flex h-9 items-center gap-1.5 border border-[#ccd0d4] bg-white px-4 text-[13px]"><X className="h-4 w-4" /> Cancelar</button>
          </div>
        </form>
      )}

      <div className="cartao overflow-x-auto border border-[#ccd0d4] bg-white">
        <table className="w-full border-collapse text-[13px] text-[#1d2327]">
          <thead>
            <tr className="whitespace-nowrap border-b border-[#ccd0d4] bg-[#f6f7f7] text-left text-[15px]">
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Descrição</th>
              <th className="px-4 py-3 text-center">Artigos</th>
              <th className="px-4 py-3 text-right">Acções</th>
            </tr>
          </thead>
          <tbody>
            {(lista ?? []).map((c) => {
              const e = edicao?.slug === c.slug ? edicao : null;
              return (
                <tr key={c.slug} className="whitespace-nowrap border-b border-[#f0f0f1] even:bg-[#f6f7f9] hover:bg-[#eef2fb]">
                  <td className="px-4 py-3">
                    {e ? (
                      <input aria-label="Nome" className={`${campo} min-w-[180px]`} value={e.name} onChange={(x) => setEdicao({ ...e, name: x.target.value })} />
                    ) : (
                      <button type="button" title="Ver as notícias desta categoria" onClick={() => onAbrir(c.name)} className="flex items-center gap-2 font-semibold hover:text-[color:var(--cor-principal)]"><Folder className="h-4 w-4 shrink-0 text-[color:var(--cor-principal)]" />{c.name}</button>
                    )}
                  </td>
                  <td className="px-4 py-2 font-mono text-[12px] text-[#50575e]">{c.slug}</td>
                  <td className="px-4 py-2 text-[#50575e]">
                    {e ? <input aria-label="Descrição" className={`${campo} min-w-[180px]`} value={e.description} onChange={(x) => setEdicao({ ...e, description: x.target.value })} /> : c.description}
                  </td>
                  <td className="px-4 py-2 text-center"><span className="rounded-full bg-[#1c2e5c]/10 px-2 py-1 text-[12px] font-semibold text-[color:var(--cor-principal)]">{c.count}</span></td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-2">
                      {e ? (
                        <>
                          <button type="button" aria-label="Guardar" title="Guardar" disabled={ocupado} className={`${icone} text-green-600`} onClick={async () => { if (await pedir("PUT", e)) setEdicao(null); }}><Save className="h-4 w-4" /></button>
                          <button type="button" aria-label="Cancelar" title="Cancelar" className={`${icone} text-gray-500`} onClick={() => setEdicao(null)}><X className="h-4 w-4" /></button>
                        </>
                      ) : (
                        <>
                          <button type="button" aria-label={`Editar ${c.name}`} title="Editar" className={`${icone} text-[color:var(--cor-principal)]`} onClick={() => setEdicao({ slug: c.slug, name: c.name, description: c.description })}><Pencil className="h-4 w-4" /></button>
                          <button type="button" aria-label={`Eliminar ${c.name}`} title="Eliminar" disabled={ocupado} className={`${icone} text-red-600`} onClick={async () => { if ((await popup(`Eliminar a categoria «${c.name}»?`, undefined, "Eliminar")) !== null) void pedir("DELETE", undefined, `?slug=${encodeURIComponent(c.slug)}`); }}><Trash2 className="h-4 w-4" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!lista && !falhou && <Spinner />}
      {lista && <p className="mt-4 text-[13px] text-[#50575e]">{lista.length} categorias</p>}
    </div>
  );
}
