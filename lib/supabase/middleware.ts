import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase-env";
import { eSuperAdmin } from "@/lib/gestao-auth";
import { eContaDaEsj } from "@/lib/contas-esj";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = supabaseUrl();
  const key = supabaseAnonKey();
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    user = null;
  }
  // Conta sem papel da TV Sucesso: aqui não abre nada. «local» só tira a sessão deste navegador
  if (user && !eContaDaEsj(user)) {
    await supabase.auth.signOut({ scope: "local" }).catch(() => {});
    user = null;
  }

  const path = request.nextUrl.pathname;
  if (path.startsWith("/gestao") && !eSuperAdmin(user)) {
    // Atrás do nginx o Next vê «localhost»: o endereço certo vem do cabeçalho
    const origem = `${request.headers.get("x-forwarded-proto") || "http"}://${request.headers.get("host")}`;
    return NextResponse.redirect(new URL(`/entrar?next=${encodeURIComponent(path)}`, origem));
  }

  return response;
}
