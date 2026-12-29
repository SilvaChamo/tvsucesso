// Cópia da página principal em TypeScript, em construção: só «/nova» a usa; «/» continua no HTML
import TvsgTopbarStrip from "@/components/site/TvsgTopbarStrip";
import EPageTransition from "@/components/site/EPageTransition";
import FbRoot from "@/components/site/FbRoot";
import SkipLink from "@/components/site/SkipLink";
import Header from "@/components/site/Header";
import Content from "@/components/site/Content";
import Footer from "@/components/site/Footer";
import TvsgIwDialog from "@/components/site/TvsgIwDialog";
import TvsgChatRoot from "@/components/site/TvsgChatRoot";
import TvsgNlDialog from "@/components/site/TvsgNlDialog";
import MqDashwrap from "@/components/site/MqDashwrap";

export default function Pagina() {
  return (
    <>
      <link rel="stylesheet" href="/site/maquete.css" />
      <script dangerouslySetInnerHTML={{ __html: "document.body.className=\"wp-singular page-template-default page page-id-4240 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-kit-41 elementor-page elementor-page-4240\"" }} />
      <TvsgTopbarStrip />
      <EPageTransition />
      <FbRoot />
      <SkipLink />
      <Header />
      <Content />
      <Footer />
      <TvsgIwDialog />
      <TvsgChatRoot />
      <TvsgNlDialog />
      <MqDashwrap />
    </>
  );
}
