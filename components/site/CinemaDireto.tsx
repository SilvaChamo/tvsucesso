"use client";
import { useEffect, useRef, useState } from "react";

/** Todos os botões que assistem ao directo abrem-no em cinema; fecha-se na página de onde se abriu */
export default function CinemaDireto() {
  const [aTocar, setATocar] = useState(false);
  const cinema = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const abrir = () => {
      // um só som de cada vez
      document.querySelectorAll<HTMLMediaElement>("video,audio").forEach((m) => m.pause());
      setATocar(true);
      if (!cinema.current?.open) cinema.current?.showModal();
    };
    // apanha o clique antes dos scripts da página
    const clique = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.('a[href*="assistir-ao-vivo"]')) return;
      e.preventDefault();
      e.stopPropagation();
      abrir();
    };
    window.addEventListener("mq-directo", abrir);
    window.addEventListener("click", clique, true);
    return () => {
      window.removeEventListener("click", clique, true);
      window.removeEventListener("mq-directo", abrir);
    };
  }, []);

  return (
    <dialog className="mq-cinema" ref={cinema} aria-label="Tv Sucesso em direto" onClose={() => setATocar(false)}>
      <button type="button" aria-label="Fechar" onClick={() => cinema.current?.close()}>×</button>
      {aTocar && <iframe src="https://player.kick.com/TvSucesso?autoplay=true" title="Tv Sucesso em direto" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
    </dialog>
  );
}
