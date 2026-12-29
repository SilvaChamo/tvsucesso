import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const recusar = (error: string, status = 403) => NextResponse.json({ error }, { status });

/** Cria o primeiro administrador: só neste computador e só enquanto não houver nenhum */
export async function POST(req: NextRequest) {
  // O cabeçalho Host pode ser forjado: no servidor esta porta fica sempre fechada
  if (process.env.NODE_ENV === "production") return recusar("Só neste computador");
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get("host") || "")) return recusar("Só neste computador");
  const admin = getSupabaseAdmin();
  if (!admin) return recusar("A base de dados não está configurada", 500);
  const { email, password } = await req.json();
  if (!email || String(password || "").length < 8) return recusar("Indique o email e uma senha de 8 caracteres ou mais", 400);
  for (let page = 1; ; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return recusar(error.message, 500);
    if (data.users.some((u) => u.app_metadata?.tv_role === "administrador")) return recusar("O painel já tem acesso criado: use «Entrar»");
    if (data.users.length < 1000) break;
  }
  // Sempre conta nova: nunca se dá o papel a uma conta que já exista no login da TV Sucesso
  const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { tv_role: "administrador", sites: ["tvsucesso"] } });
  if (error) return recusar(/already|registered/i.test(error.message) ? "Esse email já tem conta: use outro" : error.message, 400);
  return NextResponse.json({ ok: true });
}
