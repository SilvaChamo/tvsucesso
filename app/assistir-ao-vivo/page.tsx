import PaginaInterior from "@/components/site/PaginaInterior";
import AoVivo from "@/components/site/paginas/AoVivo";

export const metadata = { title: "Assistir ao Vivo | Tv Sucesso" };

export default function Pagina() {
  return (
    <PaginaInterior classes="wp-singular page-template page-template-elementor_header_footer page page-id-1406 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-template-full-width elementor-kit-41 elementor-page elementor-page-1406">
      <AoVivo />
    </PaginaInterior>
  );
}
