'use client';

import { useState } from 'react';
import TempoReal from '@/components/gestao/estatisticas/TempoReal';
import Relatorios from '@/components/gestao/estatisticas/Relatorios';
import Paises from '@/components/gestao/estatisticas/Paises';

const TABS = [
  { id: 'tempo', label: 'Tempo real', Pagina: TempoReal },
  { id: 'relatorios', label: 'Relatórios', Pagina: Relatorios },
  { id: 'paises', label: 'Países', Pagina: Paises },
];

export default function EstatisticasPage() {
  const [tab, setTab] = useState(TABS[0].id);
  const { Pagina } = TABS.find((t) => t.id === tab)!;
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4 flex gap-1 border-b border-[#ccd0d4]">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
            className={`-mb-px h-9 whitespace-nowrap rounded-t-md border border-b-0 px-3 text-[12px] md:text-[13px] ${tab === t.id ? 'border-[#ccd0d4] bg-white font-semibold text-[#1d2327]' : 'border-transparent text-[#1C2E5C] hover:underline'}`}>
            {t.label}
          </button>
        ))}
      </div>
      <Pagina />
    </div>
  );
}
