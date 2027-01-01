import { redirect } from "next/navigation";

// Há um só modelo de leitura: as ligações antigas (newsletter, partilhas, «Ver» do painel) vão lá ter
export default function Pagina({ params }: { params: { slug: string } }) {
  redirect("/noticia/" + params.slug);
}
