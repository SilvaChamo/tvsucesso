/** Cada menu (popover) abre por baixo do seu selector, com a mesma largura, e fecha quando a página desliza */
export function ligarMenus(raiz: HTMLElement) {
  const menus = [...raiz.querySelectorAll<HTMLElement>(".mq-progs")];
  const abrir = (e: Event) => {
    if ((e as any).newState != "open") return;
    const menu = e.target as HTMLElement;
    const r = document.querySelector(`[popovertarget="${menu.id}"]`)!.getBoundingClientRect();
    menu.style.top = r.bottom + 6 + "px";
    menu.style.left = r.left + "px";
    menu.style.width = r.width + "px";
  };
  const fechar = () => menus.forEach((m: any) => m.matches(":popover-open") && m.hidePopover());
  // ao passar para outro selector, o menu que estava aberto fecha depressa
  const passar = (e: Event) => {
    const b = (e.target as Element).closest(".mq-progsel");
    if (!b) return;
    menus.forEach((m) => {
      if (!m.matches(":popover-open") || m.id == b.getAttribute("popovertarget")) return;
      m.classList.add("rapido");
      setTimeout(() => m.classList.remove("rapido"), 300);
    });
  };
  raiz.addEventListener("pointerdown", passar);
  menus.forEach((m) => m.addEventListener("beforetoggle", abrir));
  addEventListener("scroll", fechar, { passive: true });
  return () => {
    menus.forEach((m) => m.removeEventListener("beforetoggle", abrir));
    removeEventListener("scroll", fechar);
    raiz.removeEventListener("pointerdown", passar);
  };
}
