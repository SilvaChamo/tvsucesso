import "@/app/principal.css";
import TvsgTopbarStrip from "./TvsgTopbarStrip";
import EPageTransition from "./EPageTransition";
import SkipLink from "./SkipLink";
import Header from "./Header";
import Footer from "./Footer";
import Interior from "./Interior";
import Originais from "./Originais";
import Flutuantes from "./paginas/Flutuantes";
import { ESPERA_JS } from "@/lib/espera-pagina";

// Casca das páginas copiadas do original: o mesmo topo, menu e rodapé da página principal
export default function PaginaInterior({ classes, children }: { classes: string; children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `document.body.className=${JSON.stringify(classes)}` }} />
      {/* a 320px a fita de câmbio deixava a página deslizar 2px; fundo preto desde o primeiro instante, nunca branco à espera */}
      <style>{"html,body{overflow-x:clip;background-color:#000!important}"}</style>
      <script dangerouslySetInnerHTML={{ __html: ESPERA_JS }} />
      <TvsgTopbarStrip />
      <EPageTransition />
      <SkipLink />
      <Header />
      <div className="mq-conteudo">{children}</div>
      <Footer />
      <Flutuantes />
      <Interior />
      <Originais />
    </>
  );
}
