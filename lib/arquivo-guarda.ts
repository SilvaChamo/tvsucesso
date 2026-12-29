import { NextResponse } from "next/server";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";

/** Neste painel há um só papel: o administrador (os nomes das permissões do painel único ignoram-se) */
export async function requireAuth(..._permissoes: string[]): Promise<{ ok: true } | { error: NextResponse }> {
  return (await pedirSuperAdmin()) ? { ok: true } : { error: NextResponse.json({ error: "Inicie a sessão" }, { status: 401 }) };
}
