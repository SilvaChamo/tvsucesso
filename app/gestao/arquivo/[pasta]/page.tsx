'use client';

import { useRouter } from 'next/navigation';
import { useVoltar } from '@/components/gestao/useVoltar';
import MediaGaleria from '@/components/gestao/arquivo/MediaGaleria';

/** Uma pasta do arquivo: exactamente a mesma galeria (mesmo cabeçalho, barra, grelha e funções), já aberta nessa pasta. */
export default function PastaArquivoPage({ params }: { params: { pasta: string } }) {
  const { pasta } = params;
  const router = useRouter();
  useVoltar('Arquivo', () => router.push('/gestao/arquivo'));
  return <MediaGaleria initialSource="arquivo" initialPasta={pasta} uploadHere />;
}
