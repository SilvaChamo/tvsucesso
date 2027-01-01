'use client';

import { useLayoutEffect, useRef, type HTMLAttributes } from 'react';

/** O popup padrão do painel (`.menu-padrao`): abre por baixo do elemento onde está, ou por cima se não couber */
export default function MenuPadrao({ open, largura, className = '', ...rest }: { open: boolean; largura?: boolean } & HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const menu = ref.current;
    const ancora = menu?.parentElement;
    // shortcut: navegadores sem «popover» não mostram o menu; o painel já o usa no menu principal
    if (!menu?.showPopover || !ancora) return;
    if (!open) {
      if (menu.matches(':popover-open')) menu.hidePopover();
      return;
    }
    if (!menu.matches(':popover-open')) menu.showPopover();
    const colocar = () => {
      const r = ancora.getBoundingClientRect();
      if (largura) {
        menu.style.minWidth = `${r.width}px`;
        // a letra da lista nunca passa a do selector
        const campo = ancora.querySelector(':scope > button');
        if (campo) menu.style.setProperty('--letra', getComputedStyle(campo).fontSize);
      }
      const w = menu.offsetWidth, h = menu.offsetHeight;
      // as listas dos selectores ficam ao centro do campo; os outros menus alinham pela esquerda
      menu.style.left = `${Math.max(8, largura ? Math.min(r.left + (r.width - w) / 2, innerWidth - w - 8) : r.left + w > innerWidth - 8 ? r.right - w : r.left)}px`;
      menu.style.top = `${r.bottom + 6 + h > innerHeight - 8 && r.top - h - 6 > 8 ? r.top - h - 6 : r.bottom + 6}px`;
    };
    colocar();
    addEventListener('scroll', colocar, true);
    addEventListener('resize', colocar);
    return () => {
      removeEventListener('scroll', colocar, true);
      removeEventListener('resize', colocar);
    };
  }, [open, largura]);
  return <div ref={ref} {...{ popover: 'manual' }} className={`menu-padrao ${className}`} {...rest} />;
}
