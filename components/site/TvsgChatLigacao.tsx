'use client';

import { useEffect } from 'react';
import { HONEYPOT_FIELD, TIME_FIELD } from '@/lib/antispam-campos';

/** Liga o chat do site (abrir, separadores, validar e enviar) à marcação de TvsgChatRoot */
export default function TvsgChatLigacao() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>('[data-tvsg-chat]');
    if (!raiz) return;
    const um = <T extends HTMLElement = HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
    const todos = (s: string) => raiz.querySelectorAll<HTMLElement>(s);
    const painel = um('#tvsg-chat-panel'), fundo = um('[data-chat-backdrop]'), botao = um('[data-chat-toggle]');
    const form = um<HTMLFormElement>('[data-chat-form]'), aviso = um('[data-chat-alert]'), sucesso = um('[data-chat-success]');
    const nome = um<HTMLInputElement>('#tvsg-chat-name'), mensagem = um<HTMLTextAreaElement>('#tvsg-chat-message');
    const conta = um<HTMLInputElement>('#tvsg-chat-math'), enviarBotao = um<HTMLButtonElement>('[data-chat-submit]');
    const fim = new AbortController();
    const ouvir = (e: EventTarget, t: string, f: (ev: Event) => void) => e.addEventListener(t, f, { signal: fim.signal });
    let soma = 0, abertoEm = 0;

    const novaConta = () => {
      const a = 1 + Math.floor(Math.random() * 9), b = 1 + Math.floor(Math.random() * 9);
      soma = a + b;
      conta.value = '';
      um('[data-chat-question]').textContent = `Verificação anti-spam: quanto é ${a} + ${b}?`;
    };
    const abrir = (sim: boolean) => {
      painel.hidden = fundo.hidden = !sim;
      raiz.classList.toggle('is-open', sim);
      botao.setAttribute('aria-expanded', String(sim));
      if (sim && !abertoEm) abertoEm = Date.now();
    };
    const marcar = (campo: HTMLElement, mau: boolean) => {
      campo.setAttribute('aria-invalid', String(mau));
      campo.classList.toggle('is-invalid', mau);
      campo.closest('.tvsg-chat-field')!.classList.toggle('has-error', mau);
    };
    const valido = (c: HTMLInputElement) => c === conta ? Number(c.value) === soma : c.value.trim().length >= (c.minLength > 0 ? c.minLength : 1);

    ouvir(botao, 'click', () => abrir(painel.hidden));
    ouvir(um('[data-chat-close]'), 'click', () => abrir(false));
    ouvir(fundo, 'click', () => abrir(false));
    ouvir(document, 'keydown', (e) => { if ((e as KeyboardEvent).key === 'Escape' && !painel.hidden) abrir(false); });
    todos('[data-chat-tab]').forEach((t) => ouvir(t, 'click', () => {
      todos('[data-chat-tab]').forEach((o) => { o.classList.toggle('is-active', o === t); o.setAttribute('aria-selected', String(o === t)); });
      todos('[data-chat-view]').forEach((v) => (v.hidden = v.dataset.chatView !== t.dataset.chatTab));
    }));
    ouvir(um('[data-chat-anon]'), 'change', (e) => {
      const anonimo = (e.target as HTMLInputElement).checked;
      um('[data-chat-name-field]').hidden = anonimo;
      nome.required = !anonimo;
    });
    ouvir(um('[data-chat-province]'), 'change', () => marcar(um('[data-chat-province]'), false));
    ouvir(mensagem, 'input', () => (um('[data-chat-count]').textContent = `${mensagem.value.length} / 2000`));
    ouvir(um('[data-chat-refresh]'), 'click', novaConta);
    ouvir(um('[data-chat-reset]'), 'click', () => { sucesso.hidden = true; form.hidden = false; });
    ouvir(form, 'submit', async (e) => {
      e.preventDefault();
      let primeiro: HTMLElement | null = null;
      form.querySelectorAll<HTMLInputElement>('[data-error]').forEach((c) => {
        const mau = c.required && !valido(c);
        marcar(c, mau);
        if (mau) primeiro ||= c;
      });
      aviso.hidden = true;
      if (primeiro) return (primeiro as HTMLElement).focus();
      const d = new FormData(form);
      enviarBotao.disabled = true;
      enviarBotao.classList.add('is-loading');
      try {
        const r = await fetch('/api/denuncias', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...Object.fromEntries(d), [HONEYPOT_FIELD]: d.get('website_url'), [TIME_FIELD]: abertoEm }),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error);
        form.reset();
        um('[data-chat-name-field]').hidden = false;
        nome.required = true;
        um('[data-chat-count]').textContent = '0 / 2000';
        novaConta();
        form.hidden = true;
        sucesso.hidden = false;
      } catch (falha) {
        aviso.textContent = (falha as Error).message || 'Não foi possível enviar. Tente mais tarde';
        aviso.hidden = false;
      }
      enviarBotao.disabled = false;
      enviarBotao.classList.remove('is-loading');
    });
    novaConta();
    return () => fim.abort();
  }, []);
  return null;
}
