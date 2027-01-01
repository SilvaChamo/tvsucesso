import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const CHAVE = "videos-edicoes";
const CAMPOS = ["titulo", "prog", "cat", "desc", "img", "url", "redes", "criado"] as const;
const erro = (mensagem: string, status: number) => NextResponse.json({ error: mensagem }, { status });

const ler = async (db: NonNullable<ReturnType<typeof getSupabaseAdmin>>) => db.from("definicoes").select("valor").eq("chave", CHAVE).maybeSingle();

/** Vídeos acrescentados por link e alterações feitas no painel, pelo endereço de cada um */
export async function GET() {
  if (!(await pedirSuperAdmin())) return erro("Inicie a sessão", 401);
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ edicoes: {} });
  const { data, error } = await ler(db);
  if (error) return erro("Não foi possível ler os vídeos", 500);
  return NextResponse.json({ edicoes: data?.valor ?? {} });
}

/** Guarda um vídeo de cada vez, para não apagar o que já lá está */
export async function PUT(req: NextRequest) {
  if (!(await pedirSuperAdmin())) return erro("Inicie a sessão", 401);
  const { url, dados } = (await req.json().catch(() => null)) ?? {};
  if (typeof url !== "string" || !url.startsWith("https://") || url.length > 500 || !dados || typeof dados !== "object") return erro("Vídeo inválido", 400);
  const registo: Record<string, string | boolean> = Object.fromEntries(CAMPOS.filter((c) => typeof dados[c] === "string").map((c) => [c, dados[c].slice(0, 2000)]));
  for (const marca of ["apagado", "arquivado", "eliminado"]) if (dados[marca] === true) registo[marca] = true;
  const db = getSupabaseAdmin();
  if (!db) return erro("A base de dados não está configurada", 500);
  const { data, error } = await ler(db);
  if (error) return erro("Não foi possível guardar", 500);
  const valor = { ...((data?.valor as object) ?? {}), [url]: registo };
  const gravar = await db.from("definicoes").upsert({ chave: CHAVE, valor, updated_at: new Date().toISOString() });
  if (gravar.error) return erro("Não foi possível guardar", 500);
  revalidateTag("videos"); // o site mostra logo a mudança
  return NextResponse.json({ ok: true });
}
