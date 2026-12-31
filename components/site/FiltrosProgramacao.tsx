"use client";
import { useEffect, useRef, useState } from "react";
import programas from "@/lib/programas.json";
import { ligarMenus } from "./menus";

// Os selectores do Entretenimento (categoria e programa) a filtrar os cartões da Programação
const CATEGORIAS = ["Entretenimento", "Debate", "Notícias", "Música", "Magazine", "Desporto", "Infantil", "Religioso"];
const chave = (t: string) => t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const dados = (p: { title: string; genres?: string[] }) => {
  const c = programas.find((x) => chave(x.nome) == chave(p.title));
  return { nome: c?.nome || p.title, cat: c?.genero || p.genres?.[0] || "" };
};

export default function FiltrosProgramacao() {
  const [todos, setTodos] = useState<{ nome: string; cat: string }[]>([]);
  const [[cat, prog], setEscolha] = useState(["", ""]);
  const caixa = useRef<HTMLDivElement>(null);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    const grelha = document.querySelector<HTMLElement>(".tvsg-programs-grid");
    if (!grelha) return;
    const cartoes = () => [...grelha.querySelectorAll<HTMLElement>(".tvsg-program-card")];
    const de = (c: HTMLElement) => dados(JSON.parse(c.dataset.tvsgProgram || '{"title":""}'));
    // 16 programas por página (4 linhas), com «‹ 1 de 3 ›» no fim, como no Entretenimento
    const POR_PAGINA = 16;
    let pagina = 1;
    const pag = Object.assign(document.createElement("div"), { className: "mq-pag" });
    grelha.after(pag);
    const seta = (texto: string, rotulo: string, passo: number, paginas: number) => {
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: texto });
      b.setAttribute("aria-label", rotulo);
      b.disabled = pagina + passo < 1 || pagina + passo > paginas;
      b.onclick = () => {
        pagina += passo;
        aplicar();
        caixa.current!.scrollIntoView({ block: "nearest" });
      };
      return b;
    };
    // as opções e o filtro saem dos cartões: o script do site reescreve a grelha com todos os programas
    const aplicar = () => {
      setTodos(cartoes().map(de));
      const ficam = cartoes().filter((c) => {
        const p = de(c);
        return (!cat || p.cat == cat) && (!prog || p.nome == prog) && chave(p.nome).includes(chave(busca));
      });
      const paginas = Math.max(1, Math.ceil(ficam.length / POR_PAGINA));
      pagina = Math.min(pagina, paginas);
      const daPagina = new Set(ficam.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA));
      cartoes().forEach((c) => (c.style.display = daPagina.has(c) ? "" : "none"));
      const n = Object.assign(document.createElement("span"), { textContent: `${pagina} de ${paginas}` });
      pag.replaceChildren(...(paginas > 1 ? [seta("‹", "Página anterior", -1, paginas), n, seta("›", "Página seguinte", 1, paginas)] : []));
    };
    aplicar();
    const vigia = new MutationObserver(aplicar);
    vigia.observe(grelha, { childList: true });
    return () => {
      vigia.disconnect();
      pag.remove();
    };
  }, [cat, prog, busca]);

  // carregar num programa abre a página dele, em vez da janela do site original
  useEffect(() => {
    const grelha = document.querySelector<HTMLElement>(".tvsg-programs-grid");
    if (!grelha) return;
    const abrir = (e: Event) => {
      const c = (e.target as Element).closest<HTMLElement>("[data-tvsg-program]");
      if (!c || (e instanceof KeyboardEvent && e.key != "Enter" && e.key != " ")) return;
      e.preventDefault();
      e.stopPropagation();
      location.assign("/programacao/" + encodeURIComponent(dados(JSON.parse(c.dataset.tvsgProgram!)).nome));
    };
    grelha.addEventListener("click", abrir, true);
    grelha.addEventListener("keydown", abrir, true);
    return () => {
      grelha.removeEventListener("click", abrir, true);
      grelha.removeEventListener("keydown", abrir, true);
    };
  }, []);

  useEffect(() => ligarMenus(caixa.current!), []);

  const categorias = [...new Set(todos.map((p) => p.cat).filter(Boolean))].sort(
    (a, b) => (CATEGORIAS.indexOf(a) + 1 || 99) - (CATEGORIAS.indexOf(b) + 1 || 99),
  );
  const daCategoria = todos.filter((p) => !cat || p.cat == cat);
  const nomes = [...new Set(daCategoria.map((p) => p.nome))];

  const selector = (id: string, classe: string, nenhum: string, lista: string[], actual: string, escolher: (v: string) => void) => (
    <>
      <button
        type="button"
        className={`tvsg-fb-filter-btn mq-progsel ${classe}${actual ? " is-active" : ""}`}
        aria-haspopup="menu"
        {...{ popovertarget: id }}
      >
        {actual || nenhum}
      </button>
      <div id={id} className="mq-progs" {...{ popover: "auto" }}>
        <div className="mq-nomes">
          {["", ...lista].map((v) => (
            <button
              key={v}
              type="button"
              className={"mq-subpill" + (v == actual ? " is-active" : "")}
              onClick={(e) => {
                (e.currentTarget.closest("[popover]") as any).hidePopover();
                escolher(v);
              }}
            >
              {v || nenhum}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div className="tvsg-fb-gallery mq-prog-filtros" ref={caixa}>
      <div className="mq-top">
        <div className="tvsg-fb-filters">
          <button type="button" className={"tvsg-fb-filter-btn mq-pill" + (cat || prog || busca ? "" : " is-active")} onClick={() => (setEscolha(["", ""]), setBusca(""))}>
            Todos
          </button>
          {selector("prog-cats", "mq-btn-cats", "Todas as categorias", categorias, cat, (v) => setEscolha([v, ""]))}
          {selector("prog-progs", "mq-btn-progs", "Todos os programas", nomes, prog, (v) => setEscolha([cat, v]))}
        </div>
        <div className="mq-prog-busca">
          <div className="tvsg-fb-search-box tvsg-yt-search-box">
            <svg className="tvsg-fb-search-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="search" className="tvsg-fb-search-input tvsg-yt-search-input" placeholder="Pesquisar programas…" aria-label="Pesquisar programas" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}
