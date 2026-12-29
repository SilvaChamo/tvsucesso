import { NextRequest, NextResponse } from "next/server";
import { pedirSuperAdmin } from "@/lib/gestao-api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { CATEGORIAS_BASE } from "@/lib/noticias-gestao";
import { slugificar } from "@/lib/category-palette";

export const dynamic = "force-dynamic";

type Categoria = { slug: string; name: string; description: string };
type Linha = { slug: string; categorias: string[] | null };

const erro = (mensagem: string, status: number) => NextResponse.json({ error: mensagem }, { status });
const limpar = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const nova = (name: string): Categoria => ({ slug: slugificar(name), name, description: "" });

/** A lista guardada (ou a de origem) mais as que já estão em notícias */
async function ler() {
  const db = getSupabaseAdmin();
  if (!db) throw new Error("A base de dados não está configurada");
  const guardada = await db.from("definicoes").select("valor").eq("chave", "categorias").maybeSingle();
  if (guardada.error) throw new Error(guardada.error.message);
  const noticias: Linha[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await db.from("noticias").select("slug, categorias").order("slug").range(de, de + 999);
    if (error) throw new Error(error.message);
    noticias.push(...(data as Linha[]));
    if (data.length < 1000) break;
  }
  const valor = (guardada.data?.valor as (string | Categoria)[] | undefined) ?? CATEGORIAS_BASE;
  const lista = valor.map((c) => (typeof c === "string" ? nova(c) : c));
  for (const name of noticias.flatMap((n) => n.categorias ?? [])) if (!lista.some((c) => c.name === name)) lista.push(nova(name));
  lista.sort((a, b) => a.name.localeCompare(b.name, "pt"));
  return { db, noticias, lista };
}

type Dados = Awaited<ReturnType<typeof ler>>;
const contar = ({ noticias }: Dados, name: string) => noticias.filter((n) => n.categorias?.includes(name)).length;
const opcoes = (d: Dados) => NextResponse.json({ options: d.lista.map((c) => ({ ...c, count: contar(d, c.name) })) });

async function guardar(d: Dados, lista: Categoria[]) {
  const { error } = await d.db.from("definicoes").upsert({ chave: "categorias", valor: lista, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  return opcoes({ ...d, lista: [...lista].sort((a, b) => a.name.localeCompare(b.name, "pt")) });
}

async function atender(trabalho: (d: Dados) => Promise<NextResponse> | NextResponse) {
  if (!(await pedirSuperAdmin())) return erro("Inicie a sessão", 401);
  try {
    return await trabalho(await ler());
  } catch (e) {
    return erro(e instanceof Error ? e.message : "Não foi possível guardar", 500);
  }
}

/** Os campos escritos no formulário, já limpos e com maiúscula inicial */
async function campos(req: NextRequest) {
  const corpo = await req.json().catch(() => ({}));
  const name = limpar(corpo?.name, 40);
  return {
    slug: String(corpo?.slug ?? ""),
    name: name.charAt(0).toUpperCase() + name.slice(1),
    description: limpar(corpo?.description, 120).replace(/\.+$/, ""),
  };
}

export const GET = () => atender(opcoes);

export async function POST(req: NextRequest) {
  const { name, description } = await campos(req);
  return atender((d) => {
    const c = { ...nova(name), description };
    if (!c.slug || !name) return erro("Escreva o nome da categoria", 400);
    if (d.lista.some((x) => x.slug === c.slug)) return erro(`«${name}» já existe`, 409);
    return guardar(d, [...d.lista, c]);
  });
}

/** Com nome novo, as notícias passam para ele */
export async function PUT(req: NextRequest) {
  const { slug, name, description } = await campos(req);
  return atender(async (d) => {
    const actual = d.lista.find((c) => c.slug === slug);
    if (!actual) return erro("Categoria não encontrada", 404);
    const c = { slug: slugificar(name), name, description };
    if (!c.slug || !name) return erro("Escreva o nome da categoria", 400);
    if (d.lista.some((x) => x !== actual && x.slug === c.slug)) return erro(`«${name}» já existe`, 409);
    if (name !== actual.name) {
      for (const n of d.noticias.filter((n) => n.categorias?.includes(actual.name))) {
        n.categorias = n.categorias!.map((x) => (x === actual.name ? name : x));
        const { error } = await d.db.from("noticias").update({ categorias: n.categorias }).eq("slug", n.slug);
        if (error) throw new Error(error.message);
      }
    }
    return guardar(d, d.lista.map((x) => (x === actual ? c : x)));
  });
}

/** Só se elimina uma categoria sem notícias */
export async function DELETE(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  return atender((d) => {
    const actual = d.lista.find((c) => c.slug === slug);
    if (!actual) return erro("Categoria não encontrada", 404);
    const total = contar(d, actual.name);
    if (total) return erro(`«${actual.name}» tem ${total} notícia(s): passe-as para outra categoria antes de a eliminar`, 409);
    return guardar(d, d.lista.filter((c) => c !== actual));
  });
}
