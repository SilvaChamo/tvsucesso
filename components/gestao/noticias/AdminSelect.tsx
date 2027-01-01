'use client';

import { Children, Fragment, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import MenuPadrao from '@/components/MenuPadrao';

interface Opt { value: string; label: string; disabled?: boolean }

/** Classes que posicionam o campo (largura, margens, flex…) ficam no contentor; as restantes (altura, borda, letra) no botão. */
const LAYOUT = /^(w-|min-w-|max-w-|flex-|grow|shrink|basis-|m[trblxy]?-|col-|self-|order-|hidden$|block$)/;
const HAS_SIZE = /(^|\s)(?:[a-z0-9\[\]-]+:)*text-(\[|xs|sm|base|lg)/;

function collect(children: ReactNode, out: Opt[] = []): Opt[] {
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    const el = c as ReactElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>;
    if (el.type === 'option') {
      const label = Children.toArray(el.props.children).join('');
      out.push({ value: String(el.props.value ?? label), label, disabled: el.props.disabled });
    } else if (el.type === 'optgroup' || el.type === Fragment) collect(el.props.children, out);
  });
  return out;
}

/**
 * Substitui o `<select>` do navegador por um selector com popup próprio, igual em todo o painel:
 * cantos rectos, mesma altura dos botões, abre para o lado em que fica todo visível no ecrã.
 * Usa-se como o `<select>`: `value`, `onChange(e)` com `e.target.value`, e `<option>` lá dentro.
 */
export default function AdminSelect({ value, onChange, className = '', disabled, children, id, title, larguraFixa, ...rest }: {
  value?: string | number;
  onChange?: (e: { target: { value: string } }) => void;
  className?: string;
  disabled?: boolean;
  /** Linhas da lista um pouco mais baixas (para caixas apertadas). */
  compact?: boolean;
  /** A largura é a da opção mais comprida, seja qual for a escolhida. */
  larguraFixa?: boolean;
  children?: ReactNode;
  id?: string;
  title?: string;
  'aria-label'?: string;
}) {
  const [open, setOpen] = useState(false);
  const [own, setOwn] = useState<string | null>(null); // sem `value`, o selector guarda a escolha (como o <select> sem controlo)
  const root = useRef<HTMLDivElement>(null);
  const options = collect(children);
  const chosen = value !== undefined ? String(value) : (own ?? options[0]?.value ?? '');
  const current = options.find((o) => o.value === chosen);

  const tokens = className.split(/\s+/).filter(Boolean);
  const isLayout = (t: string) => LAYOUT.test(t.slice(t.lastIndexOf(':') + 1));
  const wrapClass = tokens.filter(isLayout).join(' ');
  const btnClass = tokens.filter((t) => !isLayout(t)).join(' ');

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);


  return (
    <div ref={root} className={`relative inline-block ${wrapClass}`}>
      <button
        type="button"
        id={id}
        title={title}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={rest['aria-label']}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-2 border border-[#ccd0d4] bg-white text-left outline-none focus:border-[color:var(--cor-principal)] disabled:opacity-60 ${HAS_SIZE.test(btnClass) ? '' : 'text-[13px]'} ${btnClass}`}
      >
        {larguraFixa ? (
          <span className="grid whitespace-nowrap">
            {options.map((o) => <span key={o.value} className={`[grid-area:1/1] ${o.value === chosen ? '' : 'invisible'}`}>{o.label}</span>)}
          </span>
        ) : (
          <span className="truncate">{current?.label ?? ''}</span>
        )}
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-[#646970] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <MenuPadrao open={open} largura>
        <ul role="listbox">
          {options.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === chosen}>
              <button type="button" disabled={o.disabled} onClick={() => { setOwn(o.value); onChange?.({ target: { value: o.value } }); setOpen(false); }} className="disabled:opacity-50">
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      </MenuPadrao>
    </div>
  );
}
