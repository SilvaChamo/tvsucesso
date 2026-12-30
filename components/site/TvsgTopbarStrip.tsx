"use client";
import { useEffect, useState } from "react";

// ícones do tempo do plugin oficial
const ICONES: Record<string, string> = {
  "sun": "<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" fill=\"none\" stroke=\"#f3b443\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4.5\" fill=\"rgba(243,180,67,0.25)\"/><line x1=\"12\" y1=\"2\" x2=\"12\" y2=\"4.5\"/><line x1=\"12\" y1=\"19.5\" x2=\"12\" y2=\"22\"/><line x1=\"4.93\" y1=\"4.93\" x2=\"6.7\" y2=\"6.7\"/><line x1=\"17.3\" y1=\"17.3\" x2=\"19.07\" y2=\"19.07\"/><line x1=\"2\" y1=\"12\" x2=\"4.5\" y2=\"12\"/><line x1=\"19.5\" y1=\"12\" x2=\"22\" y2=\"12\"/><line x1=\"4.93\" y1=\"19.07\" x2=\"6.7\" y2=\"17.3\"/><line x1=\"17.3\" y1=\"6.7\" x2=\"19.07\" y2=\"4.93\"/></svg>",
  "moon": "<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" fill=\"rgba(243,180,67,0.2)\" stroke=\"#f3b443\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"/></svg>",
  "partly": "<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" fill=\"none\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9.5\" cy=\"9\" r=\"3.5\" stroke=\"#f3b443\" fill=\"rgba(243,180,67,0.22)\"/><line x1=\"9.5\" y1=\"2.5\" x2=\"9.5\" y2=\"4\" stroke=\"#f3b443\"/><line x1=\"3.5\" y1=\"9\" x2=\"5\" y2=\"9\" stroke=\"#f3b443\"/><line x1=\"5.2\" y1=\"4.7\" x2=\"6.3\" y2=\"5.8\" stroke=\"#f3b443\"/><path d=\"M8.5 19h9a4 4 0 0 0 .5-7.97A5 5 0 0 0 8.2 12a3.5 3.5 0 0 0 .3 7Z\" stroke=\"#e2e8f0\" fill=\"rgba(226,232,240,0.16)\"/></svg>",
  "cloud": "<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" fill=\"rgba(203,213,225,0.16)\" stroke=\"#cbd5e1\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z\"/></svg>",
  "fog": "<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" fill=\"none\" stroke=\"#94a3b8\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M5 12h14\"/><path d=\"M3 16h18\"/><path d=\"M6 20h12\"/><path d=\"M7 8a5 5 0 0 1 9.5-1.5\"/></svg>",
  "rain": "<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" fill=\"none\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 14.5A4 4 0 0 0 17.5 7 5.5 5.5 0 0 0 7 8.5 3.5 3.5 0 0 0 7.5 15h10.5Z\" stroke=\"#cbd5e1\" fill=\"rgba(203,213,225,0.14)\"/><line x1=\"8\" y1=\"18\" x2=\"7\" y2=\"21\" stroke=\"#38bdf8\"/><line x1=\"12.5\" y1=\"18\" x2=\"11.5\" y2=\"21\" stroke=\"#38bdf8\"/><line x1=\"17\" y1=\"18\" x2=\"16\" y2=\"21\" stroke=\"#38bdf8\"/></svg>",
  "storm": "<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" fill=\"none\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 14A4 4 0 0 0 17.5 6.5 5.5 5.5 0 0 0 7 8 3.5 3.5 0 0 0 7.5 14.5H18Z\" stroke=\"#cbd5e1\" fill=\"rgba(203,213,225,0.14)\"/><polyline points=\"13 14.5 10 19 13.5 19 11.5 22.5\" stroke=\"#f3b443\"/></svg>"
};
const FONTE = "https://tvsucesso.co.mz/wp-json/tv-schedule/v1/info-widgets?city=maputo";

export default function TvsgTopbarStrip() {
  const [hora, setHora] = useState(["--:--:--", "MAPUTO · UTC+2"]);
  const [tempo, setTempo] = useState({ icon: "cloud", city_name: "Maputo", temp: "--", condition: "", today_min: "--", today_max: "--" });
  const [cambio, setCambio] = useState<{ code: string; formatted: string }[]>([]);

  useEffect(() => {
    const parte = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-PT", { timeZone: "Africa/Maputo", ...o }).format(new Date()).replace(".", "");
    const relogio = () => setHora([parte({ hour: "2-digit", minute: "2-digit", second: "2-digit" }), `${parte({ weekday: "short" })} · ${parte({ day: "2-digit", month: "short" })}`]);
    const ler = () =>
      fetch(FONTE)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j) => {
          if (j.weather?.ok) setTempo(j.weather);
          if (j.fx?.ok) setCambio(j.fx.pairs);
        })
        .catch(() => {}); // sem resposta, fica o último valor
    relogio();
    ler();
    const a = setInterval(relogio, 1000),
      b = setInterval(ler, 600000);
    return () => (clearInterval(a), clearInterval(b));
  }, []);

  const lista = (copia?: boolean) => (
    <div className="tvsg-tb-fx-list" aria-hidden={copia || undefined}>
      {cambio.map((p) => (
        <button type="button" className="tvsg-tb-item is-fx" tabIndex={copia ? -1 : undefined} key={p.code}>
          <span className="tvsg-tb-code">{p.code}</span>
          <strong className="tvsg-tb-val">{p.formatted}</strong>
        </button>
      ))}
    </div>
  );

  return (
    <div className="tvsg-topbar-strip" role="region" aria-label="Barra de Hora, Tempo e Câmbio TV Sucesso">
      <div className="tvsg-topbar-inner">
        <div className="tvsg-tb-clock-pill">
          <span className="tvsg-tb-live-dot" aria-hidden="true" />
          <span className="tvsg-tb-time">{hora[0]}</span>
          <span className="tvsg-tb-date">{hora[1]}</span>
        </div>
        <div className="mq-tb-cambio">
          <div className="mq-tb-janela">
            {/* a primeira lista, invisível, dá a largura; o trilho desliza por cima */}
            {lista(true)}
            <div className="mq-tb-trilho">
              {lista()}
              {lista(true)}
            </div>
          </div>
        </div>
        <div className="tvsg-tb-item is-weather">
          <span className="tvsg-tb-ico" dangerouslySetInnerHTML={{ __html: ICONES[tempo.icon] || ICONES.partly }} />
          <span className="tvsg-tb-label">
            <span className="mq-tb-longo">{tempo.city_name} </span>
            {tempo.temp}°C
            {tempo.condition && (
              <span className="mq-tb-longo">
                {" "}
                · {tempo.condition} ({tempo.today_min}°/{tempo.today_max}°)
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
