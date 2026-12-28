import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { eSuperAdmin } from "@/lib/gestao-auth";

export const dynamic = "force-dynamic";

/** O painel é uma página estática: pergunta aqui se ainda há sessão */
export async function GET() {
  const { data } = await createServerSupabase().auth.getUser();
  return NextResponse.json({}, { status: eSuperAdmin(data.user) ? 200 : 401 });
}

/** Botão de desligar do painel */
export async function POST() {
  await createServerSupabase().auth.signOut({ scope: "local" }).catch(() => {});
  // Mesmo que o servidor de login falhe, a sessão não pode ficar no navegador
  const res = NextResponse.json({ ok: true });
  cookies().getAll().filter((c) => c.name.startsWith("sb-")).forEach((c) => res.cookies.delete(c.name));
  return res;
}
