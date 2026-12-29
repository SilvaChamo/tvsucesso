import { NextRequest, NextResponse } from "next/server";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { slugificar } from "@/lib/category-palette";

export const dynamic = "force-dynamic";

const erro = (mensagem: string, status: number) => NextResponse.json({ error: mensagem }, { status });

export async function GET() {
  if (!(await pedirSuperAdmin())) return erro("Inicie a sessão", 401);
  const db = getSupabaseAdmin();
  if (!db) return erro("A base de dados não está configurada", 500);
  const { data, error } = await db.from("definicoes").select("valor").eq("chave", "etiquetas").maybeSingle();
  if (error) return erro(error.message, 500);
  return NextResponse.json({ etiquetas: data?.valor ?? [] });
}

export async function PUT(req: NextRequest) {
  if (!(await pedirSuperAdmin())) return erro("Inicie a sessão", 401);
  const db = getSupabaseAdmin();
  if (!db) return erro("A base de dados não está configurada", 500);
  const corpo = await req.json().catch(() => null);
  if (!Array.isArray(corpo?.etiquetas)) return erro("Pedido inválido", 400);
  const etiquetas: { name: string; slug: string }[] = [];
  for (const e of corpo.etiquetas.slice(0, 500)) {
    const name = String(e?.name ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
    const slug = slugificar(String(e?.slug || name)).slice(0, 60);
    if (!name || !slug) return erro("Escreva o nome da etiqueta", 400);
    if (etiquetas.some((x) => x.slug === slug)) return erro(`A etiqueta «${name}» já existe`, 409);
    etiquetas.push({ name: name.charAt(0).toUpperCase() + name.slice(1), slug });
  }
  const { error } = await db.from("definicoes").upsert({ chave: "etiquetas", valor: etiquetas, updated_at: new Date().toISOString() });
  if (error) return erro(error.message, 500);
  return NextResponse.json({ etiquetas });
}
