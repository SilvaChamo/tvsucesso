/** Reportagens: a marcação da galeria da página oficial; os vídeos entram por reportagens.ts */
export default function MqReportagens() {
  return (
    <section className="mq-screen" id="mq-reportagens">
      <div className="tvsg-yt-gallery tvsg-yt-mode-grid" style={{ "--tvsg-yt-cols": 3 } as React.CSSProperties} role="region" aria-label="Vídeos do Canal do YouTube">
        <div className="tvsg-yt-new-banner" style={{ display: "none" }} role="status" aria-live="polite" />
        <div className="tvsg-yt-filter-bar" aria-label="Pesquisa e filtros do YouTube">
          <div className="tvsg-yt-source-tabs">
            <button type="button" className="tvsg-yt-tab-btn" data-yt-source="streams">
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
        <div className="tvsg-yt-featured-slot" />
        <div className="tvsg-yt-grid" />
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
