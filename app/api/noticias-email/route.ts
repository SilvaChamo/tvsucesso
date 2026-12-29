import { NextRequest, NextResponse } from "next/server";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";
import { mailAddress, mailConfigured } from "@/lib/redaccao-mail";
import { loadEmailLog, loadEmailSettings, processMailbox, publishDue, saveEmailSettings } from "@/lib/noticias-email";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const semSessao = () => NextResponse.json({ error: "Inicie a sessão" }, { status: 401 });

export async function GET() {
  if (!(await pedirSuperAdmin())) return semSessao();
  const [settings, log] = await Promise.all([loadEmailSettings(), loadEmailLog()]);
  return NextResponse.json({ configured: mailConfigured(), address: mailAddress(), settings, entries: log.entries });
}

export async function POST(req: NextRequest) {
  if (!(await pedirSuperAdmin())) return semSessao();
  try {
    const body = await req.json();
    if (body.action === "verificar") {
      const result = await processMailbox(3);
      return NextResponse.json({ result, agendadas: await publishDue() });
    }
    const settings = await saveEmailSettings({
      ...(Array.isArray(body.senders) ? { senders: body.senders } : {}),
      ...(typeof body.requireVerified === "boolean" ? { requireVerified: body.requireVerified } : {}),
      ...(typeof body.share === "boolean" ? { share: body.share } : {}),
    });
    return NextResponse.json({ settings });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Erro" }, { status: 500 });
  }
}
