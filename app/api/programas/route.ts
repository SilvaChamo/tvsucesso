import { NextRequest, NextResponse } from "next/server";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import base from "@/lib/programas.json";

export const dynamic = "force-dynamic";

const CAMPOS = ["id", "nome", "genero", "texto", "imagem", "horario", "pagina", "pai"] as const; // «pai»: o subprograma de um programa
const erro = (mensagem: string, status: number) => NextResponse.json({ error: mensagem }, { status });

/** Programas da grelha: o que a gestão guardou ou, até lá, a lista tirada do site da TV */
export async function GET() {
  if (!(await pedirSuperAdmin())) return erro("Inicie a sessão", 401);
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ programas: base });
  const { data, error } = await db.from("definicoes").select("valor").eq("chave", "programas").maybeSingle();
  // Com a base em falha não se devolve a lista de origem: ao guardar, apagaria o que foi mudado
  if (error) return erro("Não foi possível ler os programas", 500);
  // Porta da Esperança, Terapia e Magia do Amor são agenda do Moçambique em Concerto, não são programas
  const lista = (data?.valor ?? base) as { id: string }[];
  return NextResponse.json({ programas: lista.filter((p) => !["porta", "terapia", "magia"].includes(p.id)) });
}

export async function PUT(req: NextRequest) {
  if (!(await pedirSuperAdmin())) return erro("Inicie a sessão", 401);
  const lista = (await req.json().catch(() => null))?.programas;
  if (!Array.isArray(lista) || lista.length > 500 || !lista.every((p) => p && typeof p.id === "string" && typeof p.nome === "string" && p.nome.trim()))
    return erro("Lista de programas inválida", 400);
  const valor = lista.map((p) => Object.fromEntries(CAMPOS.filter((c) => typeof p[c] === "string").map((c) => [c, p[c].slice(0, 2000)])));
  const db = getSupabaseAdmin();
  if (!db) return erro("A base de dados não está configurada", 500);
  const { error } = await db.from("definicoes").upsert({ chave: "programas", valor, updated_at: new Date().toISOString() });
  return error ? erro("Não foi possível guardar", 500) : NextResponse.json({ ok: true });
}
