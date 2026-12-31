import PaginaInterior from "@/components/site/PaginaInterior";
import PaginaPrograma from "@/components/site/PaginaPrograma";

type Props = { params: { programa: string } };

export const generateMetadata = ({ params }: Props) => ({ title: `${decodeURIComponent(params.programa)} | Tv Sucesso` });

export default function Pagina({ params }: Props) {
  return (
    <PaginaInterior classes="wp-singular page-template-default page wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-kit-41">
      <PaginaPrograma nome={decodeURIComponent(params.programa)} />
    </PaginaInterior>
  );
}
