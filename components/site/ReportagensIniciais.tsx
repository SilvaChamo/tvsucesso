// As Reportagens já saem do servidor com os vídeos: a página nova nunca se desenha vazia (preta)
import { unstable_cache } from "next/cache";
import { GET } from "@/app/api/videos-youtube/route";
import MqReportagens from "./MqReportagens";
import type { Video } from "./leitor";

const ler = unstable_cache(
  async (): Promise<Video[]> => {
    const j = await (await GET(new Request("http://local/api/videos-youtube?reportagens=1&source=all&search=&page=1&per_page=16"))).json();
    const lista = ((j.items || []) as Video[]).filter((v) => !v.is_live && (v.duration || (v as { painel?: boolean }).painel)).slice(0, 13);
    if (!lista.length) throw new Error("sem vídeos"); // uma falha não fica guardada
    return lista;
  },
  ["reportagens-iniciais"],
  { revalidate: 120, tags: ["videos"] },
);

export default async function ReportagensIniciais() {
  // se a fonte demorar, a página não espera: o reportagens.ts busca-os no navegador
  const videos = await Promise.race([ler().catch(() => []), new Promise<Video[]>((r) => setTimeout(() => r([]), 1500))]);
  return <MqReportagens videos={videos} />;
}
