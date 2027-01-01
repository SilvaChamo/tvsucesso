"use client";
/* eslint-disable @next/next/no-img-element */
// Sem deslizar: o cartão da esquerda fica com o espaço de dois; a cada passo sai e o seguinte estica para o lugar dele
import { useCallback, useEffect, useRef, useState } from "react";

export type Cartao = { url: string; titulo: string; prog: string; img: string; gostos?: string; vistas?: string };

const PASSO = 3500; // tempo com cada cartão esticado
const ANIMA = 600; // igual à transição em Inicio.css

export default function TiraEntretenimento({ videos }: { videos: Cartao[] }) {
  const [inicio, setInicio] = useState(0);
  const [passo, setPasso] = useState(0); // 1: a avançar, -1: a recuar (já com o anterior à frente)
  const [vis, setVis] = useState(3);
  const parado = useRef(false);
  const total = videos.length;

  useEffect(() => {
    const ver = () => setVis(innerWidth <= 600 ? 1 : innerWidth <= 1100 ? 2 : 3);
    ver();
    addEventListener("resize", ver);
    return () => removeEventListener("resize", ver);
  }, []);

  const n = Math.min(vis, total);
  const avancar = useCallback(() => {
    if (total <= n) return;
    setPasso(1);
    setTimeout(() => {
      setInicio((i) => (i + 1) % total);
      setPasso(0);
    }, ANIMA);
  }, [n, total]);
  // o anterior entra primeiro sem largura e só depois abre
  const recuar = () => {
    if (total <= n) return;
    setInicio((i) => (i - 1 + total) % total);
    setPasso(-1);
    requestAnimationFrame(() => requestAnimationFrame(() => setPasso(0)));
  };

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = setInterval(() => !parado.current && !document.hidden && avancar(), PASSO);
    return () => clearInterval(r);
  }, [avancar]);

  const largura = (k: number) => {
    // a mexer (para a frente ou para trás): o primeiro sem largura, o segundo esticado
    if (passo !== 0) return k === 0 || k > n ? "fora" : k === 1 ? "dois" : "um";
    if (k >= n) return "fora";
    return k === 0 ? "dois" : "um";
  };

  return (
    <div className="tvsg-fb-gallery is-vertical tvsg-fb-mode-carousel mq-tira" style={{ "--mq-n": n } as React.CSSProperties} role="region" aria-label="Vídeos de entretenimento">
      <div
        className="tvsg-fb-carousel-wrap"
        onMouseEnter={() => (parado.current = true)}
        onMouseLeave={() => (parado.current = false)}
        onFocus={() => (parado.current = true)}
        onBlur={() => (parado.current = false)}
      >
        <button type="button" className="tvsg-fb-nav tvsg-fb-nav-prev" aria-label="Anterior" onClick={recuar}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div className="mq-fila">
          {videos.map((_, k) => {
            const v = videos[(inicio + k) % total];
            const l = largura(k);
            return (
              <article key={v.url} className={"tvsg-fb-card is-reel mq-" + l} role="button" tabIndex={l === "fora" ? -1 : 0} aria-hidden={l === "fora"} data-program={v.prog.toLowerCase()} data-tvsg-fb-video={JSON.stringify({ title: v.titulo, url: v.url, format: "vertical" })} aria-label={"Reproduzir: " + v.titulo}>
                <div className="tvsg-fb-thumb-wrap" style={{ "--mq-img": `url("${v.img}")` } as React.CSSProperties}>
                  <img className="tvsg-fb-thumb" src={v.img} alt={v.titulo} loading="lazy" decoding="async" />
                  <span className="tvsg-fb-play-btn" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                  </span>
                </div>
                <div className="tvsg-fb-meta">
                  <h3 className="tvsg-fb-title">{v.titulo}</h3>
                  {/* a linha por baixo do título: gostos do Facebook ou visualizações do YouTube */}
                  <div className="tvsg-fb-stats">
                    {/* a etiqueta da categoria antes da leitura */}
                    <span className="tvsg-fb-subtitle">{v.prog}</span>
                    {(v.gostos || v.vistas) && <span className="mq-sep" aria-hidden="true">|</span>}
                    {(v.gostos || v.vistas) && (
                      <span className="tvsg-fb-stat" title={v.gostos ? "Likes / Reações" : "Visualizações"}>
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          {v.gostos ? (
                            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                          ) : (
                            <>
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                              <circle cx="12" cy="12" r="3" />
                            </>
                          )}
                        </svg>
                        <span>{v.gostos || v.vistas}</span>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <button type="button" className="tvsg-fb-nav tvsg-fb-nav-next" aria-label="Seguinte" onClick={avancar}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
