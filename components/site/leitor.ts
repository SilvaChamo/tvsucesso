/** Popup dos vídeos do site (Reportagens e Entretenimento), com a fila dos próximos no fundo do ecrã */
export type Video = { id: string; title: string; url: string; embed_url?: string; thumbnail: string; thumbnail_hd?: string; duration?: string; views?: string; published_rel?: string; is_live?: boolean };

export const esc = (t = "") => t.replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
export const icone = (n: number, d: string, extra = 'fill="currentColor"') => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" ${extra} aria-hidden="true">${d}</svg>`;
export const PLAY = '<polygon points="6 4 20 12 6 20 6 4"/>';
export const TRACO = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';

const fechar = () => {
  leitor.style.display = "none";
  leitor.innerHTML = "";
  document.body.style.overflow = "";
};
// o YouTube pode lembrar-se do «sem som»: ao abrir, o vídeo fica sempre com som
export const semClique = () => navigator.userActivation?.hasBeenActive === false;
export const comSom = (e: Event) => {
  const f = e.target as HTMLIFrameElement;
  if (f.tagName != "IFRAME") return;
  const mandar = () => !semClique() && ["unMute", "playVideo"].forEach((func) => f.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*"));
  mandar();
  const ouvir = () => f.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1 }), "*"); // para saber quando acaba
  // o leitor só ouve depois de pronto, e numa ligação lenta demora: insiste-se até responder
  let vezes = 0;
  const pronto = (m: MessageEvent) => {
    if (m.source !== f.contentWindow) return;
    removeEventListener("message", pronto);
    clearInterval(relogio);
    mandar();
  };
  const relogio = setInterval(() => (++vezes > 40 || !f.isConnected ? (clearInterval(relogio), removeEventListener("message", pronto)) : ouvir()), 500);
  addEventListener("message", pronto);
  ouvir();
};

// o do Facebook já vem completo; o do YouTube leva os parâmetros do leitor
const enderecoEmbutido = (v: Video) => {
  if (v.embed_url?.includes("facebook.com")) return v.embed_url;
  const base = v.embed_url || "https://www.youtube-nocookie.com/embed/" + v.id;
  return base + (base.includes("?") ? "&" : "?") + "autoplay=1&rel=0&modestbranding=1&enablejsapi=1" + (semClique() ? "&mute=1" : "");
};
export const embutir = (v: Video) => `<iframe src="${esc(enderecoEmbutido(v))}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" frameborder="0" title="${esc(v.title)}"></iframe>`;

let lista: Video[] = [],
  actual = 0;
let leitor: HTMLDivElement;
function montar() {
  if (leitor) return;
  leitor = Object.assign(document.createElement("div"), { className: "tvsg-fb-lightbox tvsg-yt-lightbox" });
  leitor.style.display = "none";
  leitor.setAttribute("role", "dialog");
  leitor.setAttribute("aria-modal", "true");
  leitor.setAttribute("aria-label", "Reprodutor de vídeo");
  document.body.append(leitor);
  leitor.addEventListener("load", comSom, true);
  leitor.addEventListener("click", (e) => {
    e.stopPropagation(); // o site trava as ligações sem data-go
    const t = e.target as HTMLElement;
    const outro = t.closest<HTMLElement>(".mq-rep-fila button");
    if (outro) tocar(Number(outro.dataset.n));
    else if (t == leitor || t.classList.contains("mq-rep-fila") || t.closest(".tvsg-fb-lightbox-close")) fechar();
    else if (t.closest(".tvsg-yt-lb-prev")) tocar(actual - 1);
    else if (t.closest(".tvsg-yt-lb-next")) tocar(actual + 1);
  });
  document.addEventListener("keydown", (e) => {
    if (leitor.style.display != "flex") return;
    if (e.key == "Escape") fechar();
    else if (e.key == "ArrowRight") tocar(actual + 1);
    else if (e.key == "ArrowLeft") tocar(actual - 1);
  });
}

function tocar(i: number) {
  if (!lista.length) return;
  actual = (i + lista.length) % lista.length;
  const v = lista[actual],
    varios = lista.length > 1,
    seta = (lado: string, rotulo: string, d: string) => (varios ? `<button type="button" class="tvsg-fb-lb-arrow tvsg-yt-lb-arrow tvsg-yt-lb-${lado}" aria-label="${rotulo}">${icone(24, d, TRACO)}</button>` : "");
  leitor.innerHTML = `${seta("prev", "Vídeo anterior", '<polyline points="15 18 9 12 15 6"/>')}
    <div class="tvsg-fb-lightbox-dialog is-landscape" role="document">
      <div class="tvsg-fb-lightbox-bar">
        <div class="tvsg-fb-lightbox-title-wrap">${varios ? `<span class="tvsg-fb-lightbox-counter">${actual + 1} / ${lista.length}</span>` : ""}<span class="tvsg-fb-lightbox-title">${esc(v.title)}</span></div>
        <div class="tvsg-fb-lightbox-actions">
          <a class="tvsg-fb-ext-link tvsg-yt-ext-link" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${v.url.includes("facebook.com") ? "Facebook" : "YouTube"} ↗</a>
          <button type="button" class="tvsg-fb-lightbox-close" aria-label="Fechar">${icone(20, '<path d="M18 6L6 18M6 6l12 12"/>', 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"')}</button>
        </div>
      </div>
      <div class="tvsg-fb-iframe-wrap" style="background:#000 url('${esc(v.thumbnail)}') center/cover">${embutir(v)}</div>
      ${varios ? '<div class="tvsg-fb-lb-mobile-nav"><button type="button" class="tvsg-fb-lb-mbtn tvsg-yt-lb-mbtn tvsg-yt-lb-prev">‹ Anterior</button><button type="button" class="tvsg-fb-lb-mbtn tvsg-yt-lb-mbtn tvsg-yt-lb-next">Próximo ›</button></div>' : ""}
    </div>${seta("next", "Próximo vídeo", '<polyline points="9 18 15 12 9 6"/>')}
    <div class="mq-rep-fila">${lista
      .slice(1)
      .map((_, k) => (actual + 1 + k) % lista.length)
      .map((n) => `<button type="button" data-n="${n}" aria-label="Reproduzir: ${esc(lista[n].title)}"><img src="${esc(lista[n].thumbnail)}" alt="" loading="lazy"></button>`)
      .join("")}</div>`;
  leitor.style.display = "flex";
  document.body.style.overflow = "hidden";
  leitor.querySelector<HTMLElement>(".tvsg-fb-lightbox-close")!.focus();
}

export function abrirLeitor(videos: Video[], i: number) {
  montar();
  lista = videos;
  tocar(i);
}
