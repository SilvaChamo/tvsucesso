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
    <div className="estatisticas p-4 md:p-6">
      <div className="-mx-4 -mt-4 mb-4 flex gap-1 border-b border-[#ccd0d4] bg-white px-4 pt-4 md:-mx-6 md:-mt-6 md:px-6 md:pt-[18px]">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
            className="separador-producao">
            {t.label}
          </button>
        ))}
      </div>
      <Pagina />
    </div>
  );
}
