import programasBase from "@/lib/programas.json";
import { abrirLeitor, comSom, embutir, esc, icone, PLAY, type Video } from "./leitor";

/** Galeria da página Reportagens, igual à do site oficial. Devolve a função que carrega os vídeos ao entrar nela */

const TODOS = programasBase as { nome: string; genero: string }[];
const simples = (t: string) => t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// «há 3 h», «há 2 dias»… em horas, para juntar os programas do mais novo para o mais antigo
const idade = (q = "") => {
  const m = q.match(/(\d+)\s*(seg|min|h|dia|sem|m[eê]s|ano)/i);
  if (!m) return 0;
  const u = m[2].toLowerCase();
  return Number(m[1]) * (u == "seg" ? 1 / 3600 : u == "min" ? 1 / 60 : u == "h" ? 1 : u == "dia" ? 24 : u == "sem" ? 168 : u == "ano" ? 8760 : 730);
};
// sem duração ainda está no ar: só vai para o destaque, a grelha leva os gravados
const gravado = (v: Video) => !v.is_live && !!v.duration;

// «fixo»: a página de um programa, que é esta mesma galeria já com ele escolhido
export default function reportagens(fixo = "") {
  // os programas desta aba: Notícias e Debate (os restantes estão no Entretenimento); na página de um programa, todos
  const PROGRAMAS = fixo ? TODOS : TODOS.filter((p) => ["Debate", "Notícias"].includes(p.genero));
  const catFixa = TODOS.find((p) => p.nome == fixo)?.genero || "";
  const sec = document.getElementById("mq-reportagens");
  if (!sec) return (_aberta: boolean) => {};
  const um = <T extends HTMLElement = HTMLElement>(s: string) => sec.querySelector<T>(s)!,
    campo = um<HTMLInputElement>(".tvsg-yt-search-input"),
    destaque = um(".tvsg-yt-featured-slot"),
    grelha = um(".tvsg-yt-grid"),
    faixa = um(".tvsg-yt-new-banner"),
    vazio = um(".tvsg-yt-filter-empty"),
    rodape = um(".tvsg-load-more-wrap"),
    mais = um<HTMLButtonElement>(".tvsg-load-more-btn");
  const videos = new Map<Element, Video>();
  let pagina = 0,
    pedido = 0,
    espera = 0,
    fecharFaixa = 0,
    temMais = false,
    anteriores = 0, // quantos programas já acabaram no destaque
    tocarLogo = false,
    cat = catFixa,
    prog = fixo,
    sobra: Video[] = []; // a fonte dá 13 de cada vez; a grelha cresce de 12 em 12

  // o programa acabou: o destaque passa à repetição do anterior
  addEventListener("message", (e) => {
    if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin) || e.source !== destaque.querySelector("iframe")?.contentWindow) return;
    let estado: number | undefined;
    try {
      const d = JSON.parse(e.data);
      estado = d.event == "onStateChange" ? d.info : d.info?.playerState;
    } catch {}
    const v = estado === 0 && videos.get(grelha.children[anteriores]);
    if (!v) return;
    anteriores++;
    parar = () => {};
    destaque.replaceChildren(cartao(v, true, "Programa anterior"));
  });
  sec.addEventListener("load", comSom, true);
  // o destaque toca no próprio sítio, sem janela
  let parar = () => {};
  const aTocar = () => !!destaque.querySelector("iframe");
  function cartao(v: Video, grande: boolean, rotulo = "Mais recente") {
    const c = document.createElement("article"),
      meta = [v.views, v.published_rel].filter(Boolean).join(" · "),
      selo = v.is_live ? '<span class="tvsg-yt-live-badge"><span class="tvsg-live-dot" aria-hidden="true"></span>EM DIRETO</span>' : v.duration ? `<span class="tvsg-yt-duration">${esc(v.duration)}</span>` : "",
      botao = `<span class="tvsg-yt-play-btn${grande ? " tvsg-yt-featured-play" : ""}" aria-hidden="true">${icone(grande ? 28 : 22, PLAY)}</span>`;
    c.className = "tvsg-yt-card" + (grande ? " tvsg-yt-featured-card" : "") + (v.is_live ? " is-live" : "");
    c.setAttribute("role", "button");
    c.tabIndex = 0;
    c.dataset.videoId = v.id;
    c.setAttribute("aria-label", (grande ? "Vídeo mais recente — " : "") + "Reproduzir: " + v.title);
    c.innerHTML = grande
      ? `<div class="tvsg-yt-featured-media"><img class="tvsg-yt-thumb" src="${esc(v.thumbnail_hd || v.thumbnail)}" alt="${esc(v.title)}">${botao}${selo}</div>
        <div class="tvsg-yt-featured-body">
          <div class="tvsg-yt-featured-kicker">${v.is_live ? '<span class="tvsg-yt-featured-badge is-live-badge"><span class="tvsg-live-dot" aria-hidden="true"></span>EM DIRETO AGORA</span>' : `<span class="tvsg-yt-featured-badge">${rotulo}</span>`}<span class="tvsg-yt-featured-channel">TV Sucessomoz</span></div>
          <h2 class="tvsg-yt-featured-title">${esc(v.title)}</h2>
          ${meta ? `<div class="tvsg-yt-featured-meta">${esc(meta)}</div>` : ""}
          <div class="tvsg-yt-featured-actions"><span class="tvsg-yt-featured-cta">${icone(16, PLAY)} Assistir Agora</span><a class="tvsg-yt-featured-ext" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">Ver no YouTube ↗</a></div>
        </div>`
      : `<div class="tvsg-yt-thumb-wrap"><img class="tvsg-yt-thumb" src="${esc(v.thumbnail)}" alt="${esc(v.title)}" loading="lazy">${botao}${selo}</div>
        <div class="tvsg-yt-meta"><h3 class="tvsg-yt-title">${esc(v.title)}</h3>${meta ? `<div class="tvsg-yt-subtitle">${esc(meta)}</div>` : ""}</div>`;
    // a miniatura grande nem sempre existe
    const img = c.querySelector("img")!;
    img.onerror = () => ((img.onerror = null), (img.src = v.thumbnail));
    const abrir = () => {
      if (!grande) {
        parar();
        const cartoes = [...sec!.querySelectorAll(".tvsg-yt-card")];
        return abrirLeitor(cartoes.map((x) => videos.get(x)!), cartoes.indexOf(c));
      }
      if (aTocar()) return;
      const media = c.querySelector(".tvsg-yt-featured-media")!;
      media.insertAdjacentHTML("beforeend", embutir(v));
      parar = () => media.querySelector("iframe")?.remove();
    };
    c.onclick = (e) => {
      if (!(e.target as HTMLElement).closest("a")) return abrir();
      e.stopPropagation(); // abre no YouTube
    };
    c.onkeydown = (e) => {
      if ((e.key != "Enter" && e.key != " ") || (e.target as HTMLElement).closest("a")) return;
      e.preventDefault();
      abrir();
    };
    videos.set(c, v);
    return c;
  }

  const ler = (q: Record<string, string>) => fetch("/api/videos-youtube?" + new URLSearchParams(q)).then((r) => (r.ok ? r.json() : Promise.reject()));
  const contar = (total: number) => {
    rodape.dataset.total = String(total);
    const n = sec!.querySelectorAll(".tvsg-yt-card").length;
    rodape.querySelector(".tvsg-load-more-count")!.textContent = `A mostrar ${n.toLocaleString("pt-PT")}${total > n ? " de " + total.toLocaleString("pt-PT") : ""} vídeos`;
  };
  const aCarregar = (sim: boolean) => {
    grelha.classList.toggle("is-loading", sim);
    destaque.classList.toggle("is-loading", sim);
  };

  // põe na grelha os 12 seguintes e guarda o resto
  const encher = () => {
    grelha.append(...sobra.splice(0, 12).map((v) => cartao(v, false)));
    rodape.style.display = temMais || sobra.length ? "" : "none";
  };

  const GUARDADA = "mqReportagens" + fixo; // cada página de programa guarda a sua
  function mostrar(j: any, n: number, search: string) {
    const todos: Video[] = j.items || [];
    // o programa em curso toca no destaque
    const noAr = n == 1 && !search ? todos.find((v) => v.is_live) : undefined;
    const items = todos.filter(gravado);
    if (n == 1) {
      // quem já está a ver o cartão principal não é interrompido pela lista fresca
      let v = !search ? noAr || items.shift() : undefined;
      const cartaz = destaque.querySelector<HTMLElement>(".tvsg-yt-card"),
        fica = v && cartaz && aTocar() && !tocarLogo && (!noAr || cartaz.dataset.videoId == noAr.id) ? cartaz : null;
      if (fica && fica.dataset.videoId != v!.id) {
        items.unshift(v!); // o novo entra na grelha; o que está a tocar fica
        v = videos.get(fica)!;
      }
      videos.clear();
      sobra = [];
      grelha.replaceChildren();
      // a pesquisar não há destaque
      if (fica) videos.set(fica, v!);
      else destaque.replaceChildren(...(v ? [cartao(v, true)] : []));
      destaque.style.display = destaque.firstChild ? "" : "none";
      anteriores = 0;
    }
    const ja = new Set([...sec!.querySelectorAll<HTMLElement>(".tvsg-yt-card")].map((c) => c.dataset.videoId));
    sobra.push(...items.filter((v) => !ja.has(v.id) && !sobra.some((s) => s.id == v.id)));
    pagina = n;
    temMais = !!j.has_more;
    encher();
    tocarLogo = false;
    const total = sec!.querySelectorAll(".tvsg-yt-card").length;
    vazio.style.display = total ? "none" : "block";
    contar(j.total || total);
    sec!.dataset.pronto = "1";
  }

  function carregar(n: number) {
    const vez = ++pedido,
      search = campo.value.trim();
    if (n == 1) aCarregar(true);
    mais.disabled = true;
    mais.textContent = "A carregar…";
    const pedir = (termo: string, extra: Record<string, string> = {}) => ler({ reportagens: "1", source: "all", search: termo, page: String(n), per_page: "16", ...extra });
    // com filtro, procura-se cada programa pelo nome e junta-se tudo
    const nomes = prog ? [prog] : cat ? PROGRAMAS.filter((p) => p.genero == cat).map((p) => p.nome) : [];
    // o que está no ar só vem na lista geral; junta-se ao programa a que pertence
    const noAr = () => pedir("").then((j) => (j.items as Video[]).filter((v) => v.is_live && nomes.some((nome) => simples(v.title).includes(simples(nome))))).catch(() => [] as Video[]);
    const resposta = nomes.length
      ? Promise.all([noAr(), ...nomes.map((nome) => pedir(nome, { per_page: "50" }).then((j) => (j.items as Video[]).filter((v) => simples(v.title).includes(simples(nome)))))]).then((listas) => {
          const unicos = new Map(listas.flat().filter((v) => simples(v.title).includes(simples(search))).map((v) => [v.id, v]));
          const items = [...unicos.values()].sort((a, b) => idade(a.published_rel) - idade(b.published_rel));
          return { items, has_more: false, total: items.filter(gravado).length };
        })
      : pedir(search);
    resposta
      .then((j) => {
        if (vez != pedido) return;
        mostrar(j, n, search);
        // a lista sem filtros fica guardada: na próxima abertura vê-se logo
        if (n == 1 && !search && (fixo ? prog == fixo : !nomes.length) && j.items?.length) localStorage.setItem(GUARDADA, JSON.stringify({ ...j, items: (j.items as Video[]).filter(gravado) }));
      })
      .catch(() => {})
      .finally(() => {
        if (vez != pedido) return;
        aCarregar(false);
        mais.disabled = false;
        mais.textContent = "Carregar mais vídeos";
      });
  }

  // vídeo novo no canal: entra no topo e avisa, como no site oficial
  setInterval(() => {
    const primeiro = destaque.querySelector<HTMLElement>(".tvsg-yt-card");
    if (document.hidden || !sec.classList.contains("on") || campo.value.trim() || cat || prog || !primeiro || aTocar() || anteriores) return;
    const vez = pedido;
    ler({ reportagens: "latest", source: "all", known_id: primeiro.dataset.videoId! })
      .then((j) => {
        if (vez != pedido || aTocar() || !j.updated || !j.items?.length) return;
        const antigo = videos.get(primeiro)!,
          ja = new Set([...grelha.querySelectorAll<HTMLElement>(".tvsg-yt-card")].map((c) => c.dataset.videoId)),
          novos: Video[] = [];
        const primeiroNovo = (j.items as Video[]).find((v) => v.is_live);
        if (primeiroNovo && primeiroNovo.id != antigo.id) {
          destaque.replaceChildren(cartao(primeiroNovo, true));
          if (gravado(antigo)) grelha.prepend(cartao(antigo, false));
          return;
        }
        for (const v of (j.items as Video[]).filter(gravado)) {
          if (v.id == antigo.id || ja.has(v.id)) break;
          novos.push(v);
        }
        if (!novos.length) return;
        destaque.replaceChildren(cartao(novos[0], true));
        const visiveis = grelha.children.length;
        grelha.prepend(...[...novos.slice(1), antigo].map((v) => cartao(v, false)));
        while (grelha.children.length > visiveis) {
          sobra.unshift(videos.get(grelha.lastElementChild!)!);
          grelha.lastElementChild!.remove();
        }
        contar(j.total || 0);
        faixa.innerHTML = `<span class="tvsg-yt-new-banner-text"><span class="tvsg-live-dot" aria-hidden="true"></span><span>${esc(j.new_count > 1 ? j.new_count + " novos vídeos publicados agora no canal!" : "Novo vídeo publicado agora: " + novos[0].title)}</span></span><button type="button" class="tvsg-yt-new-banner-play">Assistir</button>`;
        faixa.style.display = "flex";
        faixa.querySelector("button")!.onclick = () => {
          parar();
          abrirLeitor([...sec!.querySelectorAll(".tvsg-yt-card")].map((x) => videos.get(x)!), 0);
        };
        clearTimeout(fecharFaixa);
        fecharFaixa = window.setTimeout(() => (faixa.style.display = "none"), 12000);
      })
      .catch(() => {});
  }, 45000);

  campo.addEventListener("input", () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => carregar(1), 380);
  });
    // selectores de categoria e programa
  const caixaCats = um("#mq-rep-cats"),
    caixaProgs = um("#mq-rep-progs");
  const directo = (sim: boolean) => um(".tvsg-yt-source-tabs button").classList.toggle("is-active", sim);
  function menus() {
    const encher = (caixa: HTMLElement, nenhum: string, lista: string[], actual: string) => {
      const nomes = Object.assign(document.createElement("div"), { className: "mq-nomes" });
      nomes.append(...["", ...lista].map((v) => Object.assign(document.createElement("button"), { type: "button", className: "mq-subpill" + (v == actual ? " is-active" : ""), textContent: v || nenhum, value: v })));
      caixa.replaceChildren(nomes);
      const botao = um(`[popovertarget="${caixa.id}"]`);
      botao.textContent = actual || nenhum;
      botao.classList.toggle("is-active", !!actual);
    };
    encher(caixaCats, "Todas as categorias", [...new Set(PROGRAMAS.map((p) => p.genero))], cat);
    encher(caixaProgs, "Todos os programas", PROGRAMAS.filter((p) => !cat || p.genero == cat).map((p) => p.nome), prog);
  }
  menus();
  for (const caixa of [caixaCats, caixaProgs])
    caixa.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>(".mq-subpill");
      if (!b) return;
      e.stopPropagation(); // o clique do site levaria ao Entretenimento
      if (caixa == caixaCats) (cat = b.value), (prog = ""); // outra categoria limpa o programa
      else prog = b.value;
      directo(false);
      caixa.hidePopover();
      menus();
      tocarLogo = !!(cat || prog);
      carregar(1);
    });

  // «Em Directo» volta ao início da página: sem filtros nem pesquisa, com o cartão principal
  um(".tvsg-yt-source-tabs").addEventListener("click", () => {
    clearTimeout(espera);
    parar();
    campo.value = "";
    cat = catFixa;
    prog = fixo;
    tocarLogo = false;
    menus();
    directo(true);
    scrollTo({ top: 0, behavior: "smooth" });
    carregar(1);
  });
  campo.addEventListener("keydown", (e) => {
    if (e.key != "Enter") return;
    clearTimeout(espera);
    directo(false);
    carregar(1);
  });
  mais.addEventListener("click", () => {
    const total = parseInt(rodape.dataset.total || "0", 10);
    if (sobra.length >= 12 || !temMais) return encher(), contar(total);
    carregar(pagina + 1);
  });

  // adianta o que demora: a lista (fica guardada no servidor) e a ligação ao YouTube
  for (const href of ["https://www.youtube-nocookie.com", "https://www.youtube.com", "https://i.ytimg.com"])
    document.head.append(Object.assign(document.createElement("link"), { rel: "preconnect", href }));
  if (!sec.classList.contains("on")) ler({ reportagens: "1", source: "all", search: "", page: "1", per_page: "16" }).catch(() => {});

  return (aberta: boolean) => {
    if (!aberta) return parar(); // sair da página cala o vídeo
    if (!pagina) {
      const g = localStorage.getItem(GUARDADA);
      if (g) mostrar(JSON.parse(g), 1, "");
      carregar(1);
      return void (g && aCarregar(false)); // o que já se vê não fica apagado
    }
  };
}
