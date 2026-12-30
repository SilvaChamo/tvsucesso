import "../globals.css";
import type { Metadata } from 'next';
import Pagina from '@/components/assinaturas/Pagina';
import Checkout from '@/components/assinaturas/Checkout';

export const metadata: Metadata = { title: 'Finalizar subscrição | TV Sucesso', robots: { index: false, follow: false } };

export default function CheckoutPage({ searchParams }: { searchParams: { plano?: string } }) {
  return (
    <Pagina>
      <Checkout planoId={String(searchParams.plano ?? '').slice(0, 40)} />
    </Pagina>
  );
}
