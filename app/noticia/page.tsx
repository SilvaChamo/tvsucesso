import PaginaInterior from "@/components/site/PaginaInterior";
import Noticia from "@/components/site/paginas/Noticia";

export const metadata = { title: "Notícia | Tv Sucesso" };

export default function Pagina() {
  return (
    <PaginaInterior classes="wp-singular page-template-default page page-id-5065 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-kit-41 elementor-page elementor-page-5065">
      <Noticia />
    </PaginaInterior>
  );
}
