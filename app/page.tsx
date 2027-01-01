import PaginaInterior from "@/components/site/PaginaInterior";
import Inicio from "@/components/site/paginas/Inicio";
import PopupEntretenimento from "@/components/site/PopupEntretenimento";

import { ultimasDoSite } from "@/lib/noticias-site";
import { actualizarNoticias } from "@/lib/trazer-wp";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const metadata = { title: "Página inicial | Tv Sucesso" };
// as notícias em destaque vêm da nossa base: a página renova-se de minuto a minuto
export const revalidate = 60;

export default async function Pagina() {
  actualizarNoticias();
  const noticias = await ultimasDoSite();
  // os vídeos fixos desta página também obedecem ao painel: o que lá se apaga ou arquiva não se mostra
  const edicoes: Record<string, { apagado?: boolean }> = (await getSupabaseAdmin()?.from("definicoes").select("valor").eq("chave", "videos-edicoes").maybeSingle())?.data?.valor ?? {};
  const fora = Object.entries(edicoes).flatMap(([u, e]) => (e.apagado ? [u.match(/(?:v=|youtu\.be\/|\/live\/|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1]] : [])).filter(Boolean);
  return (
    <PaginaInterior classes="home wp-singular page-template page-template-elementor_header_footer page page-id-1648 wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-template-full-width elementor-kit-41 elementor-page elementor-page-1648">
      {/* o painel e os atalhos antigos («/#producao», «/#perfis»…) vivem agora no Entretenimento */}
      <script dangerouslySetInnerHTML={{ __html: `if(location.hash.startsWith("#producao")&&!localStorage.getItem("mqSessao"))location.replace("/entrar");else if(/^#(producao|entretenimento|reportagens|inscricao|perfis|ela|ele|programa|batidas|candidata|videos|entrevideos)/.test(location.hash))location.replace("/entretenimento"+location.search+location.hash)` }} />
      {/* pedidos já com a página, sem esperar pelo React: os scripts e as imagens do primeiro banner */}
      {["config-home.js", "js/locais.js", "js/tvsg-info-widgets.js", "js/tvsg-public.js", "js/tvsg-news-portal.js"].map((f) => (
        <link key={f} rel="preload" as="script" href={`/original/${f}?v=${process.env.NEXT_PUBLIC_VERSAO}`} />
      ))}
      {/* as duas imagens do banner, pedidas já com a página */}
      {["2026/12/banner_sucesso-scaled", "2026/09/Layer-1-10"].map((f) => (
        <link key={f} rel="preload" as="image" href={`/original/wp-content/uploads/${f}.webp`} />
      ))}
      {/* a grelha do dia é pedida já com a página, para o cartão não esperar pelos scripts */}
      <link rel="preload" as="fetch" crossOrigin="anonymous" href={`/api/grelha-do-dia?date=${new Date().toLocaleDateString("sv-SE", { timeZone: "Africa/Maputo" })}&channel_id=1`} />
      {fora.length > 0 && <style>{fora.map((id) => `.tvsg-yt-gallery [data-video-id="${id}"]`).join() + "{display:none!important}"}</style>}
      <Inicio noticias={noticias} />
      <PopupEntretenimento />
      {/* a linha de tempo monta-se já, para estar pronta quando a imagem do banner parar (o resto liga-se depois, em Originais) */}
      <script dangerouslySetInnerHTML={{ __html: "window.tvsgSoGrelha=true" }} />
      {["config-home.js", "js/locais.js", "js/tvsg-public.js"].map((f) => (
        // eslint-disable-next-line @next/next/no-sync-scripts
        <script key={f} data-cedo src={`/original/${f}?v=${process.env.NEXT_PUBLIC_VERSAO}`} />
      ))}
      {/* o cartão da linha de tempo sobe, sem dissolver, quando a imagem do banner está quase no lugar (e já com os programas) */}
      <script dangerouslySetInnerHTML={{ __html: `(function(){var t=Date.now();(function ver(){var w=document.querySelector(".elementor-element-d249171 .tvsg-wrap");if(!w||(!w.querySelector(".tvsg-program-block,.tvsg-empty-state")&&Date.now()-t<8000))return setTimeout(ver,30);var i=document.querySelector(".mq-banner-pessoas");var a=i&&i.getAnimations()[0];setTimeout(function(){w.classList.add("mq-sobe");w.animate({transform:["translateY(100%)","none"],clipPath:["inset(0 0 100% 0)","inset(0 0 0% 0)"]},{duration:450,easing:"cubic-bezier(.2,.8,.2,1)"})},a&&a.playState!=="finished"?Math.max(0,500-(a.currentTime||0)):0)})()})()` }} />
      {/* a seta do banner desce para a secção seguinte */}
      <script dangerouslySetInnerHTML={{ __html: `document.addEventListener("click",function(e){var b=e.target.closest("[data-descer]");if(b)scrollBy({top:b.closest(".mq-banner").offsetHeight,behavior:"smooth"})})` }} />
      {/* anterior e próximo das Reportagens, no topo da secção: accionam os do carrossel */}
      <script dangerouslySetInnerHTML={{ __html: `document.addEventListener("click",function(e){var b=e.target.closest("[data-rep],[data-ent]");var s=b&&document.querySelector(b.dataset.rep?".tvsg-yt-gallery .tvsg-yt-nav-"+b.dataset.rep:".mq-tira .tvsg-fb-nav-"+b.dataset.ent);if(s)s.click()})` }} />
      {/* «Contigo ao vivo»: o fundo anda de lado como no site original (medido lá), com atraso */}
      <script dangerouslySetInnerHTML={{ __html: `(function(){function ver(){var s=document.querySelector(".elementor-element-335e87f");if(!s)return;var r=s.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));s.style.setProperty("--mq-x",(-r.width*(.2625+.098*p))+"px")}addEventListener("scroll",ver,{passive:true});addEventListener("resize",ver);ver()})()` }} />
      {/* secção das categorias: marca quando as 4 imagens chegaram, para as linhas voltarem ao normal */}
      <script dangerouslySetInnerHTML={{ __html: `(function ver(){var s=document.querySelector(".elementor-element-ade6372"),u=s&&[].map.call(s.querySelectorAll(".zoom-bg-hover"),function(q){return(getComputedStyle(q).backgroundImage.match(/url\\("(.+?)"\\)/)||[])[1]});if(!u||u.length<4||!u.every(Boolean))return setTimeout(ver,200);Promise.all(u.map(function(x){var i=new Image();i.src=x;return i.decode()})).then(function(){s.setAttribute("data-img","")},function(){})})()` }} />
    </PaginaInterior>
  );
}
