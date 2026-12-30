'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { popup } from '@/lib/popup';

type Denuncia = { id: string; assunto: string; local: string; contacto: string; notas: string; data: string; estado: 'nova' | 'pauta' | 'coberta' };

const ESTADOS = { nova: 'Nova', pauta: 'Na pauta', coberta: 'Coberta' };
const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Maputo' });

/** Denúncias recebidas para cobertura e a pauta jornalística de cada dia */
export default function DenunciasPage() {
  const [items, setItems] = useState<Denuncia[] | null>(null);
  const [erro, setErro] = useState('');
  const [vista, setVista] = useState<'hoje' | 'todas'>('hoje');
  const janela = useRef<HTMLDialogElement>(null);

  const carregar = useCallback(async () => {
    const res = await fetch('/api/admin/denuncias', { cache: 'no-store' });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return setErro(d.error || 'Não foi possível carregar');
    setErro('');
    setItems(d.items);
  }, []);
  useEffect(() => { void carregar(); }, [carregar]);

  const enviar = async (method: string, corpo: object) => {
    const res = await fetch('/api/admin/denuncias', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    if (!res.ok) return setErro((await res.json().catch(() => ({}))).error || 'Não foi possível guardar');
    await carregar();
    return true;
  };

  const visiveis = (items ?? []).filter((d) => vista === 'todas' || d.data === hoje());
  const botao = (on: boolean) => `h-8 whitespace-nowrap rounded-md border px-4 text-[13px] font-medium ${on ? 'border-[#1C2E5C] bg-[#1C2E5C] text-white' : 'border-[#ccd0d4] bg-white text-[#50575e] hover:bg-[#f6f7f7]'}`;
  const campo = 'mt-1 w-full px-3 text-[13px]';

  return (
    <div className="ec-admin p-4 text-[#2c3338] md:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={vista === 'hoje'} onClick={() => setVista('hoje')} className={botao(vista === 'hoje')}>Pauta de hoje</button>
        <button type="button" aria-pressed={vista === 'todas'} onClick={() => setVista('todas')} className={botao(vista === 'todas')}>Todas</button>
        <button type="button" onClick={() => janela.current?.showModal()} className={`${botao(false)} ml-auto flex items-center gap-1.5`}><Plus className="h-4 w-4" /> Nova denúncia</button>
      </div>
      {erro && <p role="alert" className="mb-3 border-l-4 border-[#d63638] bg-[#fcf0f1] px-3 py-2 text-[13px]">{erro}</p>}
      {!items ? (
        !erro && <div className="flex justify-center p-10"><Spinner size={40} /></div>
      ) : visiveis.length === 0 ? (
        <p className="border border-[#ccd0d4] bg-white p-6 text-center text-[13px] text-[#50575e]">{vista === 'hoje' ? 'Nada na pauta de hoje' : 'Ainda não há denúncias'}</p>
      ) : (
        <ul className="border border-[#ccd0d4] bg-white">
          {visiveis.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 border-b border-[#f0f0f1] px-3 py-2.5 text-[13px] last:border-0 even:bg-[#f6f7f7]">
              <div className="min-w-0 flex-1 basis-56">
                <b className="break-words">{d.assunto}</b>
                <div className="text-[11px] text-[#50575e]">{[d.data.split('-').reverse().join('/'), d.local, d.contacto].filter(Boolean).join(' · ')}</div>
                {d.notas && <div className="whitespace-pre-line break-words text-[12px] text-[#50575e]">{d.notas}</div>}
              </div>
              <select aria-label="Estado" value={d.estado} onChange={(e) => void enviar('PATCH', { id: d.id, estado: e.target.value })} className="h-8 border border-[#ccd0d4] bg-white px-2 text-[12px]">
                {Object.entries(ESTADOS).map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
              </select>
              <button type="button" aria-label="Eliminar" title="Eliminar" onClick={async () => { if ((await popup('Eliminar esta denúncia?', undefined, 'Eliminar')) !== null) void enviar('DELETE', { id: d.id }); }} className="flex h-8 w-8 items-center justify-center text-[#d63638]"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}

      <dialog ref={janela} className="popup-escuro w-[min(440px,calc(100vw-24px))] p-5">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            if (await enviar('POST', Object.fromEntries(new FormData(form)))) {
              form.reset();
              janela.current?.close();
            }
          }}
          className="space-y-3 text-[12px]"
        >
          <h3 className="text-[16px] font-bold">Nova denúncia</h3>
          <label className="block">Assunto<input name="assunto" required maxLength={200} placeholder="O que aconteceu" className={`${campo} h-9`} /></label>
          <label className="block">Local<input name="local" maxLength={200} placeholder="Bairro e cidade" className={`${campo} h-9`} /></label>
          <label className="block">Contacto<input name="contacto" maxLength={120} placeholder="Nome e telefone de quem denunciou" className={`${campo} h-9`} /></label>
          <label className="block">Data da cobertura<input name="data" type="date" required defaultValue={hoje()} className={`${campo} h-9`} /></label>
          <label className="block">Notas<textarea name="notas" rows={3} maxLength={2000} placeholder="Detalhes para a equipa" className={`${campo} py-2`} /></label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => janela.current?.close()} className="h-9 rounded-md border border-[#ccd0d4] bg-white px-4">Cancelar</button>
            <button type="submit" className="h-9 rounded-md bg-[var(--cor-principal)] px-4 font-semibold text-white">Guardar</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
