"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

import s from "./Acesso.module.css";

const LEMBRADO = "tvEmail";

type Modo = "entrar" | "criar" | "recuperar" | "nova";

export default function Acesso({ criar, nova }: { criar?: boolean; nova?: boolean }) {
  const [modo, setModo] = useState<Modo>(criar ? "criar" : nova ? "nova" : "entrar");
  const [ver, setVer] = useState(false);
  const [saindo, setSaindo] = useState(false);
  // Depois de uma troca o formulário espera mais antes de surgir no outro lado
  const [trocou, setTrocou] = useState(false);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [ok, setOk] = useState("");
  const [email, setEmail] = useState("");
  const [lembrar, setLembrar] = useState(false);

  // Primeiro os campos desaparecem no sítio; só depois se troca de formulário
  const mudar = (m: Modo) => {
    setSaindo(true);
    setTimeout(() => {
      setSaindo(false);
      setTrocou(true);
      trocar(m);
    }, 320);
  };

  const trocar = (m: Modo) => {
    setErro("");
    setOk("");
    setModo(m);
    // O endereço acompanha o formulário, para o refrescar ficar no mesmo
    const caminho = { entrar: "/entrar", criar: "/primeiro-acesso", recuperar: "/entrar#recuperar", nova: "/nova-senha" }[m];
    const [pagina, parte] = caminho.split("#");
    history.replaceState(null, "", pagina + location.search + (parte ? `#${parte}` : ""));
  };

  // Sessão terminada dentro de uma secção do painel (moldura): a entrada abre na janela toda
  useEffect(() => {
    if (window.top && window.top !== window) window.top.location.replace("/entrar");
  }, []);

  useEffect(() => {
    if (location.hash === "#recuperar") setModo("recuperar");
  }, []);

  useEffect(() => {
    // A ligação do email abre aqui com o código: o cliente troca-o por uma sessão
    if (nova) createBrowserSupabase().auth.getSession();
  }, [nova]);

  useEffect(() => {
    const guardado = localStorage.getItem(LEMBRADO);
    if (guardado) {
      setEmail(guardado);
      setLembrar(true);
    }
  }, []);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const dados = { email: String(f.get("email") || "").trim(), password: String(f.get("senha") || "") };
    setOcupado(true);
    setErro("");
    setOk("");
    if (modo === "recuperar") {
      const { error } = await createBrowserSupabase().auth.resetPasswordForEmail(dados.email, { redirectTo: `${location.origin}/nova-senha` });
      if (error) setErro("Não foi possível enviar o email: o envio ainda não está ligado");
      else setOk("Se a conta existir, a ligação segue para o email indicado");
      setOcupado(false);
      return;
    }
    if (modo === "nova") {
      const { error } = await createBrowserSupabase().auth.updateUser({ password: dados.password });
      if (error) setErro("Não foi possível gravar: peça uma nova ligação em «Esqueceu a senha?»");
      else setOk("Senha gravada: já pode entrar");
      setOcupado(false);
      return;
    }
    if (modo === "criar") {
      const r = await fetch("/api/acesso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });
      if (!r.ok) {
        setErro((await r.json().catch(() => ({}))).error || "Não foi possível criar o acesso");
        setOcupado(false);
        return;
      }
    }
    const { error } = await createBrowserSupabase().auth.signInWithPassword(dados);
    if (error) {
      setErro("Email ou senha errados");
      setOcupado(false);
      return;
    }
    if (lembrar) localStorage.setItem(LEMBRADO, dados.email);
    else localStorage.removeItem(LEMBRADO);
    const next = new URLSearchParams(location.search).get("next");
    // Aberto dentro do painel, fica na moldura; directamente, abre o painel
    localStorage.setItem("mqSessao", "1");
    location.href = window.top !== window ? (next?.startsWith("/gestao/") ? next : "/gestao/noticias") : "/entretenimento#producao/noticias";
  };

  const titulo = { entrar: "Entrar", criar: "Criar acesso", recuperar: "Recuperar senha", nova: "Nova senha" }[modo];
  const texto = {
    entrar: "Use o email e a senha do painel",
    criar: "Primeiro administrador do painel",
    recuperar: "Indique o email da conta para receber a ligação",
    nova: "Escreva a nova senha, com 8 caracteres ou mais",
  }[modo];

  return (
    <main className={s.pagina}>
      <div className={`${s.cartao} ${modo === "entrar" ? "" : s.trocado}`}>
        <div className={s.grelha}>
          <div className={s.boasvindas}>
            <span className={`${s.bola} ${s.bola1}`} />
            <span className={`${s.bola} ${s.bola2}`} />
            <span className={`${s.bola} ${s.bola3}`} />
            <div className={s.texto}>
              <a href="/" className={s.marca}>
                <img src="/logo.jpg" alt="" className={s.logo} />
                <span>
                  <b>TV SUCESSO</b>
                  <small>Painel da produção</small>
                </span>
              </a>
              <h2>Bem-vindo</h2>
              <p>Aqui se gerem as notícias, os vídeos e os participantes dos programas</p>
              <a href="/" className={s.casa}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 11.5 12 3l10 8.5" />
                  <path d="M5 9.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.5" />
                  <path d="M9.5 21v-5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V21" />
                </svg> Ir à página inicial</a>
            </div>
          </div>
          <form key={modo} onSubmit={enviar} className={`${s.form} ${saindo ? s.saindo : ""} ${trocou ? s.depois : ""}`}>
            <h1>{titulo}</h1>
            <p className={s.sub}>{texto}</p>
            {modo !== "nova" && (
              <div className={s.campo}>
                <User aria-hidden />
                <input name="email" type="email" required placeholder="Email" aria-label="Email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            )}
            {modo !== "recuperar" && (
              <div className={s.campo}>
                <Lock aria-hidden />
                <input name="senha" type={ver ? "text" : "password"} required minLength={8} placeholder={modo === "nova" ? "Nova senha" : "Senha"} aria-label="Senha" autoComplete={modo === "entrar" ? "current-password" : "new-password"} />
                <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Esconder a senha" : "Mostrar a senha"}>
                  {ver ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            )}
            {(modo === "entrar" || modo === "criar") && (
              <div className={s.linha}>
                <label>
                  <input type="checkbox" checked={lembrar} onChange={(e) => setLembrar(e.target.checked)} />
                  Lembrar-me
                </label>
                {modo === "entrar" && (
                  <button type="button" onClick={() => mudar("recuperar")}>
                    Esqueceu a senha?
                  </button>
                )}
              </div>
            )}
            {erro && <p role="alert" className={s.aviso}>{erro}</p>}
            {ok && <p role="status" className={s.feito}>{ok}</p>}
            <button type="submit" disabled={ocupado} className={s.botao}>
              {{ entrar: "Entrar", criar: "Criar acesso", recuperar: "Enviar ligação", nova: "Gravar senha" }[modo]}
            </button>
            {(modo === "entrar" || modo === "criar") && (
              <>
                <div className={s.ou}>ou</div>
                <button type="button" className={s.outro} onClick={() => setErro("A entrada com Google ainda não está ligada")}>
                  Entrar com outra conta
                </button>
              </>
            )}
            <p className={s.fim}>
              {modo === "entrar" && <>Não tem conta? <button type="button" onClick={() => mudar("criar")}>Criar acesso</button></>}
              {modo === "criar" && <>Já tem conta? <button type="button" onClick={() => mudar("entrar")}>Entrar</button></>}
              {modo === "recuperar" && <>Lembrou a senha? <button type="button" onClick={() => mudar("entrar")}>Entrar</button></>}
              {modo === "nova" && <a href="/entrar">Voltar a entrar</a>}
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
