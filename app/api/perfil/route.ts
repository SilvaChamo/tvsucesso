import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { eSuperAdmin } from "@/lib/gestao-auth";
import { ficha, guardarFoto, metadados } from "@/lib/contas";

export const dynamic = "force-dynamic";

async function sessao() {
  const supabase = createServerSupabase();
  const { data } = await supabase.auth.getUser();
  return eSuperAdmin(data.user) ? { supabase, user: data.user! } : null;
}

const falha = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** A própria conta */
export async function GET() {
  const s = await sessao();
  if (!s) return falha("Sem sessão", 401);
  return NextResponse.json({ ...ficha(s.user), papel: "administrador" });
}

/** Guarda o perfil ou a senha nova da própria conta; o email e o papel não mudam por aqui */
export async function POST(req: NextRequest) {
  const s = await sessao();
  if (!s) return falha("Sem sessão", 401);
  const f = await req.formData();
  const senha = String(f.get("senha") ?? "");
  if (senha && senha.length < 8) return falha("A senha precisa de 8 caracteres ou mais");
  const novos = metadados(f, s.user.user_metadata);
  if ("erro" in novos) return falha(novos.erro);
  const admin = getSupabaseAdmin();
  if (!admin) return falha("A base de dados não está configurada", 500);
  const erroFoto = await guardarFoto(admin, f, novos.m);
  if (erroFoto) return falha(erroFoto);
  const { error } = await s.supabase.auth.updateUser({ data: novos.m, ...(senha ? { password: senha } : {}) });
  if (error) return falha("Não foi possível guardar");
  return NextResponse.json({ ok: true });
}
