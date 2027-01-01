import "@/app/principal.css";
import TvsgTopbarStrip from "./TvsgTopbarStrip";
import EPageTransition from "./EPageTransition";
import SkipLink from "./SkipLink";
import Header from "./Header";
import Footer from "./Footer";
import Interior from "./Interior";
import Originais from "./Originais";
import Flutuantes from "./paginas/Flutuantes";

// Casca das páginas copiadas do original: o mesmo topo, menu e rodapé da página principal
export default function PaginaInterior({ classes, children }: { classes: string; children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `document.body.className=${JSON.stringify(classes)}` }} />
      {/* a 320px a fita de câmbio deixava a página deslizar 2px; fundo preto desde o primeiro instante, nunca branco à espera */}
      <style>{"html,body{overflow-x:clip;background-color:#000!important}"}</style>
      <TvsgTopbarStrip />
      <EPageTransition />
      <SkipLink />
      <Header />
      {/* enquanto o conteúdo chega, o rodapé fica abaixo do ecrã; sem conteúdo, sobe para junto do aviso */}
      {/* sem escapar as aspas no servidor: dava erro de hidratação */}
      <style dangerouslySetInnerHTML={{ __html: `.mq-conteudo{min-height:100vh;transition:min-height .35s ease}.mq-conteudo:has([data-np-filtered-empty]:not([style*="display: none"])){min-height:0}` }} />
      <div className="mq-conteudo">{children}</div>
      <Footer />
      <Flutuantes />
      <Interior />
      <Originais />
    </>
  );
}
