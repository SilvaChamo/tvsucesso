/** Estilos do spinner, dentro do código (também usados pela página principal) */
export const GIRA_CSS = `/* Spinner do site: cinco pontos que se juntam num só em cima e se abrem a descer */
/* Sempre ao centro da página */
.gira{position:fixed;left:50%;top:50%;translate:-50% -50%;z-index:2147483200;pointer-events:none;display:block;width:clamp(50px,47.27px + .853vw,56px);aspect-ratio:1;animation:gira-ver 0s .25s both}
/* Movimento copiado da gravação: cada ponto tem o seu percurso, medido de 0,1 em 0,1 segundo */
.gira>i{position:absolute;inset:0;animation:2.4s linear infinite}
.gira>i::after{content:"";position:absolute;top:0;left:50%;width:12%;height:12%;margin-left:-6%;border-radius:50%;background:#0a6fe8}
.gira>i:first-child::after{animation:gira-junta 2.4s linear infinite}
.gira>i:nth-child(1){animation-name:gira-1}
@keyframes gira-1{0%{rotate:-18deg}4.17%{rotate:-15deg}8.33%{rotate:-9deg}12.5%{rotate:-2deg}16.67%{rotate:2deg}20.83%{rotate:15deg}25%{rotate:30deg}29.17%{rotate:70deg}33.33%{rotate:91deg}37.5%{rotate:125deg}41.67%{rotate:171deg}45.83%{rotate:198deg}50%{rotate:221deg}54.17%{rotate:246deg}58.33%{rotate:261deg}62.5%{rotate:282deg}66.67%{rotate:294deg}70.83%{rotate:307deg}75%{rotate:315deg}79.17%{rotate:315deg}83.33%{rotate:316deg}87.5%{rotate:325deg}91.67%{rotate:330deg}95.83%{rotate:335deg}100%{rotate:342deg}}
.gira>i:nth-child(2){animation-name:gira-2}.gira>i:nth-child(2)::after{scale:0.85}
@keyframes gira-2{0%{rotate:-18deg}4.17%{rotate:-15deg}8.33%{rotate:-9deg}12.5%{rotate:-2deg}16.67%{rotate:2deg}20.83%{rotate:15deg}25%{rotate:30deg}29.17%{rotate:51deg}33.33%{rotate:68deg}37.5%{rotate:95deg}41.67%{rotate:134deg}45.83%{rotate:156deg}50%{rotate:177deg}54.17%{rotate:202deg}58.33%{rotate:218deg}62.5%{rotate:245deg}66.67%{rotate:262deg}70.83%{rotate:282deg}75%{rotate:296deg}79.17%{rotate:315deg}83.33%{rotate:316deg}87.5%{rotate:325deg}91.67%{rotate:330deg}95.83%{rotate:335deg}100%{rotate:342deg}}
.gira>i:nth-child(3){animation-name:gira-3}.gira>i:nth-child(3)::after{scale:0.7}
@keyframes gira-3{0%{rotate:-18deg}4.17%{rotate:-15deg}8.33%{rotate:-9deg}12.5%{rotate:-2deg}16.67%{rotate:2deg}20.83%{rotate:8deg}25%{rotate:16deg}29.17%{rotate:31deg}33.33%{rotate:44deg}37.5%{rotate:66deg}41.67%{rotate:96deg}45.83%{rotate:115deg}50%{rotate:133deg}54.17%{rotate:157deg}58.33%{rotate:175deg}62.5%{rotate:207deg}66.67%{rotate:230deg}70.83%{rotate:258deg}75%{rotate:277deg}79.17%{rotate:315deg}83.33%{rotate:316deg}87.5%{rotate:325deg}91.67%{rotate:330deg}95.83%{rotate:335deg}100%{rotate:342deg}}
.gira>i:nth-child(4){animation-name:gira-4}.gira>i:nth-child(4)::after{scale:0.55}
@keyframes gira-4{0%{rotate:-18deg}4.17%{rotate:-15deg}8.33%{rotate:-9deg}12.5%{rotate:-2deg}16.67%{rotate:2deg}20.83%{rotate:2deg}25%{rotate:4deg}29.17%{rotate:11deg}33.33%{rotate:21deg}37.5%{rotate:36deg}41.67%{rotate:59deg}45.83%{rotate:74deg}50%{rotate:89deg}54.17%{rotate:113deg}58.33%{rotate:132deg}62.5%{rotate:170deg}66.67%{rotate:197deg}70.83%{rotate:233deg}75%{rotate:258deg}79.17%{rotate:315deg}83.33%{rotate:316deg}87.5%{rotate:325deg}91.67%{rotate:330deg}95.83%{rotate:335deg}100%{rotate:342deg}}
.gira>i:nth-child(5){animation-name:gira-5}.gira>i:nth-child(5)::after{scale:0.46}
@keyframes gira-5{0%{rotate:-18deg}4.17%{rotate:-18deg}8.33%{rotate:-18deg}12.5%{rotate:-18deg}16.67%{rotate:-18deg}20.83%{rotate:-18deg}25%{rotate:-16deg}29.17%{rotate:-9deg}33.33%{rotate:-3deg}37.5%{rotate:6deg}41.67%{rotate:21deg}45.83%{rotate:33deg}50%{rotate:46deg}54.17%{rotate:69deg}58.33%{rotate:89deg}62.5%{rotate:133deg}66.67%{rotate:165deg}70.83%{rotate:209deg}75%{rotate:239deg}79.17%{rotate:315deg}83.33%{rotate:316deg}87.5%{rotate:325deg}91.67%{rotate:330deg}95.83%{rotate:335deg}100%{rotate:342deg}}
@keyframes gira-junta{0%{scale:1.75}4.17%{scale:1.8}8.33%{scale:1.9}12.5%{scale:2}16.67%{scale:2}20.83%{scale:1.9}25%{scale:1.7}29.17%{scale:1.05}33.33%{scale:1}37.5%{scale:1}41.67%{scale:1}45.83%{scale:1}50%{scale:1}54.17%{scale:1}58.33%{scale:1}62.5%{scale:1}66.67%{scale:1}70.83%{scale:1}75%{scale:1}79.17%{scale:1.95}83.33%{scale:1.95}87.5%{scale:1.85}91.67%{scale:1.75}95.83%{scale:1.7}100%{scale:1.75}}
@keyframes gira-ver{from{visibility:hidden}to{visibility:visible}}`;

/** Spinner único do site. Só se vê se a espera passar de um quarto de segundo, e desaparece assim que há conteúdo */
export default function Spinner({ size, className = "", label = "A carregar" }: { size?: number; className?: string; label?: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GIRA_CSS }} />
      <span className={`gira ${className}`} style={size ? { width: size, height: size } : undefined} role="status" aria-label={label}>
        {Array.from({ length: 5 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
    </>
  );
}
