import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { eSuperAdmin } from "@/lib/gestao-auth";
import { trazerDoSiteAntigo } from "@/lib/trazer-wp";

export const dynamic = "force-dynamic";

/** Traz já as notícias do site actual, sem esperar pela actualização automática (lib/trazer-wp.ts) */
export async function POST() {
  const { data: sessao } = await createServerSupabase().auth.getUser();
  if (!eSuperAdmin(sessao.user)) return NextResponse.json({ error: "Inicie a sessão" }, { status: 401 });
  try {
    return NextResponse.json({ novas: await trazerDoSiteAntigo() });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Falhou" }, { status: 502 });
  }
}
