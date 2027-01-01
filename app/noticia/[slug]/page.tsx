/* eslint-disable @next/next/no-img-element */
// Página de leitura copiada do site original; as notícias vêm de lá (wp-json)
import { headers } from "next/headers";
import { cache } from "react";
import { notFound } from "next/navigation";
import PaginaInterior from "@/components/site/PaginaInterior";
import InfoWidgets from "@/components/site/InfoWidgets";
import VideosNoticia from "@/components/site/VideosNoticia";
import { RESUMOS } from "@/lib/resumos";
import { sanitizarCorpo } from "@/lib/corpo-noticia";
import "@/components/site/paginas/Noticia.css";
import CommentsSection from "@/components/comentarios/CommentsSection";
import ExclusivaGate from "@/components/assinaturas/ExclusivaGate";
import { findNoticia, registarVisualizacaoNoticia, type Noticia } from "@/lib/noticias";

type Post = {
  id: number;
  date: string;
  slug: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  categories: number[];
  _embedded?: { "wp:featuredmedia"?: { source_url?: string }[]; "wp:term"?: { id: number; name: string; slug: string }[][] };
};

const API = "https://tvsucesso.co.mz/wp-json/wp/v2/posts?_embed=wp:featuredmedia,wp:term&";
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const ler = (q: string): Promise<Post[]> =>
  fetch(API + q, { next: { revalidate: 300 }, signal: AbortSignal.timeout(20000) }).then((r) => {
    if (!r.ok) throw new Error("wp " + r.status);
    return r.json();
  });

const texto = (h: string) =>
  h
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&hellip;/g, "…")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .trim();
const titulo = (p: Post) => texto(p.title.rendered);
const imagem = (p: Post) => p._embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? "";
const categoria = (p: Post) => p._embedded?.["wp:term"]?.[0]?.[0] ?? { id: 0, name: "Notícias", slug: "todas" };
// as datas do WordPress já estão na hora de Maputo: lêem-se como texto, sem converter
const partes = (d: string) => ({ a: d.slice(0, 4), m: MESES[+d.slice(5, 7) - 1], d: +d.slice(8, 10), h: d.slice(11, 16) });
const curta = (d: string) => `${partes(d).d} ${partes(d).m.slice(0, 3)} ${partes(d).a}`;
const href = (p: Post) => "/noticia/" + p.slug;

// uma notícia escrita no painel, que não está no site antigo, lê-se no mesmo modelo
const doPainel = (n: Noticia): Post => ({
  id: 0,
  slug: n.slug,
  date: new Date(n.publicada || Date.now()).toLocaleString("sv-SE", { timeZone: "Africa/Maputo" }).replace(" ", "T"),
  title: { rendered: n.title },
  excerpt: { rendered: n.excerpt },
  content: { rendered: n.body.map((b) => (/<[a-z][\s\S]*>/i.test(b) ? b : `<p>${b.replace(/</g, "&lt;")}</p>`)).join("") },
  categories: [],
  _embedded: { "wp:featuredmedia": [{ source_url: n.image }], "wp:term": [n.categorias?.[0] ? [{ id: 0, name: n.categorias[0], slug: n.categorias[0].normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\W+/g, "-") }] : []] },
});

// um só pedido, guardado e partilhado por todas as notícias: a página abre sem esperar pelo site antigo
// (shortcut: as 100 mais recentes; uma mais antiga pede-se à parte e fica sem «anterior/seguinte» exactos)
const recentes = cache(() => ler("per_page=100&_fields=id,date,slug,title,excerpt,content,categories,_links,_embedded").catch(() => [] as Post[]));
const doBanco = cache((slug: string) => findNoticia(slug));

const umPost = async (slug: string): Promise<Post | undefined> => {
  const wp = (await recentes()).find((o) => o.slug === slug) ?? (await ler("slug=" + encodeURIComponent(slug)).catch(() => [] as Post[]))[0];
  if (wp) return wp;
  const n = await doBanco(slug);
  return n && doPainel(n);
};

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await umPost(params.slug).catch(() => undefined);
  return { title: (p ? titulo(p) : "Notícia") + " | Tv Sucesso" };
}

const ICONES = {
  wa: <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.16 1.6 5.97L0 24l6.25-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.5-8.4Zm-8.46 18.35h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.9 9.9 0 0 1-1.52-5.25c0-5.47 4.45-9.92 9.92-9.92 2.65 0 5.14 1.03 7.01 2.9a9.86 9.86 0 0 1 2.9 7.02c0 5.47-4.45 9.92-9.93 9.92Zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />,
  fb: <path d="M22 12.07C22 6.49 17.52 2 12 2S2 6.49 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.9h-2.34V22c4.78-.75 8.43-4.91 8.43-9.93Z" />,
  x: <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />,
};
const REDES = [
  { k: "wa", nome: "WhatsApp" },
  { k: "fb", nome: "Facebook" },
  { k: "x", nome: "X" },
] as const;

export default async function Pagina({ params }: { params: { slug: string } }) {
  const [p, painel, lista] = await Promise.all([umPost(params.slug), doBanco(params.slug), recentes()]);
  if (!p) notFound();
  if (painel) void registarVisualizacaoNoticia(painel.slug); // a leitura não espera pela contagem
  const cat = categoria(p);
  const resto = lista.filter((o) => o.slug !== p.slug);
  const daCategoria = resto.filter((o) => categoria(o).slug === cat.slug);
  const ultimas = resto.slice(0, 5);
  const mais = daCategoria.slice(0, 3);
  const antes = resto.filter((o) => o.date < p.date).slice(0, 1);
  const depois = resto.filter((o) => o.date > p.date).slice(-1);
  // poucas na mesma categoria: completa com as últimas, até haver para onde andar
  const outras = daCategoria.length >= 5 ? daCategoria.slice(0, 12) : [...daCategoria, ...resto.filter((o) => !daCategoria.includes(o))].slice(0, 8);

  const h = headers();
  const host = h.get("host") ?? "";
  const url = `${h.get("x-forwarded-proto") ?? "http"}://${host}${href(p)}`;
  const t = encodeURIComponent(titulo(p));
  const u = encodeURIComponent(url);
  const partilha = { wa: `https://wa.me/?text=${t}%20${u}`, fb: `https://www.facebook.com/sharer/sharer.php?u=${u}`, x: `https://x.com/intent/tweet?text=${t}&url=${u}` };
  const d = partes(p.date);
  const minutos = Math.max(1, Math.ceil(texto(p.content.rendered).split(/\s+/).length / 200));

  return (
    <PaginaInterior classes="wp-singular post-template-default single single-post single-format-standard wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-template-full-width elementor-kit-41 elementor-page-167">
      {/* os scripts pedidos já com a página, para o relógio, o tempo e o câmbio não chegarem um a um */}
      {["config-noticia.js", "js/locais.js", "js/tvsg-info-widgets.js", "js/tvsg-public.js", "js/tvsg-news-portal.js"].map((f) => (
        <link key={f} rel="preload" as="script" href={`/original/${f}?v=${process.env.NEXT_PUBLIC_VERSAO}`} />
      ))}
      <div className="tvsg-np tvsg-ns tvsg-np-theme-dark" data-tvsg-news-single="" role="region" aria-label="Notícia TV Sucesso">
        <div className="tvsg-ns-progress" data-tvsg-reading-progress="" aria-hidden="true" />
        <nav className="tvsg-np-nav-bar tvsg-ns-nav-bar" aria-label="Secções de Notícias">
          <div className="tvsg-np-container tvsg-np-nav-inner">
            <div className="tvsg-np-tabs">
              <a className="tvsg-np-tab" href="/noticia">← Notícias</a>
              {[["sociedade", "Sociedade"], ["tecnologia", "Tecnologia"], ["entrevistas", "Entrevistas"], ["opiniao", "Opinião"]].map(([s, n]) => (
                <a key={s} className={"tvsg-np-tab" + (s === cat.slug ? " is-active" : "")} href={"/noticia?categoria=" + s}>{n}</a>
              ))}
            </div>
            <nav className="tvsg-ns-breadcrumb" aria-label="Navegação">
              <a href="/">Início</a>
              <span className="tvsg-ns-bc-sep" aria-hidden="true">/</span>
              <a href="/noticia">Notícias</a>
              <span className="tvsg-ns-bc-sep" aria-hidden="true">/</span>
              <a className="tvsg-ns-bc-current" href={"/noticia?categoria=" + cat.slug}>{cat.name}</a>
            </nav>
          </div>
        </nav>
        <div className="tvsg-np-container">
          <div className="tvsg-ns-layout">
            <article className="tvsg-ns-article">
              <header className="tvsg-ns-header">
                <div className="tvsg-ns-kicker-row">
                  <a className="tvsg-ns-cat-badge" href={"/noticia?categoria=" + cat.slug}>{cat.name}</a>
                  <span className="tvsg-ns-read-time">{minutos} min de leitura</span>
                </div>
                <h1 className="tvsg-ns-title">{titulo(p)}</h1>
                <div className="tvsg-ns-byline-bar">
                  <div className="tvsg-ns-author-block">
                    <img className="tvsg-ns-brand-logo" src="https://tvsucesso.co.mz/wp-content/uploads/2026/09/cropped-692079691_978024738591895_6755737602162378648_n-150x150.jpg" alt="TV Sucesso" width={40} height={40} />
                    <div className="tvsg-ns-author-meta">
                      <span className="tvsg-ns-author-name">TV Sucesso</span>
                      <div className="tvsg-ns-dates">
                        <time dateTime={p.date}>{`${d.d} de ${d.m} de ${d.a} · ${d.h}`}</time>
                        <span className="tvsg-ns-dot" aria-hidden="true">·</span>
                        <span>{curta(p.date)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="tvsg-ns-toolbar">
                    <div className="tvsg-ns-font-controls" role="group" aria-label="Tamanho do texto">
                      <button type="button" className="tvsg-ns-tool-btn" data-tvsg-font="dec" title="Diminuir texto">A-</button>
                      <button type="button" className="tvsg-ns-tool-btn" data-tvsg-font="inc" title="Aumentar texto">A+</button>
                    </div>
                    <div className="tvsg-ns-share-group" aria-label="Partilhar notícia">
                      <span className="tvsg-ns-share-label">Partilhar</span>
                      {REDES.map(({ k, nome }) => (
                        <a key={k} className={"tvsg-ns-share-btn is-" + k} href={partilha[k]} target="_blank" rel="noopener noreferrer" data-tvsg-share={k} aria-label={"Partilhar no " + nome} title={nome}>
                          <svg viewBox="0 0 24 24" width={k === "x" ? 15 : 16} height={k === "x" ? 15 : 16} fill="currentColor" aria-hidden="true">{ICONES[k]}</svg>
                        </a>
                      ))}
                      <button type="button" className="tvsg-ns-share-btn is-copy" data-tvsg-copy-url={url} aria-label="Copiar ligação" title="Copiar ligação">
                        <svg className="ico-link" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                        <svg className="ico-check" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </header>
              {imagem(p) && (
                <figure className="tvsg-ns-hero-figure">
                  <div className="tvsg-ns-hero-frame">
                    <img className="tvsg-ns-hero-img" src={imagem(p)} alt={titulo(p)} width={1280} height={720} />
                  </div>
                </figure>
              )}
              <p className="tvsg-ns-standfirst mq-resumo">{RESUMOS[p.slug] ?? texto(p.excerpt.rendered).replace(/\.$/, "")}</p>
              {painel?.exclusiva ? (
                <div className="tvsg-ns-body" data-tvsg-article-body=""><ExclusivaGate slug={p.slug} inicio={painel.body[0] ?? ""} /></div>
              ) : (
                <div className="tvsg-ns-body" data-tvsg-article-body="" dangerouslySetInnerHTML={{ __html: sanitizarCorpo(p.content.rendered) }} />
              )}
              <div className="tvsg-ns-share-strip" aria-label="Partilhar esta notícia">
                <span className="tvsg-ns-share-strip-label">Partilhar esta notícia:</span>
                <div className="tvsg-ns-share-actions">
                  {REDES.map(({ k, nome }) => (
                    <a key={k} className={"tvsg-ns-share-pill is-" + k} href={partilha[k]} target="_blank" rel="noopener noreferrer" data-tvsg-share={k}>{nome}</a>
                  ))}
                  <button type="button" className="tvsg-ns-share-pill is-copy" data-tvsg-copy-url={url}>Copiar Link</button>
                </div>
              </div>
              <footer className="tvsg-ns-footer">
                <nav className="tvsg-ns-prevnext" aria-label="Outras notícias">
                  {([[antes[0], "prev", "← Notícia Anterior"], [depois[0], "next", "Notícia Seguinte →"]] as const).map(
                    ([o, lado, rotulo]) =>
                      o && (
                        <a key={lado} className={"tvsg-ns-pn-card is-" + lado} href={href(o)}>
                          <span className="tvsg-ns-pn-dir">{rotulo}</span>
                          <span className="tvsg-ns-pn-title">{titulo(o)}</span>
                          <span className="tvsg-ns-pn-meta">{categoria(o).name} · {curta(o.date)}</span>
                        </a>
                      ),
                  )}
                </nav>
              </footer>
              <CommentsSection slug={p.slug} />
            </article>
            <aside className="tvsg-ns-sidebar" aria-label="Destaques">
              <section className="tvsg-ns-side-box tvsg-ns-side-info" aria-label="Relógio, Tempo e Câmbio">
                <InfoWidgets />
              </section>
              {ultimas.length > 0 && (
                <section className="tvsg-ns-side-box">
                  <h2 className="tvsg-ns-side-heading">Últimas Notícias</h2>
                  <ol className="tvsg-ns-wire-list">
                    {ultimas.map((o, i) => (
                      <li key={o.id} className="tvsg-ns-wire-item">
                        <a className="tvsg-ns-wire-link" href={href(o)}>
                          <span className="tvsg-ns-wire-num">{i + 1}</span>
                          <div className="tvsg-ns-wire-body">
                            <span className="tvsg-ns-wire-title">{titulo(o)}</span>
                            <span className="tvsg-ns-wire-meta">{curta(o.date)} | {categoria(o).name}</span>
                          </div>
                        </a>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              {mais.length > 0 && (
                <section className="tvsg-ns-side-box">
                  <h2 className="tvsg-ns-side-heading">Mais em {cat.name}</h2>
                  <div className="tvsg-ns-mini-list">
                    {mais.map((o) => (
                      <a key={o.id} className="tvsg-ns-mini-card" href={href(o)}>
                        <div className="tvsg-ns-mini-media">{imagem(o) && <img src={imagem(o)} alt={titulo(o)} loading="lazy" />}</div>
                        <div className="tvsg-ns-mini-content">
                          <span className="tvsg-ns-mini-title">{titulo(o)}</span>
                          <span className="tvsg-ns-wire-meta">{curta(o.date)}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </aside>
          </div>
        </div>
        <VideosNoticia noticias={outras.map((o) => ({ href: href(o), titulo: titulo(o), img: imagem(o), meta: `${curta(o.date)} · ${categoria(o).name}` }))} />
      </div>
      {/* letras do artigo dentro do que o projecto permite no site público */}
      <style>{".tvsg-ns .tvsg-ns-title{font-size:clamp(16px,2.6vw,22px)!important;text-transform:uppercase}.tvsg-ns .mq-resumo{margin:18px 0 20px!important;font-size:clamp(15px,1.2vw,16px)!important}.tvsg-ns .tvsg-ns-body,.tvsg-ns .tvsg-ns-body p{font-size:clamp(14px,1.1vw,15px)!important}"}</style>
    </PaginaInterior>
  );
}
