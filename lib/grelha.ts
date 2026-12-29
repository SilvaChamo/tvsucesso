// O que está no ar e o que vem a seguir, pelos horários escritos em cada programa
export type Programa = { nome: string; horario?: string };

const DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
const SEMANA = 7 * 1440;
const hhmm = (m: number) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

/** «Segunda a sexta» | «Todos os dias» | «Segunda, Quarta e domingo» → 0 (segunda) a 6 (domingo) */
function dias(texto: string): number[] {
  const t = texto.toLowerCase();
  if (t.includes("todos os dias")) return [0, 1, 2, 3, 4, 5, 6];
  const d = (t.match(new RegExp(DIAS.join("|"), "g")) ?? []).map((n) => DIAS.indexOf(n));
  if (d.length == 2 && / a /.test(t)) return DIAS.map((_, i) => i).filter((i) => i >= d[0] && i <= d[1]);
  return d;
}

/** `agora` é a hora de Maputo */
export function emissaoAgora(programas: Programa[], agora: Date) {
  const hoje = (agora.getDay() + 6) % 7,
    m = hoje * 1440 + agora.getHours() * 60 + agora.getMinutes();
  let no: { nome: string; ate: string; passou: number } | undefined,
    seguir: { nome: string; hora: string; falta: number; dia: number } | undefined;
  for (const p of programas)
    for (const parte of String(p.horario ?? "").split("·")) {
      const x = parte.match(/^(.*?)(\d{1,2})[:h](\d{2})\s*[–-]\s*(\d{1,2})[:h](\d{2})/i);
      if (!x) continue;
      const ini = +x[2] * 60 + +x[3],
        fim = +x[4] * 60 + +x[5];
      for (const d of dias(x[1])) {
        const passou = (m - d * 1440 - ini + SEMANA) % SEMANA,
          falta = SEMANA - passou;
        if (passou < (fim - ini + 1440) % 1440 && (!no || passou < no.passou)) no = { nome: p.nome, ate: hhmm(fim), passou };
        if (passou && (!seguir || falta < seguir.falta)) seguir = { nome: p.nome, hora: hhmm(ini), falta, dia: d };
      }
    }
  return {
    no: no && { nome: no.nome, ate: no.ate },
    seguir: seguir && { nome: seguir.nome, hora: seguir.hora, quando: seguir.dia == hoje ? "hoje" : seguir.dia == (hoje + 1) % 7 ? "amanhã" : DIAS[seguir.dia] },
  };
}

/** A emissão a decorrer (ou a próxima) de um programa: `ordem` põe o que está no ar primeiro e depois o que vem */
export function proximaEmissao(horario: string | undefined, agora: Date) {
  const hoje = (agora.getDay() + 6) % 7,
    m = hoje * 1440 + agora.getHours() * 60 + agora.getMinutes();
  let r: { ordem: number; noAr: boolean; dia: number; horas: string; minutos: number; data: Date } | undefined;
  for (const parte of String(horario ?? "").split("·")) {
    const x = parte.match(/^(.*?)(\d{1,2})[:h](\d{2})\s*[–-]\s*(\d{1,2})[:h](\d{2})/i);
    if (!x) continue;
    const ini = +x[2] * 60 + +x[3],
      fim = +x[4] * 60 + +x[5],
      minutos = (fim - ini + 1440) % 1440;
    for (const d of dias(x[1])) {
      const passou = (m - d * 1440 - ini + SEMANA) % SEMANA,
        noAr = passou < minutos,
        ordem = noAr ? passou - SEMANA : SEMANA - passou;
      if (!r || ordem < r.ordem) {
        const data = new Date(agora.getTime() + (noAr ? -passou : SEMANA - passou) * 60000);
        r = { ordem, noAr, dia: d, horas: hhmm(ini) + " – " + hhmm(fim), minutos, data };
      }
    }
  }
  return r && { ...r, quando: r.noAr || r.dia == hoje ? "" : r.dia == (hoje + 1) % 7 ? "Amanhã" : DIAS[r.dia][0].toUpperCase() + DIAS[r.dia].slice(1) };
}
