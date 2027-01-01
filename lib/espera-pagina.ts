// Passado 1s do clique, a página anterior escurece um pouco
// A página anterior fica à vista (como imagem da transição) até o conteúdo da nova estar no ecrã; o navegador desiste aos 4s
export const ESPERA_JS = `addEventListener("pageshow",function(){document.documentElement.removeAttribute("data-mq-sai")});
addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==="_blank"||a.hasAttribute("download")||!/^https?:$/.test(a.protocol)||(a.href.indexOf("#")>=0&&a.href.split("#")[0]===location.href.split("#")[0]))return;sessionStorage.setItem("mqClique",Date.now());var d=document.documentElement;d.setAttribute("data-mq-sai","");setTimeout(function(){d.removeAttribute("data-mq-sai")},8000)});
var q=function(s){return document.querySelector(s)};
window.mqPronta=pronta;
addEventListener("pagereveal",function(e){var t=e.viewTransition;if(!t)return;var falta=1000-(Date.now()-sessionStorage.getItem("mqClique"));document.documentElement.style.setProperty("--mq-atraso",(falta>0?falta:3600000)+"ms");
(function ver(){if(pronta())t.skipTransition();else setTimeout(ver,50)})()});
function pronta(){if(document.readyState==="loading")return false;var p=location.pathname;
var im=document.images;for(var i=0;i<im.length;i++){if(im[i].complete)continue;var r=im[i].getBoundingClientRect();if(r.width&&r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0)return false}
if(p==="/")return !!q(".elementor-element-fa7948c .sr7-layer");
if(p==="/entretenimento")return !q("#mq-espera")&&(location.hash!=="#reportagens"||!!q("#mq-reportagens[data-pronto]"));
if(p==="/programacao"){var g=q(".tvsg-programs-grid");return !!g&&getComputedStyle(g).visibility==="visible"}
if(q(".mq-categoria")){var v=q("[data-np-filtered-view]");return !!v&&v.style.display!=="none"&&!q(".tvsg-np-filtered-grid.is-loading")}
return true}`;
