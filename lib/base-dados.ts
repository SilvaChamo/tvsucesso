import { getSupabaseAdmin } from "@/lib/supabase-admin";

/** Cliente de servidor no esquema do site; os argumentos do painel único ignoram-se */
export function createClient(..._args: unknown[]) {
  const c = getSupabaseAdmin();
  if (!c) throw new Error("A base de dados não está configurada");
  return c;
}
