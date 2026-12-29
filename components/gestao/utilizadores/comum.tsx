"use client";

import { useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Camera, Eye, EyeOff, Trash2 } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { aviso } from "@/lib/popup";
import type { Ficha } from "@/lib/contas";

export type Utilizador = Ficha & { nome: string | null; papel: string; artigos: number; eu: boolean; fixo: boolean };

export const rotulo = (papel: string) => papel.charAt(0).toUpperCase() + papel.slice(1);
export const quando = (d: string | null) => (d ? new Date(d).toLocaleString("pt-PT", { timeZone: "Africa/Maputo" }) : "Nunca");

/** Pede à API; devolve a mensagem de erro, ou nada se correu bem */
export async function pedir(url: string, init: RequestInit): Promise<string | null> {
  const r = await fetch(url, init).catch(() => null);
  if (r?.ok) return null;
  return (await r?.json().catch(() => null))?.error ?? "Não foi possível guardar";
}

export async function enviarReposicao(email: string) {
  const { error } = await createBrowserSupabase().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/nova-senha` });
  return error ? "O servidor não conseguiu enviar o email de reposição" : null;
}

export async function reporComAviso(email: string) {
  await aviso((await enviarReposicao(email)) ?? `Email de reposição enviado para ${email}`);
}

/** A foto guardada, ou a do email (Gravatar); sem nenhuma, as iniciais */
export function Avatar({ foto, gravatar, nome, grande }: { foto: string; gravatar?: string; nome: string; grande?: boolean }) {
  const t = grande ? "av av-g" : "av";
  const src = foto || gravatar;
  const [falhou, setFalhou] = useState("");
  if (src && src !== falhou) return <img src={src} alt="" className={t} onError={() => setFalhou(src)} />;
  return <span className={t}>{nome.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "?"}</span>;
}

/** Recorte quadrado de 400px, a puxar para cima nas fotos ao alto, para apanhar a cara */
async function recortar(file: File): Promise<File> {
  const img = await createImageBitmap(file);
  const lado = Math.min(img.width, img.height);
  const tela = document.createElement("canvas");
  tela.width = tela.height = 400;
  tela.getContext("2d")!.drawImage(img, (img.width - lado) / 2, (img.height - lado) * (img.height > img.width ? 0.15 : 0.5), lado, lado, 0, 0, 400, 400);
  const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/jpeg", 0.6));
  return blob ? new File([blob], "foto.jpg", { type: "image/jpeg" }) : file;
}

/** A foto escolhida, ainda por guardar */
export function useFoto(actual: string) {
  const [ver, setVer] = useState<string | null>(null);
  const ficheiro = useRef<File | null>(null);
  const tirada = useRef(false);
  const foto = ver ?? actual;
  return {
    foto,
    async escolher(f?: File) {
      if (!f) return;
      ficheiro.current = await recortar(f).catch(() => f);
      tirada.current = false;
      setVer(URL.createObjectURL(ficheiro.current));
    },
    remover() {
      ficheiro.current = null;
      tirada.current = true;
      setVer("");
    },
    juntar(dados: FormData) {
      if (ficheiro.current) dados.set("foto", ficheiro.current);
      else if (tirada.current) dados.set("sem_foto", "1");
    },
  };
}

export function EscolherFoto({ estado, gravatar, nome, texto, children }: { estado: ReturnType<typeof useFoto>; gravatar?: string; nome: string; texto: string; children?: ReactNode }) {
  const entrada = useRef<HTMLInputElement>(null);
  const abrir = () => entrada.current?.click();
  return (
    <div className="foto">
      <span className="relative shrink-0">
        <Avatar foto={estado.foto} gravatar={gravatar} nome={nome} grande />
        <button type="button" onClick={abrir} aria-label={texto} className="sobre">
          <Camera className="h-6 w-6" />
        </button>
      </span>
      <div className="min-w-0">
        {children}
        <div className="botoes">
          <button type="button" onClick={abrir} className="bt">
            <Camera className="h-4 w-4" /> {texto}
          </button>
          {estado.foto && (
            <button type="button" onClick={estado.remover} className="bt perigo">
              <Trash2 className="h-4 w-4" /> Remover
            </button>
          )}
        </div>
      </div>
      <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => estado.escolher(e.target.files?.[0])} />
    </div>
  );
}

export function Senha(props: InputHTMLAttributes<HTMLInputElement>) {
  const [ver, setVer] = useState(false);
  return (
    <span className="senha">
      <input {...props} type={ver ? "text" : "password"} autoComplete="new-password" />
      <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Esconder a senha" : "Mostrar a senha"}>
        {ver ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </span>
  );
}
