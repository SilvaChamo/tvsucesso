// Página inicial: os vídeos de todos os programas do Entretenimento (Notícias e Debate ficam nas Reportagens), lidos do canal
import { unstable_cache } from "next/cache";
import { GET } from "@/app/api/videos-youtube/route";
import { COM_VIDEO } from "@/lib/com-video";
import programas from "@/lib/programas.json";
import TiraEntretenimento, { type Cartao } from "./TiraEntretenimento";

const CONCERTO = ["Moçambique em Concerto", "Magia do Amor", "Terapia de Amor", "Porta da Esperança"];
const NOMES = [...COM_VIDEO.filter((n) => !["Notícias", "Debate"].includes(programas.find((p) => p.nome === n)?.genero || "")), ...CONCERTO.slice(1)];
const chave = (t: string) => " " + t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/magia de amor/g, "magia do amor").trim() + " ";
const ler = async (q: string) => (await GET(new Request("http://local/api/videos-youtube?" + q))).json();

// os do Facebook que a página já trazia
const FIXOS: Cartao[] = [
  {"url": "https://www.facebook.com/reel/1464110662467638/", "gostos": "2,8 mil", "titulo": "“EU NUNCA NEGUEI HOMEM, OS HOMENS É QUE ME NEGAM POR CAUSA DOS MEUS FILHOS!”  MÉNIA DEIXA DESABAFO NA MAGIA DO AMOR!", "prog": "Moçambique em Concerto", "img": "/original/wp-content/uploads/2026/12/fb-video-4237-768x432.webp"},
  {"url": "https://www.facebook.com/reel/1627816582001423/", "gostos": "373", "titulo": "DEPOIS DE 8 ANOS SOZINHO, ENCONTRA CORAGEM PARA AMAR NOVAMENTE E JULIETA DIZ SIM!", "prog": "Moçambique em Concerto", "img": "/original/wp-content/uploads/2026/12/fb-video-4235-768x432.webp"},
  {"url": "https://www.facebook.com/tvsucessoofficial/videos/com-calma-de-quem-sabe-o-que-quer-osvaldo-tentou-a-sorte-mas-esm%C3%A9nia-n%C3%A3o-cedeutv/1168868748858422/", "gostos": "2,6 mil", "titulo": "COM CALMA DE QUEM SABE O QUE QUER, OSVALDO TENTOU A SORTE, MAS ESMÉNIA NÃO CEDEU!", "prog": "Moçambique em Concerto", "img": "/original/wp-content/uploads/2026/12/fb-video-4233-768x432.webp"},
  {"url": "https://www.facebook.com/reel/29731267983224751/", "gostos": "4,2 mil", "titulo": "TROCOU O CLÍNICO PELO PRODUTOR, MAS RECEBEU UM BALDE DE ÁGUA FRIA: ELE TEM DONA!", "prog": "Moçambique em Concerto", "img": "/original/wp-content/uploads/2026/12/fb-video-4231-768x432.webp"},
  {"url": "https://www.facebook.com/reel/1171670481891217/", "gostos": "622", "titulo": "NA MAGIA DO AMOR, ATÉ COÇAR LÁ ATRÁS PODE SER REQUISITO PARA CONQUISTAR UM CORAÇÃO!", "prog": "Moçambique em Concerto", "img": "/original/wp-content/uploads/2026/12/fb-video-4229-768x432.webp"},
  {"url": "https://www.facebook.com/reel/1484517286423151/", "gostos": "1 mil", "titulo": "CASAL DÁ O PRIMEIRO PASSO NO AMOR E RECEBE BÊNÇÃO AO VIVO!", "prog": "Moçambique em Concerto", "img": "/original/wp-content/uploads/2026/12/fb-video-4221-768x432.webp"},
];

const lerVideos = unstable_cache(
  async (): Promise<Cartao[]> => {
    const [site, outros] = await Promise.all([ler("site"), ler(NOMES.map((n) => "programa=" + encodeURIComponent(n)).join("&"))]);
    const edicoes: Record<string, any> = site.edicoes || {};
    const porNome = [...NOMES].sort((a, b) => b.length - a.length);
    const doCanal = (v: any) => ({
      url: "https://www.youtube.com/watch?v=" + v.id,
      titulo: v.titulo,
      prog: v.programa || porNome.find((n) => chave(v.titulo).includes(chave(n))),
      img: "https://i.ytimg.com/vi/" + v.id + "/mqdefault.jpg",
      vistas: v.vistas,
    });
    const canal = [...site.recentes, ...outros.videos, ...site.arquivo].map(doCanal);
    const soPainel = Object.entries(edicoes).filter(([u]) => !canal.some((v) => v.url === u)).map(([url, e]) => ({ ...(e as any), url }));
    const vistos = new Set<string>();
    const grupos = new Map<string, Cartao[]>();
    for (const base of [...soPainel, ...FIXOS, ...canal]) {
      const v = { ...base, ...edicoes[base.url] };
      if (v.apagado || !v.titulo || !v.img || !NOMES.includes(v.prog) || vistos.has(v.url)) continue;
      vistos.add(v.url);
      grupos.set(v.prog, [...(grupos.get(v.prog) || []), v]);
    }
    // intercalados: cada programa espalhado por igual do princípio ao fim, sem uma lista acabar para começar outra
    // no máximo 5 de cada programa
    const escolhidos = [...grupos.values()]
      .map((f) => f.slice(0, 5))
      .flatMap((f) => f.map((v, i) => ({ v, lugar: (i + 0.5) / f.length })))
      .sort((a, b) => a.lugar - b.lugar)
      .map((x) => x.v);
    // a miniatura grande do YouTube (1280×720) quando o vídeo a tem; senão fica a pequena
    return Promise.all(
      escolhidos.map(async (v) => {
        const grande = v.img.replace("/mqdefault.jpg", "/maxresdefault.jpg");
        const ha = grande !== v.img && (await fetch(grande, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(10000) }).then((r) => r.ok).catch(() => false));
        return ha ? { ...v, img: grande } : v;
      }),
    );
  },
  ["entretenimento-capa-5"],
  { revalidate: 3600, tags: ["videos"] },
);

export default async function CartoesEntretenimento() {
  // sem resposta do canal ficam os fixos
  const videos = await lerVideos().catch(() => FIXOS);
  return <TiraEntretenimento videos={videos} />;
}
