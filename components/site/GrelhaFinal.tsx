// Programação: a lista final já sai do servidor (hoje primeiro, depois os outros), para os cartões não esperarem pelos scripts
/* eslint-disable @next/next/no-img-element */
import { Children, isValidElement } from "react";
import { readFileSync } from "fs";

type Prog = { id: number; agendamento_id?: number; title: string; genres?: string[]; poster?: string; start?: string; end?: string; time_label?: string; is_live?: boolean };

// as cópias locais das imagens, o mesmo mapa que o locais.js usa no navegador
const LOCAIS: Record<string, string> = JSON.parse(readFileSync(process.cwd() + "/public/original/js/locais.js", "utf8").match(/const LOCAIS = (\{.*?\});/)![1]);
const leve = (u = "") => LOCAIS[u.split("/").pop()!.replace(/\.\w+$/, "")] || u;
const chave = (p: Prog) => String(p.title).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

async function grelhaDeHoje(): Promise<Prog[]> {
  const [dia, agora] = new Date().toLocaleString("sv-SE", { timeZone: "Africa/Maputo" }).split(" ");
  const hora = agora.slice(0, 5);
  const r = await fetch("https://tvsucesso.co.mz/wp-json/tv-schedule/v1/programs?date=" + dia, { next: { revalidate: 60 }, signal: AbortSignal.timeout(2000) });
  const lista: Prog[] = (await r.json()).channels[0].programs;
  const passou = (p: Prog) => ((p.end! > p.start! ? p.end! : "24:00") <= hora ? 1 : 0);
  return [...lista].sort((a, b) => passou(a) - passou(b)).map((p) => ({ ...p, is_live: !passou(p) && p.start! <= hora }));
}

export default async function GrelhaFinal({ resto, children }: { resto: string; children: React.ReactNode }) {
  const hoje = await grelhaDeHoje().catch(() => []);
  // sem resposta: fica a marcação original e o navegador trata do resto
  if (!hoje.length) return <div className="tvsg-programs-grid">{children}</div>;
  const guardados: Prog[] = [
    ...Children.toArray(children).flatMap((c) => (isValidElement<any>(c) && c.props["data-tvsg-program"] ? [JSON.parse(c.props["data-tvsg-program"])] : [])),
    ...JSON.parse(Buffer.from(resto, "base64").toString("utf8")),
  ];
  const vistos = new Set<string>();
  const todos = [...hoje, ...guardados.map((p) => ({ ...p, is_live: false }))].filter((p) => !vistos.has(chave(p)) && !!vistos.add(chave(p)));

  return (
    <div className="tvsg-programs-grid" data-final="1">
      {todos.map((p, i) => {
        const hora = String(p.time_label || (p.start && p.end ? `${p.start} – ${p.end}` : p.start || "")).replace(/#!trpst#[\s\S]*?#!trpen#/g, "").trim();
        return (
          <article key={chave(p)} className={"tvsg-program-card" + (p.is_live ? " is-live" : "")} role="button" tabIndex={0} data-program-id={p.id} data-agendamento-id={p.agendamento_id || ""} data-tvsg-program={JSON.stringify(p)}>
            <div className="tvsg-card-media">
              {p.poster ? (
                <img className="tvsg-card-img" src={leve(p.poster)} alt={p.title} loading={i < 8 ? "eager" : "lazy"} decoding="async" />
              ) : (
                <div className="tvsg-card-placeholder" aria-hidden="true"><span>{(p.title || "").substring(0, 2)}</span></div>
              )}
            </div>
            {p.is_live && (<span className="tvsg-card-live-badge"><span className="tvsg-live-dot" aria-hidden="true" />NO AR AGORA</span>)}
            {hora && <span className="tvsg-card-time">{hora}</span>}
            <div className="tvsg-card-overlay">
              {p.genres?.[0] && <span className="tvsg-card-category">{p.genres[0]}</span>}
              <h3 className="tvsg-card-title">{p.title}</h3>
            </div>
          </article>
        );
      })}
    </div>
  );
}
