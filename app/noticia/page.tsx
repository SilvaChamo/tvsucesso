import PaginaInterior from "@/components/site/PaginaInterior";
import Noticia from "@/components/site/paginas/Noticia";

export const metadata = { title: "Notícia | Tv Sucesso" };

// Com ?categoria= a capa já vem escondida do servidor, para não aparecer antes da categoria
export default function Pagina({ searchParams }: { searchParams: { categoria?: string } }) {
  return (
    <PaginaInterior classes="wp-singular page-template-default page page-id-5065 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-kit-41 elementor-page elementor-page-5065">
      <div className={searchParams.categoria ? "mq-categoria" : undefined}>
        <style>{".mq-categoria [data-np-frontpage]{display:none}"}</style>
        <Noticia />
      </div>
    </PaginaInterior>
  );
}
