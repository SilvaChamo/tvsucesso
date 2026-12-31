import PaginaInterior from "@/components/site/PaginaInterior";
import Inicio from "@/components/site/paginas/Inicio";

export const metadata = { title: "Página inicial | Tv Sucesso" };

export default function Pagina() {
  return (
    <PaginaInterior classes="home wp-singular page-template page-template-elementor_header_footer page page-id-1648 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-template-full-width elementor-kit-41 elementor-page elementor-page-1648">
      {/* o painel e os atalhos antigos («/#producao», «/#perfis»…) vivem agora no Entretenimento */}
      <script dangerouslySetInnerHTML={{ __html: `if(/^#(producao|entretenimento|reportagens|inscricao|perfis|ela|ele|programa|batidas|candidata|videos|entrevideos)/.test(location.hash))location.replace("/entretenimento"+location.search+location.hash)` }} />
      <Inicio />
    </PaginaInterior>
  );
}
