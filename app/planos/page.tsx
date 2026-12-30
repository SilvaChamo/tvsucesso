import "../globals.css";
import type { Metadata } from 'next';
import Link from 'next/link';
import Pagina from '@/components/assinaturas/Pagina';
import { botao, caixa, titulo } from '@/components/assinaturas/estilo';
import { loadPlanos } from '@/lib/leitores';
import { precoEmTexto } from '@/lib/assinaturas-types';

export const metadata: Metadata = { title: 'Planos | TV Sucesso' };
export const dynamic = 'force-dynamic';

export default async function Planos() {
  const { plans } = await loadPlanos();
  const cartoes = [
    { id: 'leitor', nome: 'Leitor', para: 'Para acompanhar o dia a dia', preco: 'Grátis', itens: ['Notícias do dia', 'Newsletter'], acao: 'Criar conta', href: '/registo' as string | undefined },
    ...plans.filter((p) => p.active).map((p) => ({ id: p.id, nome: p.name, para: p.description, preco: precoEmTexto(p), itens: p.features, acao: p.price == null ? 'Brevemente' : 'Assinar', href: p.price == null ? undefined : `/checkout?plano=${encodeURIComponent(p.id)}` })),
    { id: 'empresarial', nome: 'Empresarial', para: 'Para equipas e empresas', preco: 'Sob consulta', itens: ['Vários leitores'], acao: 'Falar connosco', href: 'mailto:info@tvsucesso.co.mz' },
  ];
  return (
    <Pagina larga>
      <h1 className={titulo}>Escolha como quer acompanhar a TV Sucesso</h1>
      <p className="text-sm text-navy-900/70">Quem assina lê as notícias exclusivas</p>
      <div className="grid gap-5 sm:grid-cols-2">
        {cartoes.map((p) => (
          <article key={p.id} className={`${caixa} flex flex-col`}>
            <h2 className={titulo}>{p.nome}</h2>
            {p.para && <p className="mt-1 text-xs text-navy-900/55">{p.para}</p>}
            <p className="mt-3 text-base font-bold text-navy-900">{p.preco}</p>
            <ul className="mt-3 flex-1 space-y-1.5 text-xs">{p.itens.map((i) => <li key={i}>✓ {i}</li>)}</ul>
            {p.href ? <Link href={p.href} className={`${botao} mt-4`}>{p.acao}</Link> : <span className="mt-4 flex h-9 items-center justify-center rounded-md bg-navy-100 text-xs font-bold uppercase text-navy-900/55">{p.acao}</span>}
          </article>
        ))}
      </div>
    </Pagina>
  );
}
