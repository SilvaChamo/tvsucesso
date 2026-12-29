import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { eSuperAdmin } from "@/lib/gestao-auth";

export const dynamic = "force-dynamic";

async function sessao() {
  const supabase = createServerSupabase();
  const { data } = await supabase.auth.getUser();
  return eSuperAdmin(data.user) ? { supabase, user: data.user! } : null;
}

export async function GET() {
  const s = await sessao();
  if (!s) return NextResponse.json({ error: "Sem sessão" }, { status: 401 });
  return NextResponse.json({ email: s.user.email, nome: s.user.user_metadata?.nome ?? "" });
}

/** Guarda o que vier: o nome ou a senha nova da própria conta */
export async function POST(req: NextRequest) {
  const s = await sessao();
  if (!s) return NextResponse.json({ error: "Sem sessão" }, { status: 401 });
  const { nome, senha } = await req.json();
  if (senha && String(senha).length < 8) return NextResponse.json({ error: "A senha precisa de 8 caracteres ou mais" }, { status: 400 });
  const { error } = await s.supabase.auth.updateUser({ ...(nome === undefined ? {} : { data: { nome: String(nome).trim().slice(0, 80) } }), ...(senha ? { password: String(senha) } : {}) });
  if (error) return NextResponse.json({ error: "Não foi possível guardar" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
