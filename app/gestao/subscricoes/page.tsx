'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MobileSelect from '@/components/gestao/arquivo/MobileSelect';
import { Check, X } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { popup } from '@/lib/popup';
import { dataEmTexto, precoEmTexto, subscricaoActiva, type Pedido, type Subscricao } from '@/lib/assinaturas-types';

type Assinante = { id: string; name: string; email: string; sub: Subscricao; active: boolean };
type Aba = 'pendente' | 'tratados' | 'assinantes';

const btn = 'flex h-9 items-center justify-center gap-1 whitespace-nowrap rounded-md px-3 text-[13px] disabled:opacity-50';
const vazio = 'border border-[#ccd0d4] bg-white p-6 text-center text-[13px] text-[#50575e]';

/** Pedidos de subscrição dos leitores e lista de assinantes */
export default function SubscricoesPage() {
  const router = useRouter();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [assinantes, setAssinantes] = useState<Assinante[]>([]);
  const [aba, setAba] = useState<Aba>('pendente');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/subscricoes', { cache: 'no-store' });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Erro ao carregar');
      setPedidos(d.pedidos);
      setAssinantes(d.assinantes);
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    carregar();
    window.addEventListener('mq-mostrar', carregar);
    return () => window.removeEventListener('mq-mostrar', carregar);
  }, [carregar]);

  async function acao(corpo: Record<string, string>) {
    setBusy(true);
    setErro('');
    try {
      const res = await fetch('/api/admin/subscricoes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Erro');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro');
    } finally {
      setBusy(false);
    }
  }

  const rejeitar = async (id: string) => {
    const note = await popup('Motivo (opcional, o leitor vê)', '', 'Rejeitar');
    if (note !== null) acao({ action: 'rejeitar', id, note });
  };
  const revogar = async (a: Assinante) => {
    if ((await popup(`Retirar a subscrição de ${a.name}?`, undefined, 'Retirar')) !== null) acao({ action: 'revogar', userId: a.id });
  };

  const pendentes = pedidos.filter((p) => p.status === 'pendente');
  const tratados = pedidos.filter((p) => p.status !== 'pendente');
  const abas: { k: Aba; t: string; n: number }[] = [
    { k: 'pendente', t: 'Por tratar', n: pendentes.length },
    { k: 'tratados', t: 'Tratados', n: tratados.length },
    { k: 'assinantes', t: 'Assinantes', n: assinantes.length },
  ];
  const lista = aba === 'pendente' ? pendentes : tratados;

  return (
    <div className="p-4 text-[#2c3338] md:p-6">
      {/* no telemóvel os separadores juntam-se num selector, como na Multimédia */}
      <MobileSelect
        value={aba}
        onChange={(v) => { if (v.startsWith('/')) router.push(v); else setAba(v as Aba); }}
        options={[...abas.map((a) => ({ value: a.k, label: `${a.t} (${a.n})` })), { value: '/gestao/subscricoes/planos', label: 'Planos e pagamento' }, { value: '/gestao/subscricoes/exclusivas', label: 'Notícias exclusivas' }]}
        ariaLabel="Secção das assinaturas"
        className="mb-3 md:hidden"
      />
      <div className="mb-3 hidden flex-wrap items-center gap-2 md:flex">
        {abas.map((a) => (
          <button key={a.k} onClick={() => setAba(a.k)} className={`separador-tab ${btn} ${aba === a.k ? 'bg-[#1C2E5C] text-white' : 'border border-[#ccd0d4] bg-white hover:bg-[#f6f7f7]'}`}>{a.t} ({a.n})</button>
        ))}
        <span className="flex-1" />
        <Link href="/gestao/subscricoes/planos" className={`${btn} border border-[#ccd0d4] bg-white hover:text-[#1C2E5C]`}>Planos e pagamento</Link>
        <Link href="/gestao/subscricoes/exclusivas" className={`${btn} border border-[#ccd0d4] bg-white hover:text-[#1C2E5C]`}>Notícias exclusivas</Link>
      </div>
      {erro && <p role="alert" className="mb-4 border-l-4 border-[#d63638] bg-[#fcf0f1] px-3 py-2 text-[13px]">{erro}</p>}
      {loading ? (
        <div className="flex justify-center p-10"><Spinner size={40} /></div>
      ) : aba === 'assinantes' ? (
        assinantes.length === 0 ? <p className={vazio}>Ainda não há assinantes</p> : (
          <ul>
            {assinantes.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 border border-b-0 border-[#ccd0d4] bg-white p-3 text-[13px] last:border-b even:bg-[#f6f7f7]">
                <div className="min-w-0"><b>{a.name}</b> <span className="break-all text-[#50575e]">{a.email}</span><br /><span className="text-[12px] text-[#50575e]">{a.sub.planName} · {subscricaoActiva(a.sub) ? 'activa até' : 'terminou a'} {dataEmTexto(a.sub.until)}</span></div>
                <button disabled={busy} onClick={() => revogar(a)} className={`${btn} border border-[#ccd0d4] bg-white text-[#d63638]`}>Retirar acesso</button>
              </li>
            ))}
          </ul>
        )
      ) : lista.length === 0 ? (
        <p className={vazio}>{aba === 'pendente' ? 'Não há pedidos a aguardar' : 'Ainda não há pedidos tratados'}</p>
      ) : (
        <ul>
          {lista.map((p) => (
            <li key={p.id} className="flex flex-wrap items-start justify-between gap-3 border border-b-0 border-[#ccd0d4] bg-white p-3 text-[13px] last:border-b even:bg-[#f6f7f7]">
              <div className="min-w-0">
                <b>{p.name}</b> <span className="break-all text-[#50575e]">{p.email}</span>
                <div className="mt-1">{p.planName} · {precoEmTexto({ price: p.price, months: p.months })}</div>
                <div className="mt-1 text-[12px] text-[#50575e]">Referência: <b>{p.reference}</b> · pedido a {dataEmTexto(p.createdAt)}{p.decidedAt ? ` · ${p.status} a ${dataEmTexto(p.decidedAt)}` : ''}</div>
                {p.note && <div className="mt-1 text-[12px] text-[#d63638]">Motivo: {p.note}</div>}
              </div>
              {p.status === 'pendente' ? (
                <div className="flex gap-2">
                  <button disabled={busy} onClick={() => acao({ action: 'aprovar', id: p.id })} className={`${btn} bg-[#1C2E5C] text-white`}><Check className="h-4 w-4" /> Aprovar</button>
                  <button disabled={busy} onClick={() => rejeitar(p.id)} className={`${btn} border border-[#ccd0d4] bg-white text-[#d63638]`}><X className="h-4 w-4" /> Rejeitar</button>
                </div>
              ) : (
                <span className={p.status === 'aprovado' ? 'text-green-800' : 'text-[#d63638]'}>{p.status === 'aprovado' ? 'Aprovado' : 'Rejeitado'}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
