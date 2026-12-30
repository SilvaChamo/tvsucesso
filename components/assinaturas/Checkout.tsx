'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { precoEmTexto, type Pedido, type Plano } from '@/lib/assinaturas-types';
import { botao, caixa, campo, contorno, titulo } from './estilo';
import Spinner from '@/components/Spinner';

type Estado = { user: { name: string; redaccao: boolean }; pedido: Pedido | null; plans: Plano[]; payment: string };

/** Pagamento de um plano: resumo, instruções, referência e envio do pedido */
export default function Checkout({ planoId }: { planoId: string }) {
  const [e, setE] = useState<Estado | null>(null);
  const [erro, setErro] = useState('');
  const [referencia, setReferencia] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState<string>();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/assinatura', { cache: 'no-store' });
        if (res.status === 401) return window.location.replace(`/registo?next=${encodeURIComponent(`/checkout?plano=${planoId}`)}`);
        const d = await res.json();
        if (!res.ok) throw new Error(d.error);
        if (!d.plans.some((p: Plano) => p.id === planoId && p.price != null)) return window.location.replace('/planos');
        setE(d);
      } catch (err) {
        setErro(err instanceof Error ? err.message : 'Erro ao carregar o pagamento');
      }
    })();
  }, [planoId]);

  async function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    setEnviando(true);
    setErro('');
    try {
      const res = await fetch('/api/assinatura', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ planId: planoId, reference: referencia }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Não foi possível enviar o pedido');
      setEnviado(referencia);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível enviar o pedido');
    } finally {
      setEnviando(false);
    }
  }

  if (!e) return erro ? <div className={caixa}><p className="text-sm text-navy-900/55">{erro}</p></div> : <Spinner />;

  const plano = e.plans.find((p) => p.id === planoId)!;
  const pendente = e.pedido?.status === 'pendente' ? e.pedido : null;

  if (enviado || pendente || e.user.redaccao) {
    return (
      <div className={caixa}>
        <h1 className={titulo}>{e.user.redaccao ? 'Não precisa de subscrição' : 'Pedido recebido'}</h1>
        <p className="mt-2 text-sm text-navy-900/80">
          {e.user.redaccao ? 'Faz parte da redacção e já lê todas as notícias exclusivas' : <>Recebemos o seu pedido com a referência <b>{enviado ?? pendente!.reference}</b>. Assim que confirmarmos o pagamento, a subscrição fica activa</>}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/assinante" className={botao}>A minha área</Link>
          <Link href="/" className={contorno}>Página inicial</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-5">
      <div className={caixa}>
        <h1 className={titulo}>{plano.name}</h1>
        <p className="mt-2 text-base font-bold text-navy-900">{precoEmTexto(plano)}</p>
        <ul className="mt-3 space-y-1.5 text-xs">{plano.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
        <Link href="/planos" className="mt-3 inline-block text-xs font-semibold text-crimson hover:underline">Escolher outro plano</Link>
      </div>
      <div className={caixa}>
        <h2 className={titulo}>Como pagar</h2>
        <p className="mt-2 whitespace-pre-line text-sm text-navy-900/80">{e.payment || 'As instruções de pagamento serão indicadas em breve'}</p>
        <label className="mt-4 block text-xs font-semibold text-navy-900">
          Referência do pagamento
          <input value={referencia} onChange={(ev) => setReferencia(ev.target.value)} maxLength={80} required minLength={3} placeholder="Ex.: código M-Pesa" className={`${campo} mt-1 font-normal`} />
        </label>
        {erro && <p role="alert" className="mt-3 text-xs text-red-600">{erro}</p>}
        <button disabled={enviando} className={`${botao} mt-4`}>{enviando ? 'A enviar…' : 'Confirmar pedido'}</button>
      </div>
    </form>
  );
}
