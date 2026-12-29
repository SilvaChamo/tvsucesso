import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { eDono, eSuperAdmin, nomeDeUser } from "@/lib/gestao-auth";
import { PAPEIS } from "@/lib/papeis";
import { ficha, guardarFoto, metadados } from "@/lib/contas";

export const dynamic = "force-dynamic";

const falha = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function contexto() {
  const { data } = await createServerSupabase().auth.getUser();
  if (!eSuperAdmin(data.user)) return falha("Inicie a sessão", 401);
  const admin = getSupabaseAdmin();
  if (!admin) return falha("A base de dados não está configurada", 500);
  return { eu: data.user!, admin };
}

/** Contas do login próprio da TV Sucesso, só as que têm papel no painel */
export async function GET() {
  const c = await contexto();
  if (c instanceof NextResponse) return c;
  // «Artigos»: os artigos de opinião assinados com o nome ou a alcunha da conta
  const { data: assinadas } = await c.admin.from("noticias").select("autor").not("autor", "is", null);
  const assinaturas = (assinadas ?? []).map((n) => String(n.autor).trim().toLocaleLowerCase("pt"));
  const utilizadores = [];
  for (let page = 1; ; page += 1) {
    const { data, error } = await c.admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return falha(error.message, 500);
    for (const u of data.users) {
      if (!eSuperAdmin(u) && !u.app_metadata?.tv_role) continue;
      const dados = ficha(u);
      const nomes = [nomeDeUser(u), dados.alcunha].filter(Boolean).map((n) => n!.toLocaleLowerCase("pt"));
      utilizadores.push({
        ...dados,
        nome: nomeDeUser(u),
        papel: eSuperAdmin(u) ? "administrador" : String(u.app_metadata.tv_role),
        artigos: assinaturas.filter((a) => nomes.includes(a)).length,
        eu: u.id === c.eu.id,
        fixo: eDono(u) || !u.app_metadata?.tv_role,
      });
    }
    if (data.users.length < 1000) break;
  }
  return NextResponse.json({ utilizadores });
}

/** Cria (sem `id`) ou altera (com `id`) uma conta. Ao alterar, só muda o que vier no pedido */
export async function POST(req: NextRequest) {
  const c = await contexto();
  if (c instanceof NextResponse) return c;
  const f = await req.formData();
  const campo = (n: string) => String(f.get(n) ?? "").trim();
  const id = campo("id"),
    email = campo("email").toLowerCase(),
    senha = String(f.get("senha") ?? ""),
    papel = campo("papel");
  if (!id && (!email || !campo("username") || !campo("first_name") || !campo("last_name"))) return falha("Indique o nome de utilizador, o email, o nome próprio e o apelido");
  if (f.has("email") && !email) return falha("Indique o email");
  if ((!id || f.has("papel")) && !(PAPEIS as readonly string[]).includes(papel)) return falha("Papel desconhecido");
  if ((!id || senha) && senha.length < 8) return falha("A senha precisa de 8 caracteres ou mais");

  let actual;
  if (id) {
    // A própria senha muda-se no perfil: aqui terminaria a sessão
    if (id === c.eu.id) return falha("A sua conta altera-se em «O seu perfil»", 403);
    actual = (await c.admin.auth.admin.getUserById(id)).data.user;
    // Só as contas deste painel; a do super admin não se mexe daqui
    if (!actual?.app_metadata?.tv_role || eDono(actual)) return falha("Esta conta não se altera aqui", 403);
  }

  const novos = metadados(f, actual?.user_metadata);
  if ("erro" in novos) return falha(novos.erro);
  const erroFoto = await guardarFoto(c.admin, f, novos.m);
  if (erroFoto) return falha(erroFoto);

  const dados = {
    ...(email ? { email } : {}),
    ...(senha ? { password: senha } : {}),
    user_metadata: novos.m,
    ...(papel ? { app_metadata: { tv_role: papel, sites: ["tvsucesso"] } } : {}),
  };
  // Uma conta que já exista nunca recebe o papel: ou se cria nova, ou se altera uma deste painel
  const { error } = id
    ? await c.admin.auth.admin.updateUserById(id, { ...dados, ...(email ? { email_confirm: true } : {}) })
    : await c.admin.auth.admin.createUser({ ...dados, email_confirm: true });
  if (error) return falha(/already|registered/i.test(error.message) ? "Esse email já tem conta" : error.message);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const c = await contexto();
  if (c instanceof NextResponse) return c;
  const id = req.nextUrl.searchParams.get("id") || "";
  if (id === c.eu.id) return falha("Não pode eliminar a sua própria conta");
  const alvo = id ? (await c.admin.auth.admin.getUserById(id)).data.user : null;
  if (!alvo?.app_metadata?.tv_role || eDono(alvo)) return falha("Esta conta não se elimina aqui", 403);
  const { error } = await c.admin.auth.admin.deleteUser(id);
  if (error) return falha(error.message, 500);
  return NextResponse.json({ ok: true });
}
