import { NextRequest, NextResponse } from "next/server";

const OFICIAL = "https://tvsucesso.co.mz/wp-json/tv-schedule/v1/programs";

/** A grelha de um dia, com cópia guardada aqui: sai logo e renova-se por trás, sem esperar pelo WordPress */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const date = q.get("date") ?? "", canal = q.get("channel_id") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d*$/.test(canal)) return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
  try {
    const r = await fetch(`${OFICIAL}?date=${date}${canal && "&channel_id=" + canal}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(String(r.status));
    const dados = await r.json();
    // a cópia pode ser antiga: o que já passou e o que está no ar calcula-se agora, pela hora de Maputo
    const [hoje, agora] = new Date().toLocaleString("sv-SE", { timeZone: "Africa/Maputo" }).split(" ");
    if (date === hoje)
      for (const canalDoDia of dados.channels ?? [])
        for (const p of canalDoDia.programs ?? []) {
          const fim = p.end > p.start ? p.end : "24:00", hora = agora.slice(0, 5);
          p.status = fim <= hora ? "past" : p.start <= hora ? "live" : "upcoming";
        }
    return NextResponse.json(dados);
  } catch {
    return NextResponse.json({ error: "Sem resposta" }, { status: 502 });
  }
}
