'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import AntiSpamFields, { resetAntiSpam } from '@/components/comentarios/AntiSpamFields';
import { botao, caixa, campo, titulo } from './estilo';

/** Entrar ou criar a conta de leitor; depois segue para «destino» (sempre um endereço deste site) */
export default function Conta({ destino }: { destino: string }) {
  const [modo, setModo] = useState<'entrar' | 'criar'>('entrar');
  const [ver, setVer] = useState(false);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro('');
    setOcupado(true);
    try {
      const dados = Object.fromEntries(new FormData(e.currentTarget).entries());
      const res = await fetch('/api/assinatura/conta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...dados, modo }) });
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(d.error || 'Não foi possível');
      window.location.assign(destino);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível');
      setOcupado(false);
      resetAntiSpam();
    }
  }

  return (
    <form onSubmit={enviar} className={`${caixa} space-y-3`}>
      <h1 className={titulo}>{modo === 'entrar' ? 'Entrar' : 'Criar conta'}</h1>
      <p className="text-xs text-navy-900/70">Conta de leitor da TV Sucesso</p>
      {modo === 'criar' && <input required name="name" maxLength={80} autoComplete="name" placeholder="O seu nome" aria-label="O seu nome" className={campo} />}
      <input required type="email" name="email" maxLength={254} autoComplete="email" placeholder="O seu e-mail" aria-label="O seu e-mail" className={campo} />
      <div className="relative">
        <input required type={ver ? 'text' : 'password'} name="password" minLength={8} maxLength={128} autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} placeholder="Senha (8 caracteres ou mais)" aria-label="Senha" className={`${campo} pr-10`} />
        <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Esconder a senha' : 'Mostrar a senha'} className="absolute right-0 top-0 flex h-9 w-10 items-center justify-center text-navy-900/55">
          {ver ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {modo === 'criar' && <AntiSpamFields />}
      {erro && <p role="alert" className="text-xs text-red-600">{erro}</p>}
      <button disabled={ocupado} className={`${botao} w-full`}>{ocupado ? 'A enviar…' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}</button>
      <button type="button" onClick={() => { setErro(''); setModo(modo === 'entrar' ? 'criar' : 'entrar'); }} className="text-xs font-semibold text-navy-900 hover:text-crimson">
        {modo === 'entrar' ? 'Não tem conta? Criar conta' : 'Já tem conta? Entrar'}
      </button>
    </form>
  );
}
