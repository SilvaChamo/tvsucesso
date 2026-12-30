import "../globals.css";
import type { Metadata } from 'next';
import Pagina from '@/components/assinaturas/Pagina';
import Conta from '@/components/assinaturas/Conta';

export const metadata: Metadata = { title: 'Conta de leitor | TV Sucesso', robots: { index: false, follow: false } };

export default function Registo({ searchParams }: { searchParams: { next?: string } }) {
  // Só caminhos deste site: «//outro.com» e «/\outro.com» saíam para fora
  const next = searchParams.next ?? '';
  const destino = /^\/(?![\/\\])[\w\-./%?=&]*$/.test(next) ? next : '/assinante';
  return (
    <Pagina>
      <Conta destino={destino} />
    </Pagina>
  );
}
