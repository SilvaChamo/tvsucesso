export default function MqDashwrap() {
  return (
    <div className="tvsg-fb-gallery mq-dashwrap">
      <section className="mq-screen" id="mq-producao">
        {" "}
        <div className="d-red" />
        <div className="d-frame" />
        {" "}
        <div className="d-logo">
          <img decoding="async" src="/maquete-ficheiros/cbfe1cfb287e.jpg" alt="" />
          <b>
            {"TV SUCESSO"}
          </b>
          <small>
            {"Painel da produção"}
          </small>
        </div>
        {" "}
        <b className="d-title">
          <span />
          <span />
        </b>
        <small className="d-sub">
          {"Resumo da actividade da produção"}
        </small>
        <div className="d-top">
          <a href="#programa" data-go="programa">
            {"Domingo, 17:30"}
          </a>
          <a href="#entretenimento" data-go="entretenimento">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </svg>
            {"Ver site"}
          </a>
        </div>
        {" "}
        <button type="button" className="d-round d-user" {...{ popovertarget: "d-conta" }} aria-label="Conta">
          <svg viewBox="1162 53.1 38 38" aria-hidden="true" preserveAspectRatio="none">
            <path d="M1187.18 67.98 C1187.18 71.24 1184.53 73.89 1181.27 73.89 C1178.01 73.89 1175.36 71.24 1175.36 67.98 C1175.36 64.71 1178.01 62.07 1181.27 62.07 C1184.53 62.07 1187.18 64.71 1187.18 67.98 Z" fill="none" stroke="#999" />
            <path d="M1172.73 82.10 C1172.73 77.56 1176.41 73.89 1180.94 73.89 L1180.94 73.89 C1185.47 73.89 1189.15 77.56 1189.15 82.10" fill="none" stroke="#999" />
          </svg>
        </button>
        <button type="button" className="d-round d-off" data-go="entretenimento" aria-label="Sair do painel">
          <svg viewBox="1220.1 53 38.2 38.2" aria-hidden="true">
            <path d="M1238.73 84.18 C1234.48 84.00 1230.70 81.14 1229.39 77.10 C1228.17 73.33 1229.22 69.41 1231.78 66.76 C1232.49 66.02 1233.71 66.15 1234.29 66.99 C1234.76 67.64 1234.68 68.52 1234.13 69.10 C1232.31 71.01 1231.64 73.88 1232.72 76.56 C1233.60 78.73 1235.57 80.34 1237.88 80.75 C1242.28 81.55 1246.13 78.17 1246.13 73.91 C1246.13 71.91 1245.30 70.07 1243.86 68.76 C1243.27 68.22 1243.13 67.35 1243.54 66.66 L1243.54 66.66 C1244.07 65.79 1245.28 65.58 1246.04 66.26 C1248.20 68.19 1249.44 70.93 1249.44 73.91 C1249.44 79.72 1244.59 84.42 1238.73 84.18" fill="currentColor" />
            <path d="M1239.16 74.57 L1239.16 74.57 C1238.25 74.57 1237.51 73.83 1237.51 72.91 L1237.51 61.64 C1237.51 60.72 1238.25 59.98 1239.16 59.98 C1240.08 59.98 1240.82 60.72 1240.82 61.64 L1240.82 72.91 C1240.82 73.83 1240.08 74.57 1239.16 74.57" fill="currentColor" />
          </svg>
        </button>
        {" "}
        <div id="d-conta" popover="">
          <b>
            {"Silva Chamo"}
          </b>
          <small>
            {"silva.chamo@gmail.com"}
          </small>
          <a href="#producao/perfil" data-sec="perfil">
            {"Configuração da conta"}
          </a>
          <a href="#producao/utilizadores" data-sec="utilizadores">
            {"Utilizadores"}
          </a>
        </div>
        {" "}
        <div className="d-content">
          <div className="mq-main">
            <div className="mq-head">
              <div>
                <h2 />
                <p />
              </div>
              <div className="mq-row">
                <div className="tvsg-fb-filter-bar">
                  <div className="tvsg-fb-search-box">
                    <input type="search" className="tvsg-fb-search-input mq-nopad" placeholder="Pesquisar…" aria-label="Pesquisar" />
                  </div>
                  <select className="tvsg-fb-select" aria-label="Filtrar" />
                </div>
              </div>
            </div>
            <div className="mq-cards" />
            <div className="mq-table">
              <table />
            </div>
          </div>
        </div>
        {" "}
        <nav className="mq-side" aria-label="Painel da produção">
          <button type="button" data-sec="dashboard" className="d-first" title="Dashboard">
            <svg className="d-ic" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="8" height="10" rx="2.5" />
                <rect x="13" y="3" width="8" height="6" rx="2.5" />
                <rect x="13" y="11" width="8" height="10" rx="2.5" />
                <rect x="3" y="15" width="8" height="6" rx="2.5" />
              </g>
            </svg>
            <span>
              {"Dashboard"}
            </span>
            <i className="d-red-tab">
              <svg viewBox="51 148 16 61" aria-hidden="true" preserveAspectRatio="none">
                <path d="M59.70 207.37 L51.00 209.00 L51.00 148.00 L59.70 149.63 C63.93 150.42 67.00 154.12 67.00 158.43 L67.00 198.57 C67.00 202.88 63.93 206.58 59.70 207.37" fill="#f3b443" />
              </svg>
            </i>
          </button>
          <button type="button" data-sec="interesses" title="Interessados">
            <svg className="d-ic" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20.5S3.500 15.5 3.500 9.2A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.500 2.8c0 6.3-8.500 11.3-8.500 11.3z" />
              </g>
            </svg>
            <span>
              {"Interessados"}
            </span>
            <i className="d-red-tab">
              <svg viewBox="51 148 16 61" aria-hidden="true" preserveAspectRatio="none">
                <path d="M59.70 207.37 L51.00 209.00 L51.00 148.00 L59.70 149.63 C63.93 150.42 67.00 154.12 67.00 158.43 L67.00 198.57 C67.00 202.88 63.93 206.58 59.70 207.37" fill="#f3b443" />
              </svg>
            </i>
          </button>
          <button type="button" data-sec="candidaturas" title="Candidaturas">
            <svg className="d-ic" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
                <path d="M14 3v5h5M9 13h6M9 17h4" fill="none" />
              </g>
            </svg>
            <span>
              {"Candidaturas"}
            </span>
            <i className="d-red-tab">
              <svg viewBox="51 148 16 61" aria-hidden="true" preserveAspectRatio="none">
                <path d="M59.70 207.37 L51.00 209.00 L51.00 148.00 L59.70 149.63 C63.93 150.42 67.00 154.12 67.00 158.43 L67.00 198.57 C67.00 202.88 63.93 206.58 59.70 207.37" fill="#f3b443" />
              </svg>
            </i>
          </button>
          <button type="button" data-sec="pedidos" title="Terapia de Amor">
            <svg className="d-ic" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.500a8.500 8.500 0 0 1-12.300 7.600L3 21l1.900-5.700A8.500 8.500 0 1 1 21 11.500z" />
              </g>
            </svg>
            <span>
              {"Terapia de Amor"}
            </span>
            <i className="d-red-tab">
              <svg viewBox="51 148 16 61" aria-hidden="true" preserveAspectRatio="none">
                <path d="M59.70 207.37 L51.00 209.00 L51.00 148.00 L59.70 149.63 C63.93 150.42 67.00 154.12 67.00 158.43 L67.00 198.57 C67.00 202.88 63.93 206.58 59.70 207.37" fill="#f3b443" />
              </svg>
            </i>
          </button>
          <button type="button" data-sec="cartas" title="Cartas">
            <svg className="d-ic" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="M4 7.500l8 6 8-6" fill="none" />
              </g>
            </svg>
            <span>
              {"Cartas"}
            </span>
            <i className="d-red-tab">
              <svg viewBox="51 148 16 61" aria-hidden="true" preserveAspectRatio="none">
                <path d="M59.70 207.37 L51.00 209.00 L51.00 148.00 L59.70 149.63 C63.93 150.42 67.00 154.12 67.00 158.43 L67.00 198.57 C67.00 202.88 63.93 206.58 59.70 207.37" fill="#f3b443" />
              </svg>
            </i>
          </button>
          <button type="button" data-sec="videos" title="Vídeos">
            <svg className="d-ic" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="4" />
                <path d="M10 9l5 3-5 3z" />
              </g>
            </svg>
            <span>
              {"Vídeos"}
            </span>
            <i className="d-red-tab">
              <svg viewBox="51 148 16 61" aria-hidden="true" preserveAspectRatio="none">
                <path d="M59.70 207.37 L51.00 209.00 L51.00 148.00 L59.70 149.63 C63.93 150.42 67.00 154.12 67.00 158.43 L67.00 198.57 C67.00 202.88 63.93 206.58 59.70 207.37" fill="#f3b443" />
              </svg>
            </i>
          </button>
          <button type="button" data-sec="programas" title="Programas">
            <svg className="d-ic" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="16" rx="3" />
                <path d="M3 10h18M8 3v4M16 3v4" fill="none" />
              </g>
            </svg>
            <span>
              {"Programas"}
            </span>
            <i className="d-red-tab">
              <svg viewBox="51 148 16 61" aria-hidden="true" preserveAspectRatio="none">
                <path d="M59.70 207.37 L51.00 209.00 L51.00 148.00 L59.70 149.63 C63.93 150.42 67.00 154.12 67.00 158.43 L67.00 198.57 C67.00 202.88 63.93 206.58 59.70 207.37" fill="#f3b443" />
              </svg>
            </i>
          </button>
          <button type="button" data-sec="participantes" title="Participantes">
            <svg className="d-ic" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="8" r="3.500" />
                <path d="M2.500 20a6.500 6.500 0 0 1 13 0z" />
                <path d="M16 4.500a3.500 3.500 0 0 1 0 7M17.500 14a6.500 6.500 0 0 1 4 6" fill="none" />
              </g>
            </svg>
            <span>
              {"Participantes"}
            </span>
            <i className="d-red-tab">
              <svg viewBox="51 148 16 61" aria-hidden="true" preserveAspectRatio="none">
                <path d="M59.70 207.37 L51.00 209.00 L51.00 148.00 L59.70 149.63 C63.93 150.42 67.00 154.12 67.00 158.43 L67.00 198.57 C67.00 202.88 63.93 206.58 59.70 207.37" fill="#f3b443" />
              </svg>
            </i>
          </button>
        </nav>
        {" "}
        <div className="d-me">
          <i>
            {"SC"}
          </i>
          <b>
            {"Silva Chamo"}
          </b>
          <small>
            {"silva.chamo@gmail.com"}
          </small>
        </div>
        {" "}
        <button type="button" className="d-hide" aria-label="Esconder a barra lateral">
          <svg viewBox="298 586.7 28 61" aria-hidden="true" preserveAspectRatio="none">
            <path d="M318.70 646.03 L318.70 646.03 C313.79 646.95 308.81 647.46 303.81 647.55 L298.00 647.66 L298.00 586.66 L303.64 586.76 C308.69 586.85 313.73 587.36 318.70 588.29 C322.93 589.09 326.00 592.78 326.00 597.09 L326.00 637.23 C326.00 641.54 322.93 645.24 318.70 646.03" fill="#1c2e5c" />
          </svg>
          <svg className="d-in" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" />
            <path d="M21 12H10M14 8l-4 4 4 4" />
          </svg>
          <svg className="d-out" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" />
            <path d="M9 12h11M16 8l4 4-4 4" />
          </svg>
        </button>
        {" "}
        <div id="mq-menu" popover="" />
      </section>
    </div>
  );
}
