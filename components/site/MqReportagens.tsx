import type { Video } from "./leitor";

/** Reportagens: a marcação da galeria da página oficial; os vídeos entram por reportagens.ts */
/* eslint-disable @next/next/no-img-element */
function Cartao({ v, grande }: { v: Video; grande?: boolean }) {
  const meta = [v.views, v.published_rel].filter(Boolean).join(" · ");
  const midia = (
    <>
      <img className="tvsg-yt-thumb" src={(grande && v.thumbnail_hd) || v.thumbnail} alt={v.title} loading={grande ? undefined : "lazy"} />
      <span className={"tvsg-yt-play-btn" + (grande ? " tvsg-yt-featured-play" : "")} aria-hidden="true">
        <svg viewBox="0 0 24 24" width={grande ? 28 : 22} height={grande ? 28 : 22} fill="currentColor"><polygon points="6 4 20 12 6 20 6 4" /></svg>
      </span>
      <span className="tvsg-yt-duration">{v.duration}</span>
    </>
  );
  return grande ? (
    <article className="tvsg-yt-card tvsg-yt-featured-card">
      <div className="tvsg-yt-featured-media">{midia}</div>
      <div className="tvsg-yt-featured-body">
        <div className="tvsg-yt-featured-kicker"><span className="tvsg-yt-featured-badge">Mais recente</span><span className="tvsg-yt-featured-channel">TV Sucessomoz</span></div>
        <h2 className="tvsg-yt-featured-title">{v.title}</h2>
        {meta && <div className="tvsg-yt-featured-meta">{meta}</div>}
        <div className="tvsg-yt-featured-actions">
          <span className="tvsg-yt-featured-cta"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" /></svg> Assistir Agora</span>
          <a className="tvsg-yt-featured-ext" href={v.url} target="_blank" rel="noopener noreferrer">Ver no YouTube ↗</a>
        </div>
      </div>
    </article>
  ) : (
    <article className="tvsg-yt-card">
      <div className="tvsg-yt-thumb-wrap">{midia}</div>
      <div className="tvsg-yt-meta"><h3 className="tvsg-yt-title">{v.title}</h3>{meta && <div className="tvsg-yt-subtitle">{meta}</div>}</div>
    </article>
  );
}

export default function MqReportagens({ videos = [] }: { videos?: Video[] }) {
  return (
    <section className="mq-screen" id="mq-reportagens">
      <div className="tvsg-yt-gallery tvsg-yt-mode-grid" style={{ "--tvsg-yt-cols": 3 } as React.CSSProperties} role="region" aria-label="Vídeos do Canal do YouTube">
        <div className="tvsg-yt-new-banner" style={{ display: "none" }} role="status" aria-live="polite" />
        <div className="tvsg-yt-filter-bar" aria-label="Pesquisa e filtros do YouTube">
          <div className="tvsg-yt-source-tabs">
            <button type="button" className="tvsg-yt-tab-btn" data-yt-source="streams">
              <span className="tvsg-live-dot" aria-hidden="true" />
              {"Em Direto / Emissões"}
            </button>
          </div>
          {/* os mesmos selectores do Entretenimento; as opções entram por reportagens.ts */}
          <div className="mq-rep-filtros">
            <button type="button" className="tvsg-yt-tab-btn mq-progsel" aria-haspopup="menu" {...{ popovertarget: "mq-rep-cats" }}>
              {"Todas as categorias"}
            </button>
            <div id="mq-rep-cats" className="mq-progs" popover="auto" />
            <button type="button" className="tvsg-yt-tab-btn mq-progsel" aria-haspopup="menu" {...{ popovertarget: "mq-rep-progs" }}>
              {"Todos os programas"}
            </button>
            <div id="mq-rep-progs" className="mq-progs" popover="auto" />
          </div>
          <div className="mq-rep-busca">
            <div className="tvsg-fb-search-box tvsg-yt-search-box">
              <svg className="tvsg-fb-search-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input type="search" className="tvsg-fb-search-input tvsg-yt-search-input" placeholder="Pesquisar em todos os vídeos do canal…" aria-label="Pesquisar vídeos do canal do YouTube" />
            </div>
          </div>
        </div>
        <div className="tvsg-yt-featured-slot" {...(videos[0] ? { "data-espera": "" } : {})}>{videos[0] && <Cartao v={videos[0]} grande />}</div>
        <div className="tvsg-yt-grid">{videos.slice(1).map((v) => <Cartao key={v.id} v={v} />)}</div>
        <div className="tvsg-yt-filter-empty tvsg-empty-state" style={{ display: "none" }} role="status">
          <p>{"Nenhum vídeo encontrado para esta pesquisa"}</p>
        </div>
        <div className="tvsg-load-more-wrap" style={{ display: "none" }}>
          <span className="tvsg-load-more-count" />
          <button type="button" className="tvsg-load-more-btn tvsg-yt-load-more-btn">
            {"Carregar mais vídeos"}
          </button>
        </div>
      </div>
    </section>
  );
}
