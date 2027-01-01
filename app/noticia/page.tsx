import PaginaInterior from "@/components/site/PaginaInterior";
import Noticia from "@/components/site/paginas/Noticia";
import { ultimasDoSite } from "@/lib/noticias-site";
import { actualizarNoticias } from "@/lib/trazer-wp";

export const metadata = { title: "Notícia | Tv Sucesso" };

// Com ?categoria= a capa já vem escondida do servidor, para não aparecer antes da categoria
export default async function Pagina({ searchParams }: { searchParams: { categoria?: string } }) {
  actualizarNoticias();
  const itens = await ultimasDoSite();
  return (
    <PaginaInterior classes="wp-singular page-template-default page page-id-5065 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-kit-41 elementor-page elementor-page-5065">
      <div className={searchParams.categoria ? "mq-categoria" : undefined}>
        <style>{".mq-categoria [data-np-frontpage]{display:none}"}</style>
        <Noticia itens={itens} />
      </div>
    </PaginaInterior>
  );
}
