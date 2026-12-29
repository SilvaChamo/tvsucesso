'use client';

import { useVoltar } from '@/components/gestao/useVoltar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import MediaGaleria from '@/components/gestao/arquivo/MediaGaleria';
import PartilhadoPasta from '@/components/gestao/arquivo/PartilhadoPasta';

/** Endereço directo de uma pasta partilhada (o menu lateral aponta para aqui). As imagens são a galeria do painel. */
export default function PastaPage({ params }: { params: { pasta: string } }) {
  const { pasta } = params;
  const router = useRouter();
  useVoltar('Partilhados', () => router.push('/gestao/arquivo/partilhado'));
  if (pasta === 'imagens') return <MediaGaleria initialSource="partilhado" />;
  return (
    <div className="ec-page min-h-screen text-[#2c3338]">
      <Link href="/gestao/arquivo/partilhado" className="mb-3 inline-flex items-center gap-1 text-sm text-[color:var(--cor-escura)] hover:underline">
        <ChevronLeft className="h-4 w-4" /> Arquivo de fotos
      </Link>
      <PartilhadoPasta pasta={pasta} withTitle />
    </div>
  );
}
