'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import AdminSelect from '@/components/gestao/noticias/AdminSelect';

/** Separadores do Arquivo de fotos (a janela principal é o arquivo); `right` fica à direita na mesma linha (ex.: pesquisa). */
/** No telemóvel, `mobileAction` fica ao lado do selector e `mobileBelow` ocupa a linha de baixo (a largura toda); `right` só se vê no computador. */
export default function ArquivoTabs({ active, right, mobileAction, mobileBelow, onPartilhadasClick, onArquivoClick, slots }: { active: 'arquivo' | 'partilhadas'; right?: ReactNode; mobileAction?: ReactNode; mobileBelow?: ReactNode; onPartilhadasClick?: () => void; onArquivoClick?: () => void; slots?: boolean }) {
  const router = useRouter();
  const withSlots = slots ?? active === 'partilhadas'; // caixa de selecção antes e contador depois dos separadores
  // Separadores em forma de pasta, iguais aos das Redes sociais (no computador)
  const tab = (on: boolean) =>
    `aba-tab self-end !no-underline flex items-center justify-center whitespace-nowrap rounded-t-md border px-5 text-sm max-md:hidden ${on ? 'border-[#ccd0d4] border-b-transparent font-semibold text-[color:var(--cor-escura)]' : 'border-transparent border-b-[#ccd0d4] text-[#50575e]'}`;
  // A margem da página (.ec-page), para a faixa branca ir de lado a lado
  const borda = 'md:border-b md:border-[#ccd0d4]';
  return (
    <div role="tablist" className="mb-[18px] flex flex-wrap items-end justify-between gap-2 border-b border-[#ccd0d4] md:-mx-[clamp(12px,8.6px+1.07vw,18px)] md:-mt-[clamp(12px,8.6px+1.07vw,18px)] md:flex-nowrap md:items-stretch md:gap-0 md:border-b-0 md:bg-white md:pt-[clamp(12px,8.6px+1.07vw,18px)]">
      <span aria-hidden="true" className={`w-[clamp(12px,8.6px+1.07vw,18px)] shrink-0 max-md:hidden ${borda}`} />
      <div className={`flex items-end ${mobileAction ? 'max-md:w-full max-md:items-center max-md:gap-2' : ''}`}>
        {withSlots && <div id="ec-bulk-check" className={`flex items-center self-stretch pr-3 empty:hidden ${borda}`} />}
        {/* Telemóvel: os separadores passam a um selector */}
        <AdminSelect
          value={active}
          onChange={(e) => {
            const v = e.target.value;
            if (v === 'arquivo') { if (onArquivoClick) onArquivoClick(); else router.push('/gestao/arquivo'); }
            else if (onPartilhadasClick) onPartilhadasClick(); else router.push('/gestao/arquivo/partilhado');
          }}
          className={`${mobileAction ? 'min-w-0 flex-1' : 'mb-2'} h-9 w-full border border-[#ccd0d4] bg-white px-3 text-[13px] text-[#1d2327] focus:border-[color:var(--cor-principal)] focus:outline-none md:hidden`}
        >
          <option value="arquivo">Arquivo</option>
          <option value="partilhadas">Arquivos partilhados</option>
        </AdminSelect>
        <button type="button" role="tab" aria-selected={active === 'arquivo'} onClick={() => { if (onArquivoClick) onArquivoClick(); else router.push('/gestao/arquivo'); }} className={tab(active === 'arquivo')}>Arquivo</button>
        <button type="button" role="tab" aria-selected={active === 'partilhadas'} onClick={() => { if (onPartilhadasClick) onPartilhadasClick(); else router.push('/gestao/arquivo/partilhado'); }} className={tab(active === 'partilhadas')}>Arquivos partilhados</button>
        {mobileAction && <div className="shrink-0 md:hidden">{mobileAction}</div>}
        {withSlots && <div id="ec-bulk-slot" className={`flex items-center gap-3 self-stretch pl-3 empty:hidden ${borda}`} />}
      </div>
      {mobileBelow && <div className="w-full pb-3 md:hidden">{mobileBelow}</div>}
      <div className={`flex min-w-0 items-end justify-end pb-1.5 md:flex-1 md:pl-2 md:pr-[clamp(12px,8.6px+1.07vw,18px)] ${borda} ${mobileAction || mobileBelow || !right ? 'max-md:hidden' : ''}`}>{right}</div>
    </div>
  );
}
