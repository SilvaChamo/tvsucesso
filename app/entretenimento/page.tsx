import type { Metadata } from "next";
import "../principal.css";
// os estilos do painel vêm com a página: quem o abre vê-o à primeira, sem tela de espera
import "@/components/site/painel.css";
import { ESPERA_JS } from "@/lib/espera-pagina";
import { GIRA_CSS, GIRA_HTML } from "@/components/Spinner";
import Arranque from "@/components/site/Arranque";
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

export const metadata: Metadata = {
  title: "Entretenimento | Tv Sucesso",
  description: "#1 Consigo",
  robots: "max-image-preview:large, index, follow, max-snippet:-1, max-video-preview:-1",
  openGraph: { type: "website", locale: "pt_PT", siteName: "Tv Sucesso", title: "Entretenimento | Tv Sucesso", description: "#1 Consigo", url: "https://tvsucesso.co.mz/entretenimento-2/", images: [{ url: "https://tvsucesso.co.mz/wp-content/uploads/2026/09/cropped-692079691_978024738591895_6755737602162378648_n.jpg", width: 512, height: 512, alt: "Tv Sucesso" }] },
  twitter: { card: "summary_large_image", site: "@tvsucessomoz", title: "Entretenimento | Tv Sucesso", description: "#1 Consigo", images: ["https://tvsucesso.co.mz/wp-content/uploads/2026/09/cropped-692079691_978024738591895_6755737602162378648_n.jpg"] },
};

export default function Pagina() {
  return (
    <>
      <link rel="preconnect" href="https://connect.facebook.net" />
      <link rel="preconnect" href="https://www.facebook.com" />
      <link rel="preconnect" href="https://static.xx.fbcdn.net" />
      {/* o fundo é escuro desde o primeiro instante: sem clarão branco enquanto o resto não chega */}
      <style>{"html,body{background-color:#000!important}"}</style>
      <style id="mq-espera">{".mq-top :is(.mq-title,.mq-back,.mq-acts){display:none!important}html.abre-rep .elementor-element-91650b6,html.abre-rep .mq-top{display:none!important}html.abre-rep #mq-reportagens{display:block}html.abre-ent #mq-entretenimento{display:block}.mq-top,.tvsg-yt-filter-bar{visibility:hidden}html.abre-rep header a[data-go=entretenimento]{color:#fff!important}html.abre-rep header a[data-go=entretenimento]::after{opacity:0!important}html.abre-rep header a[data-go=reportagens]{color:#f3b443!important}"}</style>
      {/* Antes de o navegador pintar: as classes da página e a sessão já conhecida */}
      <script dangerouslySetInnerHTML={{ __html: "if(location.hash.startsWith(\"#producao\")&&!localStorage.getItem(\"mqSessao\"))location.replace(\"/entrar\");document.body.className=\"wp-singular page-template-default page page-id-4240 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-kit-41 elementor-page elementor-page-4240\";if(localStorage.getItem(\"mqSessao\"))document.documentElement.classList.add(\"sessao\");if(location.hash.startsWith(\"#producao\"))document.documentElement.classList.add(\"abre-painel\");if(location.hash===\"#reportagens\")document.documentElement.classList.add(\"abre-rep\");if(location.hash===\"\"||location.hash===\"#entretenimento\")document.documentElement.classList.add(\"abre-ent\")" }} />
      <script dangerouslySetInnerHTML={{ __html: ESPERA_JS }} />
      {/* o painel vem primeiro no documento e já aberto: é a primeira coisa que o navegador desenha */}
      <MqDashwrap />
      <script dangerouslySetInnerHTML={{ __html: `if(location.hash.startsWith("#producao"))document.getElementById("mq-producao").classList.add("on")` }} />
      <TvsgTopbarStrip />
      <EPageTransition />
      <FbRoot />
      <SkipLink />
      {/* os seis pontos do spinner presos ao mesmo relógio (o da frente chegava a avançar sozinho) */}
      {/* o painel só se mostra depois de montado: até lá, o spinner (fora do body, para o React não o ver) */}
      <script dangerouslySetInnerHTML={{ __html: `document.addEventListener("animationstart",function(e){var p=e.target.parentNode;if(p&&p.classList&&p.classList.contains("gira"))e.target.getAnimations().forEach(function(a){a.startTime=0})},true);if(location.hash.startsWith("#producao")){var d=document.documentElement,g=document.createElement("span");d.classList.add("monta-painel");g.id="gira-arranque";g.className="gira";g.setAttribute("role","status");g.setAttribute("aria-label","A carregar");g.innerHTML=${JSON.stringify(`<style>${GIRA_CSS}</style>${GIRA_HTML}`)};d.appendChild(g)}` }} />
      <Header />
      <Content />
      <Footer />
      <TvsgIwDialog />
      <TvsgChatRoot />
      <TvsgNlDialog />
      <Arranque />
    </>
  );
}
