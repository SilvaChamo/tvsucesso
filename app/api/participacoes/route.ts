import { NextRequest, NextResponse } from "next/server";
import { cleanText, clientIp, guardForm } from "@/lib/antispam";
import { createClient } from "@/lib/base-dados";
import { estadoInicial, falta, MAX_ANEXOS, MAX_BYTES, tipoFicheiro, TIPOS, type Tipo } from "@/lib/participacoes";
import { tooManyAttempts } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const erro = (error: string, status = 400) => NextResponse.json({ error }, { status });
const falhou = () => erro("Não foi possível enviar. Tente mais tarde", 500);

/** Envio de um formulário do site para a produção */
export async function POST(req: NextRequest) {
  try {
    const f = await req.formData();
    const body = JSON.parse(String(f.get("dados") ?? "{}")) as Record<string, unknown>;
    const guard = await guardForm(req, body, "participacao");
    if (!guard.ok) return guard.silent ? NextResponse.json({ ok: true }) : erro(guard.error, guard.status);

    const tipo = body.tipo as Tipo;
    if (!TIPOS.includes(tipo)) return erro("Pedido desconhecido");
    const campos = Object.fromEntries(
      Object.entries((body.campos ?? {}) as Record<string, unknown>)
        .slice(0, 30)
        .map(([k, v]) => [cleanText(k, 60), cleanText(v, 3000)]),
    );
    const problema = falta(campos);
    if (problema) return erro(problema);

    const ficheiros = f.getAll("ficheiros").filter((x): x is File => x instanceof File && x.size > 0);
    if (ficheiros.length > MAX_ANEXOS || ficheiros.reduce((n, x) => n + x.size, 0) > MAX_BYTES) return erro("Os ficheiros são grandes demais (máximo 6 MB)");
    const anexos = [];
    for (const x of ficheiros) {
      const bytes = Buffer.from(await x.arrayBuffer());
      const mime = tipoFicheiro(bytes);
      if (!mime) return erro("Só são aceites fotografias (JPG, PNG, WebP) e documentos PDF");
      // dentro da própria tabela: o balde do site é público e estes ficheiros são privados
      anexos.push({ nome: cleanText(x.name, 120), mime, dados: bytes.toString("base64") });
    }

    const dados = {
      campos,
      anexos: anexos.map((a) => a.nome),
      ...(tipo === "interesse" ? { par: cleanText(body.par, 60), parTel: cleanText(body.parTel, 30) } : {}),
    };
    const { data, error } = await createClient().from("participacoes").insert({ tipo, dados, anexos, estado: estadoInicial(tipo) }).select("id").single();
    if (error) throw error;
    return NextResponse.json({ ok: true, id: (data as { id: string }).id });
  } catch (e) {
    console.error("[participacoes]", e);
    return falhou();
  }
}

/** Confirmar ou desistir de um interesse: o id (uuid) só o conhece quem o enviou */
export async function PATCH(req: NextRequest) {
  if (tooManyAttempts(`presenca|${clientIp(req)}`, 10)) return erro("Demasiados pedidos. Aguarde alguns minutos", 429);
  const b = await req.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/i.test(String(b.id))) return erro("Pedido desconhecido");
  try {
    const t = createClient().from("participacoes");
    const { error } = await (b.presente ? t.update({ estado: "Confirmada" }) : t.delete()).eq("id", b.id).eq("tipo", "interesse");
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[participacoes]", e);
    return falhou();
  }
}
