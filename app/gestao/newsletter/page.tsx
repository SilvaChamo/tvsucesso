'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, Eye, FileUp, Save, Send, Trash2, UserPlus, X } from 'lucide-react';
import Spinner from '@/components/Spinner';
import AdminSelect from '@/components/gestao/noticias/AdminSelect';
import NewsletterAgenda, { EmailPreview, NewsletterPreviews, type AgendaItem } from '@/components/gestao/newsletter/NewsletterAgenda';
import NewsletterAds from '@/components/gestao/newsletter/NewsletterAds';
import ContactsTable from '@/components/gestao/newsletter/ContactsTable';

type Subscriber = { id: string; email: string; created_at: string };
type SendRecord = { at: string; recipients: number; sent: number; failed: number; news: number; posts?: AgendaItem['posts']; ads?: string[] };
type Summary = { subscribers: Subscriber[]; queue: AgendaItem['posts']; schedules: AgendaItem[]; dailyAt?: string; lastSentAt: string | null; history: SendRecord[]; smtp: boolean };

const fmt = (iso: string) => new Date(iso).toLocaleString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Maputo' });
// Botões e campos desta página: 36px de altura e letra de 13px.
/** Dia da semana + data e hora (ex.: Sexta-feira, 06/11/2026, 15:51). */
const fmtDay = (iso: string) => {
  const w = new Date(iso).toLocaleDateString('pt-PT', { weekday: 'long', timeZone: 'Africa/Maputo' });
  return `${w.charAt(0).toUpperCase()}${w.slice(1)}, ${fmt(iso)}`;
};
const btn = 'flex h-9 items-center gap-2 px-4 rounded-md whitespace-nowrap text-[13px]';

export default function NewsletterPage() {
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // O aviso de sucesso desaparece sozinho (também se fecha no X).
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 12000);
    return () => clearTimeout(t);
  }, [notice]);
  const [paste, setPaste] = useState('');
  const [busy, setBusy] = useState<'import' | 'send' | null>(null);
  const [confirmSend, setConfirmSend] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'news' | 'agenda' | 'sent' | 'ads' | 'subscribers'>('news');
  const [viewAt, setViewAt] = useState<string | null>(null);
  // Vindo da lista de notícias sem envios agendados (?aba=agenda), abre logo no separador Agendamento.
  useEffect(() => {
    const abrir = () => {
      const aba = sessionStorage.getItem('nlAba') ?? new URLSearchParams(window.location.search).get('aba');
      sessionStorage.removeItem('nlAba');
      if (aba === 'agenda' || aba === 'news' || aba === 'sent' || aba === 'ads' || aba === 'subscribers') setTab(aba);
    };
    abrir();
    window.addEventListener('mq-mostrar', abrir);
    return () => window.removeEventListener('mq-mostrar', abrir);
  }, []);
  const [addOpen, setAddOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/newsletter', { credentials: 'include', cache: 'no-store' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Erro ${res.status} ao carregar a newsletter`);
      setData(body);
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Não foi possível carregar a newsletter');
    }
  };
  useEffect(() => {
    load();
  }, []);

  /** E-mails de um texto qualquer (lista colada ou ficheiro CSV/TXT): apanha tudo o que parece um endereço. */
  const emailsIn = (text: string) => text.split(/[\s,;"'<>()[\]]+/).filter((t) => t.includes('@'));

  const importEmails = async (emails: string[]) => {
    if (emails.length === 0) {
      setError('Não encontrei nenhum e-mail no texto ou no ficheiro');
      return;
    }
    setBusy('import');
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/newsletter/import', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emails }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Erro ${res.status} ao importar`);
      setNotice(`Gravados ${body.added} contactos novos na lista. ${body.duplicates} já estavam na lista${body.invalid ? ` e ${body.invalid} não eram e-mails válidos` : ''}`);
      setPaste('');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Não foi possível importar');
    } finally {
      setBusy(null);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    await importEmails(emailsIn(await file.text()));
    if (fileInput.current) fileInput.current.value = '';
  };

  const removeSend = async (at: string) => {
    setConfirmDelete(null);
    try {
      const res = await fetch('/api/admin/newsletter', { method: 'DELETE', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ at }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Erro ${res.status} ao eliminar`);
      setNotice('Newsletter eliminada da lista');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Não foi possível eliminar');
    }
  };

  const sendNow = async () => {
    setConfirmSend(false);
    setBusy('send');
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/newsletter/send', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Erro ${res.status} ao enviar`);
      setNotice(body.status === 'sent' ? `Newsletter enviada a ${body.sent} subscritores${body.failed ? ` (${body.failed} falharam)` : ''}` : body.reason || 'Nada para enviar');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Não foi possível enviar');
    } finally {
      setBusy(null);
    }
  };

  if (!data && !error) {
    return (
      <div className="flex justify-center p-10">
        <Spinner size={40} />
      </div>
    );
  }

  const pending = (data?.schedules ?? []).filter((x) => x.status === 'pending' || x.status === 'sending');
  // O envio diário é o padrão: está sempre na lista de agendamentos (20:00 de Maputo até ser mudado).
  const dailyAt = data?.dailyAt ?? '2000-01-01T18:00:00Z';
  const dailyTime = new Date(dailyAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Maputo' });
  const tabList = [
    ['news', `Notícias em fila (${data?.queue.length ?? 0})`],
    ['agenda', `Agendamento (${pending.length + 1})`],
    ['sent', `Newsletters enviados (${data?.history.length ?? 0})`],
    ['ads', 'Publicidade'],
    ['subscribers', `Lista de subscritores (${data?.subscribers.length ?? 0})`],
  ] as const;
  return (
    <div className="p-4 text-[#2c3338] md:p-6 [&_button]:rounded-md [&_input]:rounded-md">
      {error && (
        <div role="alert" className="mb-4 flex items-start justify-between gap-3 border border-red-200 border-l-4 border-l-red-600 bg-red-50 px-4 py-2 text-[13px] text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Fechar mensagem" className="shrink-0 pt-0.5 hover:text-red-900"><X className="h-4 w-4" /></button>
        </div>
      )}
      {notice && (
        <div role="status" className="mb-4 flex items-start justify-between gap-3 border border-green-200 border-l-4 border-l-green-700 bg-green-50 px-4 py-2 text-[13px] text-green-800">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Fechar mensagem" className="shrink-0 pt-0.5 hover:text-green-950"><X className="h-4 w-4" /></button>
        </div>
      )}

      {data && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              ['Subscritores', String(data.subscribers.length)],
              ['Notícias na fila', String(data.queue.length)],
              ['Último envio', data.history[0] ? fmt(data.history[0].at) : data.lastSentAt ? fmt(data.lastSentAt) : 'Ainda nenhum'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-[#ccd0d4] bg-white px-4 py-3">
                <div className="text-[12px] text-[#50575e]">{label}</div>
                <div className="mt-1 text-xl text-[#1d2327]">{value}</div>
              </div>
            ))}
          </div>

          {viewAt && data.history.find((h) => h.at === viewAt) ? (() => {
            const rec = data.history.find((h) => h.at === viewAt)!;
            const posts = rec.posts ?? [];
            return (
              <div className="rounded-lg border border-[#ccd0d4] bg-white p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] text-[#1d2327]">Newsletter enviada</h2>
                    <p className="mt-1 text-[13px] text-[#50575e]">{fmtDay(rec.at)} · {rec.news} {rec.news === 1 ? 'notícia' : 'notícias'} · Enviados: {rec.sent} de {rec.recipients} · Falhas: {rec.failed}</p>
                  </div>
                  <button onClick={() => setViewAt(null)} className={`${btn} border border-[#ccd0d4] bg-white text-[#50575e] hover:text-[#1C2E5C] max-sm:w-full max-sm:justify-center`}><ArrowLeft className="h-4 w-4" /> Voltar</button>
                </div>
                {posts.length === 0 ? (
                  <p className="rounded-lg border border-[#ccd0d4] p-6 text-center text-[13px] text-[#50575e]">O conteúdo deste envio não ficou guardado</p>
                ) : (
                  <EmailPreview item={{ id: rec.at, at: rec.at, slugs: posts.map((p) => p.slug), status: 'sent', posts }} editable={false} onRemove={() => {}} onMove={() => {}} onlyAds={rec.ads ?? []} />
                )}
              </div>
            );
          })() : (
            <>
          {/* Separadores */}
          <div className="flex items-end justify-between gap-2">
          <AdminSelect value={tab} onChange={(e) => setTab(e.target.value as 'news' | 'agenda' | 'sent' | 'ads' | 'subscribers')} className="h-11 min-w-0 flex-1 border border-[#ccd0d4] bg-white px-3 text-[13px] text-[#1d2327] focus:border-[#1C2E5C] focus:outline-none md:hidden">
            {tabList.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </AdminSelect>
          <div role="tablist" className="hidden gap-1 md:flex">
            {tabList.map(([key, label]) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`relative -mb-px h-10 whitespace-nowrap rounded-t-md border border-b-0 px-2 text-[11px] min-[1160px]:px-2.5 min-[1160px]:text-[12px] min-[1440px]:px-4 min-[1440px]:text-[14px] ${tab === key ? 'z-10 border-[#ccd0d4] bg-white text-[#1d2327]' : 'border-transparent text-[#50575e] hover:text-[#1C2E5C]'}`}
              >
                {label}
              </button>
            ))}
          </div>
          </div>

          <div className="rounded-b-lg rounded-tr-lg border border-[#ccd0d4] bg-white p-4">
          {tab === 'news' && (
            <>
          {/* Fila do dia e envios agendados: um de cada vez, escolhido nos botões */}
          <NewsletterPreviews schedules={data.schedules} subscribers={data.subscribers.length} smtp={data.smtp} onChange={load} setNotice={setNotice} setError={setError} daily={{ label: `Envio diário · ${dailyTime}`, news: data.queue.length, content: (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-end gap-3 max-sm:flex-col max-sm:items-stretch">
              {data.queue.length > 0 && <h3 className="mr-auto font-normal text-[#1d2327] max-sm:mr-0"><span className="font-bold max-sm:block">Fila para o envio das {dailyTime}:</span> <span className="max-sm:block">{data.queue.length} {data.queue.length === 1 ? 'notícia' : 'notícias'}</span></h3>}
              {confirmSend ? (
                <div className="flex items-center gap-2 text-[13px]">
                  <span>Enviar já a {data.subscribers.length} subscritores?</span>
                  <button onClick={sendNow} className={`${btn} bg-[#1C2E5C] text-white`}>Sim, enviar</button>
                  <button onClick={() => setConfirmSend(false)} className={`${btn} border border-[#ccd0d4] bg-white hover:text-[#1C2E5C]`}>Cancelar</button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmSend(true)}
                  disabled={busy !== null || data.queue.length === 0 || data.subscribers.length === 0 || !data.smtp}
                  className={`${btn} justify-center border border-[#ccd0d4] bg-white hover:text-[#1C2E5C] disabled:opacity-50 max-sm:w-full max-sm:border-[#1C2E5C] max-sm:bg-[#1C2E5C] max-sm:text-white max-sm:hover:text-white`}
                >
                  <Send className="h-4 w-4" /> {busy === 'send' ? 'A enviar...' : 'Enviar agora'}
                </button>
              )}
            </div>
            {data.queue.length === 0 ? (
              <div className="rounded-lg border border-[#ccd0d4] bg-white p-6 text-center text-[13px] text-[#50575e]">Sem notícias novas desde o último envio</div>
            ) : (
              <EmailPreview item={{ id: 'fila', at: '', slugs: data.queue.map((n) => n.slug), status: 'pending', posts: data.queue }} editable={false} onRemove={() => {}} onMove={() => {}} />
            )}
          </div>
          ) }} />

            </>
          )}

          {tab === 'sent' && (
            data.history.length === 0 ? (
              <div className="rounded-lg border border-[#ccd0d4] bg-white p-6 text-center text-[13px] text-[#50575e]">Ainda não foi enviada nenhuma newsletter</div>
            ) : (
              <ul className="space-y-3">
                {data.history.map((h) => (
                  <li key={h.at} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border border-[#ccd0d4] bg-white p-4 text-[13px]">
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="text-[15px] text-[#1d2327]">{fmtDay(h.at)}</span>
                      <span className="text-[#50575e]">{h.news} {h.news === 1 ? 'notícia' : 'notícias'}</span>
                      <span className="text-[#50575e]">Enviados: {h.sent} de {h.recipients}</span>
                      <span className={h.failed > 0 ? 'text-[#d63638]' : 'text-[#50575e]'}>Falhas: {h.failed}</span>
                    </div>
                    <div className="flex items-center gap-2 max-sm:w-full max-sm:flex-wrap">
                      <button onClick={() => setViewAt(h.at)} className={`${btn} border border-[#ccd0d4] bg-white text-[#50575e] hover:text-[#1C2E5C] max-sm:flex-1 max-sm:justify-center`}>
                        <Eye className="h-4 w-4" /> Ver
                      </button>
                      {confirmDelete === `send:${h.at}` ? (
                        <>
                          <button onClick={() => removeSend(h.at)} className={`${btn} bg-[#d63638] text-white max-sm:flex-1 max-sm:justify-center`}>Sim, eliminar</button>
                          <button onClick={() => setConfirmDelete(null)} className={`${btn} border border-[#ccd0d4] bg-white hover:text-[#1C2E5C] max-sm:flex-1 max-sm:justify-center`}>Cancelar</button>
                        </>
                      ) : (
                        <button onClick={() => setConfirmDelete(`send:${h.at}`)} className={`${btn} border border-[#ccd0d4] bg-white text-red-600 hover:text-[#1C2E5C] max-sm:flex-1 max-sm:justify-center`}>
                          <Trash2 className="h-4 w-4" /> Eliminar
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )
          )}

          {tab === 'agenda' && (
            <NewsletterAgenda dailyAt={dailyAt} schedules={data.schedules} subscribers={data.subscribers.length} smtp={data.smtp} onChange={load} setNotice={setNotice} setError={setError} />
          )}

          {tab === 'ads' && <NewsletterAds setNotice={setNotice} setError={setError} />}

          {tab === 'subscribers' && (
            <>
          {/* Adicionar contactos: abre ao carregar no botão, em cima à direita */}
          {addOpen && (
            <div className="mb-4 rounded-lg border border-[#ccd0d4] bg-[#f6f7f7] p-4">
              <label className="mb-1 block text-[13px] font-medium text-[#1d2327]">Cole os e-mails ou escolha um ficheiro CSV ou TXT</label>
              <textarea
                rows={3}
                value={paste}
                onChange={(e) => setPaste(e.target.value)}
                placeholder="nome@exemplo.com, outro@exemplo.com..."
                className="w-full min-h-9 resize-y rounded-md border border-[#ccd0d4] bg-white px-3 py-2 text-[13px] leading-5"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button onClick={() => importEmails(emailsIn(paste))} disabled={busy !== null || !paste.trim()} className={`${btn} bg-[#1C2E5C] text-white disabled:opacity-50`}>
                  <Save className="h-4 w-4" /> {busy === 'import' ? 'A gravar...' : 'Gravar'}
                </button>
                <input ref={fileInput} type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                <button onClick={() => fileInput.current?.click()} disabled={busy !== null} className={`${btn} border border-[#ccd0d4] bg-white hover:text-[#1C2E5C] disabled:opacity-50`}>
                  <FileUp className="h-4 w-4" /> Escolher ficheiro
                </button>
                <button onClick={() => setAddOpen(false)} className={`${btn} border border-[#ccd0d4] bg-white hover:text-[#1C2E5C]`}>Cancelar</button>
              </div>
            </div>
          )}

          {/* Subscritores */}
          <div className="mb-6">
            {/* Pesquisa, exportações e, no fim, o botão de adicionar, numa só linha, com a mesma altura (ec-media-ctl) e letra menor no telemóvel */}
            <div className="ec-media-ctl mb-3 flex items-center gap-1 sm:gap-2">
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Pesquisar..." aria-label="Pesquisar e-mail" className="h-9 min-w-0 flex-1 rounded-md border border-[#ccd0d4] bg-white px-2 text-[11px] sm:px-3 sm:text-[13px] md:max-w-80" />
              <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
                {[
                  ['csv', 'CSV', '(Excel)'],
                  ['txt', 'TXT', ''],
                  ['json', 'JSON', ''],
                ].map(([format, label, extra]) => (
                  <a key={format} href={`/api/admin/newsletter/export?format=${format}`} className="flex h-9 items-center gap-1 whitespace-nowrap rounded-md border border-[#ccd0d4] bg-white px-1.5 text-[11px] hover:text-[#1C2E5C] sm:gap-2 sm:px-3 sm:text-[12px] lg:px-4 lg:text-[13px]">
                    <Download className="h-4 w-4 max-sm:hidden" /> {label}{extra && <span className="max-lg:hidden">{extra}</span>}
                  </a>
                ))}
                <button onClick={() => setAddOpen((v) => !v)} aria-expanded={addOpen} aria-label={addOpen ? 'Fechar' : 'Adicionar contactos'} title={addOpen ? 'Fechar' : 'Adicionar contactos'} className={`${btn} shrink-0 justify-center bg-[#1C2E5C] text-white max-md:w-9 max-md:px-0`}>
                  {addOpen ? <X className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />} <span className="max-md:hidden">{addOpen ? 'Fechar' : 'Adicionar contactos'}</span>
                </button>
              </div>
            </div>
            <ContactsTable subscribers={data.subscribers} search={search} onChange={load} setError={setError} />
          </div>

            </>
          )}
          </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
