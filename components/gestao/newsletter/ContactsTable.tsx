'use client';

import { Fragment, useEffect, useState } from 'react';
import { MailCheck, MessageSquare, Send, Trash2 } from 'lucide-react';
import Paginacao from '@/components/gestao/Paginacao';
import type { Contacto } from '@/lib/contactos';
import Spinner from '@/components/Spinner';

type Subscriber = { id: string; email: string; created_at: string };
const PAGE_SIZE = 50;
const icon = 'inline-flex h-9 w-9 items-center justify-center rounded hover:text-[#1C2E5C] disabled:opacity-50';
const yesNo = (v: boolean | null | undefined) => (v == null ? '—' : v ? 'Sim' : 'Não');
const exists = { sim: 'Sim', nao: 'Não', incerto: 'Por confirmar' } as const;

/** Lista de leitores: os subscritores e os contactos de campanha ainda por receber, com o relatório de cada um. */
export default function ContactsTable({ subscribers, search, onChange, setError }: { subscribers: Subscriber[]; search: string; onChange: () => void; setError: (e: string | null) => void }) {
  const [contacts, setContacts] = useState<Contacto[]>([]);
  const [checked, setChecked] = useState<Record<string, Contacto['existe']>>({});
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const call = async (method: string, body?: object) => {
    const res = await fetch('/api/admin/newsletter/contactos', { method, credentials: 'include', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Erro ${res.status}`);
    return data;
  };
  const run = async (key: string, task: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível concluir');
    } finally {
      setBusy(null);
    }
  };
  const load = () => run('load', async () => setContacts((await call('GET')).contacts ?? []));
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    setPage(1);
    setSelected([]);
  }, [search]);
  const toggle = (emails: string[], on: boolean) => {
    setConfirm(null);
    setSelected((l) => (on ? [...new Set([...l, ...emails])] : l.filter((e) => !emails.includes(e))));
  };
  const verify = (emails: string[], key: string) =>
    run(key, async () => {
      for (const email of emails) {
        const r = await call('POST', { action: 'verificar', email });
        setChecked((m) => ({ ...m, [email]: r.existe }));
      }
    });
  const remove = (emails: string[], key: string) =>
    run(key, async () => {
      await call('DELETE', { emails });
      setContacts((l) => l.filter((x) => !emails.includes(x.email)));
      setSelected((l) => l.filter((e) => !emails.includes(e)));
      onChange();
    });

  const since = new Map(subscribers.map((s) => [s.email, s.created_at]));
  const byEmail = new Map(contacts.map((c) => [c.email, c]));
  const listed = new Set(subscribers.map((s) => s.email));
  const rows = [...subscribers.map((s) => s.email), ...contacts.filter((c) => !listed.has(c.email) && !c.cancelou).map((c) => c.email)];
  const q = search.trim().toLowerCase();
  const filtered = rows.filter((e) => !q || e.includes(q));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <>
      {busy === 'load' && <Spinner />}
      {selected.length > 0 && (
        <div className="mb-3 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-[13px]">
          <span className="text-[#50575e]">Seleccionados: {selected.length}</span>
          {confirm === 'bulk' ? (
            <>
              <span>Eliminar?</span>
              <button onClick={() => { setConfirm(null); remove(selected, 'bulk'); }} className="h-9 rounded-md border border-[#ccd0d4] bg-white px-3 text-red-600">Sim</button>
              <button onClick={() => setConfirm(null)} className="h-9 rounded-md border border-[#ccd0d4] bg-white px-3">Não</button>
            </>
          ) : (
            <>
              <button onClick={() => verify(selected, 'bulk')} disabled={busy !== null} className="flex h-9 items-center gap-2 rounded-md border border-[#ccd0d4] bg-white px-3 disabled:opacity-50">
                <MailCheck className="h-4 w-4" /> {busy === 'bulk' ? 'Aguarde...' : 'Verificar'}
              </button>
              <button onClick={() => setConfirm('bulk')} disabled={busy !== null} className="flex h-9 items-center gap-2 rounded-md border border-[#ccd0d4] bg-white px-3 text-red-600 disabled:opacity-50">
                <Trash2 className="h-4 w-4" /> Eliminar
              </button>
            </>
          )}
        </div>
      )}
      <div className="overflow-x-auto rounded-lg border border-[#ccd0d4] bg-white">
        <table className="w-full border-collapse whitespace-nowrap text-[13px]">
          <thead>
            <tr className="border-b border-[#ccd0d4] bg-[#f6f7f7] text-left text-[15px] font-bold">
              <th className="w-10 p-4">
                <input type="checkbox" checked={visible.length > 0 && visible.every((e) => selected.includes(e))} onChange={(ev) => toggle(visible, ev.target.checked)} aria-label="Seleccionar todos os desta página" className="accent-[#1C2E5C]" />
              </th>
              {['E-mail', 'Subscrito em', 'Existe', 'Entregue', 'Lido', 'Respondeu'].map((h) => <th key={h} className="p-4">{h}</th>)}
              <th className="p-4 text-right">Acções</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && <tr><td colSpan={8} className="p-4 text-center text-[#50575e]">Ainda não há subscritores</td></tr>}
            {visible.map((email, idx) => {
              const c = byEmail.get(email);
              const e = checked[email] ?? c?.existe;
              return (
                <Fragment key={email}>
                  <tr className={`border-b border-[#f0f0f1] ${idx % 2 === 0 ? 'bg-white' : 'bg-[#f9f9f9]'}`}>
                    <td className="px-4 py-1.5">
                      <input type="checkbox" checked={selected.includes(email)} onChange={(ev) => toggle([email], ev.target.checked)} aria-label={`Seleccionar ${email}`} className="accent-[#1C2E5C]" />
                    </td>
                    <td className="px-4 py-1.5 text-[#1d2327]">{email}</td>
                    <td className="px-4 py-1.5 text-[#50575e]">{since.has(email) ? new Date(since.get(email)!).toLocaleDateString('pt-PT', { timeZone: 'Africa/Maputo' }) : '—'}</td>
                    <td className={`px-4 py-1.5 ${e === 'nao' ? 'text-red-600' : 'text-[#50575e]'}`}>{e ? exists[e] : '—'}</td>
                    <td className="px-4 py-1.5 text-[#50575e]">{c && !c.enviado ? 'Por enviar' : yesNo(c?.entregue)}</td>
                    <td className="px-4 py-1.5 text-[#50575e]">{c?.enviado ? yesNo(c.lido) : '—'}</td>
                    <td className="px-4 py-1.5 text-[#50575e]">
                      {c?.resposta ? (
                        <button onClick={() => { setOpen(open === email ? null : email); setReply(''); }} aria-expanded={open === email} aria-label={`Ver a resposta de ${email}`} title="Ver a resposta" className={`${icon} text-[#1C2E5C]`}>
                          <MessageSquare className="h-4 w-4" />
                        </button>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-1.5 text-right">
                      {confirm === email ? (
                        <span className="inline-flex items-center gap-2 text-[12px]">
                          Eliminar?
                          <button onClick={() => { setConfirm(null); remove([email], email); }} className="h-9 rounded px-2 text-red-600">Sim</button>
                          <button onClick={() => setConfirm(null)} className="h-9 rounded px-2 text-[#50575e]">Não</button>
                        </span>
                      ) : (
                        <>
                          <button onClick={() => verify([email], email)} disabled={busy !== null} aria-label={`Verificar ${email}`} title="Verificar se o e-mail existe" className={`${icon} text-[#50575e]`}>
                            <MailCheck className={`h-4 w-4 ${busy === email ? 'animate-pulse' : ''}`} />
                          </button>
                          <button onClick={() => setConfirm(email)} aria-label={`Eliminar ${email}`} title="Eliminar" className={`${icon} text-red-600`}>
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                  {open === email && c?.resposta && (
                    <tr className="border-b border-[#f0f0f1]">
                      <td colSpan={8} className="whitespace-normal p-4">
                        <div className="max-w-xl">
                          <p className="text-[#1d2327]">{c.resposta.assunto}</p>
                          <p className="mt-2 whitespace-pre-wrap text-[#50575e]">{c.resposta.texto || 'Sem texto'}</p>
                          <textarea rows={4} value={reply} onChange={(ev) => setReply(ev.target.value)} placeholder="Escreva a resposta..." aria-label="Resposta" className="mt-3 w-full rounded-md border border-[#ccd0d4] bg-white px-3 py-2 text-[13px]" />
                          <button onClick={() => run(email, async () => { await call('POST', { action: 'responder', email, text: reply }); setOpen(null); })} disabled={busy !== null || !reply.trim()} className="mt-2 flex h-9 items-center gap-2 rounded-md bg-[#1C2E5C] px-4 text-[13px] text-white disabled:opacity-50">
                            <Send className="h-4 w-4" /> Responder
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <Paginacao page={current} pages={pages} total={filtered.length} unit="subscritores" onPage={setPage} />
    </>
  );
}
