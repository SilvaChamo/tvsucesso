"use client";

import { useEffect, useRef } from "react";

/** Os itens da secção entram como nos outros menus, também quando se volta a ela */
export default function Entrada({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const repetir = () => {
      const el = caixa.current;
      if (!el) return;
      el.classList.remove("entra");
      void el.offsetWidth;
      el.classList.add("entra");
    };
    window.addEventListener("mq-mostrar", repetir);
    return () => window.removeEventListener("mq-mostrar", repetir);
  }, []);
  return (
    <div ref={caixa} className={`ec-admin entra ${className}`}>
      {children}
    </div>
  );
}
