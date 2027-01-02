import { COM_VIDEO } from "@/lib/com-video";
// Comportamento da página principal e do painel da produção (antes dentro do HTML). Corre uma vez, depois de a marcação existir
import { GIRA_CSS, GIRA_HTML } from "@/components/Spinner";
import { prepareImage } from "@/lib/client-image";
import { emissaoAgora, proximaEmissao } from "@/lib/grelha";
import programasBase from "@/lib/programas.json";
import reportagens from "./reportagens";
import { abrirLeitor } from "./leitor";

/* Secções que se abrem pelo submenu de Notícias */
const DENTRO = ["opiniao", "comentarios", "newsletter"];
// quanto o conteúdo do painel aumenta nos ecrãs maiores que o de referência
// os separadores de Casos do Dia ocupam parte da altura que era da moldura
const alturaAbas = () => {
  const a = document.querySelector<HTMLElement>("#mq-producao .d-abas.d-caso");
  return a && !a.hidden && a.offsetHeight ? a.offsetHeight + parseFloat(getComputedStyle(a).marginTop) + parseFloat(getComputedStyle(a).marginBottom) : 0;
};
const escala = () => (innerWidth < 901 ? 1 : Math.max(1, Math.min(1.1, (3 + Math.min(innerWidth / 1366, innerHeight / 768)) / 4)));
declare global {
  interface Window {
    mqPanel: any;
  }
}
const aoCarregar = (f: () => void) => (document.readyState === "complete" ? setTimeout(f) : addEventListener("load", f));

// Os géneros escritos nos cartões dos programas; um género novo aparece em «Outros»
const GENEROS = ["Notícias", "Debate", "Novela", "Filme", "Documentário", "Música", "Entretenimento", "Magazine", "Desporto", "Infantil", "Religioso", "Outros"];

// Categorias das Reportagens (as mesmas do site); a subcategoria é o programa
const REPORTAGEM = ["Notícias", "Debate"];
const generoDe = (nome: string) => (programasBase as any[]).find((p) => p.nome == nome)?.genero;
const eReportagem = (r: any) => r.prog == "Reportagens" || REPORTAGEM.includes(r.cat || generoDe(r.prog));
const PROG_REPORTAGEM = (programasBase as any[]).filter((p) => REPORTAGEM.includes(p.genero)).map((p) => p.nome as string);
// as três vistas do menu «Vídeos»
const SEC_VIDEOS = ["videos", "reportagens", "entrevideos"];

// Filtro da Produção: os programas feitos na casa (sem novelas, filmes, documentários nem o humor comprado)
const daCasa = (p: any) => !p.pai && !["Novela", "Filme", "Documentário"].includes(p.genero) && p.id != "humor-just-laughs-gags";
let PRODUZIDOS: any[] = programasBase.filter(daCasa);
const CATEGORIAS = ["Entretenimento", "Debate", "Notícias", "Música", "Magazine", "Desporto", "Infantil", "Religioso"];
const CONCERTO = "mocambique-em-concerto";
const secDe = (id: string) => (id == "casos-do-dia" ? "casos" : id);
// secções com a lista de vídeos de um programa ou subprograma (o Concerto tem as suas)
const DE_PROGRAMA: string[] = [];
const NOMES: string[] = [];

export default function arrancar() {
  const $ = (s?: any) => [...document.querySelectorAll(s)];
  const banner = document.querySelector('[data-id="91650b6"]');
  // o menu principal sobe com a página e, já fora de vista, desce e fica fixo
  const topo = document.querySelector<HTMLElement>("header.elementor-location-header");
  if (topo) {
    const fixar = () => {
      const r = topo.getBoundingClientRect(),
        fixo = topo.classList.contains("mq-fixo");
      if (!fixo && r.bottom < 0) {
        topo.style.minHeight = r.height + "px"; // o lugar dele não fecha
        topo.classList.add("mq-fixo");
      } else if (fixo && r.top >= 0) {
        topo.classList.remove("mq-fixo");
        topo.style.minHeight = "";
      }
    };
    addEventListener("scroll", fixar, { passive: true });
    fixar();
  }
  const pageOf = { entretenimento: 0, programa: 1, batidas: 2, perfis: 1, candidata: 1, ele: 1 };
  // um interesse de cada vez, guardado no navegador para se manter ao actualizar
  // shortcut: só neste navegador; na versão real fica na conta do candidato
  let mine: any = null,
    asking: any = null;
  try {
    mine = JSON.parse((localStorage.getItem("mqInteresse") as any));
  } catch (e) {}
  function keep(v?: any) {
    mine = v;
    try {
      v ? localStorage.setItem("mqInteresse", JSON.stringify(v)) : localStorage.removeItem("mqInteresse");
    } catch (e) {}
  }
  function showMine(gone?: any) {
    const s = document.getElementById("mq-ele"),
      box = s!.querySelector(".mq-ele-box"),
      d = mine && (CANDS as any)[mine.cand];
    s!.querySelector("h2")!.textContent = d
      ? mine.ok
        ? "Presença confirmada"
        : "O seu interesse foi enviado"
      : gone
        ? "Desistiu do interesse"
        : "Ainda não manifestou interesse";
    s!.querySelector("p")!.textContent = d
      ? mine.ok
        ? "Compareça no domingo às 17:30. Se não puder ir, fale com a produção"
        : "Confirme a presença para ser chamado ao palco, ou desista"
      : "Escolha uma participante para mostrar interesse";
    if (!d) {
      box!.innerHTML = '<button type="button" class="tvsg-fb-filter-btn is-active" data-go="perfis">Ver participantes</button>';
      return;
    }
    box!.innerHTML =
      '<article class="tvsg-fb-card mq-person"><div class="tvsg-fb-thumb-wrap"><img class="tvsg-fb-thumb" alt=""></div><div class="tvsg-fb-meta"><h3 class="tvsg-fb-title"></h3><div class="tvsg-fb-subtitle"></div><div class="mq-row">' +
      (mine.ok ? "" : '<button type="button" class="tvsg-fb-filter-btn is-active mq-ok">Confirmar presença</button>') +
      '<button type="button" class="tvsg-fb-filter-btn mq-quit">Desistir</button></div></div></article>';
    box!.querySelector("img")!.src = d.f[0];
    box!.querySelector("h3")!.textContent = d.t;
    box!.querySelector(".tvsg-fb-subtitle")!.textContent = d.s;
  }
  function interest() {
    if (mine && (CANDS as any)[mine.cand]) {
      go("ele");
      if (mine.cand != cand)
        document.querySelector("#mq-ele p")!.textContent =
          "Só pode mostrar interesse por uma participante. Desista deste para escolher outra";
      return scrollTo(0, 0);
    }
    asking = cand;
    const d = document.getElementById("mq-inscricao");
    d!.querySelector("select")!.value = "Homem";
    d!.querySelector("[type=submit]")!.textContent = "Enviar interesse";
    (d as any)!.showModal();
    d!.focus();
  }
  // shortcut: horário fixo no ficheiro (duração do Concerto assumida em 2h); na versão real vem da grelha de programação
  function onAir(p?: any) {
    if (location.search.includes("directo")) return true;
    const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Maputo" })),
      m = d.getHours() * 60 + d.getMinutes();
    return p == "mec" ? d.getDay() == 0 && m >= 1050 && m < 1170 : m >= 960 && m < 1080;
  }
  const list = (p?: any) => $((p == "mec" ? "#mq-programa .tvsg-fb-grid:not([data-sub])" : "#mq-batidas") + " .tvsg-fb-card");
  const box = (p?: any) => document.querySelector("[data-player=" + p + "]");
  const live = () => dispatchEvent(new Event("mq-directo"));
  function show(p?: any, title?: any, note?: any, img?: any) {
    box(p)!.innerHTML =
      (img ? '<img src="' + img + '" alt="">' : "") +
      '<button type="button" class="mq-play" aria-label="Reproduzir"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></button><span><b>' +
      note +
      "</b> " +
      title +
      "</span>";
  }
  // o vídeo abre no mesmo popup do resto do site, com os outros do programa por baixo
  function load(card?: any, p?: any) {
    const todos = list(p).filter((o: any) => /^https:/.test(enderecoDe(o))),
      cartoes = todos.includes(card) ? todos : [card];
    abrirLeitor(cartoes.map(videoDe), cartoes.indexOf(card));
  }
  let sub = "magia",
    cand = "Ana",
    sec = "dashboard";
  const CANDS = {
    Ana: {
      t: "Ana, 29 anos",
      s: "Matola · Vendedora, mãe de um filho",
      w: "Um homem responsável que goste de crianças",
      a: "Sou calma e trabalhadora, vendo no mercado e passo os domingos com o meu filho",
      l: "Cozinhar, ir à igreja e ouvir marrabenta",
      f: [
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMxYzJlNWMiLz48cmVjdCB4PSIxMzQiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIxNTAiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIyMzgiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIyNTQiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjZTVhOTNjIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjOGQ1YTNiIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM4ZDVhM2IiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiM1YTNkMTIiLz48cmVjdCB4PSIxMzQiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIxNTAiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIyMzgiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cmVjdCB4PSIyNTQiIHk9IjEwMCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEzMCIgcng9IjYiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjZTllY2VmIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjOGQ1YTNiIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM4ZDVhM2IiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjkwIDMwIDIyMCAxNjUiIHByZXNlcnZlQXNwZWN0UmF0aW89InhNaWRZTWlkIHNsaWNlIj48cmVjdCB4PSItMjAwIiB3aWR0aD0iODAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzI0MzQ0NyIvPjxyZWN0IHg9IjEzNCIgeT0iMTAwIiB3aWR0aD0iMTIiIGhlaWdodD0iMTMwIiByeD0iNiIgZmlsbD0iIzFiMTIwZCIvPjxyZWN0IHg9IjE1MCIgeT0iMTAwIiB3aWR0aD0iMTIiIGhlaWdodD0iMTMwIiByeD0iNiIgZmlsbD0iIzFiMTIwZCIvPjxyZWN0IHg9IjIzOCIgeT0iMTAwIiB3aWR0aD0iMTIiIGhlaWdodD0iMTMwIiByeD0iNiIgZmlsbD0iIzFiMTIwZCIvPjxyZWN0IHg9IjI1NCIgeT0iMTAwIiB3aWR0aD0iMTIiIGhlaWdodD0iMTMwIiByeD0iNiIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik04MCAzMDBjNi02NiA1Mi05OCAxMjAtOThzMTE0IDMyIDEyMCA5OHoiIGZpbGw9IiMyYjhhM2UiLz48cmVjdCB4PSIxODAiIHk9IjE1OCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjU2IiByeD0iMTgiIGZpbGw9IiM4ZDVhM2IiLz48ZWxsaXBzZSBjeD0iMjAwIiBjeT0iMTIyIiByeD0iNTIiIHJ5PSI2MiIgZmlsbD0iIzhkNWEzYiIvPjxwYXRoIGQ9Ik0xNDggMTEyYzAtNDAgMjItNjIgNTItNjJzNTIgMjIgNTIgNjJjLTIyLTEwLTM2LTI4LTQwLTQwLTE0IDIyLTM4IDM2LTY0IDQweiIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik0xODIgMTUycTE4IDE0IDM2IDAiIHN0cm9rZT0iIzVhMmEyMCIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii02MCAtOTAgNTIwIDM5MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxyZWN0IHg9Ii0yMDAiIHk9Ii0xMDAiIHdpZHRoPSI4MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjNGExZjJhIi8+PHJlY3QgeD0iMTM0IiB5PSIxMDAiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMzAiIHJ4PSI2IiBmaWxsPSIjMWIxMjBkIi8+PHJlY3QgeD0iMTUwIiB5PSIxMDAiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMzAiIHJ4PSI2IiBmaWxsPSIjMWIxMjBkIi8+PHJlY3QgeD0iMjM4IiB5PSIxMDAiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMzAiIHJ4PSI2IiBmaWxsPSIjMWIxMjBkIi8+PHJlY3QgeD0iMjU0IiB5PSIxMDAiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMzAiIHJ4PSI2IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTgwIDMwMGM2LTY2IDUyLTk4IDEyMC05OHMxMTQgMzIgMTIwIDk4eiIgZmlsbD0iIzE5NzFjMiIvPjxyZWN0IHg9IjE4MCIgeT0iMTU4IiB3aWR0aD0iNDAiIGhlaWdodD0iNTYiIHJ4PSIxOCIgZmlsbD0iIzhkNWEzYiIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIxMjIiIHJ4PSI1MiIgcnk9IjYyIiBmaWxsPSIjOGQ1YTNiIi8+PHBhdGggZD0iTTE0OCAxMTJjMC00MCAyMi02MiA1Mi02MnM1MiAyMiA1MiA2MmMtMjItMTAtMzYtMjgtNDAtNDAtMTQgMjItMzggMzYtNjQgNDB6IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMTgwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMjIwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTE4MiAxNTJxMTggMTQgMzYgMCIgc3Ryb2tlPSIjNWEyYTIwIiBzdHJva2Utd2lkdGg9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==",
      ],
    },
    Célia: {
      t: "Célia, 34 anos",
      s: "Maputo · Enfermeira, gosta de dançar",
      w: "Alguém alegre e trabalhador",
      a: "Trabalho por turnos num centro de saúde e gosto de rir e de conversar",
      l: "Dançar, caminhar na marginal e ver novelas",
      f: [
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMzYjFmM2YiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSIxMTIiIHI9Ijg4IiBmaWxsPSIjMTIwYzA4Ii8+PHBhdGggZD0iTTgwIDMwMGM2LTY2IDUyLTk4IDEyMC05OHMxMTQgMzIgMTIwIDk4eiIgZmlsbD0iIzJhOWQ4ZiIvPjxyZWN0IHg9IjE4MCIgeT0iMTU4IiB3aWR0aD0iNDAiIGhlaWdodD0iNTYiIHJ4PSIxOCIgZmlsbD0iIzdhNGEzMCIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIxMjIiIHJ4PSI1MiIgcnk9IjYyIiBmaWxsPSIjN2E0YTMwIi8+PHBhdGggZD0iTTE0OCAxMTJjMC00MCAyMi02MiA1Mi02MnM1MiAyMiA1MiA2MmMtMjItMTAtMzYtMjgtNDAtNDAtMTQgMjItMzggMzYtNjQgNDB6IiBmaWxsPSIjMTIwYzA4Ii8+PGNpcmNsZSBjeD0iMTgwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMjIwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTE4MiAxNTJxMTggMTQgMzYgMCIgc3Ryb2tlPSIjNWEyYTIwIiBzdHJva2Utd2lkdGg9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiM1YTNkMTIiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSIxMTIiIHI9Ijg4IiBmaWxsPSIjMTIwYzA4Ii8+PHBhdGggZD0iTTgwIDMwMGM2LTY2IDUyLTk4IDEyMC05OHMxMTQgMzIgMTIwIDk4eiIgZmlsbD0iI2U5ZWNlZiIvPjxyZWN0IHg9IjE4MCIgeT0iMTU4IiB3aWR0aD0iNDAiIGhlaWdodD0iNTYiIHJ4PSIxOCIgZmlsbD0iIzdhNGEzMCIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIxMjIiIHJ4PSI1MiIgcnk9IjYyIiBmaWxsPSIjN2E0YTMwIi8+PHBhdGggZD0iTTE0OCAxMTJjMC00MCAyMi02MiA1Mi02MnM1MiAyMiA1MiA2MmMtMjItMTAtMzYtMjgtNDAtNDAtMTQgMjItMzggMzYtNjQgNDB6IiBmaWxsPSIjMTIwYzA4Ii8+PGNpcmNsZSBjeD0iMTgwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMjIwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTE4MiAxNTJxMTggMTQgMzYgMCIgc3Ryb2tlPSIjNWEyYTIwIiBzdHJva2Utd2lkdGg9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjkwIDMwIDIyMCAxNjUiIHByZXNlcnZlQXNwZWN0UmF0aW89InhNaWRZTWlkIHNsaWNlIj48cmVjdCB4PSItMjAwIiB3aWR0aD0iODAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzI0MzQ0NyIvPjxjaXJjbGUgY3g9IjIwMCIgY3k9IjExMiIgcj0iODgiIGZpbGw9IiMxMjBjMDgiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjMmI4YTNlIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjN2E0YTMwIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM3YTRhMzAiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxMjBjMDgiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii02MCAtOTAgNTIwIDM5MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxyZWN0IHg9Ii0yMDAiIHk9Ii0xMDAiIHdpZHRoPSI4MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjNGExZjJhIi8+PGNpcmNsZSBjeD0iMjAwIiBjeT0iMTEyIiByPSI4OCIgZmlsbD0iIzEyMGMwOCIvPjxwYXRoIGQ9Ik04MCAzMDBjNi02NiA1Mi05OCAxMjAtOThzMTE0IDMyIDEyMCA5OHoiIGZpbGw9IiMxOTcxYzIiLz48cmVjdCB4PSIxODAiIHk9IjE1OCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjU2IiByeD0iMTgiIGZpbGw9IiM3YTRhMzAiLz48ZWxsaXBzZSBjeD0iMjAwIiBjeT0iMTIyIiByeD0iNTIiIHJ5PSI2MiIgZmlsbD0iIzdhNGEzMCIvPjxwYXRoIGQ9Ik0xNDggMTEyYzAtNDAgMjItNjIgNTItNjJzNTIgMjIgNTIgNjJjLTIyLTEwLTM2LTI4LTQwLTQwLTE0IDIyLTM4IDM2LTY0IDQweiIgZmlsbD0iIzEyMGMwOCIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik0xODIgMTUycTE4IDE0IDM2IDAiIHN0cm9rZT0iIzVhMmEyMCIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
      ],
    },
    Rosa: {
      t: "Rosa, 26 anos",
      s: "Boane · Cabeleireira, vive com a família",
      w: "Uma relação séria e com respeito",
      a: "Tenho um pequeno salão no bairro e sonho em fazê-lo crescer",
      l: "Penteados, música e passeios em família",
      f: [
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMxMjM2M2EiLz48cGF0aCBkPSJNMTMyIDExOGMwLTQ4IDMwLTc2IDY4LTc2czY4IDI4IDY4IDc2djExMmgtMTM2eiIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik04MCAzMDBjNi02NiA1Mi05OCAxMjAtOThzMTE0IDMyIDEyMCA5OHoiIGZpbGw9IiNkMTQ5NWIiLz48cmVjdCB4PSIxODAiIHk9IjE1OCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjU2IiByeD0iMTgiIGZpbGw9IiNhMDZhNDUiLz48ZWxsaXBzZSBjeD0iMjAwIiBjeT0iMTIyIiByeD0iNTIiIHJ5PSI2MiIgZmlsbD0iI2EwNmE0NSIvPjxwYXRoIGQ9Ik0xNDggMTEyYzAtNDAgMjItNjIgNTItNjJzNTIgMjIgNTIgNjJjLTIyLTEwLTM2LTI4LTQwLTQwLTE0IDIyLTM4IDM2LTY0IDQweiIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik0xODIgMTUycTE4IDE0IDM2IDAiIHN0cm9rZT0iIzVhMmEyMCIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiM1YTNkMTIiLz48cGF0aCBkPSJNMTMyIDExOGMwLTQ4IDMwLTc2IDY4LTc2czY4IDI4IDY4IDc2djExMmgtMTM2eiIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik04MCAzMDBjNi02NiA1Mi05OCAxMjAtOThzMTE0IDMyIDEyMCA5OHoiIGZpbGw9IiNlOWVjZWYiLz48cmVjdCB4PSIxODAiIHk9IjE1OCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjU2IiByeD0iMTgiIGZpbGw9IiNhMDZhNDUiLz48ZWxsaXBzZSBjeD0iMjAwIiBjeT0iMTIyIiByeD0iNTIiIHJ5PSI2MiIgZmlsbD0iI2EwNmE0NSIvPjxwYXRoIGQ9Ik0xNDggMTEyYzAtNDAgMjItNjIgNTItNjJzNTIgMjIgNTIgNjJjLTIyLTEwLTM2LTI4LTQwLTQwLTE0IDIyLTM4IDM2LTY0IDQweiIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik0xODIgMTUycTE4IDE0IDM2IDAiIHN0cm9rZT0iIzVhMmEyMCIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjkwIDMwIDIyMCAxNjUiIHByZXNlcnZlQXNwZWN0UmF0aW89InhNaWRZTWlkIHNsaWNlIj48cmVjdCB4PSItMjAwIiB3aWR0aD0iODAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzI0MzQ0NyIvPjxwYXRoIGQ9Ik0xMzIgMTE4YzAtNDggMzAtNzYgNjgtNzZzNjggMjggNjggNzZ2MTEyaC0xMzZ6IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTgwIDMwMGM2LTY2IDUyLTk4IDEyMC05OHMxMTQgMzIgMTIwIDk4eiIgZmlsbD0iIzJiOGEzZSIvPjxyZWN0IHg9IjE4MCIgeT0iMTU4IiB3aWR0aD0iNDAiIGhlaWdodD0iNTYiIHJ4PSIxOCIgZmlsbD0iI2EwNmE0NSIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIxMjIiIHJ4PSI1MiIgcnk9IjYyIiBmaWxsPSIjYTA2YTQ1Ii8+PHBhdGggZD0iTTE0OCAxMTJjMC00MCAyMi02MiA1Mi02MnM1MiAyMiA1MiA2MmMtMjItMTAtMzYtMjgtNDAtNDAtMTQgMjItMzggMzYtNjQgNDB6IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMTgwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMjIwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTE4MiAxNTJxMTggMTQgMzYgMCIgc3Ryb2tlPSIjNWEyYTIwIiBzdHJva2Utd2lkdGg9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii02MCAtOTAgNTIwIDM5MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxyZWN0IHg9Ii0yMDAiIHk9Ii0xMDAiIHdpZHRoPSI4MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjNGExZjJhIi8+PHBhdGggZD0iTTEzMiAxMThjMC00OCAzMC03NiA2OC03NnM2OCAyOCA2OCA3NnYxMTJoLTEzNnoiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjMTk3MWMyIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjYTA2YTQ1Ii8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiNhMDZhNDUiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
      ],
    },
    Telma: {
      t: "Telma, 31 anos",
      s: "Beira · Professora, gosta de ler",
      w: "Um companheiro calmo e honesto",
      a: "Dou aulas no ensino primário e valorizo a sinceridade",
      l: "Ler, ir à praia e cuidar do quintal",
      f: [
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiM0MDJhMTQiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSI1MCIgcj0iMzAiIGZpbGw9IiMxMjBjMDgiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjNGM2ZWY1Ii8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjNmY0MDI4Ii8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM2ZjQwMjgiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxMjBjMDgiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiM1YTNkMTIiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSI1MCIgcj0iMzAiIGZpbGw9IiMxMjBjMDgiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjZTllY2VmIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjNmY0MDI4Ii8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM2ZjQwMjgiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxMjBjMDgiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjkwIDMwIDIyMCAxNjUiIHByZXNlcnZlQXNwZWN0UmF0aW89InhNaWRZTWlkIHNsaWNlIj48cmVjdCB4PSItMjAwIiB3aWR0aD0iODAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzI0MzQ0NyIvPjxjaXJjbGUgY3g9IjIwMCIgY3k9IjUwIiByPSIzMCIgZmlsbD0iIzEyMGMwOCIvPjxwYXRoIGQ9Ik04MCAzMDBjNi02NiA1Mi05OCAxMjAtOThzMTE0IDMyIDEyMCA5OHoiIGZpbGw9IiMyYjhhM2UiLz48cmVjdCB4PSIxODAiIHk9IjE1OCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjU2IiByeD0iMTgiIGZpbGw9IiM2ZjQwMjgiLz48ZWxsaXBzZSBjeD0iMjAwIiBjeT0iMTIyIiByeD0iNTIiIHJ5PSI2MiIgZmlsbD0iIzZmNDAyOCIvPjxwYXRoIGQ9Ik0xNDggMTEyYzAtNDAgMjItNjIgNTItNjJzNTIgMjIgNTIgNjJjLTIyLTEwLTM2LTI4LTQwLTQwLTE0IDIyLTM4IDM2LTY0IDQweiIgZmlsbD0iIzEyMGMwOCIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik0xODIgMTUycTE4IDE0IDM2IDAiIHN0cm9rZT0iIzVhMmEyMCIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii02MCAtOTAgNTIwIDM5MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxyZWN0IHg9Ii0yMDAiIHk9Ii0xMDAiIHdpZHRoPSI4MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjNGExZjJhIi8+PGNpcmNsZSBjeD0iMjAwIiBjeT0iNTAiIHI9IjMwIiBmaWxsPSIjMTIwYzA4Ii8+PHBhdGggZD0iTTgwIDMwMGM2LTY2IDUyLTk4IDEyMC05OHMxMTQgMzIgMTIwIDk4eiIgZmlsbD0iIzE5NzFjMiIvPjxyZWN0IHg9IjE4MCIgeT0iMTU4IiB3aWR0aD0iNDAiIGhlaWdodD0iNTYiIHJ4PSIxOCIgZmlsbD0iIzZmNDAyOCIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIxMjIiIHJ4PSI1MiIgcnk9IjYyIiBmaWxsPSIjNmY0MDI4Ii8+PHBhdGggZD0iTTE0OCAxMTJjMC00MCAyMi02MiA1Mi02MnM1MiAyMiA1MiA2MmMtMjItMTAtMzYtMjgtNDAtNDAtMTQgMjItMzggMzYtNjQgNDB6IiBmaWxsPSIjMTIwYzA4Ii8+PGNpcmNsZSBjeD0iMTgwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMjIwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTE4MiAxNTJxMTggMTQgMzYgMCIgc3Ryb2tlPSIjNWEyYTIwIiBzdHJva2Utd2lkdGg9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==",
      ],
    },
    Nélia: {
      t: "Nélia, 24 anos",
      s: "Xai-Xai · Estudante de contabilidade",
      w: "Um jovem com planos para o futuro",
      a: "Estudo à noite e trabalho de dia numa loja",
      l: "Estudar, fazer desporto e conhecer lugares novos",
      f: [
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMyMDMwNWYiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjZjQ4NDVmIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjOWE2MzQwIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM5YTYzNDAiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiM1YTNkMTIiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjZTllY2VmIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjOWE2MzQwIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM5YTYzNDAiLz48cGF0aCBkPSJNMTQ4IDExMmMwLTQwIDIyLTYyIDUyLTYyczUyIDIyIDUyIDYyYy0yMi0xMC0zNi0yOC00MC00MC0xNCAyMi0zOCAzNi02NCA0MHoiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjkwIDMwIDIyMCAxNjUiIHByZXNlcnZlQXNwZWN0UmF0aW89InhNaWRZTWlkIHNsaWNlIj48cmVjdCB4PSItMjAwIiB3aWR0aD0iODAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzI0MzQ0NyIvPjxwYXRoIGQ9Ik04MCAzMDBjNi02NiA1Mi05OCAxMjAtOThzMTE0IDMyIDEyMCA5OHoiIGZpbGw9IiMyYjhhM2UiLz48cmVjdCB4PSIxODAiIHk9IjE1OCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjU2IiByeD0iMTgiIGZpbGw9IiM5YTYzNDAiLz48ZWxsaXBzZSBjeD0iMjAwIiBjeT0iMTIyIiByeD0iNTIiIHJ5PSI2MiIgZmlsbD0iIzlhNjM0MCIvPjxwYXRoIGQ9Ik0xNDggMTEyYzAtNDAgMjItNjIgNTItNjJzNTIgMjIgNTIgNjJjLTIyLTEwLTM2LTI4LTQwLTQwLTE0IDIyLTM4IDM2LTY0IDQweiIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik0xODIgMTUycTE4IDE0IDM2IDAiIHN0cm9rZT0iIzVhMmEyMCIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii02MCAtOTAgNTIwIDM5MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxyZWN0IHg9Ii0yMDAiIHk9Ii0xMDAiIHdpZHRoPSI4MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjNGExZjJhIi8+PHBhdGggZD0iTTgwIDMwMGM2LTY2IDUyLTk4IDEyMC05OHMxMTQgMzIgMTIwIDk4eiIgZmlsbD0iIzE5NzFjMiIvPjxyZWN0IHg9IjE4MCIgeT0iMTU4IiB3aWR0aD0iNDAiIGhlaWdodD0iNTYiIHJ4PSIxOCIgZmlsbD0iIzlhNjM0MCIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIxMjIiIHJ4PSI1MiIgcnk9IjYyIiBmaWxsPSIjOWE2MzQwIi8+PHBhdGggZD0iTTE0OCAxMTJjMC00MCAyMi02MiA1Mi02MnM1MiAyMiA1MiA2MmMtMjItMTAtMzYtMjgtNDAtNDAtMTQgMjItMzggMzYtNjQgNDB6IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMTgwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMjIwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTE4MiAxNTJxMTggMTQgMzYgMCIgc3Ryb2tlPSIjNWEyYTIwIiBzdHJva2Utd2lkdGg9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==",
      ],
    },
    Graça: {
      t: "Graça, 38 anos",
      s: "Inhambane · Comerciante, mãe de duas meninas",
      w: "Um homem maduro, sem vícios",
      a: "Sou independente, tenho a minha banca e as minhas filhas em primeiro lugar",
      l: "Cozinhar pratos da terra, costurar e conversar",
      f: [
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiMxZjNkMmIiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjOWQ0ZWRkIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjODA1MDJmIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM4MDUwMmYiLz48cGF0aCBkPSJNMTQyIDEwOGMwLTQ0IDI0LTcwIDU4LTcwczU4IDI2IDU4IDcwYy0zMi0yMC04NC0yMC0xMTYgMHoiIGZpbGw9IiM5ZDRlZGQiLz48Y2lyY2xlIGN4PSIyNTIiIGN5PSI1NiIgcj0iMTgiIGZpbGw9IiM5ZDRlZGQiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJ4TWlkWU1pZCBzbGljZSI+PHJlY3QgeD0iLTIwMCIgd2lkdGg9IjgwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiM1YTNkMTIiLz48cGF0aCBkPSJNODAgMzAwYzYtNjYgNTItOTggMTIwLTk4czExNCAzMiAxMjAgOTh6IiBmaWxsPSIjZTllY2VmIi8+PHJlY3QgeD0iMTgwIiB5PSIxNTgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI1NiIgcng9IjE4IiBmaWxsPSIjODA1MDJmIi8+PGVsbGlwc2UgY3g9IjIwMCIgY3k9IjEyMiIgcng9IjUyIiByeT0iNjIiIGZpbGw9IiM4MDUwMmYiLz48cGF0aCBkPSJNMTQyIDEwOGMwLTQ0IDI0LTcwIDU4LTcwczU4IDI2IDU4IDcwYy0zMi0yMC04NC0yMC0xMTYgMHoiIGZpbGw9IiNlOWVjZWYiLz48Y2lyY2xlIGN4PSIyNTIiIGN5PSI1NiIgcj0iMTgiIGZpbGw9IiNlOWVjZWYiLz48Y2lyY2xlIGN4PSIxODAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48Y2lyY2xlIGN4PSIyMjAiIGN5PSIxMjQiIHI9IjUiIGZpbGw9IiMxYjEyMGQiLz48cGF0aCBkPSJNMTgyIDE1MnExOCAxNCAzNiAwIiBzdHJva2U9IiM1YTJhMjAiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjkwIDMwIDIyMCAxNjUiIHByZXNlcnZlQXNwZWN0UmF0aW89InhNaWRZTWlkIHNsaWNlIj48cmVjdCB4PSItMjAwIiB3aWR0aD0iODAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzI0MzQ0NyIvPjxwYXRoIGQ9Ik04MCAzMDBjNi02NiA1Mi05OCAxMjAtOThzMTE0IDMyIDEyMCA5OHoiIGZpbGw9IiMyYjhhM2UiLz48cmVjdCB4PSIxODAiIHk9IjE1OCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjU2IiByeD0iMTgiIGZpbGw9IiM4MDUwMmYiLz48ZWxsaXBzZSBjeD0iMjAwIiBjeT0iMTIyIiByeD0iNTIiIHJ5PSI2MiIgZmlsbD0iIzgwNTAyZiIvPjxwYXRoIGQ9Ik0xNDIgMTA4YzAtNDQgMjQtNzAgNTgtNzBzNTggMjYgNTggNzBjLTMyLTIwLTg0LTIwLTExNiAweiIgZmlsbD0iIzJiOGEzZSIvPjxjaXJjbGUgY3g9IjI1MiIgY3k9IjU2IiByPSIxOCIgZmlsbD0iIzJiOGEzZSIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEyNCIgcj0iNSIgZmlsbD0iIzFiMTIwZCIvPjxwYXRoIGQ9Ik0xODIgMTUycTE4IDE0IDM2IDAiIHN0cm9rZT0iIzVhMmEyMCIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii02MCAtOTAgNTIwIDM5MCIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgc2xpY2UiPjxyZWN0IHg9Ii0yMDAiIHk9Ii0xMDAiIHdpZHRoPSI4MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjNGExZjJhIi8+PHBhdGggZD0iTTgwIDMwMGM2LTY2IDUyLTk4IDEyMC05OHMxMTQgMzIgMTIwIDk4eiIgZmlsbD0iIzE5NzFjMiIvPjxyZWN0IHg9IjE4MCIgeT0iMTU4IiB3aWR0aD0iNDAiIGhlaWdodD0iNTYiIHJ4PSIxOCIgZmlsbD0iIzgwNTAyZiIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIxMjIiIHJ4PSI1MiIgcnk9IjYyIiBmaWxsPSIjODA1MDJmIi8+PHBhdGggZD0iTTE0MiAxMDhjMC00NCAyNC03MCA1OC03MHM1OCAyNiA1OCA3MGMtMzItMjAtODQtMjAtMTE2IDB6IiBmaWxsPSIjMTk3MWMyIi8+PGNpcmNsZSBjeD0iMjUyIiBjeT0iNTYiIHI9IjE4IiBmaWxsPSIjMTk3MWMyIi8+PGNpcmNsZSBjeD0iMTgwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PGNpcmNsZSBjeD0iMjIwIiBjeT0iMTI0IiByPSI1IiBmaWxsPSIjMWIxMjBkIi8+PHBhdGggZD0iTTE4MiAxNTJxMTggMTQgMzYgMCIgc3Ryb2tlPSIjNWEyYTIwIiBzdHJva2Utd2lkdGg9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==",
      ],
    },
  };
  const FICHA = {
    Ana: {
      nome: "Ana Maria Macuácua",
      idade: "29 anos",
      civil: "Separada",
      sep: "3 anos",
      nivel: "12.ª classe",
      emp: "Empregada, vendedora no mercado",
      com: "Com o filho e a mãe",
      onde: "Matola",
      filhos: "1",
      gosta: "Cozinhar, ir à igreja e ouvir marrabenta",
      quer: "Um homem responsável, trabalhador e que goste de crianças",
    },
    Célia: {
      nome: "Célia João Mondlane",
      idade: "34 anos",
      civil: "Divorciada",
      sep: "5 anos",
      nivel: "Curso médio de enfermagem",
      emp: "Empregada, enfermeira",
      com: "Sozinha",
      onde: "Maputo",
      filhos: "Nenhum",
      gosta: "Dançar, caminhar na marginal e ver novelas",
      quer: "Alguém alegre e trabalhador, que respeite o meu horário",
    },
    Rosa: {
      nome: "Rosa Alberto Sitoe",
      idade: "26 anos",
      civil: "Solteira",
      sep: "Não se aplica",
      nivel: "10.ª classe e curso de cabeleireira",
      emp: "Empregada, tem um pequeno salão",
      com: "Com os pais e os irmãos",
      onde: "Boane",
      filhos: "Nenhum",
      gosta: "Penteados, música e passeios em família",
      quer: "Uma relação séria, com um homem que apoie o meu negócio",
    },
    Telma: {
      nome: "Telma Fernando Chissano",
      idade: "31 anos",
      civil: "Separada",
      sep: "2 anos",
      nivel: "Licenciatura em ensino",
      emp: "Empregada, professora",
      com: "Com uma prima",
      onde: "Beira",
      filhos: "Nenhum",
      gosta: "Ler, ir à praia e cuidar do quintal",
      quer: "Um companheiro calmo e honesto, que goste de conversar",
    },
    Nélia: {
      nome: "Nélia Jorge Cossa",
      idade: "24 anos",
      civil: "Solteira",
      sep: "Não se aplica",
      nivel: "A frequentar contabilidade",
      emp: "Empregada numa loja",
      com: "Com uma tia",
      onde: "Xai-Xai",
      filhos: "Nenhum",
      gosta: "Estudar, fazer desporto e conhecer lugares novos",
      quer: "Um jovem com planos para o futuro, que respeite os meus estudos",
    },
    Graça: {
      nome: "Graça Paulo Nhantumbo",
      idade: "38 anos",
      civil: "Viúva",
      sep: "Não se aplica",
      nivel: "7.ª classe",
      emp: "Desempregada, faz negócio por conta própria",
      com: "Com as duas filhas",
      onde: "Inhambane",
      filhos: "2",
      gosta: "Cozinhar pratos da terra, costurar e conversar",
      quer: "Um homem maduro, sem vícios, que aceite as minhas filhas",
    },
  };
  function showCand() {
    const d = (CANDS as any)[cand],
      s = document.getElementById("mq-candidata"),
      big = s!.querySelector(".mq-photo"),
      q = (c?: any, v?: any) => (s!.querySelector(c).textContent = v);
    for (const [k, v] of Object.entries((FICHA as any)[cand])) if (k != "quer") q("[data-f=" + k + "]", v);
    q(".mq-want", (FICHA as any)[cand].quer);
    (big as any)!.src = d.f[0];
    (big as any)!.alt = "Ilustração de " + cand;
    const g = s!.querySelector(".mq-photos");
    g!.replaceChildren(
      ...d.f.map((src?: any, n?: any) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Ver fotografia " + (n + 1));
        b.setAttribute("aria-pressed", (!n as any));
        const i = document.createElement("img");
        i.src = src;
        i.alt = "";
        b.append(i);
        b.onclick = () => {
          (big as any)!.src = src;
          [...g!.children].forEach((x) => x.setAttribute("aria-pressed", String(x == b)));
        };
        return b;
      }),
    );
  }
  const porta = document.createElement("article");
  porta.dataset.tvsgFbVideo =
    '{"title": "Porta da Esperança", "url": "https://www.facebook.com/tvsucessoofficial/videos/1500744518748508/"}';
  porta.innerHTML = '<img loading="lazy" decoding="async" src="/maquete-ficheiros/dec1e810b3a2.jpg">';
  const latest = (p?: any) => (p == "mec" && sub == "porta" ? porta : list(p)[0]);
  function liveLinks() {
    (document.querySelector(".mq-now") as any)!.style.display = onAir("mec") && document.querySelector("#mq-entretenimento.on") ? "" : "none";
  }
  setInterval(liveLinks, 30000);
  function players() {
    liveLinks();
    for (const [p, n] of [
      ["mec", "Moçambique em Concerto"],
      ["batidas", "Batidas"],
    ]) {
      const other = p == "mec" && sub != "magia",
        c = latest(p);
      (box(p) as any)!.style.backgroundImage = "";
      if (onAir(p)) {
        show(p, n, p == "mec" ? "Em directo no Facebook" : "Em directo");
      } else if (p == "mec" && sub == "terapia") {
        box(p)!.innerHTML = "<span><b>Terapia de Amor:</b> o último vídeo ainda não foi carregado</span>";
      } else {
        const i = c.querySelector("img");
        show(p, other ? "Porta da Esperança" : c.querySelector("h3").textContent, "Programa anterior:", i && i.getAttribute("src"));
        if (!other) c.style.display = "none";
      }
    }
  }
  const carregarReportagens = reportagens();
  function go(id?: any) {
    if (!document.getElementById("mq-" + id)) id = "entretenimento";
    const pop = document.getElementById("mq-" + id);
    if (pop!.tagName == "DIALOG") {
      if (!document.querySelector(".mq-screen.on")) go("entretenimento");
      (pop as any)!.showModal();
      pop!.focus();
      return true;
    }
    $(".mq-screen").forEach((s) => s.classList.toggle("on", s.id == "mq-" + id));
    history.replaceState(
      null,
      "",
      "#" + id + (id == "programa" ? "/" + sub : id == "candidata" ? "/" + encodeURIComponent(cand) : id == "producao" ? "/" + sec : ""),
    );
    if (id == "candidata") showCand();
    if (id == "ele") showMine();
    if (id == "producao") window.mqPanel.open();
    (document.querySelector(".mq-back") as any)!.style.display = id == "candidata" ? "" : "none";
    $(".mq-bar button").forEach((b) => b.classList.toggle("on", b.dataset.go == id));
    filtrar("", id == "batidas" ? "Batidas" : "");
    (banner as any)!.style.display = id == "entretenimento" ? "" : "none";
    const on = id == "programa";
    (document.querySelector(".mq-title") as any)!.style.display = id == "perfis" ? "" : "none";
    (document.querySelector(".mq-parts") as any)!.style.display = id == "entretenimento" ? "" : "none";
    (document.querySelector(".mq-subs") as any)!.style.display = on ? "" : "none";
    (document.querySelector(".mq-acts") as any)!.style.display = on ? "" : "none";
    (document.getElementById("mq-sub") as any)!.value = sub;
    $(".mq-acts [data-go]").forEach((b) => (b.style.display = b.dataset.for == sub ? "" : "none"));
    document.getElementById("mq-programa")!.dataset.sub = sub;
    // Reportagens: sem os filtros do Entretenimento; o menu marca a página aberta
    const rep = id == "reportagens";
    (document.querySelector(".mq-top") as HTMLElement).style.display = rep ? "none" : "";
    $(".elementor-item[data-go]").forEach((a) => {
      const aqui = a.dataset.go == (rep ? "reportagens" : "entretenimento");
      a.classList.toggle("elementor-item-active", aqui);
      a.parentElement!.classList.toggle("current-menu-item", aqui);
      aqui ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    carregarReportagens(rep);
    players();
  }
  // categorias e programas como no painel: filtram os cartões no próprio sítio, sem mudar de página
  let escolha = ["", ""],
    pedido = 0;
  const doConcerto = ["Moçambique em Concerto", "Magia do Amor", "Terapia de Amor", "Porta da Esperança"];
  const catDe = (nome: string) =>
    doConcerto.includes(nome) ? "Entretenimento" : (programasBase as any[]).find((p) => p.nome == nome)?.genero || "";
  // 12 vídeos por página, com «‹ 1 de 3 ›» no fim, como no painel
  let pagina = 1;
  function paginar() {
    const grelha = document.querySelector("#mq-entretenimento .tvsg-fb-grid");
    if (!grelha) return;
    const todos = [...grelha.querySelectorAll<HTMLElement>(".tvsg-fb-card")],
      ficam = todos.filter((c) => !c.dataset.fora),
      paginas = Math.max(1, Math.ceil(ficam.length / 12));
    pagina = Math.min(pagina, paginas);
    const daPagina = new Set(ficam.slice((pagina - 1) * 12, pagina * 12));
    todos.forEach((c) => (daPagina.has(c) ? c.style.removeProperty("display") : c.style.setProperty("display", "none", "important")));
    let pag = grelha.parentElement!.querySelector(".mq-pag");
    if (!pag) grelha.after((pag = Object.assign(document.createElement("div"), { className: "mq-pag" })));
    const seta = (texto: string, rotulo: string, passo: number) => {
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: texto });
      b.setAttribute("aria-label", rotulo);
      b.disabled = pagina + passo < 1 || pagina + passo > paginas;
      b.onclick = () => {
        pagina += passo;
        paginar();
        document.querySelector(".mq-top")!.scrollIntoView({ block: "nearest" });
      };
      return b;
    };
    const n = Object.assign(document.createElement("span"), { textContent: `${pagina} de ${paginas}` });
    pag.replaceChildren(...(paginas > 1 ? [seta("‹", "Página anterior", -1), n, seta("›", "Página seguinte", 1)] : []));
  }
  function filtrar(cat: string, prog: string) {
    escolha = [cat, prog];
    pagina = 1;
    const vez = ++pedido,
      grelha = document.querySelector("#mq-entretenimento .tvsg-fb-grid");
    if (!grelha) return;
    grelha.querySelectorAll(".mq-yt, .mq-nada").forEach((c) => c.remove());
    $("#mq-entretenimento .tvsg-fb-card").forEach((c) => {
      const sub = c.querySelector(".tvsg-fb-subtitle")?.textContent.trim(),
        nome = c.dataset.program == "batidas" ? "Batidas" : sub == "Moçambique em Concerto" ? "Magia do Amor" : sub,
        fica = !c.dataset.apagado && (!cat || (c.dataset.cat || catDe(nome)) == cat) && (!prog || nome == prog || (prog == "Moçambique em Concerto" && c.dataset.program != "batidas"));
      if (fica) delete c.dataset.fora;
      else c.dataset.fora = "1";
    });
    // cada repartição com o que é seu: notícias e debate são da aba Reportagens, aqui não entram
    const daAba = COM_VIDEO.filter((n) => !["Notícias", "Debate"].includes(catDe(n))),
      todos = [...daAba.slice(0, 1), ...doConcerto.slice(1), ...daAba.slice(1)],
      categorias = CATEGORIAS.filter((g) => todos.some((n) => catDe(n) == g)),
      // os subprogramas têm o seu próprio selector, ao lado do dos programas
      programas = daAba.filter((n) => !cat || catDe(n) == cat),
      subprogramas = doConcerto.slice(1).filter((n) => !cat || catDe(n) == cat),
      eSub = doConcerto.slice(1).includes(prog),
      pai = eSub ? doConcerto[0] : prog;
    // os botões de participar acompanham os programas que estão à vista
    $(".mq-parts [data-part]").forEach((b) => {
      const n = b.dataset.part,
        serve = prog == n; // só com um programa escolhido; o Concerto junta três
      b.style.display = serve ? "" : "none";
    });
    const encher = (menu: string, nenhum: string, lista: string[], actual: string) => {
      const botao = document.querySelector<HTMLElement>(".mq-btn-" + menu),
        caixa = document.getElementById("mq-" + menu);
      if (!botao || !caixa) return;
      const nomes = Object.assign(document.createElement("div"), { className: "mq-nomes" });
      caixa.replaceChildren(nomes);
      nomes.append(
        ...["", ...lista].map((v) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "mq-subpill" + (v == actual ? " is-active" : "");
          b.dataset.v = v;
          b.textContent = v || nenhum;
          return b;
        }),
      );
      botao.textContent = actual || nenhum;
      botao.classList.toggle("is-active", !!actual);
    };
    encher("cats", "Todas as categorias", categorias, cat);
    encher("progs", "Todos os programas", programas, pai);
    encher("subprogs", "Todos os subprogramas", subprogramas, eSub ? prog : "");
    // só há subprogramas no Concerto: noutro programa o selector sai
    const botaoSubs = document.querySelector<HTMLElement>(".mq-btn-subprogs");
    if (subprogramas.length && (!pai || pai == doConcerto[0])) botaoSubs?.style.removeProperty("display");
    else botaoSubs?.style.setProperty("display", "none", "important");
    $(".mq-top .mq-pill").forEach((b) => b.classList.toggle("is-active", !cat && !prog));
    // os vídeos são os mesmos do painel (canal e o que lá se mudou), mais os de cada programa
    const faltam = prog ? [prog] : cat ? daAba.filter((n) => catDe(n) == cat) : daAba;
    const aviso = (texto: string) => {
      grelha.querySelector(".mq-nada")?.remove();
      const p = document.createElement("p");
      p.className = "mq-nada";
      p.textContent = texto;
      grelha.append(p);
    };
    paginar();
    if (!document.querySelector("#mq-entretenimento.on")) return;
    if (!grelha.querySelector(".tvsg-fb-card:not([data-fora])")) aviso("A carregar os vídeos…");
    const ler = (q: string) => fetch("/api/videos-youtube?" + q, { cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject()));
    Promise.all([ler("site"), ler(faltam.map((n) => "programa=" + encodeURIComponent(n)).join("&")).catch(() => ({ videos: [] }))])
      .then(([painel, outros]) => {
        if (vez != pedido) return;
        grelha.querySelector(".mq-nada")?.remove();
        const edicoes: Record<string, any> = painel.edicoes || {},
          molde = grelha.querySelector(".tvsg-fb-card:not(.mq-yt)")!,
          chave = (t: string) =>
            " " + t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/magia de amor/g, "magia do amor").trim() + " ",
          nomes = [...doConcerto.slice(1), ...[...COM_VIDEO].sort((a, b) => b.length - a.length)],
          serve = (nome: string, c?: string) => (prog ? nome == prog || (prog == "Moçambique em Concerto" && doConcerto.includes(nome)) : daAba.concat(doConcerto).includes(nome) && (!cat || (c || catDe(nome)) == cat));
        // os cartões da própria página também obedecem ao painel
        const ja = new Set<string>(),
          vistos = new Set<string>();
        grelha.querySelectorAll<HTMLElement>(".tvsg-fb-card:not(.mq-yt)").forEach((c) => {
          const url = JSON.parse(c.dataset.tvsgFbVideo || "{}").url,
            e = edicoes[url],
            h = c.querySelector("h3")!;
          ja.add(chave(h.textContent || ""));
          if (!url) return;
          vistos.add(url);
          if (!e) return;
          if (e.titulo) h.textContent = e.titulo;
          if (e.img) c.querySelector("img")!.src = e.img;
          if (e.prog) c.querySelector(".tvsg-fb-subtitle")!.textContent = e.prog;
          if (e.cat) c.dataset.cat = e.cat;
          if (e.apagado) (c.dataset.apagado = "1"), (c.dataset.fora = "1");
          else if (e.prog) serve(e.prog, e.cat) ? delete c.dataset.fora : (c.dataset.fora = "1");
        });
        const doCanal = (v: any) => ({
          url: "https://www.youtube.com/watch?v=" + v.id,
          titulo: v.titulo,
          prog: v.programa || nomes.find((n) => chave(v.titulo).includes(chave(n))),
          img: "https://i.ytimg.com/vi/" + v.id + "/mqdefault.jpg",
          vistas: v.vistas,
        });
        const lista = [...painel.recentes.map(doCanal), ...(outros.videos || []).map(doCanal), ...painel.arquivo.map(doCanal)];
        const noFeed = new Set(lista.map((v) => v.url)),
          soPainel = Object.entries(edicoes)
            .filter(([u]) => !noFeed.has(u))
            .map(([u, e]) => ({ ...(e as any), url: u }))
            .sort((a, b) => (b.criado || "").localeCompare(a.criado || ""));
        for (const base of [...soPainel, ...lista]) {
          if (vistos.has(base.url)) continue;
          vistos.add(base.url);
          const e = edicoes[base.url],
            v = { ...base, ...e };
          if (v.apagado || !v.titulo || !v.prog || !serve(v.prog, v.cat) || ja.has(chave(v.titulo))) continue;
          ja.add(chave(v.titulo));
          const c = molde.cloneNode(true) as HTMLElement,
            yt = String(v.url).match(/(?:youtu\.be\/|v=|shorts\/|live\/)([\w-]{11})/)?.[1];
          c.classList.add("mq-yt");
          c.removeAttribute("data-tvsg-fb-video");
          c.removeAttribute("style");
          delete c.dataset.sub;
          delete c.dataset.fora;
          delete c.dataset.apagado;
          c.dataset.program = "canal";
          if (yt) c.dataset.yt = yt;
          else c.dataset.tvsgFbVideo = JSON.stringify({ url: v.url, title: v.titulo });
          c.dataset.vistas = v.vistas || "";
          c.setAttribute("aria-label", "Reproduzir: " + v.titulo);
          c.querySelector(".tvsg-fb-stats")?.remove();
          const img = c.querySelector("img")!;
          img.src = v.img || (yt ? "https://i.ytimg.com/vi/" + yt + "/mqdefault.jpg" : img.src);
          img.alt = v.titulo;
          c.querySelector("h3")!.textContent = v.titulo;
          c.querySelector(".tvsg-fb-subtitle")!.textContent = v.prog;
          grelha.append(c);
        }
        if (!grelha.querySelector(".tvsg-fb-card:not([data-fora])")) aviso("Ainda não há vídeos");
        paginar();
      })
      .catch(() => vez == pedido && aviso("Não foi possível carregar os vídeos"));
  }
  // no Entretenimento o vídeo abre no popup do painel, com outros da mesma categoria por baixo
  const nomeDe = (c: any) => {
    const t = c.querySelector(".tvsg-fb-subtitle")?.textContent.trim();
    return c.dataset.program == "batidas" ? "Batidas" : t == "Moçambique em Concerto" && c.dataset.program != "canal" ? "Magia do Amor" : t;
  };
  const enderecoDe = (c: any) =>
    c.dataset.yt ? "https://www.youtube.com/watch?v=" + c.dataset.yt : JSON.parse(c.dataset.tvsgFbVideo || "{}").url || "";
  const videoDe = (c: any) => {
    const url = enderecoDe(c),
      yt = /youtube\.com\/watch\?v=([\w-]{11})/.exec(url);
    return {
      id: yt?.[1] || url,
      title: c.querySelector("h3")?.textContent.trim() || JSON.parse(c.dataset.tvsgFbVideo || "{}").title || "Vídeo",
      url,
      embed_url: yt ? undefined : "https://www.facebook.com/plugins/video.php?autoplay=true&show_text=false&href=" + encodeURIComponent(url),
      thumbnail: c.querySelector("img")?.src || "",
    };
  };
  function tocar(c: any) {
    // o mesmo popup das Reportagens, com os vídeos que estão à vista
    const cartoes = [...document.querySelectorAll<HTMLElement>("#mq-entretenimento .tvsg-fb-card")].filter((o) => o.offsetParent && /^https:/.test(enderecoDe(o))),
      i = cartoes.indexOf(c);
    if (i >= 0) abrirLeitor(cartoes.map(videoDe), i);
  }
  document.addEventListener("click", (e) => {
    const c = (e.target as any).closest?.("#mq-entretenimento .tvsg-fb-card");
    if (c) tocar(c);
  });
  // cada menu abre por baixo do seu selector
  // ao passar para outro selector, o menu que estava aberto fecha depressa
  document.addEventListener("pointerdown", (e) => {
    const b = (e.target as any).closest?.(".mq-progsel");
    if (!b) return;
    $(".mq-progs:popover-open").forEach((m: any) => {
      if (m.id == b.getAttribute("popovertarget")) return;
      m.classList.add("rapido");
      setTimeout(() => m.classList.remove("rapido"), 300);
    });
  });
  $(".mq-progs").forEach((menu: any) => {
    menu.addEventListener("beforetoggle", (e: any) => {
      if (e.newState != "open") return;
      const r = document.querySelector('[popovertarget="' + menu.id + '"]')!.getBoundingClientRect();
      menu.style.top = r.bottom + 6 + "px";
      menu.style.left = r.left + "px";
      menu.style.width = r.width + "px";
    });
    addEventListener("scroll", () => menu.matches(":popover-open") && menu.hidePopover(), { passive: true });
  });
  document.addEventListener("click", (e) => {
    const pill = (e.target as any)!.closest(".mq-pill"),
      opcao = (e.target as any)!.closest(".mq-subpill");
    if (pill || opcao) {
      const caixa = opcao?.closest("[popover]"),
        menu = caixa?.id;
      caixa?.hidePopover();
      if (!document.querySelector("#mq-entretenimento.on")) {
        go("entretenimento");
        scrollTo(0, 0);
      }
      // outra categoria limpa o programa
      const v = opcao?.dataset.v;
      // «Todos os subprogramas» volta ao programa a que pertencem
      const semSub = doConcerto.slice(1).includes(escolha[1]) ? doConcerto[0] : escolha[1];
      return filtrar(...((pill ? ["", ""] : menu == "mq-cats" ? [v, ""] : [escolha[0], menu == "mq-subprogs" ? v || semSub : v]) as [string, string]));
    }
    if ((e.target as any)!.closest(".mq-play")) {
      const p = (e.target as any)!.closest("[data-player]").dataset.player;
      onAir(p) ? live() : load(latest(p), p);
      return;
    }
    const l = (e.target as any)!.closest("[data-live]");
    if (l) {
      e.preventDefault();
      const k = l.dataset.live,
        p = k == "batidas" ? "batidas" : "mec";
      if (p == "mec") sub = k;
      go(p == "mec" ? "programa" : "batidas");
      // shortcut: não há endereço do directo no protótipo; fora do horário toca o último programa
      if (onAir(p)) live();
      else if (k != "terapia") load(latest(p), p);
      return scrollTo(0, 0);
    }
    const card = (e.target as any)!.closest(".tvsg-fb-card[data-tvsg-fb-video]");
    if (card && !card.closest("#mq-entretenimento")) {
      const p = card.dataset.program == "batidas" ? "batidas" : "mec";
      if (p == "mec") sub = card.dataset.sub || card.closest(".tvsg-fb-grid").dataset.sub || "magia";
      go(p == "mec" ? "programa" : "batidas");
      load(card, p);
      return box(p)!.scrollIntoView({ block: "center" });
    }
    if ((e.target as any)!.closest(".mq-ok")) {
      keep({ ...mine, ok: true });
      window.mqPanel.presence(true, mine.id);
      return showMine();
    }
    if ((e.target as any)!.closest(".mq-quit")) {
      const id = mine?.id;
      keep(null);
      window.mqPanel.presence(false, id);
      return showMine(true);
    }
    const t = (e.target as any)!.closest("[data-go],.mq-eye,a");
    if (!t) return;
    if (t.matches("a:not(.mq-fb)")) {
      // as ligações para outras páginas do site («Página inicial», «Programação»…) seguem normalmente
      if (!t.dataset.go && /^\/(?!\/)/.test(t.getAttribute("href") || "")) return;
      e.preventDefault();
      if (!t.dataset.go) return;
    }
    if (t.matches(".mq-eye")) {
      const i = t.previousElementSibling;
      i.type = i.type == "password" ? "text" : "password";
      return;
    }
    if (t.dataset.go == "interesse") return interest();
    if (t.dataset.cand) cand = t.dataset.cand;
    if (!go(t.dataset.go)) scrollTo(0, 0);
  });
  // hora a que se começou a preencher (protecção contra robôs)
  for (const t of ["focusin", "input", "pointerdown"])
    document.addEventListener(t, (e) => {
      const f = (e.target as any)!.closest?.(".mq-send");
      if (f) f.dataset.ts ||= String(Date.now());
    });
  document.addEventListener("submit", async (e) => {
    const f = (e.target as any)!.closest(".mq-send");
    if (!f) return;
    e.preventDefault();
    const botao = f.querySelector("[type=submit]"),
      par = f.closest("#mq-inscricao") ? asking : null;
    if (botao.disabled) return;
    botao.disabled = true;
    f.querySelector(".mq-erro")?.remove();
    let id: string | undefined;
    try {
      id = await window.mqPanel.add(f, par);
    } catch (x: any) {
      const p = document.createElement("p");
      p.className = "mq-done mq-erro mq-full";
      p.setAttribute("role", "alert");
      p.textContent = x instanceof TypeError ? "Sem ligação. Tente de novo" : x.message;
      return f.append(p);
    } finally {
      botao.disabled = false;
    }
    delete f.dataset.ts;
    if (par) {
      keep({ cand: par, id });
      f.closest("dialog").close();
      go("ele");
      return scrollTo(0, 0);
    }
    const m = document.createElement("p");
    m.className = "mq-done";
    m.setAttribute("role", "status");
    m.textContent = f.dataset.done;
    f.hidden = true;
    f.after(m);
  });
  $(".mq-pop").forEach((d) => {
    d.querySelector(".mq-x").addEventListener("click", () => d.close());
    d.addEventListener("close", () => {
      const f = d.querySelector("form");
      if (d.id == "mq-inscricao") {
        asking = null;
        f.querySelector("[type=submit]").textContent = "Enviar inscrição";
      }
      f?.reset();
      if (f) f.hidden = false;
      d.querySelectorAll(".mq-done").forEach((x?: any) => x.remove());
      delete f?.dataset.ts;
    });
  });
  (document.querySelector(".mq-job-type") as any)!.form.addEventListener("change", (e?: any) => {
    if (!e.target.matches("select")) return;
    const s = e.target;
    if (![...s.options].some((o) => o.text == "Desempregado(a)")) return;
    const i = s.form.querySelector(".mq-job-type");
    i.disabled = s.value == "Desempregado(a)";
    if (i.disabled) i.value = "";
  });
  (document.querySelector(".mq-job-type") as any)!.form.addEventListener("reset", (e?: any) => (e.target.querySelector(".mq-job-type").disabled = false));
  {
    const s = document.getElementById("mq-producao"),
      q = s!.querySelector("[type=search]"),
      sel = s!.querySelector("select"),
      table = s!.querySelector("table"),
      menu = s!.querySelector("#mq-menu"),
      read = document.getElementById("mq-ler");
    const el = (t?: any, text?: any, cls?: any) => {
      const e = document.createElement(t);
      if (text != null) e.textContent = text;
      if (cls) e.className = cls;
      return e;
    };
    const two = (a?: any, b?: any) => ({ a, b });
    const CARTA = ["Por ler", "Lida", "Seleccionada", "Não seleccionada"];
    // shortcut: registos de exemplo e só neste navegador; na versão real vêm da base de dados da produção
    const seed = () => ({
      interesses: [
        ["Carlos, 33", "84 000 0001", "Ana, 29", "84 000 0101", "Confirmada"],
        ["Jorge, 41", "84 000 0002", "Ana, 29", "84 000 0101", "Confirmada"],
        ["Nelson, 30", "84 000 0003", "Ana, 29", "84 000 0101", "Por confirmar"],
        ["Mário, 37", "84 000 0004", "Célia, 34", "84 000 0102", "Confirmada"],
      ].map(([nome, tel, par, parTel, pres]) => ({ nome, tel, par, parTel, pres, res: "—" })),
      candidaturas: Object.entries(FICHA).map(([k, f], n) => ({
        nome: f.nome,
        tel: "84 000 010" + (n + 1),
        idade: f.idade,
        onde: f.onde,
        estado: "Aprovada",
        ficha: [
          ["Estado civil", f.civil],
          ["Separada há", f.sep],
          ["Nível académico", f.nivel],
          ["Emprego", f.emp],
          ["Com quem mora", f.com],
          ["Quantos filhos", f.filhos],
          ["O que gosta", f.gosta],
        ],
        texto: f.quer,
      })),
      pedidos: [
        {
          nome: "Helena, 36",
          tel: "84 000 0201",
          onde: "Matola",
          texto:
            "Eu e o meu marido já quase não conversamos. Qualquer assunto acaba em discussão e gostaríamos de ajuda para voltar a entender-nos",
          estado: "Por ler",
        },
      ],
      cartas: [
        {
          nome: "Armando, 52",
          tel: "84 000 0301",
          onde: "Boane",
          texto:
            "Escrevo para pedir ajuda para a minha casa. A cobertura caiu com as chuvas e desde então durmo com os meus três netos na casa de uma vizinha",
          estado: "Por ler",
        },
        {
          nome: "Joana, 44",
          tel: "84 000 0302",
          onde: "Xai-Xai",
          texto: "A minha filha precisa de uma cadeira de rodas para voltar à escola. Vendo verduras e o que ganho não chega",
          estado: "Lida",
        },
      ],
    });
    let db: any;
    try {
      db = JSON.parse((localStorage.getItem("mqPainel") as any));
    } catch (e) {}
    db = db || seed();
    const save = () => {
      try {
        // o que veio do servidor (contactos, cartas) não fica guardado no navegador
        localStorage.setItem("mqPainel", JSON.stringify(db, (_k, v) => (Array.isArray(v) ? v.filter((r?: any) => !r?.sid) : v)));
      } catch (e) {}
    };
    const frase = (t?: any) => {
      if (t != t.toLocaleUpperCase("pt")) return t;
      let x = t.toLocaleLowerCase("pt").replace(/(^[“"]?|[.!?][”"]?\s+)(\p{L})/gu, (m?: any, a?: any, l?: any) => a + l.toLocaleUpperCase("pt"));
      ["Magia do Amor", "Ménia", "Julieta", "Osvaldo", "Esménia"].forEach((n) => (x = x.replace(new RegExp(n, "gi"), n)));
      return x;
    };
    let alcanceDe = "Batidas";
    let youtube: { recentes: any[]; arquivo: any[] } = { recentes: [], arquivo: [] };
    let edicoes: Record<string, any> = {};
    let editarVideo: (r: any) => void, apagarVideo: (r: any, eliminar?: boolean) => void;
    let moverVideos: (lista: any[], marca: object | null) => Promise<void>;
    // «Arquivadas» e «Lixo», como na página de imagens: «apagado» tira do site, as outras marcas dizem onde está
    let estado = "",
      vista = "";
    const escolhidos = new Set<any>();
    let massa = false,
      falha = "";
    const idDe = (r: any) => (r.novo ? r.id : r.chave);
    const videos = () => {
      const seen = {};
      $(".tvsg-fb-card[data-tvsg-fb-video]").forEach((c) => {
        const v = JSON.parse(c.dataset.tvsgFbVideo),
          g = c.closest(".tvsg-fb-grid");
        if ((seen as any)[v.url]) return;
        (seen as any)[v.url] = {
          prog:
            c.dataset.program == "batidas"
              ? "Batidas"
              : ({ terapia: "Terapia de Amor", porta: "Porta da Esperança" } as any)[c.dataset.sub || (g && g.dataset.sub)] || "Magia do Amor",
          titulo: frase(c.querySelector("h3")?.textContent || v.title),
          url: v.url,
          img: c.querySelector("img")?.src,
        };
      });
      // YouTube: o programa sai do título; repetidos do Facebook (mesmo título) não entram
      const chave = (t: string) =>
          " " + t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/magia de amor/g, "magia do amor").trim() + " ",
        // as três rubricas do Moçambique em Concerto ganham ao nome do programa quando o título tem os dois
        nomes = ["Porta da Esperança", "Terapia de Amor", "Magia do Amor", ...[...programas, ...subs].map((p: any) => p.nome).sort((a, b) => b.length - a.length)],
        chaves = nomes.map(chave),
        ja = new Map(Object.values(seen).map((v: any) => [chave(v.titulo), v])),
        yt = (l: any[]) =>
          l
            .filter((v) => {
              // o mesmo vídeo no Facebook e no YouTube: fica um cartão, com as duas ligações
              const fb: any = ja.get(chave(v.titulo));
              if (fb) fb.yt = { url: "https://www.youtube.com/watch?v=" + v.id, vistas: v.vistas };
              return !fb;
            })
            .map((v) => ({
              prog: ((t) => nomes[chaves.findIndex((n) => t.includes(n))] || "YouTube")(chave(v.titulo)),
              titulo: frase(v.titulo),
              url: "https://www.youtube.com/watch?v=" + v.id,
              img: "https://i.ytimg.com/vi/" + v.id + "/mqdefault.jpg",
              vistas: v.vistas,
            }));
      const lista = [...(db.novos || []).map((v?: any) => ({ ...v, novo: !v.link, url: v.link || (blobs as any)[v.id] || "" })), ...yt(youtube.recentes), ...Object.values(seen), ...yt(youtube.arquivo)];
      // o que foi mudado no painel vale por cima; um vídeo mudado que já saiu do feed continua na lista
      const vistos = new Set(lista.map((v: any) => v.url));
      const fora = Object.entries(edicoes).filter(([u]) => !vistos.has(u)).map(([u, v]) => ({ ...v, url: u }));
      // os acrescentados por link ficam no topo, o mais recente primeiro
      return [...fora.filter((v: any) => v.criado).sort((a: any, b: any) => b.criado.localeCompare(a.criado)), ...lista, ...fora.filter((v: any) => !v.criado)]
        .map((v: any) => {
          if (v.novo) return v;
          const e = edicoes[v.url];
          // com outro link, as contagens do vídeo antigo deixam de valer
          return { ...v, chave: v.url, ...e, ...(e?.url && e.url != v.url ? { vistas: undefined, yt: undefined } : {}) };
        })
        .filter((v: any) =>
          estado == "lixo" ? v.apagado && !v.arquivado && !v.eliminado && v.titulo : estado == "arquivo" ? v.arquivado && !v.eliminado && v.titulo : !v.apagado,
        );
    };
    const blobs = {};
    const reading = (name?: any, head?: any) => ({
      head: [head, "Onde mora", "Estado"],
      cells: (r?: any) => [two(r.nome, r.tel), r.onde, r.estado],
      states: CARTA,
      empty: "Ainda não há " + name,
      acts: (r?: any) => [
        ["Ler", "ler"],
        ["Seleccionar", "Seleccionada"],
        ["Não seleccionar", "Não seleccionada"],
        ["Eliminar", "del"],
      ],
    });
    const SECS = {
      dashboard: { title: "Dashboard", desc: "O que há para gerir", head: [], rows: () => [], cells: () => [] },
      participantes: {
        title: "Participantes do próximo programa",
        desc: "Candidaturas aprovadas",
        head: ["Participante", "Idade", "Onde mora"],
        rows: () => db.candidaturas.filter((r?: any) => r.estado == "Aprovada"),
        cells: (r?: any) => [two(r.nome, r.tel), r.idade, r.onde],
        acts: (r?: any) => [
          ["Ver ficha", "ler"],
          ["Retirar", "Por aprovar"],
        ],
      },
      interesses: {
        title: "Candidatos",
        desc: "Quem o apresentador chama ao palco no próximo domingo",
        head: ["Participante", "Interessado em", "Presença", "Resultado"],
        cells: (r?: any) => [two(r.nome, r.tel), two(r.par, r.parTel), r.pres, r.res],
        states: ["Confirmada", "Por confirmar"],
        key: "pres",
        all: "Todas as presenças",
        acts: (r?: any) => [
          [r.pres == "Confirmada" ? "Marcar por confirmar" : "Confirmar presença", "pres"],
          ["Acertados", "Acertados"],
          ["Não acertados", "Não acertados"],
          ["Eliminar", "del"],
        ],
      },
      candidaturas: {
        title: "Candidaturas",
        desc: "Inscrições para Moçambique em Concerto",
        head: ["Candidato", "Idade", "Onde mora", "Estado"],
        cells: (r?: any) => [two(r.nome, r.tel), r.idade, r.onde, r.estado],
        states: ["Por aprovar", "Aprovada", "Rejeitada"],
        acts: (r?: any) => [
          ["Ver ficha", "ler"],
          ["Aprovar", "Aprovada"],
          ["Rejeitar", "Rejeitada"],
          ["Eliminar", "del"],
        ],
      },
      pedidos: {
        title: "Pedidos da Terapia de Amor",
        desc: "Casos enviados pelo formulário «Quero participar»",
        ...reading("pedidos", "Participante"),
      },
      cartas: {
        title: "Cartas da Porta da Esperança",
        desc: "Abra cada carta para a ler e escolher as do programa",
        ...reading("cartas", "Remetente"),
      },
      videos: {
        title: "Vídeos dos programas",
        desc: "Vídeos que aparecem no site",
        head: ["Programa", "Título"],
        cells: (r?: any) => [r.prog, r.titulo],
        rows: videos,
        key: "prog",
        states: ["Magia do Amor", "Terapia de Amor", "Porta da Esperança", "Reportagens", ...PROG_REPORTAGEM],
        all: "Todos os programas",
        acts: (r?: any) => [["Ver no Facebook", "abrir"]],
      },
      reportagens: {
        title: "Reportagem",
        desc: "Vídeos de notícias e de debate",
        head: ["Programa", "Título"],
        cells: (r?: any) => [r.prog, r.titulo],
        rows: () => videos().filter(eReportagem),
        key: "prog",
        states: PROG_REPORTAGEM,
        all: "Todos os programas",
        acts: (r?: any) => [["Ver no Facebook", "abrir"]],
      },
      entrevideos: {
        title: "Entretenimento",
        desc: "Vídeos dos programas de entretenimento",
        head: ["Programa", "Título"],
        cells: (r?: any) => [r.prog, r.titulo],
        rows: () => videos().filter((r?: any) => !eReportagem(r)),
        key: "prog",
        get states(): string[] {
          return (SECS as any).videos.states.filter((p: string) => !eReportagem({ prog: p }));
        },
        all: "Todos os programas",
        acts: (r?: any) => [["Ver no Facebook", "abrir"]],
      },
      casos: {
        title: "Casos do Dia",
        desc: "Vídeos do programa Casos do Dia",
        head: ["Programa", "Título"],
        cells: (r?: any) => [r.prog, r.titulo],
        rows: () => videos().filter((r?: any) => r.prog == "Casos do Dia"),
        acts: (r?: any) => [["Ver no Facebook", "abrir"]],
      },
      batidas: {
        title: "Batidas",
        desc: "Vídeos do programa Batidas",
        head: ["Programa", "Título"],
        cells: (r?: any) => [r.prog, r.titulo],
        rows: () => videos().filter((r?: any) => r.prog == "Batidas"),
        acts: (r?: any) => [["Ver no Facebook", "abrir"]],
      },
      revisao: {
        title: "Revisão",
        desc: "Matérias à espera de publicação",
        head: ["Título"],
        cells: () => [],
        rows: () => [],
        acts: () => [],
      },
      pauta: {
        title: "Pautas",
        desc: "Pauta do dia para cobertura de reportagem",
        head: ["Assunto"],
        cells: (r?: any) => [r.assunto],
        rows: () => [],
        acts: () => [],
      },
      denuncias: {
        title: "Denúncias",
        desc: "Pauta do dia para cobertura de reportagem",
        head: ["Denunciante", "Assunto", "Estado"],
        cells: (r?: any) => [two(r.nome, r.tel), r.assunto, r.estado],
        rows: () => db.denuncias || [],
        acts: () => [["Ver ficha", "ler"]],
      },
      redes: { title: "Redes sociais", desc: "Ligações e partilha das notícias", head: [], cells: () => [], rows: () => [] },
      perfil: { title: "Dados da conta", desc: "O seu email e nome", head: [], cells: () => [], rows: () => [] },
      senha: { title: "Mudar senha", desc: "Senha de entrada no painel", head: [], cells: () => [], rows: () => [] },
      utilizadores: { title: "Utilizadores", desc: "Contas com acesso à TV Sucesso", head: [], cells: () => [], rows: () => [] },
      galeria: { title: "Biblioteca", desc: "Fotos das notícias e do site", head: [], cells: () => [], rows: () => [] },
      arquivo: { title: "Arquivo", desc: "Arquivo de fotos e ficheiros do site", head: [], cells: () => [], rows: () => [] },
      noticias: { title: "Notícias", desc: "Notícias do site da TV Sucesso", head: [], cells: () => [], rows: () => [] },
      opiniao: { title: "Opinião", desc: "Artigos de opinião do site da TV Sucesso", head: [], cells: () => [], rows: () => [] },
      comentarios: { title: "Comentários", desc: "Comentários das notícias: só os aprovados aparecem no site", head: [], cells: () => [], rows: () => [] },
      estatisticas: { title: "Estatísticas", desc: "Visitantes do site da TV Sucesso", head: [], cells: () => [], rows: () => [] },
      newsletter: { title: "Newsletter", desc: "Subscritores, fila de notícias e envios", head: [], cells: () => [], rows: () => [] },
      subscricoes: { title: "Assinaturas", desc: "Pedidos, planos e notícias exclusivas", head: [], cells: () => [], rows: () => [] },
      programas: {
        title: "Programas e horários",
        desc: "Programas do canal",
        head: ["Programa", "Género", "Horário"],
        nocheck: true,
        all: "Todas as categorias",
        states: GENEROS,
        cells: (r?: any) => [r.nome, r.genero, r.horario],
        rows: () => programas,
        acts: (r?: any) => [
          ["Abrir", "ver-prog"],
          ["Editar", "editar-prog"],
          ...(r.pagina ? [["Abrir página", "pagina"]] : []),
          ["Eliminar", "apagar-prog"],
        ],
      },
    };
    let subs: any[] = [];
    const registar = (lista: any[]) => {
      PRODUZIDOS = lista.filter(daCasa);
      [...PRODUZIDOS, ...subs].forEach((p) => {
        const id = secDe(p.id),
          estados = (SECS as any).videos.states as string[];
        if (!NOMES.includes(p.nome)) NOMES.push(p.nome);
        if (!estados.includes(p.nome)) estados.push(p.nome);
        if (p.id == CONCERTO) return;
        if (!DE_PROGRAMA.includes(id)) DE_PROGRAMA.push(id);
        (SECS as any)[id] ||= {
          title: p.nome,
          desc: "Vídeos do programa " + p.nome,
          head: ["Programa", "Título"],
          cells: (r?: any) => [r.prog, r.titulo],
          rows: () => videos().filter((r?: any) => r.prog == p.nome),
          acts: () => [["Ver no Facebook", "abrir"]],
        };
      });
    };
    registar(programasBase);
    let row: any;
    // A categoria de um programa é o género escrito no cartão
    const categoria = (r: any) => GENEROS.find((g) => g.toLocaleLowerCase("pt") == String(r.genero).trim().toLocaleLowerCase("pt")) || "Outros";
    const rows = () => ((SECS as any)[sec].rows ? (SECS as any)[sec].rows() : db[sec]);
    const stateKey = () => (SECS as any)[sec].key || "estado";
    // leitor em popup; ao fechar, o iframe sai e o som pára
    function ver(r?: any) {
      let d = s!.querySelector(".d-leitor");
      if (!d) {
        d = el("dialog", null, "d-leitor");
        const h = el("div"),
          x = el("button", "×");
        x.type = "button";
        x.setAttribute("aria-label", "Fechar");
        x.onclick = () => (d as any)!.close();
        h.append(el("span", null, "d-redes"), x);
        d!.append(h, el("div"));
        (d as any)!.onclick = (e?: any) => {
          if (e.target == d) (d as any)!.close();
        };
        (d as any)!.onclose = () => (d!.lastChild as any)!.replaceChildren();
        s!.append((d as any));
      }
      // na barra: onde o vídeo está publicado e quantas visualizações tem em cada sítio
      const onde = [{ url: r.url, vistas: r.vistas }, ...(r.yt ? [r.yt] : [])]
        .filter((o) => /^https:/.test(o.url || ""))
        .map((o) => {
          const a = el("a") as HTMLAnchorElement;
          a.href = o.url;
          a.target = "_blank";
          a.rel = "noopener";
          a.append(el("b", /youtu/.test(o.url) ? "YouTube" : "Facebook"), el("small", o.vistas ? o.vistas + " visualizações" : "Sem contagem"));
          return a;
        });
      d!.querySelector(".d-redes")!.replaceChildren(...(onde.length ? onde : [el("small", "Só no painel")]));
      d!.setAttribute("aria-label", r.titulo);
      let f;
      if (r.novo) {
        f = el(r.url ? "video" : "p", r.url ? null : "O ficheiro só fica disponível até recarregar a página", "d-local");
        if (r.url) {
          f.src = r.url;
          f.controls = f.autoplay = true;
        }
        (d!.lastChild as any)!.replaceChildren(f);
        return (d as any)!.showModal();
      }
      f = el("iframe");
      const yt = /youtube\.com\/watch\?v=([\w-]{11})/.exec(r.url);
      f.src = yt
        ? "https://www.youtube.com/embed/" + yt[1] + "?autoplay=1"
        : "https://www.facebook.com/plugins/video.php?autoplay=true&show_text=false&href=" + encodeURIComponent(r.url);
      f.title = r.titulo;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      (d!.lastChild as any)!.replaceChildren(f);
      (d as any)!.showModal();
    }
    let quem: any = null,
      dia: any = null,
      escMes = false,
      escAno = 0;
    const boneco = (n?: any) => {
      const i = [...n].reduce((a, c) => a + c.charCodeAt(0), 0),
        pele = ["#8d5524", "#6b3f1f", "#a0673c", "#5a3418"][i % 4],
        roupa = ["#1c2e5c", "#3f568c", "#0f766e", "#9a3412"][i % 4];
      return (
        "data:image/svg+xml," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#e5e9f2"/><path d="M8 64c2-17 12-23 24-23s22 6 24 23z" fill="' +
            roupa +
            '"/><circle cx="32" cy="27" r="13" fill="' +
            pele +
            '"/><path d="M19 25c0-10 6-14 13-14s13 4 13 14c-4-5-8-6-13-6s-9 1-13 6z" fill="#151515"/></svg>',
        )
      );
    };
    function pares(t?: any) {
      const g = s!.querySelector(".mq-cards"),
        f = sel!.selectedIndex > 0 ? sel!.value : null,
        deles = (k?: any) => db.interesses.filter((r?: any) => r.par.split(",")[0] == k && (!f || r.pres == f));
      const img = (src?: any, cls?: any) => {
        const i = el("img", null, cls);
        i.src = src;
        i.alt = "";
        return i;
      };
      if (!quem) {
        const l = Object.keys(CANDS)
          .filter((k) => k.toLocaleLowerCase("pt").includes(t))
          .sort((a, b) => deles(b).length - deles(a).length);
        g!.replaceChildren(
          ...l.map((k) => {
            const n = deles(k).length,
              b = el("button", null, "d-par"),
              x = el("span");
            b.type = "button";
            x.append(
              el("b", (CANDS as any)[k].t),
              el("small", (CANDS as any)[k].s.split(" · ")[0]),
              el("em", n == 1 ? "1 interessado" : n + " interessados"),
            );
            b.append(img((CANDS as any)[k].f[0]), x);
            b.onclick = () => {
              quem = k;
              (q as any)!.value = "";
              draw();
            };
            return b;
          }),
        );
        if (!l.length) g!.append(el("p", "Sem resultados"));
        return;
      }
      const top = el("div", null, "d-quem"),
        v = el("button", "‹ Voltar", "d-volta"),
        x = el("span");
      v.type = "button";
      v.onclick = () => {
        quem = null;
        (q as any)!.value = "";
        draw();
      };
      x.append(el("b", "Interessados em " + (CANDS as any)[quem].t), el("small", deles(quem).length + " no total"));
      top.append(v, img((CANDS as any)[quem].f[0]), x);
      const l = deles(quem).filter((r?: any) => r.nome.toLocaleLowerCase("pt").includes(t));
      g!.replaceChildren(
        top,
        ...l.map((r?: any) => {
          const site =
            [...document.querySelectorAll(".tvsg-fb-card h3")]
              .find((e) => e.textContent.trim().startsWith(r.nome.split(",")[0] + ","))
              ?.parentElement!.querySelector(".tvsg-fb-subtitle")?.textContent || "Sem perfil publicado";
          const c = el("article", null, "d-homem"),
            y = el("div"),
            d = el("button", "⋮", "mq-dots");
          d.type = "button";
          d.setAttribute("aria-label", "Acções de " + r.nome);
          d.rec = r;
          y.append(
            el("b", r.nome + " anos"),
            el("small", site),
            el("small", r.tel),
            el("em", r.pres + (r.res != "—" ? " · " + r.res : "")),
          );
          c.append(img(boneco(r.nome)), y, d);
          return c;
        }),
      );
      if (!l.length) g!.append(el("p", "Ainda não há interessados"));
    }
    function vids(t?: any) {
      const g = s!.querySelector<HTMLElement>(".mq-cards")!;
      estado = vista;
      const todos = (SECS as any)[sec].rows();
      estado = "";
      const anos = ([...new Set(todos.map(anoDe).filter(Boolean))] as string[]).sort().reverse();
      const ano = vano.value;
      vano.replaceChildren(new Option("Todas as datas", ""), ...anos.map((a) => new Option(a, a)));
      vano.value = anos.includes(ano) ? ano : "";
      escolhaDoPainel(vano, true);
      const l = todos.filter(
          (r: any) =>
            (!vano.value || anoDe(r) == vano.value) &&
            (r.prog + " " + r.titulo).toLocaleLowerCase("pt").includes(t) &&
            (!vcat.selectedIndex || naCategoria(catVideo(r.prog, r.cat))) &&
            (sel!.selectedIndex < 1 || r.prog == sel!.value),
        );
      // «Por página» (0 = todos); outra secção, procura, filtro ou quantidade volta à primeira
      const porPag = Number(localStorage.getItem("mqVideosPorPagina") ?? 20) || Math.max(1, l.length);
      const chave = [sec, vista, t, vano.value, vcat.value, sel!.value, localStorage.getItem("mqVideosPorPagina")].join("|");
      if (chave != procurado) (procurado = chave), (pagina = 1), escolhidos.clear(), (falha = "");
      const paginas = Math.max(1, Math.ceil(l.length / porPag));
      pagina = Math.min(pagina, paginas);
      g!.replaceChildren(
        ...l.slice((pagina - 1) * porPag, pagina * porPag).map((r: any) => {
          const c = el("article", null, "d-vid"),
            a = el("a"),
            i = el("img"),
            f = el("div"),
            x = el("div");
          i.loading = "lazy";
          a.href = r.url;
          a.target = "_blank";
          a.rel = "noopener";
          a.setAttribute("aria-label", "Ver o vídeo: " + r.titulo);
          const escolher = () => {
            escolhidos.has(idDe(r)) ? escolhidos.delete(idDe(r)) : escolhidos.add(idDe(r));
            draw();
          };
          a.onclick = (e?: any) => {
            e.preventDefault();
            massa ? escolher() : ver(r);
          };
          c.classList.toggle("sel", massa && escolhidos.has(idDe(r)));
          if (massa) c.onclick = (e: Event) => !(e.target as HTMLElement).closest("a,button") && escolher();
          if (r.img) i.src = r.img;
          i.alt = "";
          i.loading = "lazy";
          a.append(i);
          x.append(el("b", r.titulo), el("small", r.novo ? r.prog + " · Simulação: " + r.redes : r.prog));
          x.title = r.titulo;
          f.append(x);
          const mais = el("button", "⋮", "mq-dots d-mais") as HTMLButtonElement;
          mais.type = "button";
          mais.setAttribute("aria-label", "Acções de " + r.titulo);
          let aberto = false;
          const meu = () => menu!.matches(":popover-open") && (menu as any).dono === mais;
          mais.onpointerdown = () => (aberto = meu());
          mais.onclick = (e: Event) => {
            e.stopPropagation();
            if (aberto || meu()) {
              aberto = false;
              return (menu as any).hidePopover();
            }
            (menu as any).dono = mais;
            row = r;
            menu!.replaceChildren(
              ...(vista == "lixo"
                ? [["Restaurar", "restaurar-video"], ["Eliminar para sempre", "eliminar-video"]]
                : vista == "arquivo"
                  ? [["Restaurar", "restaurar-video"], ["Eliminar", "apagar-video"]]
                  : [["Editar", "editar-video"], ["Arquivar", "arquivar-video"], ["Eliminar", "apagar-video"]]
              ).map(([nome, acto]) => {
                const m = el("button", nome);
                m.type = "button";
                m.dataset.act = acto;
                return m;
              }),
            );
            (menu as any)!.showPopover();
            const r2 = mais.getBoundingClientRect(),
              m = menu as HTMLElement;
            m.style.left = Math.max(8, r2.right - m.offsetWidth) + "px";
            m.style.top = r2.bottom + 6 + "px";
          };
          c.append(a, mais, f, el("span", r.prog, "d-prog-col"));
          return c;
        }),
      );
      const emLista = localStorage.getItem("mqVistaVideos") == "lista";
      g.classList.toggle("lista", emLista);
      g.classList.toggle("massa", massa);
      bLista.setAttribute("aria-pressed", String(emLista));
      bGrelha.setAttribute("aria-pressed", String(!emLista));
      bArquivo.setAttribute("aria-pressed", String(vista == "arquivo"));
      bLixo.setAttribute("aria-pressed", String(vista == "lixo"));
      if (emLista && l.length) {
        const cab = el("div", null, "d-cab-lista");
        cab.append(el("span", "Vídeo"), el("span"), el("span", "Programa"), el("span", "Acções"));
        g.prepend(cab);
      }
      if (!l.length) g!.append(el("p", s!.dataset.aLerVideos ? "" : vista == "lixo" ? "O lixo está vazio" : vista ? "Não há vídeos arquivados" : "Sem resultados")); // a ler: só o spinner
      // a barra: selecção em massa
      const marcados = todos.filter((r: any) => escolhidos.has(idDe(r)));
      // o checkbox marca os vídeos à vista; desmarcar sai da selecção
      const aVista = l.slice((pagina - 1) * porPag, pagina * porPag);
      todosBox.checked = massa && !!aVista.length && aVista.every((r: any) => escolhidos.has(idDe(r)));
      todosBox.onchange = () => {
        massa = todosBox.checked;
        if (massa) aVista.forEach((r: any) => escolhidos.add(idDe(r)));
        else escolhidos.clear();
        draw();
      };
      const liga = (texto: string, cls: string, f: () => void) => {
        const b = botao("d-liga " + cls, texto, "", f);
        b.textContent = `${texto} (${marcados.length})`;
        b.disabled = !marcados.length;
        return b;
      };
      accoes.hidden = !massa && !falha;
      accoes.replaceChildren(
        ...(!massa
          ? []
          : [
              ...(vista
                ? [liga("Restaurar", "", () => moverVideos(marcados, null))]
                : [liga("Arquivar", "", () => moverVideos(marcados, { apagado: true, arquivado: true }))]),
              liga(vista == "lixo" ? "Eliminar para sempre" : "Mover para o lixo", "lixo", () => apagarVideo(marcados, vista == "lixo")),
            ]),
        ...(falha ? [el("span", falha, "d-falha")] : []),
      );
      // total e páginas por baixo dos vídeos, como nos Programas
      if (l.length) {
        const rodape = rodapePaginas(g, l.length, ["vídeo", "vídeos"], paginas),
          rotulo = el("div", "Por página:", "d-porpag"),
          quantos = el("select") as HTMLSelectElement;
        quantos.setAttribute("aria-label", "Por página");
        quantos.append(...[20, 40, 60, 100, 0].map((n) => new Option(n ? String(n) : "Todos", String(n))));
        quantos.value = localStorage.getItem("mqVideosPorPagina") ?? "20";
        quantos.onchange = () => {
          localStorage.setItem("mqVideosPorPagina", quantos.value);
          draw();
        };
        rotulo.append(quantos);
        rodape.prepend(rotulo);
        g.append(rodape);
        escolhaDoPainel(quantos, true);
      }
    }
    // Total e paginação, como na Galeria: «‹ 1 de 3 ›»
    function rodapePaginas(g: HTMLElement, total: number, nome: string[], paginas: number) {
      const rodape = el("div", null, "d-pag"),
        nav = el("div");
      const seta = (texto: string, rotulo: string, passo: number) => {
        const b = el("button", texto);
        b.type = "button";
        b.setAttribute("aria-label", rotulo);
        b.disabled = pagina + passo < 1 || pagina + passo > paginas;
        b.onclick = () => {
          pagina += passo;
          draw();
          // nos Vídeos a página fica onde está, para continuar a ver daí
          if (!SEC_VIDEOS.includes(sec)) g.scrollIntoView({ block: "nearest" });
        };
        return b;
      };
      nav.append(seta("‹", "Página anterior", -1), el("span", `${pagina} de ${paginas}`), seta("›", "Página seguinte", 1));
      rodape.append(el("span", `${total} ${nome[total == 1 ? 0 : 1]}`), nav);
      return rodape;
    }
    /* Programas: a lista vem do servidor; abrir, editar e eliminar em popups do modelo escuro */
    let programas: any[] = [];
    s!.dataset.aLer = "programas";
    fetch("/api/programas", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j) {
          programas = j.programas.filter((p: any) => !p.pai);
          subs = j.programas.filter((p: any) => p.pai);
          registar(programas);
          const pedido = location.hash.split("/")[1];
          if (pedido && pedido != sec && DE_PROGRAMA.includes(pedido)) open(pedido);
          else concerto();
          if (s!.querySelector(".d-ar")) emissao();
          if (sec == "programas") draw();
        }
      })
      .catch(() => {})
      .finally(() => delete s!.dataset.aLer);
    fetch("/api/videos-edicoes", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j) return;
        edicoes = j.edicoes;
        if ([...SEC_VIDEOS, ...DE_PROGRAMA].includes(sec)) draw();
      })
      .catch(() => {});
    s!.dataset.aLerVideos = "1";
    fetch("/api/videos-youtube", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j) youtube = j;
      })
      .catch(() => {})
      .finally(() => {
        delete s!.dataset.aLerVideos;
        if ([...SEC_VIDEOS, ...DE_PROGRAMA].includes(sec)) draw();
      });
    const janela = (titulo?: any, corpo?: any) => {
      const d = el("dialog", null, "d-novo d-prog"),
        h = el("div"),
        x = el("button", "×", "d-x");
      x.type = "button";
      x.setAttribute("aria-label", "Fechar");
      x.onclick = () => d.close();
      // o logótipo do modelo dos popups do site
      const logo = el("img") as HTMLImageElement;
      logo.src = "/maquete-ficheiros/cbfe1cfb287e.jpg";
      logo.alt = "Tv Sucesso";
      const faixa = el("div", null, "d-faixa"); // cabeçalho escuro: logótipo, etiqueta e fechar
      faixa.append(logo, el("span", "Programação"), x);
      h.append(faixa, el("b", titulo));
      d.append(h, corpo);
      d.onclose = () => d.remove();
      s!.append(d);
      d.showModal();
      return d;
    };
    const accao = (texto?: any, cls?: any, f?: any) => {
      const b = el("button", texto, cls);
      b.type = f ? "button" : "submit";
      if (f) b.onclick = f;
      return b;
    };
    const guardarProg = async (lista?: any) => {
      const r = await fetch("/api/programas", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programas: [...lista, ...subs] }),
      }).catch(() => null);
      if (!r?.ok) {
        janela("Não foi possível guardar", el("form", (await r?.json().catch(() => null))?.error || "Verifique a ligação"));
        return false;
      }
      programas = lista;
      registar(programas);
      draw();
      return true;
    };
    // Ver na lista: o mesmo popup da grelha
    function verProg(r?: any) {
      detalhe(r, proximaEmissao(r.horario, new Date()));
    }
    function editarProg(p?: any, destino?: { categoria: string; programa: string }) {
      const r = p || { id: "p" + Date.now() },
        f = el("form"),
        campos = {};
      [
        ["nome", "Nome", "input"],
        ["genero", "Género", "input"],
        ["horario", "Horário", "input"],
        ["imagem", "Endereço da imagem", "input"],
        ["texto", "Descrição", "textarea"],
      ].forEach(([k, t, tag]) => {
        if ((destino || p?.pai) && k == "genero") return; // a categoria escolhe-se num selector
        const l = el("label"),
          i = el(tag);
        i.value = r[k] || "";
        if (k == "nome") i.required = true;
        if (tag == "textarea") i.rows = 6;
        (campos as any)[k] = i;
        if (k == "imagem") {
          // Link à mão ou imagem escolhida: o botão vai dentro do campo
          const caixa = el("div", null, "d-img"),
            b = el("button", "Subir imagem");
          b.type = "button";
          b.onclick = () => escolherImagem((url) => (i.value = url));
          caixa.append(i, b);
          l.append(el("span", t), caixa);
        } else l.append(el("span", t), i);
        f.append(l);
      });
      const escolha = (rotulo: string, opcoes: string[][]) => {
        const l = el("label"),
          c = el("select") as HTMLSelectElement;
        opcoes.forEach(([texto, valor]) => c.add(new Option(texto, valor)));
        l.append(el("span", rotulo), c);
        return [l as HTMLElement, c] as const;
      };
      let tipo: HTMLSelectElement | undefined, categoriaNova: HTMLSelectElement | undefined, paiNovo: HTMLSelectElement | undefined;
      if (destino) {
        const [lt, ct] = escolha("Adicionar", [["Programa", "programa"], ["Subprograma", "subprograma"]]),
          [lc, cc] = escolha("Categoria", CATEGORIAS.map((c) => [c, c])),
          [lp, cp] = escolha("Programa", []);
        const acertar = () => {
          cp.replaceChildren(...PRODUZIDOS.filter((x) => x.genero == cc.value).map((x) => new Option(x.nome, x.id)));
          if (cc.value == destino.categoria) cp.value = destino.programa;
          lp.hidden = ct.value != "subprograma";
          cp.required = !lp.hidden;
        };
        cc.value = destino.categoria;
        ct.onchange = cc.onchange = () => {
          acertar();
          f.querySelectorAll("select").forEach((x: any) => escolhaDoPainel(x, true));
        };
        acertar();
        const par = el("div", null, "d-lado"); // os dois primeiros lado a lado
        par.append(lt, lc);
        f.prepend(par, lp);
        [tipo, categoriaNova, paiNovo] = [ct, cc, cp];
      }
      const linha = el("div", null, "d-lado d-nome"), // nome (75%) e horário (25%) lado a lado
        { nome, horario } = campos as any;
      nome.parentElement.before(linha);
      linha.append(nome.parentElement, horario.parentElement);
      f.append(accao("Guardar", "d-ok"));
      const d = janela(destino ? "Adicionar programa ou subprograma" : p?.pai ? "Editar subprograma" : p ? "Editar programa" : "Adicionar programa", f);
      // os formulários dos programas não têm título por cima dos campos; o nome fica só para leitores de ecrã
      d.setAttribute("aria-label", d.querySelector(":scope>div>b")!.textContent!);
      d.querySelector(":scope>div>b")!.remove();
      f.querySelectorAll("select").forEach((x: any) => escolhaDoPainel(x, true));
      f.onsubmit = async (e?: any) => {
        e.preventDefault();
        const novo = { ...r };
        for (const k in campos) novo[k] = (campos as any)[k].value.trim();
        if (p?.pai) {
          const nome = (campos as any).nome as HTMLInputElement;
          nome.setCustomValidity(novo.nome != p.nome && NOMES.includes(novo.nome) ? "Já existe um programa com este nome" : "");
          nome.oninput = () => nome.setCustomValidity("");
          if (!novo.nome || !programas.length || !nome.reportValidity()) return;
          const antes = subs;
          subs = subs.map((x) => (x.id == p.id ? novo : x));
          esquecer(p); // a secção volta a nascer com o nome novo
          if (!(await guardarProg(programas))) {
            subs = antes;
            registar(programas);
            return;
          }
          d.close();
          return open(p.id);
        }
        if (!destino) {
          if (novo.nome && (await guardarProg(p ? programas.map((x) => (x.id == r.id ? novo : x)) : [...programas, novo]))) d.close();
          return;
        }
        const nome = (campos as any).nome as HTMLInputElement;
        // as listas de vídeos juntam-se pelo nome: não pode haver dois iguais
        nome.setCustomValidity(NOMES.includes(novo.nome) ? "Já existe um programa com este nome" : "");
        nome.oninput = () => nome.setCustomValidity("");
        // sem a lista carregada, guardar apagava os programas que lá estão
        if (!novo.nome || !programas.length || !nome.reportValidity()) return;
        novo.genero = categoriaNova!.value;
        const sub = tipo!.value == "subprograma";
        if (sub) {
          novo.pai = paiNovo!.value;
          subs.push(novo);
        }
        if (!(await guardarProg(sub ? programas : [...programas, novo]))) {
          if (sub) subs.pop();
          return;
        }
        d.close();
        open(novo.id);
        history.replaceState(null, "", "#producao/" + novo.id);
      };
    }
    // Abre por cima do formulário o selector de imagens (computador ou galeria) e devolve o endereço
    function escolherImagem(usar: (url: string) => void) {
      const d = el("dialog", null, "d-escolher"),
        q = el("iframe");
      q.src = "/gestao/imagem";
      q.title = "Imagem do programa";
      const receber = (m: MessageEvent) => {
        if (m.origin != location.origin || m.source != q.contentWindow || typeof m.data?.tvImagem != "string") return;
        if (m.data.tvImagem) usar(m.data.tvImagem);
        d.close();
      };
      addEventListener("message", receber);
      d.onclose = () => {
        removeEventListener("message", receber);
        d.remove();
      };
      d.append(q);
      s!.append(d);
      d.showModal();
    }
    // o nome e a secção de um subprograma deixam de valer quando muda ou sai
    function esquecer(p: any) {
      for (const lista of [NOMES, (SECS as any).videos.states as string[]]) {
        const i = lista.indexOf(p.nome);
        if (i >= 0) lista.splice(i, 1);
      }
      delete (SECS as any)[p.id];
    }
    function apagarProg(r?: any) {
      const f = el("form"),
        tipo = r.pai ? "subprograma" : "programa";
      f.append(el("p", `Eliminar o ${tipo} «${r.nome}»?`), accao("Eliminar", "d-ok"));
      const d = janela("Eliminar " + tipo, f);
      f.onsubmit = async (e?: any) => {
        e.preventDefault();
        if (r.pai) {
          if (!programas.length) return;
          const antes = subs;
          subs = subs.filter((x) => x.id != r.id);
          if (!(await guardarProg(programas))) return void (subs = antes);
          d.close();
          const pai = PRODUZIDOS.find((x) => x.id == r.pai);
          open(r.pai == CONCERTO || !pai ? "cartas" : secDe(pai.id));
          history.replaceState(null, "", "#producao/" + sec);
          return esquecer(r);
        }
        if (await guardarProg(programas.filter((p) => p.id != r.id))) d.close();
      };
    }
    // Programas: ver em lista ou em grelha; a escolha fica guardada no navegador
    function vistas() {
      const barra = s!.querySelector<HTMLElement>(".tvsg-fb-filter-bar");
      if (!barra) return;
      let caixa = barra.querySelector<HTMLElement>(".d-vistas");
      if (!caixa) {
        caixa = document.createElement("div");
        caixa.className = "d-vistas";
        for (const [vista, nome, desenho] of [
          ["grelha", "Ver em grelha", "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"],
          ["lista", "Ver em lista", "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"],
        ]) {
          const b = document.createElement("button");
          b.type = "button";
          b.dataset.vista = vista;
          b.title = nome;
          b.setAttribute("aria-label", nome);
          b.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${desenho}"/></svg>`;
          b.onclick = () => {
            localStorage.setItem("mqVistaProgramas", vista);
            draw();
          };
          caixa.append(b);
        }
        barra.querySelector(".tvsg-fb-search-box")?.before(caixa);
      }
      caixa.hidden = sec != "programas";
      const actual = localStorage.getItem("mqVistaProgramas") == "lista" ? "lista" : "grelha";
      caixa.querySelectorAll<HTMLElement>("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vista == actual)));
    }
    // 12 programas por página; uma procura nova volta à primeira
    let pagina = 1,
      procurado = "";
    // Ao clicar no cartão: os detalhes do programa, como no site principal
    function detalhe(r: any, e: ReturnType<typeof proximaEmissao>) {
      const d = el("dialog", null, "d-sp");
      const capa = el("div", null, "d-sp-capa");
      if (r.imagem) {
        const i = el("img");
        i.src = r.imagem;
        i.alt = "";
        capa.append(i);
      }
      const x = el("button", "×", "d-sp-x");
      x.type = "button";
      x.setAttribute("aria-label", "Fechar");
      x.onclick = () => d.close();
      capa.append(x, el("h3", r.nome));
      const corpo = el("div", null, "d-sp-corpo"),
        etiquetas = el("div", null, "d-sp-chips");
      const data = e && e.data.toLocaleDateString("pt-PT", { weekday: "long", day: "2-digit", month: "2-digit" }).replace("-feira", "");
      // «L» e «HD» são fixos no popup do site principal
      for (const t of [...(e ? [data, e.horas, e.minutos + " min"] : [r.horario]), "L", "HD", r.genero]) if (t) etiquetas.append(el("span", t, t == "L" ? "d-sp-l" : ""));
      corpo.append(etiquetas);
      if (r.texto) corpo.append(el("p", r.texto));
      const a = el("a", "Assistir Agora ›", "d-sp-ver");
      a.href = "/assistir-ao-vivo";
      a.dataset.programa = r.nome;
      corpo.append(a);
      d.append(capa, corpo);
      // clicar fora do cartão fecha, como no site
      d.onclick = (k: MouseEvent) => {
        if (k.target == d) d.close();
      };
      d.onclose = () => d.remove();
      s!.append(d);
      d.showModal();
    }
    function grelha(g: HTMLElement, procura: string) {
      g.classList.add("grelha");
      const filtro = sel!.selectedIndex > 0 ? sel!.value : "";
      if (procura + filtro != procurado) {
        procurado = procura + filtro;
        pagina = 1;
      }
      const agora = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Maputo" }));
      const achados = programas
          .filter((r) => `${r.nome} ${r.genero} ${r.horario}`.toLocaleLowerCase("pt").includes(procura) && (!filtro || categoria(r) == filtro))
          .map((r) => ({ r, e: proximaEmissao(r.horario, agora) }))
          .sort((a, b) => (a.e?.ordem ?? Infinity) - (b.e?.ordem ?? Infinity)),
        paginas = Math.max(1, Math.ceil(achados.length / 12));
      pagina = Math.min(pagina, paginas);
      const cartoes = achados
        .slice((pagina - 1) * 12, pagina * 12)
        .map(({ r, e }) => {
          // Cartão como no site principal: imagem inteira, hora no canto, género e nome em baixo
          const cartao = el("div", null, "d-sc" + (e?.noAr ? " no-ar" : ""));
          cartao.tabIndex = 0;
          cartao.setAttribute("role", "button");
          cartao.title = r.nome;
          cartao.onclick = () => detalhe(r, e);
          cartao.onkeydown = (k: KeyboardEvent) => {
            if (k.target == cartao && (k.key == "Enter" || k.key == " ")) {
              k.preventDefault();
              detalhe(r, e);
            }
          };
          if (r.imagem) {
            const i = el("img");
            i.src = r.imagem;
            i.alt = "";
            i.loading = "lazy";
            cartao.append(i);
          } else cartao.append(el("i", r.nome.slice(0, 2).toUpperCase()));
          if (e?.noAr) cartao.append(el("em", "• No ar agora"));
          cartao.append(el("time", e ? (e.quando ? e.quando + " · " : "") + e.horas : r.horario));
          const base = el("div");
          base.append(el("small", r.genero), el("b", r.nome));
          const mais = el("button", "⋮", "mq-dots d-mais");
          mais.type = "button";
          mais.setAttribute("aria-label", "Acções de " + r.nome);
          // Segundo clique nos mesmos pontinhos fecha. Vê-se antes de o navegador fechar o menu por si
          let aberto = false;
          const meu = () => menu!.matches(":popover-open") && (menu as any).dono === mais;
          mais.onpointerdown = () => (aberto = meu());
          mais.onclick = (e: Event) => {
            e.stopPropagation();
            if (aberto || meu()) {
              aberto = false;
              return (menu as any).hidePopover();
            }
            (menu as any).dono = mais;
            row = r;
            menu!.replaceChildren(
              ...[
                ["Editar", "editar-prog"],
                ["Eliminar", "apagar-prog"],
              ].map(([nome, acto]) => {
                const m = el("button", nome);
                m.type = "button";
                m.dataset.act = acto;
                return m;
              }),
            );
            (menu as any)!.showPopover();
            // Por baixo dos pontinhos, alinhado à direita deles
            const r2 = mais.getBoundingClientRect(),
              m = menu as HTMLElement;
            m.style.left = Math.max(8, r2.right - m.offsetWidth) + "px";
            m.style.top = r2.bottom + 6 + "px";
          };
          cartao.append(base, mais);
          return cartao;
        });
      if (cartoes.length) g.replaceChildren(...cartoes, rodapePaginas(g, achados.length, ["programa", "programas"], paginas));
      else g.replaceChildren(Object.assign(document.createElement("p"), { textContent: "Sem resultados" }));
    }
    // Na programação o selector abre o popup escuro do painel (#mq-menu), não a lista do navegador
    function escolhaDoPainel(sel: HTMLSelectElement, usar: boolean) {
      let b = (sel.nextElementSibling?.matches(".d-cat") ? sel.nextElementSibling : null) as any;
      if (!b) {
        b = el("button", null, "d-cat");
        b.type = "button";
        b.setAttribute("aria-haspopup", "menu");
        sel.after(b);
        // a largura do selector não passa para os outros menus
        menu!.addEventListener("beforetoggle", (t: Event) => (t as any).newState == "open" && ((menu as any).style.width = ""));
        let aberto = false; // o segundo clique fecha
        // aberto noutro selector: fecha depressa e só depois abre neste, em vez de saltar
        const deOutro = () => menu!.matches(":popover-open") && (menu as any).dono !== b;
        let trocar = false;
        b.onpointerdown = () => {
          aberto = menu!.matches(":popover-open") && (menu as any).dono === b;
          if ((trocar = deOutro())) menu!.classList.add("rapido");
        };
        b.onclick = async (e: Event) => {
          e.stopPropagation();
          if (aberto) return (aberto = false);
          if (trocar || deOutro()) {
            trocar = false;
            menu!.classList.add("rapido");
            (menu as any).hidePopover();
            await Promise.all(menu!.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => null)));
            menu!.classList.remove("rapido");
          }
          (menu as any).dono = b;
          // dentro de um popup o menu tem de viver nele, senão não aceita cliques; ao fechar volta ao sítio
          const janelaAberta = b.closest("dialog");
          if (janelaAberta && menu!.parentNode !== janelaAberta) {
            const casa = menu!.parentNode!;
            janelaAberta.append(menu!);
            janelaAberta.addEventListener("close", () => casa.append(menu!), { once: true });
          }
          // nos Vídeos só os nomes rolam: a lista e a linha amarela ficam paradas, como nas outras
          const rola = el("div", null, SEC_VIDEOS.includes(sec) ? "d-nomes" : "");
          rola.append(
            ...[...sel.options].map((o, i) => {
              const m = el("button", o.text);
              m.type = "button";
              m.style.fontSize = getComputedStyle(b).fontSize; // a letra da lista é a do selector
              m.setAttribute("aria-current", String(i == sel.selectedIndex));
              m.onclick = () => {
                sel.selectedIndex = i;
                b.textContent = o.text;
                (menu as any)!.hidePopover();
                sel.dispatchEvent(new Event("change", { bubbles: true }));
              };
              return m;
            }),
          );
          if (rola.className) menu!.replaceChildren(rola);
          else menu!.replaceChildren(...rola.children);
          (menu as any)!.showPopover();
          const r = b.getBoundingClientRect();
          (menu as any)!.style.width = r.width + "px";
          (menu as any)!.style.left = Math.max(8, Math.min(r.left + (r.width - (menu as any)!.offsetWidth) / 2, innerWidth - (menu as any)!.offsetWidth - 8)) + "px";
          const alto = (menu as any)!.offsetHeight;
          // «Por página» fica no fundo: sem espaço por baixo, o menu abre para cima em vez de tapar o campo
          const acima = sel.closest(".d-porpag") && r.bottom + 6 + alto > innerHeight - 8;
          (menu as any)!.style.top = Math.max(8, acima ? r.top - 6 - alto : Math.min(r.bottom + 6, innerHeight - alto - 8)) + "px";
          // a largura é a do selector; se um texto à vista não couber, o menu acompanha-o (também ao rolar)
          const m = menu as unknown as HTMLElement,
            rolo = m.querySelector<HTMLElement>(".d-nomes");
          const seguir = () => {
            const lim = (rolo || m).getBoundingClientRect();
            const preciso = Math.max(
              0,
              ...[...m.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().top < lim.bottom - 4 && x.getBoundingClientRect().bottom > lim.top + 4).map((x) => x.scrollWidth),
            );
            if (preciso <= m.offsetWidth) return;
            m.style.width = preciso + "px";
            m.style.left = Math.max(8, Math.min(r.left + (r.width - preciso) / 2, innerWidth - preciso - 8)) + "px";
          };
          if (rolo) rolo.onscroll = seguir;
          seguir();
        };
      }
      b.hidden = !usar;
      if (!usar) return;
      sel.style.display = "none";
      b.textContent = sel.options[sel.selectedIndex]?.text ?? "Sem opções";
      // na barra dos vídeos o campo tem a largura da opção mais comprida (ver painel.css)
      b.dataset.opcoes = [...sel.options].map((o) => o.text).join("\n");
    }
    // Vídeos: separados pela categoria do programa de cada um; o selector de programas só mostra os dessa categoria
    const RUBRICAS = ["Porta da Esperança", "Terapia de Amor", "Magia do Amor"];
    const catVideo = (prog: string, cat?: string) => {
      if (cat) return cat;
      const p = programas.find((x: any) => (RUBRICAS.includes(prog) ? x.id == CONCERTO : x.nome == prog));
      return p ? categoria(p) : generoDe(prog) || "Outros";
    };
    // «Reportagem» junta Notícias e Debate
    const naCategoria = (c: string) => (vcat.value == "Reportagem" ? REPORTAGEM.includes(c) : c == vcat.value);
    // as categorias de cada vista
    const generosDe = (vista: string) => (vista == "reportagens" ? REPORTAGEM : vista == "entrevideos" ? GENEROS.filter((g) => !REPORTAGEM.includes(g)) : GENEROS);
    const vcat = el("select", null, "d-vcat") as HTMLSelectElement;
    vcat.setAttribute("aria-label", "Categoria");
    sel!.before(vcat);
    // o selector de ficheiros da página de imagens: «Vídeos» mostra estes; os outros voltam à galeria
    const vtipo = el("select", null, "d-vtipo") as HTMLSelectElement;
    vtipo.setAttribute("aria-label", "Ficheiros");
    vtipo.append(...[["videos", "Vídeos"], ["imagens", "Imagens"], ["documentos", "Documentos"], ["pdf", "PDF"], ["audio", "Áudio"]].map(([k, t]) => new Option(t, k)));
    vcat.before(vtipo);
    vtipo.onchange = () => {
      const tipo = vtipo.value;
      sessionStorage.setItem("mqTipo", tipo); // a galeria ainda pode estar a abrir
      open("galeria");
      history.replaceState(null, "", "#producao/galeria");
      (criar("galeria") as HTMLIFrameElement).contentWindow?.postMessage({ mqTipo: tipo }, location.origin);
    };
    addEventListener("message", (e) => {
      if (e.origin !== location.origin || e.data?.mq !== "videos") return;
      open("videos");
      history.replaceState(null, "", "#producao/videos");
    });
    const porCategoria = () => {
      const todos = (SECS as any)[sec].states as string[];
      sel!.replaceChildren(...["Todos os programas", ...todos.filter((p) => !vcat.selectedIndex || naCategoria(catVideo(p)))].map((t) => el("option", t)));
      escolhaDoPainel(sel!, true);
    };
    vcat.onchange = () => {
      porCategoria();
      draw();
    };
    // «Todos os vídeos», igual aos separadores da página de imagens; as categorias escolhem-se no selector
    const vtabs = el("div", null, "d-vtabs") as HTMLElement;
    vtabs.append(
      ...[["videos", "Todos os vídeos"]].map(([k, t]) => {
        const b = el("button", t) as HTMLButtonElement;
        b.type = "button";
        b.dataset.vista = k;
        b.onclick = () => {
          open(k);
          history.replaceState(null, "", "#producao/" + k);
        };
        return b;
      }),
    );
    s!.querySelector(".tvsg-fb-filter-bar")!.prepend(vtabs);
    const filtros = s!.querySelector(".tvsg-fb-filter-bar")!,
      casaSel = document.createComment("selector de programas"),
      busca = s!.querySelector<HTMLInputElement>(".tvsg-fb-search-box input")!,
      procurarAntes = busca.placeholder;
    sel!.before(casaSel);
    const botao = (cls: string, rotulo: string, html: string, f: () => void) => {
      const b = el("button", null, cls) as HTMLButtonElement;
      b.type = "button";
      b.innerHTML = html;
      b.setAttribute("aria-label", rotulo);
      b.title = rotulo;
      b.onclick = f;
      return b;
    };
    const traco = (d: string) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const mudarVista = (v: string) => {
      vista = vista == v ? "" : v;
      massa = false;
      draw();
    };
    const arq = el("div", null, "d-arq"),
      bArquivo = botao("d-ib", "Arquivados", traco('<path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4"/>'), () => mudarVista("arquivo")),
      bLixo = botao("d-ib lixo", "Lixo", traco('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>'), () => mudarVista("lixo"));
    arq.append(bArquivo, bLixo);
    const barra = el("div", null, "d-barra"),
      vano = el("select") as HTMLSelectElement,
      todosBox = el("input") as HTMLInputElement,
      accoes = el("div", null, "d-massa");
    vano.setAttribute("aria-label", "Data");
    vano.append(new Option("Todas as datas", ""));
    vano.onchange = () => draw();
    todosBox.type = "checkbox";
    todosBox.setAttribute("aria-label", "Selecção em massa");
    todosBox.title = "Selecção em massa";

    const emGrelha = (lista: boolean) => {
      localStorage.setItem("mqVistaVideos", lista ? "lista" : "");
      draw();
    };
    const bLista = botao("d-ib limpo", "Ver em lista", traco('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'), () => emGrelha(true)),
      bGrelha = botao("d-ib limpo", "Ver em grelha", traco('<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>'), () => emGrelha(false));
    barra.append(todosBox, bLista, bGrelha, vano, accoes, arq);
    arq.hidden = barra.hidden = true;
    filtros.append(barra);
    // o ano de cada vídeo: o dia em que foi acrescentado ou a data escrita no título
    const anoDe = (r: any) => (r.criado || "").slice(0, 4) || /\b\d{1,2}\s*[|/.-]\s*\d{1,2}\s*[|/.-]\s*(20\d\d)\b/.exec(r.titulo)?.[1] || "";
    const comBotao = (x: Element) => (x.nextElementSibling?.matches(".d-cat") ? [x, x.nextElementSibling] : [x]);
    function draw() {
      const emVideos = SEC_VIDEOS.includes(sec);
      arq.hidden = barra.hidden = !emVideos;
      busca.placeholder = emVideos ? "Procurar vídeos..." : procurarAntes;
      // os selectores dos vídeos descem para a barra; nas outras secções voltam ao sítio
      if (emVideos && sel!.parentNode != barra) accoes.before(...comBotao(vtipo), vano, ...comBotao(vano).slice(1), ...comBotao(vcat), ...comBotao(sel!));
      else if (!emVideos && sel!.parentNode == barra) {
        casaSel.after(...comBotao(sel!));
        casaSel.before(...comBotao(vcat), ...comBotao(vtipo));
      }
      vtabs.hidden = !SEC_VIDEOS.includes(sec);
      const tipo = SEC_VIDEOS.includes(sec) ? "videos" : sessionStorage.getItem("mqTipo") || "imagens";
      s!.querySelectorAll<HTMLElement>(".d-gsub>button[data-item]").forEach((b) => b.classList.toggle("on", (b.dataset.item == "biblioteca" ? "imagens" : b.dataset.item) == tipo));
      if (SEC_VIDEOS.includes(sec)) vtipo.value = "videos";
      escolhaDoPainel(vtipo, SEC_VIDEOS.includes(sec));
      // fora dos Vídeos não aparece (sem isto surgia como lista do navegador na Programação)
      vtipo.hidden = !emVideos;
      vtabs.querySelectorAll<HTMLElement>("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vista == sec)));
      const novo = s!.querySelector(".d-add");
      if (novo) novo.textContent = sec == "programas" ? "Adicionar programa" : "Adicionar vídeo";
      const c = (SECS as any)[sec],
        t = (q as any)!.value.trim().toLocaleLowerCase("pt"),
        head = el("tr"),
        body = el("tbody");
      const g = s!.querySelector(".mq-cards");
      g!.classList.toggle("vids", SEC_VIDEOS.includes(sec));
      g!.classList.toggle("pares", sec == "interesses");
      g!.classList.remove("grelha");
      vistas();
      const tabela = s!.querySelector<HTMLElement>(".mq-table");
      if (sec == "programas") {
        const emGrelha = localStorage.getItem("mqVistaProgramas") != "lista";
        if (tabela) tabela.style.display = emGrelha ? "none" : "";
        if (emGrelha) return grelha(g as HTMLElement, t);
        g!.replaceChildren();
      }
      if (SEC_VIDEOS.includes(sec) || sec == "interesses") {
        (s!.querySelector(".mq-table") as any)!.style.display = "none";
        if (!(g as any)!.dataset.dots) {
          (g as any)!.dataset.dots = 1;
          g!.addEventListener("click", (e) => {
            const d = (e.target as any)!.closest(".mq-dots");
            if (!d) return;
            row = d.rec;
            menu!.replaceChildren(
              ...(SECS as any)[sec].acts(row).map(([n, k]: any) => {
                const m = el("button", n);
                m.type = "button";
                m.dataset.act = k;
                return m;
              }),
            );
            (menu as any)!.showPopover();
            place(d);
          });
        }
        return SEC_VIDEOS.includes(sec) ? vids(t) : pares(t);
      }
      const box = el("input");
      box.type = "checkbox";
      box.className = "mq-all";
      box.setAttribute("aria-label", "Seleccionar todos");
      const th = el("th");
      th.append(box);
      head.append(...(c.nocheck ? [] : [th]), ...c.head.map((h?: any) => el("th", h)), el("th", "Acção"));
      // Programas: nome e género só com a largura do texto, o horário fica com o resto
      s!.querySelector(".mq-table")?.classList.toggle("d-justa", sec == "programas");
      rows().forEach((r?: any) => {
        const vals = c.cells(r),
          text = vals
            .map((v?: any) => (v && v.a != null ? v.a + " " + v.b : v))
            .join(" ")
            .toLocaleLowerCase("pt");
        if (!text.includes(t) || (sel!.selectedIndex > 0 && (sec == "programas" ? categoria(r) : r[stateKey()]) != sel!.value)) return;
        const tr = el("tr"),
          first = el("td"),
          i = el("input");
        i.type = "checkbox";
        i.setAttribute("aria-label", "Seleccionar " + (r.nome || r.titulo || r.prog));
        first.append(i);
        const last = el("td"),
          b = el("button", "⋮", "mq-dots");
        b.type = "button";
        b.setAttribute("aria-label", "Acções de " + (r.nome || r.titulo));
        b.rec = r;
        last.append(b);
        tr.append(
          ...(c.nocheck ? [] : [first]),
          ...vals.map((v?: any, n?: any) => {
            const td = el("td", v && v.a != null ? v.a : v);
            if (c.nocheck && !n) {
              const k = el("button", v, "d-link");
              k.type = "button";
              k.onclick = () => verProg(r);
              td.replaceChildren(k);
            }
            if (v && v.a != null) td.append(el("small", v.b));
            td.title = v && v.a != null ? "" : v;
            return td;
          }),
          last,
        );
        body.append(tr);
      });
      if (!body.children.length) {
        const tr = el("tr"),
          td = el("td", c.empty && !t && !sel!.selectedIndex ? c.empty : "Sem resultados");
        td.colSpan = c.head.length + (c.nocheck ? 1 : 2);
        tr.append(td);
        body.append(tr);
      }
      const h = el("thead");
      h.append(head);
      table!.replaceChildren(h, body);
    }
    // Dashboard: tudo contado a partir dos registos que o painel mostra
    let mes = 0,
      medida = "todos";
    function stats() {
      const ic = (k?: any) => (k == "candidaturas" ? icCand : s!.querySelector(".mq-side [data-sec=\'" + k + "\'] .d-ic"))!.cloneNode(true);
      const cartao = (titulo?: any, cls?: any, extra?: any) => {
        const c = el("div", null, "d-card " + cls),
          h = el("div", null, "d-cab");
        const desc = (
          {
            "Notificações de actividades": "O que está à espera de resposta",
            "Alcance da última publicação": "Números da publicação escolhida",
            "Participantes mais procuradas": "As três primeiras nos pedidos de interesse",
            "Estado das cartas e pedidos": "Por ler e já tratados",
          } as Record<string, string>
        )[titulo];
        const t = el("div");
        t.append(el("h3", titulo));
        if (desc) t.append(el("p", desc));
        h.append(desc ? t : t.firstChild!);
        if (extra) h.append(extra);
        c.append(h);
        return c;
      };
      const botao = (text?: any, sec?: any, cls?: any) => {
        const b = el("button", text, cls);
        b.type = "button";
        b.dataset.sec = sec;
        return b;
      };
      const tiles = [
        ["interesses", "Interessados", "Nos participantes"],
        ["candidaturas", "Candidaturas", "Para participar"],
        ["cartas", "Cartas", "Porta da Esperança"],
        ["pedidos", "Terapia de Amor", "Pedidos recebidos"],
      ].map(([k, label, desc]) => {
        const b = botao(null, k, "d-tile");
        const t = el("span");
        t.append(el("b", String(db[k].length)), el("small", label), el("p", desc));
        b.append(ic(k), t);
        return b;
      });
      // calendário
      const hoje = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Maputo" })),
        base = new Date(hoje.getFullYear(), hoje.getMonth() + mes, 1),
        dom = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + ((7 - hoje.getDay()) % 7));
      const seta = (n?: any, t?: any, label?: any) => {
        const b = el("button", t, "d-seta");
        b.type = "button";
        b.setAttribute("aria-label", label);
        b.onclick = () => {
          mes += n;
          open("dashboard");
        };
        return b;
      };
      const nav = el("div", null, "d-mes"),
        cal = cartao("Calendário e presenças", "d-cal", nav),
        nome = base.toLocaleDateString("pt-PT", { month: "long", year: "numeric" });
      cal.querySelector("h3")!.remove(); // o calendário não leva título: fica só o mês
      const tit = el("button", null, "d-nome");
      tit.append(
        el("span", nome[0].toUpperCase() + nome.slice(1)),
        el(
          "i",
          base
            .toLocaleDateString("pt-PT", { month: "short" })
            .replace(".", "")
            .replace(/^./, (x) => x.toUpperCase()) +
            " " +
            base.getFullYear(),
        ),
      );
      tit.type = "button";
      tit.title = "Escolher o mês e o ano";
      tit.setAttribute("aria-expanded", escMes);
      tit.onclick = () => {
        escMes = !escMes;
        escAno = base.getFullYear();
        open("dashboard");
      };
      nav.append(seta(-1, "‹", "Mês anterior"), tit, seta(1, "›", "Mês seguinte"));
      const dias = el("div", null, "d-dias");
      ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].forEach((d) => dias.append(el("em", d)));
      for (let i = 0; i < 42; i++) {
        const d = new Date(base.getFullYear(), base.getMonth(), 1 - base.getDay() + i),
          same = (x?: any) => d.toDateString() == x.toDateString();
        const chave = d.toLocaleDateString("sv"),
          c = el("button", String(d.getDate())),
          marc = (db.agenda || []).some((x?: any) => x.data == chave);
        c.type = "button";
        c.dataset.dia = chave;
        c.setAttribute("aria-label", d.toLocaleDateString("pt-PT") + (marc ? ", com agendamento" : ""));
        c.onclick = () => {
          dia = dia == chave ? null : chave;
          open("dashboard");
        };
        if (same(dom)) c.className = "d-prox";
        if (same(hoje)) c.className = "d-hoje";
        if (d.getMonth() != base.getMonth()) c.classList.add("d-fora");
        if (marc) c.classList.add("d-marc");
        if (dia == chave) c.classList.add("d-sel");
        // dias dos meses vizinhos: mostram-se apagados e não se escolhem
        if (d.getMonth() != base.getMonth()) {
          c.disabled = true;
          c.className = "d-fora";
          c.setAttribute("aria-hidden", "true");
        }
        dias.append(c);
      }
      cal.append(dias);
      if (escMes) {
        const q = el("div", null, "d-escolha"),
          an = el("div"),
          gr = el("div"),
          b = (t?: any, f?: any, l?: any) => {
            const x = el("button", t);
            x.type = "button";
            x.onclick = f;
            if (l) x.setAttribute("aria-label", l);
            return x;
          };
        an.append(
          b(
            "‹",
            () => {
              escAno--;
              open("dashboard");
            },
            "Ano anterior",
          ),
          (() => {
            const n = el("input");
            n.type = "text";
            n.inputMode = "numeric";
            n.maxLength = 4;
            n.value = escAno;
            n.setAttribute("aria-label", "Ano");
            n.onfocus = () => n.select();
            n.oninput = () => {
              if (/^(19|20)\d\d$/.test(n.value)) escAno = +n.value;
            };
            n.onkeydown = (e?: any) => {
              if (e.key != "Enter") return;
              n.value = escAno;
              mes = (escAno - hoje.getFullYear()) * 12 + base.getMonth() - hoje.getMonth();
              open("dashboard");
            };
            return n;
          })(),
          b(
            "›",
            () => {
              escAno++;
              open("dashboard");
            },
            "Ano seguinte",
          ),
        );
        ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"].forEach((m, i) => {
          const x = b(m, () => {
            mes = (escAno - hoje.getFullYear()) * 12 + i - hoje.getMonth();
            escMes = false;
            open("dashboard");
          });
          if (escAno == base.getFullYear() && i == base.getMonth()) x.className = "on";
          gr.append(x);
        });
        q.append(an, gr);
        cal.append(q);
      }
      // actividades por tratar
      const act = cartao("Notificações de actividades", "d-act", botao("Ver tudo", "cartas", "d-todas"));
      [
        ...db.cartas.filter((r?: any) => r.estado == "Por ler").map((r?: any) => ["cartas", r.nome, "Carta da Porta da Esperança por ler", r.texto]),
        ...db.pedidos.filter((r?: any) => r.estado == "Por ler").map((r?: any) => ["pedidos", r.nome, "Pedido da Terapia de Amor por ler", r.texto]),
        ...db.candidaturas
          .filter((r?: any) => r.estado == "Por aprovar")
          .map((r?: any) => ["candidaturas", r.nome, "Candidatura por aprovar", r.texto]),
        ...db.interesses
          .filter((r?: any) => r.pres != "Confirmada")
          .map((r?: any) => ["interesses", r.nome, "Presença por confirmar", "Interesse em " + r.par]),
      ]
        .concat(
          db.interesses
            .filter((r?: any) => r.pres == "Confirmada")
            .map((r?: any) => ["interesses", r.nome, "Presença confirmada", "Interesse em " + r.par]),
          db.candidaturas
            .filter((r?: any) => r.estado != "Por aprovar")
            .map((r?: any) => ["candidaturas", r.nome, "Candidatura recebida", r.texto || r.onde || ""]),
          db.cartas.filter((r?: any) => r.estado != "Por ler").map((r?: any) => ["cartas", r.nome, "Carta da Porta da Esperança lida", r.texto]),
        )
        .slice(0, 4)
        .forEach(([k, n, t, x]) => {
          const b = botao(null, k, "d-nota");
          b.append(el("b", n), el("small", t), el("span", x));
          act.append(b);
        });
      if (!act.querySelector(".d-nota")) act.append(el("p", "Não há nada por tratar"));
      if (dia) {
        const [y, m, d] = dia.split("-").map(Number),
          data = new Date(y, m - 1, d),
          fechar = el("button", "Notificações", "d-todas");
        fechar.type = "button";
        fechar.onclick = () => {
          dia = null;
          open("dashboard");
        };
        const h3 = act.querySelector("h3");
        h3.textContent = "Agenda de " + data.toLocaleDateString("pt-PT", { day: "numeric", month: "long" });
        act.querySelector(".d-todas").replaceWith(fechar);
        act.querySelectorAll(".d-nota,p").forEach((x?: any) => x.remove());
        const lista = (db.agenda || []).filter((x?: any) => x.data == dia).sort((a?: any, b?: any) => a.hora.localeCompare(b.hora));
        lista.forEach((x?: any) => {
          const i = el("div", null, "d-evento"),
            t = el("div"),
            r = el("button", "×");
          r.type = "button";
          r.setAttribute("aria-label", "Eliminar o agendamento");
          r.onclick = () => {
            if (!r.dataset.sure) {
              r.dataset.sure = 1;
              r.textContent = "Eliminar?";
              return;
            }
            db.agenda = db.agenda.filter((v?: any) => v != x);
            save();
            open("dashboard");
          };
          t.append(el("b", x.hora || "Todo o dia"), el("span", x.texto));
          i.append(t, r);
          act.append(i);
        });
        if (!lista.length) act.append(el("p", "Sem agendamentos neste dia"));
        const f = el("form", null, "d-marcar"),
          hora = el("input"),
          txt = el("input"),
          ok = el("button", "Agendar");
        hora.type = "time";
        hora.setAttribute("aria-label", "Hora");
        txt.required = true;
        txt.maxLength = 300;
        txt.placeholder = "Descrição do agendamento";
        txt.setAttribute("aria-label", "Descrição do agendamento");
        ok.type = "submit";
        f.append(hora, txt, ok);
        f.onsubmit = (e?: any) => {
          e.preventDefault();
          if (!txt.value.trim()) return;
          (db.agenda = db.agenda || []).push({ data: dia, hora: hora.value, texto: txt.value.trim() });
          save();
          open("dashboard");
        };
        act.append(f);
        if (data.getDay() == 0) {
          const v = botao("Ver interessados do programa", "interesses", "d-ver");
          act.append(v);
        }
      }
      // barras em prisma
      const barras = (titulo?: any, nota?: any, dados?: any, abs?: any) => {
        const c = cartao(titulo, "d-graf", el("small", nota)),
          total = (abs ? Math.max(...dados.map((d?: any) => d[1])) : dados.reduce((a?: any, d?: any) => a + d[1], 0)) || 1,
          cores = ["#1c2e5c", "#3f568c", "#7d8fb8", "#b4bfd6"],
          corpo = el("div", null, "d-corpo"),
          leg = el("ul");
        let svg = "";
        [100, 75, 50, 25, 0].forEach(
          (v, i) => (svg += `<text x="0" y="${14 + i * 30}">${v}</text><line x1="30" x2="300" y1="${10 + i * 30}" y2="${10 + i * 30}"/>`),
        );
        dados.forEach(([n, v]: any, i?: any) => {
          const p = (v / total) * 100,
            x = 58 + i * (240 / dados.length),
            y = 130 - p * 1.2,
            f = cores[i % 4];
          if (p)
            svg += `<g fill="${f}"><title>${n}: ${Math.round(p)}%</title><path d="M${x} ${y}l14-8 14 8V130H${x}z"/><path d="M${x + 14} ${y + 8}l14-8V130H${x + 14}z" fill="#000" opacity=".16"/><path d="M${x} ${y}l14-8 14 8-14 8z" fill="#fff" opacity=".18"/></g>`;
          const li = el("li");
          li.style.setProperty("--c", f);
          li.append(el("b", n), el("small", abs ? v.toLocaleString("pt-PT") : v + " · " + Math.round(p) + "%"));
          leg.append(li);
        });
        const g = el("div");
        g.innerHTML = '<svg viewBox="0 0 300 140" role="img" aria-label="' + titulo + '">' + svg + "</svg>";
        corpo.append(leg, g);
        c.append(corpo);
        return c;
      };
      // Alcance por programa de entretenimento; os números são de exemplo até haver estatísticas reais
      const ALCANCE: Record<string, number[]> = {
        Batidas: [18400, 12600, 1320, 410],
        "Moçambique em Concerto": [22100, 15300, 1870, 520],
        "Terapia de Amor": [14800, 9900, 2100, 380],
        "Porta da Esperança": [11200, 7400, 980, 290],
        "Magia do Amor": [9600, 6100, 870, 240],
      };
      const vids = videos(),
        perf = barras(
          "Alcance da última publicação",
          "Dados de exemplo",
          ["Pessoas alcançadas", "Visualizações", "Reacções", "Partilhas"].map((n, i) => [n, ALCANCE[alcanceDe][i]]),
          true,
        );
      const ultima = vids.find((v) => v.prog == alcanceDe);
      // Sem a linha vertical antes do dia da data
      const texto = ultima ? ultima.titulo.replace(/\s*\|(?=\s*\d{1,2}\|)/, " ") : alcanceDe;
      const pub = el("p", texto, "d-pub");
      pub.title = texto;
      const troca = el("button", null, "d-troca");
      troca.type = "button";
      troca.title = "Ver outro programa";
      troca.setAttribute("aria-label", "Ver o alcance de outro programa");
      troca.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
      // Segundo clique na seta fecha; vê-se antes de o navegador fechar o menu por si
      let aberto = false;
      troca.onpointerdown = () => (aberto = menu!.matches(":popover-open") && (menu as any).dono === troca);
      troca.onclick = (e: Event) => {
        e.stopPropagation();
        if (aberto) return (aberto = false);
        (menu as any).dono = troca;
        menu!.replaceChildren(
          ...Object.keys(ALCANCE).map((nome) => {
            const m = el("button", nome);
            m.type = "button";
            if (nome == alcanceDe) m.setAttribute("aria-current", "true");
            m.onclick = () => {
              alcanceDe = nome;
              (menu as any).hidePopover();
              s!.querySelector(".mq-cards")!.replaceChildren(...stats());
            };
            return m;
          }),
        );
        (menu as any).showPopover();
        const r = troca.getBoundingClientRect(),
          m = menu as HTMLElement;
        m.style.left = Math.max(8, r.right - m.offsetWidth) + "px";
        m.style.top = r.bottom + 6 + "px";
      };
      const faixa = el("div", null, "d-pubq");
      faixa.append(pub, troca);
      perf.insertBefore(faixa, perf.lastChild);
      const estado = barras(
        "Estado das cartas e pedidos",
        "Dados em percentagem",
        CARTA.map((e) => [e, [...db.cartas, ...db.pedidos].filter((r) => r.estado == e).length]),
      );
      // participantes mais procuradas
      const escolha = el("select", null, "tvsg-fb-select");
      escolha.setAttribute("aria-label", "Contar por");
      [
        ["todos", "Todos os interesses"],
        ["ok", "Presenças confirmadas"],
      ].forEach(([v, t]) => {
        const o = el("option", t);
        o.value = v;
        escolha.append(o);
      });
      escolha.value = medida;
      escolha.onchange = () => {
        medida = escolha.value;
        open("dashboard");
      };
      const top = cartao("Participantes mais procuradas", "d-top3", escolha),
        lista = el("div");
      escolhaDoPainel(escolha as HTMLSelectElement, true);
      Object.keys(CANDS)
        .map((k) => [k, db.interesses.filter((r?: any) => r.par.split(",")[0] == k && (medida == "todos" || r.pres == "Confirmada")).length])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .forEach(([k, n], i) => {
          const b = botao(null, "participantes");
          const img = el("img");
          img.src = (CANDS as any)[k].f[0];
          img.alt = "";
          const q = el("span");
          q.append(el("b", (CANDS as any)[k].t.split(",")[0]), el("small", (CANDS as any)[k].s.split(" · ")[0]));
          const pe = el("i");
          pe.append(img, q);
          b.append(el("strong", String(n)), el("small", i + 1 + ".º lugar"), pe);
          lista.append(b);
        });
      top.append(lista);
      const linha = el("div", null, "d-tiles");
      linha.append(...tiles);
      const a = el("div", null, "d-col");
      a.append(cal, act);
      const b = el("div", null, "d-col");
      b.append(perf, top, estado);
      return [linha, a, b];
    }
    // destaque do menu: um só fundo que desliza até ao item escolhido
    function indicar() {
      const n = s!.querySelector(".mq-side"),
        b = n!.querySelector(":scope>button.is-active");
      if (!b) return;
      let i = n!.querySelector(".d-ind");
      if (!i) {
        i = el("i", null, "d-ind");
        n!.append((i as any), el("i", null, "d-fio") as any);
        new ResizeObserver(indicar).observe((n!.querySelector("button") as any));
        addEventListener("resize", indicar);
      }
      if (!(b as any).offsetWidth) return;
      // o item escolhido fica sempre à vista
      const alvo = b as HTMLElement;
      if ((n as any).dataset.visto != alvo.dataset.sec && alvo.offsetHeight) {
        (n as any).dataset.visto = alvo.dataset.sec;
        if (alvo.offsetTop < n!.scrollTop) n!.scrollTop = alvo.offsetTop - 14;
        else if (alvo.offsetTop + alvo.offsetHeight + 14 > n!.scrollTop + n!.clientHeight) n!.scrollTop = alvo.offsetTop + alvo.offsetHeight + 14 - n!.clientHeight;
      }
      // posição sem contar com o efeito de entrada
      const x = (e: any): number => (e ? e.offsetLeft + x(e.offsetParent) : 0);
      // no computador o destaque acaba na borda do painel branco: se passar dela, a curva fica com um degrau
      const painel = s!.querySelector(".d-content"),
        largura = painel && innerWidth > 900 ? x(painel) - x(b) + 2 : (b as any).offsetWidth + 2;
      Object.assign((i as any)!.style, {
        left: (b as any).offsetLeft + "px",
        // a posição exacta (offsetTop arredonda e deixava um degrau de 1px na linha do painel)
        top: getComputedStyle(b).top == "auto" ? (b as any).offsetTop + "px" : parseFloat(getComputedStyle(b).top) + parseFloat(getComputedStyle(b).marginTop) + "px",
        width: largura + "px",
        height: (b as any).offsetHeight + "px",
      });
      // linha amarela: mesma altura da ranhura; ao mudar de menu estica até ao novo e depois encolhe
      const fio = n!.querySelector(".d-fio") as HTMLElement,
        topo = parseFloat((i as HTMLElement).style.top),
        alto = (b as HTMLElement).offsetHeight,
        antes = parseFloat(fio.style.top),
        altoAntes = parseFloat(fio.style.height),
        sec = (b as HTMLElement).dataset.sec!;
      if (fio.dataset.sec && fio.dataset.sec != sec && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
        const de = Math.min(antes, topo);
        fio.animate(
          [
            { top: antes + "px", height: altoAntes + "px" },
            { top: de + "px", height: Math.max(antes + altoAntes, topo + alto) - de + "px" },
            { top: topo + "px", height: alto + "px" },
          ],
          { duration: 350, easing: "ease-in-out" },
        );
      }
      fio.dataset.sec = sec;
      rolagem();
      Object.assign(fio.style, { left: (b as HTMLElement).offsetLeft + "px", top: topo + "px", height: alto + "px" });
      if (!i!.classList.contains("ok")) requestAnimationFrame(() => i!.classList.add("ok"));
    }
    // o item escolhido prende-se na linha do primeiro: a lista desliza por baixo dele
    function fixar(n: HTMLElement) {
      const botoes = [...n.querySelectorAll<HTMLElement>(":scope>button")],
        b = n.querySelector<HTMLElement>(":scope>button.is-active");
      if (!b || !botoes.length) return null;
      const primeiro = Math.min(...botoes.filter((x) => x.offsetHeight).map((x) => x.offsetTop)),
        desce = Math.max(0, n.scrollTop + primeiro - b.offsetTop),
        topo = b.offsetTop + desce - n.scrollTop,
        fundo = topo + b.offsetHeight;
      botoes.forEach((x) => {
        const tapado = desce && x != b ? Math.min(x.offsetHeight, fundo - (x.offsetTop - n.scrollTop)) : 0;
        x.style.translate = x == b && desce ? `0 ${desce}px` : "";
        x.style.clipPath = tapado > 0 ? `inset(${tapado}px 0 0 0)` : "";
      });
      n.querySelectorAll<HTMLElement>(":scope>:is(.d-ind,.d-fio)").forEach((x) => (x.style.translate = desce ? `0 ${desce}px` : ""));
      // preso no topo, o painel branco fica a direito nesse canto, como com o Dashboard escolhido
      s!.classList.toggle("preso", desce > 0);
      return [topo, fundo];
    }
    // barra de rolagem fina, por cima da margem do menu (a nativa cortava o destaque do item)
    function rolagem() {
      const n = s!.querySelector(".mq-side") as HTMLElement;
      let t = s!.querySelector(".d-rola") as HTMLElement | null;
      if (!t) {
        t = el("i", null, "d-rola") as HTMLElement;
        n.after(t);
        n.addEventListener("scroll", () => {
          fecharFly();
          rolagem();
        });
        new ResizeObserver(rolagem).observe(n);
        // a roda passa por aqui para o item preso ser acertado no mesmo quadro (senão tremia e saía do sítio)
        n.addEventListener(
          "wheel",
          (e) => {
            // os submenus rolam por si, e sem nada para rolar não há o que acertar
            if ((e.target as Element).closest(".d-fly") || n.scrollHeight - n.clientHeight < 2) return;
            e.preventDefault();
            n.scrollTop += e.deltaMode ? e.deltaY * 20 : e.deltaY;
            fecharFly();
            rolagem();
          },
          { passive: false },
        );
      }
      const preso = fixar(n);
      t.hidden = n.scrollHeight - n.clientHeight < 2;
      if (t.hidden) return;
      const k = n.clientHeight / n.scrollHeight;
      t.style.height = n.clientHeight * k + "px";
      t.style.top = n.offsetTop + n.scrollTop * k + "px";
      // por fora da barra lateral, à esquerda (no telemóvel não há margem para isso)
      const um = n.querySelector<HTMLElement>(":scope>button.is-active");
      t.style.left = (innerWidth > 900 && um ? n.offsetLeft + um.offsetLeft - 24 : n.offsetLeft + n.offsetWidth - 7) + "px";
      // a barra não atravessa o destaque do item escolhido (nem as curvas dele)
      const de = preso ? preso[0] - 16 - n.scrollTop * k : 0,
        ate = preso ? preso[1] + 16 - n.scrollTop * k : 0;
      t.style.clipPath = preso ? `polygon(0 0,100% 0,100% ${de}px,0 ${de}px,0 ${ate}px,100% ${ate}px,100% 100%,0 100%)` : "";
    }
    // emissão: os mesmos horários de onAir
    function emissao() {
      let c = s!.querySelector(".d-ar");
      if (!c) {
        c = el("div", null, "d-ar");
        c!.append(el("small"), el("b"));
        s!.querySelector(".d-me")!.after((c as any));
      }
      const { no, seguir } = emissaoAgora(programas, new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Maputo" })));
      // sem programas carregados não se mostra nada, para não anunciar o que não se sabe
      (c as HTMLElement).hidden = !seguir;
      if (!seguir) return;
      // Pela classe: o terceiro filho pode ser o botão «Voltar a …»
      let p = c!.querySelector(".d-prox-ar") as HTMLElement;
      if (!p) {
        p = el("small", null, "d-prox-ar") as HTMLElement;
        c!.append(p);
      }
      c!.children[0].textContent = no ? "No ar agora, até " + no.ate : `A seguir, ${seguir.quando} às ${seguir.hora}`;
      c!.children[1].textContent = no ? no.nome : seguir.nome;
      p.textContent = no ? `A seguir, ${seguir.hora}: ${seguir.nome}` : "";
      p.hidden = !no;
      // o nome comprido corta com reticências; inteiro ao passar o rato
      (c as HTMLElement).title = (no ? no.nome + ". " : "") + `A seguir, ${seguir.quando} às ${seguir.hora}: ${seguir.nome}`;
      c!.classList.toggle("on", !!no);
    }
    setInterval(() => {
      if (s!.querySelector(".d-ar")) emissao();
    }, 30000);
    /* Dia e hora de Maputo no topo do painel */
    function relogio() {
      const a = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Maputo" }));
      const t = s!.querySelector('.d-top a[data-go="programa"]');
      if (t) t.textContent = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][a.getDay()] + ", " + String(a.getHours()).padStart(2, "0") + ":" + String(a.getMinutes()).padStart(2, "0");
    }
    relogio();
    setInterval(relogio, 10000);
    function animar() {
      if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      s!.classList.remove("anim");
      void s!.offsetWidth;
      s!.classList.add("anim");
      clearTimeout((s as any)!.fimAnim);
      (s as any)!.fimAnim = setTimeout(() => s!.classList.remove("anim"), 1300);
      s!.querySelectorAll(".d-tile b,.d-top3 *").forEach((e) => {
        if (e.children.length || !/^\d+$/.test(e.textContent)) return;
        const n = +e.textContent,
          t0 = performance.now();
        const passo = () => {
          const p = Math.min(1, (performance.now() - t0) / 900);
          (e as any).textContent = Math.round(n * (1 - (1 - p) ** 3));
          if (p < 1) setTimeout(passo, 30);
        };
        passo();
      });
    }
    /* Que separador de «Moçambique em Concerto» mostra cada secção */
    function concerto() {
      const de: Record<string, string> = { cartas: "cartas", pedidos: "pedidos", interesses: "interesses", candidaturas: "interesses", participantes: "interesses" },
        aba = de[sec],
        abas = s!.querySelector(".d-abas") as HTMLElement | null,
        magia = s!.querySelector(".d-magia") as HTMLElement | null;
      if (!abas || !magia) return;
      abas.hidden = !aba;
      magia.hidden = aba != "interesses";
      abas.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.vai == aba)));
      magia.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vai == sec)));
      const soProd = DE_PROGRAMA.includes(sec);
      (s!.querySelector(".d-progbar") as HTMLElement).hidden = !(aba || soProd);
      s!.querySelector(".d-producao")!.classList.toggle("is-active", !!aba || soProd);
      const canto = s!.querySelector(".d-ar");
      let volta = canto?.querySelector(".d-voltar.d-vp") as HTMLElement | null | undefined;
      if (canto && !volta) {
        volta = el("button", null, "d-voltar d-vp") as HTMLElement;
        volta.onclick = (e) => {
          e.stopPropagation();
          const pai = SEC_VIDEOS.includes(sec) ? "videos" : DENTRO.includes(sec) ? "noticias" : "programas";
          open(pai);
          history.replaceState(null, "", "#producao/" + pai);
        };
        canto.append(volta);
      }
      if (volta) {
        // a mesma seta dos botões «Voltar» das subpáginas (useVoltar)
        const some = !(!aba && !["denuncias", "pauta", "revisao", ...DE_PROGRAMA].includes(sec) && !DENTRO.includes(sec));
        // a sair, fica com o nome que tinha (mudava enquanto deslizava)
        if (some) {
          volta.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M11 5l-7 7 7 7"/></svg>';
          volta.append(SEC_VIDEOS.includes(sec) ? "Voltar a Vídeos" : DENTRO.includes(sec) ? "Voltar a Notícias" : "Voltar a Programação");
        }
        volta.hidden = !some;
        volta.dataset.sec = sec;
      }
      if (aba) s!.querySelectorAll(".d-title span").forEach((t) => (t.textContent = "Moçambique em Concerto"));
      // O item activo do submenu lateral acompanha a secção aberta, mesmo ao recarregar
      if (DENTRO.includes(sec)) s!.querySelectorAll<HTMLElement>(".d-nsub button[data-item]").forEach((b) => b.classList.toggle("on", b.dataset.item == sec));
      // Redacção: Pautas e Casos do Dia são separadores da mesma página
      const redaccao = sec == "pauta" || sec == "denuncias" || sec == "revisao";
      s!.querySelector(".d-redaccao")?.classList.toggle("is-active", redaccao);
      // o filtro acompanha a secção aberta
      const filho = subs.find((x) => x.id == sec);
      const actual = aba || soProd ? PRODUZIDOS.find((p) => (aba ? p.id == CONCERTO : filho ? p.id == filho.pai : secDe(p.id) == sec)) : null;
      const mais = s!.querySelector(".d-novoprog") as HTMLElement | null;
      if (mais) {
        mais.hidden = !actual;
        const barra = mais.parentElement!;
        if (barra.lastElementChild != mais) barra.append(mais); // fica no fim da linha
      }
      // na Produção não há motor de busca: os filtros escolhem
      const busca = s!.querySelector<HTMLElement>(".tvsg-fb-search-box");
      if (busca) busca.hidden = !!actual || sec == "programas";
      const accoes = s!.querySelector(".d-subacoes") as HTMLElement | null;
      if (accoes) {
        accoes.hidden = !filho;
        if (mais && mais.previousElementSibling != accoes) mais.before(accoes);
      }
      if (actual) {
        const filhos = subs.filter((x) => x.pai == actual.id).map((x) => [x.nome, x.id]);
        const partes =
          actual.id == CONCERTO
            ? [["Porta da Esperança", "cartas"], ["Terapia de Amor", "pedidos"], ["Magia do Amor", "interesses"], ...filhos]
            : filhos.length
              ? [["Todo o programa", secDe(actual.id)], ...filhos]
              : [];
        s!.querySelectorAll<HTMLSelectElement>("select.d-programa").forEach((sel) => {
          const por = (opcoes: string[][], valor: string) => {
            sel.replaceChildren(...opcoes.map(([texto, v]) => new Option(texto, v)));
            sel.value = valor;
          };
          if (sel.matches(".d-f-cat")) por(CATEGORIAS.filter((c) => PRODUZIDOS.some((p) => p.genero == c)).map((c) => [c, c]), actual.genero);
          if (sel.matches(".d-f-prog")) por(PRODUZIDOS.filter((p) => p.genero == actual.genero).map((p) => [p.nome, p.id]), actual.id);
          if (sel.matches(".d-f-sub")) por(partes, aba || sec);
          escolhaDoPainel(sel, true);
          (sel.nextElementSibling as HTMLElement).hidden = sel.matches(".d-f-sub") && !partes.length;
        });
      }
      s!.querySelector(".d-todos")?.classList.toggle("is-active", sec == "programas");
      if (redaccao) s!.querySelectorAll(".d-title span").forEach((t) => (t.textContent = "Redacção"));
    }
    function open(id?: any) {
      sec = (SECS as any)[id] ? id : "dashboard";
      const c = (SECS as any)[sec];
      if (s!.dataset.anim != sec || !s!.classList.contains("on")) {
        quem = null;
        s!.dataset.anim = sec;
        queueMicrotask(animar);
        queueMicrotask(receber);
      }
      queueMicrotask(() => {
        indicar();
        emissao();
        concerto();
      });
      {
        s!.classList.add("home");
        s!.querySelector(".d-sub")!.textContent = sec == "dashboard" ? "Resumo da actividade da produção" : c.desc;
        const t = s!.querySelectorAll(".d-title span");
        t[0].textContent = c.title;
        t[1].textContent =
          sec == "dashboard"
            ? "Dashboard"
            : sec == "candidaturas"
              ? "Candidaturas"
              : (s!.querySelector(".mq-side [data-sec=\'" + sec + "\']") as any)?.title || c.title;
        (s!.querySelector(".mq-head") as any)!.style.display = sec == "dashboard" ? "none" : "";
        concerto();
      }
      s!.querySelectorAll("[data-sec]").forEach((b) => {
        const on =
          (b as any).dataset.sec == (b.closest(".mq-side") && sec == "candidaturas" ? "interesses" : sec) ||
          (b.matches(".mq-side>[data-sec=galeria]") && SEC_VIDEOS.includes(sec)) ||
          (b.matches(".mq-side>[data-sec=noticias]") && DENTRO.includes(sec)) ||
          (b.matches(".mq-side>[data-sec=programas]") &&
            ["interesses", "candidaturas", "pedidos", "cartas", "participantes", "denuncias", "pauta", "revisao", ...DE_PROGRAMA].includes(sec));
        b.classList.toggle("is-active", on);
        on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
      });
      {
        const n = s!.querySelector(".mq-side"),
          b = n!.querySelector("[data-sec=\'" + (sec == "candidaturas" ? "interesses" : DENTRO.includes(sec) ? "noticias" : ["denuncias", "pauta", "revisao", ...DE_PROGRAMA].includes(sec) ? "programas" : sec) + "\']");
        if (b) n!.scrollLeft += b.getBoundingClientRect().left - n!.getBoundingClientRect().left - 6;
      }
      {
        const home = sec == "dashboard",
          g = s!.querySelector(".mq-cards");
        s!.querySelector(".mq-table")!.classList.toggle("vids", [...SEC_VIDEOS, ...DE_PROGRAMA].includes(sec));
        (s!.querySelector(".tvsg-fb-filter-bar") as any)!.style.display = home ? "none" : "";
        (s!.querySelector(".mq-table") as any)!.style.display = home ? "none" : "";
        g!.replaceChildren(...(home ? stats() : []));
      }
      (q as any)!.value = "";
      sel!.style.display = c.states ? "" : "none";
      // Na programação o selector de categorias fica no lugar da pesquisa
      const pesquisa = s!.querySelector<HTMLElement>(".tvsg-fb-search-box");
      if (pesquisa) pesquisa.hidden = sec == "programas";
      if (sec == "programas") (q as any).value = "";
      s!.classList.toggle("pub", [...SEC_VIDEOS, "programas", ...DE_PROGRAMA].includes(sec));
      moldura(sec);
      s!.classList.toggle("semsel", !c.states);
      sel!.replaceChildren(...[c.all || "Todos os estados", ...(c.states || [])].map((t) => el("option", t)));
      escolhaDoPainel(sel!, !!c.states);
      vcat.replaceChildren(...["Todas as categorias", ...(sec == "videos" ? ["Reportagem"] : []), ...generosDe(sec)].map((t) => el("option", t)));
      escolhaDoPainel(vcat, SEC_VIDEOS.includes(sec));
      vcat.style.display = "none";
      draw();
    }
    window.mqPanel = {
      open: () => open(sec),
      // cada formulário do site vai para a produção; a senha nunca é enviada
      async add(form?: any, par?: any) {
        const campos: Record<string, string> = {},
          ficheiros: File[] = [];
        for (const l of form.querySelectorAll(".mq-field") as any) {
          const i = l.querySelector("input,select,textarea"),
            k = l.querySelector("span")?.textContent.trim();
          if (!i || i.type == "password" || i.disabled) continue;
          if (i.type == "file") for (const x of i.files) ficheiros.push(await prepareImage(x, 1600, 0.8));
          else campos[k] = i.value.trim();
        }
        const pop = form.closest("dialog").id,
          corpo = new FormData();
        corpo.set(
          "dados",
          JSON.stringify({
            tipo: par ? "interesse" : pop == "mq-inscricao" ? "inscricao" : pop == "mq-porta" ? "porta" : "terapia",
            campos,
            _ts: form.dataset.ts || Date.now(),
            ...(par ? { par: (CANDS as any)[par].t.replace(" anos", ""), parTel: "84 000 010" + (Object.keys(FICHA).indexOf(par) + 1) } : {}),
          }),
        );
        ficheiros.forEach((x) => corpo.append("ficheiros", x));
        const r = await fetch("/api/participacoes", { method: "POST", body: corpo }),
          j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Não foi possível enviar. Tente mais tarde");
        return j.id as string | undefined;
      },
      presence(state?: any, id?: string) {
        if (!id) return;
        void fetch("/api/participacoes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, presente: !!state }) });
      },
      receber: () => receber(),
    };
    // o que o site recebeu junta-se aos registos do painel (só com sessão)
    async function receber() {
      const r = await fetch("/api/admin/participacoes", { cache: "no-store" }).catch(() => null);
      if (!r?.ok) return;
      const { items } = await r.json();
      for (const k of ["candidaturas", "cartas", "pedidos", "interesses"]) db[k] = db[k].filter((x?: any) => !x.sid);
      for (const x of [...items].reverse()) {
        const c = x.dados.campos,
          nome = c["Nome completo"] || c["Nome"],
          idade = c["Idade"],
          base = { sid: x.id, anexos: x.dados.anexos || [], tel: c["Telefone (só a produção vê)"], idade: idade + " anos" },
          fora = ["Nome completo", "Nome", "Idade", "Onde mora", "Cidade ou bairro", "Telefone (só a produção vê)", "O que procura", "A sua carta", "O seu problema"],
          ficha = Object.entries(c).filter(([k, v]) => v && !fora.includes(k));
        if (x.tipo == "interesse") db.interesses.unshift({ ...base, nome: nome + ", " + idade, par: x.dados.par, parTel: x.dados.parTel, pres: x.estado, res: x.resultado });
        else
          db[x.tipo == "inscricao" ? "candidaturas" : x.tipo == "porta" ? "cartas" : "pedidos"].unshift({
            ...base,
            nome: x.tipo == "inscricao" ? nome : nome + ", " + idade,
            onde: c["Onde mora"] || c["Cidade ou bairro"] || "—",
            texto: c["O que procura"] || c["A sua carta"] || c["O seu problema"] || "",
            estado: x.estado,
            ficha,
          });
      }
      if (sec == "dashboard") s!.querySelector(".mq-cards")!.replaceChildren(...stats());
      else if (["candidaturas", "cartas", "pedidos", "interesses", "participantes"].includes(sec)) draw();
    }
    // grava no servidor o que se fez num registo vindo do site
    function gravar(x: any, apagar?: boolean) {
      if (!x?.sid) return;
      void fetch("/api/admin/participacoes", {
        method: apagar ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: x.sid, estado: x.pres ?? x.estado, resultado: x.res }),
      }).then((r) => {
        if (!r.ok) void receber();
      });
    }
    const hide = s!.querySelector(".d-hide"),
      fold = (on?: any) => {
        s!.classList.toggle("min", on);
        hide!.setAttribute("aria-label", (on ? "Mostrar" : "Esconder") + " a barra lateral");
        try {
          localStorage.setItem("mqDobra", on ? "1" : "");
        } catch (e) {}
      };
    hide!.addEventListener("click", () => fold(!s!.classList.contains("min")));
    try {
      fold(!!localStorage.getItem("mqDobra"));
    } catch (e) {}
    const REAIS = {
        galeria: "/gestao/galeria",
        noticias: "/gestao/noticias",
        opiniao: "/gestao/opiniao",
        denuncias: "/gestao/denuncias",
        pauta: "/gestao/denuncias/pauta",
        revisao: "/gestao/noticias",
        comentarios: "/gestao/comentarios",
        estatisticas: "/gestao/estatisticas",
        newsletter: "/gestao/newsletter",
        subscricoes: "/gestao/subscricoes",
        redes: "/gestao/redes",
        arquivo: "/gestao/arquivo",
        perfil: "/gestao/perfil",
        senha: "/gestao/senha",
        utilizadores: "/gestao/utilizadores",
      },
      criar = (sec?: any) => {
        const m = s!.querySelector(".mq-main");
        let f = m!.querySelector(".d-real[data-sec=\'" + sec + "\']");
        if (!f) {
          f = el("iframe", null, "d-real");
          (f as any)!.dataset.sec = sec;
          (f as any)!.title = sec;
          (f as any)!.hidden = true;
          (f as any)!.src = (REAIS as any)[sec];
          m!.append((f as any));
        }
        return f;
      };
    /* Uma moldura por secção, que fica carregada: voltar a ela é imediato e não pisca */
    let adiantadas = false;
    const moldura = (sec?: any) => {
      const on = sec in REAIS;
      s!.classList.toggle("real", on);
      const f = on ? criar(sec) : null,
        voltou = f && (f as any).hidden && (f as any).dataset.vista;
      s!.querySelectorAll(".d-real").forEach((x) => ((x as any).hidden = x !== f));
      s!.querySelectorAll(".d-voltar").forEach((b) => ((b as any).hidden = (b as any).dataset.sec !== sec));
      s!.classList.toggle("conta", ["perfil", "senha"].includes(sec));
      // moldura nova já nasce com a altura do ecrã (senão encolhia 25px: piscava)
      if (f && !(f as any).style.height && innerWidth >= 901)
        (f as any).style.setProperty("height", Math.floor((s!.querySelector(".d-content")!.clientHeight - 76 * Math.min(innerWidth / 1366, innerHeight / 768)) / escala()) - alturaAbas() + "px", "important");
      // Revisão: as notícias, sempre abertas nas pendentes
      if (f && sec == "revisao") {
        (f as any).dataset.sub = "pendentes";
        (f as any).contentWindow?.dispatchEvent(new Event("mq-sub"));
      }
      if (f) {
        (f as any).dataset.vista = "1";
        if (voltou) (f as any).contentWindow.dispatchEvent(new Event("mq-mostrar"));
      }
      if (!adiantadas && s!.getClientRects().length) {
        adiantadas = true;
        setTimeout(() => ["galeria", "noticias", "arquivo", "redes"].forEach(criar), 2000);
      }
    };
    const ampliar = () => (s as HTMLElement).style.setProperty("--z", String(escala()));
    ampliar();
    addEventListener("resize", ampliar);
    const icCand = s!.querySelector(".mq-side [data-sec=candidaturas] .d-ic")!.cloneNode(true);
    {
      const n = s!.querySelector(".mq-side"),
        i = n!.querySelector("[data-sec=interesses]"),
        b = n!.querySelector("[data-sec=candidaturas]");
      (i as any)!.title = "Candidatos";
      i!.querySelector("span")!.textContent = "Candidatos";
      (b as any)!.dataset.sec = "noticias";
      {
        let ult = b;
        [
          [
            "opiniao",
            "Opinião",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/></g>',
          ],
          [
            "comentarios",
            "Comentários",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></g>',
          ],
          [
            "estatisticas",
            "Estatísticas",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-7"/></g>',
          ],
          [
            "newsletter",
            "Newsletter",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18v14H3zM3 7l9 6 9-6"/></g>',
          ],
          [
            "subscricoes",
            "Assinaturas",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18v12H3zM3 10h18M7 15h4"/></g>',
          ],
          [
            "redes",
            "Redes sociais",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></g>',
          ],
          [
            "galeria",
            "Biblioteca",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4zM4 16l5-5 5 5 2-2 4 4"/><circle cx="15" cy="9" r="1.5"/></g>',
          ],
          [
            "arquivo",
            "Arquivo",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4"/></g>',
          ],
          [
            "denuncias",
            "Denúncias",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9 16H3zM12 10v4M12 17v.01"/></g>',
          ],
          [
            "pauta",
            "Pauta",
            '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/></g>',
          ],
        ].forEach(([k, t, svg]) => {
          const x = b!.cloneNode(true);
          (x as any).dataset.sec = k;
          (x as any).title = t;
          (x as any).querySelector("span").textContent = t;
          (x as any).querySelector(".d-ic").innerHTML = svg;
          ult!.after(x);
          ult = (x as any);
        });
      }
      (b as any)!.title = "Notícias";
      b!.querySelector("span")!.textContent = "Notícias";
      b!.querySelector(".d-ic")!.innerHTML =
        '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 8h3v9a2 2 0 0 1-2 2h-1M7 9h7M7 12h7M7 15h4"/></g>';
    }
    // publicar uma vez: nesta maqueta fica só no painel, nada é enviado
    {
      const bar = s!.querySelector(".tvsg-fb-filter-bar"),
        add = el("button", "Adicionar vídeo", "d-add"),
        d = el("dialog", null, "d-novo d-prog"), // o mesmo modelo dos outros popups com formulário
        f = el("form"),
        PROG = [...new Set(["Magia do Amor", "Terapia de Amor", "Porta da Esperança", ...NOMES, "Reportagens"])];
      add.type = "button";
      bar!.append(add);
      const campo = (t?: any, c?: any) => {
          const l = el("label");
          l.append(el("span", t), c);
          return l;
        },
        tit = el("input"),
        prog = el("select"),
        fich = el("input"),
        desc = el("textarea"),
        cat = el("select"),
        capa = el("input") as HTMLInputElement,
        redes = el("fieldset"),
        x = el("button", "×", "d-x"),
        ok = el("button", "Publicar", "d-ok"),
        h = el("div"),
        nota = el("small", "Protótipo: nada é enviado para as redes");
      tit.required = true;
      const link = el("input") as HTMLInputElement;
      link.placeholder = "Link do vídeo";
      link.setAttribute("aria-label", "Link do vídeo");
      link.required = true;
      // a validação é a do navegador: o site limpa as mensagens próprias no evento «invalid»
      const DE_REDE = "https://.*(youtube\\.com|youtu\\.be|facebook\\.com|fb\\.watch)/.+";
      tit.placeholder = "Título do vídeo";
      fich.type = "file";
      fich.accept = "video/*";
      desc.rows = 3;
      desc.placeholder = "Descrição";
      [...new Set([...PROG, ...NOMES])].forEach((p) => prog.append(el("option", p)));
      redes.append(el("legend", "Publicar em"));
      ["Site", "YouTube", "Facebook", "Instagram", "TikTok"].forEach((r) => {
        const l = el("label"),
          c = el("input");
        c.type = "checkbox";
        c.checked = c.defaultChecked = true;
        c.value = r;
        l.append(c, el("span", r));
        redes.append(l);
      });
      x.type = "button";
      x.setAttribute("aria-label", "Fechar");
      x.onclick = () => d.close();
      const logo = el("img") as HTMLImageElement;
      logo.src = "/maquete-ficheiros/cbfe1cfb287e.jpg";
      logo.alt = "Tv Sucesso";
      const faixa = el("div", null, "d-faixa");
      faixa.append(logo, el("span", "Vídeos"), x);
      h.append(faixa);
      d.setAttribute("aria-label", "Adicionar vídeo");
      // Link à mão ou ficheiro escolhido: o botão vai dentro do campo, à direita, como no da imagem
      const caixa = el("div", null, "d-img"),
        subir = el("button", "Subir vídeo") as HTMLButtonElement,
        lv = el("label");
      subir.type = "button";
      subir.onclick = () => fich.click();
      fich.hidden = true;
      fich.onchange = () => {
        link.value = fich.files[0]?.name || "";
        link.readOnly = !!fich.files[0];
        if (fich.files[0]) link.removeAttribute("pattern");
        else link.pattern = DE_REDE;
      };
      caixa.append(link, subir);
      lv.append(el("span", "Vídeo"), caixa, fich);
      f.append(
        campo("Título", tit),
        (() => {
          const par = el("div", null, "d-lado");
          par.append(campo("Categoria", cat), campo("Programa", prog));
          return par;
        })(),
        lv,
        (() => {
          // capa à escolha; sem ela, o sistema tira uma imagem do próprio vídeo
          const l = el("label"),
            c = el("div", null, "d-img"),
            b = el("button", "Subir imagem") as HTMLButtonElement;
          capa.placeholder = "Tirada do vídeo";
          b.type = "button";
          b.onclick = () => escolherImagem((url) => (capa.value = url));
          c.append(capa, b);
          l.append(el("span", "Imagem de capa"), c);
          return l;
        })(),
        campo("Descrição", desc),
        redes,
        nota,
        ok,
      );
      d.append(h, f);
      s!.append(d);
      let aEditar: any = null;
      const abrir = (r: any) => {
        aEditar = r;
        f.reset();
        // cada vista só oferece as suas categorias; fora de «Todos», não começa num programa de outra
        const inicial = r ? r.prog : sec == "videos" ? PROG[0] : undefined;
        cat.replaceChildren(...generosDe(sec).map((g) => el("option", g)));
        if (r) {
          tit.value = r.titulo;
          desc.value = r.desc || "";
          capa.value = r.img || "";
        }
        cat.value = inicial ? catVideo(inicial, r?.cat) : sec == "entrevideos" ? "Entretenimento" : "Notícias";
        if (!cat.value) cat.selectedIndex = 0;
        programasDaCategoria(inicial);
        // ao editar, os mesmos campos da criação; num ficheiro já carregado o link fica vazio e mantém-se o vídeo
        const endereco = r && /^https:/.test(r.url || "") ? r.url : "";
        link.value = endereco;
        link.readOnly = false;
        link.pattern = DE_REDE;
        link.required = !(r && !endereco);
        link.placeholder = r && !endereco ? "Ficheiro carregado" : "Link do vídeo";
        const onde = !r ? null : r.redes ? r.redes.split(", ") : ["Site", ...(/youtu/.test(endereco) || r.yt ? ["YouTube"] : []), ...(/facebook|fb\.watch/.test(endereco) ? ["Facebook"] : [])];
        redes.querySelectorAll("input").forEach((c: any) => (c.checked = !onde || onde.includes(c.value)));
        redes.querySelector("input").setCustomValidity("");
        ok.textContent = r ? "Guardar" : "Publicar";
        d.setAttribute("aria-label", r ? "Editar vídeo" : "Adicionar vídeo");
        d.showModal();
        escolhaDoPainel(cat, true);
        escolhaDoPainel(prog, true);
      };
      // o selector de programas só mostra os da categoria escolhida; «manter»: o do vídeo que se está a editar
      const programasDaCategoria = (manter?: string) => {
        const lista: string[] = [...new Set([...PROG, ...NOMES, ...(programasBase as any[]).map((p) => p.nome as string)])].filter(
          (p: any) => catVideo(p) == cat.value && (p != "Reportagens" || sec != "entrevideos"),
        );
        if (manter && !lista.includes(manter)) lista.unshift(manter);
        prog.replaceChildren(...(lista.length ? lista : ["Sem programa"]).map((p: any) => el("option", p)));
        if (manter) prog.value = manter;
      };
      cat.addEventListener("change", () => {
        programasDaCategoria();
        escolhaDoPainel(prog, true);
      });
      add.onclick = () => (sec == "programas" ? editarProg(null) : abrir(null));
      editarVideo = abrir;
      // guarda no servidor; false se falhar, para o popup ficar aberto
      const guardar = async (url: string, dados: any) => {
        // um vídeo acrescentado por link continua marcado como tal depois de editado
        if (edicoes[url]?.criado && !dados.apagado) dados = { criado: edicoes[url].criado, ...dados };
        const r = await fetch("/api/videos-edicoes", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, dados }) }).catch(() => null);
        if (r?.ok) edicoes[url] = dados;
        return !!r?.ok;
      };
      const marcar = async (r: any, marca: object | null) => {
        if (r.novo) {
          const n = db.novos.find((v: any) => v.id == r.id);
          if (!n) return false;
          delete n.apagado;
          delete n.arquivado;
          delete n.eliminado;
          Object.assign(n, marca);
          if (n.eliminado) db.novos = db.novos.filter((v: any) => v != n);
          save();
          return true;
        }
        const { apagado, arquivado, eliminado, ...antes } = edicoes[r.chave] || {};
        return guardar(r.chave, { titulo: r.titulo, prog: r.prog, cat: r.cat, img: r.img, url: r.url, ...antes, ...marca });
      };
      moverVideos = async (lista, marca) => {
        falha = "";
        for (const r of lista)
          if (await marcar(r, marca)) escolhidos.delete(idDe(r));
          else falha = "Não foi possível guardar. Tente de novo";
        draw();
      };
      apagarVideo = (r: any, eliminar?: boolean) => {
        const lista = [].concat(r) as any[],
          nome = lista.length == 1 ? `o vídeo «${lista[0].titulo}»` : `${lista.length} vídeos`,
          ff = el("form");
        ff.append(
          el("p", eliminar ? `Eliminar para sempre ${nome}?` : `Mover ${nome} para o lixo?`),
          el("p", "Sai do painel e do Entretenimento; continua nas Reportagens, no YouTube e no Facebook"),
          accao("Eliminar", "d-ok"),
        );
        const dj = janela("Eliminar vídeo", ff);
        dj.querySelector(".d-faixa>span")!.textContent = "Vídeos";
        ff.onsubmit = async (e?: any) => {
          e.preventDefault();
          await moverVideos(lista, eliminar ? { apagado: true, eliminado: true } : { apagado: true });
          dj.close();
        };
      };
      // um fotograma do ficheiro, pequeno, para a capa
      const fotograma = (url: string) =>
        new Promise<string>((pronto) => {
          const v = document.createElement("video");
          v.muted = true;
          v.preload = "auto";
          v.onloadeddata = () => (v.currentTime = Math.min(1, v.duration / 2 || 0.1));
          v.onseeked = () => {
            const c = document.createElement("canvas"),
              k = Math.max(320 / v.videoWidth, 180 / v.videoHeight);
            c.width = 320;
            c.height = 180;
            c.getContext("2d")!.drawImage(v, (320 - v.videoWidth * k) / 2, (180 - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k);
            pronto(c.toDataURL("image/jpeg", 0.7));
          };
          v.onerror = () => pronto("");
          setTimeout(() => pronto(""), 6000);
          v.src = url;
        });
      f.onsubmit = async (e?: any) => {
        e.preventDefault();
        const r = [...redes.querySelectorAll("input:checked")].map((c) => c.value);
        if (!r.length) {
          redes.querySelector("input").setCustomValidity("Escolha pelo menos um destino");
          return redes.querySelector("input").reportValidity();
        }
        const ficheiro = fich.files[0],
          yt = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(link.value);
        if (aEditar) {
          const novoUrl = yt ? "https://www.youtube.com/watch?v=" + yt[1] : link.value.trim(),
            mudou = !ficheiro && !!novoUrl && novoUrl != aEditar.url,
            id = aEditar.novo ? aEditar.id : Date.now();
          if (ficheiro) (blobs as any)[id] = URL.createObjectURL(ficheiro);
          let img = capa.value.trim();
          // vídeo trocado e capa igual à antiga: tira-se uma do novo
          if ((mudou || ficheiro) && img == (aEditar.img || "")) img = ficheiro ? await fotograma((blobs as any)[id]) : yt ? "https://i.ytimg.com/vi/" + yt[1] + "/mqdefault.jpg" : "";
          const dados = { titulo: tit.value.trim(), prog: prog.value, cat: cat.value, desc: desc.value.trim(), redes: r.join(", "), img };
          if (aEditar.novo) {
            const n = db.novos.find((v: any) => v.id == id);
            Object.assign(n, dados, mudou ? { link: novoUrl } : {});
            if (ficheiro) delete n.link;
            save();
          } else if (!(await guardar(aEditar.chave, ficheiro ? { apagado: true } : { ...dados, url: mudou ? novoUrl : aEditar.url }))) {
            return void (ok.textContent = "Não guardou. Tentar de novo");
          } else if (ficheiro) {
            // um ficheiro no lugar de um vídeo sincronizado passa a ser um vídeo do painel, como os carregados
            (db.novos = db.novos || []).unshift({ id, ...dados });
            save();
          }
          d.close();
          return draw();
        }
        const id = Date.now();
        if (ficheiro) (blobs as any)[id] = URL.createObjectURL(ficheiro);
        const img = capa.value.trim() || (ficheiro ? await fotograma((blobs as any)[id]) : yt ? "https://i.ytimg.com/vi/" + yt[1] + "/mqdefault.jpg" : "");
        const dados = { titulo: tit.value.trim(), prog: prog.value, cat: cat.value, desc: desc.value.trim(), redes: r.join(", "), img };
        // por link: fica na base de dados; um ficheiro ainda só fica neste navegador
        if (ficheiro) {
          (db.novos = db.novos || []).unshift({ id, ...dados });
          save();
        } else {
          const url = yt ? "https://www.youtube.com/watch?v=" + yt[1] : link.value.trim();
          if (!(await guardar(url, { ...dados, url, criado: new Date(id).toISOString() }))) return void (ok.textContent = "Não guardou. Tentar de novo");
        }
        d.close();
        open("videos");
        history.replaceState(null, "", "#producao/videos");
      };
      redes.onchange = () => redes.querySelector("input").setCustomValidity("");
    }
    /* Submenus: caixa à direita do menu, ao passar o rato ou ao carregar no menu pai; cada item abre a sua subpágina */
    let fechoFly: any;
    const fecharFly = () => s!.querySelectorAll(".d-fly").forEach((x) => (x as HTMLElement).matches(":popover-open") && (x as HTMLElement).hidePopover());
    const abrirFly = (pai: HTMLElement) => {
      const cx = s!.querySelector(`.d-fly[data-pai="${pai.dataset.sec}"]`) as HTMLElement | null;
      clearTimeout(fechoFly);
      if (!cx) return fecharFly();
      if (cx.matches(":popover-open")) return;
      fecharFly();
      cx.showPopover();
      const r = pai.getBoundingClientRect(),
        painel = s!.querySelector(".d-content")!.getBoundingClientRect();
      cx.style.left = (innerWidth > 900 ? Math.max(painel.left, r.right) + 4 : r.right + 6) + "px";
      // No menu activo abre a partir da linha de baixo da ranhura, para não a tapar
      cx.style.top = Math.max(8, Math.min(pai.classList.contains("is-active") ? r.bottom : r.top, innerHeight - cx.offsetHeight - 8)) + "px";
    };
    const sairFly = () => {
      clearTimeout(fechoFly);
      // apontar outro menu fecha já (abrirFly); ao sair fica um momento à vista
      fechoFly = setTimeout(fecharFly, 1500);
    };
    // um clique dentro de uma secção (iframe) não chega cá: o popover não se fechava sozinho
    s!.addEventListener(
      "load",
      (e) => (e.target as HTMLIFrameElement).contentDocument?.addEventListener("pointerdown", fecharFly, true),
      true,
    );
    // delegado: há botões do menu que só são criados mais tarde
    const doMenu = (e: Event) => (e.target as Element).closest(".mq-side>button") as HTMLElement | null;
    const menuLado = s!.querySelector(".mq-side") as HTMLElement;
    menuLado.addEventListener("pointerover", (e) => {
      const pai = doMenu(e);
      if (pai && e.pointerType === "mouse") abrirFly(pai);
    });
    menuLado.addEventListener("pointerout", (e) => {
      const pai = doMenu(e);
      if (pai && !pai.contains(e.relatedTarget as Node | null)) sairFly();
    });
    const fly = (cx: HTMLElement, sec: string) => {
      cx.classList.add("d-fly");
      cx.dataset.pai = sec;
      cx.popover = "auto";
      cx.addEventListener("pointerenter", () => clearTimeout(fechoFly));
      cx.addEventListener("pointerleave", sairFly);
      cx.addEventListener("click", fecharFly);
    };
    /* Cada item do submenu tem o seu ícone */
    const ICONE: Record<string, string> = {
      todas: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
      nova: "M12 5v14M5 12h14",
      pendentes: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7v5l3 2",
      opiniao: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z",
      comentarios: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
      newsletter: "M3 5h18v14H3zM3 7l9 6 9-6",
      categorias: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
      etiquetas: "M3 12V4h8l10 10-8 8zM7.5 8h.01",
      email: "M3 5h18v14H3zM3 7l9 6 9-6",
      reparar: "M14 6a4 4 0 0 0 5 5l-9 9a2.8 2.8 0 0 1-4-4l9-9zM14 6l3-3 4 4-2 4",
      sincronizar: "M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4",
      todos: "M9 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM2 21a7 7 0 0 1 14 0M16 5a4 4 0 0 1 0 7M18 15a7 7 0 0 1 4 6",
      novo: "M10 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM3 21a7 7 0 0 1 12-5M19 14v6M16 17h6",
      perfil: "M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0",
      videos: "M3 5h18v14H3zM10 9l5 3-5 3z",
      reportagens: "M3 7h12v10H3zM15 11l6-3v8l-6-3",
      entretenimento: "M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z",
      pedidos: "M9 4h6v3H9zM9 5H5v16h14V5h-4M8 12h8M8 16h5",
      planos: "M3 6h18v12H3zM3 10h18M7 15h4",
      exclusivas: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
      biblioteca: "M4 4h16v16H4zM4 16l5-5 5 5 2-2 4 4",
      documentos: "M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8",
      pdf: "M6 2h9l5 5v15H6zM14 2v6h6M9 18v-5h2a1.5 1.5 0 0 1 0 3H9",
      audio: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0z",
      limpeza: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
      fotos: "M3 8h4l2-3h6l2 3h4v11H3zM12 10a3 3 0 1 0 0 6a3 3 0 0 0 0-6z",
      partilhado: "M18 3a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM6 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM18 15a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM8.6 10.5l6.8-3M8.6 13.5l6.8 3",
    };
    /* «destino» é a secção; com «url» o item tem página própria, sem ela a página de dentro recebe-o em «data-sub» */
    const submenu = (classe: string, destino: string, itens: string[][]) => {
      const nav = s!.querySelector(".mq-side"),
        cx = el("div", null, classe) as HTMLElement;
      itens.forEach(([k, t, url], i) => {
        const b = el("button", t) as HTMLButtonElement;
        b.type = "button";
        b.dataset.item = k;
        b.insertAdjacentHTML("afterbegin", `<svg class="d-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="${ICONE[destino == "videos" && k == "todos" ? "videos" : k]}"/></svg>`);
        b.onclick = (e?: any) => {
          e.stopPropagation();
          fecharFly();
          const ir = DENTRO.includes(k) ? k : destino in REAIS ? destino : url || destino;
          open(ir);
          history.replaceState(null, "", "#producao/" + ir);
          if (ir === k && DENTRO.includes(k)) return cx.querySelectorAll("button").forEach((x?: any) => x.classList.toggle("on", x === b));
          if (!(destino in REAIS)) return cx.querySelectorAll("button").forEach((x?: any) => x.classList.toggle("on", x === b));
          const f = criar(destino) as HTMLIFrameElement;
          if (url) {
            if (f.contentWindow?.location.pathname !== url) f.src = url;
          } else {
            f.dataset.sub = k;
            f.contentWindow?.dispatchEvent(new Event("mq-sub"));
          }
          cx.querySelectorAll("button").forEach((x?: any) => x.classList.toggle("on", x === b));
        };
        if (!i) b.className = "on";
        cx.append(b);
      });
      nav!.append(cx);
      fly(cx, destino);
    };
    submenu("d-nsub", "noticias", [
      ["todas", "Todas as notícias"],
      ["nova", "Adicionar nova"],
      ["pendentes", "Notícias pendentes"],
      ["opiniao", "Opinião"],
      ["comentarios", "Comentários"],
      ["newsletter", "Newsletter"],
      ["categorias", "Categorias"],
      ["etiquetas", "Etiquetas"],
      ["email", "Notícias por e-mail"],
      ["reparar", "Reparar imagens"],
      ["sincronizar", "Sincronizar WordPress"],
    ]);
    submenu("d-usub", "utilizadores", [
      ["todos", "Todos os utilizadores"],
      ["novo", "Adicionar utilizador"],
      ["perfil", "O seu perfil"],
    ]);
    submenu("d-ssub", "subscricoes", [
      ["pedidos", "Pedidos e assinantes", "/gestao/subscricoes"],
      ["planos", "Planos e pagamento", "/gestao/subscricoes/planos"],
      ["exclusivas", "Notícias exclusivas", "/gestao/subscricoes/exclusivas"],
    ]);
    submenu("d-gsub", "galeria", [
      ["videos", "Vídeos"],
      ["biblioteca", "Imagens"],
      ["documentos", "Documentos"],
      ["pdf", "PDF"],
      ["audio", "Áudio"],
    ]);
    {
      const [bVideos, ...bTipos] = s!.querySelectorAll<HTMLButtonElement>(".d-gsub>button[data-item]");
      const marcar = (tipo: string) => s!.querySelectorAll<HTMLElement>(".d-gsub>button[data-item]").forEach((b) => b.classList.toggle("on", (b.dataset.item == "biblioteca" ? "imagens" : b.dataset.item) == tipo));
      // o selector de dentro da Biblioteca também muda a marca do submenu
      addEventListener("message", (e) => {
        if (e.origin === location.origin && e.data?.mq === "tipo" && location.hash.startsWith("#producao/galeria")) marcar(e.data.tipo);
      });
      const ir = (v: string) => (e: Event) => {
        e.stopPropagation();
        fecharFly();
        if (v == "videos") {
          open("videos");
          return history.replaceState(null, "", "#producao/videos");
        }
        sessionStorage.setItem("mqTipo", v); // a galeria ainda pode estar a abrir
        open("galeria");
        history.replaceState(null, "", "#producao/galeria");
        (criar("galeria") as HTMLIFrameElement).contentWindow?.postMessage({ mqTipo: v }, location.origin);
        marcar(v);
      };
      bVideos.onclick = ir("videos");
      bTipos.forEach((b) => (b.onclick = ir(b.dataset.item == "biblioteca" ? "imagens" : b.dataset.item!)));
    }
    submenu("d-asub", "arquivo", [
      ["fotos", "Arquivo de fotos", "/gestao/arquivo"],
      ["partilhado", "Arquivos partilhados", "/gestao/arquivo/partilhado"],
    ]);
    {
      const nav = s!.querySelector(".mq-side"),
        cx = el("div", null, "d-psub");
      ["interesses", "pedidos", "cartas", "participantes", "denuncias", "pauta"].forEach((k) => {
        const b = nav!.querySelector("[data-sec=\'" + k + "\']");
        if (b) cx.append(b);
      });
      nav!.append(cx);
      fly(cx as HTMLElement, "programas");
      // Lista de programas: cada um tem a sua página, com um separador por subprograma
      const novo = (pai: Element, texto: string, sec: string, papel?: string) => {
        const b = el("button", null) as HTMLButtonElement;
        b.type = "button";
        b.title = texto;
        b.textContent = texto;
        if (papel) b.setAttribute("role", papel);
        b.dataset.vai = sec;
        b.onclick = (e) => {
          e.stopPropagation();
          open(sec);
          history.replaceState(null, "", "#producao/" + sec);
        };
        pai.append(b);
        return b;
      };
      // Submenu de Programação: só Programas, Produção e Redacção; o resto está dentro de cada página
      const item = (texto: string, sec: string, classe: string, d: string) => {
        const b = novo(cx!, texto, sec);
        b.className = classe;
        b.innerHTML = `<svg class="d-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg><span>${texto}</span>`;
      };
      item("Programas", "programas", "d-todos", "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01");
      item("Produção", "cartas", "d-producao", "M3 9h18v11H3zM3 9l2-5 4 1-2 4M9 5l5 1-2 3M14 6l5 1-1 2");
      item("Redacção", "denuncias", "d-redaccao", "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z");
      const abas = el("div", null, "d-abas");
      abas.hidden = true;
      s!.querySelector(".mq-main")!.prepend(abas as any);
      const irRedaccao = (destino: string) => {
        open(destino);
        history.replaceState(null, "", "#producao/" + destino);
      };
      addEventListener("message", (e) => {
        if (e.origin === location.origin && e.data?.mq === "redaccao" && ["denuncias", "pauta", "revisao"].includes(e.data.sec)) irRedaccao(e.data.sec);
      });
      // Casos do Dia e Batidas não têm subprogramas: sem faixa, o selector vai na linha da pesquisa
      const abaProd = el("span", null, "d-progbar");
      abaProd.hidden = true;
      s!.querySelector(".tvsg-fb-filter-bar .tvsg-fb-search-box")!.after(abaProd as any);
      // Filtro Categoria → Programa → Subprograma: cada um depende do anterior
      const ir = (destino: string) => {
        open(destino);
        history.replaceState(null, "", "#producao/" + destino);
      };
      const primeiro = (id: string) => ir(id == CONCERTO ? "cartas" : secDe(id));
      [abaProd].forEach((faixa) => {
        const novoFiltro = (classe: string, rotulo: string, mudar: (v: string) => void) => {
          const sel = el("select", null, "d-programa " + classe) as HTMLSelectElement;
          sel.setAttribute("aria-label", rotulo);
          sel.onchange = () => mudar(sel.value);
          faixa.append(sel);
          return sel;
        };
        novoFiltro("d-f-cat", "Categoria", (v) => primeiro(PRODUZIDOS.find((p) => p.genero == v)!.id));
        novoFiltro("d-f-prog", "Programa", primeiro);
        novoFiltro("d-f-sub", "Subprograma", ir);
      });
      const mais = el("button", "Adicionar", "d-novoprog") as HTMLButtonElement;
      mais.type = "button";
      mais.title = "Adicionar programa ou subprograma";
      mais.hidden = true;
      mais.onclick = () => {
        const de = (classe: string) => (s!.querySelector("select." + classe) as HTMLSelectElement).value;
        editarProg(null, { categoria: de("d-f-cat"), programa: de("d-f-prog") });
      };
      const accoes = el("button", "⋮", "mq-dots d-subacoes") as HTMLButtonElement;
      accoes.type = "button";
      accoes.title = "Editar ou eliminar o subprograma";
      accoes.hidden = true;
      accoes.onclick = (e) => {
        e.stopPropagation();
        const sub = subs.find((x) => x.id == sec);
        menu!.replaceChildren(
          ...([["Editar", editarProg], ["Eliminar", apagarProg]] as const).map(([texto, fazer]) => {
            const b = el("button", texto) as HTMLButtonElement;
            b.type = "button";
            b.onclick = () => {
              (menu as any).hidePopover();
              fazer(sub);
            };
            return b;
          }),
        );
        (menu as any).showPopover();
        place(accoes);
      };
      s!.querySelector(".tvsg-fb-filter-bar")!.append(accoes, mais);
      const magia = el("div", null, "d-magia");
      novo(magia, "Candidatos", "interesses");
      novo(magia, "Candidaturas", "candidaturas");
      novo(magia, "Participantes", "participantes");
      magia.hidden = true;
      abaProd.after(magia as any);
      concerto();
    }
    s!.addEventListener("click", (e) => {
      const b = (e.target as any)!.closest("[data-sec]");
      if (!b) return;
      // Carregar no menu pai volta à página principal dele e mostra o submenu
      const pai = b.matches(".mq-side>button") ? (b as HTMLElement) : null,
        dentro = pai && e.isTrusted && sec == b.dataset.sec ? (s!.querySelector(`.d-real[data-sec='${sec}']`) as HTMLIFrameElement | null) : null;
      // a Biblioteca abre nos Vídeos; para escolher imagens usa-se o selector
      open(pai && b.dataset.sec == "galeria" ? "videos" : b.dataset.sec);
      history.replaceState(null, "", "#producao/" + sec);
      if (dentro && dentro.contentWindow!.location.pathname !== (REAIS as any)[sec]) dentro.src = (REAIS as any)[sec];
      if (pai && e.isTrusted) abrirFly(pai);
    });
    q!.addEventListener("input", draw);
    sel!.addEventListener("change", draw);
    table!.addEventListener("change", (e) => {
      const all = table!.querySelector(".mq-all"),
        boxes = [...table!.querySelectorAll("tbody input")];
      if (e.target == all) boxes.forEach((b) => ((b as any).checked = (all as any)!.checked));
      const n = boxes.filter((b) => (b as any).checked).length;
      (all as any)!.checked = n > 0 && n == boxes.length;
      (all as any)!.indeterminate = n > 0 && n < boxes.length;
    });
    // menu dos três pontinhos: à esquerda do botão, centrado a meio dele
    const place = (d?: any) => {
      const r = d.getBoundingClientRect();
      (menu as any)!.style.left = Math.max(8, r.left - (menu as any)!.offsetWidth - 6) + "px";
      (menu as any)!.style.top = Math.max(8, Math.min(innerHeight - (menu as any)!.offsetHeight - 8, r.top + r.height / 2 - (menu as any)!.offsetHeight / 2)) + "px";
    };
    table!.addEventListener("click", (e) => {
      const d = (e.target as any)!.closest(".mq-dots");
      if (!d) return;
      row = d.rec;
      menu!.replaceChildren(
        ...(SECS as any)[sec].acts(row).map(([t, k]: any) => {
          const b = el("button", t);
          b.type = "button";
          b.dataset.act = k;
          return b;
        }),
      );
      (menu as any)!.showPopover();
      place(d);
    });
    menu!.addEventListener("click", (e) => {
      const b = (e.target as any)!.closest("button"),
        k = b?.dataset.act;
      if (!k) return;
      // eliminar pede um segundo clique
      if (k == "del" && !b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = "Confirmar eliminação";
        return;
      }
      (menu as any)!.hidePopover();
      if (k == "abrir") return window.open(row.url, "_blank", "noopener");
      if (k == "pagina") {
        (menu as any)!.hidePopover();
        if (row.pagina != "batidas") sub = row.pagina;
        go(row.pagina == "batidas" ? "batidas" : "programa");
        return scrollTo(0, 0);
      }
      if (k == "editar-video") return editarVideo(row);
      if (k == "apagar-video") return apagarVideo(row);
      if (k == "eliminar-video") return apagarVideo(row, true);
      if (k == "arquivar-video") return moverVideos([row], { apagado: true, arquivado: true });
      if (k == "restaurar-video") return moverVideos([row], null);
      if (k == "ver-prog" || k == "editar-prog" || k == "apagar-prog") {
        (menu as any)!.hidePopover();
        return ({ "ver-prog": verProg, "editar-prog": editarProg, "apagar-prog": apagarProg } as any)[k](row);
      }
      if (k == "del") db[sec].splice(db[sec].indexOf(row), 1);
      else if (k == "ler") {
        if (row.estado == "Por ler") row.estado = "Lida";
        read!.querySelector(".mq-brand span")!.lastChild!.textContent =
          sec == "cartas" ? "Porta da Esperança" : sec == "pedidos" ? "Terapia de Amor" : "Candidatura";
        const box = read!.querySelector(".mq-read");
        box!.replaceChildren(
          el("h3", row.nome),
          ...[["Telefone", row.tel], ["Onde mora", row.onde], ...(row.ficha || [])].map(([k, v]) => {
            const p = el("p");
            p.append(el("b", k + ": "), v);
            return p;
          }),
          el("p", row.texto || "Sem texto", "mq-letter"),
          ...(row.anexos || []).map((nome: string, n: number) => {
            const p = el("p"),
              a = el("a", nome);
            a.href = "/api/admin/participacoes?id=" + row.sid + "&n=" + n;
            a.target = "_blank";
            a.dataset.go = "";
            a.onclick = (e: Event) => (e.stopPropagation(), e.preventDefault(), window.open(a.href, "_blank", "noopener"));
            p.append(a);
            return p;
          }),
        );
        (read as any)!.showModal();
        read!.focus();
      } else if (k == "pres") row.pres = row.pres == "Confirmada" ? "Por confirmar" : "Confirmada";
      else if (sec == "interesses") row.res = k;
      else row.estado = k;
      gravar(row, k == "del");
      save();
      draw();
    });
    // fecha quando a página rola, mas não quando se rola a própria lista
    addEventListener("scroll", (e) => !menu!.contains(e.target as Node) && menu!.matches(":popover-open") && (menu as any)!.hidePopover(), true);
  }
  document.getElementById("mq-sub")!.addEventListener("change", (e) => {
    sub = (e.target as any)!.value;
    go("programa");
  });
  // o botão de ficheiro e os avisos do navegador saem no idioma do navegador: passam a português
  $(".mq-pop input[type=file]").forEach((i) => {
    const w = document.createElement("span");
    w.className = "mq-file";
    const b = document.createElement("b"),
      n = document.createElement("em");
    const name = () => {
      b.textContent = i.multiple ? "Escolher ficheiros" : "Escolher ficheiro";
      n.textContent = [...i.files].map((f) => f.name).join(", ") || "Nenhum ficheiro";
    };
    i.before(w);
    w.append(b, n, i);
    name();
    if (i.multiple) {
      const g = document.createElement("span");
      g.className = "mq-thumbs";
      w.before(g);
      const draw = () => {
        if (i.files.length > 4) {
          const d = new DataTransfer();
          [...i.files].slice(0, 4).forEach((f) => d.items.add(f));
          i.files = d.files;
          name();
        }
        g.querySelectorAll("img").forEach((x) => URL.revokeObjectURL(x.src));
        g.replaceChildren(
          ...[...i.files].map((f) => {
            if (!f.type.startsWith("image/")) {
              const s = document.createElement("em");
              s.textContent = f.name;
              return s;
            }
            const x = document.createElement("img");
            x.src = URL.createObjectURL(f);
            x.alt = f.name;
            return x;
          }),
        );
      };
      i.addEventListener("change", draw);
      i.form.addEventListener("reset", () => setTimeout(draw));
    }
    i.addEventListener("change", name);
    i.form.addEventListener("reset", () => setTimeout(name));
  });
  document.addEventListener(
    "invalid",
    (e) => {
      const i = e.target;
      (i as any)!.setCustomValidity("");
      if ((i as any)!.validity.valid) return;
      (i as any)!.setCustomValidity(
        (i as any)!.type == "checkbox"
          ? "Assinale esta opção para continuar"
          : (i as any)!.validity.valueMissing
            ? "Preencha este campo"
            : (i as any)!.validity.rangeUnderflow
              ? "A idade mínima é 18 anos"
              : "Escreva um valor válido",
      );
    },
    true,
  );
  for (const t of ["input", "change"]) document.addEventListener(t, (e) => (e.target as any)!.setCustomValidity?.(""), true);
  {
    const [id, s] = location.hash.slice(1).split("/");
    if (["magia", "terapia", "porta"].includes(s)) sub = s;
    // a Redacção entra sempre pelas Denúncias (Silva, 02/01/2027), mesmo ao recarregar nas Pautas
    if (id == "producao" && s) sec = s == "pauta" ? "denuncias" : s;
    if (id == "producao" && s == "pauta") history.replaceState(null, "", "#producao/denuncias");
    if ((CANDS as any)[decodeURIComponent(s || "")]) cand = decodeURIComponent(s);
    go(id);
  }

  {
    (() => {
      // Avatar da conta: a foto guardada ou a do email (Gravatar); sem nenhuma, ficam as iniciais
      let comAvatar = false;
      const avatar = () => {
          if (comAvatar) return;
          comAvatar = true;
          void fetch("/api/perfil", { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((c) => {
              if (c?.email) {
                const nome = [c.first_name, c.last_name].filter(Boolean).join(" ") || c.email.split("@")[0];
                document.querySelectorAll("#d-conta>b,#mq-producao .d-me b").forEach((x) => (x.textContent = nome));
                document.querySelectorAll("#d-conta>small,#mq-producao .d-me small").forEach((x) => (x.textContent = c.email));
                const i = document.querySelector("#mq-producao .d-me i");
                if (i) i.textContent = nome.split(/\s+/).map((p: string) => p[0]).slice(0, 2).join("").toUpperCase();
              }
              [c?.foto, c?.gravatar].filter(Boolean).reduceRight(
                (senao: () => void, src: string) => () => {
                  const img = new Image();
                  img.onload = () => {
                    const i = document.querySelector("#mq-producao .d-me i") as HTMLElement;
                    i.textContent = "";
                    i.style.background = `url("${src}") center / cover`;
                  };
                  img.onerror = senao;
                  img.src = src;
                },
                () => {},
              )();
            })
            .catch(() => {});
        },
        marca = (ok?: any) => {
          if (ok) {
            avatar();
            localStorage.setItem("mqSessao", "1");
            document.documentElement.classList.add("sessao");
          } else localStorage.removeItem("mqSessao");
        },
        entrar = () => {
          marca(false);
          location.replace("/entrar");
        },
        ver = () => {
          if (location.hash.startsWith("#producao"))
            fetch("/api/sair")
              .then((r) => {
                if (r.status === 401) entrar();
                else marca(true);
              })
              .catch(() => marca(true));
        };
      document.addEventListener(
        "click",
        (e) => {
          if ((e.target as any)!.closest("#mq-producao .d-off")) {
            e.preventDefault();
            e.stopImmediatePropagation();
            marca(false);
            fetch("/api/sair", { method: "POST" }).finally(entrar);
          } else if ((e.target as any)!.closest('[data-go="producao"]')) {
            // sem sessão: vai logo ao formulário, sem abrir nada pelo meio
            if (!localStorage.getItem("mqSessao")) {
              e.preventDefault();
              e.stopImmediatePropagation();
              location.href = "/entrar";
            } else setTimeout(ver);
          }
        },
        true,
      );
      // A página monta depois do pageshow: a sessão tem de ser vista logo aqui
      ver();
      addEventListener("pageshow", ver);
      addEventListener("hashchange", ver);
    })();
  }

  {
    document.addEventListener("click", (e) => {
      const m = (e.target as any)!.closest("#d-conta a,#d-conta .d-sair");
      if (!m) return;
      m.closest("#d-conta").hidePopover?.();
      if (m.matches(".d-sair")) (document.querySelector(".d-off") as any)?.click();
    });
  }

  {
    /* Popup aberto dentro de uma secção (iframe): o resto do painel, barra lateral incluída, escurece com a mesma cor */
    (() => {
      const veu = document.createElement("div");
      veu.id = "mq-veu";
      veu.style.cssText = "position:fixed;display:none;z-index:2147483000;pointer-events:none;border-radius:8px";
      document.body.append(veu);
      let aberto = false;
      const ajustar = () => {
        const f = document.querySelector("iframe.d-real:not([hidden])"),
          d = f && (f as any).offsetParent && (f as any).contentDocument,
          p = d && d.querySelector("dialog[open],.fixed.inset-0"),
          /* os detalhes do anexo ocupam a janela toda, como no painel comum: nada a escurecer */
          cheio = !!(d && d.querySelector(".ecra-inteiro"));
        /* Sem isto o popup aparecia primeiro no tamanho da secção e só depois ocupava a janela */
        const doc = d as (Document & { mqObservado?: boolean }) | null;
        if (doc?.body && !doc.mqObservado) {
          doc.mqObservado = true;
          new MutationObserver(ajustar).observe(doc.body, { childList: true, subtree: true });
        }
        const dc = document.querySelector("#mq-producao .d-content"),
          rola = dc?.scrollTop ?? 0;
        let volta: HTMLElement | null = null;
        document.querySelectorAll<HTMLElement>("iframe.d-real").forEach((x) => {
          const era = x.classList.contains("ecra"),
            fica = cheio && x === f;
          if (fica && !era) {
            x.dataset.rola = String(rola);
            x.dataset.altura = x.style.height;
            x.style.removeProperty("height");
          }
          if (era && !fica) volta = x;
          x.classList.toggle("ecra", fica);
        });
        document.getElementById("mq-producao")?.classList.toggle("ecra", cheio);
        /* Ao fechar, volta-se ao sítio onde se estava, sem saltar para o topo */
        if (volta) {
          const v = volta as HTMLElement;
          if (v.dataset.altura) v.style.setProperty("height", v.dataset.altura, "important");
          if (dc) dc.scrollTop = Number(v.dataset.rola || 0);
        }
        aberto = !!p && !cheio;
        if (!aberto) {
          veu.style.display = "none";
          return;
        }
        const c = p.tagName == "DIALOG" ? "" : (f as any)!.contentWindow.getComputedStyle(p).backgroundColor,
          cor = /(\/|rgba\(.*,)\s*0?\.\d+\)$/.test(c) ? c : "rgba(0,0,0,.5)",
          r = f!.getBoundingClientRect();
        Object.assign(veu.style, {
          display: "block",
          left: r.left + "px",
          top: r.top + "px",
          width: r.width + "px",
          height: r.height + "px",
          boxShadow: "0 0 0 200vmax " + cor,
        });
      };
      setInterval(ajustar, 120);
      ["pointerdown", "click", "keydown"].forEach((t) =>
        addEventListener(
          t,
          (e) => {
            if (aberto) {
              e.stopPropagation();
              e.preventDefault();
            }
          },
          true,
        ),
      );
    })();
  }

  {
    /* Configuração da conta: menu próprio, no lugar do menu principal, com os mesmos botões */ (() => {
      const nav = document.querySelector("#mq-producao .mq-side"),
        base = nav?.querySelector(":scope>button[data-sec=dashboard]");
      if (!base) return;
      for (const [k, t, d] of [
        ["perfil", "Dados da conta", "M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0"],
        ["senha", "Mudar senha", "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3"],
      ]) {
        const b = base.cloneNode(true);
        (b as any).dataset.sec = k;
        (b as any).title = t;
        (b as any).className = "d-cc";
        (b as any).querySelector("span").textContent = t;
        (b as any).querySelector(".d-ic g").innerHTML = '<path d="' + d + '"/>';
        (b as any).classList.remove("is-active");
        nav!.append(b);
      }
      /* Utilizadores é um menu do painel, a seguir a Programas */
      const u = base.cloneNode(true) as HTMLElement;
      u.dataset.sec = "utilizadores";
      u.title = "Utilizadores";
      u.className = "";
      u.querySelector("span")!.textContent = "Utilizadores";
      u.querySelector(".d-ic g")!.innerHTML = '<path d="M9 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM2 21a7 7 0 0 1 14 0M16 5a4 4 0 0 1 0 7M18 15a7 7 0 0 1 4 6"/>';
      nav!.querySelector(":scope>button[data-sec=programas]")!.after(u);
      // Ordem do menu (a posição de cada botão vem do lugar dele aqui)
      const prog = nav!.querySelector(":scope>button[data-sec=programas]") as HTMLElement;
      prog.title = "Programação";
      prog.querySelector("span")!.textContent = "Programação";
      nav!.prepend(
        ...["dashboard", "noticias", "galeria", "programas", "subscricoes", "redes", "arquivo", "estatisticas", "utilizadores"]
          .map((k) => nav!.querySelector(`:scope>button[data-sec='${k}']`))
          .filter((b): b is Element => !!b),
      );
      // os Vídeos vivem na Biblioteca, pelo selector de ficheiros (o título e a descrição continuam a vir daqui)
      const videosNoMenu = nav!.querySelector<HTMLElement>(":scope>button[data-sec='videos']");
      if (videosNoMenu) {
        videosNoMenu.hidden = true;
        // lá dentro não ocupa lugar na lista (as posições contam os botões de cima)
        nav!.querySelector(":scope>.d-gsub")?.append(videosNoMenu);
      }
      // Opinião, Comentários e Newsletter vivem no submenu de Notícias: o botão antigo fica lá dentro, escondido (título e ícone vêm dele)
      DENTRO.forEach((k) => {
        const b = nav!.querySelector(`:scope>button[data-sec='${k}']`);
        if (b) nav!.querySelector(":scope>.d-nsub")?.append(b);
      });
      /* Recarregar numa secção com botão próprio daqui: marcar o botão dela */ const h = location.hash.split("/")[1];
      (nav!.querySelector(':scope>button:is(.d-cc,[data-sec=utilizadores])[data-sec="' + h + '"]') as any)?.click();
    })();
  }

  {
    /* Secções próprias como o Dashboard: a moldura tem a altura do conteúdo, o fundo claro segue-o e no fim do deslocamento fica a margem azul. Com um popup aberto volta à altura do ecrã, para ele ficar à vista */
    (() => {
      const p = document.getElementById("mq-producao");
      if (!p) return;
      let antes: { f: Element; topo: number } | null = null; // deslocamento guardado enquanto há um popup
      setInterval(() => {
        const f = p.querySelector("iframe.d-real:not([hidden])"),
          d = f && (f as any).offsetParent && (f as any).contentDocument,
          m = d && d.querySelector(".painel,main");
        if (!m) return;
        if (innerWidth < 901) {
          (f as any).style.removeProperty("height");
          return;
        }
        if (d.querySelector(".ecra-inteiro")) {
          (f as any).style.removeProperty("height");
          return;
        }
        if (!d.getElementById("mq-altura")) {
          const e = d.createElement("style");
          e.id = "mq-altura";
          e.textContent = ".min-h-screen{min-height:0!important}html,body{background:#f0f1f3}";
          d.head.append(e);
        }
        // a carregar: a altura fica como está (encolhia e voltava a crescer: o painel piscava)
        if (d.querySelector(".gira")) return;
        const cabe = Math.floor((p.querySelector(".d-content")!.clientHeight - 76 * Math.min(innerWidth / 1366, innerHeight / 768)) / escala()) - alturaAbas(),
          popup = d.querySelector("dialog[open],.fixed.inset-0"),
          h = popup ? cabe : Math.max(cabe, Math.ceil(d.body.getBoundingClientRect().height)),
          area = p.querySelector(".d-content") as HTMLElement;
        // com um popup aberto a moldura encolhe (para ele ficar à vista); ao fechar volta-se ao mesmo ponto
        if (popup && !antes) antes = { f, topo: area.scrollTop };
        if ((f as any).style.height !== h + "px") (f as any).style.setProperty("height", h + "px", "important");
        if (!popup && antes) {
          if (antes.f === f) area.scrollTop = antes.topo;
          antes = null;
        }
      }, 150);
    })();
  }

  {
    /* Spinner só enquanto se espera: pela sessão ou pela secção do painel */
    (() => {
      const g = document.createElement("span");
      g.className = "gira";
      g.setAttribute("role", "status");
      g.setAttribute("aria-label", "A carregar");
      g.innerHTML = GIRA_HTML;
      // sem o estilo os pontos não têm tamanho: só existia quando outra parte da página mostrava um <Spinner />
      const estilo = document.createElement("style");
      estilo.textContent = GIRA_CSS;
      document.head.append(estilo);
      /* na Biblioteca o spinner corre até haver alguma coisa à vista: uma fotografia ou a mensagem de lista vazia.
         Com conteúdo no ecrã não há spinner; nos Vídeos os cartões já são conteúdo (ver «aLer») */
      let secAntes = "",
        falta = false;
      const faltamFotos = (doc?: Document | null) => {
        if (location.hash !== secAntes) (secAntes = location.hash), (falta = location.hash === "#producao/galeria");
        if (!falta) return false;
        if (!doc?.querySelector("button[aria-haspopup=listbox]") || doc.querySelector(".gira")) return true;
        const fotos = [...doc.querySelectorAll("img")].filter((i) => i.getBoundingClientRect().width > 0);
        return (falta = fotos.length > 0 && !fotos.some((i) => i.complete));
      };
      const ver = () => {
        const f = document.querySelector("#mq-producao iframe.d-real:not([hidden])"),
          doc = (f as any)?.contentDocument,
          dentro = doc?.querySelector(".gira") as HTMLElement | null,
          aLer =
            (location.hash.startsWith("#producao/programas") && !!document.querySelector("#mq-producao[data-a-ler]")) ||
            (SEC_VIDEOS.includes(location.hash.split("/")[1]) && !!document.querySelector("#mq-producao[data-a-ler-videos] .mq-cards:not(:has(.d-vid))")),
          aFotos = faltamFotos(doc),
          espera =
            location.hash.startsWith("#producao") &&
            (aLer || aFotos || !document.documentElement.classList.contains("sessao") ||
              !!(f && (f as any).offsetParent && (!doc?.querySelector(".painel,main") || !!dentro)));
        /* o da página de dentro recomeçava a rodar noutro sítio: via-se o spinner a duplicar */
        // «important»: a animação que o mostra passava por cima de um estilo normal
        if (dentro) dentro.style.setProperty("visibility", "hidden", "important");
        if (espera !== g.isConnected) espera ? document.body.append(g) : g.remove();
        const a = espera && (f && (f as any).offsetParent ? f.closest(".d-content") : (aLer || aFotos) && document.querySelector("#mq-producao .d-content"));
        if (a) {
          const r = a.getBoundingClientRect();
          g.style.left = r.left + r.width / 2 + "px";
          g.style.top = r.top + (innerHeight - r.top) / 2 + "px";
        }
      };
      setInterval(ver, 60);
      ver();
      // o texto do painel sai todo junto: título, menu, conteúdo e nome (ou ao fim de 5 s, se algo falhar)
      const desde = Date.now();
      const juntar = setInterval(() => {
        const p = document.getElementById("mq-producao"),
          tem = (q: string) => !!p?.querySelector(q)?.textContent?.trim();
        const pronto =
          tem(".d-title") &&
          tem("#d-conta>b") &&
          !!p!.querySelector<HTMLElement>(".mq-side [data-sec=galeria] span")?.offsetWidth &&
          (location.hash !== "#producao/dashboard" || !!p!.querySelector(".d-tile"));
        if (!pronto && Date.now() - desde < 5000) return;
        document.documentElement.classList.remove("texto-espera");
        clearInterval(juntar);
      }, 40);
    })();
  }
}
