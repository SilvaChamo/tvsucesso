import type { SupabaseClient, User } from "@supabase/supabase-js";
import { nomeDeUser } from "@/lib/gestao-auth";
import { gravatarUrl } from "@/lib/gravatar";

const REDES = ["facebook", "instagram", "linkedin", "x"] as const;
const CAMPOS = ["username", "first_name", "last_name", "alcunha", "displayNameType", "website", "bio", "telefone", "profissao", "cargo", ...REDES] as const;

export type Ficha = Record<(typeof CAMPOS)[number], string> & { id: string; email: string; foto: string; gravatar: string; criada: string; ultima: string | null };

/** A ficha de uma conta, lida do `user_metadata` */
export function ficha(u: User): Ficha {
  const m = u.user_metadata ?? {};
  const f = Object.fromEntries(CAMPOS.map((c) => [c, String(m[c] ?? "")])) as Ficha;
  // Contas antigas não têm nome próprio e apelido: reparte-se, para o primeiro «Guardar» não o apagar
  if (!f.first_name && !f.last_name) {
    const [primeiro = "", ...resto] = (nomeDeUser(u) ?? "").split(/\s+/);
    f.first_name = primeiro;
    f.last_name = resto.join(" ");
  }
  f.username ||= (u.email ?? "").split("@")[0];
  f.displayNameType ||= "full_name";
  return { ...f, id: u.id, email: u.email ?? "", foto: String(m.foto ?? ""), gravatar: gravatarUrl(u.email), criada: u.created_at, ultima: u.last_sign_in_at ?? null };
}

/** Os dados do formulário por cima dos que a conta já tem; o que não vier no pedido fica como está */
export function metadados(f: FormData, actual: Record<string, unknown> = {}): { erro: string } | { m: Record<string, unknown> } {
  const m: Record<string, unknown> = { ...actual };
  for (const c of CAMPOS) if (f.has(c)) m[c] = String(f.get(c)).trim().slice(0, c === "bio" ? 1000 : 200);
  for (const c of ["website", ...REDES]) if (f.has(c) && m[c] && !/^https?:\/\//i.test(String(m[c]))) return { erro: "Os endereços têm de começar por http:// ou https://" };
  if (f.has("first_name") || f.has("last_name")) {
    const nome = `${m.first_name ?? ""} ${m.last_name ?? ""}`.trim().slice(0, 80);
    if (nome) m.nome = m.full_name = nome;
  }
  return { m };
}

/** Foto nova no balde da TV Sucesso, ou retirada com `sem_foto` */
export async function guardarFoto(admin: SupabaseClient<any, any, any>, f: FormData, m: Record<string, unknown>): Promise<string | null> {
  const foto = f.get("foto");
  if (f.get("sem_foto")) m.foto = "";
  if (!(foto instanceof File) || !foto.size) return null;
  const tipo = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[foto.type];
  if (!tipo || foto.size > 2 * 1024 * 1024) return "A foto tem de ser JPG, PNG ou WebP até 2 MB";
  const caminho = `avatares/${crypto.randomUUID()}.${tipo}`;
  const { error } = await admin.storage.from("tvsucesso-media").upload(caminho, foto, { contentType: foto.type });
  if (error) return "Não foi possível guardar a foto";
  m.foto = admin.storage.from("tvsucesso-media").getPublicUrl(caminho).data.publicUrl;
  return null;
}
