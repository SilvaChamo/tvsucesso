import "../globals.css";
import type { Metadata } from 'next';
import Pagina from '@/components/assinaturas/Pagina';
import AreaAssinante from '@/components/assinaturas/AreaAssinante';

export const metadata: Metadata = { title: 'Área de assinantes | TV Sucesso', robots: { index: false, follow: false } };

export default function Assinante() {
  return (
    <Pagina>
      <AreaAssinante />
    </Pagina>
  );
}
