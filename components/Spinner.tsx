/** Estilos do spinner, dentro do código (também usados pela página principal) */
export const GIRA_CSS = `/* Spinner do site: seis pontos que se juntam em cima e se abrem a descer */
/* Sempre ao centro da página */
.gira{position:fixed;left:50%;top:50%;translate:-50% -50%;z-index:2147483200;pointer-events:none;display:block;width:clamp(50px,47.27px + .853vw,56px);aspect-ratio:1;animation:gira-ver 0s .25s both}
/* Tamanho do círculo, pontos, ritmo e atrasos calculados em conjunto: nunca um ponto passa por cima de outro */
.gira>i{position:absolute;inset:0;animation:gira-roda 1.8s cubic-bezier(.5,.2,.5,.8) infinite}
.gira>i::after{content:"";position:absolute;top:0;left:50%;width:13.6%;height:13.6%;margin-left:-6.8%;border-radius:50%;background:#0a6fe8}
.gira>i:nth-child(2){animation-delay:-1.552s}.gira>i:nth-child(2)::after{scale:.88}
.gira>i:nth-child(3){animation-delay:-1.304s}.gira>i:nth-child(3)::after{scale:.76}
.gira>i:nth-child(4){animation-delay:-1.056s}.gira>i:nth-child(4)::after{scale:.64}
.gira>i:nth-child(5){animation-delay:-0.808s}.gira>i:nth-child(5)::after{scale:.52}
.gira>i:nth-child(6){animation-delay:-0.56s}.gira>i:nth-child(6)::after{scale:.4}
@keyframes gira-roda{to{transform:rotate(360deg)}}
@keyframes gira-ver{from{visibility:hidden}to{visibility:visible}}`;

/** Spinner único do site. Só se vê se a espera passar de um quarto de segundo, e desaparece assim que há conteúdo */
export default function Spinner({ size, className = "", label = "A carregar" }: { size?: number; className?: string; label?: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GIRA_CSS }} />
      <span className={`gira ${className}`} style={size ? { width: size, height: size } : undefined} role="status" aria-label={label}>
        {Array.from({ length: 6 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
    </>
  );
}
