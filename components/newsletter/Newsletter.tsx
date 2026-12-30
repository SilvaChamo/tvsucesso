'use client';

import { useState } from 'react';
import AntiSpamFields, { resetAntiSpam } from '@/components/comentarios/AntiSpamFields';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<{ kind: 'idle' | 'sending' | 'ok' | 'error'; text?: string }>({ kind: 'idle' });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState({ kind: 'sending' });
    try {
      const antispam = Object.fromEntries(new FormData(e.currentTarget).entries());
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...antispam, email }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (!res.ok) throw new Error(data.error || 'Não foi possível subscrever');
      setEmail('');
      setState({ kind: 'ok', text: data.message || 'Subscrição feita. Obrigado!' });
    } catch (err) {
      setState({ kind: 'error', text: err instanceof Error ? err.message : 'Não foi possível subscrever' });
    } finally {
      resetAntiSpam();
    }
  }

  return (
    <form onSubmit={submit}>
      <p className="mb-3 text-xs text-navy-900/70">Receba as notícias da TV Sucesso no seu e-mail</p>
      {state.kind === 'ok' ? (
        <p role="status" className="text-sm font-semibold text-navy-900">{state.text}</p>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <input required type="email" name="email" aria-label="O seu e-mail" maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="O seu e-mail" className="h-9 min-w-0 rounded-md border border-navy-100 px-3 text-xs outline-none focus:border-crimson" />
            <button disabled={state.kind === 'sending'} className="flex h-9 w-full items-center justify-center rounded-md bg-crimson text-xs font-bold uppercase text-white disabled:opacity-60">{state.kind === 'sending' ? 'A enviar…' : 'Inscrever-se'}</button>
          </div>
          <AntiSpamFields />
          {state.kind === 'error' && <p role="alert" className="mt-2 text-xs text-red-600">{state.text}</p>}
        </>
      )}
    </form>
  );
}
