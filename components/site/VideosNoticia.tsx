"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { abrirLeitor, type Video } from "./leitor";

export type Relacionada = { href: string; titulo: string; img: string; meta: string };

// fim da capa das notícias (4 em vídeo) e fim de cada notícia (relacionadas): um cartão de cada vez e sem fim
export default function VideosNoticia({ noticias }: { noticias?: Relacionada[] }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [[ini, anda], setPos] = useState([0, 0]); // primeiro à vista e sentido do passo a decorrer
  const [parado, setParado] = useState(false);
  const total = noticias ? noticias.length : videos.length;

  useEffect(() => {
    if (noticias) return;
    fetch("/api/videos-youtube?reportagens=1&per_page=13")
      .then((r) => r.json())
      .then((d) =>
        setVideos(
          (d.items || [])
            .filter((v: Video) => v.duration || (v as Video & { painel?: boolean }).painel)
            .slice(0, 12)
            .map((v: Video) => ({ ...v, url: "https://www.youtube.com/watch?v=" + v.id, embed_url: "https://www.youtube-nocookie.com/embed/" + v.id })),
        ),
      )
      .catch(() => {});
  }, [noticias]);

  const passo = (s: number) => setPos(([i, a]) => [i, a || s]);
  useEffect(() => {
    if (parado || total <= 4) return;
    const t = setInterval(() => passo(1), 4000);
    return () => clearInterval(t);
  }, [parado, total]);

  if (!total) return null;
  // com 4 ou menos não há para onde andar: ficam parados
  const anda4 = total > 4;
  // um escondido de cada lado, para o passo entrar sem saltos
  const fila = anda4 ? Array.from({ length: Math.min(total, 6) }, (_, k) => (ini - 1 + k + total) % total) : Array.from({ length: total }, (_, k) => k);

  return (
    <section className="tvsg-np-band tvsg-np-video-band mq-videos" onMouseEnter={() => setParado(true)} onMouseLeave={() => setParado(false)}>
      <div className="tvsg-np-container">
        <div className="tvsg-np-video-head">
          <h2 className="tvsg-np-video-heading titulo-seccao">{noticias ? "Notícias relacionadas" : "Para assistir"}</h2>
          <div className="tvsg-np-video-arrows">
            <button type="button" className="tvsg-np-varrow" aria-label="Anterior" onClick={() => passo(-1)}>‹</button>
            <button type="button" className="tvsg-np-varrow" aria-label="Seguinte" onClick={() => passo(1)}>›</button>
          </div>
        </div>
        <div className="mq-janela">
          <div
            className={"mq-fila" + (anda ? " mq-anda" : "")}
            style={{ "--p": anda4 ? 1 + anda : 0 } as React.CSSProperties}
            onTransitionEnd={(e) => e.target === e.currentTarget && setPos(([i, a]) => [(i + a + total) % total, 0])}
          >
            {fila.map((n, k) => {
              if (noticias) {
                const o = noticias[n];
                return (
                  <a key={o.href} className="tvsg-np-vcard" href={o.href} tabIndex={k > 0 && k < 5 ? 0 : -1}>
                    <div className="tvsg-np-vthumb-wrap">{o.img && <img className="tvsg-np-vthumb" src={o.img} alt="" loading="lazy" decoding="async" />}</div>
                    <h3 className="tvsg-np-vtitle titulo-noticia">{o.titulo}</h3>
                    <div className="tvsg-np-vmeta">{o.meta}</div>
                  </a>
                );
              }
              const v = videos[n];
              return (
                <article key={v.id} className="tvsg-np-vcard" role="button" tabIndex={k > 0 && k < 5 ? 0 : -1} aria-label={"Assistir: " + v.title}
                  onClick={() => abrirLeitor(videos, n)} onKeyDown={(e) => e.key === "Enter" && abrirLeitor(videos, n)}>
                  <div className="tvsg-np-vthumb-wrap">
                    <img className="tvsg-np-vthumb" src={v.thumbnail} alt="" loading="lazy" decoding="async" />
                    <span className="tvsg-np-vplay" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4" /></svg>
                    </span>
                    <span className="tvsg-np-vdur">{v.duration}</span>
                  </div>
                  <h3 className="tvsg-np-vtitle titulo-noticia">{v.title}</h3>
                  <div className="tvsg-np-vmeta">{[v.published_rel, v.views].filter(Boolean).join(" · ")}</div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
