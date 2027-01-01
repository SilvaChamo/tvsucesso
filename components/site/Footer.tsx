import Div3 from "./Div3";

const PRONTO_CSS = `.elementor-location-footer{transition:opacity .35s ease}html[data-mq-carrega] .elementor-location-footer,body:has(.tvsg-np-filtered-grid.is-loading) .elementor-location-footer,body:has(.mq-categoria [data-np-filtered-view][style*="display: none"]) .elementor-location-footer{visibility:hidden;opacity:0;transition:none}html[data-mq-carrega] .tvsg-load-more-wrap{visibility:hidden}`;
const PRONTO_JS = `(function(d){if(document.readyState==="complete")return;d.setAttribute("data-mq-carrega","");function p(){d.removeAttribute("data-mq-carrega")}addEventListener("load",p);setTimeout(p,6000)})(document.documentElement)`;

export default function Footer() {
  return (
    <>
    {/* o rodapé só aparece com a página pronta; enquanto carrega não se mostra (6s de segurança) */}
    <style dangerouslySetInnerHTML={{ __html: PRONTO_CSS }} />
    <script dangerouslySetInnerHTML={{ __html: PRONTO_JS }} />
    {/* trocar de menu sem recarregar */}
    <script defer src={"/original/js/menu.js?v=" + process.env.NEXT_PUBLIC_VERSAO} />
    <footer data-elementor-type="footer" data-elementor-id="82" className="elementor elementor-82 elementor-location-footer" data-elementor-post-type="elementor_library">
      {" "}
      <Div3 />
      {" "}
      <div className="elementor-element elementor-element-fd4ce3d e-flex e-con-boxed e-con e-parent" data-id="fd4ce3d" data-element_type="container" data-e-type="container" data-settings={"{\"background_background\":\"classic\"}"}>
        {" "}
        <div className="e-con-inner">
          {" "}
          <nav className="mq-atalhos" aria-label="Atalhos">
            <a href="/assistir-ao-vivo">
              {"TV em directo"}
            </a>
            <a href="/programacao">
              {"Programação"}
            </a>
            <a href="https://tvsucesso.co.mz/noticias/">
              {"Notícias"}
            </a>
            <a href="/entretenimento#reportagens" data-go="reportagens">
              {"Reportagens"}
            </a>
          </nav>
          <div className="elementor-element elementor-element-c6b8f33 elementor-widget elementor-widget-heading" data-id="c6b8f33" data-element_type="widget" data-e-type="widget" data-widget_type="heading.default">
            {" "}
            <div className="elementor-widget-container">
              {" "}
              <h2 className="elementor-heading-title elementor-size-default">
                {"Tv Sucesso 2026 - Todos Direitos Reservados"}
              </h2>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
      </div>
      {" "}
    </footer>
    </>
  );
}
