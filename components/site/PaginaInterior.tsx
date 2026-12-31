import "@/app/principal.css";
import TvsgTopbarStrip from "./TvsgTopbarStrip";
import EPageTransition from "./EPageTransition";
import SkipLink from "./SkipLink";
import Header from "./Header";
import Footer from "./Footer";

// Casca das páginas interiores: o mesmo topo, menu e rodapé da página principal
export default function PaginaInterior({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <>
      <TvsgTopbarStrip />
      <EPageTransition />
      <SkipLink />
      <Header />
      <main id="content" className="site-main">
        <style>{".mq-interior h3{font-size:18px}@media (min-width:768px){.mq-interior h3{font-size:20px}}@media (min-width:1024px){.mq-interior h3{font-size:24px}}.mq-interior h2{font-size:24px}@media (min-width:768px){.mq-interior h2{font-size:36px}}.mq-interior p{font-size:14px}@media (min-width:768px){.mq-interior p{font-size:15px}}@media (min-width:1024px){.mq-interior p{font-size:16px}}"}</style>
        <section className="mq-screen on mq-interior">
          <div className="mq-head">
            <div>
              <h1>{titulo}</h1>
            </div>
          </div>
          {children}
        </section>
      </main>
      <Footer />
    </>
  );
}
