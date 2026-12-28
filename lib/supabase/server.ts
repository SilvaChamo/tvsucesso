import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseUrl, ESQUEMA } from "@/lib/supabase-env";

/** Cliente com a sessão de quem pede, para rotas do servidor */
export function createServerSupabase() {
  const jar = cookies();
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    db: { schema: ESQUEMA },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (lista) => lista.forEach(({ name, value, options }) => jar.set(name, value, options)),
    },
  });
}
