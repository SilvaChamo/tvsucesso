/** Estilos do spinner, dentro do código (também usados pela página principal) */
export const GIRA_CSS = `/* Spinner do site: seis pontos que se juntam em cima e se abrem a descer */
/* Sempre ao centro da página */
.gira{position:fixed;left:50%;top:50%;translate:-50% -50%;z-index:2147483200;pointer-events:none;display:block;width:40px;height:40px;animation:gira-ver 0s .25s both}
.gira>i{position:absolute;inset:0;animation:gira-roda 2.4s cubic-bezier(.5,.12,.5,.88) infinite}
.gira>i::after{content:"";position:absolute;top:0;left:50%;width:15%;height:15%;margin-left:-7.5%;border-radius:50%;background:#0a6fe8}
.gira>i:nth-child(2){animation-delay:.08s}.gira>i:nth-child(2)::after{scale:.88}
.gira>i:nth-child(3){animation-delay:.16s}.gira>i:nth-child(3)::after{scale:.76}
.gira>i:nth-child(4){animation-delay:.24s}.gira>i:nth-child(4)::after{scale:.64}
.gira>i:nth-child(5){animation-delay:.32s}.gira>i:nth-child(5)::after{scale:.52}
.gira>i:nth-child(6){animation-delay:.4s}.gira>i:nth-child(6)::after{scale:.4}
@keyframes gira-roda{to{transform:rotate(360deg)}}
@keyframes gira-ver{from{visibility:hidden}to{visibility:visible}}`;

/** Spinner único do site. Só se vê se a espera passar de um quarto de segundo, e desaparece assim que há conteúdo */
export default function Spinner({ size = 40, className = "", label = "A carregar" }: { size?: number; className?: string; label?: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GIRA_CSS }} />
      <span className={`gira ${className}`} style={{ width: size, height: size }} role="status" aria-label={label}>
        {Array.from({ length: 6 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
    </>
  );
}
