import { NextResponse } from "next/server";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { eSuperAdmin, nomeDeUser } from "@/lib/gestao-auth";

export const dynamic = "force-dynamic";

/** Contas do login próprio da TV Sucesso, só as que têm papel no painel */
export async function GET() {
  if (!(await pedirSuperAdmin())) return NextResponse.json({ error: "Inicie a sessão" }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "A base de dados não está configurada" }, { status: 500 });
  const utilizadores = [];
  for (let page = 1; ; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    for (const u of data.users) {
      if (!eSuperAdmin(u) && !u.app_metadata?.tv_role) continue;
      utilizadores.push({ id: u.id, nome: nomeDeUser(u), email: u.email, papel: eSuperAdmin(u) ? "Administrador" : String(u.app_metadata.tv_role), ultima: u.last_sign_in_at ?? null });
    }
    if (data.users.length < 1000) break;
  }
  return NextResponse.json({ utilizadores });
}
