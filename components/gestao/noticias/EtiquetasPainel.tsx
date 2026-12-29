"use client";

import Spinner from "@/components/Spinner";
import { useEffect, useState } from "react";
import { Pencil, Plus, Save, Tag, Trash2, X } from "lucide-react";
import { slugificar } from "@/lib/category-palette";
import { aviso, popup } from "@/lib/popup";

type Etiqueta = { name: string; slug: string };

const campo = "h-9 w-full min-w-0 border border-[#ccd0d4] bg-white px-3 text-[13px]";
const icone = "inline-flex h-7 w-7 items-center justify-center text-[#50575e] hover:text-[color:var(--cor-principal)]";

export default function EtiquetasPainel() {
  const [lista, setLista] = useState<Etiqueta[] | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [procura, setProcura] = useState("");
  const [nova, setNova] = useState<Etiqueta | null>(null);
  const [edicao, setEdicao] = useState<(Etiqueta & { antigo: string }) | null>(null);

  useEffect(() => {
    void fetch("/api/etiquetas", { cache: "no-store" })
      .then(async (r) => { const j = await r.json(); if (r.ok) setLista(j.etiquetas); else { setFalhou(true); void aviso(j.error); } })
      .catch(() => { setFalhou(true); void aviso("Sem ligação ao servidor"); });
  }, []);

  const guardar = async (etiquetas: Etiqueta[]) => {
    const r = await fetch("/api/etiquetas", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ etiquetas }) });
    const j = await r.json();
    if (r.ok) setLista(j.etiquetas);
    else void aviso(j.error);
    return r.ok;
  };

  const q = procura.toLowerCase();
  const visiveis = (lista ?? []).filter((e) => e.name.toLowerCase().includes(q) || e.slug.includes(q));

  return (
    <div className="cantos">
      <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
        <input type="search" aria-label="Pesquisar etiquetas" placeholder="Pesquisar etiquetas…" value={procura} onChange={(e) => setProcura(e.target.value)} className={`${campo} max-w-md flex-1`} />
        <button type="button" disabled={!lista} onClick={() => setNova({ name: "", slug: "" })} className="inline-flex h-9 items-center gap-1.5 bg-[var(--cor-principal)] px-4 text-[13px] text-white disabled:opacity-50">
          <Plus className="h-4 w-4" /> Adicionar etiqueta
        </button>
      </div>

      {nova && lista && (
        <form
          className="cartao mb-4 border border-[#ccd0d4] bg-white p-5"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await guardar([...lista, { name: nova.name, slug: nova.slug || slugificar(nova.name) }])) setNova(null);
          }}
        >
          <h3 className="mb-3 text-[clamp(18px,16.3px+.54vw,24px)] font-bold text-[#1d2327]">Nova etiqueta</h3>
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-[180px] flex-1 text-[13px]">Nome<input required autoFocus className={`${campo} mt-1`} placeholder="Ex: Futebol" value={nova.name} onChange={(e) => setNova({ ...nova, name: e.target.value })} /></label>
            <label className="min-w-[180px] flex-1 text-[13px]">Slug<input className={`${campo} mt-1`} placeholder="Ex: futebol" value={nova.slug} onChange={(e) => setNova({ ...nova, slug: e.target.value })} /></label>
            <button type="submit" className="inline-flex h-9 items-center gap-1.5 bg-[var(--cor-principal)] px-4 text-[13px] text-white"><Save className="h-4 w-4" /> Guardar</button>
            <button type="button" onClick={() => setNova(null)} className="inline-flex h-9 items-center gap-1.5 border border-[#ccd0d4] bg-white px-4 text-[13px]"><X className="h-4 w-4" /> Cancelar</button>
          </div>
        </form>
      )}

      <div className="cartao flex flex-wrap gap-3 border border-[#ccd0d4] bg-white p-5">
        {visiveis.map((t) => (
          <div key={t.slug} className="flex items-center gap-2 rounded-full border border-[#ccd0d4] bg-[#f6f7f7] py-1 pl-3 pr-1 text-[13px] text-[#1d2327]">
            {edicao?.antigo === t.slug ? (
              <>
                <input aria-label="Nome" autoFocus className="h-7 w-32 border border-[#ccd0d4] bg-white px-2 text-[13px]" value={edicao.name} onChange={(e) => setEdicao({ ...edicao, name: e.target.value })} />
                <input aria-label="Slug" className="h-7 w-32 border border-[#ccd0d4] bg-white px-2 text-[13px]" value={edicao.slug} onChange={(e) => setEdicao({ ...edicao, slug: e.target.value })} />
                <button type="button" aria-label="Guardar" className={icone} onClick={async () => { if (await guardar(lista!.map((x) => (x.slug === edicao.antigo ? { name: edicao.name, slug: edicao.slug } : x)))) setEdicao(null); }}><Save className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label="Cancelar" className={icone} onClick={() => setEdicao(null)}><X className="h-3.5 w-3.5" /></button>
              </>
            ) : (
              <>
                <Tag className="h-3.5 w-3.5 text-[color:var(--cor-principal)]" />
                <span className="whitespace-nowrap font-semibold">{t.name}</span>
                <span className="whitespace-nowrap font-mono text-[12px] text-[#50575e]">{t.slug}</span>
                <button type="button" aria-label={`Editar ${t.name}`} className={icone} onClick={() => setEdicao({ ...t, antigo: t.slug })}><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label={`Eliminar ${t.name}`} className={icone} onClick={async () => { if ((await popup(`Eliminar a etiqueta «${t.name}»?`, undefined, "Eliminar")) !== null) void guardar(lista!.filter((x) => x.slug !== t.slug)); }}><Trash2 className="h-3.5 w-3.5" /></button>
              </>
            )}
          </div>
        ))}
        {lista && !visiveis.length && <p className="w-full py-6 text-center text-[13px] text-[#50575e]">Nenhuma etiqueta encontrada</p>}
      </div>
      {!lista && !falhou && <Spinner />}
      {lista && <p className="mt-4 text-[13px] text-[#50575e]">{visiveis.length} de {lista.length} etiquetas</p>}
    </div>
  );
}
