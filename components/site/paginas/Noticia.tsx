// Gerado a partir da página original (noticia): mesma marcação e classes
/* eslint-disable @next/next/no-img-element */
import "./Noticia.css";
import VideosNoticia from "../VideosNoticia";
import type { ItemDoSite } from "@/lib/noticias-site";

const Meta = ({ n }: { n: ItemDoSite }) => (
  <div className="tvsg-np-meta">
    <span className="tvsg-np-time">{n.date_rel}</span>
    <span className="tvsg-np-sep" aria-hidden="true">|</span>
    <span className="tvsg-np-cat">{n.category}</span>
  </div>
);
const Media = ({ n, ja }: { n: ItemDoSite; ja?: boolean }) => (
  <div className="tvsg-np-media">
    <img className="tvsg-np-img" src={n.thumb} alt={n.title} loading={ja ? "eager" : "lazy"} decoding="async" />
  </div>
);

export default function Noticia({ itens }: { itens: ItemDoSite[] }) {
  // a mais recente ao centro; à esquerda a 2.ª e a 4.ª; à direita as restantes, como na capa original
  const [capa] = itens;
  const esquerda = [itens[1], itens[3]].filter(Boolean);
  const direita = [itens[2], ...itens.slice(4, 7)].filter(Boolean);
  return (
    <>
{" "}
<main id={"content"} className={"site-main post-5065 page type-page status-publish hentry"}>
{" "}
<div className={"page-content"}>
{" "}
<div data-elementor-type={"wp-page"} data-elementor-id={"5065"} className={"elementor elementor-5065"} data-elementor-post-type={"page"}>
{" "}
<div className={"elementor-element elementor-element-a6afb22 e-con-full e-flex e-con e-parent"} data-id={"a6afb22"} data-element_type={"container"} data-e-type={"container"} data-settings={"{\"background_background\":\"classic\"}"}>
{" "}
<div className={"elementor-element elementor-element-07c5cd0 elementor-widget elementor-widget-tvsg_news_portal"} data-id={"07c5cd0"} data-element_type={"widget"} data-e-type={"widget"} data-widget_type={"tvsg_news_portal.default"}>
{" "}
<div className={"elementor-widget-container"}>
{" "}
<div className={"tvsg-np tvsg-np-theme-dark"} data-tvsg-news-portal={""} data-initial-category={""} data-per-page={"8"} role={"region"} aria-label={"Portal de Notícias TV Sucesso"}>
{" "}
<nav className={"tvsg-np-nav-bar"} aria-label={"Categorias de Notícias"}>
{" "}
<div className={"tvsg-np-container tvsg-np-nav-inner"}>
{" "}
<div className={"tvsg-np-tabs"} role={"tablist"}>
{" "}
<button type={"button"} className={"tvsg-np-tab is-active"} data-np-cat={"all"} role={"tab"} aria-selected={"true"}>
{" Capa "}
</button>
{" "}
<button type={"button"} className={"tvsg-np-tab "} data-np-cat={"sociedade"} data-np-cat-name={"Sociedade"} role={"tab"} aria-selected={"false"}>
{" Sociedade "}
</button>
{" "}
<button type={"button"} className={"tvsg-np-tab "} data-np-cat={"tecnologia"} data-np-cat-name={"Tecnologia"} role={"tab"} aria-selected={"false"}>
{" Tecnologia "}
</button>
{" "}
<button type={"button"} className={"tvsg-np-tab "} data-np-cat={"entrevistas"} data-np-cat-name={"Entrevistas"} role={"tab"} aria-selected={"false"}>
{" Entrevistas "}
</button>
{" "}
<button type={"button"} className={"tvsg-np-tab "} data-np-cat={"opiniao"} data-np-cat-name={"Opinião"} role={"tab"} aria-selected={"false"}>
{" Opinião "}
</button>
{" "}
</div>
{" "}
<div className={"tvsg-np-search-wrap"}>
{" "}
<svg className={"tvsg-np-search-ico"} viewBox={"0 0 24 24"} width={"15"} height={"15"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"} aria-hidden={"true"}>
<circle cx={"11"} cy={"11"} r={"8"} />
<line x1={"21"} y1={"21"} x2={"16.65"} y2={"16.65"} />
</svg>
{" "}
<input type={"search"} className={"tvsg-np-search-input"} placeholder={"Pesquisar notícias…"} aria-label={"Pesquisar notícias"} />
{" "}
</div>
{" "}
</div>
{" "}
</nav>
{" "}
<section className={"tvsg-np-filtered-view"} data-np-filtered-view={""} style={{"display": "none"} as React.CSSProperties} aria-live={"polite"}>
{" "}
<div className={"tvsg-np-container"}>
{" "}
<div className={"tvsg-np-filtered-header"}>
{" "}
<div className={"tvsg-np-filtered-title-group"}>
{" "}
<h2 className={"tvsg-np-filtered-heading"} data-np-filtered-heading={""}>
</h2>
{" "}
<span className={"tvsg-np-filtered-count"} data-np-filtered-count={""}>
</span>
{" "}
</div>
{" "}
<button type={"button"} className={"tvsg-np-back-btn"} data-np-back-home={""}>
{" ← Voltar à Capa "}
</button>
{" "}
</div>
{" "}
<div className={"tvsg-np-filtered-lead"} data-np-filtered-lead={""}>
</div>
{" "}
<div className={"tvsg-np-filtered-grid"} data-np-filtered-grid={""}>
</div>
{" "}
<div className={"tvsg-np-filtered-empty"} data-np-filtered-empty={""} style={{"display": "none"} as React.CSSProperties}>
{" "}
<p>
{"Nenhum artigo encontrado nesta categoria"}
</p>
{" "}
</div>
{" "}
<div className={"tvsg-np-load-wrap"} data-np-filtered-loadmore={""} style={{"display": "none"} as React.CSSProperties}>
{" "}
<button type={"button"} className={"tvsg-np-load-btn"}>
{" Carregar mais notícias "}
</button>
{" "}
</div>
{" "}
</div>
{" "}
</section>
{" "}
<div className={"tvsg-np-frontpage"} data-np-frontpage={""}>
{" "}

{" "}
<section className={"tvsg-np-band tvsg-np-band-hero"}>
{" "}
<div className={"tvsg-np-container"}>
{" "}
<div className={"tvsg-np-hero"}>
<div className="tvsg-np-hero-left">
{esquerda.map((n) => (
  <article key={n.id} className="tvsg-np-card tvsg-np-card-left">
    <a className="tvsg-np-link" href={n.url}>
      <Media n={n} />
      <h3 className="tvsg-np-h3">{n.title}</h3>
      <p className="tvsg-np-excerpt">{n.excerpt}</p>
      <Meta n={n} />
    </a>
  </article>
))}
</div>
{capa && (
  <article className="tvsg-np-card tvsg-np-hero-center">
    <a className="tvsg-np-link" href={capa.url}>
      <Media n={capa} ja />
      <h1 className="tvsg-np-h1">{capa.title}</h1>
      <p className="tvsg-np-lead-excerpt">{capa.excerpt}</p>
      <Meta n={capa} />
    </a>
  </article>
)}
<div className="tvsg-np-hero-right">
{direita.map((n) => (
  <article key={n.id} className="tvsg-np-wire-item">
    <a className="tvsg-np-link" href={n.url}>
      <h3 className="tvsg-np-h4">{n.title}</h3>
      <p className="tvsg-np-excerpt tvsg-np-excerpt-sm">{n.excerpt}</p>
      <Meta n={n} />
    </a>
  </article>
))}
</div>
</div>
</div>
</section>
<section className={"tvsg-np-band tvsg-np-band-archive"}>
{" "}
<div className={"tvsg-np-container"}>
{" "}
<div className={"tvsg-np-section-head"}>
{" "}
<h2 className={"tvsg-np-section-title"}>
{"ÚLTIMOS ARTIGOS"}
</h2>
{" "}
</div>
{" "}
<div className={"tvsg-np-archive-layout "}>
{" "}
<div className={"tvsg-np-archive-main"}>
{" "}
<div className={"tvsg-np-grid-4"} data-np-archive-grid={""}>
{itens.map((n) => (
  <article key={n.id} className="tvsg-np-card">
    <a className="tvsg-np-link" href={n.url}>
      <Media n={n} />
      <h3 className="tvsg-np-h4">{n.title}</h3>
      <p className="tvsg-np-excerpt tvsg-np-excerpt-sm">{n.excerpt}</p>
      <Meta n={n} />
    </a>
  </article>
))}
</div>
<div className={"tvsg-np-load-wrap"} data-np-archive-loadmore={""} data-has-more={"0"} data-total={String(itens.length)} style={{"display": "none"} as React.CSSProperties}>
{" "}
<span className={"tvsg-np-load-count"} data-np-archive-count={""}>
{` A mostrar ${itens.length} de ${itens.length} artigos `}
</span>
{" "}
<button type={"button"} className={"tvsg-np-load-btn"}>
{" Carregar mais notícias "}
</button>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</section>
{" "}
</div>
<VideosNoticia />
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</main>
{" "}
    </>
  );
}
