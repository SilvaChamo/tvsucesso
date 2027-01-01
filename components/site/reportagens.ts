import programasBase from "@/lib/programas.json";
import { abrirLeitor, comSom, embutir, esc, icone, PLAY, type Video } from "./leitor";

/** Galeria da página Reportagens, igual à do site oficial. Devolve a função que carrega os vídeos ao entrar nela */

const TODOS = programasBase as { nome: string; genero: string; texto?: string; imagem?: string; horario?: string }[];
const simples = (t: string) => t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// «há 3 h», «há 2 dias»… em horas, para juntar os programas do mais novo para o mais antigo
const idade = (q = "") => {
  const m = q.match(/(\d+)\s*(seg|min|h|dia|sem|m[eê]s|ano)/i);
  if (!m) return 0;
  const u = m[2].toLowerCase();
  return Number(m[1]) * (u == "seg" ? 1 / 3600 : u == "min" ? 1 / 60 : u == "h" ? 1 : u == "dia" ? 24 : u == "sem" ? 168 : u == "ano" ? 8760 : 730);
};
// sem duração ainda está no ar: só vai para o destaque, a grelha leva os gravados
const gravado = (v: Video) => !v.is_live && (!!v.duration || !!(v as { painel?: boolean }).painel);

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
    cat = catFixa,
    prog = fixo,
    programa: HTMLElement | null = null, // «Em Direto»: o programa no ar ocupa o destaque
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
    destaque.replaceChildren(cartao(v, true, "Programa anterior"));
  });
  sec.addEventListener("load", (e) => (e.target as HTMLElement).parentElement?.classList.contains("a-tocar") && comSom(e), true);
  const tocando = () => destaque.querySelector(".a-tocar");
  // o destaque é o programa em curso, pela hora e pela grelha de hoje (guardada no aparelho para aparecer logo)
  const hojeEHora = () => new Date().toLocaleString("sv-SE", { timeZone: "Africa/Maputo" }).split(" ");
  function emCurso() {
    const [dia, agora] = hojeEHora(),
      hora = agora.slice(0, 5);
    try {
      const g = JSON.parse(localStorage.getItem("mqGrelha") || "null");
      return g?.dia === dia ? g.lista.find((p: any) => p.start <= hora && hora < (p.end > p.start ? p.end : "24:00")) : undefined;
    } catch {}
  }
  let semGrelha = false; // a leitura falhou: mostra-se o mais recente
  function destacarNoAr() {
    // só se mostra o destaque quando já se sabe qual é o programa em curso
    try {
      if (semGrelha || JSON.parse(localStorage.getItem("mqGrelha") || "null")?.dia === hojeEHora()[0]) delete destaque.dataset.espera;
      else destaque.dataset.espera = "";
    } catch {
      delete destaque.dataset.espera;
    }
    const actual = destaque.querySelector<HTMLElement>(".tvsg-yt-card"),
      p = !fixo && !cat && !prog && !campo.value.trim() && emCurso();
    if (!p || actual?.dataset.noAr === p.title + p.start) return;
    if (tocando()) {
      // o programa mudou com o vídeo a tocar: muda só o texto, o leitor não se toca
      if (!actual?.dataset.noAr) return;
      const d = dadosDe(p),
        meta = actual.querySelector(".tvsg-yt-featured-meta");
      actual.querySelector(".tvsg-yt-featured-title")!.textContent = d.titulo;
      actual.querySelector(".tvsg-yt-featured-channel")!.textContent = `${p.start} – ${p.end}`;
      if (meta) meta.textContent = d.texto;
      actual.dataset.noAr = p.title + p.start;
      return;
    }
    const v = actual && !actual.dataset.noAr ? videos.get(actual) : undefined;
    if (v && gravado(v)) grelha.prepend(cartao(v, false)); // o mais recente passa para a grelha
    // os dados são os do programa; havendo emissão no YouTube, é ela que o play toca
    const emissao = actual && videos.get(actual);
    const novo = cartaoNoAr(p, emissao?.is_live ? emissao : undefined);
    if (programa) programa = novo; // aberto por «Em Direto»: muda também com a hora
    destaque.replaceChildren(novo);
    destaque.style.display = "";
  }
  // «Em Direto / Emissões» aceso enquanto o destaque é o que está no ar
  function acender() {
    um(".tvsg-yt-source-tabs button").classList.toggle("is-active", !!programa || !!destaque.querySelector("[data-no-ar]"));
  }
  new MutationObserver(acender).observe(destaque, { childList: true });
  // a hora muda de programa sem esperar pela leitura da grelha
  setInterval(() => {
    if (document.hidden || !pagina || !sec.classList.contains("on")) return;
    // passada a meia-noite, a grelha guardada é a de ontem: lê-se a de hoje
    emCurso() ? destacarNoAr() : lerGrelha();
  }, 5000);
  function lerGrelha() {
    const [dia] = hojeEHora();
    fetch("/api/grelha-do-dia?date=" + dia)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        try {
          localStorage.setItem("mqGrelha", JSON.stringify({ dia, lista: d.channels[0].programs }));
        } catch {}
        if (pagina) destacarNoAr();
      })
      .catch(() => {
        semGrelha = true;
        delete destaque.dataset.espera;
      });
  }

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
      if (grande) return tocarNoCartao(c, v);
      pararDestaque(); // um só som de cada vez
      const cartoes = [...sec!.querySelectorAll(".tvsg-yt-card")].filter((x) => videos.has(x) && !videos.get(x)!.is_live);
      abrirLeitor(cartoes.map((x) => videos.get(x)!), cartoes.indexOf(c));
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
    if (grande) preparar(c, v);
    if (grande && v.is_live) legendaNoAr(c, v);
    return c;
  }

  // a emissão contínua fica com o título do programa em que começou: o texto segue o que a grelha tem no ar
  function legendaNoAr(c: HTMLElement, v: Video) {
    const agora = new Date(),
      [hoje] = hojeEHora(),
      p = emCurso(); // da grelha guardada: o título sai certo logo ao desenhar
    if (!p) return;
    const mesmo = simples(v.title).includes(simples(p.title).trim()),
      dia = agora.toLocaleDateString("pt-PT", { weekday: "long", timeZone: "Africa/Maputo" }),
      titulo = mesmo ? v.title : `${p.title} |Edição de ${dia} |${hoje.split("-").reverse().join("|")}`;
    c.querySelector(".tvsg-yt-featured-title")!.textContent = titulo;
    c.setAttribute("aria-label", "Em direto — Reproduzir: " + titulo);
    const meta = c.querySelector(".tvsg-yt-featured-meta");
    if (meta && !mesmo) meta.textContent = `${p.start} – ${p.end}`;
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
      // o destaque que toca (ou já é o do ar) fica: refazê-lo reiniciava o leitor
      const actual = destaque.querySelector<HTMLElement>(".tvsg-yt-card"),
        dele = actual ? videos.get(actual) : undefined,
        fica = actual && !search && cat == catFixa && prog == fixo && (actual == programa || tocando() || (actual.dataset.noAr && (!noAr || dele?.id == noAr.id))) ? actual : null;
      const v = !search && !programa && !fica ? noAr || items.shift() : undefined;
      videos.clear();
      if (fica && dele) videos.set(fica, dele);
      sobra = [];
      grelha.replaceChildren();
      // a pesquisar não há destaque
      if (!fica) {
        destaque.replaceChildren(...(programa ? [programa] : v ? [cartao(v, true)] : []));
        if (programa) videos.set(programa, { id: "", title: "", is_live: true } as Video);
      }
      destaque.style.display = destaque.firstChild ? "" : "none";
      anteriores = 0;
    }
    const ja = new Set([...sec!.querySelectorAll<HTMLElement>(".tvsg-yt-card")].map((c) => c.dataset.videoId));
    sobra.push(...items.filter((v) => !ja.has(v.id) && !sobra.some((s) => s.id == v.id)));
    pagina = n;
    temMais = !!j.has_more;
    encher();
    const total = sec!.querySelectorAll(".tvsg-yt-card").length;
    vazio.style.display = total ? "none" : "block";
    contar(j.total || total);
    sec!.dataset.pronto = "1";
    if (n == 1) destacarNoAr();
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
    if (!document.hidden && sec.classList.contains("on")) lerGrelha();
    // com o programa em curso no destaque, o vídeo mais recente é o primeiro da grelha
    const comNoAr = !!destaque.querySelector("[data-no-ar]"),
      primeiro = (comNoAr ? grelha : destaque).querySelector<HTMLElement>(".tvsg-yt-card");
    // o programa muda com a hora: o texto do directo acompanha
    const emDirecto = primeiro && videos.get(primeiro);
    if (primeiro && emDirecto?.is_live && emDirecto.id) legendaNoAr(primeiro, emDirecto);
    if (document.hidden || !sec.classList.contains("on") || campo.value.trim() || cat || prog || !primeiro || programa || anteriores) return;
    const vez = pedido;
    ler({ reportagens: "latest", source: "all", known_id: primeiro.dataset.videoId! })
      .then((j) => {
        if (vez != pedido || !j.updated || !j.items?.length) return;
        if (tocando()) return; // não interromper o que está a tocar
        const antigo = videos.get(primeiro)!,
          ja = new Set([...grelha.querySelectorAll<HTMLElement>(".tvsg-yt-card")].map((c) => c.dataset.videoId)),
          novos: Video[] = [];
        const primeiroNovo = (j.items as Video[]).find((v) => v.is_live);
        if (!comNoAr && primeiroNovo && primeiroNovo.id != antigo.id) {
          destaque.replaceChildren(cartao(primeiroNovo, true));
          if (gravado(antigo)) grelha.prepend(cartao(antigo, false));
          return;
        }
        for (const v of (j.items as Video[]).filter(gravado)) {
          if (v.id == antigo.id || ja.has(v.id)) break;
          novos.push(v);
        }
        if (!novos.length) return;
        if (!comNoAr) destaque.replaceChildren(cartao(novos[0], true));
        const visiveis = grelha.children.length;
        grelha.prepend(...(comNoAr ? novos : [...novos.slice(1), antigo]).map((v) => cartao(v, false)));
        while (grelha.children.length > visiveis) {
          sobra.unshift(videos.get(grelha.lastElementChild!)!);
          grelha.lastElementChild!.remove();
        }
        contar(j.total || 0);
        faixa.innerHTML = `<span class="tvsg-yt-new-banner-text"><span class="tvsg-live-dot" aria-hidden="true"></span><span>${esc(j.new_count > 1 ? j.new_count + " novos vídeos publicados agora no canal!" : "Novo vídeo publicado agora: " + novos[0].title)}</span></span><button type="button" class="tvsg-yt-new-banner-play">Assistir</button>`;
        faixa.style.display = "flex";
        faixa.querySelector("button")!.onclick = () => {
          abrirLeitor([...sec!.querySelectorAll(".tvsg-yt-card")].map((x) => videos.get(x)!), 0);
        };
        clearTimeout(fecharFaixa);
        fecharFaixa = window.setTimeout(() => (faixa.style.display = "none"), 12000);
      })
      .catch(() => {});
  }, 45000);

  campo.addEventListener("input", () => {
    clearTimeout(espera);
    directo(false);
    espera = window.setTimeout(() => carregar(1), 380);
  });
    // selectores de categoria e programa
  const caixaCats = um("#mq-rep-cats"),
    caixaProgs = um("#mq-rep-progs");
  const directo = (sim: boolean) => {
    if (!sim) programa = null;
    um(".tvsg-yt-source-tabs button").classList.toggle("is-active", sim);
  };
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
      carregar(1);
    });

  // o leitor carrega escondido por baixo da capa: o play já não espera por ele
  const ENCHE = "position:absolute;inset:0;width:100%;height:100%;border:0;z-index:3";
  function preparar(c: HTMLElement, v: Video) {
    if (!v.id) return;
    const media = c.querySelector<HTMLElement>(".tvsg-yt-featured-media")!;
    media.style.position = "relative";
    media.insertAdjacentHTML("beforeend", embutir(v));
    const f = media.querySelector("iframe")!;
    f.src = f.src.replace("autoplay=1", "autoplay=0").replace("&mute=1", "");
    f.style.cssText = ENCHE + ";visibility:hidden";
  }

  // o destaque toca no próprio cartão; no que está no ar, «Ver no cinema» abre o ecrã grande
  function tocarNoCartao(c: HTMLElement, v: Video) {
    const media = c.querySelector<HTMLElement>(".tvsg-yt-featured-media")!;
    if (media.classList.contains("a-tocar")) return;
    media.classList.add("a-tocar");
    media.style.position = "relative";
    media.style.aspectRatio = "16/9";
    c.style.cursor = "default";
    let f = media.querySelector("iframe");
    if (f) {
      f.style.visibility = "visible";
      comSom({ target: f } as unknown as Event);
    } else {
      media.insertAdjacentHTML("beforeend", '<iframe src="https://player.kick.com/TvSucesso?autoplay=true" title="Tv Sucesso em direto" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen frameborder="0"></iframe>');
      media.querySelector("iframe")!.style.cssText = ENCHE;
    }
    if (!v.is_live) return;
    const cta = c.querySelector(".tvsg-yt-featured-cta")!,
      cinema = Object.assign(document.createElement("button"), { type: "button", className: "tvsg-yt-featured-cta", innerHTML: icone(16, PLAY) + " Ver no cinema" });
    cinema.style.cssText = "border:0;cursor:pointer;font-family:inherit";
    cinema.onclick = (e) => {
      e.stopPropagation();
      pararDestaque();
      dispatchEvent(new Event("mq-directo"));
    };
    cta.replaceWith(cinema);
  }
  function pararDestaque() {
    const c = destaque.querySelector<HTMLElement>(".tvsg-yt-featured-card"),
      media = c?.querySelector<HTMLElement>(".a-tocar");
    if (!c || !media) return;
    media.classList.remove("a-tocar");
    media.querySelector("iframe")!.remove();
    const v = videos.get(c);
    if (v) preparar(c, v);
    media.style.aspectRatio = "";
    c.style.cursor = "";
    // o botão volta a ser o de assistir
    const b = c.querySelector("button.tvsg-yt-featured-cta");
    if (b) b.replaceWith(Object.assign(document.createElement("span"), { className: "tvsg-yt-featured-cta", innerHTML: icone(16, PLAY) + " Assistir Agora" }));
  }

  // os dados do cartão original do programa; o nome na grelha nem sempre é o nosso (ex.: «Feriha»)
  function dadosDe(p: { title: string; start: string; end: string; description?: string; poster?: string }) {
    const limpo = (t = "") => simples(t).trim().replace(/\.$/, ""),
      mesmo = TODOS.find((x) => simples(x.nome) == simples(p.title)) || TODOS.find((x) => p.description && limpo(x.texto) == limpo(p.description)),
      // só o horário não chega para tirar dele o nome e a descrição
      nosso = mesmo || TODOS.find((x) => x.horario?.includes(`${p.start} – ${p.end}`));
    return {
      titulo: mesmo?.nome || p.title,
      texto: (mesmo?.texto || p.description || nosso?.texto || "").trim().replace(/\.$/, ""),
      imagem: nosso?.imagem || p.poster,
    };
  }

  // o programa que está no ar, pela grelha de hoje; «Assistir Agora» toca-o no próprio cartão
  function cartaoNoAr(p: { title: string; start: string; end: string; description?: string; poster?: string }, emissao?: Video) {
    const { titulo, texto, imagem } = dadosDe(p),
      c = document.createElement("article");
    c.className = "tvsg-yt-card tvsg-yt-featured-card is-live";
    c.innerHTML = `<div class="tvsg-yt-featured-media"><img class="tvsg-yt-thumb" src="${esc(imagem || emissao?.thumbnail_hd || "/logo.jpg")}" alt="${esc(titulo)}"><span class="tvsg-yt-play-btn tvsg-yt-featured-play" aria-hidden="true">${icone(28, PLAY)}</span></div>
      <div class="tvsg-yt-featured-body">
        <div class="tvsg-yt-featured-kicker"><span class="tvsg-yt-featured-badge is-live-badge"><span class="tvsg-live-dot" aria-hidden="true"></span>EM DIRETO AGORA</span><span class="tvsg-yt-featured-channel">${esc(p.start)} – ${esc(p.end)}</span></div>
        <h2 class="tvsg-yt-featured-title">${esc(titulo)}</h2>
        ${texto ? `<div class="tvsg-yt-featured-meta">${esc(texto)}</div>` : ""}
        <div class="tvsg-yt-featured-actions"><span class="tvsg-yt-featured-cta">${icone(16, PLAY)} Assistir Agora</span>${emissao?.url ? `<a class="tvsg-yt-featured-ext" href="${esc(emissao.url)}" target="_blank" rel="noopener noreferrer">Ver no YouTube ↗</a>` : ""}</div>
      </div>`;
    const noAr = emissao?.id ? emissao : ({ id: "", title: p.title, is_live: true } as Video);
    c.setAttribute("role", "button");
    c.tabIndex = 0;
    c.setAttribute("aria-label", "Em direto — Reproduzir: " + titulo);
    c.onclick = (e) => ((e.target as HTMLElement).closest("a") ? e.stopPropagation() : tocarNoCartao(c, noAr));
    c.onkeydown = (e) => {
      if ((e.key != "Enter" && e.key != " ") || (e.target as HTMLElement).closest("a")) return;
      e.preventDefault();
      tocarNoCartao(c, noAr);
    };
    c.dataset.noAr = p.title + p.start;
    videos.set(c, noAr);
    preparar(c, noAr);
    return c;
  }

  um(".tvsg-yt-source-tabs").addEventListener("click", async () => {
    clearTimeout(espera);
    campo.value = "";
    cat = catFixa;
    prog = fixo;
    menus();
    const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "Africa/Maputo" });
    const j = await fetch("/api/grelha-do-dia?date=" + hoje).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const agora = j?.channels?.[0]?.programs?.find((p: { status: string }) => p.status == "live");
    // sem grelha, vai-se logo à emissão
    if (!agora) return void dispatchEvent(new Event("mq-directo"));
    programa = cartaoNoAr(agora);
    directo(true);
    destaque.replaceChildren(programa);
    destaque.style.display = "";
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
    if (aberta) lerGrelha();
    if (aberta && !pagina) {
      const g = localStorage.getItem(GUARDADA);
      if (g) mostrar(JSON.parse(g), 1, "");
      carregar(1);
      return void (g && aCarregar(false)); // o que já se vê não fica apagado
    }
  };
}
