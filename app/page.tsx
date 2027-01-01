import PaginaInterior from "@/components/site/PaginaInterior";
import Inicio from "@/components/site/paginas/Inicio";
import PopupEntretenimento from "@/components/site/PopupEntretenimento";

export const metadata = { title: "Página inicial | Tv Sucesso" };

export default function Pagina() {
  return (
    <PaginaInterior classes="home wp-singular page-template page-template-elementor_header_footer page page-id-1648 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-template-full-width elementor-kit-41 elementor-page elementor-page-1648">
      {/* o painel e os atalhos antigos («/#producao», «/#perfis»…) vivem agora no Entretenimento */}
      <script dangerouslySetInnerHTML={{ __html: `if(/^#(producao|entretenimento|reportagens|inscricao|perfis|ela|ele|programa|batidas|candidata|videos|entrevideos)/.test(location.hash))location.replace("/entretenimento"+location.search+location.hash)` }} />
      {/* pedidos já com a página, sem esperar pelo React: os scripts e as imagens do primeiro banner */}
      {["config-home.js", "js/locais.js", "js/tvsg-info-widgets.js", "js/tvsg-public.js", "js/tvsg-news-portal.js", "wp-content/plugins/revslider/public/js/libs/tptools.js", "js/banner.js", "wp-content/plugins/revslider/public/js/sr7.js"].map((f) => (
        <link key={f} rel="preload" as="script" href={`/original/${f}?v=${process.env.NEXT_PUBLIC_VERSAO}`} />
      ))}
      {/* o que o motor do banner pede a seguir, um de cada vez: vem já, para a tela preta durar menos */}
      {["js/libs/webgl.js", "js/libs/effects.js"].map((f) => (
        <link key={f} rel="preload" as="script" href={`/original/wp-content/plugins/revslider/public/${f}?ver=7.1.8`} />
      ))}
      {/* o motor do banner pede-as em modo CORS: sem o «crossOrigin» descarregavam duas vezes */}
      {["2026/12/banner_sucesso-scaled", "2026/09/Layer-1-10"].map((f) => (
        <link key={f} rel="preload" as="image" crossOrigin="anonymous" href={`/original/wp-content/uploads/${f}.webp`} />
      ))}
      <Inicio />
      <PopupEntretenimento />
      {/* secção das categorias: marca quando as 4 imagens chegaram, para as linhas voltarem ao normal */}
      <script dangerouslySetInnerHTML={{ __html: `(function ver(){var s=document.querySelector(".elementor-element-ade6372"),u=s&&[].map.call(s.querySelectorAll(".zoom-bg-hover"),function(q){return(getComputedStyle(q).backgroundImage.match(/url\\("(.+?)"\\)/)||[])[1]});if(!u||u.length<4||!u.every(Boolean))return setTimeout(ver,200);Promise.all(u.map(function(x){var i=new Image();i.src=x;return i.decode()})).then(function(){s.setAttribute("data-img","")},function(){})})()` }} />
    </PaginaInterior>
  );
}
