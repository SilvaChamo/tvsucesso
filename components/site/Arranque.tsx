"use client";

import { useEffect, useRef } from "react";
import arrancar from "./comportamento";

/** Liga o comportamento à marcação já montada, uma só vez */
export default function Arranque() {
  const marca = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = marca.current;
    if (!el || el.dataset.ok) return;
    el.dataset.ok = "1";
    arrancar();
    document.getElementById("mq-espera")?.remove();
  }, []);
  return <span ref={marca} className="marca-arranque" hidden />;
}
