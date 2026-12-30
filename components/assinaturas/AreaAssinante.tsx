'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { dataEmTexto, diasAte, type Exclusiva, type Pedido } from '@/lib/assinaturas-types';
import { botao, caixa, contorno, titulo } from './estilo';
import Spinner from '@/components/Spinner';

type Estado = {
  user: { name: string; email: string; redaccao: boolean };
  subscription: { planName: string; until: string; active: boolean } | null;
  pedido: Pedido | null;
  exclusivas: Exclusiva[];
};

/** Área de assinantes: estado da subscrição, pedido e notícias exclusivas */
export default function AreaAssinante() {
  const [e, setE] = useState<Estado | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/assinatura', { cache: 'no-store' });
        if (res.status === 401) return window.location.replace(`/registo?next=${encodeURIComponent('/assinante')}`);
        const d = await res.json();
        if (!res.ok) throw new Error(d.error);
        setE(d);
      } catch (err) {
        setErro(err instanceof Error ? err.message : 'Erro ao carregar a sua área');
      }
    })();
  }, []);

  async function sair() {
    await fetch('/api/assinatura/conta', { method: 'DELETE' }).catch(() => {});
    window.location.assign('/');
  }

  if (!e) return erro ? <div className={caixa}><p className="text-sm text-navy-900/55">{erro}</p></div> : <Spinner />;

  const sub = e.subscription;
  const activa = !!sub?.active;
  const faltam = sub ? diasAte(sub.until) : 0;
  const pendente = e.pedido?.status === 'pendente' ? e.pedido : null;
  const recusado = e.pedido?.status === 'rejeitado' ? e.pedido : null;
  const { redaccao } = e.user;

  return (
    <>
      <div className={`${caixa} flex flex-wrap items-center justify-between gap-3`}>
        <div className="min-w-0">
          <h1 className={titulo}>Olá, {e.user.name}</h1>
          <p className="break-all text-xs text-navy-900/55">{e.user.email}</p>
        </div>
        {redaccao ? <Link href="/#producao/subscricoes" className={contorno}>Ir para o painel</Link> : <button onClick={sair} className={contorno}>Terminar sessão</button>}
      </div>

      <div className={caixa}>
        <h2 className={titulo}>A sua subscrição</h2>
        <p className="mt-2 text-sm text-navy-900/80">
          {redaccao ? 'Faz parte da redacção: lê todas as notícias exclusivas'
            : activa && sub ? <><b>{sub.planName}</b> · activa até <b>{dataEmTexto(sub.until)}</b></>
            : sub ? <>A subscrição <b>{sub.planName}</b> terminou a {dataEmTexto(sub.until)}</>
            : 'Ainda não tem subscrição'}
        </p>
        {activa && faltam <= 7 && <p className="mt-2 border-l-4 border-amber-500 bg-amber-50 px-3 py-2 text-xs">A subscrição termina {faltam <= 1 ? 'amanhã' : `em ${faltam} dias`}</p>}
        {pendente && <p className="mt-3 border-l-4 border-sky bg-cream px-3 py-2 text-xs">Pedido de <b>{pendente.planName}</b> (referência {pendente.reference}): a confirmar o pagamento</p>}
        {recusado && <p className="mt-3 border-l-4 border-red-600 bg-red-50 px-3 py-2 text-xs">O último pedido ({recusado.planName}) não foi aceite{recusado.note ? `: ${recusado.note}` : ''}</p>}
        {!redaccao && !pendente && <Link href="/planos" className={`${botao} mt-4 w-fit`}>{activa ? 'Renovar' : 'Ver planos'}</Link>}
      </div>

      <div className={caixa}>
        <h2 className={titulo}>Notícias exclusivas</h2>
        {e.exclusivas.length === 0 ? (
          <p className="mt-2 text-xs text-navy-900/70">Ainda não há notícias exclusivas publicadas</p>
        ) : (
          <ul className="mt-2">
            {e.exclusivas.map((x) => (
              <li key={x.slug} className="border-b border-navy-100 py-2.5 last:border-0">
                <Link href={`/noticias/${x.slug}`} className="titulo-noticia block font-bold uppercase text-navy-900 hover:text-crimson">{x.title}</Link>
                <span className="text-[10px] text-navy-900/55">{x.date}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
