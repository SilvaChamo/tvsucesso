"use client";
import { useEffect, useRef } from "react";
import MqReportagens from "./MqReportagens";
import reportagens from "./reportagens";
import { ligarMenus } from "./menus";

// A página de um programa: a das Reportagens, só com os vídeos dele e o último no cartão principal
export default function PaginaPrograma({ nome }: { nome: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const raiz = caixa.current!;
    if (!raiz.dataset.ligado) {
      raiz.dataset.ligado = "1";
      reportagens(nome)(true);
    }
    return ligarMenus(raiz);
  }, [nome]);
  return (
    <div className="tvsg-fb-gallery mq-prog-pagina" ref={caixa}>
      <MqReportagens />
    </div>
  );
}
