"use client";

import ImageSelector from "@/components/gestao/ImageSelector";

/** O selector de imagens (computador ou galeria) para o painel, que o abre num iframe e recebe o endereço */
export default function EscolherImagem() {
  const enviar = (tvImagem: string) => window.parent.postMessage({ tvImagem }, location.origin);
  return <ImageSelector titulo="Imagem do programa" onSelect={enviar} onClose={() => enviar("")} />;
}
