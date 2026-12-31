"use client";
import { useEffect, useRef, useState } from "react";

/** «LIVE» do topo e «Assistir online» do banner: o direto abre em cinema e fecha-se na página de onde se abriu */
export default function CinemaDireto() {
  const [aTocar, setATocar] = useState(false);
  const cinema = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // o «Assistir online» é desenhado pelo motor do banner: apanha-se o clique antes dele
    const clique = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.(':is(header,.elementor-element-fa7948c) a[href*="assistir-ao-vivo"]')) return;
      e.preventDefault();
      e.stopPropagation();
      setATocar(true);
      cinema.current?.showModal();
    };
    window.addEventListener("click", clique, true);
    return () => window.removeEventListener("click", clique, true);
  }, []);

  return (
    <dialog className="mq-cinema" ref={cinema} aria-label="Tv Sucesso em direto" onClose={() => setATocar(false)}>
      <button type="button" aria-label="Fechar" onClick={() => cinema.current?.close()}>×</button>
      {aTocar && <iframe src="https://player.kick.com/TvSucesso?autoplay=true" title="Tv Sucesso em direto" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
    </dialog>
  );
}
