import MqEntretenimento from "./MqEntretenimento";
import MqPrograma from "./MqPrograma";
import ReportagensIniciais from "./ReportagensIniciais";

export default function IsLandscape() {
  return (
    <div className="tvsg-fb-gallery is-landscape tvsg-fb-mode-grid" style={{"--tvsg-fb-cols": "3"} as React.CSSProperties}>
      <div className="mq-top">
        <div className="tvsg-fb-filters">
          <button type="button" className="tvsg-fb-filter-btn is-active mq-pill">
            {"Todos"}
          </button>
          {/* categorias e programas, como no painel */}
          <button type="button" className="tvsg-fb-filter-btn mq-progsel mq-btn-cats" aria-haspopup="menu" {...{ popovertarget: "mq-cats" }}>
            {"Todas as categorias"}
          </button>
          <div id="mq-cats" className="mq-progs" {...{ popover: "auto" }} />
          <button type="button" className="tvsg-fb-filter-btn mq-progsel mq-btn-progs" aria-haspopup="menu" {...{ popovertarget: "mq-progs" }}>
            {"Todos os programas"}
          </button>
          <div id="mq-progs" className="mq-progs" {...{ popover: "auto" }} />
          <button type="button" className="tvsg-fb-filter-btn mq-progsel mq-btn-subprogs" aria-haspopup="menu" {...{ popovertarget: "mq-subprogs" }}>
            {"Todos os subprogramas"}
          </button>
          <div id="mq-subprogs" className="mq-progs" {...{ popover: "auto" }} />
        </div>
        {/* cada programa em que se pode participar tem o seu botão */}
        <div className="mq-parts">
          <a className="mq-next" href="#perfis" data-go="perfis" data-part="Magia do Amor">
            {"Ver participantes do próximo programa"}
          </a>
          <a className="mq-next" href="#terapia" data-go="terapia" data-part="Terapia de Amor">
            {"Quero participar"}
          </a>
          <a className="mq-next" href="#porta" data-go="porta" data-part="Porta da Esperança">
            {"Enviar carta"}
          </a>
        </div>
        <a className="mq-next mq-now" href="#magia" data-live="magia" style={{display: "none"}}>
          {"Ver em directo"}
        </a>
        <div className="mq-title">
          <button type="button" className="tvsg-fb-filter-btn is-active" data-go="inscricao">
            {"Candidatar-se"}
          </button>
        </div>
        <div className="mq-back">
          <button type="button" className="tvsg-fb-filter-btn is-active" data-go="perfis">
            {"Voltar aos participantes"}
          </button>
        </div>
        <div className="mq-row mq-subs">
          <label htmlFor="mq-sub">
            {"Programação"}
          </label>
          <select id="mq-sub" className="tvsg-fb-select">
            <option value="magia">
              {"Magia do Amor"}
            </option>
            <option value="terapia">
              {"Terapia de Amor"}
            </option>
            <option value="porta">
              {"Porta da Esperança"}
            </option>
          </select>
        </div>
        <div className="mq-row mq-acts">
          <button type="button" className="tvsg-fb-filter-btn is-active" data-go="inscricao" data-for="magia">
            {"Quero participar"}
          </button>
          <button type="button" className="tvsg-fb-filter-btn is-active" data-go="terapia" data-for="terapia">
            {"Quero participar"}
          </button>
          <button type="button" className="tvsg-fb-filter-btn is-active" data-go="porta" data-for="porta">
            {"Enviar carta"}
          </button>
        </div>
      </div>
      <MqEntretenimento />
      <ReportagensIniciais />
      <MqPrograma />
      <section className="mq-screen" id="mq-batidas">
        <div className="mq-live" data-player="batidas" />
        <div className="mq-head">
          <div>
            <h2>
              {"Programas anteriores"}
            </h2>
            <p>
              {"Os momentos que já passaram no ar"}
            </p>
          </div>
        </div>
        <div className="tvsg-fb-grid">
          <article className="tvsg-fb-card is-video" role="button" tabIndex={0} data-program="batidas" data-tvsg-fb-video={"{\"title\": \"BATIDAS |EDIÇÃO DE QUINTA-FEIRA |24|12|2026\", \"url\": \"https://www.facebook.com/tvsucessoofficial/videos/1180261294365289/\"}"}>
            <div className="tvsg-fb-thumb-wrap">
              <img loading="lazy" decoding="async" className="tvsg-fb-thumb" alt="BATIDAS |EDIÇÃO DE QUINTA-FEIRA |24|12|2026" src="/maquete-ficheiros/52c63d7cb8d5.jpg" />
              <span className="tvsg-fb-play-btn" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"BATIDAS |EDIÇÃO DE QUINTA-FEIRA |24|12|2026"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Batidas"}
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card is-video" role="button" tabIndex={0} data-program="batidas" data-tvsg-fb-video={"{\"title\": \"BATIDAS |EDIÇÃO DE QUARTA-FEIRA |11|11|2026\", \"url\": \"https://www.facebook.com/tvsucessoofficial/videos/1877941840323271/\"}"}>
            <div className="tvsg-fb-thumb-wrap">
              <img loading="lazy" decoding="async" className="tvsg-fb-thumb" alt="BATIDAS |EDIÇÃO DE QUARTA-FEIRA |11|11|2026" src="/maquete-ficheiros/486a7799a26c.jpg" />
              <span className="tvsg-fb-play-btn" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"BATIDAS |EDIÇÃO DE QUARTA-FEIRA |11|11|2026"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Batidas"}
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card is-video" role="button" tabIndex={0} data-program="batidas" data-tvsg-fb-video={"{\"title\": \"BATIDAS |EDIÇÃO DE QUARTA-FEIRA |14|10|2026\", \"url\": \"https://www.facebook.com/tvsucessoofficial/videos/988556386836901/\"}"}>
            <div className="tvsg-fb-thumb-wrap">
              <img loading="lazy" decoding="async" className="tvsg-fb-thumb" alt="BATIDAS |EDIÇÃO DE QUARTA-FEIRA |14|10|2026" src="/maquete-ficheiros/45a4e865107a.jpg" />
              <span className="tvsg-fb-play-btn" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"BATIDAS |EDIÇÃO DE QUARTA-FEIRA |14|10|2026"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Batidas"}
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card is-video" role="button" tabIndex={0} data-program="batidas" data-tvsg-fb-video={"{\"title\": \"BATIDAS |EDIÇÃO DE QUINTA-FEIRA |24|09|2026\", \"url\": \"https://www.facebook.com/tvsucessoofficial/videos/949424434880759/\"}"}>
            <div className="tvsg-fb-thumb-wrap">
              <img loading="lazy" decoding="async" className="tvsg-fb-thumb" alt="BATIDAS |EDIÇÃO DE QUINTA-FEIRA |24|09|2026" src="/maquete-ficheiros/55fafbd12606.jpg" />
              <span className="tvsg-fb-play-btn" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"BATIDAS |EDIÇÃO DE QUINTA-FEIRA |24|09|2026"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Batidas"}
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card is-video" role="button" tabIndex={0} data-program="batidas" data-tvsg-fb-video={"{\"title\": \"BATIDAS |EDIÇÃO DE SEXTA-FEIRA |04|09|2026\", \"url\": \"https://www.facebook.com/tvsucessoofficial/videos/4560396527511429/\"}"}>
            <div className="tvsg-fb-thumb-wrap">
              <img loading="lazy" decoding="async" className="tvsg-fb-thumb" alt="BATIDAS |EDIÇÃO DE SEXTA-FEIRA |04|09|2026" src="/maquete-ficheiros/b793c71042a8.jpg" />
              <span className="tvsg-fb-play-btn" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"BATIDAS |EDIÇÃO DE SEXTA-FEIRA |04|09|2026"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Batidas"}
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card is-video" role="button" tabIndex={0} data-program="batidas" data-tvsg-fb-video={"{\"title\": \"BATIDAS |EDIÇÃO DE SEXTA-FEIRA 23|10|2026\", \"url\": \"https://www.facebook.com/tvsucessoofficial/videos/1070691049350044/\"}"}>
            <div className="tvsg-fb-thumb-wrap">
              <img loading="lazy" decoding="async" className="tvsg-fb-thumb" alt="BATIDAS |EDIÇÃO DE SEXTA-FEIRA 23|10|2026" src="/maquete-ficheiros/b5411c9e46fd.jpg" />
              <span className="tvsg-fb-play-btn" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"BATIDAS |EDIÇÃO DE SEXTA-FEIRA 23|10|2026"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Batidas"}
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card is-video" role="button" tabIndex={0} data-tvsg-fb-video={"{\"title\": \"BATIDAS |EDIÇÃO DE SEXTA-FEIRA |10|04|2026\", \"url\": \"https://www.facebook.com/tvsucessoofficial/videos/27501270016139621/\"}"} data-program="batidas">
            <div className="tvsg-fb-thumb-wrap">
              <img loading="lazy" decoding="async" className="tvsg-fb-thumb" alt="BATIDAS |EDIÇÃO DE SEXTA-FEIRA |10|04|2026" src="/maquete-ficheiros/2dda786edfc3.jpg" />
              <span className="tvsg-fb-play-btn" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"BATIDAS |EDIÇÃO DE SEXTA-FEIRA |10|04|2026"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Batidas"}
              </div>
            </div>
          </article>
        </div>
      </section>
      <dialog autoFocus tabIndex={-1} className="mq-pop" id="mq-inscricao" aria-label="Inscrição">
        <button type="button" className="mq-x" aria-label="Fechar">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <div className="mq-head">
          <div>
            <div className="mq-brand">
              <img decoding="async" src="/maquete-ficheiros/cbfe1cfb287e.jpg" alt="Tv Sucesso" />
              <span>
                <i aria-hidden="true" />
                {"Magia do Amor"}
              </span>
            </div>
          </div>
          <div className="mq-row" />
        </div>
        <form className="mq-form mq-send" data-done="Inscrição recebida. A produção confirma os dados antes de o perfil aparecer">
          <label className="mq-field">
            <span>
              {"Eu sou"}
            </span>
            <select className="tvsg-fb-select">
              <option>
                {"Mulher"}
              </option>
              <option>
                {"Homem"}
              </option>
            </select>
          </label>
          <label className="mq-field">
            <span>
              {"Nome completo"}
            </span>
            <input maxLength={40} type="text" className="tvsg-fb-search-input" placeholder="O seu nome completo" required />
          </label>
          <label className="mq-field">
            <span>
              {"Idade"}
            </span>
            <input min="18" max="99" type="number" className="tvsg-fb-search-input" placeholder="Mínimo 18 anos" required />
          </label>
          <label className="mq-field">
            <span>
              {"Estado civil"}
            </span>
            <select className="tvsg-fb-select">
              <option>
                {"Solteiro(a)"}
              </option>
              <option>
                {"Separado(a)"}
              </option>
              <option>
                {"Divorciado(a)"}
              </option>
              <option>
                {"Viúvo(a)"}
              </option>
            </select>
          </label>
          <label className="mq-field">
            <span>
              {"Separado(a) há quantos anos"}
            </span>
            <input min="0" max="80" type="number" className="tvsg-fb-search-input" placeholder="Deixe vazio se não se aplica" />
          </label>
          <h3 className="mq-full mq-group">
            {"Sobre mim"}
          </h3>
          <label className="mq-field">
            <span>
              {"Nível académico"}
            </span>
            <input maxLength={30} type="text" className="tvsg-fb-search-input" placeholder="Última classe ou curso" />
          </label>
          <label className="mq-field">
            <span>
              {"Empregado(a) ou desempregado(a)"}
            </span>
            <select className="tvsg-fb-select">
              <option>
                {"Empregado(a)"}
              </option>
              <option>
                {"Desempregado(a)"}
              </option>
            </select>
          </label>
          <label className="mq-field">
            <span>
              {"Tipo de emprego"}
            </span>
            <input type="text" maxLength={40} className="tvsg-fb-search-input mq-job-type" placeholder="Ex.: Vendedor, professor, motorista" />
          </label>
          <label className="mq-field">
            <span>
              {"Com quem mora"}
            </span>
            <input maxLength={30} type="text" className="tvsg-fb-search-input" placeholder="Sozinho(a), pais, filhos" />
          </label>
          <label className="mq-field">
            <span>
              {"Onde mora"}
            </span>
            <input maxLength={30} type="text" className="tvsg-fb-search-input" placeholder="Cidade ou bairro" />
          </label>
          <label className="mq-field">
            <span>
              {"Quantos filhos"}
            </span>
            <input min="0" max="20" type="number" className="tvsg-fb-search-input" placeholder="0" />
          </label>
          <label className="mq-field mq-full">
            <span>
              {"O que gosta"}
            </span>
            <input maxLength={60} type="text" className="tvsg-fb-search-input" placeholder="O que faz nos tempos livres" />
          </label>
          <h3 className="mq-full mq-group">
            {"Contactos e fotografias"}
          </h3>
          <label className="mq-field">
            <span>
              {"Telefone (só a produção vê)"}
            </span>
            <input maxLength={20} type="tel" className="tvsg-fb-search-input" placeholder="Número de telefone" required />
          </label>
          <label className="mq-field">
            <span>
              {"E-mail"}
            </span>
            <input maxLength={60} type="email" className="tvsg-fb-search-input" placeholder="Para entrar na sua área" />
          </label>
          <label className="mq-field">
            <span>
              {"Senha"}
            </span>
            <span className="mq-pass">
              <input type="password" className="tvsg-fb-search-input" placeholder="Escolha uma senha" />
              <button type="button" className="mq-eye" aria-label="Mostrar ou esconder a senha">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </span>
          </label>
          <label className="mq-field">
            <span>
              {"Foto de capa"}
            </span>
            <input type="file" accept="image/*" className="tvsg-fb-search-input" />
          </label>
          <label className="mq-field mq-full">
            <span>
              {"Mais fotografias (opcional, até 4)"}
            </span>
            <input type="file" multiple accept="image/*" className="tvsg-fb-search-input" />
          </label>
          <label className="mq-field mq-full">
            <span>
              {"O que procura"}
            </span>
            <textarea maxLength={120} className="tvsg-fb-search-input" rows={4} placeholder="Descreva quem procura e o que não aceita" />
          </label>
          <label className="mq-check mq-full">
            <input type="checkbox" required />
            {"Tenho 18 anos ou mais"}
          </label>
          <label className="mq-check mq-full">
            <input type="checkbox" required />
            {"Autorizo o uso do meu nome e imagem no programa"}
          </label>
          <div className="mq-full mq-row">
            <button type="submit" className="tvsg-fb-filter-btn is-active">
              {"Enviar inscrição"}
            </button>
          </div>
        </form>
      </dialog>
      <dialog autoFocus tabIndex={-1} className="mq-pop" id="mq-terapia" aria-label="Terapia de Amor: quero participar">
        <button type="button" className="mq-x" aria-label="Fechar">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <div className="mq-head">
          <div>
            <div className="mq-brand">
              <img decoding="async" src="/maquete-ficheiros/cbfe1cfb287e.jpg" alt="Tv Sucesso" />
              <span>
                <i aria-hidden="true" />
                {"Terapia de Amor"}
              </span>
            </div>
          </div>
        </div>
        <form className="mq-form mq-send" data-done="Pedido recebido. A produção liga-lhe antes do próximo programa">
          <label className="mq-field">
            <span>
              {"Nome"}
            </span>
            <input type="text" className="tvsg-fb-search-input" placeholder="O seu nome" required />
          </label>
          <label className="mq-field">
            <span>
              {"Idade"}
            </span>
            <input type="number" className="tvsg-fb-search-input" placeholder="Mínimo 18 anos" min="18" required />
          </label>
          <label className="mq-field">
            <span>
              {"Cidade ou bairro"}
            </span>
            <input type="text" className="tvsg-fb-search-input" placeholder="Onde vive" required />
          </label>
          <label className="mq-field">
            <span>
              {"Telefone (só a produção vê)"}
            </span>
            <input type="tel" className="tvsg-fb-search-input" placeholder="Número de telefone" required />
          </label>
          <label className="mq-field mq-full">
            <span>
              {"O seu problema"}
            </span>
            <textarea className="tvsg-fb-search-input" rows={5} placeholder="Conte o que se passa e o que gostaria de resolver" required />
          </label>
          <label className="mq-check mq-full">
            <input type="checkbox" required />
            {"Tenho 18 anos ou mais"}
          </label>
          <label className="mq-check mq-full">
            <input type="checkbox" required />
            {"Aceito apresentar o meu caso no programa"}
          </label>
          <div className="mq-full mq-row">
            <button type="submit" className="tvsg-fb-filter-btn is-active">
              {"Marcar participação"}
            </button>
          </div>
        </form>
      </dialog>
      <dialog autoFocus tabIndex={-1} className="mq-pop" id="mq-porta" aria-label="Porta da Esperança: enviar carta">
        <button type="button" className="mq-x" aria-label="Fechar">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <div className="mq-head">
          <div>
            <div className="mq-brand">
              <img decoding="async" src="/maquete-ficheiros/cbfe1cfb287e.jpg" alt="Tv Sucesso" />
              <span>
                <i aria-hidden="true" />
                {"Porta da Esperança"}
              </span>
            </div>
          </div>
        </div>
        <form className="mq-form mq-send" data-done="Carta recebida. A produção liga-lhe se for seleccionada">
          <label className="mq-field">
            <span>
              {"Nome"}
            </span>
            <input type="text" className="tvsg-fb-search-input" placeholder="O seu nome" required />
          </label>
          <label className="mq-field">
            <span>
              {"Idade"}
            </span>
            <input type="number" className="tvsg-fb-search-input" placeholder="Mínimo 18 anos" min="18" required />
          </label>
          <label className="mq-field">
            <span>
              {"Cidade ou bairro"}
            </span>
            <input type="text" className="tvsg-fb-search-input" placeholder="Onde vive" required />
          </label>
          <label className="mq-field">
            <span>
              {"Telefone (só a produção vê)"}
            </span>
            <input type="tel" className="tvsg-fb-search-input" placeholder="Número de telefone" required />
          </label>
          <label className="mq-field mq-full">
            <span>
              {"A sua carta"}
            </span>
            <textarea className="tvsg-fb-search-input" rows={5} placeholder="Escreva o seu pedido e explique a sua situação" required />
          </label>
          <label className="mq-field mq-full">
            <span>
              {"Fotografias ou documentos (opcional, até 4)"}
            </span>
            <input type="file" multiple accept="image/*,.pdf" className="tvsg-fb-search-input" />
          </label>
          <label className="mq-check mq-full">
            <input type="checkbox" required />
            {"Autorizo o uso do meu nome, imagem e história no programa"}
          </label>
          <div className="mq-full mq-row">
            <button type="submit" className="tvsg-fb-filter-btn is-active">
              {"Enviar carta"}
            </button>
          </div>
        </form>
      </dialog>
      <section className="mq-screen" id="mq-perfis">
        <div className="tvsg-fb-grid">
          <article className="tvsg-fb-card mq-person" data-program="mq">
            <div className="tvsg-fb-thumb-wrap">
              <img className="tvsg-fb-thumb" alt="Ilustração de Ana" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMxYzJlNWMiLz48cmVjdCB4PSIxMzQiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIxNTAiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIyMzgiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIyNTQiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjZTVhOTNjIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjOGQ1YTNiIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM4ZDVhM2IiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+" />
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Ana, 29 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Matola · Vendedora, mãe de um filho"}
              </div>
              <div className="tvsg-fb-subtitle">
                <b>
                  {"Procura:"}
                </b>
                {" Um homem responsável que goste de crianças"}
              </div>
              <div className="mq-row">
                <button type="button" className="tvsg-fb-filter-btn is-active" data-go="candidata" data-cand="Ana">
                  {"Saber mais sobre a candidata"}
                </button>
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card mq-person" data-program="mq">
            <div className="tvsg-fb-thumb-wrap">
              <img className="tvsg-fb-thumb" alt="Ilustração de Célia" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMzYjFmM2YiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSIxMTIiIHI9Ijg4IiBmaWxsPSIjMTIwYzA4Ii8+PHBhdGggZD0iTTgwIDMwMGM2LTY2IDUyLTk4IDEyMC05OHMxMTQgMzIgMTIwIDk4eiIgZmlsbD0iIzJhOWQ4ZiIvPjxyZWN0IHg9IjE4MCIgeT0iMTU4IiB3aWR0aD0iNDAiIGhlaWdodD0iNTYiIHJ4PSIxOCIgZmlsbD0iIzdhNGEzMCIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIxMjIiIHJ4PSI1MiIgcnk9IjYyIiBmaWxsPSIjN2E0YTMwIi8+PHBhdGggZD0iTTE0OCAxMTJjMC00MCAyMi02MiA1Mi02MnM1MiAyMiA1MiA2MmMtMjItMTAtMzYtMjgtNDAtNDAtMTQgMjItMzggMzYtNjQgNDB6IiBmaWxsPSIjMTIwYzA4Ii8+PGNpcmNsZSBjeD0iMTgwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMjIwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTE4MiAxNTJxMTggMTQgMzYgMCIgc3Ryb2tlPSIjNWEyYTIwIiBzdHJva2Utd2lkdGg9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==" />
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Célia, 34 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Maputo · Enfermeira, gosta de dançar"}
              </div>
              <div className="tvsg-fb-subtitle">
                <b>
                  {"Procura:"}
                </b>
                {" Alguém alegre e trabalhador"}
              </div>
              <div className="mq-row">
                <button type="button" className="tvsg-fb-filter-btn is-active" data-go="candidata" data-cand="Célia">
                  {"Saber mais sobre a candidata"}
                </button>
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card mq-person" data-program="mq">
            <div className="tvsg-fb-thumb-wrap">
              <img className="tvsg-fb-thumb" alt="Ilustração de Rosa" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMxMjM2M2EiLz48cGF0aCBkPSJNMTMyIDExOGMwLTQ4IDMwLTc2IDY4LTc2czY4IDI4IDY4IDc2djExMmgtMTM2eiIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik04MCAzMDBjNi02NiA1Mi05OCAxMjAtOThzMTE0IDMyIDEyMCA5OHoiIGZpbGw9IiNkMTQ5NWIiLz48cmVjdCB4PSIxODAiIHk9IjE1OCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjU2IiByeD0iMTgiIGZpbGw9IiNhMDZhNDUiLz48ZWxsaXBzZSBjeD0iMjAwIiBjeT0iMTIyIiByeD0iNTIiIHJ5PSI2MiIgZmlsbD0iI2EwNmE0NSIvPjxwYXRoIGQ9Ik0xNDggMTEyYzAtNDAgMjItNjIgNTItNjJzNTIgMjIgNTIgNjJjLTIyLTEwLTM2LTI4LTQwLTQwLTE0IDIyLTM4IDM2LTY0IDQweiIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik0xODIgMTUycTE4IDE0IDM2IDAiIHN0cm9rZT0iIzVhMmEyMCIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=" />
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Rosa, 26 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Boane · Cabeleireira, vive com a família"}
              </div>
              <div className="tvsg-fb-subtitle">
                <b>
                  {"Procura:"}
                </b>
                {" Uma relação séria e com respeito"}
              </div>
              <div className="mq-row">
                <button type="button" className="tvsg-fb-filter-btn is-active" data-go="candidata" data-cand="Rosa">
                  {"Saber mais sobre a candidata"}
                </button>
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card mq-person" data-program="mq">
            <div className="tvsg-fb-thumb-wrap">
              <img className="tvsg-fb-thumb" alt="Ilustração de Telma" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiM0MDJhMTQiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSI1MCIgcj0iMzAiIGZpbGw9IiMxMjBjMDgiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjNGM2ZWY1Ii8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjNmY0MDI4Ii8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM2ZjQwMjgiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxMjBjMDgiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+" />
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Telma, 31 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Beira · Professora, gosta de ler"}
              </div>
              <div className="tvsg-fb-subtitle">
                <b>
                  {"Procura:"}
                </b>
                {" Um companheiro calmo e honesto"}
              </div>
              <div className="mq-row">
                <button type="button" className="tvsg-fb-filter-btn is-active" data-go="candidata" data-cand="Telma">
                  {"Saber mais sobre a candidata"}
                </button>
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card mq-person" data-program="mq">
            <div className="tvsg-fb-thumb-wrap">
              <img className="tvsg-fb-thumb" alt="Ilustração de Nélia" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMyMDMwNWYiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjZjQ4NDVmIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjOWE2MzQwIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM5YTYzNDAiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+" />
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Nélia, 24 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Xai-Xai · Estudante de contabilidade"}
              </div>
              <div className="tvsg-fb-subtitle">
                <b>
                  {"Procura:"}
                </b>
                {" Um jovem com planos para o futuro"}
              </div>
              <div className="mq-row">
                <button type="button" className="tvsg-fb-filter-btn is-active" data-go="candidata" data-cand="Nélia">
                  {"Saber mais sobre a candidata"}
                </button>
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card mq-person" data-program="mq">
            <div className="tvsg-fb-thumb-wrap">
              <img className="tvsg-fb-thumb" alt="Ilustração de Graça" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMxZjNkMmIiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjOWQ0ZWRkIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjODA1MDJmIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM4MDUwMmYiLz48cGF0aCBkPSJNMTQyIDEwOGMwLTQ0IDI0LTcwIDU4LTcwczU4IDI2IDU4IDcwYy0zMi0yMC04NC0yMC0xMTYgMHoiIGZpbGw9IiM5ZDRlZGQiLz48Y2lyY2xlIGN4PSIyNTIiIGN5PSI1NiIgcj0iMTgiIGZpbGw9IiM5ZDRlZGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+" />
            </div>
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Graça, 38 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Inhambane · Comerciante, mãe de duas meninas"}
              </div>
              <div className="tvsg-fb-subtitle">
                <b>
                  {"Procura:"}
                </b>
                {" Um homem maduro, sem vícios"}
              </div>
              <div className="mq-row">
                <button type="button" className="tvsg-fb-filter-btn is-active" data-go="candidata" data-cand="Graça">
                  {"Saber mais sobre a candidata"}
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
      <section className="mq-screen" id="mq-ela">
        <div className="mq-head">
          <div>
            <h2>
              {"3 homens interessados"}
            </h2>
            <p>
              {"Só você vê esta lista. Todos os que confirmarem presença sobem ao palco no domingo"}
            </p>
          </div>
          <div className="mq-row" />
        </div>
        <div className="tvsg-fb-grid">
          <article className="tvsg-fb-card" data-program="mq" data-search="carlos, 33 anos mq">
            {" "}
            <div className="tvsg-fb-thumb-wrap mq-sil">
              <svg viewBox="0 0 24 24" width="56" height="56" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
              </svg>
            </div>
            {" "}
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Carlos, 33 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Matola · Motorista. Quero formar família"}
              </div>
              <div className="mq-tag">
                {"Presença confirmada"}
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card" data-program="mq" data-search="jorge, 41 anos mq">
            {" "}
            <div className="tvsg-fb-thumb-wrap mq-sil">
              <svg viewBox="0 0 24 24" width="56" height="56" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
              </svg>
            </div>
            {" "}
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Jorge, 41 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Maputo · Professor. Viúvo, dois filhos"}
              </div>
              <div className="mq-tag">
                {"Presença confirmada"}
              </div>
            </div>
          </article>
          <article className="tvsg-fb-card" data-program="mq" data-search="nelson, 30 anos mq">
            {" "}
            <div className="tvsg-fb-thumb-wrap mq-sil">
              <svg viewBox="0 0 24 24" width="56" height="56" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
              </svg>
            </div>
            {" "}
            <div className="tvsg-fb-meta">
              <h3 className="tvsg-fb-title">
                {"Nelson, 30 anos"}
              </h3>
              <div className="tvsg-fb-subtitle">
                {"Marracuene · Mecânico. Calmo e trabalhador"}
              </div>
              <div className="mq-tag">
                {"Presença por confirmar"}
              </div>
            </div>
          </article>
        </div>
      </section>
      <section className="mq-screen" id="mq-candidata">
        <div className="mq-cand">
          <div>
            <img className="mq-photo" alt="" />
            <div className="mq-photos" />
          </div>
          <div className="mq-info">
            <h3>
              {"Dados pessoais"}
            </h3>
            <dl>
              <div>
                <dt>
                  {"Nome completo:"}
                </dt>
                <dd data-f="nome" />
              </div>
              <div>
                <dt>
                  {"Idade:"}
                </dt>
                <dd data-f="idade" />
              </div>
              <div>
                <dt>
                  {"Estado civil:"}
                </dt>
                <dd data-f="civil" />
              </div>
              <div>
                <dt>
                  {"Separada há quantos anos:"}
                </dt>
                <dd data-f="sep" />
              </div>
            </dl>
            <h3>
              {"Sobre mim"}
            </h3>
            <dl>
              <div>
                <dt>
                  {"Nível académico:"}
                </dt>
                <dd data-f="nivel" />
              </div>
              <div>
                <dt>
                  {"Empregada ou desempregada:"}
                </dt>
                <dd data-f="emp" />
              </div>
              <div>
                <dt>
                  {"Com quem mora:"}
                </dt>
                <dd data-f="com" />
              </div>
              <div>
                <dt>
                  {"Onde mora:"}
                </dt>
                <dd data-f="onde" />
              </div>
              <div>
                <dt>
                  {"Quantos filhos:"}
                </dt>
                <dd data-f="filhos" />
              </div>
              <div>
                <dt>
                  {"O que gosta:"}
                </dt>
                <dd data-f="gosta" />
              </div>
            </dl>
            <h3>
              {"O que procura"}
            </h3>
            <p className="mq-want" />
            <button type="button" className="tvsg-fb-filter-btn is-active" data-go="interesse">
              {"Mostrar interesse"}
            </button>
          </div>
        </div>
        <div className="mq-terms">
          <p>
            <b>
              {"NOTA:"}
            </b>
            {" É obrigatório seguir os termos e condições de candidatura: Quem marcar presença e não comparecer fica impedido de voltar a participar neste programa e, prestar informações falsas, também viola os termos da candidatura e pode levar ao bloqueio em todos os programas da TV Sucesso."}
          </p>
        </div>
      </section>
      <section className="mq-screen" id="mq-ele">
        <div className="mq-head">
          <div>
            <h2 />
            <p />
          </div>
        </div>
        <div className="mq-ele-box" />
      </section>
      <dialog autoFocus tabIndex={-1} className="mq-pop" id="mq-ler" aria-label="Leitura">
        <button type="button" className="mq-x" aria-label="Fechar">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <div className="mq-head">
          <div>
            <div className="mq-brand">
              <img decoding="async" src="/maquete-ficheiros/cbfe1cfb287e.jpg" alt="Tv Sucesso" />
              <span>
                <i aria-hidden="true" />
                {"Porta da Esperança"}
              </span>
            </div>
          </div>
        </div>
        <div className="mq-read" />
      </dialog>
    </div>
  );
}
