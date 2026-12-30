'use client';

import type { ReactNode } from 'react';

export type Detalhes = { alt_text: string; title: string; caption: string; description: string };

const tamanho = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : b >= 1024 ? `${Math.round(b / 1024)} KB` : `${b} B`);
const rotulo = 'text-[12px] font-semibold text-[#50575e]';
const campo = 'w-full text-xs border border-[#ccd0d4] p-1.5 focus:border-[color:var(--cor-principal)] outline-none rounded-[3px]';

/** A barra escura com o nome, os textos e o endereço da foto: a mesma na Galeria e a partir da notícia */
export default function DetalhesFoto({ carregada, nome, tipo, bytes, url, valor, mudar, children }: {
  carregada?: string | null;
  nome: string;
  tipo?: string;
  bytes?: number;
  url: string;
  valor: Detalhes;
  mudar: (v: Detalhes) => void;
  /** Botões do fundo (guardar, arquivar…) */
  children?: ReactNode;
}) {
  const texto = (chave: keyof Detalhes, nomeCampo: string, alto?: string) => (
    <label className="flex flex-col gap-1">
      <span className={rotulo}>{nomeCampo}</span>
      {alto ? (
        <textarea value={valor[chave]} onChange={(e) => mudar({ ...valor, [chave]: e.target.value })} className={`${campo} ${alto}`} />
      ) : (
        <input type="text" value={valor[chave]} onChange={(e) => mudar({ ...valor, [chave]: e.target.value })} className={campo} />
      )}
    </label>
  );
  return (
    <div className="popup-escuro cheio rola shrink-0 md:shrink w-full md:w-[300px] bg-[#f6f7f7] border-l border-[#ccd0d4] overflow-y-auto p-4 space-y-4">
      <div className="text-[12px] text-[#50575e] space-y-1 break-all">
        <p><strong>Carregado em:</strong> {carregada ? new Date(carregada).toLocaleDateString('pt-PT') : '-'}</p>
        <p><strong>Nome:</strong> {nome}</p>
        <p><strong>Tipo:</strong> {tipo || '-'}</p>
        <p><strong>Tamanho:</strong> {bytes ? tamanho(bytes) : '-'}</p>
      </div>
      <hr className="border-[#ccd0d4]" />
      <div className="space-y-4">
        {texto('alt_text', 'Texto alternativo', 'h-14')}
        {texto('title', 'Título')}
        {texto('caption', 'Legenda', 'h-14')}
        {texto('description', 'Descrição', 'h-20')}
        <div className="flex flex-col gap-1">
          <span className={rotulo}>URL do ficheiro</span>
          <input type="text" readOnly aria-label="URL do ficheiro" value={url} className="w-full text-[11px] border border-[#ccd0d4] p-1.5 bg-[#f0f0f1] rounded-[3px]" />
          <button type="button" onClick={() => void navigator.clipboard.writeText(url)} className="text-[11px] text-[color:var(--cor-principal)] hover:underline text-left mt-1">Copiar URL</button>
        </div>
      </div>
      {children}
    </div>
  );
}
