'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { botao, contorno } from './estilo';

/** Corpo de uma exclusiva: o servidor só envia o início; o resto vem da API a quem pode ler */
export default function ExclusivaGate({ slug, inicio }: { slug: string; inicio: string }) {
  const [motivo, setMotivo] = useState<'' | 'login' | 'plano'>('');
  const [corpo, setCorpo] = useState<string[] | null>(null);

  useEffect(() => {
    fetch(`/api/assinatura/artigo?slug=${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { access?: boolean; reason?: 'login' | 'plano'; body?: string[] }) => (d.access && d.body ? setCorpo(d.body) : setMotivo(d.reason ?? 'login')))
      .catch(() => setMotivo('login'));
  }, [slug]);

  return (
    <div className="mt-8 space-y-4 text-navy-900/80 leading-relaxed noticia-corpo">
      {corpo ? corpo.map((p, i) => <div key={i} dangerouslySetInnerHTML={{ __html: p }} />) : <p>{inicio}</p>}
      {motivo && (
        <div className="border-l-4 border-crimson bg-cream p-5">
          <p className="text-xs font-bold uppercase text-crimson">Notícia exclusiva para assinantes</p>
          <p className="mt-1 text-sm text-navy-900/80">{motivo === 'plano' ? 'A sua conta não tem uma subscrição activa' : 'Assine para ler a notícia completa'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/planos" className={botao}>Ver planos</Link>
            <Link href={motivo === 'login' ? `/registo?next=${encodeURIComponent(`/noticias/${slug}`)}` : '/assinante'} className={contorno}>{motivo === 'login' ? 'Entrar' : 'A minha área'}</Link>
          </div>
        </div>
      )}
    </div>
  );
}
