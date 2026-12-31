import PaginaInterior from "@/components/site/PaginaInterior";
import Programacao from "@/components/site/paginas/Programacao";

export const metadata = { title: "Programação | Tv Sucesso" };

export default function Pagina() {
  return (
    <PaginaInterior classes="wp-singular page-template-default page page-id-4211 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-kit-41 elementor-page elementor-page-4211">
      {/* os scripts pedidos já com a página, sem esperar pelo React */}
      {["config-programacao.js", "js/locais.js", "js/tvsg-info-widgets.js", "js/tvsg-public.js"].map((f) => (
        <link key={f} rel="preload" as="script" href={`/original/${f}?v=${process.env.NEXT_PUBLIC_VERSAO}`} />
      ))}
      <Programacao />
    </PaginaInterior>
  );
}
