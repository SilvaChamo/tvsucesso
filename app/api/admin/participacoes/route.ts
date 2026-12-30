import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/arquivo-guarda";
import { createClient } from "@/lib/base-dados";
import { cleanText } from "@/lib/antispam";

export const dynamic = "force-dynamic";

const falhou = (e: unknown) => {
  console.error("[participacoes]", e);
  return NextResponse.json({ error: "Não foi possível ler ou guardar" }, { status: 500 });
};

/** Lista (sem o conteúdo dos anexos) ou, com ?id=&n=, um anexo */
export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ("error" in auth) return auth.error;
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (id) {
      const { data, error } = await createClient().from("participacoes").select("anexos").eq("id", id).single();
      if (error) throw error;
      const a = (data as { anexos: { nome: string; mime: string; dados: string }[] }).anexos[Number(req.nextUrl.searchParams.get("n"))];
      if (!a) return NextResponse.json({ error: "Ficheiro não encontrado" }, { status: 404 });
      return new NextResponse(Buffer.from(a.dados, "base64"), {
        headers: {
          "Content-Type": a.mime,
          "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(a.nome)}`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store",
        },
      });
    }
    const { data, error } = await createClient().from("participacoes").select("id,tipo,dados,estado,resultado").order("created_at", { ascending: false }).limit(500);
    if (error) throw error;
    return NextResponse.json({ items: data });
  } catch (e) {
    return falhou(e);
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth();
  if ("error" in auth) return auth.error;
  const b = await req.json().catch(() => ({}));
  try {
    const { error } = await createClient()
      .from("participacoes")
      .update({ estado: cleanText(b.estado, 30), resultado: cleanText(b.resultado, 30) || "—" })
      .eq("id", String(b.id));
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return falhou(e);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if ("error" in auth) return auth.error;
  const b = await req.json().catch(() => ({}));
  try {
    const { error } = await createClient().from("participacoes").delete().eq("id", String(b.id));
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return falhou(e);
  }
}
