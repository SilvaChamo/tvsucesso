import "./spinner.css";

/** Spinner único do site. Só se vê se a espera passar de um quarto de segundo, e desaparece assim que há conteúdo */
export default function Spinner({ size = 40, className = "", label = "A carregar" }: { size?: number; className?: string; label?: string }) {
  return (
    <span className={`gira ${className}`} style={{ width: size, height: size }} role="status" aria-label={label}>
      {Array.from({ length: 6 }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}
