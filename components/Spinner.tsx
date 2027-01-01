/** Estilos do spinner, dentro do código (também usados pela página principal) */
export const GIRA_CSS = `/* Spinner do site: seis pontos que se juntam num só em cima e se abrem a descer */
/* Gelatina (filtro #gira-gel em GIRA_HTML) e sempre ao centro da página */
.gira{position:fixed;left:50%;top:50%;translate:-50% -50%;z-index:2147483200;pointer-events:none;display:block;width:clamp(58px,55.27px + .853vw,64px);aspect-ratio:1;animation:gira-ver 0s .25s both;filter:url(#gira-gel)}
/* Percursos medidos da gravação. Excepção: onde se juntam (315°) ficam parados; só o maior segue, os outros saem um a um */
/* «will-change»: os seis correm todos no mesmo relógio, também com a página presa (o da frente avançava sozinho) */
/* Nunca dois na mesma página: só o primeiro aparece (duplicavam-se quando duas partes carregavam ao mesmo tempo) */
.gira~.gira,.gira~* .gira{display:none!important}
*:has(.gira)~.gira,*:has(.gira)~* .gira{display:none!important}
.gira>i{position:absolute;inset:0;animation:2.1s linear infinite;will-change:rotate}
.gira>i::after{content:"";position:absolute;top:0;left:50%;width:12%;height:12%;margin-left:-6%;border-radius:50%;background:#0a6fe8}
.gira>i:nth-child(1){animation-name:gira-1}
@keyframes gira-1{0%{rotate:-24deg}4.76%{rotate:-17deg}9.52%{rotate:-10deg}14.29%{rotate:-3deg}19.05%{rotate:4deg}23.81%{rotate:16deg}28.57%{rotate:30deg}33.33%{rotate:70deg}38.1%{rotate:91deg}42.86%{rotate:125deg}47.62%{rotate:171deg}52.38%{rotate:197deg}57.14%{rotate:221deg}61.9%{rotate:246deg}66.67%{rotate:261deg}71.43%{rotate:282deg}76.19%{rotate:294deg}80.95%{rotate:307deg}85.71%{rotate:315deg}90.48%{rotate:322deg}95.24%{rotate:329deg}100%{rotate:336deg}}
.gira>i:nth-child(2){animation-name:gira-2}.gira>i:nth-child(2)::after{scale:0.85}
@keyframes gira-2{0%{rotate:-24deg}4.76%{rotate:-24deg}9.52%{rotate:-17deg}14.29%{rotate:-10deg}19.05%{rotate:-3deg}23.81%{rotate:9deg}28.57%{rotate:23deg}33.33%{rotate:56deg}38.1%{rotate:75deg}42.86%{rotate:98deg}47.62%{rotate:136deg}52.38%{rotate:158deg}57.14%{rotate:177deg}61.9%{rotate:205deg}66.67%{rotate:228deg}71.43%{rotate:255deg}76.19%{rotate:276deg}80.95%{rotate:297deg}85.71%{rotate:308deg}90.48%{rotate:318deg}95.24%{rotate:327deg}100%{rotate:336deg}}
.gira>i:nth-child(3){animation-name:gira-3}.gira>i:nth-child(3)::after{scale:0.7}
@keyframes gira-3{0%{rotate:-24deg}4.76%{rotate:-24deg}9.52%{rotate:-24deg}14.29%{rotate:-23deg}19.05%{rotate:-16deg}23.81%{rotate:-4deg}28.57%{rotate:10deg}33.33%{rotate:30deg}38.1%{rotate:50deg}42.86%{rotate:74deg}47.62%{rotate:102deg}52.38%{rotate:120deg}57.14%{rotate:135deg}61.9%{rotate:165deg}66.67%{rotate:198deg}71.43%{rotate:234deg}76.19%{rotate:258deg}80.95%{rotate:274deg}85.71%{rotate:292deg}90.48%{rotate:307deg}95.24%{rotate:322deg}100%{rotate:336deg}}
.gira>i:nth-child(4){animation-name:gira-4}.gira>i:nth-child(4)::after{scale:0.55}
@keyframes gira-4{0%{rotate:-24deg}4.76%{rotate:-24deg}9.52%{rotate:-24deg}14.29%{rotate:-24deg}19.05%{rotate:-24deg}23.81%{rotate:-15deg}28.57%{rotate:-1deg}33.33%{rotate:16deg}38.1%{rotate:34deg}42.86%{rotate:54deg}47.62%{rotate:76deg}52.38%{rotate:92deg}57.14%{rotate:103deg}61.9%{rotate:130deg}66.67%{rotate:170deg}71.43%{rotate:213deg}76.19%{rotate:240deg}80.95%{rotate:260deg}85.71%{rotate:282deg}90.48%{rotate:301deg}95.24%{rotate:319deg}100%{rotate:336deg}}
.gira>i:nth-child(5){animation-name:gira-5}.gira>i:nth-child(5)::after{scale:0.46}
@keyframes gira-5{0%{rotate:-24deg}4.76%{rotate:-24deg}9.52%{rotate:-24deg}14.29%{rotate:-24deg}19.05%{rotate:-24deg}23.81%{rotate:-24deg}28.57%{rotate:-10deg}33.33%{rotate:6deg}38.1%{rotate:22deg}42.86%{rotate:37deg}47.62%{rotate:54deg}52.38%{rotate:68deg}57.14%{rotate:78deg}61.9%{rotate:100deg}66.67%{rotate:142deg}71.43%{rotate:189deg}76.19%{rotate:222deg}80.95%{rotate:248deg}85.71%{rotate:272deg}90.48%{rotate:294deg}95.24%{rotate:316deg}100%{rotate:336deg}}
.gira>i:nth-child(6){animation-name:gira-6}.gira>i:nth-child(6)::after{scale:0.34}
@keyframes gira-6{0%{rotate:-24deg}4.76%{rotate:-24deg}9.52%{rotate:-24deg}14.29%{rotate:-24deg}19.05%{rotate:-24deg}23.81%{rotate:-24deg}28.57%{rotate:-18deg}33.33%{rotate:-4deg}38.1%{rotate:8deg}42.86%{rotate:22deg}47.62%{rotate:36deg}52.38%{rotate:48deg}57.14%{rotate:56deg}61.9%{rotate:76deg}66.67%{rotate:118deg}71.43%{rotate:165deg}76.19%{rotate:204deg}80.95%{rotate:238deg}85.71%{rotate:264deg}90.48%{rotate:289deg}95.24%{rotate:313deg}100%{rotate:336deg}}
@keyframes gira-ver{from{visibility:hidden}to{visibility:visible}}`;

/** O que vai dentro do `.gira`: os seis pontos e o filtro que os faz de gelatina */
export const GIRA_HTML = `${"<i></i>".repeat(6)}<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="gira-gel" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="1.6"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 19 -8" result="gel"/><feComposite in="SourceGraphic" in2="gel"/></filter></svg>`;

/** Spinner único do site. Só se vê se a espera passar de um quarto de segundo, e desaparece assim que há conteúdo */
export default function Spinner({ size, className = "", label = "A carregar" }: { size?: number; className?: string; label?: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GIRA_CSS }} />
      <span className={`gira ${className}`} style={size ? { width: size, height: size } : undefined} role="status" aria-label={label} dangerouslySetInnerHTML={{ __html: GIRA_HTML }} />
    </>
  );
}
